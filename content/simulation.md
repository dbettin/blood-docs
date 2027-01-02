---
title: Simulation testing
description: std.sim runs your code against a simulated disk and network. A test can cut the power at chosen points and replay any run exactly from its seed.
---

Some bugs only show up when the power fails halfway through a save, or a reply arrives 30 ms late. `std.sim` lets a test cause those on purpose.

It has an in-memory [layer](effects) (an implementation a test can swap in for the real one) for `std.sys.Fs`, `Net`, `Clock`, `Random` and the rest of `std.sys`. Every choice those layers make comes from one seeded stream. That includes how long a packet takes and which bytes survive a crash.

You don't change the code under test. It still declares `needs { std.sys.Fs }`, and the test picks the simulated layer by wrapping the call in [`provide`](provide).

## Crashing the disk after a save

`std.sim.SimDisk` is a simulated disk. `std.sys.SimFs` is a file system on top of it. Like a real disk, it can hold bytes you wrote but didn't flush, and renames whose folder wasn't flushed.

`std.sim.Disk.crash(seed)` simulates a power cut. Flushed data always survives. For each unflushed write, the seed decides whether it's kept, lost or torn (partly written).

These tests save a file with and without a flush. Then they cut the power and read what's left:

```blood
fn save_in_place(text: str) needs { std.sys.Fs } fails { std.sys.IoError } {
    let fd = std.sys.Fs.open("/db/state", .Truncate)?
    defer std.sys.Fs.close_quiet(move fd)
    std.sys.Fs.write_all(fd, text)?
}

fn save_durably(text: str) needs { std.sys.Fs } fails { std.sys.IoError } {
    std.sys.Fs.write_durable("/db/state", text, .Stable)?
}

/// What a power cut during the save leaves: "OLD", "NEW", or something worse.
fn after_crash(seed: u64, durable: bool) -> str needs { std.sim.Disk } fails { std.sys.IoError, std.Malformed } {
    provide { std.sys.SimFs } {
        std.sys.Fs.make_dir_all("/db")?
        std.sys.Fs.write_durable("/db/state", "OLD", .Stable)?
        if durable { save_durably("NEW")? } else { save_in_place("NEW")? }
    }
    std.sim.Disk.crash(seed)
    provide { std.sys.SimFs } {
        if std.sys.Fs.exists("/db/state")? { std.sys.Fs.read_text("/db/state")? } else { "(missing)" }
    }
}

test "a durable save survives a power cut, whatever the seed" {
    for seed in 0..64 {
        let got = provide { std.sim.SimDisk } { after_crash(seed, true)? }
        assert got == "OLD" || got == "NEW"
    }
}

test "an in-place save can lose the file" {
    let bad: u64 = 0
    for seed in 0..64 {
        let got = provide { std.sim.SimDisk } { after_crash(seed, false)? }
        if got != "OLD" && got != "NEW" { bad += 1 }
    }
    assert bad > 0
}
```

After `save_in_place`, some seeds leave an empty file. That function truncates the file and writes it without a flush.

`Fs.write_durable` instead writes a temporary file and flushes it, then renames it over the old one and flushes the folder. With that, every seed leaves the old text or the new.

## Crashing at every step

The tests above only crash after the save returns. The power could also fail between any two of its steps, and `std.sim.sim_fs_cut_sweep` tries each of those points:

1. It runs your operation once to count its writes, syncs and renames.
2. It reruns the operation for each of those steps and stops it just before and just after the step.
3. At each stop it crashes the disk with 16 seeds.
4. It also crashes the disk 16 times after a run that finished.

You describe what to test as a layer for `std.sim.CutSweepTarget` with three functions:

