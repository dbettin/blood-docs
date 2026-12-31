---
title: std/sim
description: Deterministic simulation: networks, disks and clocks under test.
---

`std/sim` has 237 public items in blood 0.0.29. Parameters borrow unless the signature says `mut` or `move`. `blood show --docs NAME` prints the same text offline.

<div class="ref-start"></div>

## Structs

<div class="ref-item" id="std-sim-ClockState"><a class="ref-name" href="#std-sim-ClockState">std.sim.ClockState</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/env.blood#L303" target="_blank" rel="noopener" title="std.sim.ClockState on GitHub">std/sim/env.blood ↗</a></div>

```blood sig
pub struct std.sim.ClockState { mono_ns: u64, wall_base_ns: i64, wall_skew_ns: i64, auto_step_ns: u64, sleeps: u64 }
```

Virtual clock state shared by `SimClock`, `SimNet`, and `SimPoll`.

<div class="ref-item" id="std-sim-CutSweep"><a class="ref-name" href="#std-sim-CutSweep">std.sim.CutSweep</a><a class="ref-of" href="#of-std-sim-CutSweep">5 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/fs.blood#L2598" target="_blank" rel="noopener" title="std.sim.CutSweep on GitHub">std/sim/fs.blood ↗</a></div>

```blood sig
pub struct std.sim.CutSweep { edges: u64, checks: u64, passed: bool, baseline_ok: bool, first_bad_at: u64, first_bad_before: bool }
```

What one [`std.sim.sim_fs_cut_sweep`](std-sim.html#std-sim-sim_fs_cut_sweep) learned: how many mutating edges the baseline run
produced, how many crash checks ran (`CUT_CRASH_SEEDS * (1 + 2 * edges)` for a passing
baseline: every seed in `0..CUT_CRASH_SEEDS` after completion and on each side of every edge,
or `0` if the baseline failed), whether every recovery held, and the first cut that did not.

<div class="ref-members" id="of-std-sim-CutSweep">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-sim-CutSweep-baseline" data-of="std.sim.CutSweep"><a class="ref-name" href="#std-sim-CutSweep-baseline">std.sim.CutSweep.baseline</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/fs.blood#L2615" target="_blank" rel="noopener" title="std.sim.CutSweep.baseline on GitHub">std/sim/fs.blood ↗</a></div>

```blood sig
pub fn std.sim.CutSweep.baseline(s: std.sim.CutSweep) -> bool
```

Whether the uncut baseline operation succeeded.

<div class="ref-item" id="std-sim-CutSweep-checks" data-of="std.sim.CutSweep"><a class="ref-name" href="#std-sim-CutSweep-checks">std.sim.CutSweep.checks</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/fs.blood#L2613" target="_blank" rel="noopener" title="std.sim.CutSweep.checks on GitHub">std/sim/fs.blood ↗</a></div>

```blood sig
pub fn std.sim.CutSweep.checks(s: std.sim.CutSweep) -> u64
```

Crash checks this sweep ran: every seed after a completed run, then every seed at every
before/after edge.

<div class="ref-item" id="std-sim-CutSweep-edges" data-of="std.sim.CutSweep"><a class="ref-name" href="#std-sim-CutSweep-edges">std.sim.CutSweep.edges</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/fs.blood#L2610" target="_blank" rel="noopener" title="std.sim.CutSweep.edges on GitHub">std/sim/fs.blood ↗</a></div>

```blood sig
pub fn std.sim.CutSweep.edges(s: std.sim.CutSweep) -> u64
```

Mutating write/sync/rename-style edges the baseline pass counted.

<div class="ref-item" id="std-sim-CutSweep-first_bad" data-of="std.sim.CutSweep"><a class="ref-name" href="#std-sim-CutSweep-first_bad">std.sim.CutSweep.first_bad</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/fs.blood#L2618" target="_blank" rel="noopener" title="std.sim.CutSweep.first_bad on GitHub">std/sim/fs.blood ↗</a></div>

```blood sig
pub fn std.sim.CutSweep.first_bad(s: std.sim.CutSweep) -> (u64, bool)
```

The first edge whose recovery check failed (`0`: none or a post-completion crash), and
whether it cut before the edge; `(0, true)` names a failure after `run` completed.

<div class="ref-item" id="std-sim-CutSweep-passed" data-of="std.sim.CutSweep"><a class="ref-name" href="#std-sim-CutSweep-passed">std.sim.CutSweep.passed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/fs.blood#L2608" target="_blank" rel="noopener" title="std.sim.CutSweep.passed on GitHub">std/sim/fs.blood ↗</a></div>

```blood sig
pub fn std.sim.CutSweep.passed(s: std.sim.CutSweep) -> bool
```

Whether the baseline operation ran and every before/after cut recovered.

</div>

<div class="ref-item" id="std-sim-Endpoint"><a class="ref-name" href="#std-sim-Endpoint">std.sim.Endpoint</a><a class="ref-of" href="#of-std-sim-Endpoint">4 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/net.blood#L21" target="_blank" rel="noopener" title="std.sim.Endpoint on GitHub">std/sim/net.blood ↗</a></div>

```blood sig
pub struct std.sim.Endpoint { addr: u32, port: u16 }
```

One IPv4 endpoint (`addr == 0` matches any address; `port == 0` matches any port).

<div class="ref-members" id="of-std-sim-Endpoint">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-sim-Endpoint-any" data-of="std.sim.Endpoint"><a class="ref-name" href="#std-sim-Endpoint-any">std.sim.Endpoint.any</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/net.blood#L27" target="_blank" rel="noopener" title="std.sim.Endpoint.any on GitHub">std/sim/net.blood ↗</a></div>

```blood sig
pub fn std.sim.Endpoint.any() -> Endpoint
```

Wildcard endpoint matching every address and port.

<div class="ref-item" id="std-sim-Endpoint-host" data-of="std.sim.Endpoint"><a class="ref-name" href="#std-sim-Endpoint-host">std.sim.Endpoint.host</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/net.blood#L30" target="_blank" rel="noopener" title="std.sim.Endpoint.host on GitHub">std/sim/net.blood ↗</a></div>

```blood sig
pub fn std.sim.Endpoint.host(addr: u32) -> Endpoint
```

Endpoint matching any port on host `addr`.

<div class="ref-item" id="std-sim-Endpoint-loopback" data-of="std.sim.Endpoint"><a class="ref-name" href="#std-sim-Endpoint-loopback">std.sim.Endpoint.loopback</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/net.blood#L36" target="_blank" rel="noopener" title="std.sim.Endpoint.loopback on GitHub">std/sim/net.blood ↗</a></div>

```blood sig
pub fn std.sim.Endpoint.loopback(port: u16) -> Endpoint
```

Loopback (`127.0.0.1`) endpoint on `port` (`0` matches any loopback port).

<div class="ref-item" id="std-sim-Endpoint-of" data-of="std.sim.Endpoint"><a class="ref-name" href="#std-sim-Endpoint-of">std.sim.Endpoint.of</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/net.blood#L33" target="_blank" rel="noopener" title="std.sim.Endpoint.of on GitHub">std/sim/net.blood ↗</a></div>

```blood sig
pub fn std.sim.Endpoint.of(addr: u32, port: u16) -> Endpoint
```

Exact `(addr, port)` endpoint.

</div>

<div class="ref-item" id="std-sim-Env"><a class="ref-name" href="#std-sim-Env">std.sim.Env</a><a class="ref-of" href="#of-std-sim-Env">24 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/env.blood#L586" target="_blank" rel="noopener" title="std.sim.Env on GitHub">std/sim/env.blood ↗</a></div>

```blood sig
pub struct std.sim.Env
```

Unified controller facade for driving a `std.sim.SimHost` run from one `std.Tape` and one virtual
clock.

<div class="ref-members" id="of-std-sim-Env">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-sim-Env-advance" data-of="std.sim.Env"><a class="ref-name" href="#std-sim-Env-advance">std.sim.Env.advance</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/env.blood#L675" target="_blank" rel="noopener" title="std.sim.Env.advance on GitHub">std/sim/env.blood ↗</a></div>

```blood sig
pub fn std.sim.Env.advance(d: std.time.Duration) needs { ClockCtrl, NetCtrl }
```

Advances virtual monotonic time by `d` (clamping negative durations to zero) and delivers any
network chunks now due.

<div class="ref-item" id="std-sim-Env-advance_ns" data-of="std.sim.Env"><a class="ref-name" href="#std-sim-Env-advance_ns">std.sim.Env.advance_ns</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/env.blood#L682" target="_blank" rel="noopener" title="std.sim.Env.advance_ns on GitHub">std/sim/env.blood ↗</a></div>

```blood sig
pub fn std.sim.Env.advance_ns(ns: u64) needs { ClockCtrl, NetCtrl }
```

Advances virtual monotonic time by `ns` nanoseconds and delivers any network chunks now due
(prefer `Env.advance` for `std.time.Duration` values).

<div class="ref-item" id="std-sim-Env-check_exact" data-of="std.sim.Env"><a class="ref-name" href="#std-sim-Env-check_exact">std.sim.Env.check_exact</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/env.blood#L659" target="_blank" rel="noopener" title="std.sim.Env.check_exact on GitHub">std/sim/env.blood ↗</a></div>

```blood sig
pub fn std.sim.Env.check_exact() -> Option<str> needs { TapeCtrl }
```

Verifies a strict replay matched every draw with zero drift and no unread tail.

<div class="ref-item" id="std-sim-Env-close_gen" data-of="std.sim.Env"><a class="ref-name" href="#std-sim-Env-close_gen">std.sim.Env.close_gen</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/env.blood#L644" target="_blank" rel="noopener" title="std.sim.Env.close_gen on GitHub">std/sim/env.blood ↗</a></div>

```blood sig
pub fn std.sim.Env.close_gen(move lease: GenLease) needs { TapeCtrl, std.Gen }
```

Restores the simulation tape displaced by `Env.open_gen`, returns the runner's updated tape
to the active outer `std.Gen`, and replays the drained `sometimes` events onto it. Must be
called in the same outer `std.Gen` scope as `Env.open_gen` — never inside
`provide { std.Gen.FromTape }`, where `std.Gen.put_tape` routes to `TapeCtrl.put_tape` with
no tape checked out and traps. The `std.Gen.put_tape` call checks the checkout `gen_token`
taken by `Env.open_gen`; a mismatched store or `std.Gen` traps immediately. Outside
`RtMode.Library` `@export` trap boundaries a trap never unwinds, so no state swapped out by
`TapeCtrl.leave_gen` can escape; under `RtMode.Library`, a trap in `std.Gen.put_tape` unwinds
after `TapeCtrl.leave_gen` has already restored the previous simulation tape and drained
`sometimes` events, leaving the original `std.Gen` checked out.

<div class="ref-item" id="std-sim-Env-disk_crash" data-of="std.sim.Env"><a class="ref-name" href="#std-sim-Env-disk_crash">std.sim.Env.disk_crash</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/env.blood#L727" target="_blank" rel="noopener" title="std.sim.Env.disk_crash on GitHub">std/sim/env.blood ↗</a></div>

```blood sig
pub fn std.sim.Env.disk_crash() needs { Disk, TapeCtrl }
```

Runs a tape-driven power-loss crash on the active `SimDisk` using the shared `std.Tape`,
holding `TapeCtrl`'s checkout gate across `Disk.crash_from` (`SimDisk` does not call
`TapeCtrl`).

<div class="ref-item" id="std-sim-Env-disk_faults" data-of="std.sim.Env"><a class="ref-name" href="#std-sim-Env-disk_faults">std.sim.Env.disk_faults</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/env.blood#L734" target="_blank" rel="noopener" title="std.sim.Env.disk_faults on GitHub">std/sim/env.blood ↗</a></div>

```blood sig
pub fn std.sim.Env.disk_faults(f: SimFsFaults) needs { Disk }
```

Sets deterministic disk faults on the active `SimDisk`.

<div class="ref-item" id="std-sim-Env-disk_faults_from_tape" data-of="std.sim.Env"><a class="ref-name" href="#std-sim-Env-disk_faults_from_tape">std.sim.Env.disk_faults_from_tape</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/env.blood#L740" target="_blank" rel="noopener" title="std.sim.Env.disk_faults_from_tape on GitHub">std/sim/env.blood ↗</a></div>

```blood sig
pub fn std.sim.Env.disk_faults_from_tape(max_eio_op: u64, max_space: u64) needs { Disk, TapeCtrl }
```

Draws disk faults from the shared `std.Tape` and installs them on the active `SimDisk`, holding
`TapeCtrl`'s checkout gate across `Disk.faults_from`.

<div class="ref-item" id="std-sim-Env-draws" data-of="std.sim.Env"><a class="ref-name" href="#std-sim-Env-draws">std.sim.Env.draws</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/env.blood#L654" target="_blank" rel="noopener" title="std.sim.Env.draws on GitHub">std/sim/env.blood ↗</a></div>

```blood sig
pub fn std.sim.Env.draws() -> Vec<u64> needs { TapeCtrl }
```

Snapshot of every draw recorded on the shared tape so far.

<div class="ref-item" id="std-sim-Env-heal" data-of="std.sim.Env"><a class="ref-name" href="#std-sim-Env-heal">std.sim.Env.heal</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/env.blood#L703" target="_blank" rel="noopener" title="std.sim.Env.heal on GitHub">std/sim/env.blood ↗</a></div>

```blood sig
pub fn std.sim.Env.heal(from: Endpoint, to: Endpoint) needs { NetCtrl }
```

Removes any one-way partition from `from` to `to`.

<div class="ref-item" id="std-sim-Env-heal_all" data-of="std.sim.Env"><a class="ref-name" href="#std-sim-Env-heal_all">std.sim.Env.heal_all</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/env.blood#L713" target="_blank" rel="noopener" title="std.sim.Env.heal_all on GitHub">std/sim/env.blood ↗</a></div>

```blood sig
pub fn std.sim.Env.heal_all() needs { NetCtrl }
```

Clears every active network partition.

<div class="ref-item" id="std-sim-Env-heal_both" data-of="std.sim.Env"><a class="ref-name" href="#std-sim-Env-heal_both">std.sim.Env.heal_both</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/env.blood#L708" target="_blank" rel="noopener" title="std.sim.Env.heal_both on GitHub">std/sim/env.blood ↗</a></div>

```blood sig
pub fn std.sim.Env.heal_both(a: Endpoint, b: Endpoint) needs { NetCtrl }
```

Removes both directions of any partition between `a` and `b`.

<div class="ref-item" id="std-sim-Env-now_ns" data-of="std.sim.Env"><a class="ref-name" href="#std-sim-Env-now_ns">std.sim.Env.now_ns</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/env.blood#L669" target="_blank" rel="noopener" title="std.sim.Env.now_ns on GitHub">std/sim/env.blood ↗</a></div>

```blood sig
pub fn std.sim.Env.now_ns() -> u64 needs { ClockCtrl }
```

Current virtual monotonic time in nanoseconds without stepping.

<div class="ref-item" id="std-sim-Env-open_gen" data-of="std.sim.Env"><a class="ref-name" href="#std-sim-Env-open_gen">std.sim.Env.open_gen</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/env.blood#L628" target="_blank" rel="noopener" title="std.sim.Env.open_gen on GitHub">std/sim/env.blood ↗</a></div>

```blood sig
pub fn std.sim.Env.open_gen() -> GenLease needs { TapeCtrl, std.Gen }
```

Installs the active outer `std.Gen` tape as the `TapeCtrl` tape and returns a linear
`GenLease` holding the previous simulation tape. Draw inside a lexically scoped
`provide { std.Gen.FromTape } { ... }` block so `Gen.*`, `SimRandom`, `SimNet` faults, and
`SimFs` crash cuts share one replayable tape, then call `Env.close_gen` in the same outer
`std.Gen` scope (use `defer` to restore on `fails` exits). Refuses `TapeCtrl.seed`, `load`,
`load_strict`, and `load_tape` while the runner owns the tape. Non-reentrant on the same
`TapeCtrl`. Because `std.Gen.take_tape` runs before `TapeCtrl.enter_gen`, a trap in `enter_gen`
leaves the outer `std.Gen` checked out if caught at an `RtMode.Library` `@export` boundary
(outside `RtMode.Library`, traps never unwind).

<div class="ref-item" id="std-sim-Env-partition" data-of="std.sim.Env"><a class="ref-name" href="#std-sim-Env-partition">std.sim.Env.partition</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/env.blood#L693" target="_blank" rel="noopener" title="std.sim.Env.partition on GitHub">std/sim/env.blood ↗</a></div>

```blood sig
pub fn std.sim.Env.partition(from: Endpoint, to: Endpoint) needs { NetCtrl }
```

Installs a one-way network partition from `from` to `to`.

<div class="ref-item" id="std-sim-Env-partition_both" data-of="std.sim.Env"><a class="ref-name" href="#std-sim-Env-partition_both">std.sim.Env.partition_both</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/env.blood#L698" target="_blank" rel="noopener" title="std.sim.Env.partition_both on GitHub">std/sim/env.blood ↗</a></div>

```blood sig
pub fn std.sim.Env.partition_both(a: Endpoint, b: Endpoint) needs { NetCtrl }
```

Installs a symmetric network partition between `a` and `b`.

<div class="ref-item" id="std-sim-Env-push_arg" data-of="std.sim.Env"><a class="ref-name" href="#std-sim-Env-push_arg">std.sim.Env.push_arg</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/env.blood#L753" target="_blank" rel="noopener" title="std.sim.Env.push_arg on GitHub">std/sim/env.blood ↗</a></div>

```blood sig
pub fn std.sim.Env.push_arg(a: str) needs { EnvCtrl }
```

Appends a command-line argument to the active `SimEnvStore`.

<div class="ref-item" id="std-sim-Env-replay" data-of="std.sim.Env"><a class="ref-name" href="#std-sim-Env-replay">std.sim.Env.replay</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/env.blood#L597" target="_blank" rel="noopener" title="std.sim.Env.replay on GitHub">std/sim/env.blood ↗</a></div>

```blood sig
pub fn std.sim.Env.replay(draws: Vec<u64>) needs { TapeCtrl, ClockCtrl, NetCtrl }
```

Loads `draws` in clamping replay mode and resets virtual time and simulated network state.

