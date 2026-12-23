---
title: std/sim
description: Deterministic simulation: networks, disks and clocks under test. 139 public items, generated from blood's own signatures and doc comments.
---

Generated with `blood map --sig --docs` from blood 0.0.19. Parameters borrow unless the signature says `mut` or `move`. Look one up offline with `blood show --docs NAME`.

| File | Items |
|---|---|
| [std/sim/env.blood](#std-sim-env-blood) | 39 |
| [std/sim/fs.blood](#std-sim-fs-blood) | 73 |
| [std/sim/net.blood](#std-sim-net-blood) | 27 |

## std/sim/env.blood

<p class="ref-kind">Service bundles</p>

<div class="ref-item" id="std-sim-SimHost"><a class="ref-name" href="#std-sim-SimHost">std.sim.SimHost</a></div>

```blood sig
pub layer SimHost
```

Bundle of all deterministic `std.sys.*` simulation adapters (`Clock`, `Random`, `Fs`, `Net`, `Poll`, `Env`, `Stdio`, `Process`).

<p class="ref-kind">Services</p>

<div class="ref-item" id="std-sim-ClockCtrl"><a class="ref-name" href="#std-sim-ClockCtrl">std.sim.ClockCtrl</a></div>

```blood sig
pub shareable service ClockCtrl
```

Control service for the virtual monotonic and wall clocks.

<div class="ref-item" id="std-sim-EnvCtrl"><a class="ref-name" href="#std-sim-EnvCtrl">std.sim.EnvCtrl</a></div>

```blood sig
pub shareable service EnvCtrl
```

Control service for the simulated `std.sys.Env` inside `SimHost`.

<div class="ref-item" id="std-sim-TapeCtrl"><a class="ref-name" href="#std-sim-TapeCtrl">std.sim.TapeCtrl</a></div>

```blood sig
pub shareable service TapeCtrl
```

Shared `std.Tape` control service: one choice stream drives `SimRandom`, `SimNet` faults, `SimFs` crash cuts, and caller-level simulation decisions so an entire run replays bit-for-bit from a single recorded draw sequence.

<p class="ref-kind">Layers</p>

<div class="ref-item" id="std-Gen-FromTape"><a class="ref-name" href="#std-Gen-FromTape">std.Gen.FromTape</a></div>

```blood sig
pub layer std.Gen.FromTape: std.Gen needs { TapeCtrl }
```

Bridges `std.Gen` onto the active `TapeCtrl` tape for a whole `SimHost` run: every `Gen` draw consumes the same replayable tape as `SimRandom`, `SimNet` faults, and `SimFs` crash cuts.

<div class="ref-item" id="std-sim-SimClock"><a class="ref-name" href="#std-sim-SimClock">std.sim.SimClock</a></div>

```blood sig
pub layer SimClock: std.sys.Clock needs { ClockCtrl }
```

Deterministic virtual `std.sys.Clock` backed by `ClockCtrl`: `now` and `wall` read the virtual clock, the zone is UTC, and `sleep` advances the clock instead of blocking.

<div class="ref-item" id="std-sim-SimClockStore"><a class="ref-name" href="#std-sim-SimClockStore">std.sim.SimClockStore</a></div>

```blood sig
pub layer SimClockStore(): ClockCtrl
```

Fresh per-`provide` stateful store backing `ClockCtrl`.

<div class="ref-item" id="std-sim-SimEnvStore"><a class="ref-name" href="#std-sim-SimEnvStore">std.sim.SimEnvStore</a></div>

```blood sig
pub layer SimEnvStore(): EnvCtrl
```

Fresh per-`provide` stateful store backing `EnvCtrl`, defaulting to host name `"sim-host"`.

<div class="ref-item" id="std-sim-SimRandom"><a class="ref-name" href="#std-sim-SimRandom">std.sim.SimRandom</a></div>

```blood sig
pub layer SimRandom: std.sys.Random needs { TapeCtrl }
```

Deterministic `std.sys.Random` driven by the shared `std.Tape` (via `TapeCtrl`): every call advances the stream cleanly with zero OS entropy syscalls and replays bit-for-bit from the recorded tape.

<div class="ref-item" id="std-sim-SimSysEnv"><a class="ref-name" href="#std-sim-SimSysEnv">std.sim.SimSysEnv</a></div>

```blood sig
pub layer SimSysEnv: std.sys.Env needs { EnvCtrl }
```

Deterministic `std.sys.Env` adapter backed by `EnvCtrl`.

<div class="ref-item" id="std-sim-SimTapeStore"><a class="ref-name" href="#std-sim-SimTapeStore">std.sim.SimTapeStore</a></div>

```blood sig
pub layer SimTapeStore(): TapeCtrl
```

Fresh per-`provide` stateful store backing `TapeCtrl`.

<p class="ref-kind">Structs</p>

<div class="ref-item" id="std-sim-ClockState"><a class="ref-name" href="#std-sim-ClockState">std.sim.ClockState</a></div>

```blood sig
pub struct ClockState
```

Virtual clock state shared by `SimClock`, `SimNet`, and `SimPoll`.

<div class="ref-item" id="std-sim-Env"><a class="ref-name" href="#std-sim-Env">std.sim.Env</a></div>

```blood sig
pub struct Env
```

Unified controller facade for driving a `std.sim.SimHost` run from one `std.Tape` and one virtual clock.

<div class="ref-item" id="std-sim-EnvState"><a class="ref-name" href="#std-sim-EnvState">std.sim.EnvState</a></div>

```blood sig
pub struct EnvState
```

Mutable state behind one `SimEnvStore`: variables, arguments, and host name.

<div class="ref-item" id="std-sim-GenLease"><a class="ref-name" href="#std-sim-GenLease">std.sim.GenLease</a></div>

```blood sig
pub linear struct GenLease
```

Linear lease returned by `Env.open_gen`: holds the simulation tape that was displaced when the outer `std.Gen` runner tape was installed into `TapeCtrl`, its `TapeCtrl` lease id, and the outer `std.Gen` checkout token.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-sim-Env-advance"><a class="ref-name" href="#std-sim-Env-advance">std.sim.Env.advance</a></div>

```blood sig
pub fn Env.advance(d: std.time.Duration) needs { ClockCtrl, NetCtrl }
```

Advances virtual monotonic time by `d` (clamping negative durations to zero) and delivers any network chunks now due.

<div class="ref-item" id="std-sim-Env-advance_ns"><a class="ref-name" href="#std-sim-Env-advance_ns">std.sim.Env.advance_ns</a></div>

```blood sig
pub fn Env.advance_ns(ns: u64) needs { ClockCtrl, NetCtrl }
```

Advances virtual monotonic time by `ns` nanoseconds and delivers any network chunks now due (prefer `Env.advance` for `std.time.Duration` values).

<div class="ref-item" id="std-sim-Env-check_exact"><a class="ref-name" href="#std-sim-Env-check_exact">std.sim.Env.check_exact</a></div>

```blood sig
pub fn Env.check_exact() -> Option<str> needs { TapeCtrl }
```

Verifies a strict replay matched every draw with zero drift and no unread tail.

<div class="ref-item" id="std-sim-Env-close_gen"><a class="ref-name" href="#std-sim-Env-close_gen">std.sim.Env.close_gen</a></div>

```blood sig
pub fn Env.close_gen(move lease: GenLease) needs { TapeCtrl, std.Gen }
```

Restores the simulation tape displaced by `Env.open_gen`, returns the runner's updated tape to the active outer `std.Gen`, and replays the drained `sometimes` events onto it.

<div class="ref-item" id="std-sim-Env-disk_crash"><a class="ref-name" href="#std-sim-Env-disk_crash">std.sim.Env.disk_crash</a></div>

```blood sig
pub fn Env.disk_crash() needs { Disk, TapeCtrl }
```

Runs a tape-driven power-loss crash on the active `SimDisk` using the shared `std.Tape`.

<div class="ref-item" id="std-sim-Env-disk_faults"><a class="ref-name" href="#std-sim-Env-disk_faults">std.sim.Env.disk_faults</a></div>

```blood sig
pub fn Env.disk_faults(f: SimFsFaults) needs { Disk }
```

Sets deterministic disk faults on the active `SimDisk`.

<div class="ref-item" id="std-sim-Env-disk_faults_from_tape"><a class="ref-name" href="#std-sim-Env-disk_faults_from_tape">std.sim.Env.disk_faults_from_tape</a></div>

```blood sig
pub fn Env.disk_faults_from_tape(max_eio_op: u64, max_space: u64) needs { Disk, TapeCtrl }
```

Draws disk faults from the shared `std.Tape` and installs them on the active `SimDisk`.

<div class="ref-item" id="std-sim-Env-draws"><a class="ref-name" href="#std-sim-Env-draws">std.sim.Env.draws</a></div>

```blood sig
pub fn Env.draws() -> Vec<u64> needs { TapeCtrl }
```

Snapshot of every draw recorded on the shared tape so far.

<div class="ref-item" id="std-sim-Env-heal"><a class="ref-name" href="#std-sim-Env-heal">std.sim.Env.heal</a></div>

```blood sig
pub fn Env.heal(from: Endpoint, to: Endpoint) needs { NetCtrl }
```

Removes any one-way partition from `from` to `to`.

<div class="ref-item" id="std-sim-Env-heal_all"><a class="ref-name" href="#std-sim-Env-heal_all">std.sim.Env.heal_all</a></div>

```blood sig
pub fn Env.heal_all() needs { NetCtrl }
```

Clears every active network partition.

<div class="ref-item" id="std-sim-Env-heal_both"><a class="ref-name" href="#std-sim-Env-heal_both">std.sim.Env.heal_both</a></div>

```blood sig
pub fn Env.heal_both(a: Endpoint, b: Endpoint) needs { NetCtrl }
```

Removes both directions of any partition between `a` and `b`.

<div class="ref-item" id="std-sim-Env-now_ns"><a class="ref-name" href="#std-sim-Env-now_ns">std.sim.Env.now_ns</a></div>

```blood sig
pub fn Env.now_ns() -> u64 needs { ClockCtrl }
```

Current virtual monotonic time in nanoseconds without stepping.

<div class="ref-item" id="std-sim-Env-open_gen"><a class="ref-name" href="#std-sim-Env-open_gen">std.sim.Env.open_gen</a></div>

```blood sig
pub fn Env.open_gen() -> GenLease needs { TapeCtrl, std.Gen }
```

Installs the active outer `std.Gen` tape as the `TapeCtrl` tape and returns a linear `GenLease` holding the previous simulation tape.

<div class="ref-item" id="std-sim-Env-partition"><a class="ref-name" href="#std-sim-Env-partition">std.sim.Env.partition</a></div>

```blood sig
pub fn Env.partition(from: Endpoint, to: Endpoint) needs { NetCtrl }
```

Installs a one-way network partition from `from` to `to`.

<div class="ref-item" id="std-sim-Env-partition_both"><a class="ref-name" href="#std-sim-Env-partition_both">std.sim.Env.partition_both</a></div>

```blood sig
pub fn Env.partition_both(a: Endpoint, b: Endpoint) needs { NetCtrl }
```

Installs a symmetric network partition between `a` and `b`.

<div class="ref-item" id="std-sim-Env-push_arg"><a class="ref-name" href="#std-sim-Env-push_arg">std.sim.Env.push_arg</a></div>

```blood sig
pub fn Env.push_arg(a: str) needs { EnvCtrl }
```

Appends a command-line argument to the active `SimEnvStore`.

<div class="ref-item" id="std-sim-Env-replay"><a class="ref-name" href="#std-sim-Env-replay">std.sim.Env.replay</a></div>

```blood sig
pub fn Env.replay(draws: Vec<u64>) needs { TapeCtrl, ClockCtrl, NetCtrl }
```

Loads `draws` in clamping replay mode and resets virtual time and simulated network state.

<div class="ref-item" id="std-sim-Env-replay_strict"><a class="ref-name" href="#std-sim-Env-replay_strict">std.sim.Env.replay_strict</a></div>

```blood sig
pub fn Env.replay_strict(draws: Vec<u64>) needs { TapeCtrl, ClockCtrl, NetCtrl }
```

Loads `draws` in strict replay mode and resets virtual time and simulated network state.

<div class="ref-item" id="std-sim-Env-replay_token"><a class="ref-name" href="#std-sim-Env-replay_token">std.sim.Env.replay_token</a></div>

```blood sig
pub fn Env.replay_token(suite: str, seed: u64) -> str needs { TapeCtrl }
```

Encodes the recorded draws as a `bt1_` replay token.

<div class="ref-item" id="std-sim-Env-seed"><a class="ref-name" href="#std-sim-Env-seed">std.sim.Env.seed</a></div>

```blood sig
pub fn Env.seed(seed: u64) needs { TapeCtrl, ClockCtrl, NetCtrl }
```

Resets the shared tape to `seed`, resets virtual time to `0`, and clears all simulated network state (sockets, in-flight chunks, partitions, faults, and ephemeral port counter).

<div class="ref-item" id="std-sim-Env-set_hostname"><a class="ref-name" href="#std-sim-Env-set_hostname">std.sim.Env.set_hostname</a></div>

```blood sig
pub fn Env.set_hostname(h: str) needs { EnvCtrl }
```

Sets the hostname returned by `std.sys.Env.hostname` in the active `SimEnvStore`.

<div class="ref-item" id="std-sim-Env-set_net_faults"><a class="ref-name" href="#std-sim-Env-set_net_faults">std.sim.Env.set_net_faults</a></div>

```blood sig
pub fn Env.set_net_faults(faults: NetFaults) needs { NetCtrl }
```

Configures tape-driven network faults on the active `SimNet`.

<div class="ref-item" id="std-sim-Env-set_var"><a class="ref-name" href="#std-sim-Env-set_var">std.sim.Env.set_var</a></div>

```blood sig
pub fn Env.set_var(name: str, value: str) needs { EnvCtrl }
```

Sets an environment variable in the active `SimEnvStore` (invalid names or NUL values are ignored without modifying existing entries).

<div class="ref-item" id="std-sim-Env-step_partition"><a class="ref-name" href="#std-sim-Env-step_partition">std.sim.Env.step_partition</a></div>

```blood sig
pub fn Env.step_partition(a: Endpoint, b: Endpoint, flip_one_in: u64) -> bool needs { NetCtrl, TapeCtrl }
```

Draws from the shared tape whether to toggle a symmetric partition between `a` and `b` (`flip_one_in == 0` never toggles; choice `0` keeps the current state when `flip_one_in >= 2`).


## std/sim/fs.blood

<p class="ref-kind">Services</p>

<div class="ref-item" id="std-sim-CutSweepTarget"><a class="ref-name" href="#std-sim-CutSweepTarget">std.sim.CutSweepTarget</a></div>

```blood sig
pub service std.sim.CutSweepTarget
```

The three steps one cut sweep drives: a pre-operation tree, the operation under test, and the recovery invariant.

<div class="ref-item" id="std-sim-Disk"><a class="ref-name" href="#std-sim-Disk">std.sim.Disk</a></div>

```blood sig
pub shareable service std.sim.Disk
```

The disk a `std.sys.SimFs` writes through: `run` one op, `crash` or `crash_from` it, or set its `faults` directly or from a `std.Tape`.

<p class="ref-kind">Layers</p>

<div class="ref-item" id="std-sim-SimDisk"><a class="ref-name" href="#std-sim-SimDisk">std.sim.SimDisk</a></div>

```blood sig
pub layer std.sim.SimDisk(): std.sim.Disk
```

A fresh `SimFs` behind a lock for each `provide`; a crash outlives the `std.sys.SimFs` provides inside it, as a disk outlives the process.

<div class="ref-item" id="std-sys-SimFs"><a class="ref-name" href="#std-sys-SimFs">std.sys.SimFs</a></div>

```blood sig
pub layer std.sys.SimFs: std.sys.Fs needs { std.sim.Disk }
```

`std.sys.Fs` over the `std.sim.Disk` in scope, every op answered from it.

<p class="ref-kind">Structs</p>

<div class="ref-item" id="std-sim-CutSweep"><a class="ref-name" href="#std-sim-CutSweep">std.sim.CutSweep</a></div>

```blood sig
pub struct std.sim.CutSweep
```

What one [`std.sim.sim_fs_cut_sweep`](std-sim.html#std-sim-sim_fs_cut_sweep) learned: how many mutating edges the baseline run produced, how many crash checks ran (`CUT_CRASH_SEEDS * (1 + 2 * edges)` for a passing baseline: every seed in `0..CUT_CRASH_SEEDS` after completion and on each side of every edge, or `0` if the baseline failed), whether every recovery held, and the first cut that did not.

<div class="ref-item" id="std-sim-MemTree"><a class="ref-name" href="#std-sim-MemTree">std.sim.MemTree</a></div>

```blood sig
pub struct std.sim.MemTree
```

In-memory file system for deterministic tests: files, directories (`"/"` and `"."` exist initially) and symlinks.

<div class="ref-item" id="std-sim-MemTreeCopy"><a class="ref-name" href="#std-sim-MemTreeCopy">std.sim.MemTreeCopy</a></div>

```blood sig
pub struct std.sim.MemTreeCopy
```

Sans-I/O validator for copying `from` to `to`, shared by `MemFs` (direct `MemTree` lookups) and `SimFs` (through `std.sim.Disk`).

<div class="ref-item" id="std-sim-MemTreeOpened"><a class="ref-name" href="#std-sim-MemTreeOpened">std.sim.MemTreeOpened</a></div>

```blood sig
pub struct std.sim.MemTreeOpened
```

Result of opening a path inside a `MemTree` via [`std.sim.mem_tree_open`](std-sim.html#std-sim-mem_tree_open).

<div class="ref-item" id="std-sim-SimBarrier"><a class="ref-name" href="#std-sim-SimBarrier">std.sim.SimBarrier</a></div>

```blood sig
pub struct std.sim.SimBarrier
```

One volatile write-order barrier recorded by `SyncAs(_, Ordered)` when `ordered_volatile` is enabled: the global monotonic epoch, the live namespace snapshot at the barrier (upper bound if a crash drops this barrier), and the directory path or file `(id, bytes)` flushed at the barrier.

<div class="ref-item" id="std-sim-SimExchange"><a class="ref-name" href="#std-sim-SimExchange">std.sim.SimExchange</a></div>

```blood sig
pub struct std.sim.SimExchange
```

An unlanded atomic exchange linking both exchanged inodes and both parent directories so a partial-directory sync or crash lands both halves and reconciles both directories together.

<div class="ref-item" id="std-sim-SimFd"><a class="ref-name" href="#std-sim-SimFd">std.sim.SimFd</a></div>

```blood sig
pub struct std.sim.SimFd
```

An open descriptor: the inode it opened (it outlives its path), whether it is a directory, the path it was opened at as a label, its cursor and a non-append write's, and its inode-keyed lock.

<div class="ref-item" id="std-sim-SimFs"><a class="ref-name" href="#std-sim-SimFs">std.sim.SimFs</a></div>

```blood sig
pub struct std.sim.SimFs
```

The two tiers: `live` is what reads see and `disk` what a crash keeps.

<div class="ref-item" id="std-sim-SimFsFaults"><a class="ref-name" href="#std-sim-SimFsFaults">std.sim.SimFsFaults</a></div>

```blood sig
pub struct std.sim.SimFsFaults
```

What a `SimDisk` fails on purpose: the `eio_at`th write, sync or truncate fails `EIO` (`0`: never), and one that would grow the files past `space` bytes fails `ENOSPC` (`0`: no cap).

<div class="ref-item" id="std-sim-SimOrigin"><a class="ref-name" href="#std-sim-SimOrigin">std.sim.SimOrigin</a></div>

```blood sig
pub struct std.sim.SimOrigin
```

An unlanded same-parent rename tracking the current live alias `cur` back to a durable (or barrier-visible) origin `from` of the same inode `id`, kept out of `pending` until flushed by a cross-parent move, exchange, or sync promotion.

<div class="ref-item" id="std-sim-SimRangeLock"><a class="ref-name" href="#std-sim-SimRangeLock">std.sim.SimRangeLock</a></div>

```blood sig
pub struct std.sim.SimRangeLock
```

One Open File Description byte-range lock held on a virtual descriptor in `SimFs`, kept separate from whole-file `SimFd.lock`.

<div class="ref-item" id="std-sim-SimRename"><a class="ref-name" href="#std-sim-SimRename">std.sim.SimRename</a></div>

```blood sig
pub struct std.sim.SimRename
```

A name moved across directories that neither has landed yet; a crash lands both sides together.

<p class="ref-kind">Enums</p>

<div class="ref-item" id="std-sim-MemTreeCopyNeed"><a class="ref-name" href="#std-sim-MemTreeCopyNeed">std.sim.MemTreeCopyNeed</a></div>

```blood sig
pub enum std.sim.MemTreeCopyNeed
```

Next lookup requested while validating a `MemTree` copy from `from` to `to`.

<div class="ref-item" id="std-sim-MemTreeCopyStage"><a class="ref-name" href="#std-sim-MemTreeCopyStage">std.sim.MemTreeCopyStage</a></div>

```blood sig
pub enum std.sim.MemTreeCopyStage
```

Phase tracked inside [`std.sim.MemTreeCopy`](std-sim.html#std-sim-MemTreeCopy).

<div class="ref-item" id="std-sim-SimLock"><a class="ref-name" href="#std-sim-SimLock">std.sim.SimLock</a></div>

```blood sig
pub enum std.sim.SimLock
```

<div class="ref-item" id="std-sim-SimOp"><a class="ref-name" href="#std-sim-SimOp">std.sim.SimOp</a></div>

```blood sig
pub enum std.sim.SimOp
```

One `std.sys.Fs` call as `std.sim.Disk.run` takes it; a descriptor is its raw number.

<div class="ref-item" id="std-sim-SimOut"><a class="ref-name" href="#std-sim-SimOut">std.sim.SimOut</a></div>

```blood sig
pub enum std.sim.SimOut
```

What a `SimOp` answers.

<p class="ref-kind">Constants</p>

<div class="ref-item" id="std-sim-CUT_CRASH_SEEDS"><a class="ref-name" href="#std-sim-CUT_CRASH_SEEDS">std.sim.CUT_CRASH_SEEDS</a></div>

```blood sig
const std.sim.CUT_CRASH_SEEDS: u64
```

Crash seeds one cut replays.

<div class="ref-item" id="std-sim-CUT_ERRNO"><a class="ref-name" href="#std-sim-CUT_ERRNO">std.sim.CUT_ERRNO</a></div>

```blood sig
const std.sim.CUT_ERRNO: i32
```

The errno-shaped signal an armed `std.sim.SimOp.Cut` raises: an operation sees an interrupted call, never a trap, so the sweep can stop at the edge and replay a power loss.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-sim-CutSweep-baseline"><a class="ref-name" href="#std-sim-CutSweep-baseline">std.sim.CutSweep.baseline</a></div>

```blood sig
pub fn std.sim.CutSweep.baseline(s: std.sim.CutSweep) -> bool
```

Whether the uncut baseline operation succeeded.

<div class="ref-item" id="std-sim-CutSweep-checks"><a class="ref-name" href="#std-sim-CutSweep-checks">std.sim.CutSweep.checks</a></div>

```blood sig
pub fn std.sim.CutSweep.checks(s: std.sim.CutSweep) -> u64
```

Crash checks this sweep ran: every seed after a completed run, then every seed at every before/after edge.

<div class="ref-item" id="std-sim-CutSweep-edges"><a class="ref-name" href="#std-sim-CutSweep-edges">std.sim.CutSweep.edges</a></div>

```blood sig
pub fn std.sim.CutSweep.edges(s: std.sim.CutSweep) -> u64
```

Mutating write/sync/rename-style edges the baseline pass counted.

<div class="ref-item" id="std-sim-CutSweep-first_bad"><a class="ref-name" href="#std-sim-CutSweep-first_bad">std.sim.CutSweep.first_bad</a></div>

```blood sig
pub fn std.sim.CutSweep.first_bad(s: std.sim.CutSweep) -> (u64, bool)
```

The first edge whose recovery check failed (`0`: none or a post-completion crash), and whether it cut before the edge; `(0, true)` names a failure after `run` completed.

<div class="ref-item" id="std-sim-CutSweep-passed"><a class="ref-name" href="#std-sim-CutSweep-passed">std.sim.CutSweep.passed</a></div>

```blood sig
pub fn std.sim.CutSweep.passed(s: std.sim.CutSweep) -> bool
```

Whether the baseline operation ran and every before/after cut recovered.

<div class="ref-item" id="std-sim-mem_tree"><a class="ref-name" href="#std-sim-mem_tree">std.sim.mem_tree</a></div>

```blood sig
pub fn std.sim.mem_tree() -> std.sim.MemTree
```

A fresh `MemTree` with `"/"` and `"."` directories and no files.

<div class="ref-item" id="std-sim-mem_tree_bind"><a class="ref-name" href="#std-sim-mem_tree_bind">std.sim.mem_tree_bind</a></div>

```blood sig
pub fn std.sim.mem_tree_bind(mut ino: Map<str, u64>, mut next_id: u64, p: str) -> u64
```

The inode id normalized key `p` already reaches in `ino`, or a fresh non-zero id when unbound.

<div class="ref-item" id="std-sim-mem_tree_collect_children"><a class="ref-name" href="#std-sim-mem_tree_collect_children">std.sim.mem_tree_collect_children</a></div>

```blood sig
pub fn std.sim.mem_tree_collect_children(keys: Vec<str>, dir: str, kind: std.sys.FileKind, mut out: Vec<std.sys.DirEntry>)
```

Appends direct children of `dir` from `keys` with `kind` to `out`.

<div class="ref-item" id="std-sim-mem_tree_copy_resolved"><a class="ref-name" href="#std-sim-mem_tree_copy_resolved">std.sim.mem_tree_copy_resolved</a></div>

```blood sig
pub fn std.sim.mem_tree_copy_resolved(mut c: std.sim.MemTreeCopy, to: str, move resolved: str) -> std.sim.MemTreeCopyNeed fails { std.sys.IoError }
```

<div class="ref-item" id="std-sim-mem_tree_copy_start"><a class="ref-name" href="#std-sim-mem_tree_copy_start">std.sim.mem_tree_copy_start</a></div>

```blood sig
pub fn std.sim.mem_tree_copy_start(from: str, to: str, opts: std.sys.CopyOptions) -> (std.sim.MemTreeCopy, std.sim.MemTreeCopyNeed) fails { std.sys.IoError }
```

<div class="ref-item" id="std-sim-mem_tree_copy_stat"><a class="ref-name" href="#std-sim-mem_tree_copy_stat">std.sim.mem_tree_copy_stat</a></div>

```blood sig
pub fn std.sim.mem_tree_copy_stat(mut c: std.sim.MemTreeCopy, from: str, to: str, got: Option<std.sys.Stat>) -> std.sim.MemTreeCopyNeed fails { std.sys.IoError }
```

<div class="ref-item" id="std-sim-mem_tree_create_dir"><a class="ref-name" href="#std-sim-mem_tree_create_dir">std.sim.mem_tree_create_dir</a></div>

```blood sig
pub fn std.sim.mem_tree_create_dir(mut fs: std.sim.MemTree, path: str) fails { std.sys.IoError }
```

`std.sys.Fs.create_dir` over `fs`.

<div class="ref-item" id="std-sim-mem_tree_drop_ranges"><a class="ref-name" href="#std-sim-mem_tree_drop_ranges">std.sim.mem_tree_drop_ranges</a></div>

```blood sig
pub fn std.sim.mem_tree_drop_ranges(mut ranges: Vec<std.sim.SimRangeLock>, slot: u64)
```

Drops every byte-range lock held by open descriptor `slot`.

<div class="ref-item" id="std-sim-mem_tree_exchange"><a class="ref-name" href="#std-sim-mem_tree_exchange">std.sim.mem_tree_exchange</a></div>

```blood sig
pub fn std.sim.mem_tree_exchange(mut fs: std.sim.MemTree, from: str, to: str) fails { std.sys.IoError }
```

`std.sys.Fs.exchange` over `fs`: atomically swaps two existing entries (files, symlinks, or directory trees, including mixed kinds) without following trailing symlinks.

<div class="ref-item" id="std-sim-mem_tree_exchange_with_ino"><a class="ref-name" href="#std-sim-mem_tree_exchange_with_ino">std.sim.mem_tree_exchange_with_ino</a></div>

```blood sig
pub fn std.sim.mem_tree_exchange_with_ino(mut fs: std.sim.MemTree, mut ino: Map<str, u64>, from: str, to: str) fails { std.sys.IoError }
```

`std.sys.Fs.exchange` over `fs` and its accompanying path-to-inode map `ino`.

<div class="ref-item" id="std-sim-mem_tree_exists"><a class="ref-name" href="#std-sim-mem_tree_exists">std.sim.mem_tree_exists</a></div>

```blood sig
pub fn std.sim.mem_tree_exists(fs: std.sim.MemTree, path: str) -> bool fails { std.sys.IoError }
```

`std.sys.Fs.exists` over `fs`: a file, directory or symlink at `path`; `""` is nothing.

<div class="ref-item" id="std-sim-mem_tree_get_mtime"><a class="ref-name" href="#std-sim-mem_tree_get_mtime">std.sim.mem_tree_get_mtime</a></div>

```blood sig
pub fn std.sim.mem_tree_get_mtime(mtimes: Map<u64, i64>, id: u64) -> std.time.Timestamp
```

Reads inode `id`'s stored modification timestamp, defaulting to Unix epoch (`ns: 0`).

<div class="ref-item" id="std-sim-mem_tree_has_nul"><a class="ref-name" href="#std-sim-mem_tree_has_nul">std.sim.mem_tree_has_nul</a></div>

```blood sig
pub fn std.sim.mem_tree_has_nul(s: str) -> bool
```

<div class="ref-item" id="std-sim-mem_tree_has_trailing_slash"><a class="ref-name" href="#std-sim-mem_tree_has_trailing_slash">std.sim.mem_tree_has_trailing_slash</a></div>

```blood sig
pub fn std.sim.mem_tree_has_trailing_slash(path: str) -> bool
```

<div class="ref-item" id="std-sim-mem_tree_list"><a class="ref-name" href="#std-sim-mem_tree_list">std.sim.mem_tree_list</a></div>

```blood sig
pub fn std.sim.mem_tree_list(fs: std.sim.MemTree, dir: str) -> Vec<std.sys.DirEntry> fails { std.sys.IoError }
```

`std.sys.Fs.list` over `fs`: the direct children of `dir`.

<div class="ref-item" id="std-sim-mem_tree_lock"><a class="ref-name" href="#std-sim-mem_tree_lock">std.sim.mem_tree_lock</a></div>

```blood sig
pub fn std.sim.mem_tree_lock(mut fds: Vec<Option<std.sim.SimFd>>, mut ranges: Vec<std.sim.SimRangeLock>, move d: std.sim.SimFd, slot: u64, how: std.os.FlockMode) fails { std.sys.IoError }
```

Applies whole-file advisory `flock` or Open File Description byte-range lock `how` on open descriptor `d` at `slot`, rejecting conflicts on the same inode with `IoKind.WouldBlock`.

<div class="ref-item" id="std-sim-mem_tree_make_dir_all"><a class="ref-name" href="#std-sim-mem_tree_make_dir_all">std.sim.mem_tree_make_dir_all</a></div>

```blood sig
pub fn std.sim.mem_tree_make_dir_all(mut fs: std.sim.MemTree, path: str) fails { std.sys.IoError }
```

`std.sys.Fs.make_dir_all` over `fs`: each missing directory down to `path`, a directory or symlink already at a step left as it is; a file in the way fails `Exists` naming that step.

<div class="ref-item" id="std-sim-mem_tree_moved"><a class="ref-name" href="#std-sim-mem_tree_moved">std.sim.mem_tree_moved</a></div>

```blood sig
pub fn std.sim.mem_tree_moved(k: str, f: str, t: str) -> str
```

<div class="ref-item" id="std-sim-mem_tree_norm"><a class="ref-name" href="#std-sim-mem_tree_norm">std.sim.mem_tree_norm</a></div>

```blood sig
pub fn std.sim.mem_tree_norm(path: str) -> str fails { std.sys.IoError }
```

Normalizes trailing and consecutive slashes (and `'\\'` -> `'/'`) on a non-empty `MemTree` path, failing `NotFound` when `path == ""` and `Invalid` when `path` carries an embedded NUL byte (matching `SystemFs`).

<div class="ref-item" id="std-sim-mem_tree_open"><a class="ref-name" href="#std-sim-mem_tree_open">std.sim.mem_tree_open</a></div>

```blood sig
pub fn std.sim.mem_tree_open(mut tree: std.sim.MemTree, mut ino: Map<str, u64>, mut next_id: u64, mut fds: Vec<Option<std.sim.SimFd>>, path: str, how: std.sys.OpenHow) -> std.sim.MemTreeOpened fails { std.sys.IoError }
```

Resolves `path` in `tree` for `how`, checks `OpenHow` existence, symlink, directory and trailing-separator rules, creates a missing regular file when allowed, binds its inode id, and appends an unlocked descriptor to `fds`.

<div class="ref-item" id="std-sim-mem_tree_read"><a class="ref-name" href="#std-sim-mem_tree_read">std.sim.mem_tree_read</a></div>

```blood sig
pub fn std.sim.mem_tree_read(fs: std.sim.MemTree, path: str) -> Vec<u8> fails { std.sys.IoError }
```

<div class="ref-item" id="std-sim-mem_tree_read_into"><a class="ref-name" href="#std-sim-mem_tree_read_into">std.sim.mem_tree_read_into</a></div>

```blood sig
pub fn std.sim.mem_tree_read_into(fs: std.sim.MemTree, path: str, mut into: std.bytes.Bytes) fails { std.sys.IoError }
```

`std.sys.Fs.read_into` over `fs`: the file's bytes land in `into`.

<div class="ref-item" id="std-sim-mem_tree_read_link"><a class="ref-name" href="#std-sim-mem_tree_read_link">std.sim.mem_tree_read_link</a></div>

```blood sig
pub fn std.sim.mem_tree_read_link(fs: std.sim.MemTree, path: str) -> str fails { std.sys.IoError }
```

`std.sys.Fs.read_link` over `fs`: the symlink's target, `Invalid` on anything else.

<div class="ref-item" id="std-sim-mem_tree_read_text"><a class="ref-name" href="#std-sim-mem_tree_read_text">std.sim.mem_tree_read_text</a></div>

```blood sig
pub fn std.sim.mem_tree_read_text(fs: std.sim.MemTree, path: str) -> str fails { std.sys.IoError, std.Malformed }
```

`std.sys.Fs.read_text` over `fs`: the file's bytes as an owned `str`.

<div class="ref-item" id="std-sim-mem_tree_remove"><a class="ref-name" href="#std-sim-mem_tree_remove">std.sim.mem_tree_remove</a></div>

```blood sig
pub fn std.sim.mem_tree_remove(mut fs: std.sim.MemTree, path: str) fails { std.sys.IoError }
```

`std.sys.Fs.remove` over `fs`: a file, a symlink or an empty directory.

<div class="ref-item" id="std-sim-mem_tree_remove_tree"><a class="ref-name" href="#std-sim-mem_tree_remove_tree">std.sim.mem_tree_remove_tree</a></div>

```blood sig
pub fn std.sim.mem_tree_remove_tree(mut fs: std.sim.MemTree, path: str) fails { std.sys.IoError }
```

`std.sys.Fs.remove_tree` over `fs`: a file or symlink, or a directory and everything under it.

<div class="ref-item" id="std-sim-mem_tree_rename"><a class="ref-name" href="#std-sim-mem_tree_rename">std.sim.mem_tree_rename</a></div>

```blood sig
pub fn std.sim.mem_tree_rename(mut fs: std.sim.MemTree, from: str, to: str) fails { std.sys.IoError }
```

`std.sys.Fs.rename` over `fs`: moves a file, symlink, or directory tree.

<div class="ref-item" id="std-sim-mem_tree_require_parent"><a class="ref-name" href="#std-sim-mem_tree_require_parent">std.sim.mem_tree_require_parent</a></div>

```blood sig
pub fn std.sim.mem_tree_require_parent(fs: std.sim.MemTree, raw_path: str, norm: str) fails { std.sys.IoError }
```

<div class="ref-item" id="std-sim-mem_tree_resolve"><a class="ref-name" href="#std-sim-mem_tree_resolve">std.sim.mem_tree_resolve</a></div>

```blood sig
pub fn std.sim.mem_tree_resolve(fs: std.sim.MemTree, path: str) -> str fails { std.sys.IoError }
```

`std.sys.Fs.resolve` over `fs`: walks `.` and `..` and follows symlinks to the final path, failing `NotFound` or `NotDir` before folding `..` across a missing or non-directory component (matching POSIX path resolution while leaving missing trailing components folded).

<div class="ref-item" id="std-sim-mem_tree_resolve_mtime"><a class="ref-name" href="#std-sim-mem_tree_resolve_mtime">std.sim.mem_tree_resolve_mtime</a></div>

```blood sig
pub fn std.sim.mem_tree_resolve_mtime(mut clock_ns: i64, mtime: std.sys.FileTime) -> Option<i64>
```

Resolves `mtime` against a deterministic monotonic nanosecond counter (`1, 2, ...`), returning `None` for `FileTime.Omit`.

<div class="ref-item" id="std-sim-mem_tree_set_times_key"><a class="ref-name" href="#std-sim-mem_tree_set_times_key">std.sim.mem_tree_set_times_key</a></div>

```blood sig
pub fn std.sim.mem_tree_set_times_key(fs: std.sim.MemTree, path: str, follow: bool) -> str fails { std.sys.IoError }
```

Resolves the target entry key for `std.sys.Fs.set_times` (`follow == true`) or `std.sys.Fs.set_times_nofollow` (`follow == false`), failing if missing or invalid (reporting `path`).

<div class="ref-item" id="std-sim-mem_tree_stat"><a class="ref-name" href="#std-sim-mem_tree_stat">std.sim.mem_tree_stat</a></div>

```blood sig
pub fn std.sim.mem_tree_stat(fs: std.sim.MemTree, path: str) -> std.sys.Stat fails { std.sys.IoError }
```

`std.sys.Fs.stat` over `fs`: kind and length, with no time and no inode (a memory file has neither).

<div class="ref-item" id="std-sim-mem_tree_stat_key"><a class="ref-name" href="#std-sim-mem_tree_stat_key">std.sim.mem_tree_stat_key</a></div>

```blood sig
pub fn std.sim.mem_tree_stat_key(fs: std.sim.MemTree, path: str) -> (std.sys.Stat, str) fails { std.sys.IoError }
```

`mem_tree_stat` together with the normalized key `MemTree` binds the inode to, walking and resolving `path` once so the layer's `stat` need not repeat the path walk.

<div class="ref-item" id="std-sim-mem_tree_store_mtime"><a class="ref-name" href="#std-sim-mem_tree_store_mtime">std.sim.mem_tree_store_mtime</a></div>

```blood sig
pub fn std.sim.mem_tree_store_mtime(mut mtimes: Map<u64, i64>, id: u64, ns: i64)
```

Stores inode `id`'s modification timestamp in nanoseconds, omitting entries at epoch `0`.

<div class="ref-item" id="std-sim-mem_tree_symlink"><a class="ref-name" href="#std-sim-mem_tree_symlink">std.sim.mem_tree_symlink</a></div>

```blood sig
pub fn std.sim.mem_tree_symlink(mut fs: std.sim.MemTree, link_path: str, target: str) fails { std.sys.IoError }
```

<div class="ref-item" id="std-sim-mem_tree_text"><a class="ref-name" href="#std-sim-mem_tree_text">std.sim.mem_tree_text</a></div>

```blood sig
pub fn std.sim.mem_tree_text(bytes: Vec<u8>) -> str fails { std.Malformed }
```

A file's bytes as an owned `str`, or `Malformed` when they are not UTF-8.

<div class="ref-item" id="std-sim-mem_tree_under"><a class="ref-name" href="#std-sim-mem_tree_under">std.sim.mem_tree_under</a></div>

```blood sig
pub fn std.sim.mem_tree_under(key: str, dir: str) -> bool
```

Whether `key` lies inside directory `dir`, at any depth.

<div class="ref-item" id="std-sim-mem_tree_walk"><a class="ref-name" href="#std-sim-mem_tree_walk">std.sim.mem_tree_walk</a></div>

```blood sig
pub fn std.sim.mem_tree_walk(fs: std.sim.MemTree, raw_path: str, require_dir_if_slash: bool) -> str fails { std.sys.IoError }
```

Validates every traversed parent/dot/dot-dot directory component of `raw_path` and returns its normalized key.

<div class="ref-item" id="std-sim-mem_tree_write"><a class="ref-name" href="#std-sim-mem_tree_write">std.sim.mem_tree_write</a></div>

```blood sig
pub fn std.sim.mem_tree_write(mut fs: std.sim.MemTree, path: str, bytes: Vec<u8>) fails { std.sys.IoError }
```

`std.sys.Fs.write` over `fs`: a new file, or a directory refuses with `IsDir`.

<div class="ref-item" id="std-sim-sim_fs"><a class="ref-name" href="#std-sim-sim_fs">std.sim.sim_fs</a></div>

```blood sig
pub fn std.sim.sim_fs(faults: std.sim.SimFsFaults) -> std.sim.SimFs
```

An empty `SimFs` (`"/"` and `"."` in both tiers) that injects `faults`.

<div class="ref-item" id="std-sim-sim_fs_crash"><a class="ref-name" href="#std-sim-sim_fs_crash">std.sim.sim_fs_crash</a></div>

```blood sig
pub fn std.sim.sim_fs_crash(mut fs: std.sim.SimFs, seed: u64)
```

A power loss: each directory's unlanded names land or not, wholesale (a rename is atomic), then each durable file whose live bytes never flushed keeps its durable bytes, the live ones, or a torn prefix of the live ones over the durable tail, all drawn from `seed`.

<div class="ref-item" id="std-sim-sim_fs_crash_from"><a class="ref-name" href="#std-sim-sim_fs_crash_from">std.sim.sim_fs_crash_from</a></div>

```blood sig
pub fn std.sim.sim_fs_crash_from(mut fs: std.sim.SimFs, mut t: std.Tape)
```

Tape-driven power loss: each directory's unlanded names land or drop (`t.pick(2)`, choice `0` drops), and each dirty durable file keeps its durable bytes (`0`), lands whole (`1`), or tears at a tape-drawn cut (`2`), making crash schedules replayable and shrinkable on `std.Tape`.

<div class="ref-item" id="std-sim-sim_fs_cut_sweep"><a class="ref-name" href="#std-sim-sim_fs_cut_sweep">std.sim.sim_fs_cut_sweep</a></div>

```blood sig
pub fn std.sim.sim_fs_cut_sweep() -> std.sim.CutSweep needs { std.sim.Disk, std.sim.CutSweepTarget } fails { std.sys.IoError }
```

Replay every mutating write/sync/rename-style edge of `run` through the `std.sim.Disk` and `std.sys.SimFs` in scope, so...

<div class="ref-item" id="std-sim-sim_fs_faults_from"><a class="ref-name" href="#std-sim-sim_fs_faults_from">std.sim.sim_fs_faults_from</a></div>

```blood sig
pub fn std.sim.sim_fs_faults_from(mut t: std.Tape, max_eio_op: u64, max_space: u64) -> std.sim.SimFsFaults
```

Draws a `SimFsFaults` configuration from `t`: choice `0` disables each fault so shrinking settles at a clean disk.

<div class="ref-item" id="std-sim-sim_fs_run"><a class="ref-name" href="#std-sim-sim_fs_run">std.sim.sim_fs_run</a></div>

```blood sig
pub fn std.sim.sim_fs_run(mut fs: std.sim.SimFs, op: std.sim.SimOp) -> std.sim.SimOut fails { std.sys.IoError }
```

Runs `op` against `fs`, as the host would.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code>std.Eq for std.sim.SimLock</code> <code>std.Eq for std.sim.SimRangeLock</code></p>


## std/sim/net.blood

<p class="ref-kind">Service bundles</p>

<div class="ref-item" id="std-sim-NetEnv"><a class="ref-name" href="#std-sim-NetEnv">std.sim.NetEnv</a></div>

```blood sig
pub layer NetEnv
```

Focused bundle for network + virtual-clock + poll tests (`Clock`, `Net`, `Poll`).

<p class="ref-kind">Services</p>

<div class="ref-item" id="std-sim-NetCtrl"><a class="ref-name" href="#std-sim-NetCtrl">std.sim.NetCtrl</a></div>

```blood sig
pub shareable service NetCtrl
```

Control & state service for an in-memory simulated IPv4/IPv6 network.

<p class="ref-kind">Layers</p>

<div class="ref-item" id="std-sim-SimNet"><a class="ref-name" href="#std-sim-SimNet">std.sim.SimNet</a></div>

```blood sig
pub layer SimNet: std.sys.Net needs { NetCtrl, ClockCtrl, TapeCtrl }
```

Pure in-memory `std.sys.Net` layer over `NetCtrl`, `ClockCtrl`, and `TapeCtrl`.

<div class="ref-item" id="std-sim-SimNetStore"><a class="ref-name" href="#std-sim-SimNetStore">std.sim.SimNetStore</a></div>

```blood sig
pub layer SimNetStore(): NetCtrl
```

Fresh per-`provide` stateful store backing `NetCtrl`.

<div class="ref-item" id="std-sim-SimPoll"><a class="ref-name" href="#std-sim-SimPoll">std.sim.SimPoll</a></div>

```blood sig
pub layer SimPoll: std.sys.Poll needs { NetCtrl, ClockCtrl }
```

Virtual-clock `std.sys.Poll` over `NetCtrl` and `ClockCtrl`.

<p class="ref-kind">Structs</p>

<div class="ref-item" id="std-sim-Endpoint"><a class="ref-name" href="#std-sim-Endpoint">std.sim.Endpoint</a></div>

```blood sig
pub struct Endpoint
```

One IPv4 endpoint (`addr == 0` matches any address; `port == 0` matches any port).

<div class="ref-item" id="std-sim-NetDecision"><a class="ref-name" href="#std-sim-NetDecision">std.sim.NetDecision</a></div>

```blood sig
pub struct NetDecision
```

Pre-drawn fault choices for one socket operation (drawn via `TapeCtrl` before locking `NetState`, so mutexes are never nested).

<div class="ref-item" id="std-sim-NetFaults"><a class="ref-name" href="#std-sim-NetFaults">std.sim.NetFaults</a></div>

```blood sig
pub struct NetFaults
```

Tape-driven fault injection knobs for `SimNet`.

<div class="ref-item" id="std-sim-NetState"><a class="ref-name" href="#std-sim-NetState">std.sim.NetState</a></div>

```blood sig
pub struct NetState
```

Complete in-memory state of one simulated IPv4 network.

<div class="ref-item" id="std-sim-Partition"><a class="ref-name" href="#std-sim-Partition">std.sim.Partition</a></div>

```blood sig
pub struct Partition
```

One directional partition rule blocking traffic from `from` to `to`.

<p class="ref-kind">Constants</p>

<div class="ref-item" id="std-sim-SIMNET_EPHEMERAL_BASE"><a class="ref-name" href="#std-sim-SIMNET_EPHEMERAL_BASE">std.sim.SIMNET_EPHEMERAL_BASE</a></div>

```blood sig
pub const SIMNET_EPHEMERAL_BASE: u16
```

First ephemeral port assigned deterministically when `listen`/`connect` uses port `0`.

<div class="ref-item" id="std-sim-SIMNET_LOOPBACK"><a class="ref-name" href="#std-sim-SIMNET_LOOPBACK">std.sim.SIMNET_LOOPBACK</a></div>

```blood sig
pub const SIMNET_LOOPBACK: u32
```

Loopback IPv4 address (`127.0.0.1`) in host byte order.

<div class="ref-item" id="std-sim-SIMNET_LOOPBACK_V6"><a class="ref-name" href="#std-sim-SIMNET_LOOPBACK_V6">std.sim.SIMNET_LOOPBACK_V6</a></div>

```blood sig
pub const SIMNET_LOOPBACK_V6: std.sys.Ipv6Addr
```

Loopback IPv6 address (`::1`).

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-sim-Endpoint-any"><a class="ref-name" href="#std-sim-Endpoint-any">std.sim.Endpoint.any</a></div>

```blood sig
pub fn Endpoint.any() -> Endpoint
```

Wildcard endpoint matching every address and port.

<div class="ref-item" id="std-sim-Endpoint-host"><a class="ref-name" href="#std-sim-Endpoint-host">std.sim.Endpoint.host</a></div>

```blood sig
pub fn Endpoint.host(addr: u32) -> Endpoint
```

Endpoint matching any port on host `addr`.

<div class="ref-item" id="std-sim-Endpoint-loopback"><a class="ref-name" href="#std-sim-Endpoint-loopback">std.sim.Endpoint.loopback</a></div>

```blood sig
pub fn Endpoint.loopback(port: u16) -> Endpoint
```

Loopback (`127.0.0.1`) endpoint on `port` (`0` matches any loopback port).

<div class="ref-item" id="std-sim-Endpoint-of"><a class="ref-name" href="#std-sim-Endpoint-of">std.sim.Endpoint.of</a></div>

```blood sig
pub fn Endpoint.of(addr: u32, port: u16) -> Endpoint
```

Exact `(addr, port)` endpoint.

<div class="ref-item" id="std-sim-NetFaults-none"><a class="ref-name" href="#std-sim-NetFaults-none">std.sim.NetFaults.none</a></div>

```blood sig
pub fn NetFaults.none() -> NetFaults
```

Clean network with zero injected faults and immediate zero-delay delivery.

<div class="ref-item" id="std-sim-simnet_has_poll_reg_op"><a class="ref-name" href="#std-sim-simnet_has_poll_reg_op">std.sim.simnet_has_poll_reg_op</a></div>

```blood sig
fn std.sim.simnet_has_poll_reg_op(st: NetState, poller_id: u64, fd: i32) -> bool
```

<div class="ref-item" id="std-sim-simnet_poll_fds_op"><a class="ref-name" href="#std-sim-simnet_poll_fds_op">std.sim.simnet_poll_fds_op</a></div>

```blood sig
fn std.sim.simnet_poll_fds_op(st: NetState, poller_id: u64) -> Vec<i32>
```

<div class="ref-item" id="std-sim-simnet_slot_gen"><a class="ref-name" href="#std-sim-simnet_slot_gen">std.sim.simnet_slot_gen</a></div>

```blood sig
fn std.sim.simnet_slot_gen(st: NetState, fd: i32) -> Option<u64>
```

<div class="ref-item" id="std-sim-simnet_track_poll_reg_op"><a class="ref-name" href="#std-sim-simnet_track_poll_reg_op">std.sim.simnet_track_poll_reg_op</a></div>

```blood sig
fn std.sim.simnet_track_poll_reg_op(mut st: NetState, poller_id: u64, fd: i32)
```

<div class="ref-item" id="std-sim-simnet_untrack_poll_reg_op"><a class="ref-name" href="#std-sim-simnet_untrack_poll_reg_op">std.sim.simnet_untrack_poll_reg_op</a></div>

```blood sig
fn std.sim.simnet_untrack_poll_reg_op(mut st: NetState, poller_id: u64, fd: i32)
```

<div class="ref-item" id="std-sim-SimNet-pair"><a class="ref-name" href="#std-sim-SimNet-pair">std.sim.SimNet.pair</a></div>

```blood sig
pub fn SimNet.pair() -> (std.os.Fd, std.os.Fd) needs { std.sys.Net } fails { std.sys.IoError }
```

Opens a connected loopback TCP `(client, server)` socket pair on an ephemeral `127.0.0.1` port using the active `std.sys.Net`, closing the temporary listener before returning.

<div class="ref-item" id="std-sim-simpoll_drop_stale"><a class="ref-name" href="#std-sim-simpoll_drop_stale">std.sim.simpoll_drop_stale</a></div>

```blood sig
fn std.sim.simpoll_drop_stale(mut p: std.sys.Poller, pid: Option<u64>, fd: i32) needs { NetCtrl } fails { std.sys.IoError }
```

<div class="ref-item" id="std-sim-simpoll_has_rw"><a class="ref-name" href="#std-sim-simpoll_has_rw">std.sim.simpoll_has_rw</a></div>

```blood sig
fn std.sim.simpoll_has_rw(interest: std.sys.Interest) -> bool
```

<div class="ref-item" id="std-sim-tape_partition_step"><a class="ref-name" href="#std-sim-tape_partition_step">std.sim.tape_partition_step</a></div>

```blood sig
pub fn tape_partition_step(a: Endpoint, b: Endpoint, flip_one_in: u64) -> bool needs { NetCtrl, TapeCtrl }
```

Tape-driven partition toggle between `a` and `b`: when `flip_one_in > 0` and the tape rolls a flip, installs a symmetric partition if healed or heals it if partitioned.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code>std.Eq for Endpoint</code> <code>std.Eq for NetFaults</code> <code>std.Eq for Partition</code> <code>std.Show for Endpoint</code> <code>std.Show for NetFaults</code> <code>std.Show for Partition</code></p>