```blood
fn save_in_place(text: str) needs { std.sys.Fs } fails { std.sys.IoError } {
    let fd = std.sys.Fs.open("/db/state", .Truncate)?
    defer std.sys.Fs.close_quiet(move fd)
    std.sys.Fs.write_all(fd, text)?
}

fn start(t: str) needs { std.sys.Fs } fails { std.sys.IoError } {
    std.sys.Fs.make_dir_all("/db")?
    std.sys.Fs.write_durable("/db/state", t, .Stable)?
}

fn old_or_new() -> bool needs { std.sys.Fs } {
    let got = std.sys.Fs.read("/db/state") ?? []
    got == std.bytes.of_str("OLD") || got == std.bytes.of_str("NEW")
}

layer Durable: std.sim.CutSweepTarget needs { std.sys.Fs } {
    fn setup() fails { std.sys.IoError } { start("OLD")? }
    fn run() fails { std.sys.IoError } { std.sys.Fs.write_durable("/db/state", "NEW", .Stable)? }
    fn verify() -> bool fails { std.sys.IoError } { old_or_new() }
}

layer InPlace: std.sim.CutSweepTarget needs { std.sys.Fs } {
    fn setup() fails { std.sys.IoError } { start("OLD")? }
    fn run() fails { std.sys.IoError } { save_in_place("NEW")? }
    fn verify() -> bool fails { std.sys.IoError } { old_or_new() }
}

test "every crash point" {
    let good = provide { std.sim.SimDisk, std.sys.SimFs, Durable } { std.sim.sim_fs_cut_sweep()? }
    assert good.passed() && good.edges() == 5 && good.checks() == 176
    let bad = provide { std.sim.SimDisk, std.sys.SimFs, InPlace } { std.sim.sim_fs_cut_sweep()? }
    assert !bad.passed()
}
```

- `setup` makes the starting files.
- `run` is the operation under test.
- `verify` returns whether a recovered disk is acceptable.

For `write_durable` the sweep found 5 steps and ran 176 crash checks. Every one of them kept the old or the new text.

`bad.first_bad()` returns the first step that failed. For `InPlace` it's `(0, true)`, which means even a crash after the operation finished lost data, because nothing was flushed.

Inside `run`, a cut looks like a failed system call. The step at the cut fails with `std.sys.IoError` code 91, which prints as "Protocol wrong type for socket".

Every write, sync or rename after it fails the same way. An `errdefer` that deletes a temp file can't touch the disk either, so `verify` sees what a real power cut would leave behind.

If `run` fails before any cut, there's nothing to sweep. `baseline()` returns false, `passed()` returns false and `checks()` returns 0. Check `baseline()` first when a sweep fails with no `first_bad()` step to look at.

## A failing disk

To make the disk fail, call `std.sim.Disk.faults`. With `eio_at: N`, the Nth write, sync or truncate fails with `EIO`. `space` caps the disk at that many bytes, and a write past the cap fails with `ENOSPC`:

```blood
fn errno(e: std.sys.IoError) -> i32 {
    if e.kind is .Other { code } { code } else { -1 }
}

test "a full disk and a failing write" {
    provide { std.sim.SimDisk, std.sys.SimFs } {
        std.sim.Disk.faults(std.sim.SimFsFaults { eio_at: 2, space: 4 })
        std.sys.write_text("/a", "x")?
        let second = try { std.sys.write_text("/b", "y")?; 0 } catch { e => errno(e) }
        let third = try { std.sys.write_text("/c", "12345")?; 0 } catch { e => errno(e) }
        assert second == std.os.EIO && third == std.os.ENOSPC
    }
}
```

`SimFsFaults` can also fail reads and metadata calls, return `EINTR`, write only part of a buffer, and tear a write inside a 512-byte sector. Taking a file lock that another descriptor holds fails with `WouldBlock`, even with no faults set.

## A whole program on a simulated machine

`std.sim.SimHost` swaps in every simulated service at once: files, network, clock, random numbers, environment, standard I/O and processes. You list it in one `provide` together with the stores that hold their state. You steer the run with `std.sim.Env`:

| Call | Effect |
|---|---|
| `seed` | Picks the stream of choices |
| `set_net_faults` | Slows or breaks the network |
| `advance_ns` | Moves the clock |
| `partition` | Cuts one host off from another |

This test sends a request over a network with 20 to 30 ms of delay. It records every choice the run made, then replays them:

```blood
fn round_trip() -> (str, u64) needs { std.sys.Net, std.sys.Clock, std.sys.Random, std.sim.ClockCtrl, std.sim.NetCtrl } fails { std.sys.IoError, std.Malformed, std.os.Errno } {
    let listener = std.sys.Net.listen(std.sys.SocketAddr.localhost(9000), std.sys.ListenOptions {})?
    defer std.sys.Net.close_quiet(move listener)
    let client = std.sys.Net.connect(std.sys.SocketAddr.localhost(9000), .None)?
    defer std.sys.Net.close_quiet(move client)
    let server = std.sys.Net.accept(listener)?
    defer std.sys.Net.close_quiet(move server)

    let start = std.sys.Clock.now()
    let id = std.rand.below(1000)?
    std.sys.Net.send(client, "req $id")?
    while std.sys.Net.readable(server)? == 0 { std.sim.Env.advance_ns(1_000_000) }
    let rx = std.bytes.Bytes.new()
    let _ = std.sys.Net.recv_upto(server, mut rx, 64)?
    (rx.to_str()?, std.sys.Clock.now() - start)
}

test "a slow network, replayed exactly" {
    let first: (str, u64) = ("", 0)
    let draws: Vec<u64> = []
    provide { std.sim.SimTapeStore, std.sim.SimClockStore, std.sim.SimNetStore, std.sim.SimDisk, std.sim.SimEnvStore, std.sim.SimHost } {
        std.sim.Env.seed(42)
        std.sim.Env.set_net_faults(std.sim.NetFaults { base_delay_ns: 20_000_000, max_jitter_ns: 10_000_000 })
        first = round_trip()?
        draws = std.sim.Env.draws()
    }
    assert first.0.starts_with("req ") && first.1 >= 20_000_000
    provide { std.sim.SimTapeStore, std.sim.SimClockStore, std.sim.SimNetStore, std.sim.SimDisk, std.sim.SimEnvStore, std.sim.SimHost } {
        std.sim.Env.replay_strict(draws)
        std.sim.Env.set_net_faults(std.sim.NetFaults { base_delay_ns: 20_000_000, max_jitter_ns: 10_000_000 })
        assert round_trip()? == first
        assert std.sim.Env.check_exact() is .None
    }
}
```

The test runs in milliseconds because it never sleeps: `advance_ns` moves the simulated clock and delivers whatever is due. The random ID and the network jitter both come from the recorded draws, so the timing does too. `check_exact` returns `.None` when the replay used every draw and no more.

`NetFaults` can also reset connections, return `EAGAIN`, drop UDP datagrams and time out connects, each one time in N. `short_io` makes reads and writes short. A recorded choice of 0 turns every fault off, which is why shrinking a failure also strips out the faults it didn't need.

## Testing many seeds

If a test takes a `seed: u64` parameter, as [property tests](property-testing) do, `blood test` runs it with many seeds and shrinks the one that fails. Call `std.sim.Env.seed(seed)` at the top, and that seed drives the whole simulated machine:

```blood show
test "the server survives any network" (seed: u64) {
    provide { std.sim.SimTapeStore, std.sim.SimClockStore, std.sim.SimNetStore, std.sim.SimDisk, std.sim.SimEnvStore, std.sim.SimHost } {
        std.sim.Env.seed(seed)
        std.sim.Env.set_net_faults(std.sim.NetFaults { reset_one_in: 20, max_jitter_ns: 50_000_000 })
        assert run_cluster()?.all_agree()
    }
}
```

A failure prints a `bt1_` token. Pass it to `blood test --replay TOKEN` to repeat that exact run. To log a token from inside a test, make one with `std.sim.Env.replay_token(suite, seed)`.

## Limits

- The simulation only covers code that goes through `std.sys` services. Code that calls C directly still reaches the real machine.
- Runs are only deterministic on one thread. Under `PoolTasks` the order of draws follows the OS scheduler. For [concurrent code](schedulers#testing-concurrent-code), use `std.tasks.Tasks.Deterministic`.
- `std.sim` is barely documented upstream. Blood's README doesn't mention it and the agent skill names it only in passing, so expect names to change between releases. [`std/sim`](std-sim) in the reference lists everything in 0.0.26.