<div class="ref-item" id="std-sim-Env-replay_strict" data-of="std.sim.Env"><a class="ref-name" href="#std-sim-Env-replay_strict">std.sim.Env.replay_strict</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/env.blood#L604" target="_blank" rel="noopener" title="std.sim.Env.replay_strict on GitHub">std/sim/env.blood ↗</a></div>

```blood sig
pub fn std.sim.Env.replay_strict(draws: Vec<u64>) needs { TapeCtrl, ClockCtrl, NetCtrl }
```

Loads `draws` in strict replay mode and resets virtual time and simulated network state.

<div class="ref-item" id="std-sim-Env-replay_token" data-of="std.sim.Env"><a class="ref-name" href="#std-sim-Env-replay_token">std.sim.Env.replay_token</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/env.blood#L664" target="_blank" rel="noopener" title="std.sim.Env.replay_token on GitHub">std/sim/env.blood ↗</a></div>

```blood sig
pub fn std.sim.Env.replay_token(suite: str, seed: u64) -> str needs { TapeCtrl }
```

Encodes the recorded draws as a `bt1_` replay token.

<div class="ref-item" id="std-sim-Env-seed" data-of="std.sim.Env"><a class="ref-name" href="#std-sim-Env-seed">std.sim.Env.seed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/env.blood#L590" target="_blank" rel="noopener" title="std.sim.Env.seed on GitHub">std/sim/env.blood ↗</a></div>

```blood sig
pub fn std.sim.Env.seed(seed: u64) needs { TapeCtrl, ClockCtrl, NetCtrl }
```

Resets the shared tape to `seed`, resets virtual time to `0`, and clears all simulated network
state (sockets, in-flight chunks, partitions, faults, and ephemeral port counter).

<div class="ref-item" id="std-sim-Env-set_hostname" data-of="std.sim.Env"><a class="ref-name" href="#std-sim-Env-set_hostname">std.sim.Env.set_hostname</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/env.blood#L758" target="_blank" rel="noopener" title="std.sim.Env.set_hostname on GitHub">std/sim/env.blood ↗</a></div>

```blood sig
pub fn std.sim.Env.set_hostname(h: str) needs { EnvCtrl }
```

Sets the hostname returned by `std.sys.Env.hostname` in the active `SimEnvStore`.

<div class="ref-item" id="std-sim-Env-set_net_faults" data-of="std.sim.Env"><a class="ref-name" href="#std-sim-Env-set_net_faults">std.sim.Env.set_net_faults</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/env.blood#L688" target="_blank" rel="noopener" title="std.sim.Env.set_net_faults on GitHub">std/sim/env.blood ↗</a></div>

```blood sig
pub fn std.sim.Env.set_net_faults(faults: NetFaults) needs { NetCtrl }
```

Configures tape-driven network faults on the active `SimNet`.

<div class="ref-item" id="std-sim-Env-set_var" data-of="std.sim.Env"><a class="ref-name" href="#std-sim-Env-set_var">std.sim.Env.set_var</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/env.blood#L748" target="_blank" rel="noopener" title="std.sim.Env.set_var on GitHub">std/sim/env.blood ↗</a></div>

```blood sig
pub fn std.sim.Env.set_var(name: str, value: str) needs { EnvCtrl }
```

Sets an environment variable in the active `SimEnvStore` (invalid names or NUL values are
ignored without modifying existing entries).

<div class="ref-item" id="std-sim-Env-step_partition" data-of="std.sim.Env"><a class="ref-name" href="#std-sim-Env-step_partition">std.sim.Env.step_partition</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/env.blood#L720" target="_blank" rel="noopener" title="std.sim.Env.step_partition on GitHub">std/sim/env.blood ↗</a></div>

```blood sig
pub fn std.sim.Env.step_partition(a: Endpoint, b: Endpoint, flip_one_in: u64) -> bool needs { NetCtrl, TapeCtrl }
```

Draws from the shared tape whether to toggle a symmetric partition between `a` and `b`
(`flip_one_in == 0` never toggles; choice `0` keeps the current state when `flip_one_in >= 2`).
Returns `true` iff `a` and `b` are partitioned after this step.

</div>

<div class="ref-item" id="std-sim-EnvState"><a class="ref-name" href="#std-sim-EnvState">std.sim.EnvState</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/env.blood#L453" target="_blank" rel="noopener" title="std.sim.EnvState on GitHub">std/sim/env.blood ↗</a></div>

```blood sig
pub struct std.sim.EnvState
```

Mutable state behind one `SimEnvStore`: variables, arguments, and host name.

<div class="ref-item" id="std-sim-GenLease"><a class="ref-name" href="#std-sim-GenLease">std.sim.GenLease</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/env.blood#L613" target="_blank" rel="noopener" title="std.sim.GenLease on GitHub">std/sim/env.blood ↗</a></div>

```blood sig
pub linear struct std.sim.GenLease
```

Linear lease returned by `Env.open_gen`: holds the simulation tape that was displaced when
the outer `std.Gen` runner tape was installed into `TapeCtrl`, its `TapeCtrl` lease id, and
the outer `std.Gen` checkout token. Consume it with `Env.close_gen`.

<div class="ref-item" id="std-sim-MemTree"><a class="ref-name" href="#std-sim-MemTree">std.sim.MemTree</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/fs.blood#L3174" target="_blank" rel="noopener" title="std.sim.MemTree on GitHub">std/sim/fs.blood ↗</a></div>

```blood sig
pub struct std.sim.MemTree { files: std.Map<str, std.Vec<u8>>, dirs: std.Set<str>, links: std.Map<str, str> }
```

In-memory file system for deterministic tests: files, directories (`"/"` and `"."` exist
initially) and symlinks. A test owns its `MemTree` and mutates it through the `mem_tree` fns'
`mut fs` argument; no layer holds it.

<div class="ref-item" id="std-sim-MemTreeCopy"><a class="ref-name" href="#std-sim-MemTreeCopy">std.sim.MemTreeCopy</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/fs.blood#L2967" target="_blank" rel="noopener" title="std.sim.MemTreeCopy on GitHub">std/sim/fs.blood ↗</a></div>

```blood sig
pub struct std.sim.MemTreeCopy { fail_if_exists: bool, stage: MemTreeCopyStage, same_inode: bool }
```

