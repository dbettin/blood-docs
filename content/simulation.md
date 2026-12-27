---
title: Simulation testing
description: std.sim runs your code against a simulated disk, network and clock, cuts the power at chosen points, and replays any run exactly from its seed.
---

Some bugs only show up when the power fails halfway through a save, or a reply arrives 30 ms late. `std.sim` lets a test cause those on purpose. It has in-memory layers for `std.sys.Fs`, `Net`, `Clock`, `Random` and the rest of `std.sys`. Every choice they make, such as which bytes a crash keeps or how long a packet takes, comes from one seeded stream.

The code under test doesn't change. It keeps its `needs { std.sys.Fs }`, and the test [provides](effects) the simulated layer.

## Crashing the disk after a save

`std.sim.SimDisk` holds a simulated disk, and `std.sys.SimFs` is the file system on it. Like a real disk, it can hold bytes you wrote but didn't flush, and renames whose folder wasn't flushed. `std.sim.Disk.crash(seed)` simulates a power cut. Flushed data survives, and the seed determines whether each unflushed write is kept, lost or torn.

These tests save a file with and without a flush, cut the power, and read what's left:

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

Some seeds leave an empty file after `save_in_place`, because it truncates the file and writes it without a flush. `Fs.write_durable` writes a temporary file, flushes it, renames it over the old one and flushes the folder. With that, every seed leaves the old text or the new.

## Crashing at every step

The tests above only crash after the save returns, but the power could also fail between any two of its steps. `std.sim.sim_fs_cut_sweep` runs your operation once to count its writes, syncs and renames. Then it runs the operation again for each of those steps, stops it just before and just after the step, and crashes the disk with 16 seeds at each stop. It also crashes the disk 16 times after a run that finished. You describe the test as a layer with three functions:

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

`setup` makes the starting files, `run` is the operation under test, and `verify` returns whether a recovered disk is acceptable. For `write_durable` the sweep found 5 steps and ran 176 crash checks, and all of them kept the old or the new text.

`bad.first_bad()` returns the first step that failed. Here `(0, true)` means even a crash after the operation finished lost data, because nothing was flushed.

## A failing disk

Set disk errors with `std.sim.Disk.faults`. `eio_at: N` fails the Nth write, sync or truncate with `EIO`, and `space` caps the disk in bytes so a write past it fails with `ENOSPC`:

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

`SimFsFaults` can also fail reads and metadata calls, return `EINTR`, write only part of a buffer, and tear a write inside a 512-byte sector. A file lock another descriptor holds fails with `WouldBlock` without any fault set.

## A whole program on a simulated machine

`std.sim.SimHost` swaps in every simulated service at once: files, network, clock, random numbers, environment, standard I/O and processes. It goes in one `provide` with the stores that hold their state. `std.sim.Env` controls the run: `seed` picks the stream of choices, `set_net_faults` slows or breaks the network, `advance_ns` moves the clock, and `partition` cuts one host off from another.

This test sends a request over a network with 20 to 30 ms of delay, records every choice the run made, and replays them:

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

The test runs in milliseconds because it never sleeps. `advance_ns` moves the simulated clock and delivers whatever is due. The random ID, the jitter and the timing all come from the recorded draws, and `check_exact` confirms the replay used every draw and no more.

`NetFaults` can also reset connections, return `EAGAIN`, drop UDP datagrams and time out connects, each one time in N, and `short_io` makes reads and writes short. When the tape's choice is 0 every fault is off, so shrinking a failure removes the faults it didn't need.

## Testing many seeds

Give a test a `seed: u64` parameter, as in [property tests](property-testing), and `blood test` runs it with many seeds and shrinks the one that fails. With `std.sim.Env.seed(seed)` at the top, the seed drives the whole simulated machine:

```blood show
test "the server survives any network" (seed: u64) {
    provide { std.sim.SimTapeStore, std.sim.SimClockStore, std.sim.SimNetStore, std.sim.SimDisk, std.sim.SimEnvStore, std.sim.SimHost } {
        std.sim.Env.seed(seed)
        std.sim.Env.set_net_faults(std.sim.NetFaults { reset_one_in: 20, max_jitter_ns: 50_000_000 })
        assert run_cluster()?.all_agree()
    }
}
```

A failure prints a `bt1_` token, and `blood test --replay TOKEN` repeats that exact run. `std.sim.Env.replay_token(suite, seed)` makes a token from inside a test, for logging.

## Limits

- The simulation only covers code that goes through `std.sys` services. Code that calls C directly still reaches the real machine.
- Runs are only deterministic on one thread. Under `PoolTasks` the draws follow the OS scheduler, so use `std.tasks.Tasks.Deterministic` for [concurrent code](structured-concurrency#testing-concurrent-code).
- Blood's README doesn't mention `std.sim`, and its agent skill only names it in passing, so expect names to change between releases. [`std/sim`](std-sim) in the reference lists everything in 0.0.25.