Sans-I/O validator for copying `from` to `to`, shared by `MemFs` (direct `MemTree` lookups)
and `SimFs` (through `std.sim.Disk`). Keeps empty/NUL/trailing-separator (`/` and `\`)
checks, non-file rejection, `FailIfExists`, hard-link self-copy detection, and resolved-path
self-copy detection in one place and one exact order.

<div class="ref-item" id="std-sim-MemTreeOpened"><a class="ref-name" href="#std-sim-MemTreeOpened">std.sim.MemTreeOpened</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/fs.blood#L896" target="_blank" rel="noopener" title="std.sim.MemTreeOpened on GitHub">std/sim/fs.blood ↗</a></div>

```blood sig
pub struct std.sim.MemTreeOpened { path: str, id: u64, existed: bool, is_dir: bool, raw: i32 }
```

Result of opening a path inside a `MemTree` via [`std.sim.mem_tree_open`](std-sim.html#std-sim-mem_tree_open).

<div class="ref-item" id="std-sim-NetDecision"><a class="ref-name" href="#std-sim-NetDecision">std.sim.NetDecision</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/net.blood#L69" target="_blank" rel="noopener" title="std.sim.NetDecision on GitHub">std/sim/net.blood ↗</a></div>

```blood sig
pub struct std.sim.NetDecision { short_limit: u64, inject_eagain: bool, inject_reset: bool, drop_chunk: bool, delay_ns: u64 }
```

Pre-drawn fault choices for one socket operation (drawn via `TapeCtrl` before locking
`NetState`, so mutexes are never nested). `drop_chunk` applies only to UDP datagrams and is
ignored on TCP streams.

<div class="ref-item" id="std-sim-NetFaults"><a class="ref-name" href="#std-sim-NetFaults">std.sim.NetFaults</a><a class="ref-of" href="#of-std-sim-NetFaults">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/net.blood#L52" target="_blank" rel="noopener" title="std.sim.NetFaults on GitHub">std/sim/net.blood ↗</a></div>

```blood sig
pub struct std.sim.NetFaults { short_io: bool, eagain_one_in: u64, reset_one_in: u64, base_delay_ns: u64, max_jitter_ns: u64, drop_one_in: u64, connect_timeout_one_in: u64 }
```

Tape-driven fault injection knobs for `SimNet`. Choice `0` on `std.Tape` always selects the
healthy path so shrinking removes unnecessary faults.

`drop_one_in` applies only to UDP datagrams (`send_to` and connected datagram sends); it is
ignored on TCP streams so it never removes bytes from the middle of a stream. Use `reset_one_in`,
`eagain_one_in`, `short_io`, or `base_delay_ns`/`max_jitter_ns` to fault TCP streams.

<div class="ref-members" id="of-std-sim-NetFaults">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-sim-NetFaults-none" data-of="std.sim.NetFaults"><a class="ref-name" href="#std-sim-NetFaults-none">std.sim.NetFaults.none</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/net.blood#L63" target="_blank" rel="noopener" title="std.sim.NetFaults.none on GitHub">std/sim/net.blood ↗</a></div>

```blood sig
pub fn std.sim.NetFaults.none() -> NetFaults
```

Clean network with zero injected faults and immediate zero-delay delivery.

</div>

<div class="ref-item" id="std-sim-NetState"><a class="ref-name" href="#std-sim-NetState">std.sim.NetState</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/net.blood#L178" target="_blank" rel="noopener" title="std.sim.NetState on GitHub">std/sim/net.blood ↗</a></div>

```blood sig
pub struct std.sim.NetState
```

Complete in-memory state of one simulated IPv4 network.

<div class="ref-item" id="std-sim-Partition"><a class="ref-name" href="#std-sim-Partition">std.sim.Partition</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/net.blood#L40" target="_blank" rel="noopener" title="std.sim.Partition on GitHub">std/sim/net.blood ↗</a></div>

```blood sig
pub struct std.sim.Partition { from: Endpoint, to: Endpoint }
```

One directional partition rule blocking traffic from `from` to `to`.

<div class="ref-item" id="std-sim-SimBarrier"><a class="ref-name" href="#std-sim-SimBarrier">std.sim.SimBarrier</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/fs.blood#L89" target="_blank" rel="noopener" title="std.sim.SimBarrier on GitHub">std/sim/fs.blood ↗</a></div>

```blood sig
pub struct std.sim.SimBarrier { epoch: u64, live: MemTree, ino: std.Map<str, u64>, pending: std.Vec<SimRename>, pending_exchanges: std.Vec<SimExchange>, same_parent_origins: std.Vec<SimOrigin>, next_seq: u64, dir: str, id: u64, bytes: std.Vec<u8>, mtime_by_id: std.Map<u64, i64>, dir_mtime: std.Option<i64>, mtime: std.Option<i64> }
```

One volatile write-order barrier recorded by `SyncAs(_, Ordered)` when `ordered_volatile` is
enabled: the global monotonic epoch, the live namespace snapshot at the barrier (upper bound if
a crash drops this barrier), and the directory path or file `(id, bytes)` flushed at the barrier.

<div class="ref-item" id="std-sim-SimExchange"><a class="ref-name" href="#std-sim-SimExchange">std.sim.SimExchange</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/fs.blood#L68" target="_blank" rel="noopener" title="std.sim.SimExchange on GitHub">std/sim/fs.blood ↗</a></div>

```blood sig
pub struct std.sim.SimExchange { id_a: u64, id_b: u64, dir_a: str, dir_b: str, seq: u64 }
```

An unlanded atomic exchange linking both exchanged inodes and both parent directories so a
partial-directory sync or crash lands both halves and reconciles both directories together.

<div class="ref-item" id="std-sim-SimFd"><a class="ref-name" href="#std-sim-SimFd">std.sim.SimFd</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/fs.blood#L48" target="_blank" rel="noopener" title="std.sim.SimFd on GitHub">std/sim/fs.blood ↗</a></div>

```blood sig
pub struct std.sim.SimFd { path: str, id: u64, dir: bool, pos: u64, how: std.sys.OpenHow, lock: SimLock }
```

An open descriptor: the inode it opened (it outlives its path), whether it is a directory, the
path it was opened at as a label, its cursor and a non-append write's, and its inode-keyed lock.

<div class="ref-item" id="std-sim-SimFs"><a class="ref-name" href="#std-sim-SimFs">std.sim.SimFs</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/fs.blood#L122" target="_blank" rel="noopener" title="std.sim.SimFs on GitHub">std/sim/fs.blood ↗</a></div>

```blood sig
pub struct std.sim.SimFs { live: MemTree, disk: MemTree, ino: std.Map<str, u64>, disk_ino: std.Map<str, u64>, disk_link_ino: std.Map<str, u64>, disk_dir_ino: std.Map<str, u64>, synced: std.Map<u64, std.Vec<u8>>, files_by_id: std.Map<u64, std.Vec<u8>>, mtime_by_id: std.Map<u64, i64>, disk_mtime: std.Map<u64, i64>, clock_ns: i64, pending: std.Vec<SimRename>, pending_exchanges: std.Vec<SimExchange>, same_parent_origins: std.Vec<SimOrigin>, next_seq: u64, fds: std.Vec<std.Option<SimFd>>, free_fds: std.Vec<u64>, diverged_inodes: std.Set<u64>, has_unlinked_open: bool, ranges: std.Vec<SimRangeLock>, next_id: u64, ops: u64, faults: SimFsFaults, read_ops: u64, meta_ops: u64, eintr_ops: u64, write_ops: u64, ordered_epoch: u64, barriers: std.Vec<SimBarrier>, edges: u64, cut_at: u64, cut_before: bool, cut_hit: bool, .. }
```

The two tiers: `live` is what reads see and `disk` what a crash keeps. `ino` and `disk_ino`
name the file id each path reaches in each tier; `synced` holds each id's last flushed bytes,
so a name that lands later lands with what its file had flushed. Construct with `sim_fs` and
mutate through `sim_fs_run`, `sim_fs_crash`, or `sim_fs_crash_from` so `dirty_sync` stays
aligned with `files_by_id`, `synced`, and `disk.files`.

- `edges: u64`: Mutating edges seen since `std.sim.SimOp.Cut` last reset the count, including failing ops that already mutated state (short writes and `drop_dirty_on_sync_eio` drops).
- `cut_at: u64`: The edge `std.sim.SimOp.Cut` stops at (`0`: never).
- `cut_hit: bool`: Whether the armed cut fired (so a sweep can tell it from a real failure).

<div class="ref-item" id="std-sim-SimFsFaults"><a class="ref-name" href="#std-sim-SimFsFaults">std.sim.SimFsFaults</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/fs.blood#L16" target="_blank" rel="noopener" title="std.sim.SimFsFaults on GitHub">std/sim/fs.blood ↗</a></div>

```blood sig
pub struct std.sim.SimFsFaults { eio_at: u64, space: u64, eintr_mask: u64, read_eio_at: u64, meta_eio_at: u64, short_write_at: u64, drop_dirty_on_sync_eio: bool, ordered_volatile: bool, subsector_tear: bool }
```

What a `SimDisk` fails on purpose: the `eio_at`th write, sync or truncate fails `EIO` (`0`:
never), and one that would grow the files past `space` bytes fails `ENOSPC` (`0`: no cap).
Optional fields fault reads, metadata, `EINTR` (bitmask of I/O calls), descriptor short writes
(prefix applied then `EIO`), dropping dirty file pages when sync fails `EIO`, volatile global
write-order barriers for `SyncMode.Ordered` (`ordered_volatile`), and intra-512 B sector tears
(`subsector_tear`). A lock another descriptor holds fails `EAGAIN` with no fault set.

<div class="ref-item" id="std-sim-SimOrigin"><a class="ref-name" href="#std-sim-SimOrigin">std.sim.SimOrigin</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/fs.blood#L79" target="_blank" rel="noopener" title="std.sim.SimOrigin on GitHub">std/sim/fs.blood ↗</a></div>

```blood sig
pub struct std.sim.SimOrigin { from: str, cur: str, id: u64, seq: u64 }
```

An unlanded same-parent rename tracking the current live alias `cur` back to a durable (or
barrier-visible) origin `from` of the same inode `id`, kept out of `pending` until flushed
by a cross-parent move, exchange, or sync promotion.

<div class="ref-item" id="std-sim-SimRangeLock"><a class="ref-name" href="#std-sim-SimRangeLock">std.sim.SimRangeLock</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/fs.blood#L38" target="_blank" rel="noopener" title="std.sim.SimRangeLock on GitHub">std/sim/fs.blood ↗</a></div>

```blood sig
pub struct std.sim.SimRangeLock { slot: u64, id: u64, start: u64, len: u64, exclusive: bool }
```

One Open File Description byte-range lock held on a virtual descriptor in `SimFs`, kept
separate from whole-file `SimFd.lock`.

<div class="ref-item" id="std-sim-SimRename"><a class="ref-name" href="#std-sim-SimRename">std.sim.SimRename</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/fs.blood#L58" target="_blank" rel="noopener" title="std.sim.SimRename on GitHub">std/sim/fs.blood ↗</a></div>

```blood sig
pub struct std.sim.SimRename { from: str, id: u64, seq: u64, from_origin: bool, is_link: bool }
```

A name moved across directories that neither has landed yet; a crash lands both sides together.


## Enums

<div class="ref-item" id="std-sim-MemTreeCopyNeed"><a class="ref-name" href="#std-sim-MemTreeCopyNeed">std.sim.MemTreeCopyNeed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/fs.blood#L2946" target="_blank" rel="noopener" title="std.sim.MemTreeCopyNeed on GitHub">std/sim/fs.blood ↗</a></div>

```blood sig
pub enum std.sim.MemTreeCopyNeed { Stat { is_to: bool, allow_missing: bool }, Resolve { is_to: bool }, Ready { to_abs: str } }
```

Next lookup requested while validating a `MemTree` copy from `from` to `to`.

<div class="ref-item" id="std-sim-MemTreeCopyStage"><a class="ref-name" href="#std-sim-MemTreeCopyStage">std.sim.MemTreeCopyStage</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/fs.blood#L2953" target="_blank" rel="noopener" title="std.sim.MemTreeCopyStage on GitHub">std/sim/fs.blood ↗</a></div>

```blood sig
pub enum std.sim.MemTreeCopyStage { TrailFrom, TrailTo, Src, Dst { src_inode: u64 }, ResolveFrom, ResolveTo { from_abs: str }, Done }
```

Phase tracked inside [`std.sim.MemTreeCopy`](std-sim.html#std-sim-MemTreeCopy).

<div class="ref-item" id="std-sim-SimLock"><a class="ref-name" href="#std-sim-SimLock">std.sim.SimLock</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/fs.blood#L29" target="_blank" rel="noopener" title="std.sim.SimLock on GitHub">std/sim/fs.blood ↗</a></div>

```blood sig
pub enum std.sim.SimLock { Free, Shared, Exclusive }
```

<div class="ref-item" id="std-sim-SimOp"><a class="ref-name" href="#std-sim-SimOp">std.sim.SimOp</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/fs.blood#L186" target="_blank" rel="noopener" title="std.sim.SimOp on GitHub">std/sim/fs.blood ↗</a></div>

```blood sig
pub enum std.sim.SimOp { Read { path: str }, Write { path: str, bytes: std.Vec<u8> }, List { path: str }, Stat { path: str }, Remove { path: str }, Rename { from: str, to: str }, Exchange { from: str, to: str }, Link { from: str, to: str }, Symlink { target: str, link: str }, SetTimes { path: str, atime: std.sys.FileTime, mtime: std.sys.FileTime, follow: bool }, CreateDir { path: str }, ReadLink { path: str }, Resolve { path: str }, Exists { path: str }, MakeDirAll { path: str }, RemoveTree { path: str }, Open { path: str, how: std.sys.OpenHow }, ReadSome { fd: i32 }, ReadSomeMax { fd: i32, max_bytes: u64 }, ReadAt { fd: i32, at: u64, len: u64 }, WriteAt { fd: i32, at: u64, bytes: std.Vec<u8> }, WriteFd { fd: i32, bytes: std.Vec<u8> }, Sync { fd: i32 }, SyncAs { fd: i32, mode: std.os.SyncMode }, OrderedVolatile, Lock { fd: i32, how: std.os.FlockMode }, StatFd { fd: i32 }, Truncate { fd: i32, len: u64 }, SetTimesFd { fd: i32, atime: std.sys.FileTime, mtime: std.sys.FileTime }, Close { fd: i32 }, Reset, Cut { at: u64, before: bool }, CutState, CutCrash { seed: u64 }, Dump }
```

One `std.sys.Fs` call as `std.sim.Disk.run` takes it; a descriptor is its raw number.

- `Write { path: str, bytes: std.Vec<u8> }`: A whole-file replacement, durable the moment it answers, as `std.sys.Fs.write` is (`std.os.save_atomic`): it lands the bytes and the name together, so no later `fsync` is owed.
- `SyncAs { fd: i32, mode: std.os.SyncMode }`: Flush `fd` under `mode`: `Stable` persists like `Sync` (draining prior barriers); `Ordered` persists like `Sync` unless `ordered_volatile` is set, in which case it records a global monotonic write-order barrier without updating durable storage.
- `OrderedVolatile`: Whether `ordered_volatile` is enabled (returns `Flag` without advancing counters or edges).
- `Reset`: Replace the whole simulated disk with an empty one (counters and faults reset).
- `Cut { at: u64, before: bool }`: Arm a deterministic power-loss cut at mutating edge `at`, or reset the edge count (`at: 0`) for a baseline pass. `before` cuts just before that edge applies; otherwise just after it lands in the live tier.
- `CutState`: How many mutating edges the disk has seen, and whether the armed cut fired.
- `CutCrash { seed: u64 }`: Replay a power loss from `seed` at the cut: unsynced names land or drop, and dirty files keep their durable bytes, land whole, or tear at a seed-drawn offset.
- `Dump`: Snapshot of durable disk files `(path, bytes)`, sorted by path for determinism.

<div class="ref-item" id="std-sim-SimOut"><a class="ref-name" href="#std-sim-SimOut">std.sim.SimOut</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/fs.blood#L239" target="_blank" rel="noopener" title="std.sim.SimOut on GitHub">std/sim/fs.blood ↗</a></div>

```blood sig
pub enum std.sim.SimOut { Done, Bytes { bytes: std.Vec<u8> }, Text { text: str }, Entries { entries: std.Vec<std.sys.DirEntry> }, Meta { stat: std.sys.Stat }, Flag { yes: bool }, Fd { raw: i32 }, Cut { edges: u64, hit: bool }, Files { files: std.Vec<(str, std.Vec<u8>)> } }
```

What a `SimOp` answers.


## Services

<div class="ref-item" id="std-sim-ClockCtrl"><a class="ref-name" href="#std-sim-ClockCtrl">std.sim.ClockCtrl</a><a class="ref-of" href="#of-std-sim-ClockCtrl">11 operations</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/env.blood#L316" target="_blank" rel="noopener" title="std.sim.ClockCtrl on GitHub">std/sim/env.blood ↗</a></div>

```blood sig
pub shareable service std.sim.ClockCtrl
```

Control service for the virtual monotonic and wall clocks.

<div class="ref-members" id="of-std-sim-ClockCtrl">

<p class="ref-sub">Operations</p>

<div class="ref-item" id="std-sim-ClockCtrl-advance" data-of="std.sim.ClockCtrl"><a class="ref-name" href="#std-sim-ClockCtrl-advance">std.sim.ClockCtrl.advance</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/env.blood#L324" target="_blank" rel="noopener" title="std.sim.ClockCtrl.advance on GitHub">std/sim/env.blood ↗</a></div>

```blood sig
fn std.sim.ClockCtrl.advance(ns: u64)
```

Advances monotonic time by `ns` nanoseconds (saturating at `u64.MAX`).

<div class="ref-item" id="std-sim-ClockCtrl-now_ns" data-of="std.sim.ClockCtrl"><a class="ref-name" href="#std-sim-ClockCtrl-now_ns">std.sim.ClockCtrl.now_ns</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/env.blood#L318" target="_blank" rel="noopener" title="std.sim.ClockCtrl.now_ns on GitHub">std/sim/env.blood ↗</a></div>

```blood sig
fn std.sim.ClockCtrl.now_ns() -> u64
```

Current monotonic time in nanoseconds, advancing by `auto_step_ns` after reading.

<div class="ref-item" id="std-sim-ClockCtrl-peek_ns" data-of="std.sim.ClockCtrl"><a class="ref-name" href="#std-sim-ClockCtrl-peek_ns">std.sim.ClockCtrl.peek_ns</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/env.blood#L320" target="_blank" rel="noopener" title="std.sim.ClockCtrl.peek_ns on GitHub">std/sim/env.blood ↗</a></div>

```blood sig
fn std.sim.ClockCtrl.peek_ns() -> u64
```

Current monotonic time in nanoseconds without applying `auto_step_ns`.

<div class="ref-item" id="std-sim-ClockCtrl-reset" data-of="std.sim.ClockCtrl"><a class="ref-name" href="#std-sim-ClockCtrl-reset">std.sim.ClockCtrl.reset</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/env.blood#L338" target="_blank" rel="noopener" title="std.sim.ClockCtrl.reset on GitHub">std/sim/env.blood ↗</a></div>

```blood sig
fn std.sim.ClockCtrl.reset()
```

Resets the virtual clock back to zero with no skew or step.

<div class="ref-item" id="std-sim-ClockCtrl-set_mono" data-of="std.sim.ClockCtrl"><a class="ref-name" href="#std-sim-ClockCtrl-set_mono">std.sim.ClockCtrl.set_mono</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/env.blood#L326" target="_blank" rel="noopener" title="std.sim.ClockCtrl.set_mono on GitHub">std/sim/env.blood ↗</a></div>

```blood sig
fn std.sim.ClockCtrl.set_mono(ns: u64)
```

Sets monotonic time to `ns` nanoseconds (monotonic: ignores values below current).

<div class="ref-item" id="std-sim-ClockCtrl-set_step" data-of="std.sim.ClockCtrl"><a class="ref-name" href="#std-sim-ClockCtrl-set_step">std.sim.ClockCtrl.set_step</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/env.blood#L332" target="_blank" rel="noopener" title="std.sim.ClockCtrl.set_step on GitHub">std/sim/env.blood ↗</a></div>

```blood sig
fn std.sim.ClockCtrl.set_step(step_ns: u64)
```

Sets the automatic increment added on each `Clock.now` / `Clock.wall` read (`0` disables).

<div class="ref-item" id="std-sim-ClockCtrl-set_wall_base" data-of="std.sim.ClockCtrl"><a class="ref-name" href="#std-sim-ClockCtrl-set_wall_base">std.sim.ClockCtrl.set_wall_base</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/env.blood#L328" target="_blank" rel="noopener" title="std.sim.ClockCtrl.set_wall_base on GitHub">std/sim/env.blood ↗</a></div>

```blood sig
fn std.sim.ClockCtrl.set_wall_base(ns: i64)
```

Sets the wall-clock epoch base (nanoseconds since Unix epoch at `mono_ns == 0`).

<div class="ref-item" id="std-sim-ClockCtrl-set_wall_skew" data-of="std.sim.ClockCtrl"><a class="ref-name" href="#std-sim-ClockCtrl-set_wall_skew">std.sim.ClockCtrl.set_wall_skew</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/env.blood#L330" target="_blank" rel="noopener" title="std.sim.ClockCtrl.set_wall_skew on GitHub">std/sim/env.blood ↗</a></div>

```blood sig
fn std.sim.ClockCtrl.set_wall_skew(skew_ns: i64)
```

Sets signed wall-clock skew relative to `wall_base_ns + mono_ns` (for clock-jump tests).

<div class="ref-item" id="std-sim-ClockCtrl-sleep" data-of="std.sim.ClockCtrl"><a class="ref-name" href="#std-sim-ClockCtrl-sleep">std.sim.ClockCtrl.sleep</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/env.blood#L334" target="_blank" rel="noopener" title="std.sim.ClockCtrl.sleep on GitHub">std/sim/env.blood ↗</a></div>

```blood sig
fn std.sim.ClockCtrl.sleep(ns: u64)
```

Advances virtual monotonic time by `ns` and records one virtual sleep.

<div class="ref-item" id="std-sim-ClockCtrl-sleeps" data-of="std.sim.ClockCtrl"><a class="ref-name" href="#std-sim-ClockCtrl-sleeps">std.sim.ClockCtrl.sleeps</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/env.blood#L336" target="_blank" rel="noopener" title="std.sim.ClockCtrl.sleeps on GitHub">std/sim/env.blood ↗</a></div>

```blood sig
fn std.sim.ClockCtrl.sleeps() -> u64
```

Total number of virtual `Clock.sleep` calls served.

<div class="ref-item" id="std-sim-ClockCtrl-wall_now" data-of="std.sim.ClockCtrl"><a class="ref-name" href="#std-sim-ClockCtrl-wall_now">std.sim.ClockCtrl.wall_now</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/env.blood#L322" target="_blank" rel="noopener" title="std.sim.ClockCtrl.wall_now on GitHub">std/sim/env.blood ↗</a></div>

```blood sig
fn std.sim.ClockCtrl.wall_now() -> std.time.Timestamp
```

Current wall clock reading (`wall_base_ns + mono_ns + wall_skew_ns`), stepping if enabled.

</div>

<div class="ref-item" id="std-sim-CutSweepTarget"><a class="ref-name" href="#std-sim-CutSweepTarget">std.sim.CutSweepTarget</a><a class="ref-of" href="#of-std-sim-CutSweepTarget">3 operations</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/fs.blood#L2587" target="_blank" rel="noopener" title="std.sim.CutSweepTarget on GitHub">std/sim/fs.blood ↗</a></div>

```blood sig
pub service std.sim.CutSweepTarget
```

The three steps one cut sweep drives: a pre-operation tree, the operation under test, and the
recovery invariant. A caller implements this layer beside `std.sim.Disk` and `std.sys.SimFs`
instead of hand-rolling a `Cuts`/`Process` harness (a closure cannot carry `needs { Fs }`
into a non-inline helper, so the body arrives as a service).

<div class="ref-members" id="of-std-sim-CutSweepTarget">

<p class="ref-sub">Operations</p>

<div class="ref-item" id="std-sim-CutSweepTarget-run" data-of="std.sim.CutSweepTarget"><a class="ref-name" href="#std-sim-CutSweepTarget-run">std.sim.CutSweepTarget.run</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/fs.blood#L2589" target="_blank" rel="noopener" title="std.sim.CutSweepTarget.run on GitHub">std/sim/fs.blood ↗</a></div>

```blood sig
fn std.sim.CutSweepTarget.run() fails { std.sys.IoError }
```

<div class="ref-item" id="std-sim-CutSweepTarget-setup" data-of="std.sim.CutSweepTarget"><a class="ref-name" href="#std-sim-CutSweepTarget-setup">std.sim.CutSweepTarget.setup</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/fs.blood#L2588" target="_blank" rel="noopener" title="std.sim.CutSweepTarget.setup on GitHub">std/sim/fs.blood ↗</a></div>

```blood sig
fn std.sim.CutSweepTarget.setup() fails { std.sys.IoError }
```

<div class="ref-item" id="std-sim-CutSweepTarget-verify" data-of="std.sim.CutSweepTarget"><a class="ref-name" href="#std-sim-CutSweepTarget-verify">std.sim.CutSweepTarget.verify</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/fs.blood#L2590" target="_blank" rel="noopener" title="std.sim.CutSweepTarget.verify on GitHub">std/sim/fs.blood ↗</a></div>

```blood sig
fn std.sim.CutSweepTarget.verify() -> bool fails { std.sys.IoError }
```

</div>

<div class="ref-item" id="std-sim-Disk"><a class="ref-name" href="#std-sim-Disk">std.sim.Disk</a><a class="ref-of" href="#of-std-sim-Disk">5 operations</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/fs.blood#L2549" target="_blank" rel="noopener" title="std.sim.Disk on GitHub">std/sim/fs.blood ↗</a></div>

```blood sig
pub shareable service std.sim.Disk
```

The disk a `std.sys.SimFs` writes through: `run` one op, `crash` or `crash_from` it, or set
its `faults` directly or from a `std.Tape`.

<div class="ref-members" id="of-std-sim-Disk">

<p class="ref-sub">Operations</p>

<div class="ref-item" id="std-sim-Disk-crash" data-of="std.sim.Disk"><a class="ref-name" href="#std-sim-Disk-crash">std.sim.Disk.crash</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/fs.blood#L2551" target="_blank" rel="noopener" title="std.sim.Disk.crash on GitHub">std/sim/fs.blood ↗</a></div>

```blood sig
fn std.sim.Disk.crash(seed: u64)
```

<div class="ref-item" id="std-sim-Disk-crash_from" data-of="std.sim.Disk"><a class="ref-name" href="#std-sim-Disk-crash_from">std.sim.Disk.crash_from</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/fs.blood#L2552" target="_blank" rel="noopener" title="std.sim.Disk.crash_from on GitHub">std/sim/fs.blood ↗</a></div>

```blood sig
fn std.sim.Disk.crash_from(mut t: std.Tape)
```

<div class="ref-item" id="std-sim-Disk-faults" data-of="std.sim.Disk"><a class="ref-name" href="#std-sim-Disk-faults">std.sim.Disk.faults</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/fs.blood#L2555" target="_blank" rel="noopener" title="std.sim.Disk.faults on GitHub">std/sim/fs.blood ↗</a></div>

```blood sig
fn std.sim.Disk.faults(f: SimFsFaults)
```

Replaces the fault policy. The operation counts carry on, except that a different
`eintr_mask` restarts its own.

<div class="ref-item" id="std-sim-Disk-faults_from" data-of="std.sim.Disk"><a class="ref-name" href="#std-sim-Disk-faults_from">std.sim.Disk.faults_from</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/fs.blood#L2556" target="_blank" rel="noopener" title="std.sim.Disk.faults_from on GitHub">std/sim/fs.blood ↗</a></div>

```blood sig
fn std.sim.Disk.faults_from(mut t: std.Tape, max_eio_op: u64, max_space: u64)
```

<div class="ref-item" id="std-sim-Disk-run" data-of="std.sim.Disk"><a class="ref-name" href="#std-sim-Disk-run">std.sim.Disk.run</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/fs.blood#L2550" target="_blank" rel="noopener" title="std.sim.Disk.run on GitHub">std/sim/fs.blood ↗</a></div>

```blood sig
fn std.sim.Disk.run(op: SimOp) -> SimOut fails { std.sys.IoError }
```

</div>

<div class="ref-item" id="std-sim-EnvCtrl"><a class="ref-name" href="#std-sim-EnvCtrl">std.sim.EnvCtrl</a><a class="ref-of" href="#of-std-sim-EnvCtrl">9 operations</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/env.blood#L460" target="_blank" rel="noopener" title="std.sim.EnvCtrl on GitHub">std/sim/env.blood ↗</a></div>

```blood sig
pub shareable service std.sim.EnvCtrl
```

Control service for the simulated `std.sys.Env` inside `SimHost`.

<div class="ref-members" id="of-std-sim-EnvCtrl">

<p class="ref-sub">Operations</p>

<div class="ref-item" id="std-sim-EnvCtrl-arg" data-of="std.sim.EnvCtrl"><a class="ref-name" href="#std-sim-EnvCtrl-arg">std.sim.EnvCtrl.arg</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/env.blood#L474" target="_blank" rel="noopener" title="std.sim.EnvCtrl.arg on GitHub">std/sim/env.blood ↗</a></div>

```blood sig
fn std.sim.EnvCtrl.arg(i: u64) -> std.Option<str>
```

Returns the `i`th simulated command-line argument.

<div class="ref-item" id="std-sim-EnvCtrl-arg_bytes" data-of="std.sim.EnvCtrl"><a class="ref-name" href="#std-sim-EnvCtrl-arg_bytes">std.sim.EnvCtrl.arg_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/env.blood#L476" target="_blank" rel="noopener" title="std.sim.EnvCtrl.arg_bytes on GitHub">std/sim/env.blood ↗</a></div>

```blood sig
fn std.sim.EnvCtrl.arg_bytes(i: u64) -> std.Option<std.bytes.Bytes>
```

Returns the raw UTF-8 bytes of the `i`th simulated command-line argument.

<div class="ref-item" id="std-sim-EnvCtrl-hostname" data-of="std.sim.EnvCtrl"><a class="ref-name" href="#std-sim-EnvCtrl-hostname">std.sim.EnvCtrl.hostname</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/env.blood#L478" target="_blank" rel="noopener" title="std.sim.EnvCtrl.hostname on GitHub">std/sim/env.blood ↗</a></div>

```blood sig
fn std.sim.EnvCtrl.hostname() -> str fails { std.sys.IoError }
```

Returns the simulated host name.

<div class="ref-item" id="std-sim-EnvCtrl-push_arg" data-of="std.sim.EnvCtrl"><a class="ref-name" href="#std-sim-EnvCtrl-push_arg">std.sim.EnvCtrl.push_arg</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/env.blood#L464" target="_blank" rel="noopener" title="std.sim.EnvCtrl.push_arg on GitHub">std/sim/env.blood ↗</a></div>

```blood sig
fn std.sim.EnvCtrl.push_arg(a: str)
```

Appends `a` as the next command-line argument.

<div class="ref-item" id="std-sim-EnvCtrl-set" data-of="std.sim.EnvCtrl"><a class="ref-name" href="#std-sim-EnvCtrl-set">std.sim.EnvCtrl.set</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/env.blood#L462" target="_blank" rel="noopener" title="std.sim.EnvCtrl.set on GitHub">std/sim/env.blood ↗</a></div>

```blood sig
fn std.sim.EnvCtrl.set(name: str, value: str)
```

Sets `name` to `value`, replacing any earlier value (invalid names or NUL values are ignored).

<div class="ref-item" id="std-sim-EnvCtrl-set_hostname" data-of="std.sim.EnvCtrl"><a class="ref-name" href="#std-sim-EnvCtrl-set_hostname">std.sim.EnvCtrl.set_hostname</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/env.blood#L466" target="_blank" rel="noopener" title="std.sim.EnvCtrl.set_hostname on GitHub">std/sim/env.blood ↗</a></div>

```blood sig
fn std.sim.EnvCtrl.set_hostname(h: str)
```

Sets the host name returned by `std.sys.Env.hostname`.

<div class="ref-item" id="std-sim-EnvCtrl-var" data-of="std.sim.EnvCtrl"><a class="ref-name" href="#std-sim-EnvCtrl-var">std.sim.EnvCtrl.var</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/env.blood#L468" target="_blank" rel="noopener" title="std.sim.EnvCtrl.var on GitHub">std/sim/env.blood ↗</a></div>

```blood sig
fn std.sim.EnvCtrl.var(name: str) -> std.Option<str>
```

Looks up `name` in the simulated environment table.

<div class="ref-item" id="std-sim-EnvCtrl-var_bytes" data-of="std.sim.EnvCtrl"><a class="ref-name" href="#std-sim-EnvCtrl-var_bytes">std.sim.EnvCtrl.var_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/env.blood#L470" target="_blank" rel="noopener" title="std.sim.EnvCtrl.var_bytes on GitHub">std/sim/env.blood ↗</a></div>

```blood sig
fn std.sim.EnvCtrl.var_bytes(name: str) -> std.Option<std.bytes.Bytes>
```

Looks up the raw OS bytes of `name` in the simulated environment table.

<div class="ref-item" id="std-sim-EnvCtrl-vars_bytes" data-of="std.sim.EnvCtrl"><a class="ref-name" href="#std-sim-EnvCtrl-vars_bytes">std.sim.EnvCtrl.vars_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/env.blood#L472" target="_blank" rel="noopener" title="std.sim.EnvCtrl.vars_bytes on GitHub">std/sim/env.blood ↗</a></div>

```blood sig
fn std.sim.EnvCtrl.vars_bytes() -> std.Vec<std.sys.EnvEntryBytes>
```

Returns all simulated environment entries as raw `(key, value)` pairs.

</div>

<div class="ref-item" id="std-sim-Log"><a class="ref-name" href="#std-sim-Log">std.sim.Log</a><a class="ref-of" href="#of-std-sim-Log">7 operations</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/log.blood#L279" target="_blank" rel="noopener" title="std.sim.Log on GitHub">std/sim/log.blood ↗</a></div>

```blood sig
pub shareable service std.sim.Log
```

Control service paired with `std.Log.Sim` (ops are disjoint from `std.Log`).
Call `std.sim.Log.{records, events, spans, drain, clear, len, set_min_level}` directly inside
`provide { std.Log.Sim }`, and list `std.sim.Log` in `needs { ... }` on helpers that inspect or
configure captured logs.

<div class="ref-members" id="of-std-sim-Log">

<p class="ref-sub">Operations</p>

<div class="ref-item" id="std-sim-Log-clear" data-of="std.sim.Log"><a class="ref-name" href="#std-sim-Log-clear">std.sim.Log.clear</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/log.blood#L292" target="_blank" rel="noopener" title="std.sim.Log.clear on GitHub">std/sim/log.blood ↗</a></div>

```blood sig
fn std.sim.Log.clear()
```

Drops all raw records and completed `spans()`, keeping buffer capacity, `min_level`, and
open-span state.

<div class="ref-item" id="std-sim-Log-drain" data-of="std.sim.Log"><a class="ref-name" href="#std-sim-Log-drain">std.sim.Log.drain</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/log.blood#L289" target="_blank" rel="noopener" title="std.sim.Log.drain on GitHub">std/sim/log.blood ↗</a></div>

```blood sig
fn std.sim.Log.drain() -> std.Vec<std.log.Record>
```

Moves all raw records out in arrival order and clears completed `spans()`, keeping buffer
capacity, `min_level`, and open-span state.

<div class="ref-item" id="std-sim-Log-events" data-of="std.sim.Log"><a class="ref-name" href="#std-sim-Log-events">std.sim.Log.events</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/log.blood#L283" target="_blank" rel="noopener" title="std.sim.Log.events on GitHub">std/sim/log.blood ↗</a></div>

```blood sig
fn std.sim.Log.events() -> std.Vec<std.log.Record>
```

Cloned `.Event` records in arrival order.

<div class="ref-item" id="std-sim-Log-len" data-of="std.sim.Log"><a class="ref-name" href="#std-sim-Log-len">std.sim.Log.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/log.blood#L294" target="_blank" rel="noopener" title="std.sim.Log.len on GitHub">std/sim/log.blood ↗</a></div>

```blood sig
fn std.sim.Log.len() -> u64
```

Number of raw records currently buffered (matches `records().len()`).

<div class="ref-item" id="std-sim-Log-records" data-of="std.sim.Log"><a class="ref-name" href="#std-sim-Log-records">std.sim.Log.records</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/log.blood#L281" target="_blank" rel="noopener" title="std.sim.Log.records on GitHub">std/sim/log.blood ↗</a></div>

```blood sig
fn std.sim.Log.records() -> std.Vec<std.log.Record>
```

Cloned raw records (`.Event`, `.SpanBegin`, and unmerged `.SpanEnd`) in arrival order.

<div class="ref-item" id="std-sim-Log-set_min_level" data-of="std.sim.Log"><a class="ref-name" href="#std-sim-Log-set_min_level">std.sim.Log.set_min_level</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/log.blood#L297" target="_blank" rel="noopener" title="std.sim.Log.set_min_level on GitHub">std/sim/log.blood ↗</a></div>

```blood sig
fn std.sim.Log.set_min_level(min: std.Option<std.log.Level>)
```

Sets the minimum recorded level (default `.Some(.Trace)`); `.None` disables all new events
and spans while still recording `end_span` for spans that are already open.

<div class="ref-item" id="std-sim-Log-spans" data-of="std.sim.Log"><a class="ref-name" href="#std-sim-Log-spans">std.sim.Log.spans</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/log.blood#L286" target="_blank" rel="noopener" title="std.sim.Log.spans on GitHub">std/sim/log.blood ↗</a></div>

```blood sig
fn std.sim.Log.spans() -> std.Vec<std.log.Record>
```

Cloned completed spans (`.SpanEnd`) in close order, with `begin_span` fields followed by
`end_span` fields (preserving duplicate keys in order).

</div>

<div class="ref-item" id="std-sim-NetCtrl"><a class="ref-name" href="#std-sim-NetCtrl">std.sim.NetCtrl</a><a class="ref-of" href="#of-std-sim-NetCtrl">44 operations</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/net.blood#L2134" target="_blank" rel="noopener" title="std.sim.NetCtrl on GitHub">std/sim/net.blood ↗</a></div>

```blood sig
pub shareable service std.sim.NetCtrl
```

Control & state service for an in-memory simulated IPv4/IPv6 network.

<div class="ref-members" id="of-std-sim-NetCtrl">

<p class="ref-sub">Operations</p>

<div class="ref-item" id="std-sim-NetCtrl-accept" data-of="std.sim.NetCtrl"><a class="ref-name" href="#std-sim-NetCtrl-accept">std.sim.NetCtrl.accept</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/net.blood#L2139" target="_blank" rel="noopener" title="std.sim.NetCtrl.accept on GitHub">std/sim/net.blood ↗</a></div>

```blood sig
fn std.sim.NetCtrl.accept(listener: i32, nonblocking_client: bool, now_ns: u64, inject_eagain: bool) -> i32 fails { std.sys.IoError }
```

<div class="ref-item" id="std-sim-NetCtrl-alloc_poller_id" data-of="std.sim.NetCtrl"><a class="ref-name" href="#std-sim-NetCtrl-alloc_poller_id">std.sim.NetCtrl.alloc_poller_id</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/net.blood#L2165" target="_blank" rel="noopener" title="std.sim.NetCtrl.alloc_poller_id on GitHub">std/sim/net.blood ↗</a></div>

```blood sig
fn std.sim.NetCtrl.alloc_poller_id() -> u64
```

<div class="ref-item" id="std-sim-NetCtrl-bind" data-of="std.sim.NetCtrl"><a class="ref-name" href="#std-sim-NetCtrl-bind">std.sim.NetCtrl.bind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/net.blood#L2154" target="_blank" rel="noopener" title="std.sim.NetCtrl.bind on GitHub">std/sim/net.blood ↗</a></div>

```blood sig
fn std.sim.NetCtrl.bind(fd: i32, addr: std.sys.SocketAddr) fails { std.sys.IoError }
```

<div class="ref-item" id="std-sim-NetCtrl-close" data-of="std.sim.NetCtrl"><a class="ref-name" href="#std-sim-NetCtrl-close">std.sim.NetCtrl.close</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/net.blood#L2162" target="_blank" rel="noopener" title="std.sim.NetCtrl.close on GitHub">std/sim/net.blood ↗</a></div>

```blood sig
fn std.sim.NetCtrl.close(fd: i32, now_ns: u64) fails { std.sys.IoError }
```

<div class="ref-item" id="std-sim-NetCtrl-close_poller" data-of="std.sim.NetCtrl"><a class="ref-name" href="#std-sim-NetCtrl-close_poller">std.sim.NetCtrl.close_poller</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/net.blood#L2167" target="_blank" rel="noopener" title="std.sim.NetCtrl.close_poller on GitHub">std/sim/net.blood ↗</a></div>

```blood sig
fn std.sim.NetCtrl.close_poller(poller_id: u64)
```

<div class="ref-item" id="std-sim-NetCtrl-connect" data-of="std.sim.NetCtrl"><a class="ref-name" href="#std-sim-NetCtrl-connect">std.sim.NetCtrl.connect</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/net.blood#L2140" target="_blank" rel="noopener" title="std.sim.NetCtrl.connect on GitHub">std/sim/net.blood ↗</a></div>

```blood sig
fn std.sim.NetCtrl.connect(addr: std.sys.SocketAddr, now_ns: u64, force_timeout: bool) -> i32 fails { std.sys.IoError }
```

<div class="ref-item" id="std-sim-NetCtrl-connect_fd" data-of="std.sim.NetCtrl"><a class="ref-name" href="#std-sim-NetCtrl-connect_fd">std.sim.NetCtrl.connect_fd</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/net.blood#L2157" target="_blank" rel="noopener" title="std.sim.NetCtrl.connect_fd on GitHub">std/sim/net.blood ↗</a></div>

```blood sig
fn std.sim.NetCtrl.connect_fd(_fd: i32, _addr: std.sys.SocketAddr, _now_ns: u64, _force_timeout: bool) fails { std.sys.IoError }
```

<div class="ref-item" id="std-sim-NetCtrl-connect_finish" data-of="std.sim.NetCtrl"><a class="ref-name" href="#std-sim-NetCtrl-connect_finish">std.sim.NetCtrl.connect_finish</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/net.blood#L2144" target="_blank" rel="noopener" title="std.sim.NetCtrl.connect_finish on GitHub">std/sim/net.blood ↗</a></div>

```blood sig
fn std.sim.NetCtrl.connect_finish(_fd: i32, _now_ns: u64) fails { std.sys.IoError }
```

<div class="ref-item" id="std-sim-NetCtrl-connect_start" data-of="std.sim.NetCtrl"><a class="ref-name" href="#std-sim-NetCtrl-connect_start">std.sim.NetCtrl.connect_start</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/net.blood#L2141" target="_blank" rel="noopener" title="std.sim.NetCtrl.connect_start on GitHub">std/sim/net.blood ↗</a></div>

```blood sig
fn std.sim.NetCtrl.connect_start(_addr: std.sys.SocketAddr, _now_ns: u64, _force_timeout: bool, _delay_ns: u64) -> (i32, bool) fails { std.sys.IoError }
```

<div class="ref-item" id="std-sim-NetCtrl-deliver_due" data-of="std.sim.NetCtrl"><a class="ref-name" href="#std-sim-NetCtrl-deliver_due">std.sim.NetCtrl.deliver_due</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/net.blood#L2163" target="_blank" rel="noopener" title="std.sim.NetCtrl.deliver_due on GitHub">std/sim/net.blood ↗</a></div>

```blood sig
fn std.sim.NetCtrl.deliver_due(now_ns: u64)
```

<div class="ref-item" id="std-sim-NetCtrl-faults" data-of="std.sim.NetCtrl"><a class="ref-name" href="#std-sim-NetCtrl-faults">std.sim.NetCtrl.faults</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/net.blood#L2174" target="_blank" rel="noopener" title="std.sim.NetCtrl.faults on GitHub">std/sim/net.blood ↗</a></div>

```blood sig
fn std.sim.NetCtrl.faults() -> NetFaults
```

<div class="ref-item" id="std-sim-NetCtrl-has_poll_reg" data-of="std.sim.NetCtrl"><a class="ref-name" href="#std-sim-NetCtrl-has_poll_reg">std.sim.NetCtrl.has_poll_reg</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/net.blood#L2170" target="_blank" rel="noopener" title="std.sim.NetCtrl.has_poll_reg on GitHub">std/sim/net.blood ↗</a></div>

```blood sig
fn std.sim.NetCtrl.has_poll_reg(poller_id: u64, fd: i32) -> bool
```

<div class="ref-item" id="std-sim-NetCtrl-heal" data-of="std.sim.NetCtrl"><a class="ref-name" href="#std-sim-NetCtrl-heal">std.sim.NetCtrl.heal</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/net.blood#L2178" target="_blank" rel="noopener" title="std.sim.NetCtrl.heal on GitHub">std/sim/net.blood ↗</a></div>

```blood sig
fn std.sim.NetCtrl.heal(from: Endpoint, to: Endpoint)
```

<div class="ref-item" id="std-sim-NetCtrl-heal_all" data-of="std.sim.NetCtrl"><a class="ref-name" href="#std-sim-NetCtrl-heal_all">std.sim.NetCtrl.heal_all</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/net.blood#L2180" target="_blank" rel="noopener" title="std.sim.NetCtrl.heal_all on GitHub">std/sim/net.blood ↗</a></div>

```blood sig
fn std.sim.NetCtrl.heal_all()
```

<div class="ref-item" id="std-sim-NetCtrl-heal_both" data-of="std.sim.NetCtrl"><a class="ref-name" href="#std-sim-NetCtrl-heal_both">std.sim.NetCtrl.heal_both</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/net.blood#L2179" target="_blank" rel="noopener" title="std.sim.NetCtrl.heal_both on GitHub">std/sim/net.blood ↗</a></div>

```blood sig
fn std.sim.NetCtrl.heal_both(a: Endpoint, b: Endpoint)
```

<div class="ref-item" id="std-sim-NetCtrl-in_flight_count" data-of="std.sim.NetCtrl"><a class="ref-name" href="#std-sim-NetCtrl-in_flight_count">std.sim.NetCtrl.in_flight_count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/net.blood#L2184" target="_blank" rel="noopener" title="std.sim.NetCtrl.in_flight_count on GitHub">std/sim/net.blood ↗</a></div>

```blood sig
fn std.sim.NetCtrl.in_flight_count() -> u64
```

<div class="ref-item" id="std-sim-NetCtrl-is_connected_dgram" data-of="std.sim.NetCtrl"><a class="ref-name" href="#std-sim-NetCtrl-is_connected_dgram">std.sim.NetCtrl.is_connected_dgram</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/net.blood#L2160" target="_blank" rel="noopener" title="std.sim.NetCtrl.is_connected_dgram on GitHub">std/sim/net.blood ↗</a></div>

```blood sig
fn std.sim.NetCtrl.is_connected_dgram(_fd: i32) -> bool
```

<div class="ref-item" id="std-sim-NetCtrl-is_nonblocking" data-of="std.sim.NetCtrl"><a class="ref-name" href="#std-sim-NetCtrl-is_nonblocking">std.sim.NetCtrl.is_nonblocking</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/net.blood#L2148" target="_blank" rel="noopener" title="std.sim.NetCtrl.is_nonblocking on GitHub">std/sim/net.blood ↗</a></div>

```blood sig
fn std.sim.NetCtrl.is_nonblocking(fd: i32) -> bool
```

<div class="ref-item" id="std-sim-NetCtrl-is_partitioned" data-of="std.sim.NetCtrl"><a class="ref-name" href="#std-sim-NetCtrl-is_partitioned">std.sim.NetCtrl.is_partitioned</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/net.blood#L2181" target="_blank" rel="noopener" title="std.sim.NetCtrl.is_partitioned on GitHub">std/sim/net.blood ↗</a></div>

```blood sig
fn std.sim.NetCtrl.is_partitioned(src_addr: u32, src_port: u16, dst_addr: u32, dst_port: u16) -> bool
```

<div class="ref-item" id="std-sim-NetCtrl-is_unbound_stream" data-of="std.sim.NetCtrl"><a class="ref-name" href="#std-sim-NetCtrl-is_unbound_stream">std.sim.NetCtrl.is_unbound_stream</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/net.blood#L2161" target="_blank" rel="noopener" title="std.sim.NetCtrl.is_unbound_stream on GitHub">std/sim/net.blood ↗</a></div>

```blood sig
fn std.sim.NetCtrl.is_unbound_stream(_fd: i32, _family: std.sys.IpFamily) -> bool
```

<div class="ref-item" id="std-sim-NetCtrl-listen" data-of="std.sim.NetCtrl"><a class="ref-name" href="#std-sim-NetCtrl-listen">std.sim.NetCtrl.listen</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/net.blood#L2138" target="_blank" rel="noopener" title="std.sim.NetCtrl.listen on GitHub">std/sim/net.blood ↗</a></div>

```blood sig
fn std.sim.NetCtrl.listen(addr: std.sys.SocketAddr, options: std.sys.ListenOptions) -> i32 fails { std.sys.IoError }
```

Implementations own `options` validation and must fail `std.os.ENOTSUP` for options they do
not model, matching [`std.sys.Net.listen`](std-sys.html#std-sys-Net-listen).

<div class="ref-item" id="std-sim-NetCtrl-live_pollers" data-of="std.sim.NetCtrl"><a class="ref-name" href="#std-sim-NetCtrl-live_pollers">std.sim.NetCtrl.live_pollers</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/net.blood#L2166" target="_blank" rel="noopener" title="std.sim.NetCtrl.live_pollers on GitHub">std/sim/net.blood ↗</a></div>

```blood sig
fn std.sim.NetCtrl.live_pollers() -> std.Vec<u64>
```

<div class="ref-item" id="std-sim-NetCtrl-local_port" data-of="std.sim.NetCtrl"><a class="ref-name" href="#std-sim-NetCtrl-local_port">std.sim.NetCtrl.local_port</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/net.blood#L2149" target="_blank" rel="noopener" title="std.sim.NetCtrl.local_port on GitHub">std/sim/net.blood ↗</a></div>

```blood sig
fn std.sim.NetCtrl.local_port(fd: i32) -> u16 fails { std.sys.IoError }
```

<div class="ref-item" id="std-sim-NetCtrl-next_delivery_ns" data-of="std.sim.NetCtrl"><a class="ref-name" href="#std-sim-NetCtrl-next_delivery_ns">std.sim.NetCtrl.next_delivery_ns</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/net.blood#L2164" target="_blank" rel="noopener" title="std.sim.NetCtrl.next_delivery_ns on GitHub">std/sim/net.blood ↗</a></div>

```blood sig
fn std.sim.NetCtrl.next_delivery_ns() -> std.Option<u64>
```

<div class="ref-item" id="std-sim-NetCtrl-open_socket_count" data-of="std.sim.NetCtrl"><a class="ref-name" href="#std-sim-NetCtrl-open_socket_count">std.sim.NetCtrl.open_socket_count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/net.blood#L2183" target="_blank" rel="noopener" title="std.sim.NetCtrl.open_socket_count on GitHub">std/sim/net.blood ↗</a></div>

```blood sig
fn std.sim.NetCtrl.open_socket_count() -> u64
```

<div class="ref-item" id="std-sim-NetCtrl-partition" data-of="std.sim.NetCtrl"><a class="ref-name" href="#std-sim-NetCtrl-partition">std.sim.NetCtrl.partition</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/net.blood#L2176" target="_blank" rel="noopener" title="std.sim.NetCtrl.partition on GitHub">std/sim/net.blood ↗</a></div>

```blood sig
fn std.sim.NetCtrl.partition(from: Endpoint, to: Endpoint)
```

<div class="ref-item" id="std-sim-NetCtrl-partition_both" data-of="std.sim.NetCtrl"><a class="ref-name" href="#std-sim-NetCtrl-partition_both">std.sim.NetCtrl.partition_both</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/net.blood#L2177" target="_blank" rel="noopener" title="std.sim.NetCtrl.partition_both on GitHub">std/sim/net.blood ↗</a></div>

```blood sig
fn std.sim.NetCtrl.partition_both(a: Endpoint, b: Endpoint)
```

<div class="ref-item" id="std-sim-NetCtrl-partition_count" data-of="std.sim.NetCtrl"><a class="ref-name" href="#std-sim-NetCtrl-partition_count">std.sim.NetCtrl.partition_count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/net.blood#L2185" target="_blank" rel="noopener" title="std.sim.NetCtrl.partition_count on GitHub">std/sim/net.blood ↗</a></div>

```blood sig
fn std.sim.NetCtrl.partition_count() -> u64
```

<div class="ref-item" id="std-sim-NetCtrl-poll_fds" data-of="std.sim.NetCtrl"><a class="ref-name" href="#std-sim-NetCtrl-poll_fds">std.sim.NetCtrl.poll_fds</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/net.blood#L2172" target="_blank" rel="noopener" title="std.sim.NetCtrl.poll_fds on GitHub">std/sim/net.blood ↗</a></div>

```blood sig
fn std.sim.NetCtrl.poll_fds(poller_id: u64) -> std.Vec<i32>
```

<div class="ref-item" id="std-sim-NetCtrl-poll_ready" data-of="std.sim.NetCtrl"><a class="ref-name" href="#std-sim-NetCtrl-poll_ready">std.sim.NetCtrl.poll_ready</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/net.blood#L2173" target="_blank" rel="noopener" title="std.sim.NetCtrl.poll_ready on GitHub">std/sim/net.blood ↗</a></div>

```blood sig
fn std.sim.NetCtrl.poll_ready(poller_id: u64, fd: i32, interest: std.sys.Interest, consume_edge: bool) -> std.sys.ReadySet
```

<div class="ref-item" id="std-sim-NetCtrl-readable" data-of="std.sim.NetCtrl"><a class="ref-name" href="#std-sim-NetCtrl-readable">std.sim.NetCtrl.readable</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/net.blood#L2152" target="_blank" rel="noopener" title="std.sim.NetCtrl.readable on GitHub">std/sim/net.blood ↗</a></div>

```blood sig
fn std.sim.NetCtrl.readable(fd: i32, now_ns: u64) -> u64 fails { std.sys.IoError }
```

<div class="ref-item" id="std-sim-NetCtrl-recv_chunk" data-of="std.sim.NetCtrl"><a class="ref-name" href="#std-sim-NetCtrl-recv_chunk">std.sim.NetCtrl.recv_chunk</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/net.blood#L2151" target="_blank" rel="noopener" title="std.sim.NetCtrl.recv_chunk on GitHub">std/sim/net.blood ↗</a></div>

```blood sig
fn std.sim.NetCtrl.recv_chunk(fd: i32, max_len: u64, now_ns: u64, dec: NetDecision) -> std.Vec<u8> fails { std.sys.IoError }
```

<div class="ref-item" id="std-sim-NetCtrl-recv_from" data-of="std.sim.NetCtrl"><a class="ref-name" href="#std-sim-NetCtrl-recv_from">std.sim.NetCtrl.recv_from</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/net.blood#L2156" target="_blank" rel="noopener" title="std.sim.NetCtrl.recv_from on GitHub">std/sim/net.blood ↗</a></div>

```blood sig
fn std.sim.NetCtrl.recv_from(fd: i32, max_len: u64, now_ns: u64, dec: NetDecision) -> (std.sys.DatagramInfo, std.Vec<u8>) fails { std.sys.IoError }
```

<div class="ref-item" id="std-sim-NetCtrl-reset" data-of="std.sim.NetCtrl"><a class="ref-name" href="#std-sim-NetCtrl-reset">std.sim.NetCtrl.reset</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/net.blood#L2186" target="_blank" rel="noopener" title="std.sim.NetCtrl.reset on GitHub">std/sim/net.blood ↗</a></div>

```blood sig
fn std.sim.NetCtrl.reset()
```

<div class="ref-item" id="std-sim-NetCtrl-reset_socket" data-of="std.sim.NetCtrl"><a class="ref-name" href="#std-sim-NetCtrl-reset_socket">std.sim.NetCtrl.reset_socket</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/net.blood#L2182" target="_blank" rel="noopener" title="std.sim.NetCtrl.reset_socket on GitHub">std/sim/net.blood ↗</a></div>

```blood sig
fn std.sim.NetCtrl.reset_socket(fd: i32) fails { std.sys.IoError }
```

<div class="ref-item" id="std-sim-NetCtrl-send_chunk" data-of="std.sim.NetCtrl"><a class="ref-name" href="#std-sim-NetCtrl-send_chunk">std.sim.NetCtrl.send_chunk</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/net.blood#L2150" target="_blank" rel="noopener" title="std.sim.NetCtrl.send_chunk on GitHub">std/sim/net.blood ↗</a></div>

```blood sig
fn std.sim.NetCtrl.send_chunk(fd: i32, bytes: std.Vec<u8>, now_ns: u64, dec: NetDecision) -> u64 fails { std.sys.IoError }
```

<div class="ref-item" id="std-sim-NetCtrl-send_to" data-of="std.sim.NetCtrl"><a class="ref-name" href="#std-sim-NetCtrl-send_to">std.sim.NetCtrl.send_to</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/net.blood#L2155" target="_blank" rel="noopener" title="std.sim.NetCtrl.send_to on GitHub">std/sim/net.blood ↗</a></div>

```blood sig
fn std.sim.NetCtrl.send_to(fd: i32, addr: std.sys.SocketAddr, bytes: std.Vec<u8>, now_ns: u64, dec: NetDecision) -> u64 fails { std.sys.IoError }
```

<div class="ref-item" id="std-sim-NetCtrl-set_faults" data-of="std.sim.NetCtrl"><a class="ref-name" href="#std-sim-NetCtrl-set_faults">std.sim.NetCtrl.set_faults</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/net.blood#L2175" target="_blank" rel="noopener" title="std.sim.NetCtrl.set_faults on GitHub">std/sim/net.blood ↗</a></div>

```blood sig
fn std.sim.NetCtrl.set_faults(f: NetFaults)
```

<div class="ref-item" id="std-sim-NetCtrl-set_nonblocking" data-of="std.sim.NetCtrl"><a class="ref-name" href="#std-sim-NetCtrl-set_nonblocking">std.sim.NetCtrl.set_nonblocking</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/net.blood#L2147" target="_blank" rel="noopener" title="std.sim.NetCtrl.set_nonblocking on GitHub">std/sim/net.blood ↗</a></div>

```blood sig
fn std.sim.NetCtrl.set_nonblocking(fd: i32, on: bool) fails { std.sys.IoError }
```

<div class="ref-item" id="std-sim-NetCtrl-shutdown_write" data-of="std.sim.NetCtrl"><a class="ref-name" href="#std-sim-NetCtrl-shutdown_write">std.sim.NetCtrl.shutdown_write</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/net.blood#L2153" target="_blank" rel="noopener" title="std.sim.NetCtrl.shutdown_write on GitHub">std/sim/net.blood ↗</a></div>

```blood sig
fn std.sim.NetCtrl.shutdown_write(fd: i32, now_ns: u64, delay_ns: u64) fails { std.sys.IoError }
```

<div class="ref-item" id="std-sim-NetCtrl-socket" data-of="std.sim.NetCtrl"><a class="ref-name" href="#std-sim-NetCtrl-socket">std.sim.NetCtrl.socket</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/net.blood#L2135" target="_blank" rel="noopener" title="std.sim.NetCtrl.socket on GitHub">std/sim/net.blood ↗</a></div>

```blood sig
fn std.sim.NetCtrl.socket(family: std.sys.IpFamily, kind: std.sys.SockKind) -> i32 fails { std.sys.IoError }
```

<div class="ref-item" id="std-sim-NetCtrl-track_poll_reg" data-of="std.sim.NetCtrl"><a class="ref-name" href="#std-sim-NetCtrl-track_poll_reg">std.sim.NetCtrl.track_poll_reg</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/net.blood#L2168" target="_blank" rel="noopener" title="std.sim.NetCtrl.track_poll_reg on GitHub">std/sim/net.blood ↗</a></div>

```blood sig
fn std.sim.NetCtrl.track_poll_reg(poller_id: u64, fd: i32)
```

<div class="ref-item" id="std-sim-NetCtrl-untrack_edge" data-of="std.sim.NetCtrl"><a class="ref-name" href="#std-sim-NetCtrl-untrack_edge">std.sim.NetCtrl.untrack_edge</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/net.blood#L2171" target="_blank" rel="noopener" title="std.sim.NetCtrl.untrack_edge on GitHub">std/sim/net.blood ↗</a></div>

```blood sig
fn std.sim.NetCtrl.untrack_edge(poller_id: u64, fd: i32)
```

<div class="ref-item" id="std-sim-NetCtrl-untrack_poll_reg" data-of="std.sim.NetCtrl"><a class="ref-name" href="#std-sim-NetCtrl-untrack_poll_reg">std.sim.NetCtrl.untrack_poll_reg</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/net.blood#L2169" target="_blank" rel="noopener" title="std.sim.NetCtrl.untrack_poll_reg on GitHub">std/sim/net.blood ↗</a></div>

```blood sig
fn std.sim.NetCtrl.untrack_poll_reg(poller_id: u64, fd: i32)
```

</div>

<div class="ref-item" id="std-sim-TapeCtrl"><a class="ref-name" href="#std-sim-TapeCtrl">std.sim.TapeCtrl</a><a class="ref-of" href="#of-std-sim-TapeCtrl">14 operations</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/env.blood#L30" target="_blank" rel="noopener" title="std.sim.TapeCtrl on GitHub">std/sim/env.blood ↗</a></div>

```blood sig
pub shareable service std.sim.TapeCtrl
```

Shared `std.Tape` control service: one choice stream drives `SimRandom`, `SimNet` faults,
`SimFs` crash cuts, and caller-level simulation decisions so an entire run replays bit-for-bit
from a single recorded draw sequence.

Checkout and ownership invariants (enforced by `SimTapeStore`):
- Every method except `put_tape` traps immediately (`assertion_failed`) if the calling OS thread
  or VM fiber already holds a `take_tape` checkout, and waits while a different thread or VM
  fiber holds one until `put_tape` returns the tape.
- Call `put_tape` on the same OS thread or VM fiber that called `take_tape`: re-entry tracking
  stays pinned to the taker's `std.perf.thread_id()` (unique only among live threads), so
  handing `(tape, token)` to another thread can deadlock the receiver or spuriously trap later
  work on the taker's thread.
- Do not wait on or join a worker that calls `TapeCtrl` while holding a `take_tape` checkout
  (including inside `std.Gen.from` under `std.Gen.FromTape`); like `std.sync.Mutex.with`, that
  deadlocks (the BIR VM reports a fiber deadlock).
- Under `RtMode.Library` (`@export` trap recovery), a trap unwinding between `take_tape` and
  `put_tape` cannot release or poison the checkout gate (matching raw
  `std.sync.Semaphore.acquire`), leaving the store checked out so other waiting threads block.
- Concurrent calls across `PoolTasks` workers serialize without trapping, though draw order
  follows OS scheduling; use `Tasks.Deterministic` for deterministic replay.
- `seed`, `load`, `load_strict`, `load_tape`, and `enter_gen` also trap while an `Env.open_gen`
  runner owns the tape.

<div class="ref-members" id="of-std-sim-TapeCtrl">

<p class="ref-sub">Operations</p>

<div class="ref-item" id="std-sim-TapeCtrl-check_exact" data-of="std.sim.TapeCtrl"><a class="ref-name" href="#std-sim-TapeCtrl-check_exact">std.sim.TapeCtrl.check_exact</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/env.blood#L67" target="_blank" rel="noopener" title="std.sim.TapeCtrl.check_exact on GitHub">std/sim/env.blood ↗</a></div>

```blood sig
fn std.sim.TapeCtrl.check_exact() -> std.Option<str>
```

Strict-replay drift diagnostic (`None` when every draw matched and none remained unread).

<div class="ref-item" id="std-sim-TapeCtrl-draws" data-of="std.sim.TapeCtrl"><a class="ref-name" href="#std-sim-TapeCtrl-draws">std.sim.TapeCtrl.draws</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/env.blood#L65" target="_blank" rel="noopener" title="std.sim.TapeCtrl.draws on GitHub">std/sim/env.blood ↗</a></div>

```blood sig
fn std.sim.TapeCtrl.draws() -> std.Vec<u64>
```

Clones the draws recorded on the shared tape so far.

<div class="ref-item" id="std-sim-TapeCtrl-enter_gen" data-of="std.sim.TapeCtrl"><a class="ref-name" href="#std-sim-TapeCtrl-enter_gen">std.sim.TapeCtrl.enter_gen</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/env.blood#L54" target="_blank" rel="noopener" title="std.sim.TapeCtrl.enter_gen on GitHub">std/sim/env.blood ↗</a></div>

```blood sig
fn std.sim.TapeCtrl.enter_gen(move tape: std.Tape) -> (std.Tape, u64)
```

Marks the shared tape as owned by an `Env.open_gen` runner with a fresh lease id, clears
its `sometimes` events, swaps in `tape`, and returns the previous tape and the lease id.

<div class="ref-item" id="std-sim-TapeCtrl-leave_gen" data-of="std.sim.TapeCtrl"><a class="ref-name" href="#std-sim-TapeCtrl-leave_gen">std.sim.TapeCtrl.leave_gen</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/env.blood#L58" target="_blank" rel="noopener" title="std.sim.TapeCtrl.leave_gen on GitHub">std/sim/env.blood ↗</a></div>

```blood sig
fn std.sim.TapeCtrl.leave_gen(move prev: std.Tape, lease_id: u64) -> (std.Tape, std.Vec<std.gen.SometimesEvent>)
```

Clears runner ownership, swaps `prev` back in, and returns the runner's updated tape
together with the drained `sometimes` events. Traps unless a runner owns the tape with
`lease_id`.

<div class="ref-item" id="std-sim-TapeCtrl-load" data-of="std.sim.TapeCtrl"><a class="ref-name" href="#std-sim-TapeCtrl-load">std.sim.TapeCtrl.load</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/env.blood#L34" target="_blank" rel="noopener" title="std.sim.TapeCtrl.load on GitHub">std/sim/env.blood ↗</a></div>

```blood sig
fn std.sim.TapeCtrl.load(draws: std.Vec<u64>)
```

Loads `draws` in clamping replay mode (`std.Tape.replaying`).

<div class="ref-item" id="std-sim-TapeCtrl-load_strict" data-of="std.sim.TapeCtrl"><a class="ref-name" href="#std-sim-TapeCtrl-load_strict">std.sim.TapeCtrl.load_strict</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/env.blood#L36" target="_blank" rel="noopener" title="std.sim.TapeCtrl.load_strict on GitHub">std/sim/env.blood ↗</a></div>

```blood sig
fn std.sim.TapeCtrl.load_strict(draws: std.Vec<u64>)
```

Loads `draws` in strict replay mode (`std.Tape.replaying_strict`).

<div class="ref-item" id="std-sim-TapeCtrl-load_tape" data-of="std.sim.TapeCtrl"><a class="ref-name" href="#std-sim-TapeCtrl-load_tape">std.sim.TapeCtrl.load_tape</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/env.blood#L38" target="_blank" rel="noopener" title="std.sim.TapeCtrl.load_tape on GitHub">std/sim/env.blood ↗</a></div>

```blood sig
fn std.sim.TapeCtrl.load_tape(move tape: std.Tape)
```

Replaces the shared tape with `tape`.

<div class="ref-item" id="std-sim-TapeCtrl-pick" data-of="std.sim.TapeCtrl"><a class="ref-name" href="#std-sim-TapeCtrl-pick">std.sim.TapeCtrl.pick</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/env.blood#L60" target="_blank" rel="noopener" title="std.sim.TapeCtrl.pick on GitHub">std/sim/env.blood ↗</a></div>

```blood sig
fn std.sim.TapeCtrl.pick(n: u64) -> u64
```

Draws one choice in `0..n` from the shared tape (`n == 0` clamps to `1`).

<div class="ref-item" id="std-sim-TapeCtrl-put_tape" data-of="std.sim.TapeCtrl"><a class="ref-name" href="#std-sim-TapeCtrl-put_tape">std.sim.TapeCtrl.put_tape</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/env.blood#L47" target="_blank" rel="noopener" title="std.sim.TapeCtrl.put_tape on GitHub">std/sim/env.blood ↗</a></div>

```blood sig
fn std.sim.TapeCtrl.put_tape(move tape: std.Tape, token: u64)
```

Returns `tape` previously taken with `take_tape` and its matching `token` on the same OS
thread or VM fiber, releasing the checkout gate. Traps unless `token` is non-zero and
matches the active checkout.

<div class="ref-item" id="std-sim-TapeCtrl-record_sometimes" data-of="std.sim.TapeCtrl"><a class="ref-name" href="#std-sim-TapeCtrl-record_sometimes">std.sim.TapeCtrl.record_sometimes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/env.blood#L51" target="_blank" rel="noopener" title="std.sim.TapeCtrl.record_sometimes on GitHub">std/sim/env.blood ↗</a></div>

```blood sig
fn std.sim.TapeCtrl.record_sometimes(label: str, cond: bool)
```

Records a `sometimes` observation while an `Env.open_gen` runner owns the tape (a no-op
otherwise so standalone `std.Gen.FromTape` cannot accumulate unbounded events). Still
enforces the checkout rule above even outside `Env.open_gen`.

<div class="ref-item" id="std-sim-TapeCtrl-replay_token" data-of="std.sim.TapeCtrl"><a class="ref-name" href="#std-sim-TapeCtrl-replay_token">std.sim.TapeCtrl.replay_token</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/env.blood#L69" target="_blank" rel="noopener" title="std.sim.TapeCtrl.replay_token on GitHub">std/sim/env.blood ↗</a></div>

```blood sig
fn std.sim.TapeCtrl.replay_token(suite: str, seed: u64) -> str
```

Encodes the recorded draws as a `bt1_` replay token.

<div class="ref-item" id="std-sim-TapeCtrl-seed" data-of="std.sim.TapeCtrl"><a class="ref-name" href="#std-sim-TapeCtrl-seed">std.sim.TapeCtrl.seed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/env.blood#L32" target="_blank" rel="noopener" title="std.sim.TapeCtrl.seed on GitHub">std/sim/env.blood ↗</a></div>

```blood sig
fn std.sim.TapeCtrl.seed(seed: u64)
```

Resets the shared tape to a fresh explore stream seeded with `seed`.

<div class="ref-item" id="std-sim-TapeCtrl-take_tape" data-of="std.sim.TapeCtrl"><a class="ref-name" href="#std-sim-TapeCtrl-take_tape">std.sim.TapeCtrl.take_tape</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/env.blood#L43" target="_blank" rel="noopener" title="std.sim.TapeCtrl.take_tape on GitHub">std/sim/env.blood ↗</a></div>

```blood sig
fn std.sim.TapeCtrl.take_tape() -> (std.Tape, u64)
```

Swaps out the shared tape (leaving a fresh seed-0 placeholder) so a caller can pass it
`mut` into a tape-driven helper like `Disk.crash_from` without holding the inner state
mutex, and returns the tape with a unique non-zero checkout token. Holds the store's
checkout gate until `put_tape` returns the tape on the same OS thread or VM fiber.

<div class="ref-item" id="std-sim-TapeCtrl-uint_span" data-of="std.sim.TapeCtrl"><a class="ref-name" href="#std-sim-TapeCtrl-uint_span">std.sim.TapeCtrl.uint_span</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/env.blood#L63" target="_blank" rel="noopener" title="std.sim.TapeCtrl.uint_span on GitHub">std/sim/env.blood ↗</a></div>

```blood sig
fn std.sim.TapeCtrl.uint_span(lo: u64, hi: u64) -> u64
```

Draws a uniform inclusive `u64` in `lo..=hi` from the shared tape (`hi < lo` clamps to `lo`),
even on a `fresh_biased` tape (unlike `std.Tape.uint_span`; a `zeros_only` tape returns `lo`).

</div>


## Service bundles

<div class="ref-item" id="std-sim-NetEnv"><a class="ref-name" href="#std-sim-NetEnv">std.sim.NetEnv</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/net.blood#L2883" target="_blank" rel="noopener" title="std.sim.NetEnv on GitHub">std/sim/net.blood ↗</a></div>

```blood sig
pub layer std.sim.NetEnv
```

Focused bundle for network + virtual-clock + poll tests (`Clock`, `Net`, `Poll`). Provide it
after `SimTapeStore`, `SimClockStore` and `SimNetStore`. It has no DNS: add `std.sys.Dns.Memory`
and fill it through `std.sys.DnsTable`.

<div class="ref-item" id="std-sim-SimHost"><a class="ref-name" href="#std-sim-SimHost">std.sim.SimHost</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/env.blood#L572" target="_blank" rel="noopener" title="std.sim.SimHost on GitHub">std/sim/env.blood ↗</a></div>

```blood sig
pub layer std.sim.SimHost
```

Bundle of all deterministic `std.sys.*` simulation adapters (`Clock`, `Random`, `Fs`, `Net`,
`Poll`, `Env`, `Stdio`, `Process`). Provide beside the per-service stateful
stores (`SimTapeStore`, `SimClockStore`, `SimNetStore`, `SimDisk`, `SimEnvStore`).


## Layers

<div class="ref-item" id="std-Gen-FromTape"><a class="ref-name" href="#std-Gen-FromTape">std.Gen.FromTape</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/env.blood#L295" target="_blank" rel="noopener" title="std.Gen.FromTape on GitHub">std/sim/env.blood ↗</a></div>

```blood sig
pub layer std.Gen.FromTape: std.Gen needs { TapeCtrl }
```

Bridges `std.Gen` onto the active `TapeCtrl` tape for a whole `SimHost` run: every `Gen` draw
consumes the same replayable tape as `SimRandom`, `SimNet` faults, and `SimFs` crash cuts.
Provide it lexically inside the scope whose `std.Gen` calls should draw from the simulation
tape; standalone use (`!st.runner_owned`) records no `sometimes` events. Concurrent draws with
`PoolTasks` workers serialize on `TapeCtrl`'s checkout gate (interleaving by OS scheduling; use
`Tasks.Deterministic` for deterministic replay); do not wait on a worker that calls `TapeCtrl`
while inside `std.Gen.from` or holding `std.Gen.take_tape`.

<div class="ref-item" id="std-Log-Sim"><a class="ref-name" href="#std-Log-Sim">std.Log.Sim</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/log.blood#L318" target="_blank" rel="noopener" title="std.Log.Sim on GitHub">std/sim/log.blood ↗</a></div>

```blood sig
pub layer std.Log.Sim: std.Log, std.sim.Log
```

A terminal, in-memory `std.Log` layer for tests with no `std.sys.Clock` or outer `std.Log`
dependency. Provide `std.Log.Sim` alone: each `provide` creates fresh state shared by
`std.Log` and `std.sim.Log` behind one mutex, with `min_level` set to `.Some(.Trace)` and
`ts_ns`, `duration_ns`, and `SpanOpen.start_ns` left at `0`.

Span and root trace IDs are minted deterministically from a per-`provide` counter starting at
`1` (root spans use `flags = 1`; children derive from their parent via `SpanContext.child`,
skipping the parent's `span_id` on collision). Because `SpanOpen.start_ns` is `0` and IDs start
at `1`, do not stack clocked or ID-minting `pkg/log` or `otel.http` sinks on top of
`std.Log.Sim` (use `std.Log.Null` plus `log.Ring` there; `log.Filter` and `log.With` are
unaffected). Active spans are uncapped (unlike `pkg/log`'s `SpanTracker` 1,024-span cap) and
tracked per job via `std.tasks.job_id()`, so events and nested spans on the same job inherit
the innermost open span when no explicit context or parent is passed. Forked tasks get a
distinct job ID and do not inherit the caller's active span unless passed explicitly.

`std.sim.Log.records` returns raw `.Event`, `.SpanBegin`, and unmerged `.SpanEnd` records in
arrival order. `std.sim.Log.spans` returns completed `.SpanEnd` records in close order with
`begin_span` fields followed by `end_span` fields (keeping duplicate keys in order).

<div class="ref-item" id="std-sim-SimClock"><a class="ref-name" href="#std-sim-SimClock">std.sim.SimClock</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/env.blood#L411" target="_blank" rel="noopener" title="std.sim.SimClock on GitHub">std/sim/env.blood ↗</a></div>

```blood sig
pub layer std.sim.SimClock: std.sys.Clock needs { ClockCtrl }
```

Deterministic virtual `std.sys.Clock` backed by `ClockCtrl`: `now` and `wall` read the
virtual clock, the zone is UTC, and `sleep` advances the clock instead of blocking.

<div class="ref-item" id="std-sim-SimClockStore"><a class="ref-name" href="#std-sim-SimClockStore">std.sim.SimClockStore</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/env.blood#L342" target="_blank" rel="noopener" title="std.sim.SimClockStore on GitHub">std/sim/env.blood ↗</a></div>

```blood sig
pub layer std.sim.SimClockStore(): ClockCtrl
```

Fresh per-`provide` stateful store backing `ClockCtrl`.

<div class="ref-item" id="std-sim-SimDisk"><a class="ref-name" href="#std-sim-SimDisk">std.sim.SimDisk</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/fs.blood#L2561" target="_blank" rel="noopener" title="std.sim.SimDisk on GitHub">std/sim/fs.blood ↗</a></div>

```blood sig
pub layer std.sim.SimDisk(): std.sim.Disk
```

A fresh `SimFs` behind a lock for each `provide`; a crash outlives the `std.sys.SimFs`
provides inside it, as a disk outlives the process.

<div class="ref-item" id="std-sim-SimEnvStore"><a class="ref-name" href="#std-sim-SimEnvStore">std.sim.SimEnvStore</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/env.blood#L483" target="_blank" rel="noopener" title="std.sim.SimEnvStore on GitHub">std/sim/env.blood ↗</a></div>

```blood sig
pub layer std.sim.SimEnvStore(): EnvCtrl
```

Fresh per-`provide` stateful store backing `EnvCtrl`, defaulting to host name `"sim-host"`.
Uses `EnvCase.Exact` on every host so simulation runs stay deterministic across platforms.

<div class="ref-item" id="std-sim-SimNet"><a class="ref-name" href="#std-sim-SimNet">std.sim.SimNet</a><a class="ref-of" href="#of-std-sim-SimNet">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/net.blood#L2498" target="_blank" rel="noopener" title="std.sim.SimNet on GitHub">std/sim/net.blood ↗</a></div>

```blood sig
pub layer std.sim.SimNet: std.sys.Net needs { NetCtrl, ClockCtrl, TapeCtrl }
```

Pure in-memory `std.sys.Net` layer over `NetCtrl`, `ClockCtrl`, and `TapeCtrl`.

<div class="ref-members" id="of-std-sim-SimNet">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-sim-SimNet-pair" data-of="std.sim.SimNet"><a class="ref-name" href="#std-sim-SimNet-pair">std.sim.SimNet.pair</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/net.blood#L2683" target="_blank" rel="noopener" title="std.sim.SimNet.pair on GitHub">std/sim/net.blood ↗</a></div>

```blood sig
pub fn std.sim.SimNet.pair() -> (std.os.Fd, std.os.Fd) needs { std.sys.Net } fails { std.sys.IoError }
```

Opens a connected loopback TCP `(client, server)` socket pair on an ephemeral `127.0.0.1` port
using the active `std.sys.Net`, closing the temporary listener before returning.

</div>

<div class="ref-item" id="std-sim-SimNetStore"><a class="ref-name" href="#std-sim-SimNetStore">std.sim.SimNetStore</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/net.blood#L2190" target="_blank" rel="noopener" title="std.sim.SimNetStore on GitHub">std/sim/net.blood ↗</a></div>

```blood sig
pub layer std.sim.SimNetStore(): NetCtrl
```

Fresh per-`provide` stateful store backing `NetCtrl`.

<div class="ref-item" id="std-sim-SimPoll"><a class="ref-name" href="#std-sim-SimPoll">std.sim.SimPoll</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/net.blood#L2784" target="_blank" rel="noopener" title="std.sim.SimPoll on GitHub">std/sim/net.blood ↗</a></div>

```blood sig
pub layer std.sim.SimPoll: std.sys.Poll needs { NetCtrl, ClockCtrl }
```

Virtual-clock `std.sys.Poll` over `NetCtrl` and `ClockCtrl`. Delegates handle storage and
cross-thread `Waker` delivery to `std.sys.Poll.Test` while evaluating live `SimNet` readiness and
advancing virtual time directly to the next in-flight packet arrival or timeout deadline without
sleeping.

<div class="ref-item" id="std-sim-SimRandom"><a class="ref-name" href="#std-sim-SimRandom">std.sim.SimRandom</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/env.blood#L429" target="_blank" rel="noopener" title="std.sim.SimRandom on GitHub">std/sim/env.blood ↗</a></div>

```blood sig
pub layer std.sim.SimRandom: std.sys.Random needs { TapeCtrl }
```

Deterministic `std.sys.Random` driven by the shared `std.Tape` (via `TapeCtrl`): every call
advances the stream cleanly with zero OS entropy syscalls and replays bit-for-bit from the
recorded tape.

<div class="ref-item" id="std-sim-SimSysEnv"><a class="ref-name" href="#std-sim-SimSysEnv">std.sim.SimSysEnv</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/env.blood#L560" target="_blank" rel="noopener" title="std.sim.SimSysEnv on GitHub">std/sim/env.blood ↗</a></div>

```blood sig
pub layer std.sim.SimSysEnv: std.sys.Env needs { EnvCtrl }
```

Deterministic `std.sys.Env` adapter backed by `EnvCtrl`.

<div class="ref-item" id="std-sim-SimTapeStore"><a class="ref-name" href="#std-sim-SimTapeStore">std.sim.SimTapeStore</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/env.blood#L122" target="_blank" rel="noopener" title="std.sim.SimTapeStore on GitHub">std/sim/env.blood ↗</a></div>

```blood sig
pub layer std.sim.SimTapeStore(): TapeCtrl
```

Fresh per-`provide` stateful store backing `TapeCtrl`. Serializes `take_tape`..`put_tape`
checkouts against other threads and VM fibers via a single-permit `std.sync.Semaphore` while
trapping immediately on same-thread/fiber re-entry. Lock order is strictly `gate` then `state`;
`put_tape` locks `state` without acquiring `gate`. (Scoped ops call `gate.with_permit` directly
so `@export` trap unwinds poison `gate` and closures stay unnested behind a callback param.)

<div class="ref-item" id="std-sys-SimFs"><a class="ref-name" href="#std-sys-SimFs">std.sys.SimFs</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/fs.blood#L2716" target="_blank" rel="noopener" title="std.sys.SimFs on GitHub">std/sim/fs.blood ↗</a></div>

```blood sig
pub layer std.sys.SimFs: std.sys.Fs needs { std.sim.Disk }
```

`std.sys.Fs` over the `std.sim.Disk` in scope, every op answered from it.


## Functions

<div class="ref-item" id="std-sim-mem_tree"><a class="ref-name" href="#std-sim-mem_tree">std.sim.mem_tree</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/fs.blood#L3181" target="_blank" rel="noopener" title="std.sim.mem_tree on GitHub">std/sim/fs.blood ↗</a></div>

```blood sig
pub fn std.sim.mem_tree() -> std.sim.MemTree
```

A fresh `MemTree` with `"/"` and `"."` directories and no files.

<div class="ref-item" id="std-sim-mem_tree_bind"><a class="ref-name" href="#std-sim-mem_tree_bind">std.sim.mem_tree_bind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/fs.blood#L876" target="_blank" rel="noopener" title="std.sim.mem_tree_bind on GitHub">std/sim/fs.blood ↗</a></div>

```blood sig
pub fn std.sim.mem_tree_bind(mut ino: Map<str, u64>, mut next_id: u64, p: str) -> u64
```

The inode id normalized key `p` already reaches in `ino`, or a fresh non-zero id when unbound.

<div class="ref-item" id="std-sim-mem_tree_collect_children"><a class="ref-name" href="#std-sim-mem_tree_collect_children">std.sim.mem_tree_collect_children</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/fs.blood#L3522" target="_blank" rel="noopener" title="std.sim.mem_tree_collect_children on GitHub">std/sim/fs.blood ↗</a></div>

```blood sig
pub fn std.sim.mem_tree_collect_children(keys: Vec<str>, dir: str, kind: std.sys.FileKind, mut out: Vec<std.sys.DirEntry>)
```

Appends direct children of `dir` from `keys` with `kind` to `out`.

<div class="ref-item" id="std-sim-mem_tree_copy_resolved"><a class="ref-name" href="#std-sim-mem_tree_copy_resolved">std.sim.mem_tree_copy_resolved</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/fs.blood#L3051" target="_blank" rel="noopener" title="std.sim.mem_tree_copy_resolved on GitHub">std/sim/fs.blood ↗</a></div>

```blood sig
pub fn std.sim.mem_tree_copy_resolved(mut c: std.sim.MemTreeCopy, to: str, move resolved: str) -> std.sim.MemTreeCopyNeed fails { std.sys.IoError }
```

<div class="ref-item" id="std-sim-mem_tree_copy_start"><a class="ref-name" href="#std-sim-mem_tree_copy_start">std.sim.mem_tree_copy_start</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/fs.blood#L2973" target="_blank" rel="noopener" title="std.sim.mem_tree_copy_start on GitHub">std/sim/fs.blood ↗</a></div>

```blood sig
pub fn std.sim.mem_tree_copy_start(from: str, to: str, opts: std.sys.CopyOptions) -> (std.sim.MemTreeCopy, std.sim.MemTreeCopyNeed) fails { std.sys.IoError }
```

<div class="ref-item" id="std-sim-mem_tree_copy_stat"><a class="ref-name" href="#std-sim-mem_tree_copy_stat">std.sim.mem_tree_copy_stat</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/fs.blood#L3009" target="_blank" rel="noopener" title="std.sim.mem_tree_copy_stat on GitHub">std/sim/fs.blood ↗</a></div>

```blood sig
pub fn std.sim.mem_tree_copy_stat(mut c: std.sim.MemTreeCopy, from: str, to: str, got: Option<std.sys.Stat>) -> std.sim.MemTreeCopyNeed fails { std.sys.IoError }
```

<div class="ref-item" id="std-sim-mem_tree_create_dir"><a class="ref-name" href="#std-sim-mem_tree_create_dir">std.sim.mem_tree_create_dir</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/fs.blood#L3913" target="_blank" rel="noopener" title="std.sim.mem_tree_create_dir on GitHub">std/sim/fs.blood ↗</a></div>

```blood sig
pub fn std.sim.mem_tree_create_dir(mut fs: std.sim.MemTree, path: str) fails { std.sys.IoError }
```

`std.sys.Fs.create_dir` over `fs`.

<div class="ref-item" id="std-sim-mem_tree_drop_ranges"><a class="ref-name" href="#std-sim-mem_tree_drop_ranges">std.sim.mem_tree_drop_ranges</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/fs.blood#L775" target="_blank" rel="noopener" title="std.sim.mem_tree_drop_ranges on GitHub">std/sim/fs.blood ↗</a></div>

```blood sig
pub fn std.sim.mem_tree_drop_ranges(mut ranges: Vec<std.sim.SimRangeLock>, slot: u64)
```

Drops every byte-range lock held by open descriptor `slot`.

<div class="ref-item" id="std-sim-mem_tree_exchange"><a class="ref-name" href="#std-sim-mem_tree_exchange">std.sim.mem_tree_exchange</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/fs.blood#L3892" target="_blank" rel="noopener" title="std.sim.mem_tree_exchange on GitHub">std/sim/fs.blood ↗</a></div>

```blood sig
pub fn std.sim.mem_tree_exchange(mut fs: std.sim.MemTree, from: str, to: str) fails { std.sys.IoError }
```

`std.sys.Fs.exchange` over `fs`: atomically swaps two existing entries (files, symlinks, or
directory trees, including mixed kinds) without following trailing symlinks.

<div class="ref-item" id="std-sim-mem_tree_exchange_with_ino"><a class="ref-name" href="#std-sim-mem_tree_exchange_with_ino">std.sim.mem_tree_exchange_with_ino</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/fs.blood#L3902" target="_blank" rel="noopener" title="std.sim.mem_tree_exchange_with_ino on GitHub">std/sim/fs.blood ↗</a></div>

```blood sig
pub fn std.sim.mem_tree_exchange_with_ino(mut fs: std.sim.MemTree, mut ino: Map<str, u64>, from: str, to: str) fails { std.sys.IoError }
```

`std.sys.Fs.exchange` over `fs` and its accompanying path-to-inode map `ino`.

<div class="ref-item" id="std-sim-mem_tree_exists"><a class="ref-name" href="#std-sim-mem_tree_exists">std.sim.mem_tree_exists</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/fs.blood#L3928" target="_blank" rel="noopener" title="std.sim.mem_tree_exists on GitHub">std/sim/fs.blood ↗</a></div>

```blood sig
pub fn std.sim.mem_tree_exists(fs: std.sim.MemTree, path: str) -> bool fails { std.sys.IoError }
```

`std.sys.Fs.exists` over `fs`: a file, directory or symlink at `path`; `""` is nothing.

<div class="ref-item" id="std-sim-mem_tree_get_mtime"><a class="ref-name" href="#std-sim-mem_tree_get_mtime">std.sim.mem_tree_get_mtime</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/fs.blood#L3488" target="_blank" rel="noopener" title="std.sim.mem_tree_get_mtime on GitHub">std/sim/fs.blood ↗</a></div>

```blood sig
pub fn std.sim.mem_tree_get_mtime(mtimes: Map<u64, i64>, id: u64) -> std.time.Timestamp
```

Reads inode `id`'s stored modification timestamp, defaulting to Unix epoch (`ns: 0`).

<div class="ref-item" id="std-sim-mem_tree_has_dot_leaf"><a class="ref-name" href="#std-sim-mem_tree_has_dot_leaf">std.sim.mem_tree_has_dot_leaf</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/fs.blood#L3285" target="_blank" rel="noopener" title="std.sim.mem_tree_has_dot_leaf on GitHub">std/sim/fs.blood ↗</a></div>

```blood sig
pub fn std.sim.mem_tree_has_dot_leaf(path: str) -> bool
```

Whether `path` has `.` or `..` as its syntactic final component (before any symlink
resolution, ignoring trailing `/` or `\`).

<div class="ref-item" id="std-sim-mem_tree_has_nul"><a class="ref-name" href="#std-sim-mem_tree_has_nul">std.sim.mem_tree_has_nul</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/fs.blood#L3192" target="_blank" rel="noopener" title="std.sim.mem_tree_has_nul on GitHub">std/sim/fs.blood ↗</a></div>

```blood sig
pub fn std.sim.mem_tree_has_nul(s: str) -> bool
```

<div class="ref-item" id="std-sim-mem_tree_has_trailing_slash"><a class="ref-name" href="#std-sim-mem_tree_has_trailing_slash">std.sim.mem_tree_has_trailing_slash</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/fs.blood#L3240" target="_blank" rel="noopener" title="std.sim.mem_tree_has_trailing_slash on GitHub">std/sim/fs.blood ↗</a></div>

```blood sig
pub fn std.sim.mem_tree_has_trailing_slash(path: str) -> bool
```

<div class="ref-item" id="std-sim-mem_tree_list"><a class="ref-name" href="#std-sim-mem_tree_list">std.sim.mem_tree_list</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/fs.blood#L3577" target="_blank" rel="noopener" title="std.sim.mem_tree_list on GitHub">std/sim/fs.blood ↗</a></div>

```blood sig
pub fn std.sim.mem_tree_list(fs: std.sim.MemTree, dir: str) -> Vec<std.sys.DirEntry> fails { std.sys.IoError }
```

`std.sys.Fs.list` over `fs`: the direct children of `dir` (following symbolic links).

<div class="ref-item" id="std-sim-mem_tree_lock"><a class="ref-name" href="#std-sim-mem_tree_lock">std.sim.mem_tree_lock</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/fs.blood#L839" target="_blank" rel="noopener" title="std.sim.mem_tree_lock on GitHub">std/sim/fs.blood ↗</a></div>

```blood sig
pub fn std.sim.mem_tree_lock(mut fds: Vec<Option<std.sim.SimFd>>, mut ranges: Vec<std.sim.SimRangeLock>, move d: std.sim.SimFd, slot: u64, how: std.os.FlockMode) fails { std.sys.IoError }
```

Applies whole-file advisory `flock` or Open File Description byte-range lock `how` on open
descriptor `d` at `slot`, rejecting conflicts on the same inode with `IoKind.WouldBlock`.

<div class="ref-item" id="std-sim-mem_tree_make_dir_all"><a class="ref-name" href="#std-sim-mem_tree_make_dir_all">std.sim.mem_tree_make_dir_all</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/fs.blood#L3956" target="_blank" rel="noopener" title="std.sim.mem_tree_make_dir_all on GitHub">std/sim/fs.blood ↗</a></div>

```blood sig
pub fn std.sim.mem_tree_make_dir_all(mut fs: std.sim.MemTree, path: str) fails { std.sys.IoError }
```

Creates each missing directory before stepping through `..`. Empty paths fail
`Invalid` (matching `std.os.mkdir_all`). A final symlink is accepted as-is, but
intermediate symlinks must lead to existing directories. A blocking file fails `Exists`
at that step, or `NotDir` on the original path when traversed by `..` or a terminal `.`.

<div class="ref-item" id="std-sim-mem_tree_moved"><a class="ref-name" href="#std-sim-mem_tree_moved">std.sim.mem_tree_moved</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/fs.blood#L3670" target="_blank" rel="noopener" title="std.sim.mem_tree_moved on GitHub">std/sim/fs.blood ↗</a></div>

```blood sig
pub fn std.sim.mem_tree_moved(k: str, f: str, t: str) -> str
```

<div class="ref-item" id="std-sim-mem_tree_nlink"><a class="ref-name" href="#std-sim-mem_tree_nlink">std.sim.mem_tree_nlink</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/fs.blood#L887" target="_blank" rel="noopener" title="std.sim.mem_tree_nlink on GitHub">std/sim/fs.blood ↗</a></div>

```blood sig
pub fn std.sim.mem_tree_nlink(ino: Map<str, u64>, id: u64) -> u64
```

Counts the live names bound to an inode in a `MemFs` or `SimFs` volume.

<div class="ref-item" id="std-sim-mem_tree_norm"><a class="ref-name" href="#std-sim-mem_tree_norm">std.sim.mem_tree_norm</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/fs.blood#L3228" target="_blank" rel="noopener" title="std.sim.mem_tree_norm on GitHub">std/sim/fs.blood ↗</a></div>

```blood sig
pub fn std.sim.mem_tree_norm(path: str) -> str fails { std.sys.IoError }
```

Normalizes trailing and consecutive slashes (and `'\\'` -> `'/'`) on a non-empty `MemTree` path,
clamping `..` at `.` for relative paths and `/` for absolute paths. Fails `NotFound` when
`path == ""` and `Invalid` when `path` carries an embedded NUL byte (matching `SystemFs`).

<div class="ref-item" id="std-sim-mem_tree_open"><a class="ref-name" href="#std-sim-mem_tree_open">std.sim.mem_tree_open</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/fs.blood#L907" target="_blank" rel="noopener" title="std.sim.mem_tree_open on GitHub">std/sim/fs.blood ↗</a></div>

```blood sig
pub fn std.sim.mem_tree_open(mut tree: std.sim.MemTree, mut ino: Map<str, u64>, mut next_id: u64, mut fds: Vec<Option<std.sim.SimFd>>, path: str, how: std.sys.OpenHow) -> std.sim.MemTreeOpened fails { std.sys.IoError }
```

Resolves `path` in `tree` for `how`, checks `OpenHow` existence, symlink, directory and
trailing-separator rules, creates a missing regular file when allowed, binds its inode id,
and appends an unlocked descriptor to `fds`.

<div class="ref-item" id="std-sim-mem_tree_read"><a class="ref-name" href="#std-sim-mem_tree_read">std.sim.mem_tree_read</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/fs.blood#L3503" target="_blank" rel="noopener" title="std.sim.mem_tree_read on GitHub">std/sim/fs.blood ↗</a></div>

```blood sig
pub fn std.sim.mem_tree_read(fs: std.sim.MemTree, path: str) -> Vec<u8> fails { std.sys.IoError }
```

<div class="ref-item" id="std-sim-mem_tree_read_into"><a class="ref-name" href="#std-sim-mem_tree_read_into">std.sim.mem_tree_read_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/fs.blood#L3534" target="_blank" rel="noopener" title="std.sim.mem_tree_read_into on GitHub">std/sim/fs.blood ↗</a></div>

```blood sig
pub fn std.sim.mem_tree_read_into(fs: std.sim.MemTree, path: str, mut into: std.bytes.Bytes) fails { std.sys.IoError }
```

`std.sys.Fs.read_into` over `fs`: the file's bytes land in `into`.

<div class="ref-item" id="std-sim-mem_tree_read_link"><a class="ref-name" href="#std-sim-mem_tree_read_link">std.sim.mem_tree_read_link</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/fs.blood#L4025" target="_blank" rel="noopener" title="std.sim.mem_tree_read_link on GitHub">std/sim/fs.blood ↗</a></div>

```blood sig
pub fn std.sim.mem_tree_read_link(fs: std.sim.MemTree, path: str) -> str fails { std.sys.IoError }
```

`std.sys.Fs.read_link` over `fs`: the symlink's target, `Invalid` on anything else.

<div class="ref-item" id="std-sim-mem_tree_read_text"><a class="ref-name" href="#std-sim-mem_tree_read_text">std.sim.mem_tree_read_text</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/fs.blood#L3546" target="_blank" rel="noopener" title="std.sim.mem_tree_read_text on GitHub">std/sim/fs.blood ↗</a></div>

```blood sig
pub fn std.sim.mem_tree_read_text(fs: std.sim.MemTree, path: str) -> str fails { std.sys.IoError, std.Malformed }
```

`std.sys.Fs.read_text` over `fs`: the file's bytes as an owned `str`.

<div class="ref-item" id="std-sim-mem_tree_remove"><a class="ref-name" href="#std-sim-mem_tree_remove">std.sim.mem_tree_remove</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/fs.blood#L3635" target="_blank" rel="noopener" title="std.sim.mem_tree_remove on GitHub">std/sim/fs.blood ↗</a></div>

```blood sig
pub fn std.sim.mem_tree_remove(mut fs: std.sim.MemTree, path: str) fails { std.sys.IoError }
```

`std.sys.Fs.remove` over `fs`: a file, a symlink or an empty directory.

<div class="ref-item" id="std-sim-mem_tree_remove_tree"><a class="ref-name" href="#std-sim-mem_tree_remove_tree">std.sim.mem_tree_remove_tree</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/fs.blood#L4002" target="_blank" rel="noopener" title="std.sim.mem_tree_remove_tree on GitHub">std/sim/fs.blood ↗</a></div>

```blood sig
pub fn std.sim.mem_tree_remove_tree(mut fs: std.sim.MemTree, path: str) fails { std.sys.IoError }
```

`std.sys.Fs.remove_tree` over `fs`: a file or symlink, or a directory and everything under
it. A missing `path` is done; empty paths and terminal `.`/`..` fail `Invalid` before symlink
resolution, a trailing separator rejects a regular file with `NotDir` while still unlinking a
final symlink without touching its target (matching `std.os.remove_all`), and a root refuses
with `IsDir`, as `remove` does.

<div class="ref-item" id="std-sim-mem_tree_rename"><a class="ref-name" href="#std-sim-mem_tree_rename">std.sim.mem_tree_rename</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/fs.blood#L3673" target="_blank" rel="noopener" title="std.sim.mem_tree_rename on GitHub">std/sim/fs.blood ↗</a></div>

```blood sig
pub fn std.sim.mem_tree_rename(mut fs: std.sim.MemTree, from: str, to: str) fails { std.sys.IoError }
```

`std.sys.Fs.rename` over `fs`: moves a file, symlink, or directory tree.

<div class="ref-item" id="std-sim-mem_tree_require_parent"><a class="ref-name" href="#std-sim-mem_tree_require_parent">std.sim.mem_tree_require_parent</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/fs.blood#L3409" target="_blank" rel="noopener" title="std.sim.mem_tree_require_parent on GitHub">std/sim/fs.blood ↗</a></div>

```blood sig
pub fn std.sim.mem_tree_require_parent(fs: std.sim.MemTree, raw_path: str, norm: str) fails { std.sys.IoError }
```

<div class="ref-item" id="std-sim-mem_tree_resolve"><a class="ref-name" href="#std-sim-mem_tree_resolve">std.sim.mem_tree_resolve</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/fs.blood#L4039" target="_blank" rel="noopener" title="std.sim.mem_tree_resolve on GitHub">std/sim/fs.blood ↗</a></div>

```blood sig
pub fn std.sim.mem_tree_resolve(fs: std.sim.MemTree, path: str) -> str fails { std.sys.IoError }
```

`std.sys.Fs.resolve` over `fs`: walks `.` and `..` and follows symlinks to the final path,
clamping `..` at `.` for relative keys and `/` for absolute keys. Fails
`NotFound` or `NotDir` before folding `..` across a missing or non-directory component
(matching POSIX path resolution while leaving missing trailing components folded).

<div class="ref-item" id="std-sim-mem_tree_resolve_mtime"><a class="ref-name" href="#std-sim-mem_tree_resolve_mtime">std.sim.mem_tree_resolve_mtime</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/fs.blood#L3467" target="_blank" rel="noopener" title="std.sim.mem_tree_resolve_mtime on GitHub">std/sim/fs.blood ↗</a></div>

```blood sig
pub fn std.sim.mem_tree_resolve_mtime(mut clock_ns: i64, mtime: std.sys.FileTime) -> Option<i64>
```

Resolves `mtime` against a deterministic monotonic nanosecond counter (`1, 2, ...`), returning
`None` for `FileTime.Omit`.

<div class="ref-item" id="std-sim-mem_tree_set_times_key"><a class="ref-name" href="#std-sim-mem_tree_set_times_key">std.sim.mem_tree_set_times_key</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/fs.blood#L3453" target="_blank" rel="noopener" title="std.sim.mem_tree_set_times_key on GitHub">std/sim/fs.blood ↗</a></div>

```blood sig
pub fn std.sim.mem_tree_set_times_key(fs: std.sim.MemTree, path: str, follow: bool) -> str fails { std.sys.IoError }
```

Resolves the target entry key for [`std.sys.Fs.set_times`](std-sys.html#std-sys-Fs-set_times) (`follow == true`) or
[`std.sys.Fs.set_times_nofollow`](std-sys.html#std-sys-Fs-set_times_nofollow) (`follow == false`), failing if missing or invalid (reporting
`path`). A trailing slash forces symlink resolution and requires a directory target.

<div class="ref-item" id="std-sim-mem_tree_stat"><a class="ref-name" href="#std-sim-mem_tree_stat">std.sim.mem_tree_stat</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/fs.blood#L3623" target="_blank" rel="noopener" title="std.sim.mem_tree_stat on GitHub">std/sim/fs.blood ↗</a></div>

```blood sig
pub fn std.sim.mem_tree_stat(fs: std.sim.MemTree, path: str) -> std.sys.Stat fails { std.sys.IoError }
```

`std.sys.Fs.stat` over `fs`: kind and length, with no time and no inode (a memory file has
neither).

<div class="ref-item" id="std-sim-mem_tree_stat_key"><a class="ref-name" href="#std-sim-mem_tree_stat_key">std.sim.mem_tree_stat_key</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/fs.blood#L3594" target="_blank" rel="noopener" title="std.sim.mem_tree_stat_key on GitHub">std/sim/fs.blood ↗</a></div>

```blood sig
pub fn std.sim.mem_tree_stat_key(fs: std.sim.MemTree, path: str) -> (std.sys.Stat, str) fails { std.sys.IoError }
```

`mem_tree_stat` together with the normalized key `MemTree` binds the inode to, walking and
resolving `path` once so the layer's `stat` need not repeat the path walk.

<div class="ref-item" id="std-sim-mem_tree_store_mtime"><a class="ref-name" href="#std-sim-mem_tree_store_mtime">std.sim.mem_tree_store_mtime</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/fs.blood#L3479" target="_blank" rel="noopener" title="std.sim.mem_tree_store_mtime on GitHub">std/sim/fs.blood ↗</a></div>

```blood sig
pub fn std.sim.mem_tree_store_mtime(mut mtimes: Map<u64, i64>, id: u64, ns: i64)
```

Stores inode `id`'s modification timestamp in nanoseconds, omitting entries at epoch `0`.

<div class="ref-item" id="std-sim-mem_tree_symlink"><a class="ref-name" href="#std-sim-mem_tree_symlink">std.sim.mem_tree_symlink</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/fs.blood#L3445" target="_blank" rel="noopener" title="std.sim.mem_tree_symlink on GitHub">std/sim/fs.blood ↗</a></div>

```blood sig
pub fn std.sim.mem_tree_symlink(mut fs: std.sim.MemTree, link_path: str, target: str) fails { std.sys.IoError }
```

<div class="ref-item" id="std-sim-mem_tree_text"><a class="ref-name" href="#std-sim-mem_tree_text">std.sim.mem_tree_text</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/fs.blood#L3558" target="_blank" rel="noopener" title="std.sim.mem_tree_text on GitHub">std/sim/fs.blood ↗</a></div>

```blood sig
pub fn std.sim.mem_tree_text(bytes: Vec<u8>) -> str fails { std.Malformed }
```

A file's bytes as an owned `str`, or `Malformed` when they are not UTF-8.

<div class="ref-item" id="std-sim-mem_tree_under"><a class="ref-name" href="#std-sim-mem_tree_under">std.sim.mem_tree_under</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/fs.blood#L3989" target="_blank" rel="noopener" title="std.sim.mem_tree_under on GitHub">std/sim/fs.blood ↗</a></div>

```blood sig
pub fn std.sim.mem_tree_under(key: str, dir: str) -> bool
```

Whether `key` lies inside directory `dir`, at any depth.

<div class="ref-item" id="std-sim-mem_tree_walk"><a class="ref-name" href="#std-sim-mem_tree_walk">std.sim.mem_tree_walk</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/fs.blood#L3395" target="_blank" rel="noopener" title="std.sim.mem_tree_walk on GitHub">std/sim/fs.blood ↗</a></div>

```blood sig
pub fn std.sim.mem_tree_walk(fs: std.sim.MemTree, raw_path: str, require_dir_if_slash: bool) -> str fails { std.sys.IoError }
```

Validates every traversed parent/dot/dot-dot directory component of `raw_path` (following
intermediate symbolic links before applying `..`) and returns its normalized key without
following a final symbolic link. When `require_dir_if_slash` is true and `raw_path` ends
with `/`, rejects regular files/symlinks with `NotDir`.

<div class="ref-item" id="std-sim-mem_tree_walk_follow"><a class="ref-name" href="#std-sim-mem_tree_walk_follow">std.sim.mem_tree_walk_follow</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/fs.blood#L3404" target="_blank" rel="noopener" title="std.sim.mem_tree_walk_follow on GitHub">std/sim/fs.blood ↗</a></div>

```blood sig
pub fn std.sim.mem_tree_walk_follow(fs: std.sim.MemTree, raw_path: str) -> str fails { std.sys.IoError }
```

Walks `raw_path` through `fs` following both intermediate and final symbolic links (before
applying `..`), rejecting non-directory or missing intermediate components and enforcing
`std.path.MAX_SYMLINKS` (`ELOOP`).

<div class="ref-item" id="std-sim-mem_tree_write"><a class="ref-name" href="#std-sim-mem_tree_write">std.sim.mem_tree_write</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/fs.blood#L3563" target="_blank" rel="noopener" title="std.sim.mem_tree_write on GitHub">std/sim/fs.blood ↗</a></div>

```blood sig
pub fn std.sim.mem_tree_write(mut fs: std.sim.MemTree, path: str, bytes: Vec<u8>) fails { std.sys.IoError }
```

`std.sys.Fs.write` over `fs`: a new file, or a directory refuses with `IsDir`.

<div class="ref-item" id="std-sim-sim_fs"><a class="ref-name" href="#std-sim-sim_fs">std.sim.sim_fs</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/fs.blood#L164" target="_blank" rel="noopener" title="std.sim.sim_fs on GitHub">std/sim/fs.blood ↗</a></div>

```blood sig
pub fn std.sim.sim_fs(faults: std.sim.SimFsFaults) -> std.sim.SimFs
```

An empty `SimFs` (`"/"` and `"."` in both tiers) that injects `faults`.

<div class="ref-item" id="std-sim-sim_fs_crash"><a class="ref-name" href="#std-sim-sim_fs_crash">std.sim.sim_fs_crash</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/fs.blood#L2337" target="_blank" rel="noopener" title="std.sim.sim_fs_crash on GitHub">std/sim/fs.blood ↗</a></div>

```blood sig
pub fn std.sim.sim_fs_crash(mut fs: std.sim.SimFs, seed: u64)
```

A power loss: each directory's unlanded names land or not, wholesale (a rename is atomic),
then each durable file whose live bytes never flushed keeps its durable bytes, the live
ones, or a torn prefix of the live ones over the durable tail, all drawn from `seed`.
Flushed bytes under landed names always survive. After it the disk is all there is: every
descriptor and lock is gone and live equals durable.

<div class="ref-item" id="std-sim-sim_fs_crash_from"><a class="ref-name" href="#std-sim-sim_fs_crash_from">std.sim.sim_fs_crash_from</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/fs.blood#L2372" target="_blank" rel="noopener" title="std.sim.sim_fs_crash_from on GitHub">std/sim/fs.blood ↗</a></div>

```blood sig
pub fn std.sim.sim_fs_crash_from(mut fs: std.sim.SimFs, mut t: std.Tape)
```

Tape-driven power loss: each directory's unlanded names land or drop (`t.pick(2)`, choice `0`
drops), and each dirty durable file keeps its durable bytes (`0`), lands whole (`1`), or tears
at a tape-drawn cut (`2`), making crash schedules replayable and shrinkable on `std.Tape`.

<div class="ref-item" id="std-sim-sim_fs_cut_sweep"><a class="ref-name" href="#std-sim-sim_fs_cut_sweep">std.sim.sim_fs_cut_sweep</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/fs.blood#L2642" target="_blank" rel="noopener" title="std.sim.sim_fs_cut_sweep on GitHub">std/sim/fs.blood ↗</a></div>

```blood sig
pub fn std.sim.sim_fs_cut_sweep() -> std.sim.CutSweep needs { std.sim.Disk, std.sim.CutSweepTarget } fails { std.sys.IoError }
```

Replay every mutating write/sync/rename-style edge of `run` through the `std.sim.Disk` and
`std.sys.SimFs` in scope, so a crash test is one call instead of a hand-rolled `Cuts`/`Process`
harness:

1. `setup` establishes the pre-operation state on a fresh disk (its edges are not swept).
2. A baseline `run` records how many mutating edges it makes.
3. After a completed run, every crash seed in `0..CUT_CRASH_SEEDS` replays a power loss, so
   unsynced directory entries and dirty bytes are dropped or torn even when `run` returned
   success.
4. For every edge `1..=N`, the disk resets, `setup` runs again, the operation is cut *before*
   then *after* that edge, and each crash seed replays a power loss (names land or drop, dirty
   bytes stay durable, land whole, or tear).
5. `verify` checks every recovered tree; a durable writer must accept the old or new bytes,
   never a torn or missing result.

A cut is signalled as an ordinary `IoError` (`Other { code: 91 }`), so an operation stops at
the edge without a trap or a `std.sys.Process` dependency. Once a cut fires, every further
mutating or sync op fails the same way, so an `errdefer` cleanup cannot hide a temp file.
The sweep records the first failing edge and continues; a failure after a completed run
reports `first_bad() == (0, true)`.

<div class="ref-item" id="std-sim-sim_fs_faults_from"><a class="ref-name" href="#std-sim-sim_fs_faults_from">std.sim.sim_fs_faults_from</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/fs.blood#L2363" target="_blank" rel="noopener" title="std.sim.sim_fs_faults_from on GitHub">std/sim/fs.blood ↗</a></div>

```blood sig
pub fn std.sim.sim_fs_faults_from(mut t: std.Tape, max_eio_op: u64, max_space: u64) -> std.sim.SimFsFaults
```

Draws a `SimFsFaults` configuration from `t`: choice `0` disables each fault so shrinking
settles at a clean disk.

<div class="ref-item" id="std-sim-sim_fs_run"><a class="ref-name" href="#std-sim-sim_fs_run">std.sim.sim_fs_run</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/fs.blood#L299" target="_blank" rel="noopener" title="std.sim.sim_fs_run on GitHub">std/sim/fs.blood ↗</a></div>

```blood sig
pub fn std.sim.sim_fs_run(mut fs: std.sim.SimFs, op: std.sim.SimOp) -> std.sim.SimOut fails { std.sys.IoError }
```

Runs `op` against `fs`, as the host would.

<div class="ref-item" id="std-sim-simnet_has_poll_reg_op"><a class="ref-name" href="#std-sim-simnet_has_poll_reg_op">std.sim.simnet_has_poll_reg_op</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/net.blood#L1934" target="_blank" rel="noopener" title="std.sim.simnet_has_poll_reg_op on GitHub">std/sim/net.blood ↗</a></div>

```blood sig
fn std.sim.simnet_has_poll_reg_op(st: NetState, poller_id: u64, fd: i32) -> bool
```

<div class="ref-item" id="std-sim-simnet_poll_fds_op"><a class="ref-name" href="#std-sim-simnet_poll_fds_op">std.sim.simnet_poll_fds_op</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/net.blood#L1944" target="_blank" rel="noopener" title="std.sim.simnet_poll_fds_op on GitHub">std/sim/net.blood ↗</a></div>

```blood sig
fn std.sim.simnet_poll_fds_op(st: NetState, poller_id: u64) -> Vec<i32>
```

<div class="ref-item" id="std-sim-simnet_slot_gen"><a class="ref-name" href="#std-sim-simnet_slot_gen">std.sim.simnet_slot_gen</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/net.blood#L242" target="_blank" rel="noopener" title="std.sim.simnet_slot_gen on GitHub">std/sim/net.blood ↗</a></div>

```blood sig
fn std.sim.simnet_slot_gen(st: NetState, fd: i32) -> Option<u64>
```

<div class="ref-item" id="std-sim-simnet_track_poll_reg_op"><a class="ref-name" href="#std-sim-simnet_track_poll_reg_op">std.sim.simnet_track_poll_reg_op</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/net.blood#L1915" target="_blank" rel="noopener" title="std.sim.simnet_track_poll_reg_op on GitHub">std/sim/net.blood ↗</a></div>

```blood sig
fn std.sim.simnet_track_poll_reg_op(mut st: NetState, poller_id: u64, fd: i32)
```

<div class="ref-item" id="std-sim-simnet_untrack_poll_reg_op"><a class="ref-name" href="#std-sim-simnet_untrack_poll_reg_op">std.sim.simnet_untrack_poll_reg_op</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/net.blood#L1926" target="_blank" rel="noopener" title="std.sim.simnet_untrack_poll_reg_op on GitHub">std/sim/net.blood ↗</a></div>

```blood sig
fn std.sim.simnet_untrack_poll_reg_op(mut st: NetState, poller_id: u64, fd: i32)
```

<div class="ref-item" id="std-sim-simpoll_drop_stale"><a class="ref-name" href="#std-sim-simpoll_drop_stale">std.sim.simpoll_drop_stale</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/net.blood#L2747" target="_blank" rel="noopener" title="std.sim.simpoll_drop_stale on GitHub">std/sim/net.blood ↗</a></div>

```blood sig
fn std.sim.simpoll_drop_stale(mut p: std.sys.Poller, pid: Option<u64>, fd: i32) needs { NetCtrl } fails { std.sys.IoError }
```

<div class="ref-item" id="std-sim-simpoll_has_rw"><a class="ref-name" href="#std-sim-simpoll_has_rw">std.sim.simpoll_has_rw</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/net.blood#L2727" target="_blank" rel="noopener" title="std.sim.simpoll_has_rw on GitHub">std/sim/net.blood ↗</a></div>

```blood sig
fn std.sim.simpoll_has_rw(interest: std.sys.Interest) -> bool
```

<div class="ref-item" id="std-sim-tape_partition_step"><a class="ref-name" href="#std-sim-tape_partition_step">std.sim.tape_partition_step</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/net.blood#L2461" target="_blank" rel="noopener" title="std.sim.tape_partition_step on GitHub">std/sim/net.blood ↗</a></div>

```blood sig
pub fn std.sim.tape_partition_step(a: Endpoint, b: Endpoint, flip_one_in: u64) -> bool needs { NetCtrl, TapeCtrl }
```

Tape-driven partition toggle between `a` and `b`: when `flip_one_in > 0` and the tape rolls a
flip, installs a symmetric partition if healed or heals it if partitioned. Returns whether `a`
and `b` are partitioned afterward.


## Constants

<div class="ref-item" id="std-sim-CUT_CRASH_SEEDS"><a class="ref-name" href="#std-sim-CUT_CRASH_SEEDS">std.sim.CUT_CRASH_SEEDS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/fs.blood#L262" target="_blank" rel="noopener" title="std.sim.CUT_CRASH_SEEDS on GitHub">std/sim/fs.blood ↗</a></div>

```blood sig
const std.sim.CUT_CRASH_SEEDS: u64
```

Crash seeds one cut replays. Enough seeds touch base, whole-live and torn writeback plus both
directory-landing outcomes, while the order and count stay deterministic.

<div class="ref-item" id="std-sim-CUT_ERRNO"><a class="ref-name" href="#std-sim-CUT_ERRNO">std.sim.CUT_ERRNO</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/fs.blood#L258" target="_blank" rel="noopener" title="std.sim.CUT_ERRNO on GitHub">std/sim/fs.blood ↗</a></div>

```blood sig
const std.sim.CUT_ERRNO: i32
```

The errno-shaped signal an armed `std.sim.SimOp.Cut` raises: an operation sees an
interrupted call, never a trap, so the sweep can stop at the edge and replay a power loss.

<div class="ref-item" id="std-sim-SIMNET_EPHEMERAL_BASE"><a class="ref-name" href="#std-sim-SIMNET_EPHEMERAL_BASE">std.sim.SIMNET_EPHEMERAL_BASE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/net.blood#L11" target="_blank" rel="noopener" title="std.sim.SIMNET_EPHEMERAL_BASE on GitHub">std/sim/net.blood ↗</a></div>

```blood sig
pub const std.sim.SIMNET_EPHEMERAL_BASE: u16
```

First ephemeral port assigned deterministically when `listen`/`connect` uses port `0`.

<div class="ref-item" id="std-sim-SIMNET_LOOPBACK"><a class="ref-name" href="#std-sim-SIMNET_LOOPBACK">std.sim.SIMNET_LOOPBACK</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/net.blood#L13" target="_blank" rel="noopener" title="std.sim.SIMNET_LOOPBACK on GitHub">std/sim/net.blood ↗</a></div>

```blood sig
pub const std.sim.SIMNET_LOOPBACK: u32
```

Loopback IPv4 address (`127.0.0.1`) in host byte order.

<div class="ref-item" id="std-sim-SIMNET_LOOPBACK_V6"><a class="ref-name" href="#std-sim-SIMNET_LOOPBACK_V6">std.sim.SIMNET_LOOPBACK_V6</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/net.blood#L15" target="_blank" rel="noopener" title="std.sim.SIMNET_LOOPBACK_V6 on GitHub">std/sim/net.blood ↗</a></div>

```blood sig
pub const std.sim.SIMNET_LOOPBACK_V6: std.sys.Ipv6Addr
```

Loopback IPv6 address (`::1`).


## Trait implementations

<p class="ref-impls"><code id="std-sim-Eq_for_Endpoint">std.Eq for std.sim.Endpoint</code> <code id="std-sim-Eq_for_NetFaults">std.Eq for std.sim.NetFaults</code> <code id="std-sim-Eq_for_Partition">std.Eq for std.sim.Partition</code> <code id="std-sim-Eq_for_SimLock">std.Eq for std.sim.SimLock</code> <code id="std-sim-Eq_for_SimRangeLock">std.Eq for std.sim.SimRangeLock</code> <code id="std-sim-Show_for_Endpoint">std.Show for std.sim.Endpoint</code> <code id="std-sim-Show_for_NetFaults">std.Show for std.sim.NetFaults</code> <code id="std-sim-Show_for_Partition">std.Show for std.sim.Partition</code></p>


## Files

| File | Items |
|---|---|
| [std/sim/env.blood](https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/env.blood) | 73 |
| [std/sim/fs.blood](https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/fs.blood) | 84 |
| [std/sim/log.blood](https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/log.blood) | 9 |
| [std/sim/net.blood](https://github.com/anomalyco/blood/blob/v0.0.29/std/sim/net.blood) | 71 |
