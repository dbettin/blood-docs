---
title: std/sys
description: The services programs use to reach the outside world: files, stdio, environment, clock, network, processes.
---

`std/sys` has 1407 public items in blood 0.0.24. Parameters borrow unless the signature says `mut` or `move`. `blood show --docs NAME` prints the same text offline.

<div class="ref-start"></div>

## Structs

<div class="ref-item" id="std-os-DirListing"><a class="ref-name" href="#std-os-DirListing">std.os.DirListing</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/stat.blood#L515" target="_blank" rel="noopener" title="std.os.DirListing on GitHub">std/sys/fs/stat.blood ↗</a></div>

```blood sig
pub struct std.os.DirListing { entries: std.Vec<std.sys.DirEntry>, invalid: std.Vec<std.Vec<u8>> }
```

One directory listing as [`std.os.list_dir_lossless`](std-sys.html#std-os-list_dir_lossless) answers it: the entries whose names a
`str` spells, and the raw bytes of every name it cannot.

<div class="ref-item" id="std-os-SelfBuf"><a class="ref-name" href="#std-os-SelfBuf">std.os.SelfBuf</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/os.blood#L1206" target="_blank" rel="noopener" title="std.os.SelfBuf on GitHub">std/sys/fs/os.blood ↗</a></div>

```blood sig
pub struct std.os.SelfBuf { bytes: [u8; 1024] }
```

The record `_NSGetExecutablePath` fills: the path's bytes, NUL-terminated. One flat fixed
array, because the C call wants a single `char *` out-buffer, and a flat record crosses as
one pointer (`std.sys.CStat` for `lstat` is the shape).

<div class="ref-item" id="std-rt-AtomicCell"><a class="ref-name" href="#std-rt-AtomicCell">std.rt.AtomicCell</a><a class="ref-of" href="#of-std-rt-AtomicCell">3 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/poll.blood#L257" target="_blank" rel="noopener" title="std.rt.AtomicCell on GitHub">std/sys/poll.blood ↗</a></div>

```blood sig
pub linear struct std.rt.AtomicCell
```

The address of a heap-pinned, refcounted atomic cell, held as one reference to it. The
compiler's crossing rules make `std.rt.AtomicCell` always `Portable + Shareable` (every thread
only touches the cell's bytes through atomics), and `linear` keeps a holder from dropping its
reference silently: it must be spent with an explicit release.

<div class="ref-members" id="of-std-rt-AtomicCell">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-rt-AtomicCell-addr" data-of="std.rt.AtomicCell"><a class="ref-name" href="#std-rt-AtomicCell-addr">std.rt.AtomicCell.addr</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/poll.blood#L260" target="_blank" rel="noopener" title="std.rt.AtomicCell.addr on GitHub">std/sys/poll.blood ↗</a></div>

```blood sig
pub fn std.rt.AtomicCell.addr(c: std.rt.AtomicCell) -> u64
```

<div class="ref-item" id="std-rt-AtomicCell-into_addr" data-of="std.rt.AtomicCell"><a class="ref-name" href="#std-rt-AtomicCell-into_addr">std.rt.AtomicCell.into_addr</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/poll.blood#L262" target="_blank" rel="noopener" title="std.rt.AtomicCell.into_addr on GitHub">std/sys/poll.blood ↗</a></div>

```blood sig
pub fn std.rt.AtomicCell.into_addr(move c: std.rt.AtomicCell) -> u64
```

Spends this reference, handing back the cell's address for the caller to release.

<div class="ref-item" id="std-rt-AtomicCell-new" data-of="std.rt.AtomicCell"><a class="ref-name" href="#std-rt-AtomicCell-new">std.rt.AtomicCell.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/poll.blood#L259" target="_blank" rel="noopener" title="std.rt.AtomicCell.new on GitHub">std/sys/poll.blood ↗</a></div>

```blood sig
pub fn std.rt.AtomicCell.new(addr: u64) -> std.rt.AtomicCell
```

</div>

<div class="ref-item" id="std-rt-ClotmonConfig"><a class="ref-name" href="#std-rt-ClotmonConfig">std.rt.ClotmonConfig</a><a class="ref-of" href="#of-std-rt-ClotmonConfig">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/clotmon.blood#L41" target="_blank" rel="noopener" title="std.rt.ClotmonConfig on GitHub">std/sys/clotmon.blood ↗</a></div>

```blood sig
pub struct ClotmonConfig { sleep_base_ns: u64, sleep_max_ns: u64, starvation_ns: u64, keepalive_base_ns: u64, ctl: CtlConfig }
```

Tuning for [`std.rt.ClotmonState`](std-sys.html#std-rt-ClotmonState); [`std.rt.ClotmonConfig.default`](std-sys.html#std-rt-ClotmonConfig-default) is the shipped tuning.

<div class="ref-members" id="of-std-rt-ClotmonConfig">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-rt-ClotmonConfig-default" data-of="std.rt.ClotmonConfig"><a class="ref-name" href="#std-rt-ClotmonConfig-default">std.rt.ClotmonConfig.default</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/clotmon.blood#L50" target="_blank" rel="noopener" title="std.rt.ClotmonConfig.default on GitHub">std/sys/clotmon.blood ↗</a></div>

```blood sig
pub fn ClotmonConfig.default() -> ClotmonConfig
```

The shipped Clotmon tuning.

</div>

<div class="ref-item" id="std-rt-ClotmonObs"><a class="ref-name" href="#std-rt-ClotmonObs">std.rt.ClotmonObs</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/clotmon.blood#L62" target="_blank" rel="noopener" title="std.rt.ClotmonObs on GitHub">std/sys/clotmon.blood ↗</a></div>

```blood sig
pub struct ClotmonObs { runnable_ps: u32, blocked_ps: u32, queued_tasks: u64, tasks_completed: u64, mem_pressure_bp: u32, mem_pressure_high: bool, carrier_release_no_wake: bool, eagain_no_rewake: bool, mutex_contended: bool, codel_min_wake_lag_ns: u64 }
```

One scheduler observation fed to [`std.rt.ClotmonState.tick`](std-sys.html#std-rt-ClotmonState-tick).

- `mem_pressure_bp: u32`: Memory pressure in basis points (0..10000), e.g. PSI memory or cgroup high ratio.
- `mem_pressure_high: bool`: Hard memory reclaim pressure: keep-alive becomes 0 and controller growth stops.
- `carrier_release_no_wake: bool`: A carrier just released without waking; suppress a same-window starvation wake.
- `eagain_no_rewake: bool`: Last carrier spawn hit EAGAIN; do not re-wake/spawn again while set.

<div class="ref-item" id="std-rt-ClotmonSnapshot"><a class="ref-name" href="#std-rt-ClotmonSnapshot">std.rt.ClotmonSnapshot</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/clotmon.blood#L139" target="_blank" rel="noopener" title="std.rt.ClotmonSnapshot on GitHub">std/sys/clotmon.blood ↗</a></div>

```blood sig
pub struct ClotmonSnapshot { armed: bool, backoff_ns: u64, next_sleep_ns: u64, starvation_wakes: u64, handoffs_clotmon: u64, keepalive_ns: u64, ctl_mode: CtlMode, ctl_applied: u32, ctl_recommended: u32, ctl_p_eff: u32, ctl_c_eff_pm: u32, ctl_phase: CtlPhase, ctl_reason: CtlReason, ctl_steps: u64, next_ctl_ns: u64, ticks: u64 }
```

Compact Clotmon snapshot for the stats formatter.

<div class="ref-item" id="std-rt-ClotmonState"><a class="ref-name" href="#std-rt-ClotmonState">std.rt.ClotmonState</a><a class="ref-of" href="#of-std-rt-ClotmonState">10 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/clotmon.blood#L83" target="_blank" rel="noopener" title="std.rt.ClotmonState on GitHub">std/sys/clotmon.blood ↗</a></div>

```blood sig
pub struct ClotmonState { cfg: ClotmonConfig, ctl: WidthController, armed: bool, backoff_ns: u64, next_sleep_ns: u64, next_ctl_ns: u64, ctl_started: bool, ctl_steps: u64, ctl_mode: CtlMode, ctl_reason: CtlReason, ctl_phase: CtlPhase, ctl_applied: u32, ctl_recommended: u32, ctl_p_eff: u32, ctl_c_eff_pm: u32, ctl_resized: bool, ctl_saturated: bool, last_now_ns: u64, have_progress: bool, last_progress_ns: u64, last_completed: u64, queued_prev: bool, starve_started: bool, starve_woke: bool, last_starve_wake_ns: u64, starvation_wakes: u64, handoffs_clotmon: u64, keepalive_ns: u64, ticks: u64 }
```

The monitor state; build with [`std.rt.ClotmonState.new`](std-sys.html#std-rt-ClotmonState-new) and advance with
[`std.rt.ClotmonState.tick`](std-sys.html#std-rt-ClotmonState-tick) plus [`std.rt.ClotmonState.controller_step`](std-sys.html#std-rt-ClotmonState-controller_step) (or
[`std.rt.ClotmonState.tick_with_snapshot`](std-sys.html#std-rt-ClotmonState-tick_with_snapshot)) when the controller epoch is due.

<div class="ref-members" id="of-std-rt-ClotmonState">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-rt-ClotmonState-armed" data-of="std.rt.ClotmonState"><a class="ref-name" href="#std-rt-ClotmonState-armed">std.rt.ClotmonState.armed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/clotmon.blood#L210" target="_blank" rel="noopener" title="std.rt.ClotmonState.armed on GitHub">std/sys/clotmon.blood ↗</a></div>

```blood sig
pub fn ClotmonState.armed(c: ClotmonState) -> bool
```

<div class="ref-item" id="std-rt-ClotmonState-controller_due" data-of="std.rt.ClotmonState"><a class="ref-name" href="#std-rt-ClotmonState-controller_due">std.rt.ClotmonState.controller_due</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/clotmon.blood#L206" target="_blank" rel="noopener" title="std.rt.ClotmonState.controller_due on GitHub">std/sys/clotmon.blood ↗</a></div>

```blood sig
pub fn ClotmonState.controller_due(c: ClotmonState, now_ns: u64) -> bool
```

True when the next tick should sample host telemetry and step the width controller.

<div class="ref-item" id="std-rt-ClotmonState-controller_step" data-of="std.rt.ClotmonState"><a class="ref-name" href="#std-rt-ClotmonState-controller_step">std.rt.ClotmonState.controller_step</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/clotmon.blood#L316" target="_blank" rel="noopener" title="std.rt.ClotmonState.controller_step on GitHub">std/sys/clotmon.blood ↗</a></div>

```blood sig
pub fn ClotmonState.controller_step(mut c: ClotmonState, now_ns: u64, snap: std.sys.TelemetrySnapshot, obs: ClotmonObs) -> CtlDecision
```

Steps the delegated [`std.rt.WidthController`](std-sys.html#std-rt-WidthController) with a fresh telemetry snapshot. `snap.now_ns`
should be sampled at `now_ns`; the next epoch comes from `decision.next_epoch_ns`. The default
config stays `ObserveOnly`, so only the recommendation changes until Active is selected.

<div class="ref-item" id="std-rt-ClotmonState-default" data-of="std.rt.ClotmonState"><a class="ref-name" href="#std-rt-ClotmonState-default">std.rt.ClotmonState.default</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/clotmon.blood#L159" target="_blank" rel="noopener" title="std.rt.ClotmonState.default on GitHub">std/sys/clotmon.blood ↗</a></div>

```blood sig
pub fn ClotmonState.default() -> ClotmonState
```

The shipped monitor with default config and no seeded jitter.

<div class="ref-item" id="std-rt-ClotmonState-keepalive_ns" data-of="std.rt.ClotmonState"><a class="ref-name" href="#std-rt-ClotmonState-keepalive_ns">std.rt.ClotmonState.keepalive_ns</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/clotmon.blood#L212" target="_blank" rel="noopener" title="std.rt.ClotmonState.keepalive_ns on GitHub">std/sys/clotmon.blood ↗</a></div>

```blood sig
pub fn ClotmonState.keepalive_ns(c: ClotmonState) -> u64
```

<div class="ref-item" id="std-rt-ClotmonState-new" data-of="std.rt.ClotmonState"><a class="ref-name" href="#std-rt-ClotmonState-new">std.rt.ClotmonState.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/clotmon.blood#L163" target="_blank" rel="noopener" title="std.rt.ClotmonState.new on GitHub">std/sys/clotmon.blood ↗</a></div>

```blood sig
pub fn ClotmonState.new(move cfg: ClotmonConfig, seed: u64) -> ClotmonState
```

A monitor with `cfg`; `seed` seeds [`std.rt.WidthController`](std-sys.html#std-rt-WidthController)'s epoch jitter (0 picks its
fixed fallback seed).

<div class="ref-item" id="std-rt-ClotmonState-next_sleep_ns" data-of="std.rt.ClotmonState"><a class="ref-name" href="#std-rt-ClotmonState-next_sleep_ns">std.rt.ClotmonState.next_sleep_ns</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/clotmon.blood#L211" target="_blank" rel="noopener" title="std.rt.ClotmonState.next_sleep_ns on GitHub">std/sys/clotmon.blood ↗</a></div>

```blood sig
pub fn ClotmonState.next_sleep_ns(c: ClotmonState) -> u64
```

<div class="ref-item" id="std-rt-ClotmonState-snapshot" data-of="std.rt.ClotmonState"><a class="ref-name" href="#std-rt-ClotmonState-snapshot">std.rt.ClotmonState.snapshot</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/clotmon.blood#L178" target="_blank" rel="noopener" title="std.rt.ClotmonState.snapshot on GitHub">std/sys/clotmon.blood ↗</a></div>

```blood sig
pub fn ClotmonState.snapshot(c: ClotmonState) -> ClotmonSnapshot
```

A read-only snapshot for telemetry and the stats formatter.

<div class="ref-item" id="std-rt-ClotmonState-tick" data-of="std.rt.ClotmonState"><a class="ref-name" href="#std-rt-ClotmonState-tick">std.rt.ClotmonState.tick</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/clotmon.blood#L217" target="_blank" rel="noopener" title="std.rt.ClotmonState.tick on GitHub">std/sys/clotmon.blood ↗</a></div>

```blood sig
pub fn ClotmonState.tick(mut c: ClotmonState, now_ns: u64, obs: ClotmonObs) -> ClotmonTick
```

Folds one cheap observation at `now_ns` into `c`. No telemetry sampling happens here; when
`t.ctl_due` is true, call [`std.rt.ClotmonState.controller_step`](std-sys.html#std-rt-ClotmonState-controller_step) with a fresh snapshot (or
call [`std.rt.ClotmonState.tick_with_snapshot`](std-sys.html#std-rt-ClotmonState-tick_with_snapshot)).

<div class="ref-item" id="std-rt-ClotmonState-tick_with_snapshot" data-of="std.rt.ClotmonState"><a class="ref-name" href="#std-rt-ClotmonState-tick_with_snapshot">std.rt.ClotmonState.tick_with_snapshot</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/clotmon.blood#L353" target="_blank" rel="noopener" title="std.rt.ClotmonState.tick_with_snapshot on GitHub">std/sys/clotmon.blood ↗</a></div>

```blood sig
pub fn ClotmonState.tick_with_snapshot(mut c: ClotmonState, now_ns: u64, obs: ClotmonObs, snap: std.sys.TelemetrySnapshot) -> ClotmonTick
```

One tick plus the controller step in the same call when its epoch is due. `snap` must be
sampled at `now_ns` on due ticks; other ticks read only its `mem_pressure_high` flag.

</div>

<div class="ref-item" id="std-rt-ClotmonTick"><a class="ref-name" href="#std-rt-ClotmonTick">std.rt.ClotmonTick</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/clotmon.blood#L117" target="_blank" rel="noopener" title="std.rt.ClotmonTick on GitHub">std/sys/clotmon.blood ↗</a></div>

```blood sig
pub struct ClotmonTick { event: ClotmonEvent, starvation_wake: bool, armed: bool, next_sleep_ns: u64, ctl_due: bool, controller_stepped: bool, keepalive_ns: u64, ctl_mode: CtlMode, ctl_applied: u32, ctl_recommended: u32, ctl_phase: CtlPhase, ctl_reason: CtlReason, ctl_resized: bool, next_ctl_ns: u64 }
```

One tick's verdict and current settings.

- `event: ClotmonEvent`: Primary event: `StarvationWake` whenever `starvation_wake` is set, else `None`.
- `starvation_wake: bool`: Whether the starvation hatch fired.
- `next_sleep_ns: u64`: Delay to the next tick, or 0 when disarmed (sleep until new work wakes the monitor).

<div class="ref-item" id="std-rt-CtlConfig"><a class="ref-name" href="#std-rt-CtlConfig">std.rt.CtlConfig</a><a class="ref-of" href="#of-std-rt-CtlConfig">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/width_ctl.blood#L94" target="_blank" rel="noopener" title="std.rt.CtlConfig on GitHub">std/sys/width_ctl.blood ↗</a></div>

```blood sig
pub struct CtlConfig { epoch_base_ns: u64, epoch_jitter_ns: u64, wake_lag_codel_ns: u64, mode: CtlMode, keep_warm_floor: bool, steal_shrink_pm: u32, throttle_excess_pm: u32, psi_shrink_bp: u32, probe_gain_num: u32, cooldown_epochs: u32, max_slots: u32 }
```

Tuning for [`std.rt.WidthController`](std-sys.html#std-rt-WidthController). [`std.rt.CtlConfig.default`](std-sys.html#std-rt-CtlConfig-default) is the shipped tuning.

- `epoch_base_ns: u64`: Epoch length: 230 ms, non-harmonic with the 100 ms CFS period.
- `epoch_jitter_ns: u64`: Deterministic jitter, +- this around `epoch_base_ns` (10%).
- `wake_lag_codel_ns: u64`: Minimum wake sojourn across an epoch that counts as lag (CoDel target).
- `keep_warm_floor: bool`: Restore the target to entitlement when idle and uncontended.
- `steal_shrink_pm: u32`: Steal (per mille) above which the target sheds.
- `throttle_excess_pm: u32`: Per-slot throttle (per mille) above the quota's natural `1 - c_eff / target` that sheds.
- `psi_shrink_bp: u32`: PSI CPU `some avg10` (basis points) above the natural quota throttle that sheds.
- `probe_gain_num: u32`: Fraction (per mille) of the ideal `1/W` CPU gain a probe must show to keep its slot.
- `cooldown_epochs: u32`: Epochs without probing after a shed or a rejected probe.
- `max_slots: u32`: Upper bound on the target.

<div class="ref-members" id="of-std-rt-CtlConfig">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-rt-CtlConfig-default" data-of="std.rt.CtlConfig"><a class="ref-name" href="#std-rt-CtlConfig-default">std.rt.CtlConfig.default</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/width_ctl.blood#L119" target="_blank" rel="noopener" title="std.rt.CtlConfig.default on GitHub">std/sys/width_ctl.blood ↗</a></div>

```blood sig
pub fn CtlConfig.default() -> CtlConfig
```

The shipped tuning: observe-only, 230 ms +- 10% epochs.

</div>

<div class="ref-item" id="std-rt-CtlDecision"><a class="ref-name" href="#std-rt-CtlDecision">std.rt.CtlDecision</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/width_ctl.blood#L138" target="_blank" rel="noopener" title="std.rt.CtlDecision on GitHub">std/sys/width_ctl.blood ↗</a></div>

```blood sig
pub struct CtlDecision { recommended_target: u32, applied_target: u32, p_eff_int: u32, c_eff_pm: u32, next_epoch_ns: u64, phase: CtlPhase, resized: bool, unused_jobserver_leases: u32, reason: CtlReason }
```

One step's verdict.

- `recommended_target: u32`: The width the controller would run.
- `applied_target: u32`: The width the scheduler should run: `recommended_target` when `Active`, else `p_eff_int`.
- `p_eff_int: u32`: Whole-CPU entitlement, `ceil(c_eff)`.
- `c_eff_pm: u32`: Fractional entitlement in milli-CPUs.
- `next_epoch_ns: u64`: Delay before the next step: `epoch_base_ns +- epoch_jitter_ns`.
- `resized: bool`: `applied_target` changed this step.
- `unused_jobserver_leases: u32`: Job-server leases held beyond `applied_target`, to hand back.

<div class="ref-item" id="std-rt-CtlObs"><a class="ref-name" href="#std-rt-CtlObs">std.rt.CtlObs</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/width_ctl.blood#L125" target="_blank" rel="noopener" title="std.rt.CtlObs on GitHub">std/sys/width_ctl.blood ↗</a></div>

```blood sig
pub struct CtlObs { has_any_backlog: bool, mutex_contended: bool, codel_min_wake_lag_ns: u64, tasks_completed: u64 }
```

What the scheduler saw during the epoch.

- `has_any_backlog: bool`: Work is queued on any local deque or the global spill queue.
- `mutex_contended: bool`: Workers parked on a contended mutex during the epoch.
- `codel_min_wake_lag_ns: u64`: The smallest wake-to-run sojourn seen during the epoch (CoDel minimum).
- `tasks_completed: u64`: Cumulative completed tasks; recorded for telemetry only, never used to judge a probe.

<div class="ref-item" id="std-rt-TasksStats"><a class="ref-name" href="#std-rt-TasksStats">std.rt.TasksStats</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/width_ctl.blood#L839" target="_blank" rel="noopener" title="std.rt.TasksStats on GitHub">std/sys/width_ctl.blood ↗</a></div>

```blood sig
pub struct TasksStats { tasks_forked: u64, tasks_completed: u64, tasks_stolen: u64, steal_misses: u64, lifo_hits: u64, global_polls: u64, handoffs_explicit: u64, handoffs_aba_retries: u64, active_workers: u64, target_concurrency: u64, recommended_concurrency: u64, blocked_workers: u64, spawned_threads: u64, trimmed_threads: u64, throttle_events: u64, steal_shrink_events: u64, backpressure_waits: u64, backpressure_wait_ns: u64, queue_depth_peak: u64, coop_yields: u64, wake_lag_p99_ns: u64 }
```

Scheduler counters, published as `blood.tasks.stats.v1` by [`std.rt.tasks_stats_write_json`](std-sys.html#std-rt-tasks_stats_write_json)
and [`std.rt.tasks_stats_emit`](std-sys.html#std-rt-tasks_stats_emit). `handoffs_clotmon` is owned by [`std.rt.ClotmonState`](std-sys.html#std-rt-ClotmonState) and
supplied via [`std.rt.ClotmonSnapshot`](std-sys.html#std-rt-ClotmonSnapshot). Not `Copy` (21 words): callers borrow it.

<div class="ref-item" id="std-rt-TasksStatsConfig"><a class="ref-name" href="#std-rt-TasksStatsConfig">std.rt.TasksStatsConfig</a><a class="ref-of" href="#of-std-rt-TasksStatsConfig">3 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/clotmon.blood#L396" target="_blank" rel="noopener" title="std.rt.TasksStatsConfig on GitHub">std/sys/clotmon.blood ↗</a></div>

```blood sig
pub struct TasksStatsConfig { sink: TasksStatsSink }
```

Parsed `BLOOD_TASKS_STATS` / `BLOOD_TASKS_STATS_FD` configuration.

<div class="ref-members" id="of-std-rt-TasksStatsConfig">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-rt-TasksStatsConfig-enabled" data-of="std.rt.TasksStatsConfig"><a class="ref-name" href="#std-rt-TasksStatsConfig-enabled">std.rt.TasksStatsConfig.enabled</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/clotmon.blood#L403" target="_blank" rel="noopener" title="std.rt.TasksStatsConfig.enabled on GitHub">std/sys/clotmon.blood ↗</a></div>

```blood sig
pub fn TasksStatsConfig.enabled(c: TasksStatsConfig) -> bool
```

Whether stats emission is enabled.

<div class="ref-item" id="std-rt-TasksStatsConfig-off" data-of="std.rt.TasksStatsConfig"><a class="ref-name" href="#std-rt-TasksStatsConfig-off">std.rt.TasksStatsConfig.off</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/clotmon.blood#L400" target="_blank" rel="noopener" title="std.rt.TasksStatsConfig.off on GitHub">std/sys/clotmon.blood ↗</a></div>

```blood sig
pub fn TasksStatsConfig.off() -> TasksStatsConfig
```

<div class="ref-item" id="std-rt-TasksStatsConfig-sink_fd" data-of="std.rt.TasksStatsConfig"><a class="ref-name" href="#std-rt-TasksStatsConfig-sink_fd">std.rt.TasksStatsConfig.sink_fd</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/clotmon.blood#L411" target="_blank" rel="noopener" title="std.rt.TasksStatsConfig.sink_fd on GitHub">std/sys/clotmon.blood ↗</a></div>

```blood sig
pub fn TasksStatsConfig.sink_fd(c: TasksStatsConfig) -> i32
```

The OS file descriptor to write stats to, or -1 when disabled.

</div>

<div class="ref-item" id="std-rt-WidthController"><a class="ref-name" href="#std-rt-WidthController">std.rt.WidthController</a><a class="ref-of" href="#of-std-rt-WidthController">3 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/width_ctl.blood#L160" target="_blank" rel="noopener" title="std.rt.WidthController on GitHub">std/sys/width_ctl.blood ↗</a></div>

```blood sig
pub struct WidthController { cfg: CtlConfig, started: bool, target: u32, p_eff: u32, c_eff_pm: u32, lease_baseline: u32, last_unused_leases: u32, pressure_from: u32, pressure_cap: u32, phase: CtlPhase, cooldown: u32, probe_rejects: u32, strikes: u32, throttle_strikes: u32, throttle_pending: bool, ent_grow_pending: bool, throttle_age_ns: u64, cfs_win_period_us: u64, cfs_dirty_units: u64, cfs_dirty_dt_ns: u64, cfs_clean_units: u64, cfs_clean_dt_ns: u64, prev_now_ns: u64, prev_proc_cpu_ns: u64, prev_throttled_us: u64, prev_nr_periods: u64, prev_cpu_total_ticks: u64, prev_cpu_steal_ticks: u64, prev_tasks_completed: u64, probe_base_used_pm: u64, completed_delta: u64, jobserver_ceiling: u32, rng: u64 }
```

The controller's state. Build with [`std.rt.WidthController.new`](std-sys.html#std-rt-WidthController-new) and advance with
[`std.rt.WidthController.step`](std-sys.html#std-rt-WidthController-step).

- `lease_baseline: u32`: Job-server lease ceiling before self-returned leases (`0` when no lease cap is active).
- `last_unused_leases: u32`: `unused_jobserver_leases` reported by the previous step, to recognize self-returns.
- `pressure_from: u32`: Widest width we have shed from under pressure (`0` once recovered or never shed).
- `pressure_cap: u32`: Highest width proven clean during recovery from `pressure_from` (`0` when `pressure_from == 0`).
- `probe_rejects: u32`: Consecutive rejected probes since the last shed, accepted probe, or idle restore.
- `strikes: u32`: Consecutive steal, PSI and wake-lag strikes; clean epochs clear them at once.
- `throttle_strikes: u32`: Consecutive CFS throttle strikes, kept while the current period is unresolved.
- `throttle_pending: bool`: Earlier CFS throttle evidence waits for a full clean period before clearing.
- `ent_grow_pending: bool`: An upward entitlement jump from `target == old_p_eff` was deferred by transient pressure (e.g. residual CFS throttle during a quota rise) and completes once pressure clears cleanly.
- `throttle_age_ns: u64`: Quiet wall time (`d_periods == 0`, `d_thr_us == 0`) while counted throttle stays pending.
- `cfs_win_period_us: u64`: CFS period (µs) of the active uncounted fallback windows (`0` when unset or counted).
- `cfs_dirty_units: u64`: Lower-bound normalized throttle units and span accumulated for an uncounted excess window.
- `cfs_clean_units: u64`: Upper-bound normalized throttle units and span accumulated for an uncounted clean window.
- `probe_base_used_pm: u64`: CPU use (milli-CPUs) in the epoch before the running probe.
- `completed_delta: u64`: Tasks completed during the last epoch (telemetry only).

<div class="ref-members" id="of-std-rt-WidthController">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-rt-WidthController-completed_delta" data-of="std.rt.WidthController"><a class="ref-name" href="#std-rt-WidthController-completed_delta">std.rt.WidthController.completed_delta</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/width_ctl.blood#L218" target="_blank" rel="noopener" title="std.rt.WidthController.completed_delta on GitHub">std/sys/width_ctl.blood ↗</a></div>

```blood sig
pub fn WidthController.completed_delta(c: WidthController) -> u64
```

Tasks completed during the last stepped epoch (telemetry only).

<div class="ref-item" id="std-rt-WidthController-new" data-of="std.rt.WidthController"><a class="ref-name" href="#std-rt-WidthController-new">std.rt.WidthController.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/width_ctl.blood#L213" target="_blank" rel="noopener" title="std.rt.WidthController.new on GitHub">std/sys/width_ctl.blood ↗</a></div>

```blood sig
pub fn WidthController.new(cfg: CtlConfig, seed: u64) -> WidthController
```

A controller with `cfg`, its epoch jitter seeded by `seed` (`0` picks a fixed seed).

<div class="ref-item" id="std-rt-WidthController-step" data-of="std.rt.WidthController"><a class="ref-name" href="#std-rt-WidthController-step">std.rt.WidthController.step</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/width_ctl.blood#L424" target="_blank" rel="noopener" title="std.rt.WidthController.step on GitHub">std/sys/width_ctl.blood ↗</a></div>

```blood sig
pub fn WidthController.step(mut c: WidthController, snap: std.sys.TelemetrySnapshot, obs: CtlObs) -> CtlDecision
```

Folds one epoch into `c` and answers the width to run next.

</div>

<div class="ref-item" id="std-rt-WinProcessInformation"><a class="ref-name" href="#std-rt-WinProcessInformation">std.rt.WinProcessInformation</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/kernel.blood#L121" target="_blank" rel="noopener" title="std.rt.WinProcessInformation on GitHub">std/sys/pal/win/kernel.blood ↗</a></div>

```blood sig
pub struct WinProcessInformation { h_process: u64, h_thread: u64, process_id: u32, thread_id: u32 }
```

Win64 `PROCESS_INFORMATION` (24 bytes): all scalar/`u64` fields (`Ptr<T>` is forbidden in
`mut @repr(C)` out-structs).

<div class="ref-item" id="std-rt-WinPtr"><a class="ref-name" href="#std-rt-WinPtr">std.rt.WinPtr</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/kernel.blood#L35" target="_blank" rel="noopener" title="std.rt.WinPtr on GitHub">std/sys/pal/win/kernel.blood ↗</a></div>

```blood sig
pub struct WinPtr
```

Canonical non-null Win32 pointer/handle crossing `extern service` boundaries as LLVM `ptr`.
Shared by `WinKernelSys`, `WinRtSys` (`WaitOnAddress`), `WinSigSys` (`WakeByAddressAll`), and
`WinNetSys` (`send`/`recv`/`WSAPoll`/`getaddrinfo`/`freeaddrinfo`). Wrap in
`std.Option<WinPtr>` for nullable Win32 pointer/handle arguments and returns (`0` -> `None` /
`NULL`; `INVALID_HANDLE_VALUE` `-1` is non-zero and preserved in `Some`).

<div class="ref-item" id="std-rt-WinU32Out"><a class="ref-name" href="#std-rt-WinU32Out">std.rt.WinU32Out</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/kernel.blood#L95" target="_blank" rel="noopener" title="std.rt.WinU32Out on GitHub">std/sys/pal/win/kernel.blood ↗</a></div>

```blood sig
pub struct WinU32Out { value: u32 }
```

32-bit unsigned out-parameter cell (`LPDWORD`) for nullable Win32 count outputs.
Passing `mut out: std.Option<WinU32Out>` crosses as LLVM `ptr`, accepting `Some` for sync I/O
and `None` (`NULL`) for async overlapped I/O under one canonical LLVM declaration.

<div class="ref-item" id="std-SharedReadMap"><a class="ref-name" href="#std-SharedReadMap">std.SharedReadMap</a><a class="ref-of" href="#of-std-SharedReadMap">9 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/shared_map.blood#L20" target="_blank" rel="noopener" title="std.SharedReadMap on GitHub">std/sys/shared_map.blood ↗</a></div>

```blood sig
pub linear struct std.SharedReadMap
```

Linear aliasing-safe read-only mapping returned by `std.sys.Fs.mmap_shm_ro_fd`: a shared
host mapping on `SystemFs`, or an owned in-memory snapshot on virtual `Fs` layers.

<div class="ref-members" id="of-std-SharedReadMap">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-SharedReadMap-close" data-of="std.SharedReadMap"><a class="ref-name" href="#std-SharedReadMap-close">std.SharedReadMap.close</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/shared_map.blood#L181" target="_blank" rel="noopener" title="std.SharedReadMap.close on GitHub">std/sys/shared_map.blood ↗</a></div>

```blood sig
pub fn std.SharedReadMap.close(move m: std.SharedReadMap) fails { std.os.Errno }
```

Hands the mapping (or in-memory snapshot) back and gives the handle up: the last op, taking the
handle by move so nothing can unmap it twice. An empty map needs no unmap.

<div class="ref-item" id="std-SharedReadMap-copy_out" data-of="std.SharedReadMap"><a class="ref-name" href="#std-SharedReadMap-copy_out">std.SharedReadMap.copy_out</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/shared_map.blood#L167" target="_blank" rel="noopener" title="std.SharedReadMap.copy_out on GitHub">std/sys/shared_map.blood ↗</a></div>

```blood sig
pub fn std.SharedReadMap.copy_out(m: std.SharedReadMap, offset: u64, mut dst: [u8]) -> u64
```

Copies `dst.len` bytes at `offset` into caller-owned mutable `dst`, answering `dst.len`.
Returns `0` and leaves `dst` untouched when the range falls outside the map (a zero-length
`dst` always answers `0`). Mapped memory copies the unaligned head and tail bytewise and
aligned interior spans as acquire atomic `u64` (then `u32`) loads, storing little-endian bytes
matching the mapped memory; a multi-word copy can observe a torn mixture under concurrent
modification.

<div class="ref-item" id="std-SharedReadMap-empty" data-of="std.SharedReadMap"><a class="ref-name" href="#std-SharedReadMap-empty">std.SharedReadMap.empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/shared_map.blood#L33" target="_blank" rel="noopener" title="std.SharedReadMap.empty on GitHub">std/sys/shared_map.blood ↗</a></div>

```blood sig
pub fn std.SharedReadMap.empty() -> std.SharedReadMap
```

<div class="ref-item" id="std-SharedReadMap-from_bytes" data-of="std.SharedReadMap"><a class="ref-name" href="#std-SharedReadMap-from_bytes">std.SharedReadMap.from_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/shared_map.blood#L39" target="_blank" rel="noopener" title="std.SharedReadMap.from_bytes on GitHub">std/sys/shared_map.blood ↗</a></div>

```blood sig
pub fn std.SharedReadMap.from_bytes(move mem: std.bytes.Bytes) -> std.SharedReadMap
```

Wraps an owned `Bytes` snapshot as an in-memory `SharedReadMap` (used by virtual `Fs` layers).

<div class="ref-item" id="std-SharedReadMap-from_vec" data-of="std.SharedReadMap"><a class="ref-name" href="#std-SharedReadMap-from_vec">std.SharedReadMap.from_vec</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/shared_map.blood#L46" target="_blank" rel="noopener" title="std.SharedReadMap.from_vec on GitHub">std/sys/shared_map.blood ↗</a></div>

```blood sig
pub fn std.SharedReadMap.from_vec(bytes: Vec<u8>) -> std.SharedReadMap
```

Copies `bytes` into an owned point-in-time in-memory `SharedReadMap` snapshot (used by
virtual `Fs` layers; later writes to the virtual file do not change it).

<div class="ref-item" id="std-SharedReadMap-is_live" data-of="std.SharedReadMap"><a class="ref-name" href="#std-SharedReadMap-is_live">std.SharedReadMap.is_live</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/shared_map.blood#L55" target="_blank" rel="noopener" title="std.SharedReadMap.is_live on GitHub">std/sys/shared_map.blood ↗</a></div>

```blood sig
pub fn std.SharedReadMap.is_live(m: std.SharedReadMap) -> bool
```

Whether reads observe the shared file live (a `SystemFs` `MAP_SHARED` mapping) rather than a
point-in-time snapshot taken by a virtual `Fs` layer.

<div class="ref-item" id="std-SharedReadMap-len" data-of="std.SharedReadMap"><a class="ref-name" href="#std-SharedReadMap-len">std.SharedReadMap.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/shared_map.blood#L59" target="_blank" rel="noopener" title="std.SharedReadMap.len on GitHub">std/sys/shared_map.blood ↗</a></div>

```blood sig
pub fn std.SharedReadMap.len(m: std.SharedReadMap) -> u64
```

The mapped byte length: what every read is bounds-checked against.

<div class="ref-item" id="std-SharedReadMap-load_u32_le" data-of="std.SharedReadMap"><a class="ref-name" href="#std-SharedReadMap-load_u32_le">std.SharedReadMap.load_u32_le</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/shared_map.blood#L133" target="_blank" rel="noopener" title="std.SharedReadMap.load_u32_le on GitHub">std/sys/shared_map.blood ↗</a></div>

```blood sig
pub fn std.SharedReadMap.load_u32_le(m: std.SharedReadMap, offset: u64) -> u32
```

Reads the little-endian `u32` at byte `offset`, returning `0` when the four bytes fall
outside the map. An aligned effective address uses one acquire atomic word load; an unaligned
read assembles four acquire atomic byte loads and may tear under concurrent modification, so no
read assumes immutability or alignment.

<div class="ref-item" id="std-SharedReadMap-load_u64_le" data-of="std.SharedReadMap"><a class="ref-name" href="#std-SharedReadMap-load_u64_le">std.SharedReadMap.load_u64_le</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/shared_map.blood#L149" target="_blank" rel="noopener" title="std.SharedReadMap.load_u64_le on GitHub">std/sys/shared_map.blood ↗</a></div>

```blood sig
pub fn std.SharedReadMap.load_u64_le(m: std.SharedReadMap, offset: u64) -> u64
```

Reads the little-endian `u64` at byte `offset`, returning `0` when the eight bytes fall
outside the map. An aligned effective address uses one acquire atomic word load; an unaligned
read assembles eight acquire atomic byte loads and may tear under concurrent modification, so no
read assumes immutability or alignment.

</div>

<div class="ref-item" id="std-SharedReadWriteMap"><a class="ref-name" href="#std-SharedReadWriteMap">std.SharedReadWriteMap</a><a class="ref-of" href="#of-std-SharedReadWriteMap">7 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/shared_rw_map.blood#L27" target="_blank" rel="noopener" title="std.SharedReadWriteMap on GitHub">std/sys/shared_rw_map.blood ↗</a></div>

```blood sig
pub linear struct std.SharedReadWriteMap
```

Linear owner of a `PROT_READ | PROT_WRITE`, `MAP_SHARED` file mapping.

<div class="ref-members" id="of-std-SharedReadWriteMap">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-SharedReadWriteMap-close" data-of="std.SharedReadWriteMap"><a class="ref-name" href="#std-SharedReadWriteMap-close">std.SharedReadWriteMap.close</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/shared_rw_map.blood#L95" target="_blank" rel="noopener" title="std.SharedReadWriteMap.close on GitHub">std/sys/shared_rw_map.blood ↗</a></div>

```blood sig
pub fn std.SharedReadWriteMap.close(move m: std.SharedReadWriteMap) fails { std.os.Errno }
```

Unmaps the pages and gives the map up: the last op, by move, so nothing unmaps twice. Waits
for live [`std.SharedRwPin`](std-sys.html#std-SharedRwPin)s first; every [`std.SharedRwHandle`](std-sys.html#std-SharedRwHandle) stops pinning. An empty map
needs no unmap. Closing on a thread that still holds a pin of this map deadlocks.

<div class="ref-item" id="std-SharedReadWriteMap-copy_out" data-of="std.SharedReadWriteMap"><a class="ref-name" href="#std-SharedReadWriteMap-copy_out">std.SharedReadWriteMap.copy_out</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/shared_rw_map.blood#L80" target="_blank" rel="noopener" title="std.SharedReadWriteMap.copy_out on GitHub">std/sys/shared_rw_map.blood ↗</a></div>

```blood sig
pub fn std.SharedReadWriteMap.copy_out(m: std.SharedReadWriteMap, offset: u64, mut dst: [u8]) -> u64
```

Copies `dst.len()` bytes at `offset` into `dst`, read by the owner without a pin, answering
`dst.len()`, or `0` with `dst` untouched when the range is outside the map (an empty `dst`
always answers `0`). A multi-word copy may observe a torn mixture under concurrent
modification; see [`std.SharedRwPin.copy_out`](std-sys.html#std-SharedRwPin-copy_out).

<div class="ref-item" id="std-SharedReadWriteMap-empty" data-of="std.SharedReadWriteMap"><a class="ref-name" href="#std-SharedReadWriteMap-empty">std.SharedReadWriteMap.empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/shared_rw_map.blood#L58" target="_blank" rel="noopener" title="std.SharedReadWriteMap.empty on GitHub">std/sys/shared_rw_map.blood ↗</a></div>

```blood sig
pub fn std.SharedReadWriteMap.empty() -> std.SharedReadWriteMap
```

A map with no pages: not live, every access out of range.

<div class="ref-item" id="std-SharedReadWriteMap-handle" data-of="std.SharedReadWriteMap"><a class="ref-name" href="#std-SharedReadWriteMap-handle">std.SharedReadWriteMap.handle</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/shared_rw_map.blood#L84" target="_blank" rel="noopener" title="std.SharedReadWriteMap.handle on GitHub">std/sys/shared_rw_map.blood ↗</a></div>

```blood sig
pub fn std.SharedReadWriteMap.handle(m: std.SharedReadWriteMap) -> std.SharedRwHandle
```

A weak `Copy` reference to this map; an empty map answers a handle that never pins.

<div class="ref-item" id="std-SharedReadWriteMap-is_live" data-of="std.SharedReadWriteMap"><a class="ref-name" href="#std-SharedReadWriteMap-is_live">std.SharedReadWriteMap.is_live</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/shared_rw_map.blood#L64" target="_blank" rel="noopener" title="std.SharedReadWriteMap.is_live on GitHub">std/sys/shared_rw_map.blood ↗</a></div>

```blood sig
pub fn std.SharedReadWriteMap.is_live(m: std.SharedReadWriteMap) -> bool
```

Whether the map holds live shared pages (an empty map does not).

<div class="ref-item" id="std-SharedReadWriteMap-len" data-of="std.SharedReadWriteMap"><a class="ref-name" href="#std-SharedReadWriteMap-len">std.SharedReadWriteMap.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/shared_rw_map.blood#L68" target="_blank" rel="noopener" title="std.SharedReadWriteMap.len on GitHub">std/sys/shared_rw_map.blood ↗</a></div>

```blood sig
pub fn std.SharedReadWriteMap.len(m: std.SharedReadWriteMap) -> u64
```

The mapped byte length: what every access is bounds-checked against.

<div class="ref-item" id="std-SharedReadWriteMap-load_u32_le" data-of="std.SharedReadWriteMap"><a class="ref-name" href="#std-SharedReadWriteMap-load_u32_le">std.SharedReadWriteMap.load_u32_le</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/shared_rw_map.blood#L73" target="_blank" rel="noopener" title="std.SharedReadWriteMap.load_u32_le on GitHub">std/sys/shared_rw_map.blood ↗</a></div>

```blood sig
pub fn std.SharedReadWriteMap.load_u32_le(m: std.SharedReadWriteMap, offset: u64) -> u32
```

The little-endian `u32` at `offset`, or `0` outside the map, read by the owner without a
pin; see [`std.SharedRwPin.load_u32_le`](std-sys.html#std-SharedRwPin-load_u32_le).

</div>

<div class="ref-item" id="std-SharedRwHandle"><a class="ref-name" href="#std-SharedRwHandle">std.SharedRwHandle</a><a class="ref-of" href="#of-std-SharedRwHandle">3 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/shared_rw_map.blood#L36" target="_blank" rel="noopener" title="std.SharedRwHandle on GitHub">std/sys/shared_rw_map.blood ↗</a></div>

```blood sig
pub struct std.SharedRwHandle
```

`Copy` weak reference to a [`std.SharedReadWriteMap`](std-sys.html#std-SharedReadWriteMap); see [`std.SharedRwHandle.try_pin`](std-sys.html#std-SharedRwHandle-try_pin).

<div class="ref-members" id="of-std-SharedRwHandle">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-SharedRwHandle-empty" data-of="std.SharedRwHandle"><a class="ref-name" href="#std-SharedRwHandle-empty">std.SharedRwHandle.empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/shared_rw_map.blood#L105" target="_blank" rel="noopener" title="std.SharedRwHandle.empty on GitHub">std/sys/shared_rw_map.blood ↗</a></div>

```blood sig
pub fn std.SharedRwHandle.empty() -> std.SharedRwHandle
```

A handle that never pins.

<div class="ref-item" id="std-SharedRwHandle-is_open" data-of="std.SharedRwHandle"><a class="ref-name" href="#std-SharedRwHandle-is_open">std.SharedRwHandle.is_open</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/shared_rw_map.blood#L120" target="_blank" rel="noopener" title="std.SharedRwHandle.is_open on GitHub">std/sys/shared_rw_map.blood ↗</a></div>

```blood sig
pub fn std.SharedRwHandle.is_open(h: std.SharedRwHandle) -> bool
```

Whether the map this handle names is still open: a wait-free acquire load of the slot's
generation and closing flag, so it stays `true` even when all 32,767 pins are held.

<div class="ref-item" id="std-SharedRwHandle-try_pin" data-of="std.SharedRwHandle"><a class="ref-name" href="#std-SharedRwHandle-try_pin">std.SharedRwHandle.try_pin</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/shared_rw_map.blood#L112" target="_blank" rel="noopener" title="std.SharedRwHandle.try_pin on GitHub">std/sys/shared_rw_map.blood ↗</a></div>

```blood sig
pub fn std.SharedRwHandle.try_pin(h: std.SharedRwHandle) -> Option<std.SharedRwPin>
```

Pins the map this handle names while it is still open (`Some`), or `None` once it was
closed, the handle is empty, or the pin count is saturated (at once, without waiting). The
pin retries its compare-exchange while other pins of the same map change the count, so it is
lock-free, not wait-free. Release the pin promptly: [`std.SharedReadWriteMap.close`](std-sys.html#std-SharedReadWriteMap-close) waits
for it, and on the same thread a close under a live pin deadlocks.

</div>

<div class="ref-item" id="std-SharedRwPin"><a class="ref-name" href="#std-SharedRwPin">std.SharedRwPin</a><a class="ref-of" href="#of-std-SharedRwPin">12 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/shared_rw_map.blood#L43" target="_blank" rel="noopener" title="std.SharedRwPin on GitHub">std/sys/shared_rw_map.blood ↗</a></div>

```blood sig
pub linear struct std.SharedRwPin
```

A pinned [`std.SharedRwHandle`](std-sys.html#std-SharedRwHandle): the mapping cannot be unmapped until
[`std.SharedRwPin.release`](std-sys.html#std-SharedRwPin-release).

<div class="ref-members" id="of-std-SharedRwPin">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-SharedRwPin-copy_out" data-of="std.SharedRwPin"><a class="ref-name" href="#std-SharedRwPin-copy_out">std.SharedRwPin.copy_out</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/shared_rw_map.blood#L204" target="_blank" rel="noopener" title="std.SharedRwPin.copy_out on GitHub">std/sys/shared_rw_map.blood ↗</a></div>

```blood sig
pub fn std.SharedRwPin.copy_out(p: std.SharedRwPin, offset: u64, mut dst: [u8]) -> u64
```

Copies `dst.len` bytes at `offset` into `dst`, answering `dst.len`, or `0` with `dst`
untouched when the range is outside the map. A multi-word copy may observe a torn mixture.

<div class="ref-item" id="std-SharedRwPin-fence_release" data-of="std.SharedRwPin"><a class="ref-name" href="#std-SharedRwPin-fence_release">std.SharedRwPin.fence_release</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/shared_rw_map.blood#L208" target="_blank" rel="noopener" title="std.SharedRwPin.fence_release on GitHub">std/sys/shared_rw_map.blood ↗</a></div>

```blood sig
pub fn std.SharedRwPin.fence_release(_p: std.SharedRwPin)
```

Orders every earlier store before every later one, as other mappings observe them.

<div class="ref-item" id="std-SharedRwPin-fence_seq_cst" data-of="std.SharedRwPin"><a class="ref-name" href="#std-SharedRwPin-fence_seq_cst">std.SharedRwPin.fence_seq_cst</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/shared_rw_map.blood#L212" target="_blank" rel="noopener" title="std.SharedRwPin.fence_seq_cst on GitHub">std/sys/shared_rw_map.blood ↗</a></div>

```blood sig
pub fn std.SharedRwPin.fence_seq_cst(_p: std.SharedRwPin)
```

A full barrier (SQLite's `walShmBarrier`).

<div class="ref-item" id="std-SharedRwPin-len" data-of="std.SharedRwPin"><a class="ref-name" href="#std-SharedRwPin-len">std.SharedRwPin.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/shared_rw_map.blood#L126" target="_blank" rel="noopener" title="std.SharedRwPin.len on GitHub">std/sys/shared_rw_map.blood ↗</a></div>

```blood sig
pub fn std.SharedRwPin.len(p: std.SharedRwPin) -> u64
```

The pinned byte length: what every access is bounds-checked against.

<div class="ref-item" id="std-SharedRwPin-load_u16_le" data-of="std.SharedRwPin"><a class="ref-name" href="#std-SharedRwPin-load_u16_le">std.SharedRwPin.load_u16_le</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/shared_rw_map.blood#L132" target="_blank" rel="noopener" title="std.SharedRwPin.load_u16_le on GitHub">std/sys/shared_rw_map.blood ↗</a></div>

```blood sig
pub fn std.SharedRwPin.load_u16_le(p: std.SharedRwPin, offset: u64) -> u16
```

The little-endian `u16` at `offset`, or `0` outside the map; an unaligned address assembles
acquire byte loads and may tear under concurrent stores.

<div class="ref-item" id="std-SharedRwPin-load_u32_le" data-of="std.SharedRwPin"><a class="ref-name" href="#std-SharedRwPin-load_u32_le">std.SharedRwPin.load_u32_le</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/shared_rw_map.blood#L143" target="_blank" rel="noopener" title="std.SharedRwPin.load_u32_le on GitHub">std/sys/shared_rw_map.blood ↗</a></div>

```blood sig
pub fn std.SharedRwPin.load_u32_le(p: std.SharedRwPin, offset: u64) -> u32
```

The little-endian `u32` at `offset`, or `0` outside the map (see `load_u16_le`).

<div class="ref-item" id="std-SharedRwPin-load_u64_le" data-of="std.SharedRwPin"><a class="ref-name" href="#std-SharedRwPin-load_u64_le">std.SharedRwPin.load_u64_le</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/shared_rw_map.blood#L147" target="_blank" rel="noopener" title="std.SharedRwPin.load_u64_le on GitHub">std/sys/shared_rw_map.blood ↗</a></div>

```blood sig
pub fn std.SharedRwPin.load_u64_le(p: std.SharedRwPin, offset: u64) -> u64
```

The little-endian `u64` at `offset`, or `0` outside the map (see `load_u16_le`).

<div class="ref-item" id="std-SharedRwPin-release" data-of="std.SharedRwPin"><a class="ref-name" href="#std-SharedRwPin-release">std.SharedRwPin.release</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/shared_rw_map.blood#L215" target="_blank" rel="noopener" title="std.SharedRwPin.release on GitHub">std/sys/shared_rw_map.blood ↗</a></div>

```blood sig
pub fn std.SharedRwPin.release(move p: std.SharedRwPin)
```

Hands the pin back, letting a waiting [`std.SharedReadWriteMap.close`](std-sys.html#std-SharedReadWriteMap-close) proceed.

<div class="ref-item" id="std-SharedRwPin-store_u16_le" data-of="std.SharedRwPin"><a class="ref-name" href="#std-SharedRwPin-store_u16_le">std.SharedRwPin.store_u16_le</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/shared_rw_map.blood#L155" target="_blank" rel="noopener" title="std.SharedRwPin.store_u16_le on GitHub">std/sys/shared_rw_map.blood ↗</a></div>

```blood sig
pub fn std.SharedRwPin.store_u16_le(p: std.SharedRwPin, offset: u64, value: u16) -> bool
```

Stores little-endian `value` at `offset` with one release atomic store, answering `false`
(and storing nothing) when the range is outside the map or the address is not 2-aligned.

<div class="ref-item" id="std-SharedRwPin-store_u32_le" data-of="std.SharedRwPin"><a class="ref-name" href="#std-SharedRwPin-store_u32_le">std.SharedRwPin.store_u32_le</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/shared_rw_map.blood#L164" target="_blank" rel="noopener" title="std.SharedRwPin.store_u32_le on GitHub">std/sys/shared_rw_map.blood ↗</a></div>

```blood sig
pub fn std.SharedRwPin.store_u32_le(p: std.SharedRwPin, offset: u64, value: u32) -> bool
```

`store_u16_le` for a 4-aligned `u32`.

<div class="ref-item" id="std-SharedRwPin-store_u64_le" data-of="std.SharedRwPin"><a class="ref-name" href="#std-SharedRwPin-store_u64_le">std.SharedRwPin.store_u64_le</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/shared_rw_map.blood#L173" target="_blank" rel="noopener" title="std.SharedRwPin.store_u64_le on GitHub">std/sys/shared_rw_map.blood ↗</a></div>

```blood sig
pub fn std.SharedRwPin.store_u64_le(p: std.SharedRwPin, offset: u64, value: u64) -> bool
```

`store_u16_le` for an 8-aligned `u64`.

<div class="ref-item" id="std-SharedRwPin-zero" data-of="std.SharedRwPin"><a class="ref-name" href="#std-SharedRwPin-zero">std.SharedRwPin.zero</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/shared_rw_map.blood#L183" target="_blank" rel="noopener" title="std.SharedRwPin.zero on GitHub">std/sys/shared_rw_map.blood ↗</a></div>

```blood sig
pub fn std.SharedRwPin.zero(p: std.SharedRwPin, offset: u64, n: u64) -> bool
```

Zeroes `n` bytes at `offset` with relaxed byte stores for the unaligned head and tail and
relaxed `u64` stores between (fence before publishing), answering `false` and storing nothing
when the range is outside the map.

</div>

<div class="ref-item" id="std-sys-AddrInfoLayout"><a class="ref-name" href="#std-sys-AddrInfoLayout">std.sys.AddrInfoLayout</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/dns.blood#L138" target="_blank" rel="noopener" title="std.sys.AddrInfoLayout on GitHub">std/sys/dns.blood ↗</a></div>

```blood sig
pub struct std.sys.AddrInfoLayout { size: u64, flags_off: u64, family_off: u64, socktype_off: u64, protocol_off: u64, addrlen_off: u64, addr_off: u64, canonname_off: u64, next_off: u64 }
```

Byte offsets of `struct addrinfo` / `ADDRINFOA` fields for a target OS.

<div class="ref-item" id="std-sys-AtomicFile"><a class="ref-name" href="#std-sys-AtomicFile">std.sys.AtomicFile</a><a class="ref-of" href="#of-std-sys-AtomicFile">11 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs.blood#L1131" target="_blank" rel="noopener" title="std.sys.AtomicFile on GitHub">std/sys/fs.blood ↗</a></div>

```blood sig
pub linear struct std.sys.AtomicFile
```

Linear handle to an exclusive sibling staging file (`.<leaf>.blood-tmp-<pid>-<n>`) created
through [`std.sys.Fs`](std-sys.html#std-sys-Fs). Write chunks with `write_all` (or inspect/chmod via `borrow_fd`),
then publish atomically with `commit`, `commit_durable`, or `commit_durable_staged`, or
discard with `abort`. Any failure before `rename` succeeds closes the descriptor and removes
the temp file, leaving any existing target intact. A failed parent-directory flush after
`rename` leaves the new file in place.

Path-based calls go through the `OsPath` operations of [`std.sys.Fs`](std-sys.html#std-sys-Fs) even when opened with
[`std.sys.AtomicFile.create`](std-sys.html#std-sys-AtomicFile-create): [`std.sys.Fs.open_mode_os`](std-sys.html#std-sys-Fs-open_mode_os), [`std.sys.Fs.rename_os`](std-sys.html#std-sys-Fs-rename_os),
[`std.sys.Fs.remove_os`](std-sys.html#std-sys-Fs-remove_os) (on cleanup), [`std.sys.Fs.stat_os`](std-sys.html#std-sys-Fs-stat_os) (when `path` ends with a
separator), and [`std.sys.Fs.sync_dir_os`](std-sys.html#std-sys-Fs-sync_dir_os) (on durable commits), not `open`, `rename`,
`remove`, or `stat`. A wrapping `Fs` layer must override those `*_os` operations to intercept
them.

<div class="ref-members" id="of-std-sys-AtomicFile">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-sys-AtomicFile-abort" data-of="std.sys.AtomicFile"><a class="ref-name" href="#std-sys-AtomicFile-abort">std.sys.AtomicFile.abort</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs.blood#L1235" target="_blank" rel="noopener" title="std.sys.AtomicFile.abort on GitHub">std/sys/fs.blood ↗</a></div>

```blood sig
pub fn std.sys.AtomicFile.abort(move f: std.sys.AtomicFile) needs { std.sys.Fs }
```

Closes `f`'s descriptor and removes its sibling temp file, ignoring secondary errors.

<div class="ref-item" id="std-sys-AtomicFile-borrow_fd" data-of="std.sys.AtomicFile"><a class="ref-name" href="#std-sys-AtomicFile-borrow_fd">std.sys.AtomicFile.borrow_fd</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs.blood#L1214" target="_blank" rel="noopener" title="std.sys.AtomicFile.borrow_fd on GitHub">std/sys/fs.blood ↗</a></div>

```blood sig
pub fn std.sys.AtomicFile.borrow_fd(f: std.sys.AtomicFile) -> std.os.BorrowedFd
```

Borrows the staging descriptor without consuming `f` (e.g. for `std.os.fchmod`).

<div class="ref-item" id="std-sys-AtomicFile-commit" data-of="std.sys.AtomicFile"><a class="ref-name" href="#std-sys-AtomicFile-commit">std.sys.AtomicFile.commit</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs.blood#L1350" target="_blank" rel="noopener" title="std.sys.AtomicFile.commit on GitHub">std/sys/fs.blood ↗</a></div>

```blood sig
pub fn std.sys.AtomicFile.commit(move f: std.sys.AtomicFile) needs { std.sys.Fs } fails { std.sys.IoError }
```

Closes and atomically renames `f` over its target without calling `fsync`.

<div class="ref-item" id="std-sys-AtomicFile-commit_durable" data-of="std.sys.AtomicFile"><a class="ref-name" href="#std-sys-AtomicFile-commit_durable">std.sys.AtomicFile.commit_durable</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs.blood#L1372" target="_blank" rel="noopener" title="std.sys.AtomicFile.commit_durable on GitHub">std/sys/fs.blood ↗</a></div>

```blood sig
pub fn std.sys.AtomicFile.commit_durable(move f: std.sys.AtomicFile, mode: std.os.SyncMode) needs { std.sys.Fs } fails { std.sys.IoError }
```

Flushes `f` with `mode`, closes it, atomically renames it over its target, and flushes the
parent directory.

Collapses pre-rename (`sync`, `close`, `rename`) and post-rename (`sync_dir`) failures into
their underlying [`std.sys.IoError`](std-sys.html#std-sys-IoError). Call [`std.sys.AtomicFile.commit_durable_staged`](std-sys.html#std-sys-AtomicFile-commit_durable_staged) when
you need to distinguish whether `rename` already replaced the target.

<div class="ref-item" id="std-sys-AtomicFile-commit_durable_staged" data-of="std.sys.AtomicFile"><a class="ref-name" href="#std-sys-AtomicFile-commit_durable_staged">std.sys.AtomicFile.commit_durable_staged</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs.blood#L1361" target="_blank" rel="noopener" title="std.sys.AtomicFile.commit_durable_staged on GitHub">std/sys/fs.blood ↗</a></div>

```blood sig
pub fn std.sys.AtomicFile.commit_durable_staged(move f: std.sys.AtomicFile, mode: std.os.SyncMode) needs { std.sys.Fs } fails { std.sys.AtomicCommitError }
```

Flushes `f` with `mode`, closes it before rename (required on Windows), atomically renames it
over its target, and flushes the parent directory, reporting the failing stage in
[`std.sys.AtomicCommitError`](std-sys.html#std-sys-AtomicCommitError).

Prefer this over [`std.sys.AtomicFile.commit_durable`](std-sys.html#std-sys-AtomicFile-commit_durable) when callers must know whether `rename`
already replaced the target (`SyncDir` means the target is updated and left in place; `Sync`,
`Close`, and `Rename` mean the staging temp was removed and the target was left untouched).

<div class="ref-item" id="std-sys-AtomicFile-commit_with" data-of="std.sys.AtomicFile"><a class="ref-name" href="#std-sys-AtomicFile-commit_with">std.sys.AtomicFile.commit_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs.blood#L1338" target="_blank" rel="noopener" title="std.sys.AtomicFile.commit_with on GitHub">std/sys/fs.blood ↗</a></div>

```blood sig
pub fn std.sys.AtomicFile.commit_with(move f: std.sys.AtomicFile, sync: std.Option<std.os.SyncMode>) needs { std.sys.Fs } fails { std.sys.IoError }
```

Optionally flushes `f`'s descriptor, closes it before rename (required on Windows), renames
the temp file over the target, and (when `sync` is `Some`) flushes the parent directory.

Collapses every failure stage (including a post-rename parent-directory flush failure) into
its underlying [`std.sys.IoError`](std-sys.html#std-sys-IoError); call [`std.sys.AtomicFile.commit_durable_staged`](std-sys.html#std-sys-AtomicFile-commit_durable_staged) when you
need to distinguish pre-rename failures from a post-rename `sync_dir` failure.

<div class="ref-item" id="std-sys-AtomicFile-create" data-of="std.sys.AtomicFile"><a class="ref-name" href="#std-sys-AtomicFile-create">std.sys.AtomicFile.create</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs.blood#L1208" target="_blank" rel="noopener" title="std.sys.AtomicFile.create on GitHub">std/sys/fs.blood ↗</a></div>

```blood sig
pub fn std.sys.AtomicFile.create(path: str, mode: u32) -> std.sys.AtomicFile needs { std.sys.Fs } fails { std.sys.IoError }
```

UTF-8 `str` form of [`std.sys.AtomicFile.create_os`](std-sys.html#std-sys-AtomicFile-create_os).

<div class="ref-item" id="std-sys-AtomicFile-create_os" data-of="std.sys.AtomicFile"><a class="ref-name" href="#std-sys-AtomicFile-create_os">std.sys.AtomicFile.create_os</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs.blood#L1154" target="_blank" rel="noopener" title="std.sys.AtomicFile.create_os on GitHub">std/sys/fs.blood ↗</a></div>

```blood sig
pub fn std.sys.AtomicFile.create_os(path: std.path.OsPath, mode: u32) -> std.sys.AtomicFile needs { std.sys.Fs } fails { std.sys.IoError }
```

Creates an exclusive sibling staging file beside lossless `OsPath` `path` with `mode`
(`OpenHow.CreateNew`, up to 64 seeded attempts via [`std.sys.Fs.temp_seed`](std-sys.html#std-sys-Fs-temp_seed)). With
[`std.sys.SystemFs`](std-sys.html#std-sys-SystemFs) on POSIX, the umask applies to `mode`.

<div class="ref-item" id="std-sys-AtomicFile-into_parts" data-of="std.sys.AtomicFile"><a class="ref-name" href="#std-sys-AtomicFile-into_parts">std.sys.AtomicFile.into_parts</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs.blood#L1246" target="_blank" rel="noopener" title="std.sys.AtomicFile.into_parts on GitHub">std/sys/fs.blood ↗</a></div>

```blood sig
pub fn std.sys.AtomicFile.into_parts(move f: std.sys.AtomicFile) -> (std.path.OsPath, std.os.Fd)
```

Transfers ownership of the staging `(temp_path, fd)` to callers that manage a custom publish
step (such as exclusive hard-link publication).

<div class="ref-item" id="std-sys-AtomicFile-temp_path" data-of="std.sys.AtomicFile"><a class="ref-name" href="#std-sys-AtomicFile-temp_path">std.sys.AtomicFile.temp_path</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs.blood#L1219" target="_blank" rel="noopener" title="std.sys.AtomicFile.temp_path on GitHub">std/sys/fs.blood ↗</a></div>

```blood sig
pub fn std.sys.AtomicFile.temp_path(f: std.sys.AtomicFile) -> std.path.OsPath
```

Returns a clone of the sibling temp file path.

<div class="ref-item" id="std-sys-AtomicFile-write_all" data-of="std.sys.AtomicFile"><a class="ref-name" href="#std-sys-AtomicFile-write_all">std.sys.AtomicFile.write_all</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs.blood#L1225" target="_blank" rel="noopener" title="std.sys.AtomicFile.write_all on GitHub">std/sys/fs.blood ↗</a></div>

```blood sig
pub fn std.sys.AtomicFile.write_all(f: std.sys.AtomicFile, bytes: [u8]) needs { std.sys.Fs } fails { std.sys.IoError }
```

Writes all of `bytes` to `f`'s staging descriptor, tagging failures with the target path.
The caller still owns `f` and must call `abort` on failure.

</div>

<div class="ref-item" id="std-sys-BatchProgress"><a class="ref-name" href="#std-sys-BatchProgress">std.sys.BatchProgress</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/process.blood#L581" target="_blank" rel="noopener" title="std.sys.BatchProgress on GitHub">std/sys/process.blood ↗</a></div>

```blood sig
pub struct std.sys.BatchProgress { total: u64, completed: u64, failed: u64, last_index: u64, stopped_early: bool, order: std.Vec<u64> }
```

Live completion progress updated as each child in `std.sys.run_batch_each` finishes.
`stopped_early` becomes `true` if the completion callback returns `false` to stop launching
further queued commands (already-running children still finish and are reaped cleanly).

<div class="ref-item" id="std-sys-BatchSlot"><a class="ref-name" href="#std-sys-BatchSlot">std.sys.BatchSlot</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/process.blood#L468" target="_blank" rel="noopener" title="std.sys.BatchSlot on GitHub">std/sys/process.blood ↗</a></div>

```blood sig
pub struct std.sys.BatchSlot { index: u64, child: Child, out: std.Vec<u8>, err: std.Vec<u8> }
```

One child in a `run_batch` window: its place in the batch's answer, the child, and what it
has written to its captured streams so far.

<div class="ref-item" id="std-sys-BytesOutput"><a class="ref-name" href="#std-sys-BytesOutput">std.sys.BytesOutput</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/process/spawn.blood#L50" target="_blank" rel="noopener" title="std.sys.BytesOutput on GitHub">std/sys/process/spawn.blood ↗</a></div>

```blood sig
pub struct std.sys.BytesOutput { status: Exit, stdout: std.Vec<u8>, stderr: std.Vec<u8>, truncated: bool, timed_out: bool, elapsed_ms: u64, spawn: std.Option<IoError> }
```

A finished run whose captured stdout is exactly the bytes the child wrote: no UTF-8 decoding
stands between a tool's binary output and its caller, which `Output`'s `str` fields cannot promise.

- `stderr: std.Vec<u8>`: The child's stderr, byte for byte: a caller that forwards output (a finder's `-x`) hands the child's own bytes on, never a UTF-8 decode of them.
- `truncated: bool`: The child wrote more than the capture limit, so this run stopped reading, killed it, and kept only the bytes inside the limit.
- `spawn: std.Option<IoError>`: The command could not start at all, so this slot never ran: another child in the same wave still finishes and answers its own bytes, and a caller forwarding output reports this one.

<div class="ref-item" id="std-sys-CAddrInfo"><a class="ref-name" href="#std-sys-CAddrInfo">std.sys.CAddrInfo</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/dns.blood#L124" target="_blank" rel="noopener" title="std.sys.CAddrInfo on GitHub">std/sys/dns.blood ↗</a></div>

```blood sig
pub struct std.sys.CAddrInfo { flags: i32, family: i32, socktype: i32, protocol: i32, addrlen: u32, pad: u32, ptr_24: u64, ptr_32: u64, next: u64 }
```

C `struct addrinfo` / Win64 `ADDRINFOA` (48 bytes, 8-aligned on LP64 Linux x86-64/aarch64,
Darwin arm64/x86-64, and Win64 x86-64/arm64).

The two 8-byte pointers at offsets 24 and 32 depend on the C library:
- Linux (glibc or musl): `ptr_24` is `ai_addr`, `ptr_32` is `ai_canonname`.
- Android (Bionic) and Darwin: `ptr_24` is `ai_canonname`, `ptr_32` is `ai_addr`.
- Windows (`_WIN64` `ADDRINFOA`): `addrlen`+`pad` is 8-byte `size_t ai_addrlen` at 16,
  `ptr_24` is `ai_canonname`, `ptr_32` is `ai_addr`.
`hints` leaves both zero.

<div class="ref-item" id="std-sys-CapSnapshot"><a class="ref-name" href="#std-sys-CapSnapshot">std.sys.CapSnapshot</a><a class="ref-of" href="#of-std-sys-CapSnapshot">5 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/caps.blood#L151" target="_blank" rel="noopener" title="std.sys.CapSnapshot on GitHub">std/sys/caps.blood ↗</a></div>

```blood sig
pub struct std.sys.CapSnapshot
```

Compact 8-byte snapshot of all [`std.sys.Cap`](std-sys.html#std-sys-Cap) states (2 bits per capability: `0=no`, `1=yes`,
`2=denied`). Capture once at startup with [`std.sys.caps_snapshot`](std-sys.html#std-sys-caps_snapshot) to avoid repeating probe
syscalls on hot paths.

<div class="ref-members" id="of-std-sys-CapSnapshot">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-sys-CapSnapshot-all_denied" data-of="std.sys.CapSnapshot"><a class="ref-name" href="#std-sys-CapSnapshot-all_denied">std.sys.CapSnapshot.all_denied</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/caps.blood#L161" target="_blank" rel="noopener" title="std.sys.CapSnapshot.all_denied on GitHub">std/sys/caps.blood ↗</a></div>

```blood sig
pub fn std.sys.CapSnapshot.all_denied() -> std.sys.CapSnapshot
```

Snapshot with every capability set to `Denied`.

<div class="ref-item" id="std-sys-CapSnapshot-all_no" data-of="std.sys.CapSnapshot"><a class="ref-name" href="#std-sys-CapSnapshot-all_no">std.sys.CapSnapshot.all_no</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/caps.blood#L156" target="_blank" rel="noopener" title="std.sys.CapSnapshot.all_no on GitHub">std/sys/caps.blood ↗</a></div>

```blood sig
pub fn std.sys.CapSnapshot.all_no() -> std.sys.CapSnapshot
```

Snapshot with every capability set to `No`.

<div class="ref-item" id="std-sys-CapSnapshot-format" data-of="std.sys.CapSnapshot"><a class="ref-name" href="#std-sys-CapSnapshot-format">std.sys.CapSnapshot.format</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/caps.blood#L182" target="_blank" rel="noopener" title="std.sys.CapSnapshot.format on GitHub">std/sys/caps.blood ↗</a></div>

```blood sig
pub fn std.sys.CapSnapshot.format(s: std.sys.CapSnapshot) -> str
```

Formats every capability as one space-separated `name=yes|no|denied` line for diagnostics and CI.

<div class="ref-item" id="std-sys-CapSnapshot-get" data-of="std.sys.CapSnapshot"><a class="ref-name" href="#std-sys-CapSnapshot-get">std.sys.CapSnapshot.get</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/caps.blood#L169" target="_blank" rel="noopener" title="std.sys.CapSnapshot.get on GitHub">std/sys/caps.blood ↗</a></div>

```blood sig
pub fn std.sys.CapSnapshot.get(s: std.sys.CapSnapshot, c: std.sys.Cap) -> std.sys.CapState
```

Reads `c`'s state from `s`.

<div class="ref-item" id="std-sys-CapSnapshot-set" data-of="std.sys.CapSnapshot"><a class="ref-name" href="#std-sys-CapSnapshot-set">std.sys.CapSnapshot.set</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/caps.blood#L175" target="_blank" rel="noopener" title="std.sys.CapSnapshot.set on GitHub">std/sys/caps.blood ↗</a></div>

```blood sig
pub fn std.sys.CapSnapshot.set(mut s: std.sys.CapSnapshot, c: std.sys.Cap, st: std.sys.CapState)
```

Sets `c`'s state in `s`.

</div>

<div class="ref-item" id="std-sys-CDirent"><a class="ref-name" href="#std-sys-CDirent">std.sys.CDirent</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/stat.blood#L102" target="_blank" rel="noopener" title="std.sys.CDirent on GitHub">std/sys/fs/stat.blood ↗</a></div>

```blood sig
pub struct std.sys.CDirent { ino: u64, rest: [u8; 1040] }
```

A `struct dirent` record: Darwin's 1048-byte layout, which also holds Linux's 280-byte one.
`rest` starts at byte 8; [`std.sys.entry_type`](std-sys.html#std-sys-entry_type) reads `d_type` at the build target's offset.

<div class="ref-item" id="std-sys-Child"><a class="ref-name" href="#std-sys-Child">std.sys.Child</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/process.blood#L451" target="_blank" rel="noopener" title="std.sys.Child on GitHub">std/sys/process.blood ↗</a></div>

```blood sig
pub struct std.sys.Child { actions: SpawnActions, actions_live: bool, out: PipeEnds, err: PipeEnds, phase: ChildPhase, budget: RunBudget, spent: bool, grouped: bool }
```

One child in the making: its `phase`, the spawn actions and the pipes it owns, so every stage
that fails leaves only what `abandon` closes and reaps, and its run `budget`. Each pipe end is
`Open` while this run holds its descriptor and `Closed` once it doesn't.

`actions_live` says this run's `posix_spawn_file_actions_init` succeeded, so a set is destroyed
only after a host call really made one: on Darwin the set is one pointer, and the destroy a
never-initialized set would get dereferences null.

- `spent: bool`: This run killed the child (`SIGKILL`) because its `budget` ran out, so the signal it is reaped with is this run's doing and not the kernel's (an OOM kill leaves it `false`).
- `grouped: bool`: The child leads a process group of its own (a batch child), so a kill reaches every process it started through `kill(-pid)`.

<div class="ref-item" id="std-sys-Command"><a class="ref-name" href="#std-sys-Command">std.sys.Command</a><a class="ref-of" href="#of-std-sys-Command">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys.blood#L295" target="_blank" rel="noopener" title="std.sys.Command on GitHub">std/sys.blood ↗</a></div>

```blood sig
pub struct std.sys.Command { program: str, args: std.Vec<str>, cwd: str, env: std.Option<std.Vec<str>>, stdout: Stream, stderr: Stream, timeout_ns: u64, raw_win_args: std.Option<str> }
```

A child process to run (`std.sys.Process.run`): `program`, which `SystemProcess` looks up on
`PATH` when it's a bare name; its `args` (not including `program`); its working directory `cwd`
(the current directory when empty); where its `stdout` and `stderr` go (`Stream.Capture` from
`std.sys.command`); and its run budget `timeout_ns`: a child still running past it is killed and
the run fails `IoError` (`TimedOut`, naming `program`), losing the output it wrote so far. `0`,
the default, means no budget.

- `env: std.Option<std.Vec<str>>`: `.None` inherits this process's environment. POSIX copies it as text and leaves out the variables that carry Blood's profiling channel. `.Some(entries)` replaces all of it with `KEY=VALUE` strings, and fails `IoKind.Invalid` on a missing `=`, an empty key or a NUL.
- `raw_win_args: std.Option<str>`: Optional raw Windows `CreateProcessW` argument tail appended verbatim after the quoted `program` name without MSVCRT `\"` escaping (used for `cmd.exe /d /s /c "<raw>"`).

<div class="ref-members" id="of-std-sys-Command">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-sys-Command-win_shell" data-of="std.sys.Command"><a class="ref-name" href="#std-sys-Command-win_shell">std.sys.Command.win_shell</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys.blood#L330" target="_blank" rel="noopener" title="std.sys.Command.win_shell on GitHub">std/sys.blood ↗</a></div>

```blood sig
pub fn std.sys.Command.win_shell(comspec: str, raw: str) -> std.sys.Command
```

Builds a Windows `cmd.exe` shell command (`"<comspec>" /d /s /c "<raw>"`) whose command
string is passed verbatim inside `/s`'s outer quotes without MSVCRT `\"` escaping, while
keeping `args` populated as `["/d", "/s", "/c", raw]` for inspection and test fakes.

</div>

<div class="ref-item" id="std-sys-CopyOptions"><a class="ref-name" href="#std-sys-CopyOptions">std.sys.CopyOptions</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs.blood#L358" target="_blank" rel="noopener" title="std.sys.CopyOptions on GitHub">std/sys/fs.blood ↗</a></div>

```blood sig
pub struct std.sys.CopyOptions { overwrite: CopyOverwrite, mode: CopyMode }
```

The knobs [`std.sys.Fs.copy_file_with`](std-sys.html#std-sys-Fs-copy_file_with) takes: what to do with a target already there, and
which permission bits the copy lands with. `CopyOptions {}` is a replacing copy that keeps the
source's permission bits.

<div class="ref-item" id="std-sys-CStat"><a class="ref-name" href="#std-sys-CStat">std.sys.CStat</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/stat.blood#L12" target="_blank" rel="noopener" title="std.sys.CStat on GitHub">std/sys/fs/stat.blood ↗</a></div>

```blood sig
pub struct std.sys.CStat { words: [i64; 18] }
```

`struct stat` as `std.sys.FsSys.lstat` fills it, kept as words because the field layout
differs by OS (144 bytes on arm64 macOS, x86_64 Linux, and wasm32-wasi); `std.sys.stat_*` read
it at the build target's offsets.

<div class="ref-item" id="std-sys-CTm"><a class="ref-name" href="#std-sys-CTm">std.sys.CTm</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys.blood#L26" target="_blank" rel="noopener" title="std.sys.CTm on GitHub">std/sys.blood ↗</a></div>

```blood sig
pub struct std.sys.CTm { words: [i64; 7] }
```

`struct tm` as `localtime_r` fills it, kept as words: nine `int`s, then `tm_gmtoff` at byte
40 (word 5) and `tm_zone` at byte 48 on arm64 macOS and x86_64 Linux alike.

<div class="ref-item" id="std-sys-DarwinWatchCtx"><a class="ref-name" href="#std-sys-DarwinWatchCtx">std.sys.DarwinWatchCtx</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/watch/darwin.blood#L151" target="_blank" rel="noopener" title="std.sys.DarwinWatchCtx on GitHub">std/sys/pal/watch/darwin.blood ↗</a></div>

```blood sig
pub struct std.sys.DarwinWatchCtx
```

One stream's pinned context and record ring, as [`std.sys.pal_watch_darwin_stream_open`](std-sys.html#std-sys-pal_watch_darwin_stream_open) answers
it. Opaque and move-only (non-`Copy`, non-`Shareable`): the framework's callback writes into
it, so only an address the PAL allocated may reach the ring readers, `stream_stop` or
`ctx_free`.

<div class="ref-item" id="std-sys-DarwinWatchHandles"><a class="ref-name" href="#std-sys-DarwinWatchHandles">std.sys.DarwinWatchHandles</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/watch/darwin.blood#L126" target="_blank" rel="noopener" title="std.sys.DarwinWatchHandles on GitHub">std/sys/pal/watch/darwin.blood ↗</a></div>

```blood sig
pub struct std.sys.DarwinWatchHandles
```

Everything one watcher resolved once: the wakeup pipe, the serial `dispatch_queue` every stream
delivers on, the two framework handles, the entry points every call goes through, and the shared
state that guards stream close. Opaque and move-only (non-`Copy`, non-`Shareable`): only
[`std.sys.pal_watch_darwin_open`](std-sys.html#std-sys-pal_watch_darwin_open) makes one, so no caller can forge an `@indirect` entry point
or a queue.

<div class="ref-item" id="std-sys-DarwinWatchRecord"><a class="ref-name" href="#std-sys-DarwinWatchRecord">std.sys.DarwinWatchRecord</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/watch/darwin.blood#L115" target="_blank" rel="noopener" title="std.sys.DarwinWatchRecord on GitHub">std/sys/pal/watch/darwin.blood ↗</a></div>

```blood sig
pub struct std.sys.DarwinWatchRecord { flags: u32, event_id: u64 }
```

One record the FSEvents callback carried: the raw `kFSEventStreamEventFlag` bits and the
service's event id. The path went to the caller's buffer.

<div class="ref-item" id="std-sys-DatagramInfo"><a class="ref-name" href="#std-sys-DatagramInfo">std.sys.DatagramInfo</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/net.blood#L24" target="_blank" rel="noopener" title="std.sys.DatagramInfo on GitHub">std/sys/net.blood ↗</a></div>

```blood sig
pub struct std.sys.DatagramInfo { addr: SocketAddr, len: u64 }
```

Source endpoint and payload length of one received IPv4 or IPv6 datagram
(`std.sys.Net.recv_from`). `len == 0` is a valid empty datagram, not EOF.

<div class="ref-item" id="std-sys-DirentLayout"><a class="ref-name" href="#std-sys-DirentLayout">std.sys.DirentLayout</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/stat.blood#L112" target="_blank" rel="noopener" title="std.sys.DirentLayout on GitHub">std/sys/fs/stat.blood ↗</a></div>

```blood sig
pub struct std.sys.DirentLayout { rec_at: u64, namlen_at: std.Option<u64>, type_at: u64, name_at: u64 }
```

The `struct dirent` field offsets of the build target's kernel, one place: `entry_type` and
the reader in this file index it. `d_reclen` sits at byte 16 on both targets; only Darwin
states the name's length (`d_namlen`), so `namlen_at` is `None` on Linux and
`packed_namlen` NUL-scans it.

<div class="ref-item" id="std-sys-DirEntry"><a class="ref-name" href="#std-sys-DirEntry">std.sys.DirEntry</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs.blood#L76" target="_blank" rel="noopener" title="std.sys.DirEntry on GitHub">std/sys/fs.blood ↗</a></div>

```blood sig
pub struct std.sys.DirEntry { name: str, kind: FileKind, hidden: bool }
```

One entry in a directory listing (`std.sys.Fs.list`): its leaf `name`, kind, and OS hidden
flag (`FILE_ATTRIBUTE_HIDDEN` on Windows; `false` on POSIX/virtual layers).

<div class="ref-item" id="std-sys-DirSeek"><a class="ref-name" href="#std-sys-DirSeek">std.sys.DirSeek</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/stat.blood#L432" target="_blank" rel="noopener" title="std.sys.DirSeek on GitHub">std/sys/fs/stat.blood ↗</a></div>

```blood sig
pub struct std.sys.DirSeek { pos: i64 }
```

The directory offset `std.sys.FsSys.getdirentries` keeps between calls (`long *basep`).

<div class="ref-item" id="std-sys-DnsRecords"><a class="ref-name" href="#std-sys-DnsRecords">std.sys.DnsRecords</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/dns.blood#L399" target="_blank" rel="noopener" title="std.sys.DnsRecords on GitHub">std/sys/dns.blood ↗</a></div>

```blood sig
pub struct std.sys.DnsRecords { entries: std.Map<str, std.Vec<str>>, errors: std.Map<str, DnsError> }
```

In-memory DNS records for `std.sys.Dns.Memory`.

<div class="ref-item" id="std-sys-EnvEntryBytes"><a class="ref-name" href="#std-sys-EnvEntryBytes">std.sys.EnvEntryBytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/env.blood#L32" target="_blank" rel="noopener" title="std.sys.EnvEntryBytes on GitHub">std/sys/env.blood ↗</a></div>

```blood sig
pub struct std.sys.EnvEntryBytes { key: std.bytes.Bytes, value: std.bytes.Bytes }
```

One raw `(key, value)` environment entry split once at `=`.

<div class="ref-item" id="std-sys-EnvMap"><a class="ref-name" href="#std-sys-EnvMap">std.sys.EnvMap</a><a class="ref-of" href="#of-std-sys-EnvMap">15 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/env.blood#L49" target="_blank" rel="noopener" title="std.sys.EnvMap on GitHub">std/sys/env.blood ↗</a></div>

```blood sig
pub struct std.sys.EnvMap
```

An immutable, ordered collection of validated environment entries paired with its `EnvCase`.

Read lookups borrow the map; key matching never allocates, and a hit returns an owned copy of
the value. `set`, `unset`, and `apply` consume the map and return the updated one.

<div class="ref-members" id="of-std-sys-EnvMap">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-sys-EnvMap-apply" data-of="std.sys.EnvMap"><a class="ref-name" href="#std-sys-EnvMap-apply">std.sys.EnvMap.apply</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/env.blood#L331" target="_blank" rel="noopener" title="std.sys.EnvMap.apply on GitHub">std/sys/env.blood ↗</a></div>

```blood sig
pub fn std.sys.EnvMap.apply(move m: std.sys.EnvMap, patch: std.sys.EnvPatch) -> std.sys.EnvMap
```

Applies `patch`'s validated operations in order, reusing `m`'s `case_mode`.

<div class="ref-item" id="std-sys-EnvMap-case_mode" data-of="std.sys.EnvMap"><a class="ref-name" href="#std-sys-EnvMap-case_mode">std.sys.EnvMap.case_mode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/env.blood#L236" target="_blank" rel="noopener" title="std.sys.EnvMap.case_mode on GitHub">std/sys/env.blood ↗</a></div>

```blood sig
pub fn std.sys.EnvMap.case_mode(m: std.sys.EnvMap) -> std.sys.EnvCase
```

The name-matching rule governing this map.

<div class="ref-item" id="std-sys-EnvMap-empty" data-of="std.sys.EnvMap"><a class="ref-name" href="#std-sys-EnvMap-empty">std.sys.EnvMap.empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/env.blood#L190" target="_blank" rel="noopener" title="std.sys.EnvMap.empty on GitHub">std/sys/env.blood ↗</a></div>

```blood sig
pub fn std.sys.EnvMap.empty() -> std.sys.EnvMap
```

An empty map using `EnvCase.host()`.

<div class="ref-item" id="std-sys-EnvMap-empty_in" data-of="std.sys.EnvMap"><a class="ref-name" href="#std-sys-EnvMap-empty_in">std.sys.EnvMap.empty_in</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/env.blood#L195" target="_blank" rel="noopener" title="std.sys.EnvMap.empty_in on GitHub">std/sys/env.blood ↗</a></div>

```blood sig
pub fn std.sys.EnvMap.empty_in(case_mode: std.sys.EnvCase) -> std.sys.EnvMap
```

An empty map using an explicit `case_mode`.

<div class="ref-item" id="std-sys-EnvMap-entries_bytes" data-of="std.sys.EnvMap"><a class="ref-name" href="#std-sys-EnvMap-entries_bytes">std.sys.EnvMap.entries_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/env.blood#L287" target="_blank" rel="noopener" title="std.sys.EnvMap.entries_bytes on GitHub">std/sys/env.blood ↗</a></div>

```blood sig
pub fn std.sys.EnvMap.entries_bytes(m: std.sys.EnvMap) -> Vec<std.sys.EnvEntryBytes>
```

Clones all stored raw `(key, value)` entries in order.

<div class="ref-item" id="std-sys-EnvMap-from" data-of="std.sys.EnvMap"><a class="ref-name" href="#std-sys-EnvMap-from">std.sys.EnvMap.from</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/env.blood#L200" target="_blank" rel="noopener" title="std.sys.EnvMap.from on GitHub">std/sys/env.blood ↗</a></div>

```blood sig
pub fn std.sys.EnvMap.from(pairs: [(str, str)]) -> std.sys.EnvMap fails { std.Malformed }
```

Builds a map using `EnvCase.host()` from `pairs`, preserving order (first-wins on lookup).

<div class="ref-item" id="std-sys-EnvMap-from_entries_in" data-of="std.sys.EnvMap"><a class="ref-name" href="#std-sys-EnvMap-from_entries_in">std.sys.EnvMap.from_entries_in</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/env.blood#L223" target="_blank" rel="noopener" title="std.sys.EnvMap.from_entries_in on GitHub">std/sys/env.blood ↗</a></div>

```blood sig
pub fn std.sys.EnvMap.from_entries_in(case_mode: std.sys.EnvCase, move entries: Vec<std.sys.EnvEntryBytes>) -> std.sys.EnvMap fails { std.Malformed }
```

Wraps already-split raw entries after validating every key and value, preserving order
(first-wins on lookup).

<div class="ref-item" id="std-sys-EnvMap-from_in" data-of="std.sys.EnvMap"><a class="ref-name" href="#std-sys-EnvMap-from_in">std.sys.EnvMap.from_in</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/env.blood#L205" target="_blank" rel="noopener" title="std.sys.EnvMap.from_in on GitHub">std/sys/env.blood ↗</a></div>

```blood sig
pub fn std.sys.EnvMap.from_in(case_mode: std.sys.EnvCase, pairs: [(str, str)]) -> std.sys.EnvMap fails { std.Malformed }
```

Builds a map using `case_mode` from `pairs`, preserving order (first-wins on lookup).

<div class="ref-item" id="std-sys-EnvMap-get" data-of="std.sys.EnvMap"><a class="ref-name" href="#std-sys-EnvMap-get">std.sys.EnvMap.get</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/env.blood#L267" target="_blank" rel="noopener" title="std.sys.EnvMap.get on GitHub">std/sys/env.blood ↗</a></div>

```blood sig
pub fn std.sys.EnvMap.get(m: std.sys.EnvMap, name: str) -> Option<str>
```

Strict UTF-8 lookup (first-wins). Returns `None` when `name` is invalid, unset, or the value
is not valid UTF-8.

<div class="ref-item" id="std-sys-EnvMap-get_bytes" data-of="std.sys.EnvMap"><a class="ref-name" href="#std-sys-EnvMap-get_bytes">std.sys.EnvMap.get_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/env.blood#L279" target="_blank" rel="noopener" title="std.sys.EnvMap.get_bytes on GitHub">std/sys/env.blood ↗</a></div>

```blood sig
pub fn std.sys.EnvMap.get_bytes(m: std.sys.EnvMap, name: str) -> Option<std.bytes.Bytes>
```

Lossless raw-byte lookup (first-wins). Returns `None` only when `name` is invalid or unset.

<div class="ref-item" id="std-sys-EnvMap-is_empty" data-of="std.sys.EnvMap"><a class="ref-name" href="#std-sys-EnvMap-is_empty">std.sys.EnvMap.is_empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/env.blood#L248" target="_blank" rel="noopener" title="std.sys.EnvMap.is_empty on GitHub">std/sys/env.blood ↗</a></div>

```blood sig
pub fn std.sys.EnvMap.is_empty(m: std.sys.EnvMap) -> bool
```

Whether this map holds no entries.

<div class="ref-item" id="std-sys-EnvMap-len" data-of="std.sys.EnvMap"><a class="ref-name" href="#std-sys-EnvMap-len">std.sys.EnvMap.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/env.blood#L242" target="_blank" rel="noopener" title="std.sys.EnvMap.len on GitHub">std/sys/env.blood ↗</a></div>

```blood sig
pub fn std.sys.EnvMap.len(m: std.sys.EnvMap) -> u64
```

The number of stored entries.

<div class="ref-item" id="std-sys-EnvMap-set" data-of="std.sys.EnvMap"><a class="ref-name" href="#std-sys-EnvMap-set">std.sys.EnvMap.set</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/env.blood#L293" target="_blank" rel="noopener" title="std.sys.EnvMap.set on GitHub">std/sys/env.blood ↗</a></div>

```blood sig
pub fn std.sys.EnvMap.set(move m: std.sys.EnvMap, key: str, value: str) -> std.sys.EnvMap fails { std.Malformed }
```

Sets `key` to `value`, replacing the first matching entry in place and removing any later
case-matching duplicates.

<div class="ref-item" id="std-sys-EnvMap-set_bytes" data-of="std.sys.EnvMap"><a class="ref-name" href="#std-sys-EnvMap-set_bytes">std.sys.EnvMap.set_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/env.blood#L302" target="_blank" rel="noopener" title="std.sys.EnvMap.set_bytes on GitHub">std/sys/env.blood ↗</a></div>

```blood sig
pub fn std.sys.EnvMap.set_bytes(move m: std.sys.EnvMap, key: [u8], value: [u8]) -> std.sys.EnvMap fails { std.Malformed }
```

Raw-byte counterpart to [`std.sys.EnvMap.set`](std-sys.html#std-sys-EnvMap-set).

<div class="ref-item" id="std-sys-EnvMap-unset" data-of="std.sys.EnvMap"><a class="ref-name" href="#std-sys-EnvMap-unset">std.sys.EnvMap.unset</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/env.blood#L320" target="_blank" rel="noopener" title="std.sys.EnvMap.unset on GitHub">std/sys/env.blood ↗</a></div>

```blood sig
pub fn std.sys.EnvMap.unset(move m: std.sys.EnvMap, key: str) -> std.sys.EnvMap
```

Removes every entry matching `key` under this map's `case_mode`. Invalid keys are no-ops.

</div>

<div class="ref-item" id="std-sys-EnvPatch"><a class="ref-name" href="#std-sys-EnvPatch">std.sys.EnvPatch</a><a class="ref-of" href="#of-std-sys-EnvPatch">7 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/env.blood#L79" target="_blank" rel="noopener" title="std.sys.EnvPatch on GitHub">std/sys/env.blood ↗</a></div>

```blood sig
pub struct std.sys.EnvPatch
```

An ordered list of validated `Set` and `Unset` updates applied to an `EnvMap` or layered over
an enclosing environment via [`std.sys.Env.Overlay`](std-sys.html#std-sys-Env-Overlay).

<div class="ref-members" id="of-std-sys-EnvPatch">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-sys-EnvPatch-is_empty" data-of="std.sys.EnvPatch"><a class="ref-name" href="#std-sys-EnvPatch-is_empty">std.sys.EnvPatch.is_empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/env.blood#L360" target="_blank" rel="noopener" title="std.sys.EnvPatch.is_empty on GitHub">std/sys/env.blood ↗</a></div>

```blood sig
pub fn std.sys.EnvPatch.is_empty(p: std.sys.EnvPatch) -> bool
```

Whether `p` records no operations.

<div class="ref-item" id="std-sys-EnvPatch-len" data-of="std.sys.EnvPatch"><a class="ref-name" href="#std-sys-EnvPatch-len">std.sys.EnvPatch.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/env.blood#L354" target="_blank" rel="noopener" title="std.sys.EnvPatch.len on GitHub">std/sys/env.blood ↗</a></div>

```blood sig
pub fn std.sys.EnvPatch.len(p: std.sys.EnvPatch) -> u64
```

The number of recorded operations in `p`.

<div class="ref-item" id="std-sys-EnvPatch-new" data-of="std.sys.EnvPatch"><a class="ref-name" href="#std-sys-EnvPatch-new">std.sys.EnvPatch.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/env.blood#L348" target="_blank" rel="noopener" title="std.sys.EnvPatch.new on GitHub">std/sys/env.blood ↗</a></div>

```blood sig
pub fn std.sys.EnvPatch.new() -> std.sys.EnvPatch
```

An empty patch.

<div class="ref-item" id="std-sys-EnvPatch-set" data-of="std.sys.EnvPatch"><a class="ref-name" href="#std-sys-EnvPatch-set">std.sys.EnvPatch.set</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/env.blood#L365" target="_blank" rel="noopener" title="std.sys.EnvPatch.set on GitHub">std/sys/env.blood ↗</a></div>

```blood sig
pub fn std.sys.EnvPatch.set(move p: std.sys.EnvPatch, key: str, value: str) -> std.sys.EnvPatch fails { std.Malformed }
```

Appends a validated `Set(key, value)` operation.

<div class="ref-item" id="std-sys-EnvPatch-set_bytes" data-of="std.sys.EnvPatch"><a class="ref-name" href="#std-sys-EnvPatch-set_bytes">std.sys.EnvPatch.set_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/env.blood#L374" target="_blank" rel="noopener" title="std.sys.EnvPatch.set_bytes on GitHub">std/sys/env.blood ↗</a></div>

```blood sig
pub fn std.sys.EnvPatch.set_bytes(move p: std.sys.EnvPatch, key: [u8], value: [u8]) -> std.sys.EnvPatch fails { std.Malformed }
```

Raw-byte counterpart to [`std.sys.EnvPatch.set`](std-sys.html#std-sys-EnvPatch-set).

<div class="ref-item" id="std-sys-EnvPatch-unset" data-of="std.sys.EnvPatch"><a class="ref-name" href="#std-sys-EnvPatch-unset">std.sys.EnvPatch.unset</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/env.blood#L391" target="_blank" rel="noopener" title="std.sys.EnvPatch.unset on GitHub">std/sys/env.blood ↗</a></div>

```blood sig
pub fn std.sys.EnvPatch.unset(move p: std.sys.EnvPatch, key: str) -> std.sys.EnvPatch
```

Appends an `Unset(key)` operation. Invalid keys cannot match any valid `EnvMap` entry and are
skipped so the patch never stores an illegal name.

<div class="ref-item" id="std-sys-EnvPatch-unset_all" data-of="std.sys.EnvPatch"><a class="ref-name" href="#std-sys-EnvPatch-unset_all">std.sys.EnvPatch.unset_all</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/env.blood#L402" target="_blank" rel="noopener" title="std.sys.EnvPatch.unset_all on GitHub">std/sys/env.blood ↗</a></div>

```blood sig
pub fn std.sys.EnvPatch.unset_all(move p: std.sys.EnvPatch, keys: [str]) -> std.sys.EnvPatch
```

Appends an `Unset` operation for each valid key in `keys`.

</div>

<div class="ref-item" id="std-sys-EpollShape"><a class="ref-name" href="#std-sys-EpollShape">std.sys.EpollShape</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/poll.blood#L180" target="_blank" rel="noopener" title="std.sys.EpollShape on GitHub">std/sys/poll.blood ↗</a></div>

```blood sig
pub struct std.sys.EpollShape
```

Where one kernel event sits in the queue's event buffer, in 32-bit words: `stride` from one
event to the next and `data_word` the word holding `data`'s low half. `epoll` packs an entry
into 3 words on x86_64 and 4 (with a pad word before `data`) on arm64, so the queue records its
kernel's shape once at `open` and every wait reads sizes rather than asking `uname(2)` again.
`kqueue`'s `Kevent64` has one shape everywhere, so its queue leaves both zero.

<div class="ref-item" id="std-sys-FileId"><a class="ref-name" href="#std-sys-FileId">std.sys.FileId</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs.blood#L34" target="_blank" rel="noopener" title="std.sys.FileId on GitHub">std/sys/fs.blood ↗</a></div>

```blood sig
pub struct std.sys.FileId { dev: u64, low: u64, high: u64 }
```

Identity while the file is open. POSIX uses (st_dev, st_ino); Windows uses the
complete volume serial and all 16 opaque bytes of FILE_ID_128.

<div class="ref-item" id="std-sys-Fs-Lock"><a class="ref-name" href="#std-sys-Fs-Lock">std.sys.Fs.Lock</a><a class="ref-of" href="#of-std-sys-Fs-Lock">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/lock.blood#L45" target="_blank" rel="noopener" title="std.sys.Fs.Lock on GitHub">std/sys/fs/lock.blood ↗</a></div>

```blood sig
pub linear struct Fs.Lock
```

Linear cooperative file-lock guard over the sibling sentinel file `<dir>/.<leaf>.lock`.

Release it with [`std.sys.Fs.Lock.release`](std-sys.html#std-sys-Fs-Lock-release) under the same [`std.sys.Fs`](std-sys.html#std-sys-Fs) provider chain that
acquired it, matching [`std.sys.Fs`](std-sys.html#std-sys-Fs) descriptors. Releasing unlocks and closes the descriptor
and never unlinks the sentinel, so concurrent waiters cannot split onto two inodes across an
atomic rename of the target path. Cooperating callers must reserve the sentinel name and must
not unlink or replace the sentinel while any holder or waiter may exist.

`path` is split and joined with [`std.path.host_flavor`](std-path.html#std-path-host_flavor), matching [`std.sys.AtomicFile`](std-sys.html#std-sys-AtomicFile) and
[`std.sys.Fs.write_atomic`](std-sys.html#std-sys-Fs-write_atomic), without resolving symlinks or hardlinks on `path`. This guard
coordinates only with callers locking the same sentinel path, not callers locking `path`
directly. On POSIX hosts, callers targeting virtual layers that fold `\` to `/` (such as
[`std.sys.SimFs`](std-sim.html#std-sys-SimFs) and [`std.sys.MemFs`](std-test.html#std-sys-MemFs)) must pass `/`-separated paths so `\` is not parsed as
part of the leaf.

Invalid input paths (empty, embedded NUL, trailing separator, root or bare volume prefix, a
`.` or `..` leaf, or a Windows leaf that is not a single component, such as one holding `:`)
fail with `IoKind.Invalid` naming the input `path` without opening anything.
Propagated errors from [`std.sys.Fs.open`](std-sys.html#std-sys-Fs-open), [`std.sys.Fs.stat_fd`](std-sys.html#std-sys-Fs-stat_fd), and [`std.sys.Fs.lock`](std-sys.html#std-sys-Fs-lock) keep
any non-empty path the active [`std.sys.Fs`](std-sys.html#std-sys-Fs) layer attached, falling back to the computed
sentinel path. Synthesized errors for non-regular sentinels (`IoKind.IsDir` or `IoKind.Invalid`)
and timeouts (`IoKind.TimedOut`) always name the computed sentinel path.

The sentinel name adds 6 bytes (`.` prefix and `.lock` suffix) without truncating the leaf, so
a leaf near the filesystem's name-length limit fails in [`std.sys.Fs.open`](std-sys.html#std-sys-Fs-open). Because
`std.sys.OpenHow.ReadWriteCreateNoFollow` omits `O_NONBLOCK` on POSIX, a special file at the
sentinel path whose `open` waits (or a POSIX host where `O_RDWR` on a FIFO blocks, since POSIX
leaves that combination unspecified) can block inside [`std.sys.Fs.open`](std-sys.html#std-sys-Fs-open) before
[`std.sys.Fs.stat_fd`](std-sys.html#std-sys-Fs-stat_fd) rejects it.

<div class="ref-members" id="of-std-sys-Fs-Lock">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-sys-Fs-Lock-release" data-of="std.sys.Fs.Lock"><a class="ref-name" href="#std-sys-Fs-Lock-release">std.sys.Fs.Lock.release</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/lock.blood#L204" target="_blank" rel="noopener" title="std.sys.Fs.Lock.release on GitHub">std/sys/fs/lock.blood ↗</a></div>

```blood sig
pub fn Fs.Lock.release(move lock: Fs.Lock) needs { std.sys.Fs }
```

Unlocks and closes `lock` without unlinking its sibling sentinel file.

Must run under the same [`std.sys.Fs`](std-sys.html#std-sys-Fs) provider chain that acquired `lock`. Secondary errors
from unlocking or closing are ignored so cleanup stays infallible.

</div>

<div class="ref-item" id="std-sys-Interest"><a class="ref-name" href="#std-sys-Interest">std.sys.Interest</a><a class="ref-of" href="#of-std-sys-Interest">7 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/poll.blood#L66" target="_blank" rel="noopener" title="std.sys.Interest on GitHub">std/sys/poll.blood ↗</a></div>

```blood sig
pub struct std.sys.Interest
```

Which readiness a registration asks for: `std.sys.Interest.of(.Readable).with(.Edge)`.

Stored as a 1-byte [`std.Flags8`](std-bit.html#std-Flags8) over [`std.sys.InterestFlag`](std-sys.html#std-sys-InterestFlag) so report-only flags
(`Hangup`, `Failed`) and unknown bits are unrepresentable. `Interest.empty()` is a valid value
for `EPOLL_CTL_DEL` and unwatched-slot sentinels, though backends reject empty or `Edge`-only
registrations with `EINVAL`.

<div class="ref-members" id="of-std-sys-Interest">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-sys-Interest-contains" data-of="std.sys.Interest"><a class="ref-name" href="#std-sys-Interest-contains">std.sys.Interest.contains</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/poll.blood#L86" target="_blank" rel="noopener" title="std.sys.Interest.contains on GitHub">std/sys/poll.blood ↗</a></div>

```blood sig
pub fn std.sys.Interest.contains(i: std.sys.Interest, flag: std.sys.InterestFlag) -> bool
```

Whether `i` asks for `flag`.

<div class="ref-item" id="std-sys-Interest-empty" data-of="std.sys.Interest"><a class="ref-name" href="#std-sys-Interest-empty">std.sys.Interest.empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/poll.blood#L71" target="_blank" rel="noopener" title="std.sys.Interest.empty on GitHub">std/sys/poll.blood ↗</a></div>

```blood sig
pub fn std.sys.Interest.empty() -> std.sys.Interest
```

An empty `Interest` asking for nothing (rejected by `register` / `modify` with `EINVAL`).

<div class="ref-item" id="std-sys-Interest-intersection" data-of="std.sys.Interest"><a class="ref-name" href="#std-sys-Interest-intersection">std.sys.Interest.intersection</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/poll.blood#L101" target="_blank" rel="noopener" title="std.sys.Interest.intersection on GitHub">std/sys/poll.blood ↗</a></div>

```blood sig
pub fn std.sys.Interest.intersection(a: std.sys.Interest, b: std.sys.Interest) -> std.sys.Interest
```

Returns the intersection of `a` and `b`.

<div class="ref-item" id="std-sys-Interest-is_empty" data-of="std.sys.Interest"><a class="ref-name" href="#std-sys-Interest-is_empty">std.sys.Interest.is_empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/poll.blood#L91" target="_blank" rel="noopener" title="std.sys.Interest.is_empty on GitHub">std/sys/poll.blood ↗</a></div>

```blood sig
pub fn std.sys.Interest.is_empty(i: std.sys.Interest) -> bool
```

Whether `i` asks for no flags.

<div class="ref-item" id="std-sys-Interest-of" data-of="std.sys.Interest"><a class="ref-name" href="#std-sys-Interest-of">std.sys.Interest.of</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/poll.blood#L76" target="_blank" rel="noopener" title="std.sys.Interest.of on GitHub">std/sys/poll.blood ↗</a></div>

```blood sig
pub fn std.sys.Interest.of(flag: std.sys.InterestFlag) -> std.sys.Interest
```

An `Interest` containing only `flag`.

<div class="ref-item" id="std-sys-Interest-union" data-of="std.sys.Interest"><a class="ref-name" href="#std-sys-Interest-union">std.sys.Interest.union</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/poll.blood#L96" target="_blank" rel="noopener" title="std.sys.Interest.union on GitHub">std/sys/poll.blood ↗</a></div>

```blood sig
pub fn std.sys.Interest.union(a: std.sys.Interest, b: std.sys.Interest) -> std.sys.Interest
```

Returns the union of `a` and `b`.

<div class="ref-item" id="std-sys-Interest-with" data-of="std.sys.Interest"><a class="ref-name" href="#std-sys-Interest-with">std.sys.Interest.with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/poll.blood#L81" target="_blank" rel="noopener" title="std.sys.Interest.with on GitHub">std/sys/poll.blood ↗</a></div>

```blood sig
pub fn std.sys.Interest.with(i: std.sys.Interest, flag: std.sys.InterestFlag) -> std.sys.Interest
```

Returns `i` with `flag` added.

</div>

<div class="ref-item" id="std-sys-IoChild"><a class="ref-name" href="#std-sys-IoChild">std.sys.IoChild</a><a class="ref-of" href="#of-std-sys-IoChild">16 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/process/capture.blood#L368" target="_blank" rel="noopener" title="std.sys.IoChild on GitHub">std/sys/process/capture.blood ↗</a></div>

```blood sig
pub struct std.sys.IoChild
```

A running child process with independent, full-duplex `stdin`, `stdout`, and `stderr` pipes
([`std.sys.spawn_io`](std-sys.html#std-sys-spawn_io)).

Structurally linear via `guard` (`PipeChildGuard`) and `sigpipe` (which holds a scoped,
reference-counted `SIG_IGN` while a POSIX `stdin` pipe is open): every handle must be consumed
by [`std.sys.IoChild.close`](std-sys.html#std-sys-IoChild-close), [`std.sys.IoChild.close_exit`](std-sys.html#std-sys-IoChild-close_exit), [`std.sys.IoChild.wait`](std-sys.html#std-sys-IoChild-wait),
[`std.sys.IoChild.abort`](std-sys.html#std-sys-IoChild-abort), [`std.sys.IoChild.abort_if_cancelled`](std-sys.html#std-sys-IoChild-abort_if_cancelled), or [`std.sys.IoChild.detach`](std-sys.html#std-sys-IoChild-detach),
leaving zero leaked parent descriptors or lingering `SIGPIPE` overrides (and zero zombies
except when intentionally disowned via `detach` while the parent stays alive).

<div class="ref-members" id="of-std-sys-IoChild">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-sys-IoChild-abort" data-of="std.sys.IoChild"><a class="ref-name" href="#std-sys-IoChild-abort">std.sys.IoChild.abort</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/process/capture.blood#L745" target="_blank" rel="noopener" title="std.sys.IoChild.abort on GitHub">std/sys/process/capture.blood ↗</a></div>

```blood sig
pub fn std.sys.IoChild.abort(move c: std.sys.IoChild) needs { std.sys.Process }
```

Immediately closes all open pipes of `c`, kills its process group (when `own_group` was set) or
process tree, reaps it cleanly, and restores the scoped `SIGPIPE` guard. If the leader was
already reaped (for example via [`std.sys.IoChild.try_wait`](std-sys.html#std-sys-IoChild-try_wait) or [`std.sys.IoChild.wait_within`](std-sys.html#std-sys-IoChild-wait_within))
while `own_group` was set and at least one descendant remained in the group at reap time,
`abort` still signals `-pgid` (never the positive reaped leader pid) and clears `pgid` to
terminate remaining group members still holding it (subject to the standard POSIX caveat if
the last descendant exits before `abort` and the OS wraps PIDs). On Windows, a child launched
with `SpawnOptions.detached = true` has no Job Object created for this handle, so `abort`
terminates only the direct child process (not grandchildren, unlike POSIX `kill(-pid)`).

<div class="ref-item" id="std-sys-IoChild-abort_if_cancelled" data-of="std.sys.IoChild"><a class="ref-name" href="#std-sys-IoChild-abort_if_cancelled">std.sys.IoChild.abort_if_cancelled</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/process/capture.blood#L820" target="_blank" rel="noopener" title="std.sys.IoChild.abort_if_cancelled on GitHub">std/sys/process/capture.blood ↗</a></div>

```blood sig
pub fn std.sys.IoChild.abort_if_cancelled(move c: std.sys.IoChild) -> std.Option<std.sys.IoChild> needs { std.sys.Process }
```

Kill-on-cancel helper: if the calling task scope is cancelled, aborts and reaps `c` and returns
`None`; otherwise returns `Some(c)` untouched.

<div class="ref-item" id="std-sys-IoChild-close" data-of="std.sys.IoChild"><a class="ref-name" href="#std-sys-IoChild-close">std.sys.IoChild.close</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/process/capture.blood#L634" target="_blank" rel="noopener" title="std.sys.IoChild.close on GitHub">std/sys/process/capture.blood ↗</a></div>

```blood sig
pub fn std.sys.IoChild.close(move c: std.sys.IoChild) -> std.sys.Output needs { std.sys.Process } fails { std.sys.IoError }
```

Closes `c`'s `stdin` pipe, drains remaining captured `stdout`/`stderr`, reaps `c`, restores the
scoped `SIGPIPE` guard, and returns [`std.sys.Output`](std-sys.html#std-sys-Output).

<div class="ref-item" id="std-sys-IoChild-close_exit" data-of="std.sys.IoChild"><a class="ref-name" href="#std-sys-IoChild-close_exit">std.sys.IoChild.close_exit</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/process/capture.blood#L661" target="_blank" rel="noopener" title="std.sys.IoChild.close_exit on GitHub">std/sys/process/capture.blood ↗</a></div>

```blood sig
pub fn std.sys.IoChild.close_exit(move c: std.sys.IoChild) -> std.sys.Exit needs { std.sys.Process } fails { std.sys.IoError }
```

Closes `c`'s `stdin` pipe, drains remaining captured `stdout`/`stderr`, reaps `c`, restores the
scoped `SIGPIPE` guard, and returns its raw [`std.sys.Exit`](std-sys.html#std-sys-Exit) without UTF-8 decoding.

<div class="ref-item" id="std-sys-IoChild-close_stdin" data-of="std.sys.IoChild"><a class="ref-name" href="#std-sys-IoChild-close_stdin">std.sys.IoChild.close_stdin</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/process/capture.blood#L554" target="_blank" rel="noopener" title="std.sys.IoChild.close_stdin on GitHub">std/sys/process/capture.blood ↗</a></div>

```blood sig
pub fn std.sys.IoChild.close_stdin(mut c: std.sys.IoChild) needs { std.sys.Process }
```

Closes `c`'s `stdin` write end to send EOF without waiting or closing `stdout`/`stderr`, and
releases `c`'s scoped `SIGPIPE` guard. Safe to call more than once; subsequent non-empty writes
fail with `IoKind.BrokenPipe`.

<div class="ref-item" id="std-sys-IoChild-detach" data-of="std.sys.IoChild"><a class="ref-name" href="#std-sys-IoChild-detach">std.sys.IoChild.detach</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/process/capture.blood#L783" target="_blank" rel="noopener" title="std.sys.IoChild.detach on GitHub">std/sys/process/capture.blood ↗</a></div>

```blood sig
pub fn std.sys.IoChild.detach(move c: std.sys.IoChild) -> std.Result<u32, std.sys.IoDetachError> needs { std.sys.Process }
```

Disowns the running child without killing or waiting on it, returning `Ok(pid)` with its OS
process ID (or `0` if already reaped or on WASM).

Closes every parent-side pipe descriptor and poller, releases the scoped `SIGPIPE` guard, and
stops enforcing `cmd.timeout_ns`. On POSIX, `detach` always returns `Ok` and does not call
`waitpid`: once the caller process exits, PID 1 (or the nearest subreaper) adopts and reaps the
child; while the caller remains alive, an exited direct child stays a zombie unless reaped
separately. On Windows, launch with `SpawnOptions.detached = true` so no kill-on-close Job Object
is created for this handle (note the child still inherits any enclosing Job Object the launcher
itself belongs to). For Windows handles spawned with `own_group = true` and `detached = false`,
`detach` clears `JOB_OBJECT_LIMIT_KILL_ON_JOB_CLOSE` using a stack-allocated buffer before
touching any pipe or handle; if that call fails, `detach` returns `Err(IoDetachError)` with the
untouched `IoChild` so nothing is leaked or closed.

<div class="ref-item" id="std-sys-IoChild-pid" data-of="std.sys.IoChild"><a class="ref-name" href="#std-sys-IoChild-pid">std.sys.IoChild.pid</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/process/capture.blood#L477" target="_blank" rel="noopener" title="std.sys.IoChild.pid on GitHub">std/sys/process/capture.blood ↗</a></div>

```blood sig
pub fn std.sys.IoChild.pid(c: std.sys.IoChild) -> u32
```

The OS process ID of `c` while running, or `0` once reaped.

<div class="ref-item" id="std-sys-IoChild-read_stderr_some" data-of="std.sys.IoChild"><a class="ref-name" href="#std-sys-IoChild-read_stderr_some">std.sys.IoChild.read_stderr_some</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/process/capture.blood#L576" target="_blank" rel="noopener" title="std.sys.IoChild.read_stderr_some on GitHub">std/sys/process/capture.blood ↗</a></div>

```blood sig
pub fn std.sys.IoChild.read_stderr_some(mut c: std.sys.IoChild, mut into: std.bytes.Bytes) -> u64 fails { std.sys.IoError }
```

Reads once from `c`'s `stderr` pipe, appending raw bytes onto `into` (flushing any bytes
already buffered first). Returns `0` at EOF or when `stderr` was not separately captured (for
example when merged with `Stream.MergeStdout`). Drains any open `stdout` pipe while waiting.

<div class="ref-item" id="std-sys-IoChild-read_stderr_within" data-of="std.sys.IoChild"><a class="ref-name" href="#std-sys-IoChild-read_stderr_within">std.sys.IoChild.read_stderr_within</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/process/capture.blood#L584" target="_blank" rel="noopener" title="std.sys.IoChild.read_stderr_within on GitHub">std/sys/process/capture.blood ↗</a></div>

```blood sig
pub fn std.sys.IoChild.read_stderr_within(mut c: std.sys.IoChild, mut into: std.bytes.Bytes, timeout_ns: u64) -> u64 fails { std.sys.IoError }
```

Like [`std.sys.IoChild.read_stderr_some`](std-sys.html#std-sys-IoChild-read_stderr_some), waiting at most `timeout_ns` (also bounded by
`cmd.timeout_ns`). Zero polls once. Fails `IoKind.TimedOut` on timeout (leaving `into`
unchanged and all pipes open), fails `EINTR` early if the calling task scope is cancelled, and
returns `0` at EOF. When `stdout` is not open, delegates directly to [`std.sys.read_fd_within`](std-sys.html#std-sys-read_fd_within).

<div class="ref-item" id="std-sys-IoChild-read_stdout_some" data-of="std.sys.IoChild"><a class="ref-name" href="#std-sys-IoChild-read_stdout_some">std.sys.IoChild.read_stdout_some</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/process/capture.blood#L561" target="_blank" rel="noopener" title="std.sys.IoChild.read_stdout_some on GitHub">std/sys/process/capture.blood ↗</a></div>

```blood sig
pub fn std.sys.IoChild.read_stdout_some(mut c: std.sys.IoChild, mut into: std.bytes.Bytes) -> u64 fails { std.sys.IoError }
```

Reads once from `c`'s `stdout` pipe, appending raw bytes onto `into` (flushing any bytes
already buffered during an earlier write or sibling read first). Returns `0` at EOF or when
`stdout` was not captured. Drains any open `stderr` pipe while waiting to prevent deadlock.

<div class="ref-item" id="std-sys-IoChild-read_stdout_within" data-of="std.sys.IoChild"><a class="ref-name" href="#std-sys-IoChild-read_stdout_within">std.sys.IoChild.read_stdout_within</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/process/capture.blood#L569" target="_blank" rel="noopener" title="std.sys.IoChild.read_stdout_within on GitHub">std/sys/process/capture.blood ↗</a></div>

```blood sig
pub fn std.sys.IoChild.read_stdout_within(mut c: std.sys.IoChild, mut into: std.bytes.Bytes, timeout_ns: u64) -> u64 fails { std.sys.IoError }
```

Like [`std.sys.IoChild.read_stdout_some`](std-sys.html#std-sys-IoChild-read_stdout_some), waiting at most `timeout_ns` (also bounded by
`cmd.timeout_ns`). Zero polls once. Fails `IoKind.TimedOut` on timeout (leaving `into`
unchanged and all pipes open), fails `EINTR` early if the calling task scope is cancelled, and
returns `0` at EOF. When `stderr` is not open, delegates directly to [`std.sys.read_fd_within`](std-sys.html#std-sys-read_fd_within).

<div class="ref-item" id="std-sys-IoChild-try_wait" data-of="std.sys.IoChild"><a class="ref-name" href="#std-sys-IoChild-try_wait">std.sys.IoChild.try_wait</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/process/capture.blood#L591" target="_blank" rel="noopener" title="std.sys.IoChild.try_wait on GitHub">std/sys/process/capture.blood ↗</a></div>

```blood sig
pub fn std.sys.IoChild.try_wait(mut c: std.sys.IoChild) -> std.Option<std.sys.Exit> fails { std.sys.IoError }
```

Polls whether `c` has exited without blocking and without closing `stdin`, `stdout`, or
`stderr`. Returns `Some(exit)` once the child has exited (caching the exit status so repeated
calls and the eventual consuming close return the same status), or `None` while still running.

<div class="ref-item" id="std-sys-IoChild-wait" data-of="std.sys.IoChild"><a class="ref-name" href="#std-sys-IoChild-wait">std.sys.IoChild.wait</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/process/capture.blood#L681" target="_blank" rel="noopener" title="std.sys.IoChild.wait on GitHub">std/sys/process/capture.blood ↗</a></div>

```blood sig
pub fn std.sys.IoChild.wait(move c: std.sys.IoChild) -> std.sys.Exit needs { std.sys.Process } fails { std.sys.IoError }
```

Waits for `c` to exit while keeping `stdin` open (discarding unread captured `stdout`/`stderr`
so the child cannot stall on a full pipe), then closes all pipes, restores the scoped `SIGPIPE`
guard, and returns its [`std.sys.Exit`](std-sys.html#std-sys-Exit). If `cmd.timeout_ns` expires or the calling task scope
is cancelled, kills and reaps `c` before failing (`IoKind.TimedOut` or `EINTR`).

<div class="ref-item" id="std-sys-IoChild-wait_within" data-of="std.sys.IoChild"><a class="ref-name" href="#std-sys-IoChild-wait_within">std.sys.IoChild.wait_within</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/process/capture.blood#L608" target="_blank" rel="noopener" title="std.sys.IoChild.wait_within on GitHub">std/sys/process/capture.blood ↗</a></div>

```blood sig
pub fn std.sys.IoChild.wait_within(mut c: std.sys.IoChild, timeout_ns: u64) -> std.Option<std.sys.Exit> fails { std.sys.IoError }
```

Waits up to `timeout_ns` for `c` to exit while keeping `stdin` open and without consuming `c`.
Drains any ready bytes from captured `stdout`/`stderr` pipes into `c`'s internal buffers so a
child writing before exit cannot deadlock (subsequent reads and `close` return those bytes).
Returns `Some(exit)` once exited, or `None` if still running after `timeout_ns` (or if the
calling task scope is cancelled). Fails `IoKind.TimedOut` if `cmd.timeout_ns` expires.

<div class="ref-item" id="std-sys-IoChild-write_all" data-of="std.sys.IoChild"><a class="ref-name" href="#std-sys-IoChild-write_all">std.sys.IoChild.write_all</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/process/capture.blood#L493" target="_blank" rel="noopener" title="std.sys.IoChild.write_all on GitHub">std/sys/process/capture.blood ↗</a></div>

```blood sig
pub fn std.sys.IoChild.write_all(mut c: std.sys.IoChild, bytes: [u8]) fails { std.sys.IoError }
```

Streams all of `bytes` into `c`'s `stdin` pipe, interleaving non-blocking drains of any
captured `stdout`/`stderr` pipes whenever `stdin` fills so bidirectional children never
deadlock. Retries `EINTR`, fails `IoKind.BrokenPipe` when `stdin` is unpiped, closed, or the
child closed its read end (without raising `SIGPIPE` on POSIX), fails `IoKind.TimedOut` when
`cmd.timeout_ns` expires, and fails `EINTR` early if the calling task scope is cancelled.

<div class="ref-item" id="std-sys-IoChild-write_some" data-of="std.sys.IoChild"><a class="ref-name" href="#std-sys-IoChild-write_some">std.sys.IoChild.write_some</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/process/capture.blood#L518" target="_blank" rel="noopener" title="std.sys.IoChild.write_some on GitHub">std/sys/process/capture.blood ↗</a></div>

```blood sig
pub fn std.sys.IoChild.write_some(mut c: std.sys.IoChild, bytes: [u8]) -> u64 fails { std.sys.IoError }
```

Performs a single non-blocking write attempt to `c`'s `stdin` pipe on POSIX, returning the
number of bytes accepted (`0` when `bytes` is empty). Retries `EINTR`, fails
`IoKind.WouldBlock` when the pipe buffer is full, and fails `IoKind.BrokenPipe` when `stdin` is
unpiped, closed, or its reader exited. On Windows, writes up to one overlapped pipe chunk.

</div>

<div class="ref-item" id="std-sys-IoDetachError"><a class="ref-name" href="#std-sys-IoDetachError">std.sys.IoDetachError</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/process/capture.blood#L765" target="_blank" rel="noopener" title="std.sys.IoDetachError on GitHub">std/sys/process/capture.blood ↗</a></div>

```blood sig
pub struct std.sys.IoDetachError { child: IoChild, error: IoError }
```

Returned by [`std.sys.IoChild.detach`](std-sys.html#std-sys-IoChild-detach) when clearing `JOB_OBJECT_LIMIT_KILL_ON_JOB_CLOSE` on a
Windows grouped handle fails, returning the untouched linear `child` alongside the `error` so
the caller can call `abort`, `wait`, or retry without leaking the handle.

<div class="ref-item" id="std-sys-IoError"><a class="ref-name" href="#std-sys-IoError">std.sys.IoError</a><a class="ref-of" href="#of-std-sys-IoError">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys.blood#L222" target="_blank" rel="noopener" title="std.sys.IoError on GitHub">std/sys.blood ↗</a></div>

```blood sig
pub struct std.sys.IoError { kind: IoKind, path: str }
```

A failed file, process or network operation: why it failed, and the path, program or address
it named.

<div class="ref-members" id="of-std-sys-IoError">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-sys-IoError-is_interrupted" data-of="std.sys.IoError"><a class="ref-name" href="#std-sys-IoError-is_interrupted">std.sys.IoError.is_interrupted</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/host.blood#L437" target="_blank" rel="noopener" title="std.sys.IoError.is_interrupted on GitHub">std/sys/host.blood ↗</a></div>

```blood sig
pub fn std.sys.IoError.is_interrupted(e: std.sys.IoError) -> bool
```

True when `e` failed with an interrupted system call (`IoKind.Other { code: std.os.EINTR }`).

<div class="ref-item" id="std-sys-IoError-with_path" data-of="std.sys.IoError"><a class="ref-name" href="#std-sys-IoError-with_path">std.sys.IoError.with_path</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/host.blood#L419" target="_blank" rel="noopener" title="std.sys.IoError.with_path on GitHub">std/sys/host.blood ↗</a></div>

```blood sig
pub fn std.sys.IoError.with_path(e: std.sys.IoError, label: str) -> std.sys.IoError
```

`e` labelled with `label` when it names no path yet, so a stream or file the caller asked
about is named at the boundary while an error that already says where it failed keeps its
path.

</div>

<div class="ref-item" id="std-sys-Ipv4Addr"><a class="ref-name" href="#std-sys-Ipv4Addr">std.sys.Ipv4Addr</a><a class="ref-of" href="#of-std-sys-Ipv4Addr">7 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/ip.blood#L14" target="_blank" rel="noopener" title="std.sys.Ipv4Addr on GitHub">std/sys/ip.blood ↗</a></div>

```blood sig
pub struct std.sys.Ipv4Addr { addr: u32 }
```

An IPv4 address stored with its first octet in the most significant byte
(`0x7f00_0001` is `127.0.0.1`, matching [`std.sys.Net`](std-sys.html#std-sys-Net)).

<div class="ref-members" id="of-std-sys-Ipv4Addr">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-sys-Ipv4Addr-bits" data-of="std.sys.Ipv4Addr"><a class="ref-name" href="#std-sys-Ipv4Addr-bits">std.sys.Ipv4Addr.bits</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/ip.blood#L161" target="_blank" rel="noopener" title="std.sys.Ipv4Addr.bits on GitHub">std/sys/ip.blood ↗</a></div>

```blood sig
pub fn std.sys.Ipv4Addr.bits(ip: std.sys.Ipv4Addr) -> u32
```

Returns the host-order integer with the first octet in the top byte (`0x7f00_0001` is `127.0.0.1`).

<div class="ref-item" id="std-sys-Ipv4Addr-from_bits" data-of="std.sys.Ipv4Addr"><a class="ref-name" href="#std-sys-Ipv4Addr-from_bits">std.sys.Ipv4Addr.from_bits</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/ip.blood#L156" target="_blank" rel="noopener" title="std.sys.Ipv4Addr.from_bits on GitHub">std/sys/ip.blood ↗</a></div>

```blood sig
pub fn std.sys.Ipv4Addr.from_bits(bits: u32) -> std.sys.Ipv4Addr
```

Builds an IPv4 address from a host-order integer with the first octet in the top byte (`0x7f00_0001` is `127.0.0.1`).

<div class="ref-item" id="std-sys-Ipv4Addr-from_octets" data-of="std.sys.Ipv4Addr"><a class="ref-name" href="#std-sys-Ipv4Addr-from_octets">std.sys.Ipv4Addr.from_octets</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/ip.blood#L166" target="_blank" rel="noopener" title="std.sys.Ipv4Addr.from_octets on GitHub">std/sys/ip.blood ↗</a></div>

```blood sig
pub fn std.sys.Ipv4Addr.from_octets(octets: [u8; 4]) -> std.sys.Ipv4Addr
```

Builds an IPv4 address from four network-order octets (`[127, 0, 0, 1]`).

<div class="ref-item" id="std-sys-Ipv4Addr-octets" data-of="std.sys.Ipv4Addr"><a class="ref-name" href="#std-sys-Ipv4Addr-octets">std.sys.Ipv4Addr.octets</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/ip.blood#L171" target="_blank" rel="noopener" title="std.sys.Ipv4Addr.octets on GitHub">std/sys/ip.blood ↗</a></div>

```blood sig
pub fn std.sys.Ipv4Addr.octets(ip: std.sys.Ipv4Addr) -> [u8; 4]
```

Returns the four network-order octets of `ip`.

<div class="ref-item" id="std-sys-Ipv4Addr-parse" data-of="std.sys.Ipv4Addr"><a class="ref-name" href="#std-sys-Ipv4Addr-parse">std.sys.Ipv4Addr.parse</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/ip.blood#L500" target="_blank" rel="noopener" title="std.sys.Ipv4Addr.parse on GitHub">std/sys/ip.blood ↗</a></div>

```blood sig
pub fn std.sys.Ipv4Addr.parse(s: str) -> std.sys.Ipv4Addr fails { std.Malformed }
```

Parses a strict bare dotted-quad IPv4 literal (`0..=255`, four octets, no leading
zeros, signs, whitespace, brackets, port, or CIDR suffix).

<div class="ref-item" id="std-sys-Ipv4Addr-parse_bytes" data-of="std.sys.Ipv4Addr"><a class="ref-name" href="#std-sys-Ipv4Addr-parse_bytes">std.sys.Ipv4Addr.parse_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/ip.blood#L494" target="_blank" rel="noopener" title="std.sys.Ipv4Addr.parse_bytes on GitHub">std/sys/ip.blood ↗</a></div>

```blood sig
pub fn std.sys.Ipv4Addr.parse_bytes(bs: [u8]) -> std.sys.Ipv4Addr fails { std.Malformed }
```

Parses a strict bare dotted-quad IPv4 literal from raw bytes (`0..=255`, four octets,
no leading zeros, signs, whitespace, brackets, port, or CIDR suffix).

<div class="ref-item" id="std-sys-Ipv4Addr-text" data-of="std.sys.Ipv4Addr"><a class="ref-name" href="#std-sys-Ipv4Addr-text">std.sys.Ipv4Addr.text</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/ip.blood#L177" target="_blank" rel="noopener" title="std.sys.Ipv4Addr.text on GitHub">std/sys/ip.blood ↗</a></div>

```blood sig
pub fn std.sys.Ipv4Addr.text(ip: std.sys.Ipv4Addr) -> str
```

Formats `ip` in canonical dotted-quad text (matching [`std.sys.format_ipv4`](std-sys.html#std-sys-format_ipv4)).

</div>

<div class="ref-item" id="std-sys-Ipv6Addr"><a class="ref-name" href="#std-sys-Ipv6Addr">std.sys.Ipv6Addr</a><a class="ref-of" href="#of-std-sys-Ipv6Addr">5 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/ip.blood#L27" target="_blank" rel="noopener" title="std.sys.Ipv6Addr on GitHub">std/sys/ip.blood ↗</a></div>

```blood sig
pub struct std.sys.Ipv6Addr { hi: u64, lo: u64 }
```

An IPv6 address stored as two 64-bit words, high word first, so derived `Ord` matches
the lexicographic order of its 16 network-order bytes.

<div class="ref-members" id="of-std-sys-Ipv6Addr">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-sys-Ipv6Addr-from_octets" data-of="std.sys.Ipv6Addr"><a class="ref-name" href="#std-sys-Ipv6Addr-from_octets">std.sys.Ipv6Addr.from_octets</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/ip.blood#L194" target="_blank" rel="noopener" title="std.sys.Ipv6Addr.from_octets on GitHub">std/sys/ip.blood ↗</a></div>

```blood sig
pub fn std.sys.Ipv6Addr.from_octets(bytes: [u8; 16]) -> std.sys.Ipv6Addr
```

Builds an IPv6 address from sixteen network-order bytes.

<div class="ref-item" id="std-sys-Ipv6Addr-octets" data-of="std.sys.Ipv6Addr"><a class="ref-name" href="#std-sys-Ipv6Addr-octets">std.sys.Ipv6Addr.octets</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/ip.blood#L199" target="_blank" rel="noopener" title="std.sys.Ipv6Addr.octets on GitHub">std/sys/ip.blood ↗</a></div>

```blood sig
pub fn std.sys.Ipv6Addr.octets(ip: std.sys.Ipv6Addr) -> [u8; 16]
```

Returns the sixteen network-order bytes of `ip`.

<div class="ref-item" id="std-sys-Ipv6Addr-parse" data-of="std.sys.Ipv6Addr"><a class="ref-name" href="#std-sys-Ipv6Addr-parse">std.sys.Ipv6Addr.parse</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/ip.blood#L518" target="_blank" rel="noopener" title="std.sys.Ipv6Addr.parse on GitHub">std/sys/ip.blood ↗</a></div>

```blood sig
pub fn std.sys.Ipv6Addr.parse(s: str) -> std.sys.Ipv6Addr fails { std.Malformed }
```

Parses a strict bare RFC 4291 IPv6 literal (1–8 hex groups of 1–4 digits in either
case, at most one `::` eliding at least one group, optional embedded dotted-quad IPv4
suffix). Rejects brackets, zone IDs, ports, CIDR suffixes, whitespace, and non-ASCII.

<div class="ref-item" id="std-sys-Ipv6Addr-parse_bytes" data-of="std.sys.Ipv6Addr"><a class="ref-name" href="#std-sys-Ipv6Addr-parse_bytes">std.sys.Ipv6Addr.parse_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/ip.blood#L509" target="_blank" rel="noopener" title="std.sys.Ipv6Addr.parse_bytes on GitHub">std/sys/ip.blood ↗</a></div>

```blood sig
pub fn std.sys.Ipv6Addr.parse_bytes(bs: [u8]) -> std.sys.Ipv6Addr fails { std.Malformed }
```

Parses a strict bare RFC 4291 IPv6 literal from raw bytes (1–8 hex groups of 1–4
digits in either case, at most one `::` eliding at least one group, optional embedded
dotted-quad IPv4 suffix). Rejects brackets, zone IDs, ports, CIDR suffixes, whitespace,
and non-ASCII bytes.

<div class="ref-item" id="std-sys-Ipv6Addr-text" data-of="std.sys.Ipv6Addr"><a class="ref-name" href="#std-sys-Ipv6Addr-text">std.sys.Ipv6Addr.text</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/ip.blood#L206" target="_blank" rel="noopener" title="std.sys.Ipv6Addr.text on GitHub">std/sys/ip.blood ↗</a></div>

```blood sig
pub fn std.sys.Ipv6Addr.text(ip: std.sys.Ipv6Addr) -> str
```

Formats `ip` in canonical RFC 5952 text (matching [`std.sys.format_ipv6`](std-sys.html#std-sys-format_ipv6)).

</div>

<div class="ref-item" id="std-sys-LinuxWatchAdd"><a class="ref-name" href="#std-sys-LinuxWatchAdd">std.sys.LinuxWatchAdd</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/watch.blood#L184" target="_blank" rel="noopener" title="std.sys.LinuxWatchAdd on GitHub">std/sys/pal/watch.blood ↗</a></div>

```blood sig
pub struct std.sys.LinuxWatchAdd { wd: i32, kind: LinuxWatchAddKind }
```

Result of one checked Linux `inotify_add_watch` call. `wd` is non-negative only when `kind` is
`Created`, `Existing`, or `ExistingUnpinned`.

<div class="ref-item" id="std-sys-LinuxWatchGuard"><a class="ref-name" href="#std-sys-LinuxWatchGuard">std.sys.LinuxWatchGuard</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/watch.blood#L142" target="_blank" rel="noopener" title="std.sys.LinuxWatchGuard on GitHub">std/sys/pal/watch.blood ↗</a></div>

```blood sig
pub struct std.sys.LinuxWatchGuard { fd: i32, token: u64 }
```

Private `epoll` sentinel watching one Linux watcher's `ifd` (tagged `token`) and `ep`
(tagged `token ^ 1`), verifying exact open file description ownership instead of shared
`anon_inodefs` `(st_ino, st_mode)` metadata.

<div class="ref-item" id="std-sys-LinuxWatchHandles"><a class="ref-name" href="#std-sys-LinuxWatchHandles">std.sys.LinuxWatchHandles</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/watch.blood#L133" target="_blank" rel="noopener" title="std.sys.LinuxWatchHandles on GitHub">std/sys/pal/watch.blood ↗</a></div>

```blood sig
pub struct std.sys.LinuxWatchHandles { ifd: i32, ep: i32 }
```

Opened Linux watcher descriptors (`inotify` fd and `epoll` fd).

<div class="ref-item" id="std-sys-LinuxWatchHandoff"><a class="ref-name" href="#std-sys-LinuxWatchHandoff">std.sys.LinuxWatchHandoff</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/watch.blood#L212" target="_blank" rel="noopener" title="std.sys.LinuxWatchHandoff on GitHub">std/sys/pal/watch.blood ↗</a></div>

```blood sig
pub struct std.sys.LinuxWatchHandoff { wd: i32, pin_fd: i32, kind: LinuxWatchHandoffKind }
```

Result of [`std.sys.pal_watch_linux_handoff_watch`](std-sys.html#std-sys-pal_watch_linux_handoff_watch). `wd` is non-negative only for
`Transferred`; `pin_fd` is non-negative only for `Pinned` and must be closed by the caller.

<div class="ref-item" id="std-sys-ListenOptions"><a class="ref-name" href="#std-sys-ListenOptions">std.sys.ListenOptions</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/net.blood#L1097" target="_blank" rel="noopener" title="std.sys.ListenOptions on GitHub">std/sys/net.blood ↗</a></div>

```blood sig
pub struct std.sys.ListenOptions { reuse_addr: bool, reuse_port: bool, backlog: i32, v6_only: std.Option<bool> }
```

Listener bind options for [`std.sys.Net.listen`](std-sys.html#std-sys-Net-listen).

- `v6_only: std.Option<bool>`: `IPV6_V6ONLY` for an IPv6 listener: `None` leaves the host kernel's default unchanged, `Some(true)` restricts it to IPv6, and `Some(false)` asks for dual-stack. A layer that cannot honour a requested value fails `std.os.ENOTSUP`; requesting any value for an IPv4 address fails `std.os.ENOTSUP`.

<div class="ref-item" id="std-sys-NativeFileFd"><a class="ref-name" href="#std-sys-NativeFileFd">std.sys.NativeFileFd</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs.blood#L101" target="_blank" rel="noopener" title="std.sys.NativeFileFd on GitHub">std/sys/fs.blood ↗</a></div>

```blood sig
pub struct std.sys.NativeFileFd
```

Opaque witness that an open file is a real host descriptor handled by [`std.sys.SystemFs`](std-sys.html#std-sys-SystemFs).
Its `priv` field stays sealed to `std.sys`, so callers outside cannot forge a witness for a
virtual [`std.sys.MemFs`](std-test.html#std-sys-MemFs) or [`std.sys.SimFs`](std-sim.html#std-sys-SimFs) descriptor and bypass [`std.sys.Fs.native_fd`](std-sys.html#std-sys-Fs-native_fd);
the witness keeps the same borrow lifetime as the open `Fd` it was issued from.

<div class="ref-item" id="std-sys-NativeSocketFd"><a class="ref-name" href="#std-sys-NativeSocketFd">std.sys.NativeSocketFd</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/net.blood#L36" target="_blank" rel="noopener" title="std.sys.NativeSocketFd on GitHub">std/sys/net.blood ↗</a></div>

```blood sig
pub struct std.sys.NativeSocketFd
```

Opaque witness that an open socket is a real host descriptor handled by [`std.sys.Net.Live`](std-sys.html#std-sys-Net-Live),
mirroring [`std.sys.NativeFileFd`](std-sys.html#std-sys-NativeFileFd) (`std.sys.Fs.native_fd`). Its `priv` field stays sealed to
`std`, so callers outside cannot forge a witness for a virtual `std.sys.SimNet` or mock
descriptor; as with `SystemFs.native_fd` and `Net.Live` I/O ops, callers must not mix
raw `std.os.Fd` handles across distinct `Net` layers. The witness keeps the borrow lifetime of
the open `Fd` it was issued from.

<div class="ref-item" id="std-sys-NativeSpawnToken"><a class="ref-name" href="#std-sys-NativeSpawnToken">std.sys.NativeSpawnToken</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys.blood#L471" target="_blank" rel="noopener" title="std.sys.NativeSpawnToken on GitHub">std/sys.blood ↗</a></div>

```blood sig
pub struct std.sys.NativeSpawnToken
```

Sealed, non-copyable, thread-pinned token minted by [`std.sys.SystemProcess`](std-sys.html#std-sys-SystemProcess) to authorize
native OS process spawning and signal-disposition changes in standalone `std.sys` helpers.
Private fields restrict construction to `std.sys` inside `std`, the default layout excludes it
from `@repr(C, union)` and FFI, and `std.Pinned` keeps it `!Portable` and `!Shareable`.

<div class="ref-item" id="std-sys-NativeWatchToken"><a class="ref-name" href="#std-sys-NativeWatchToken">std.sys.NativeWatchToken</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs.blood#L113" target="_blank" rel="noopener" title="std.sys.NativeWatchToken on GitHub">std/sys/fs.blood ↗</a></div>

```blood sig
pub struct std.sys.NativeWatchToken
```

Sealed, non-copyable token minted by [`std.sys.SystemFs`](std-sys.html#std-sys-SystemFs) to authorize the native file watcher.

<div class="ref-item" id="std-sys-Nonzero"><a class="ref-name" href="#std-sys-Nonzero">std.sys.Nonzero</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys.blood#L423" target="_blank" rel="noopener" title="std.sys.Nonzero on GitHub">std/sys.blood ↗</a></div>

```blood sig
pub struct std.sys.Nonzero { output: Output }
```

A child that ran and did not exit zero (`std.sys.Process.run`): how it ended and everything
it said, so the failure keeps the child's whole answer.

<div class="ref-item" id="std-sys-Output"><a class="ref-name" href="#std-sys-Output">std.sys.Output</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys.blood#L407" target="_blank" rel="noopener" title="std.sys.Output on GitHub">std/sys.blood ↗</a></div>

```blood sig
pub struct std.sys.Output { status: Exit, stdout: str, stderr: str, timed_out: bool, elapsed_ms: u64 }
```

What a finished child process produced (`std.sys.Process.run`); a stream not sent to
`Stream.Capture` reads `""`.

- `timed_out: bool`: The child outlived its `RunBudget`, so this run sent it `SIGKILL`: `status` is that signal, not the program's own exit, and a caller that reports timeouts reads this instead of guessing from the signal.
- `elapsed_ms: u64`: The wall milliseconds the child ran, from spawn to reap (`0` for an answer that is no run: a blank or unstarted slot).

<div class="ref-item" id="std-sys-PathEscape"><a class="ref-name" href="#std-sys-PathEscape">std.sys.PathEscape</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/paths.blood#L58" target="_blank" rel="noopener" title="std.sys.PathEscape on GitHub">std/sys/pal/win/paths.blood ↗</a></div>

```blood sig
pub struct std.sys.PathEscape
```

Why `canon_rel_path` failed: the path was absolute, drive-qualified, colon-bearing, or its
`..` segments climbed above the root, so it names something outside the store.

<div class="ref-item" id="std-sys-PipeChild"><a class="ref-name" href="#std-sys-PipeChild">std.sys.PipeChild</a><a class="ref-of" href="#of-std-sys-PipeChild">9 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/process/capture.blood#L14" target="_blank" rel="noopener" title="std.sys.PipeChild on GitHub">std/sys/process/capture.blood ↗</a></div>

```blood sig
pub struct std.sys.PipeChild
```

A running child process with a writable `stdin` pipe (`std.sys.spawn_stdin`).
Structurally linear via `guard` and `sigpipe` (which holds a scoped, reference-counted
`SIG_IGN` while a POSIX `stdin` pipe is open): every handle must be consumed by
`PipeChild.close(move c)`, `PipeChild.close_exit(move c)`, or `PipeChild.abort(move c)`,
leaving zero leaked descriptors, lingering `SIGPIPE` overrides, or zombie processes.

<div class="ref-members" id="of-std-sys-PipeChild">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-sys-PipeChild-abort" data-of="std.sys.PipeChild"><a class="ref-name" href="#std-sys-PipeChild-abort">std.sys.PipeChild.abort</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/process/capture.blood#L210" target="_blank" rel="noopener" title="std.sys.PipeChild.abort on GitHub">std/sys/process/capture.blood ↗</a></div>

```blood sig
pub fn std.sys.PipeChild.abort(move c: std.sys.PipeChild) needs { std.sys.Process }
```

Immediately closes `c`'s pipes, kills its process group via `kill_tree`, and reaps it cleanly.

<div class="ref-item" id="std-sys-PipeChild-close" data-of="std.sys.PipeChild"><a class="ref-name" href="#std-sys-PipeChild-close">std.sys.PipeChild.close</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/process/capture.blood#L162" target="_blank" rel="noopener" title="std.sys.PipeChild.close on GitHub">std/sys/process/capture.blood ↗</a></div>

```blood sig
pub fn std.sys.PipeChild.close(move c: std.sys.PipeChild) -> std.sys.Output needs { std.sys.Process } fails { std.sys.IoError }
```

Closes `c`'s `stdin` pipe, drains remaining captured `stdout`/`stderr`, and reaps the child.

<div class="ref-item" id="std-sys-PipeChild-close_exit" data-of="std.sys.PipeChild"><a class="ref-name" href="#std-sys-PipeChild-close_exit">std.sys.PipeChild.close_exit</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/process/capture.blood#L191" target="_blank" rel="noopener" title="std.sys.PipeChild.close_exit on GitHub">std/sys/process/capture.blood ↗</a></div>

```blood sig
pub fn std.sys.PipeChild.close_exit(move c: std.sys.PipeChild) -> std.sys.Exit needs { std.sys.Process } fails { std.sys.IoError }
```

Closes `c`'s `stdin` pipe, drains any captured streams, reaps the child, and returns its raw
[`std.sys.Exit`](std-sys.html#std-sys-Exit) without decoding output to UTF-8.

<div class="ref-item" id="std-sys-PipeChild-close_stdin" data-of="std.sys.PipeChild"><a class="ref-name" href="#std-sys-PipeChild-close_stdin">std.sys.PipeChild.close_stdin</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/process/capture/pipe_io.blood#L559" target="_blank" rel="noopener" title="std.sys.PipeChild.close_stdin on GitHub">std/sys/process/capture/pipe_io.blood ↗</a></div>

```blood sig
pub fn std.sys.PipeChild.close_stdin(mut c: std.sys.PipeChild) needs { std.sys.Process }
```

Closes `c`'s `stdin` write end to signal EOF to the child while keeping any captured
`stdout`/`stderr` pipes open for streaming reads, and releases `c`'s scoped `SIGPIPE` guard.
Safe to call more than once; subsequent non-empty [`std.sys.PipeChild.write_all`](std-sys.html#std-sys-PipeChild-write_all) calls fail
with `IoKind.BrokenPipe`.

<div class="ref-item" id="std-sys-PipeChild-pid" data-of="std.sys.PipeChild"><a class="ref-name" href="#std-sys-PipeChild-pid">std.sys.PipeChild.pid</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/process/capture/pipe_io.blood#L5" target="_blank" rel="noopener" title="std.sys.PipeChild.pid on GitHub">std/sys/process/capture/pipe_io.blood ↗</a></div>

```blood sig
pub fn std.sys.PipeChild.pid(c: std.sys.PipeChild) -> u32
```

The OS process ID of `c` while running (`0` otherwise).

<div class="ref-item" id="std-sys-PipeChild-read_some" data-of="std.sys.PipeChild"><a class="ref-name" href="#std-sys-PipeChild-read_some">std.sys.PipeChild.read_some</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/process/capture/pipe_io.blood#L532" target="_blank" rel="noopener" title="std.sys.PipeChild.read_some on GitHub">std/sys/process/capture/pipe_io.blood ↗</a></div>

```blood sig
pub fn std.sys.PipeChild.read_some(mut c: std.sys.PipeChild, mut into: std.bytes.Bytes) -> u64 needs { std.sys.Process } fails { std.sys.IoError }
```

Reads once from `c`'s captured `stdout` pipe, appending raw bytes onto `into` (flushing any
bytes already buffered during an earlier [`std.sys.PipeChild.write_all`](std-sys.html#std-sys-PipeChild-write_all) or stderr wait first).
Returns the number of bytes appended, or `0` at end of file (or when `stdout` was not opened
with `Stream.Capture`). While waiting, any captured `stderr` pipe is drained into `c`'s buffer
so a child writing `stderr` before `stdout` cannot deadlock; bytes read here are not repeated
by [`std.sys.PipeChild.close`](std-sys.html#std-sys-PipeChild-close). Retries `EINTR` on POSIX and honors any `Command` timeout with
`IoKind.TimedOut`. Does not decode UTF-8.

<div class="ref-item" id="std-sys-PipeChild-read_stderr_some" data-of="std.sys.PipeChild"><a class="ref-name" href="#std-sys-PipeChild-read_stderr_some">std.sys.PipeChild.read_stderr_some</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/process/capture/pipe_io.blood#L551" target="_blank" rel="noopener" title="std.sys.PipeChild.read_stderr_some on GitHub">std/sys/process/capture/pipe_io.blood ↗</a></div>

```blood sig
pub fn std.sys.PipeChild.read_stderr_some(mut c: std.sys.PipeChild, mut into: std.bytes.Bytes) -> u64 needs { std.sys.Process } fails { std.sys.IoError }
```

Reads once from `c`'s captured `stderr` pipe, appending raw bytes onto `into` (flushing any
bytes already buffered during an earlier [`std.sys.PipeChild.write_all`](std-sys.html#std-sys-PipeChild-write_all) or stdout wait first).
Returns the number of bytes appended, or `0` at end of file (or when `stderr` was not opened
with `Stream.Capture`). While waiting, any captured `stdout` pipe is drained into `c`'s buffer
so a child writing `stdout` before `stderr` cannot deadlock; bytes read here are not repeated
by [`std.sys.PipeChild.close`](std-sys.html#std-sys-PipeChild-close). Retries `EINTR` on POSIX and honors any `Command` timeout with
`IoKind.TimedOut`. Does not decode UTF-8.

<div class="ref-item" id="std-sys-PipeChild-read_within" data-of="std.sys.PipeChild"><a class="ref-name" href="#std-sys-PipeChild-read_within">std.sys.PipeChild.read_within</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/process/capture/pipe_io.blood#L540" target="_blank" rel="noopener" title="std.sys.PipeChild.read_within on GitHub">std/sys/process/capture/pipe_io.blood ↗</a></div>

```blood sig
pub fn std.sys.PipeChild.read_within(mut c: std.sys.PipeChild, mut into: std.bytes.Bytes, timeout_ns: u64) -> u64 needs { std.sys.Process } fails { std.sys.IoError }
```

Like [`std.sys.PipeChild.read_some`](std-sys.html#std-sys-PipeChild-read_some), but waits at most `timeout_ns` for `stdout` (also bounded
by any `Command` timeout). Zero polls once. A timeout fails with `IoKind.TimedOut`, leaving
`into` unchanged and the child and its pipes open for subsequent reads or writes. A successful
zero-byte read means end of file.

<div class="ref-item" id="std-sys-PipeChild-write_all" data-of="std.sys.PipeChild"><a class="ref-name" href="#std-sys-PipeChild-write_all">std.sys.PipeChild.write_all</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/process/capture/pipe_io.blood#L83" target="_blank" rel="noopener" title="std.sys.PipeChild.write_all on GitHub">std/sys/process/capture/pipe_io.blood ↗</a></div>

```blood sig
pub fn std.sys.PipeChild.write_all(mut c: std.sys.PipeChild, bytes: [u8]) needs { std.sys.Process } fails { std.sys.IoError }
```

Streams all of `bytes` into `c`'s `stdin` pipe, interleaving non-blocking drains of any
captured `stdout`/`stderr` pipes whenever `stdin` fills so bidirectional filters never deadlock.
Fails `IoKind.BrokenPipe` on non-empty `bytes` when `stdin` is closed or the child has closed
its read end, without raising `SIGPIPE` on POSIX (while `stdin` stays open, `c` holds a scoped
[`std.sys.SigpipeGuard`](std-sys.html#std-sys-SigpipeGuard)). Empty `bytes` return immediately without writing.

</div>

<div class="ref-item" id="std-sys-PipeEnds"><a class="ref-name" href="#std-sys-PipeEnds">std.sys.PipeEnds</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/process.blood#L114" target="_blank" rel="noopener" title="std.sys.PipeEnds on GitHub">std/sys/process.blood ↗</a></div>

```blood sig
pub struct std.sys.PipeEnds { read: PipeEnd, write: PipeEnd }
```

Both ends of one captured pipe as this run owns them, each `Open` until it is closed.

<div class="ref-item" id="std-sys-PipePair"><a class="ref-name" href="#std-sys-PipePair">std.sys.PipePair</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/process.blood#L99" target="_blank" rel="noopener" title="std.sys.PipePair on GitHub">std/sys/process.blood ↗</a></div>

```blood sig
pub struct std.sys.PipePair { read: i32, write: i32 }
```

Both ends of one pipe as `pipe` writes them.

<div class="ref-item" id="std-sys-Poller"><a class="ref-name" href="#std-sys-Poller">std.sys.Poller</a><a class="ref-of" href="#of-std-sys-Poller">3 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/poll.blood#L210" target="_blank" rel="noopener" title="std.sys.Poller on GitHub">std/sys/poll.blood ↗</a></div>

```blood sig
pub struct std.sys.Poller
```

An owned readiness queue: the kernel's queue descriptor in `fd`, or [`std.sys.MOCK_QUEUE`](std-sys.html#std-sys-MOCK_QUEUE) for
[`std.sys.Poll.Test`](std-sys.html#std-sys-Poll-Test), which keeps its registrations in `regs`. Every op
takes it `mut` and `close` spends it, so one queue has one owner and a handle used after its
close fails. `wake_cell` is allocated lazily on the first [`std.sys.Poller.waker`](std-sys.html#std-sys-Poller-waker) call or the
first blocking wait in a live task scope (`0` otherwise, so a queue that needs neither pays
nothing for it).

<div class="ref-members" id="of-std-sys-Poller">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-sys-Poller-is_system" data-of="std.sys.Poller"><a class="ref-name" href="#std-sys-Poller-is_system">std.sys.Poller.is_system</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/poll.blood#L612" target="_blank" rel="noopener" title="std.sys.Poller.is_system on GitHub">std/sys/poll.blood ↗</a></div>

```blood sig
pub fn std.sys.Poller.is_system(p: std.sys.Poller) -> bool
```

Whether `p` is an open, host-backed readiness queue (an `epoll` or `kqueue` descriptor, or a
live Windows `WSAPoll` queue) opened by [`std.sys.Poll.Live`](std-sys.html#std-sys-Poll-Live). Returns `false` for
[`std.sys.Poll.Test`](std-sys.html#std-sys-Poll-Test) / [`std.sys.test_poller`](std-sys.html#std-sys-test_poller) handles and for any queue after
[`std.sys.Poll.close`](std-sys.html#std-sys-Poll-close).

<div class="ref-item" id="std-sys-Poller-waker" data-of="std.sys.Poller"><a class="ref-name" href="#std-sys-Poller-waker">std.sys.Poller.waker</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/poll.blood#L587" target="_blank" rel="noopener" title="std.sys.Poller.waker on GitHub">std/sys/poll.blood ↗</a></div>

```blood sig
pub fn std.sys.Poller.waker(mut p: std.sys.Poller, token: std.sys.Token) -> std.sys.Waker fails { std.sys.IoError }
```

Lazily attaches a cross-thread wake channel to `p` (`eventfd(0, EFD_NONBLOCK | EFD_CLOEXEC)`
on Linux, `EVFILT_USER` on Darwin, atomic bit on [`std.sys.Poll.Test`](std-sys.html#std-sys-Poll-Test))
delivering `token` from `Poll.wait`, and returns an owned [`std.sys.Waker`](std-sys.html#std-sys-Waker).

Calling again with the same `token` shares the existing wake channel without allocating another
descriptor; calling with a different `token` fails `Exists`; calling on a closed queue fails
`Invalid`.

<div class="ref-item" id="std-sys-Poller-was_interrupted" data-of="std.sys.Poller"><a class="ref-name" href="#std-sys-Poller-was_interrupted">std.sys.Poller.was_interrupted</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/poll.blood#L604" target="_blank" rel="noopener" title="std.sys.Poller.was_interrupted on GitHub">std/sys/poll.blood ↗</a></div>

```blood sig
pub fn std.sys.Poller.was_interrupted(p: std.sys.Poller) -> bool
```

Whether the last [`std.sys.Poll.wait`](std-sys.html#std-sys-Poll-wait) on `p` returned early because a signal interrupted the
kernel wait (`EINTR` / `WSAEINTR`). Starts `false` and is cleared to `false` at the start of
every `wait` and on `close` under [`std.sys.Poll.Live`](std-sys.html#std-sys-Poll-Live) and [`std.sys.Poll.Test`](std-sys.html#std-sys-Poll-Test).

</div>

<div class="ref-item" id="std-sys-PollEvent"><a class="ref-name" href="#std-sys-PollEvent">std.sys.PollEvent</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/poll.blood#L166" target="_blank" rel="noopener" title="std.sys.PollEvent on GitHub">std/sys/poll.blood ↗</a></div>

```blood sig
pub struct std.sys.PollEvent { token: Token, readable: bool, writable: bool, hangup: bool, error: bool }
```

One ready descriptor, as `wait` reports it: its token, and which of the four readinesses it
came back with. A hangup usually reads as `readable` too, because a read of a closed peer
returns `0` at once rather than blocking. With [`std.sys.Poll.Live`](std-sys.html#std-sys-Poll-Live), `error` sets `readable` and
`writable` too, and on macOS one `wait` can return two events for a token, one for reading and
one for writing.

<div class="ref-item" id="std-sys-PollReg"><a class="ref-name" href="#std-sys-PollReg">std.sys.PollReg</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/poll.blood#L197" target="_blank" rel="noopener" title="std.sys.PollReg on GitHub">std/sys/poll.blood ↗</a></div>

```blood sig
pub struct std.sys.PollReg
```

A registration in a mock or Darwin poller. Only the mock supplies its own readiness bits.

<div class="ref-item" id="std-sys-RawCommand"><a class="ref-name" href="#std-sys-RawCommand">std.sys.RawCommand</a><a class="ref-of" href="#of-std-sys-RawCommand">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys.blood#L348" target="_blank" rel="noopener" title="std.sys.RawCommand on GitHub">std/sys.blood ↗</a></div>

```blood sig
pub struct std.sys.RawCommand { argv: std.Vec<std.bytes.Bytes>, cwd: str, env: std.Option<EnvMap>, raw_win_args: std.Option<str> }
```

A command whose words are the OS bytes they are: `argv[0]` names the program, the rest are its
arguments, and `cwd` is the directory it runs in (empty keeps the caller's own). A path the OS
stores as bytes that are not UTF-8 reaches a child through this shape, so no caller has to make
a `str` hold a name a decoder cannot carry. Runs via [`std.sys.run_bytes_batch`](std-sys.html#std-sys-run_bytes_batch), [`std.sys.run_raw_inherit`](std-sys.html#std-sys-run_raw_inherit), [`std.sys.spawn_stdin_raw`](std-sys.html#std-sys-spawn_stdin_raw), and [`std.sys.spawn_stdout_raw`](std-sys.html#std-sys-spawn_stdout_raw).

- `env: std.Option<EnvMap>`: Optional explicit child environment (`None` inherits the host environment; `Some(env)` replaces it without mutating the parent process, preserving raw bytes and duplicate order on POSIX, and requiring valid WTF-8 with first-wins ASCII case-insensitive deduplication on Windows).
- `raw_win_args: std.Option<str>`: Optional raw Windows `CreateProcessW` argument tail appended verbatim after the quoted `program` name without MSVCRT `\\"` escaping (matching `std.sys.Command.raw_win_args`).

<div class="ref-members" id="of-std-sys-RawCommand">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-sys-RawCommand-in_dir" data-of="std.sys.RawCommand"><a class="ref-name" href="#std-sys-RawCommand-in_dir">std.sys.RawCommand.in_dir</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys.blood#L367" target="_blank" rel="noopener" title="std.sys.RawCommand.in_dir on GitHub">std/sys.blood ↗</a></div>

```blood sig
pub fn std.sys.RawCommand.in_dir(mut cmd: std.sys.RawCommand, cwd: str)
```

Sets `cmd`'s own working directory: the process-wide one this run was started in is untouched.

<div class="ref-item" id="std-sys-RawCommand-new" data-of="std.sys.RawCommand"><a class="ref-name" href="#std-sys-RawCommand-new">std.sys.RawCommand.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys.blood#L362" target="_blank" rel="noopener" title="std.sys.RawCommand.new on GitHub">std/sys.blood ↗</a></div>

```blood sig
pub fn std.sys.RawCommand.new(move argv: std.Vec<std.bytes.Bytes>) -> std.sys.RawCommand
```

A `RawCommand` for `argv` with the current working directory.

</div>

<div class="ref-item" id="std-sys-ReadPipeChild"><a class="ref-name" href="#std-sys-ReadPipeChild">std.sys.ReadPipeChild</a><a class="ref-of" href="#of-std-sys-ReadPipeChild">5 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/process/capture/read_pipe.blood#L7" target="_blank" rel="noopener" title="std.sys.ReadPipeChild on GitHub">std/sys/process/capture/read_pipe.blood ↗</a></div>

```blood sig
pub linear struct std.sys.ReadPipeChild
```

A running child process with an owned readable `stdout` byte pipe ([`std.sys.spawn_stdout_raw`](std-sys.html#std-sys-spawn_stdout_raw)).
Linear: consume every handle with [`std.sys.ReadPipeChild.close`](std-sys.html#std-sys-ReadPipeChild-close) or
[`std.sys.ReadPipeChild.abort`](std-sys.html#std-sys-ReadPipeChild-abort).

<div class="ref-members" id="of-std-sys-ReadPipeChild">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-sys-ReadPipeChild-abort" data-of="std.sys.ReadPipeChild"><a class="ref-name" href="#std-sys-ReadPipeChild-abort">std.sys.ReadPipeChild.abort</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/process/capture/read_pipe.blood#L156" target="_blank" rel="noopener" title="std.sys.ReadPipeChild.abort on GitHub">std/sys/process/capture/read_pipe.blood ↗</a></div>

```blood sig
pub fn std.sys.ReadPipeChild.abort(move c: std.sys.ReadPipeChild) needs { std.sys.Process }
```

Immediately closes `c`'s `stdout` pipe, terminates the child (or its process group when
`own_group` was set), and reaps it without hanging.

<div class="ref-item" id="std-sys-ReadPipeChild-close" data-of="std.sys.ReadPipeChild"><a class="ref-name" href="#std-sys-ReadPipeChild-close">std.sys.ReadPipeChild.close</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/process/capture/read_pipe.blood#L140" target="_blank" rel="noopener" title="std.sys.ReadPipeChild.close on GitHub">std/sys/process/capture/read_pipe.blood ↗</a></div>

```blood sig
pub fn std.sys.ReadPipeChild.close(move c: std.sys.ReadPipeChild) -> std.sys.Exit needs { std.sys.Process } fails { std.sys.IoError }
```

Closes `c`'s `stdout` read pipe (cancelling and draining any in-flight overlapped read on
Windows), waits for the child to exit, and returns its [`std.sys.Exit`](std-sys.html#std-sys-Exit).

<div class="ref-item" id="std-sys-ReadPipeChild-pid" data-of="std.sys.ReadPipeChild"><a class="ref-name" href="#std-sys-ReadPipeChild-pid">std.sys.ReadPipeChild.pid</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/read_pipe.blood#L5" target="_blank" rel="noopener" title="std.sys.ReadPipeChild.pid on GitHub">std/sys/read_pipe.blood ↗</a></div>

```blood sig
pub fn std.sys.ReadPipeChild.pid(c: std.sys.ReadPipeChild) -> u32
```

The child's OS process ID, or zero when there is no active child.

<div class="ref-item" id="std-sys-ReadPipeChild-read_some" data-of="std.sys.ReadPipeChild"><a class="ref-name" href="#std-sys-ReadPipeChild-read_some">std.sys.ReadPipeChild.read_some</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/process/capture/read_pipe.blood#L83" target="_blank" rel="noopener" title="std.sys.ReadPipeChild.read_some on GitHub">std/sys/process/capture/read_pipe.blood ↗</a></div>

```blood sig
pub fn std.sys.ReadPipeChild.read_some(mut c: std.sys.ReadPipeChild, mut into: std.bytes.Bytes) -> u64 needs { std.sys.Process } fails { std.sys.IoError }
```

Reads once from `c`'s `stdout` pipe, appending raw bytes onto `into`. Returns the number of
bytes appended, or `0` at end of file. Retries `EINTR` on POSIX; does not decode UTF-8.

<div class="ref-item" id="std-sys-ReadPipeChild-read_within" data-of="std.sys.ReadPipeChild"><a class="ref-name" href="#std-sys-ReadPipeChild-read_within">std.sys.ReadPipeChild.read_within</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/read_pipe.blood#L102" target="_blank" rel="noopener" title="std.sys.ReadPipeChild.read_within on GitHub">std/sys/read_pipe.blood ↗</a></div>

```blood sig
pub fn std.sys.ReadPipeChild.read_within(mut c: std.sys.ReadPipeChild, mut into: std.bytes.Bytes, timeout_ns: u64) -> u64 needs { std.sys.Process } fails { std.sys.IoError }
```

Like [`std.sys.ReadPipeChild.read_some`](std-sys.html#std-sys-ReadPipeChild-read_some), but waits at most `timeout_ns` for stdout.
Zero polls once. A timeout fails with `IoKind.TimedOut`, leaving the buffer unchanged
and the pipe open for the next read. A successful zero-byte read means EOF.

</div>

<div class="ref-item" id="std-sys-ReadySet"><a class="ref-name" href="#std-sys-ReadySet">std.sys.ReadySet</a><a class="ref-of" href="#of-std-sys-ReadySet">7 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/poll.blood#L121" target="_blank" rel="noopener" title="std.sys.ReadySet on GitHub">std/sys/poll.blood ↗</a></div>

```blood sig
pub struct std.sys.ReadySet
```

Which readiness conditions a [`std.sys.PollReg`](std-sys.html#std-sys-PollReg) reports:
`std.sys.ReadySet.of(.Readable).with(.Hangup)`.

<div class="ref-members" id="of-std-sys-ReadySet">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-sys-ReadySet-contains" data-of="std.sys.ReadySet"><a class="ref-name" href="#std-sys-ReadySet-contains">std.sys.ReadySet.contains</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/poll.blood#L141" target="_blank" rel="noopener" title="std.sys.ReadySet.contains on GitHub">std/sys/poll.blood ↗</a></div>

```blood sig
pub fn std.sys.ReadySet.contains(r: std.sys.ReadySet, flag: std.sys.Ready) -> bool
```

Whether `r` reports `flag`.

<div class="ref-item" id="std-sys-ReadySet-empty" data-of="std.sys.ReadySet"><a class="ref-name" href="#std-sys-ReadySet-empty">std.sys.ReadySet.empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/poll.blood#L126" target="_blank" rel="noopener" title="std.sys.ReadySet.empty on GitHub">std/sys/poll.blood ↗</a></div>

```blood sig
pub fn std.sys.ReadySet.empty() -> std.sys.ReadySet
```

An empty `ReadySet` reporting nothing.

<div class="ref-item" id="std-sys-ReadySet-intersection" data-of="std.sys.ReadySet"><a class="ref-name" href="#std-sys-ReadySet-intersection">std.sys.ReadySet.intersection</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/poll.blood#L156" target="_blank" rel="noopener" title="std.sys.ReadySet.intersection on GitHub">std/sys/poll.blood ↗</a></div>

```blood sig
pub fn std.sys.ReadySet.intersection(a: std.sys.ReadySet, b: std.sys.ReadySet) -> std.sys.ReadySet
```

Returns the intersection of `a` and `b`.

<div class="ref-item" id="std-sys-ReadySet-is_empty" data-of="std.sys.ReadySet"><a class="ref-name" href="#std-sys-ReadySet-is_empty">std.sys.ReadySet.is_empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/poll.blood#L146" target="_blank" rel="noopener" title="std.sys.ReadySet.is_empty on GitHub">std/sys/poll.blood ↗</a></div>

```blood sig
pub fn std.sys.ReadySet.is_empty(r: std.sys.ReadySet) -> bool
```

Whether `r` reports no flags.

<div class="ref-item" id="std-sys-ReadySet-of" data-of="std.sys.ReadySet"><a class="ref-name" href="#std-sys-ReadySet-of">std.sys.ReadySet.of</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/poll.blood#L131" target="_blank" rel="noopener" title="std.sys.ReadySet.of on GitHub">std/sys/poll.blood ↗</a></div>

```blood sig
pub fn std.sys.ReadySet.of(flag: std.sys.Ready) -> std.sys.ReadySet
```

A `ReadySet` containing only `flag`.

<div class="ref-item" id="std-sys-ReadySet-union" data-of="std.sys.ReadySet"><a class="ref-name" href="#std-sys-ReadySet-union">std.sys.ReadySet.union</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/poll.blood#L151" target="_blank" rel="noopener" title="std.sys.ReadySet.union on GitHub">std/sys/poll.blood ↗</a></div>

```blood sig
pub fn std.sys.ReadySet.union(a: std.sys.ReadySet, b: std.sys.ReadySet) -> std.sys.ReadySet
```

Returns the union of `a` and `b`.

<div class="ref-item" id="std-sys-ReadySet-with" data-of="std.sys.ReadySet"><a class="ref-name" href="#std-sys-ReadySet-with">std.sys.ReadySet.with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/poll.blood#L136" target="_blank" rel="noopener" title="std.sys.ReadySet.with on GitHub">std/sys/poll.blood ↗</a></div>

```blood sig
pub fn std.sys.ReadySet.with(r: std.sys.ReadySet, flag: std.sys.Ready) -> std.sys.ReadySet
```

Returns `r` with `flag` added.

</div>

<div class="ref-item" id="std-sys-RunBudget"><a class="ref-name" href="#std-sys-RunBudget">std.sys.RunBudget</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/process.blood#L438" target="_blank" rel="noopener" title="std.sys.RunBudget on GitHub">std/sys/process.blood ↗</a></div>

```blood sig
pub struct std.sys.RunBudget { started: u64, limit_ns: u64 }
```

A run's budget: the monotonic clock when the child spawned (`started`), and the nanoseconds
it may run for (`limit_ns`, `0` for no limit).

<div class="ref-item" id="std-sys-ShBuilder"><a class="ref-name" href="#std-sys-ShBuilder">std.sys.ShBuilder</a><a class="ref-of" href="#of-std-sys-ShBuilder">5 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/sh.blood#L56" target="_blank" rel="noopener" title="std.sys.ShBuilder on GitHub">std/sys/sh.blood ↗</a></div>

```blood sig
pub struct std.sys.ShBuilder
```

Incremental argv-safe builder producing a [`std.sys.Command`](std-sys.html#std-sys-Command) without invoking a shell.

Empty interpolated values keep their argument slot as `""` so argument arity never shifts.
Consume with [`std.sys.ShBuilder.finish`](std-sys.html#std-sys-ShBuilder-finish) to move `program` and `args` without cloning.

<div class="ref-members" id="of-std-sys-ShBuilder">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-sys-ShBuilder-begin" data-of="std.sys.ShBuilder"><a class="ref-name" href="#std-sys-ShBuilder-begin">std.sys.ShBuilder.begin</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/sh.blood#L80" target="_blank" rel="noopener" title="std.sys.ShBuilder.begin on GitHub">std/sys/sh.blood ↗</a></div>

```blood sig
pub fn std.sys.ShBuilder.begin(holes: u64, static_bytes: u64) -> std.sys.ShBuilder
```

Starts building a [`std.sys.Command`](std-sys.html#std-sys-Command) for `holes` interpolated values and `static_bytes`
bytes of static literal text. Upfront `args` capacity is clamped to 4,096 slots and skipped
when both hints are zero.
Marked `@interpolator` so callers can write tagged strings directly (for example
`std.sys.ShBuilder"git status"?` or `try std.sys.ShBuilder"echo $arg"`).

<div class="ref-item" id="std-sys-ShBuilder-finish" data-of="std.sys.ShBuilder"><a class="ref-name" href="#std-sys-ShBuilder-finish">std.sys.ShBuilder.finish</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/sh.blood#L269" target="_blank" rel="noopener" title="std.sys.ShBuilder.finish on GitHub">std/sys/sh.blood ↗</a></div>

```blood sig
pub fn std.sys.ShBuilder.finish(move b: std.sys.ShBuilder) -> std.sys.Command fails { std.sys.ShError }
```

Consumes `b` and returns a [`std.sys.Command`](std-sys.html#std-sys-Command) with `stdout` and `stderr` set to
`std.sys.Stream.Capture` and `raw_win_args` set to `.None`, moving `program` and `args`
without cloning.

<div class="ref-item" id="std-sys-ShBuilder-lit" data-of="std.sys.ShBuilder"><a class="ref-name" href="#std-sys-ShBuilder-lit">std.sys.ShBuilder.lit</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/sh.blood#L153" target="_blank" rel="noopener" title="std.sys.ShBuilder.lit on GitHub">std/sys/sh.blood ↗</a></div>

```blood sig
pub fn std.sys.ShBuilder.lit(mut b: std.sys.ShBuilder, s: str)
```

Scans and appends one static literal chunk `s` (including empty chunks emitted between
adjacent holes). Splits on unquoted ASCII whitespace, honors `'...'` and `"..."` quoting,
and latches the first error on NUL bytes, unquoted metacharacters, or unsupported escapes.

<div class="ref-item" id="std-sys-ShBuilder-push_str_arg" data-of="std.sys.ShBuilder"><a class="ref-name" href="#std-sys-ShBuilder-push_str_arg">std.sys.ShBuilder.push_str_arg</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/sh.blood#L250" target="_blank" rel="noopener" title="std.sys.ShBuilder.push_str_arg on GitHub">std/sys/sh.blood ↗</a></div>

```blood sig
pub fn std.sys.ShBuilder.push_str_arg(mut b: std.sys.ShBuilder, s: str)
```

Appends `s` verbatim into the active argument without splitting or escape processing.
Latches `std.sys.ShError.EmbeddedNul` if `s` contains `'\0'`, or
`std.sys.ShError.UnsupportedEscape` if the preceding `lit` ended with an open `\` inside
double quotes.

<div class="ref-item" id="std-sys-ShBuilder-val" data-of="std.sys.ShBuilder"><a class="ref-name" href="#std-sys-ShBuilder-val">std.sys.ShBuilder.val</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/sh.blood#L261" target="_blank" rel="noopener" title="std.sys.ShBuilder.val on GitHub">std/sys/sh.blood ↗</a></div>

```blood sig
pub fn std.sys.ShBuilder.val<T: std.sys.ToShArg>(mut b: std.sys.ShBuilder, v: T)
```

Appends one interpolated value `v` verbatim into the active argument via [`std.sys.ToShArg`](std-sys.html#std-sys-ToShArg).

</div>

<div class="ref-item" id="std-sys-SignalWatcher"><a class="ref-name" href="#std-sys-SignalWatcher">std.sys.SignalWatcher</a><a class="ref-of" href="#of-std-sys-SignalWatcher">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/signals.blood#L444" target="_blank" rel="noopener" title="std.sys.SignalWatcher on GitHub">std/sys/signals.blood ↗</a></div>

```blood sig
pub linear struct std.sys.SignalWatcher
```

One owned signal watcher. `fd` owns the kernel descriptor (`Some(Fd)` for a Darwin `kqueue`
or Linux `signalfd`, `None` for a tape watcher), `mask` holds the watched signals as
[`std.sys.Signal.mask_bit`](std-sys.html#std-sys-Signal-mask_bit) bits, `mock_id` is `0` for an OS watcher and `1` or more for
one [`std.sys.Signals.Test`](std-sys.html#std-sys-Signals-Test) made, and `owner_tid` is the Linux thread that opened it, the
only thread whose `sigprocmask` state its close may put back. Every op borrows it and `close`
spends it, so one watcher has one owner and a handle used after its close is refused by the
checker.

<div class="ref-members" id="of-std-sys-SignalWatcher">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-sys-SignalWatcher-close" data-of="std.sys.SignalWatcher"><a class="ref-name" href="#std-sys-SignalWatcher-close">std.sys.SignalWatcher.close</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/signals.blood#L522" target="_blank" rel="noopener" title="std.sys.SignalWatcher.close on GitHub">std/sys/signals.blood ↗</a></div>

```blood sig
pub fn std.sys.SignalWatcher.close(move w: std.sys.SignalWatcher) needs { std.sys.Signals } fails { std.sys.IoError }
```

`w`'s service close, so a caller holding the handle writes `w.close()`.

</div>

<div class="ref-item" id="std-sys-SigpipeGuard"><a class="ref-name" href="#std-sys-SigpipeGuard">std.sys.SigpipeGuard</a><a class="ref-of" href="#of-std-sys-SigpipeGuard">3 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/signals.blood#L603" target="_blank" rel="noopener" title="std.sys.SigpipeGuard on GitHub">std/sys/signals.blood ↗</a></div>

```blood sig
pub linear struct std.sys.SigpipeGuard
```

Linear guard that keeps `SIGPIPE` ignored while live, serialized and reference-counted under the
process-wide signal table lock (which holds the full platform `sigaction` saved on `0 -> 1`).
Only when the `0 -> 1` guard replaced a non-`SIG_IGN` disposition (`owned == true`) does the
final `1 -> 0` [`std.sys.SigpipeGuard.restore`](std-sys.html#std-sys-SigpipeGuard-restore) (or [`std.sys.SigpipeGuard.reraise`](std-sys.html#std-sys-SigpipeGuard-reraise), which also
sends `SIGPIPE` to this process) put the full saved `sigaction` back (preserving an inherited
`SIG_IGN` such as `trap '' PIPE`).

<div class="ref-members" id="of-std-sys-SigpipeGuard">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-sys-SigpipeGuard-owned" data-of="std.sys.SigpipeGuard"><a class="ref-name" href="#std-sys-SigpipeGuard-owned">std.sys.SigpipeGuard.owned</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/signals.blood#L612" target="_blank" rel="noopener" title="std.sys.SigpipeGuard.owned on GitHub">std/sys/signals.blood ↗</a></div>

```blood sig
pub fn std.sys.SigpipeGuard.owned(g: std.sys.SigpipeGuard) -> bool
```

Whether this guard belongs to a `SIG_IGN` installed by `ignore_sigpipe_scoped` (rather than an
inherited `SIG_IGN`, a non-native `Process` layer, or a Windows/WASM no-op). [`std.sys.WatchedSpawn`](std-sys.html#std-sys-WatchedSpawn)
resets `SIGPIPE` to `SIG_DFL` in children while an owning guard is live; callers may also pass
this to `SpawnOptions.reset_sigpipe`.

<div class="ref-item" id="std-sys-SigpipeGuard-reraise" data-of="std.sys.SigpipeGuard"><a class="ref-name" href="#std-sys-SigpipeGuard-reraise">std.sys.SigpipeGuard.reraise</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/signals/sigpipe.blood#L221" target="_blank" rel="noopener" title="std.sys.SigpipeGuard.reraise on GitHub">std/sys/signals/sigpipe.blood ↗</a></div>

```blood sig
pub fn std.sys.SigpipeGuard.reraise(move g: std.sys.SigpipeGuard) needs { std.sys.Process }
```

Restores `g` like [`std.sys.SigpipeGuard.restore`](std-sys.html#std-sys-SigpipeGuard-restore), then sends `SIGPIPE` to this process through `std.sys.Process`,
ignoring delivery errors; dies only if the restored disposition is the default and the signal is unblocked.
Returns when SIGPIPE stays ignored (inherited ignore, another live guard, permanent `Process.ignore_sigpipe()`),
when a handler catches it, it is blocked, delivery fails, or `g` is inactive (Windows, Wasm, non-native layer).

<div class="ref-item" id="std-sys-SigpipeGuard-restore" data-of="std.sys.SigpipeGuard"><a class="ref-name" href="#std-sys-SigpipeGuard-restore">std.sys.SigpipeGuard.restore</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/signals/sigpipe.blood#L156" target="_blank" rel="noopener" title="std.sys.SigpipeGuard.restore on GitHub">std/sys/signals/sigpipe.blood ↗</a></div>

```blood sig
pub fn std.sys.SigpipeGuard.restore(move g: std.sys.SigpipeGuard) needs { std.sys.Process }
```

Consumes `g`, decrementing the `SIGPIPE` refcount and restoring the full saved `sigaction` on
the `1 -> 0` transition when `owned` is true and our `SIG_IGN` is still installed.

</div>

<div class="ref-item" id="std-sys-SigSet"><a class="ref-name" href="#std-sys-SigSet">std.sys.SigSet</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/process.blood#L35" target="_blank" rel="noopener" title="std.sys.SigSet on GitHub">std/sys/process.blood ↗</a></div>

```blood sig
pub struct std.sys.SigSet { words: [u64; 16] }
```

A `sigset_t`: 4 bytes on Darwin and 128 on glibc Linux. Signal `n` is bit `n - 1` of the
first word on both, so a set of the low signals is that one word.

<div class="ref-item" id="std-sys-SpawnActions"><a class="ref-name" href="#std-sys-SpawnActions">std.sys.SpawnActions</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/process.blood#L19" target="_blank" rel="noopener" title="std.sys.SpawnActions on GitHub">std/sys/process.blood ↗</a></div>

```blood sig
pub struct std.sys.SpawnActions { words: [u64; 12] }
```

A `posix_spawn_file_actions_t` as `posix_spawn_file_actions_init` fills it, kept as words
because the layout differs by host: one opaque pointer on Darwin, and 80 bytes on glibc
Linux — two ints, a heap `__actions` pointer and 64 of pad — so 96 bytes hold every host's
object. Zeroed words are a live empty set the host's calls accept, and copies share the
words, so the host's heap pointer inside them stays the one set.

<div class="ref-item" id="std-sys-SpawnAttrs"><a class="ref-name" href="#std-sys-SpawnAttrs">std.sys.SpawnAttrs</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/process.blood#L27" target="_blank" rel="noopener" title="std.sys.SpawnAttrs on GitHub">std/sys/process.blood ↗</a></div>

```blood sig
pub struct std.sys.SpawnAttrs { words: [u64; 48] }
```

A `posix_spawnattr_t` as `posix_spawnattr_init` fills it, kept as words like `SpawnActions`:
one opaque pointer on Darwin and 336 bytes on glibc Linux, so 384 bytes hold every host's.

<div class="ref-item" id="std-sys-SpawnOptions"><a class="ref-name" href="#std-sys-SpawnOptions">std.sys.SpawnOptions</a><a class="ref-of" href="#of-std-sys-SpawnOptions">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys.blood#L271" target="_blank" rel="noopener" title="std.sys.SpawnOptions on GitHub">std/sys.blood ↗</a></div>

```blood sig
pub struct std.sys.SpawnOptions { stdin: StdinMode, stdout: Stream, stderr: Stream, own_group: bool, reset_sigpipe: bool, detached: bool }
```

Options for streaming and inherited-stream child launches (`spawn_io`, `spawn_stdin_raw`,
`spawn_stdout_raw`, `run_raw_inherit`). `spawn_io` supports `Stream.Capture`,
`Stream.MergeStdout`, and `detached`; `Stream.Capture` and `detached` are forbidden on raw
launches (failing `IoKind.Invalid`), and `spawn_stdout_raw` requires `stdout` to be
`Stream.Inherit` as the placeholder for the owned pipe it creates.

- `detached: bool`: Starts the child in a new session (`POSIX_SPAWN_SETSID` on POSIX; `DETACHED_PROCESS | CREATE_NEW_PROCESS_GROUP` without creating a kill-on-close Job Object for this handle on Windows) so it has no controlling console and can outlive the caller once released via [`std.sys.IoChild.detach`](std-sys.html#std-sys-IoChild-detach). Implies process-group leadership on POSIX. On Windows, skipping this handle's own Job Object means `abort()` or timeout terminates only the direct child process (not grandchildren, unlike POSIX `kill(-pid)`), and the child still inherits any enclosing Job Object the launcher itself belongs to. Only supported by [`std.sys.spawn_io`](std-sys.html#std-sys-spawn_io).

<div class="ref-members" id="of-std-sys-SpawnOptions">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-sys-SpawnOptions-piped" data-of="std.sys.SpawnOptions"><a class="ref-name" href="#std-sys-SpawnOptions-piped">std.sys.SpawnOptions.piped</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/process/capture.blood#L386" target="_blank" rel="noopener" title="std.sys.SpawnOptions.piped on GitHub">std/sys/process/capture.blood ↗</a></div>

```blood sig
pub fn std.sys.SpawnOptions.piped() -> std.sys.SpawnOptions
```

Default full-duplex options for [`std.sys.spawn_io`](std-sys.html#std-sys-spawn_io): piped `stdin`, separately captured
`stdout` and `stderr`, the child placed in its own process group (`own_group = true`), and
`SIGPIPE` reset to default in the child (`reset_sigpipe = true`).

</div>

<div class="ref-item" id="std-sys-SpawnPid"><a class="ref-name" href="#std-sys-SpawnPid">std.sys.SpawnPid</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/process.blood#L42" target="_blank" rel="noopener" title="std.sys.SpawnPid on GitHub">std/sys/process.blood ↗</a></div>

```blood sig
pub struct std.sys.SpawnPid { value: i32 }
```

The `pid_t` `posix_spawn` writes its child into.

<div class="ref-item" id="std-sys-SpawnStatus"><a class="ref-name" href="#std-sys-SpawnStatus">std.sys.SpawnStatus</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/process.blood#L49" target="_blank" rel="noopener" title="std.sys.SpawnStatus on GitHub">std/sys/process.blood ↗</a></div>

```blood sig
pub struct std.sys.SpawnStatus { value: i32 }
```

The `int` `waitpid` writes a child's wait status into.

<div class="ref-item" id="std-sys-Stat"><a class="ref-name" href="#std-sys-Stat">std.sys.Stat</a><a class="ref-of" href="#of-std-sys-Stat">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs.blood#L43" target="_blank" rel="noopener" title="std.sys.Stat on GitHub">std/sys/fs.blood ↗</a></div>

```blood sig
pub struct std.sys.Stat { kind: FileKind, len: u64, modified: std.time.Timestamp, inode: u64, inode_hi: u64, mode: u16, dev: u64, changed: std.time.Timestamp, nlink: u64 }
```

Metadata for a path or descriptor. Use [`std.sys.Stat.file_id`](std-sys.html#std-sys-Stat-file_id) to compare files:
the low inode word alone can collide, or even be zero, on ReFS.

- `mode: u16`: Raw `st_mode` word on host filesystems (type + permission bits, non-zero for every real POSIX file); `0` on virtual/in-memory layers that do not track POSIX permission bits.
- `dev: u64`: Device / volume identifier (`st_dev` on POSIX, `FILE_ID_INFO.VolumeSerialNumber` on Win32); `0` on single-volume virtual/in-memory layers.
- `changed: std.time.Timestamp`: Status-change timestamp (`ctime`: `st_ctim` on Linux, `st_ctimespec` on Darwin, `FILE_BASIC_INFO.ChangeTime` on Win32 falling back to `ftCreationTime` when unavailable or on handle-denied fallbacks), saturated to `i64` nanoseconds like `modified`; Unix epoch (`ns: 0`) on virtual/in-memory layers and devices without a change timestamp.
- `nlink: u64`: Number of hard links to this inode. `0` means unlinked or unavailable; providers that cannot determine the count must leave it at `0`, never assume a single link. For directories the count is filesystem-specific (virtual filesystems count live names).

<div class="ref-members" id="of-std-sys-Stat">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-sys-Stat-file_id" data-of="std.sys.Stat"><a class="ref-name" href="#std-sys-Stat-file_id">std.sys.Stat.file_id</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs.blood#L68" target="_blank" rel="noopener" title="std.sys.Stat.file_id on GitHub">std/sys/fs.blood ↗</a></div>

```blood sig
pub fn std.sys.Stat.file_id(st: std.sys.Stat) -> Option<std.sys.FileId>
```

An all-zero file number is unavailable, even on a known device. Device zero is
legitimate (including in-memory filesystems). Two absent identities never prove aliasing.

</div>

<div class="ref-item" id="std-sys-StatLayout"><a class="ref-name" href="#std-sys-StatLayout">std.sys.StatLayout</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/stat.blood#L23" target="_blank" rel="noopener" title="std.sys.StatLayout on GitHub">std/sys/fs/stat.blood ↗</a></div>

```blood sig
pub struct std.sys.StatLayout { dev_mask: u64, rdev_at: u64, rdev_mask: u64, mode_at: u64, mode_shift: i64, nlink_at: u64, nlink_shift: u64, nlink_mask: u64, size_at: u64, blocks_at: u64, atime_at: u64, mtime_at: u64, ctime_at: u64, ino_at: u64, uid_at: u64, uid_shift: u64, gid_at: u64, gid_shift: u64, flags_at: u64, flags_shift: u64, birth_at: std.Option<u64> }
```

The `struct stat` field offsets of the build target's kernel, one place: every reader of
a `struct stat` indexes it. `st_dev` starts at byte 0 (`dev_mask` width); `st_rdev` sits at
8-byte-aligned word `rdev_at` (`rdev_mask` width); `st_mode`, `st_nlink` and Darwin `st_flags`
use a word and shift; `st_size`, `st_blocks`, `st_ino`, `st_atim`, `st_mtim`, `st_ctim` and
Darwin's `st_birthtim` are whole words (nanoseconds in the following word), and `birth_at` is
`None` where the kernel states no birth time.

- `birth_at: std.Option<u64>`: The word index where `st_birthtim` starts, or `None` on a kernel whose `struct stat` states no birth time (Linux, Windows, WASM), where [`std.sys.stat_birth`](std-sys.html#std-sys-stat_birth) answers `None`.

<div class="ref-item" id="std-sys-TelemetrySnapshot"><a class="ref-name" href="#std-sys-TelemetrySnapshot">std.sys.TelemetrySnapshot</a><a class="ref-of" href="#of-std-sys-TelemetrySnapshot">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/telemetry.blood#L33" target="_blank" rel="noopener" title="std.sys.TelemetrySnapshot on GitHub">std/sys/telemetry.blood ↗</a></div>

```blood sig
pub struct std.sys.TelemetrySnapshot { now_ns: u64, logical_cpus: u32, perf_cpus: u32, quota_us: u64, period_us: u64, nr_periods: u64, nr_throttled: u64, throttled_us: u64, psi_some_avg10_bp: u32, pids_max: u64, pids_current: u64, proc_cpu_ns: u64, cpu_total_ticks: u64, cpu_steal_ticks: u64, cpu_steal_pm: u32, mem_pressure_high: bool, jobserver_ceiling: u32 }
```

One reading of the host: CPU entitlement, quota throttling, pressure, steal and process CPU.
Every field defaults to "unlimited" or "no signal", so a scripted snapshot names only what it
sets. Not `Copy` (it is wider than a cache line): callers borrow it.

- `now_ns: u64`: Monotonic time of the reading.
- `logical_cpus: u32`: CPUs this process may run on.
- `perf_cpus: u32`: Performance-core CPUs (`hw.perflevel0.logicalcpu` on macOS). The live sampler sets it equal to `logical_cpus` on uniform hosts; `0` means unknown and counts every CPU.
- `quota_us: u64`: cgroup v2 `cpu.max` quota; `0` is unlimited (`max`).
- `period_us: u64`: cgroup v2 `cpu.max` period.
- `nr_periods: u64`: `cpu.stat` `nr_periods`: CFS periods in which the group was runnable.
- `nr_throttled: u64`: `cpu.stat` `nr_throttled`.
- `throttled_us: u64`: `cpu.stat` `throttled_usec`, summed over the group's CPUs.
- `psi_some_avg10_bp: u32`: PSI `cpu.pressure` `some avg10` in basis points (`12.34%` is `1234`).
- `pids_max: u64`: cgroup v2 `pids.max`; `0` is unlimited (`max`).
- `pids_current: u64`: cgroup v2 `pids.current` at the level whose `pids.max` binds (the leaf when none does).
- `proc_cpu_ns: u64`: Cumulative user + system CPU of this process.
- `cpu_total_ticks: u64`: `/proc/stat` aggregate `cpu` ticks (user through steal) and its steal column; derive `cpu_steal_pm` from two readings with [`std.sys.TelemetrySnapshot.set_steal_since`](std-sys.html#std-sys-TelemetrySnapshot-set_steal_since).
- `cpu_steal_pm: u32`: Hypervisor steal over the last sampling interval, per mille (`0..=1000`).
- `mem_pressure_high: bool`: `memory.pressure` `some avg10` is at or above 10%.
- `jobserver_ceiling: u32`: Job-server lease ceiling on runnable width; `0` is unset.

<div class="ref-members" id="of-std-sys-TelemetrySnapshot">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-sys-TelemetrySnapshot-set_steal_since" data-of="std.sys.TelemetrySnapshot"><a class="ref-name" href="#std-sys-TelemetrySnapshot-set_steal_since">std.sys.TelemetrySnapshot.set_steal_since</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/telemetry.blood#L346" target="_blank" rel="noopener" title="std.sys.TelemetrySnapshot.set_steal_since on GitHub">std/sys/telemetry.blood ↗</a></div>

```blood sig
pub fn std.sys.TelemetrySnapshot.set_steal_since(mut cur: std.sys.TelemetrySnapshot, prev: std.sys.TelemetrySnapshot)
```

Sets `cur.cpu_steal_pm` from the `/proc/stat` ticks of `prev` and `cur`.

</div>

<div class="ref-item" id="std-sys-Thread"><a class="ref-name" href="#std-sys-Thread">std.sys.Thread</a><a class="ref-of" href="#of-std-sys-Thread">4 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/thread.blood#L103" target="_blank" rel="noopener" title="std.sys.Thread on GitHub">std/sys/thread.blood ↗</a></div>

```blood sig
pub linear struct Thread<T>
```

Owned, joinable handle to a dedicated OS thread.

Linear (must be consumed by `Thread.join` on normal paths), `Portable`, and not `Shareable`.

<div class="ref-members" id="of-std-sys-Thread">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-sys-Thread-id" data-of="std.sys.Thread"><a class="ref-name" href="#std-sys-Thread-id">std.sys.Thread.id</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/thread.blood#L216" target="_blank" rel="noopener" title="std.sys.Thread.id on GitHub">std/sys/thread.blood ↗</a></div>

```blood sig
pub fn Thread.id<T: ?Discard + std.Portable>(t: Thread<T>) -> ThreadId
```

Returns `t`'s identifier without blocking or dereferencing the control block.

<div class="ref-item" id="std-sys-Thread-is_finished" data-of="std.sys.Thread"><a class="ref-name" href="#std-sys-Thread-is_finished">std.sys.Thread.is_finished</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/thread.blood#L223" target="_blank" rel="noopener" title="std.sys.Thread.is_finished on GitHub">std/sys/thread.blood ↗</a></div>

```blood sig
pub fn Thread.is_finished<T: ?Discard + std.Portable>(t: Thread<T>) -> bool
```

Non-blocking `Acquire` check for whether `entry` and runtime teardown have completed.
`Thread.join` is still required to reap the OS handle and consume `t`.

<div class="ref-item" id="std-sys-Thread-join" data-of="std.sys.Thread"><a class="ref-name" href="#std-sys-Thread-join">std.sys.Thread.join</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/thread.blood#L192" target="_blank" rel="noopener" title="std.sys.Thread.join on GitHub">std/sys/thread.blood ↗</a></div>

```blood sig
pub fn Thread.join<T: ?Discard + std.Portable>(move t: Thread<T>) -> T
```

Blocks until `t` exits, reaps the OS thread handle, and returns `T`.

Requires no `needs { Threads }`: the sealed linear handle is the capability witness, so
joining still works inside `provide { Threads.Denied }`. Yields a `PoolTasks` carrier's
runnable token while waiting.

Traps `TRAP_DEADLOCK` on direct self-join (mutual join, such as A joining B while B joins A,
is not detected and will deadlock). In native C libraries, re-raises the first trap
caught in the child. Traps `TRAP_ASSERTION_FAILED` if the OS join fails or the thread exited
without recording a return value or trap.

<div class="ref-item" id="std-sys-Thread-spawn" data-of="std.sys.Thread"><a class="ref-name" href="#std-sys-Thread-spawn">std.sys.Thread.spawn</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/thread.blood#L126" target="_blank" rel="noopener" title="std.sys.Thread.spawn on GitHub">std/sys/thread.blood ↗</a></div>

```blood sig
pub fn Thread.spawn<A: ?Discard + std.Portable, T: ?Discard + std.Portable>(move arg: A, options: Thread.Options = Thread.Options {}, entry: (move A) -> T) -> std.Result<Thread<T>, Thread.SpawnError<A>> needs { Threads }
```

Spawns a dedicated OS thread running `entry(move arg)`.

Returns `.Err(Thread.SpawnError { arg, error })` with `arg` unconsumed on any returned
failure. Wasm and the VM (`ENOTSUP`), invalid options (`IoKind.Invalid`), and argument-slot
host allocation (`ENOMEM`, or a heap-budget trap) run before the `Threads` provider, which may
then fail with `IoKind.Denied` (for example `Threads.Denied`), allocation failure (`ENOMEM`),
or id exhaustion and OS thread limits (`IoKind.WouldBlock` / `EAGAIN`). A caught heap-budget or
step-budget trap in a native C library unwinds instead of returning and abandons live linear
values.

Example:
```blood
let handle = match std.sys.Thread.spawn(21u64, { move value => value * 2 }) {
    .Ok(thread) => thread,
    .Err(err) => fail err.error,
}
let answer = std.sys.Thread.join(move handle)
```

</div>

<div class="ref-item" id="std-sys-Thread-Options"><a class="ref-name" href="#std-sys-Thread-Options">std.sys.Thread.Options</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/thread.blood#L89" target="_blank" rel="noopener" title="std.sys.Thread.Options on GitHub">std/sys/thread.blood ↗</a></div>

```blood sig
pub struct Thread.Options { name: std.Option<str>, stack_bytes: std.Option<u64> }
```

Per-spawn configuration for `Thread.spawn`.

`name` rejects interior NUL bytes with `IoKind.Invalid` and is applied best-effort on the
child thread, truncated on a UTF-8 boundary to the OS limit (15 bytes on Linux, 63 bytes on
macOS; full UTF-16 on Windows when `SetThreadDescription` is available).

`stack_bytes: .None` uses the runtime default of 8 MiB. `.Some(0)` and values that overflow
when rounded up to the platform page size (64 KiB on Windows) fail with `IoKind.Invalid`;
smaller non-zero values clamp up to the platform minimum and round up to the page size.

<div class="ref-item" id="std-sys-Thread-SpawnError"><a class="ref-name" href="#std-sys-Thread-SpawnError">std.sys.Thread.SpawnError</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/thread.blood#L95" target="_blank" rel="noopener" title="std.sys.Thread.SpawnError on GitHub">std/sys/thread.blood ↗</a></div>

```blood sig
pub struct Thread.SpawnError<A> { arg: A, error: std.sys.IoError }
```

Returned when `Thread.spawn` cannot start the OS thread, preserving the unconsumed `arg`.

<div class="ref-item" id="std-sys-ThreadId"><a class="ref-name" href="#std-sys-ThreadId">std.sys.ThreadId</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/thread.blood#L75" target="_blank" rel="noopener" title="std.sys.ThreadId on GitHub">std/sys/thread.blood ↗</a></div>

```blood sig
pub struct ThreadId
```

Non-zero, never-recycled identifier for a spawned `Thread`, unique per runtime instance.
Backed by `std.NonZeroU64`, so `Option<ThreadId>` stays 8 bytes.

<div class="ref-item" id="std-sys-TimerHeap"><a class="ref-name" href="#std-sys-TimerHeap">std.sys.TimerHeap</a><a class="ref-of" href="#of-std-sys-TimerHeap">7 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/timer_heap.blood#L58" target="_blank" rel="noopener" title="std.sys.TimerHeap on GitHub">std/sys/timer_heap.blood ↗</a></div>

```blood sig
pub struct std.sys.TimerHeap
```

One optional deadline per slot as an indexed 4-ary min-heap ordered by `(due, slot)`.
[`std.sys.TimerHeap.set`](std-sys.html#std-sys-TimerHeap-set) arms, moves or cancels a slot's deadline; [`std.sys.TimerHeap.next`](std-sys.html#std-sys-TimerHeap-next)
reads the earliest; [`std.sys.TimerHeap.pop_due`](std-sys.html#std-sys-TimerHeap-pop_due) takes the earliest once it is due.

Slots are the caller's dense indices (a connection's slab index, say): the position table
grows to the highest slot armed, so pick small numbers and reuse freed ones. A slot is
cancelled by setting `None`; cancelling a slot with no deadline, or one never armed, allocates
nothing and only clears an untaken [`std.sys.TimerHeap.take_fired`](std-sys.html#std-sys-TimerHeap-take_fired) mark. Free a slot for reuse
by setting `None` even when it has no deadline, so a firing reported for its old owner is dropped.

<div class="ref-members" id="of-std-sys-TimerHeap">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-sys-TimerHeap-due_of" data-of="std.sys.TimerHeap"><a class="ref-name" href="#std-sys-TimerHeap-due_of">std.sys.TimerHeap.due_of</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/timer_heap.blood#L123" target="_blank" rel="noopener" title="std.sys.TimerHeap.due_of on GitHub">std/sys/timer_heap.blood ↗</a></div>

```blood sig
pub fn std.sys.TimerHeap.due_of(h: std.sys.TimerHeap, slot: u64) -> Option<u64>
```

The deadline `slot` has, or `None`.

<div class="ref-item" id="std-sys-TimerHeap-len" data-of="std.sys.TimerHeap"><a class="ref-name" href="#std-sys-TimerHeap-len">std.sys.TimerHeap.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/timer_heap.blood#L141" target="_blank" rel="noopener" title="std.sys.TimerHeap.len on GitHub">std/sys/timer_heap.blood ↗</a></div>

```blood sig
pub fn std.sys.TimerHeap.len(h: std.sys.TimerHeap) -> u64
```

How many slots have a deadline.

<div class="ref-item" id="std-sys-TimerHeap-new" data-of="std.sys.TimerHeap"><a class="ref-name" href="#std-sys-TimerHeap-new">std.sys.TimerHeap.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/timer_heap.blood#L66" target="_blank" rel="noopener" title="std.sys.TimerHeap.new on GitHub">std/sys/timer_heap.blood ↗</a></div>

```blood sig
pub fn std.sys.TimerHeap.new() -> std.sys.TimerHeap
```

An empty heap. Nothing is allocated until a slot is armed.

<div class="ref-item" id="std-sys-TimerHeap-next" data-of="std.sys.TimerHeap"><a class="ref-name" href="#std-sys-TimerHeap-next">std.sys.TimerHeap.next</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/timer_heap.blood#L118" target="_blank" rel="noopener" title="std.sys.TimerHeap.next on GitHub">std/sys/timer_heap.blood ↗</a></div>

```blood sig
pub fn std.sys.TimerHeap.next(h: std.sys.TimerHeap) -> Option<u64>
```

The earliest deadline, when any slot has one.

<div class="ref-item" id="std-sys-TimerHeap-pop_due" data-of="std.sys.TimerHeap"><a class="ref-name" href="#std-sys-TimerHeap-pop_due">std.sys.TimerHeap.pop_due</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/timer_heap.blood#L170" target="_blank" rel="noopener" title="std.sys.TimerHeap.pop_due on GitHub">std/sys/timer_heap.blood ↗</a></div>

```blood sig
pub fn std.sys.TimerHeap.pop_due(mut h: std.sys.TimerHeap, now: u64) -> Option<u64>
```

Takes the slot with the earliest deadline when that deadline is at or before `now`, cancelling
it; `None` when nothing is due. Equal deadlines come out lowest slot first.

<div class="ref-item" id="std-sys-TimerHeap-set" data-of="std.sys.TimerHeap"><a class="ref-name" href="#std-sys-TimerHeap-set">std.sys.TimerHeap.set</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/timer_heap.blood#L71" target="_blank" rel="noopener" title="std.sys.TimerHeap.set on GitHub">std/sys/timer_heap.blood ↗</a></div>

```blood sig
pub fn std.sys.TimerHeap.set(mut h: std.sys.TimerHeap, slot: u64, due: Option<u64>) requires slot < std.sys.TIMER_SLOTS
```

Gives `slot` the deadline `due`, moves the one it has, or (`None`) cancels it.

<div class="ref-item" id="std-sys-TimerHeap-take_fired" data-of="std.sys.TimerHeap"><a class="ref-name" href="#std-sys-TimerHeap-take_fired">std.sys.TimerHeap.take_fired</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/timer_heap.blood#L133" target="_blank" rel="noopener" title="std.sys.TimerHeap.take_fired on GitHub">std/sys/timer_heap.blood ↗</a></div>

```blood sig
pub fn std.sys.TimerHeap.take_fired(mut h: std.sys.TimerHeap, slot: u64) -> bool
```

Whether `slot`'s timer event from [`std.sys.Poll.wait_timers`](std-sys.html#std-sys-Poll-wait_timers) is live, consuming it: true once
per reported firing, false when nothing fired or the slot was set (cancelled, re-armed, or
cancelled to be freed and reused) after the wait reported it. A loop answers a timer event only
when this says true, since an earlier event in the same batch may have changed the slot.

</div>

<div class="ref-item" id="std-sys-Token"><a class="ref-name" href="#std-sys-Token">std.sys.Token</a><a class="ref-of" href="#of-std-sys-Token">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/poll.blood#L32" target="_blank" rel="noopener" title="std.sys.Token on GitHub">std/sys/poll.blood ↗</a></div>

```blood sig
pub struct std.sys.Token { raw: u64 }
```

What a ready event names back: the tag the caller registered its descriptor under, unchanged
through the kernel, so a program tells a listener, a timer and a client apart without a map
beside the queue.

<div class="ref-members" id="of-std-sys-Token">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-sys-Token-timer_slot" data-of="std.sys.Token"><a class="ref-name" href="#std-sys-Token-timer_slot">std.sys.Token.timer_slot</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/timer_heap.blood#L232" target="_blank" rel="noopener" title="std.sys.Token.timer_slot on GitHub">std/sys/timer_heap.blood ↗</a></div>

```blood sig
pub fn std.sys.Token.timer_slot(t: std.sys.Token) -> Option<u64>
```

Decodes `t`'s bit pattern: the slot when its high word is [`std.sys.TIMER_TOKEN_TAG`](std-sys.html#std-sys-TIMER_TOKEN_TAG)'s,
`None` otherwise. It reads only the token, so it names a timer only when the loop keeps every
other token out of that high word (see [`std.sys.TIMER_TOKEN_TAG`](std-sys.html#std-sys-TIMER_TOKEN_TAG)).

</div>

<div class="ref-item" id="std-sys-TtyMode"><a class="ref-name" href="#std-sys-TtyMode">std.sys.TtyMode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/host.blood#L564" target="_blank" rel="noopener" title="std.sys.TtyMode on GitHub">std/sys/host.blood ↗</a></div>

```blood sig
pub struct std.sys.TtyMode { words: [u64; 9] }
```

A terminal's line discipline or console mode saved by `std.sys.Tty.raw_mode` and passed back
to `std.sys.Tty.restore`: 72 bytes (`[u64; 9]`), sized for Darwin's 72-byte `struct termios`
and large enough for Linux's 60-byte `struct termios` (36-byte kernel `TCGETS` payload) and
Windows's 4-byte `GetConsoleMode` mask (stored in `words[0]`). Only `std.sys.Tty.Live` reads
the words.

<div class="ref-item" id="std-sys-Uring"><a class="ref-name" href="#std-sys-Uring">std.sys.Uring</a><a class="ref-of" href="#of-std-sys-Uring">25 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/uring.blood#L495" target="_blank" rel="noopener" title="std.sys.Uring on GitHub">std/sys/uring.blood ↗</a></div>

```blood sig
pub linear struct std.sys.Uring
```

Owned single-thread Linux `io_uring` instance with a registered provided-buffer ring.
Linear: must be consumed with [`std.sys.Uring.close`](std-sys.html#std-sys-Uring-close).

<div class="ref-members" id="of-std-sys-Uring">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-sys-Uring-close" data-of="std.sys.Uring"><a class="ref-name" href="#std-sys-Uring-close">std.sys.Uring.close</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/uring.blood#L1263" target="_blank" rel="noopener" title="std.sys.Uring.close on GitHub">std/sys/uring.blood ↗</a></div>

```blood sig
pub fn std.sys.Uring.close(move u: std.sys.Uring)
```

Cancels and drains all in-flight operations, closes any unclaimed accepted descriptors, closes
the `io_uring` descriptor, and releases mapped rings and provided buffers. If quiescence still
cannot be proven within the bounded budget (call [`std.sys.Uring.try_close`](std-sys.html#std-sys-Uring-try_close) to retain ownership
on that failure), closes `ring.fd`, retires never-submitted SQEs, reaps any final CQEs, leaks
unconfirmed `SEND` buffers, and keeps the provided-buffer mappings while `RECV`s remain.
Residual limitation: because `Uring` uses `IORING_SETUP_SINGLE_ISSUER` (cannot be reaped on
another thread), if the kernel itself refuses `io_uring_enter`/`io_uring_register` or times out
on a submitted `ACCEPT` without publishing its CQE before `finish_destroy`, that unpublished
accepted descriptor cannot be closed without hanging indefinitely (use `try_close` to retain `u`).

<div class="ref-item" id="std-sys-Uring-commit_cq" data-of="std.sys.Uring"><a class="ref-name" href="#std-sys-Uring-commit_cq">std.sys.Uring.commit_cq</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/uring.blood#L2000" target="_blank" rel="noopener" title="std.sys.Uring.commit_cq on GitHub">std/sys/uring.blood ↗</a></div>

```blood sig
pub fn std.sys.Uring.commit_cq(u: std.sys.Uring)
```

Publishes consumed CQEs back to the kernel after draining the current batch.

<div class="ref-item" id="std-sys-Uring-copy_buf_into" data-of="std.sys.Uring"><a class="ref-name" href="#std-sys-Uring-copy_buf_into">std.sys.Uring.copy_buf_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/uring.blood#L2009" target="_blank" rel="noopener" title="std.sys.Uring.copy_buf_into on GitHub">std/sys/uring.blood ↗</a></div>

```blood sig
pub fn std.sys.Uring.copy_buf_into(u: std.sys.Uring, bid: u16, len: u32, mut dst: std.bytes.Bytes)
```

Appends `len` bytes from provided buffer `bid` onto `dst` (no-op when `bid >= 128`).

<div class="ref-item" id="std-sys-Uring-open" data-of="std.sys.Uring"><a class="ref-name" href="#std-sys-Uring-open">std.sys.Uring.open</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/uring.blood#L591" target="_blank" rel="noopener" title="std.sys.Uring.open on GitHub">std/sys/uring.blood ↗</a></div>

```blood sig
pub fn std.sys.Uring.open(listener: std.sys.NativeSocketFd) -> std.Option<std.sys.Uring> needs { std.sys.Net }
```

Probes and opens a single-issuer Linux `io_uring` instance with a 128 × 16 KiB provided-buffer
ring for a verified host socket `listener` issued by [`std.sys.Net.native_fd`](std-sys.html#std-sys-Net-native_fd). Returns
`Option.None` on non-Linux hosts, under non-native `Net` layers, or when blocked by
seccomp/kernel version.

<div class="ref-item" id="std-sys-Uring-pop_cqe" data-of="std.sys.Uring"><a class="ref-name" href="#std-sys-Uring-pop_cqe">std.sys.Uring.pop_cqe</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/uring.blood#L1954" target="_blank" rel="noopener" title="std.sys.Uring.pop_cqe on GitHub">std/sys/uring.blood ↗</a></div>

```blood sig
pub fn std.sys.Uring.pop_cqe(mut u: std.sys.Uring) -> std.sys.UringCqe
```

<div class="ref-item" id="std-sys-Uring-push_accept" data-of="std.sys.Uring"><a class="ref-name" href="#std-sys-Uring-push_accept">std.sys.Uring.push_accept</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/uring.blood#L1344" target="_blank" rel="noopener" title="std.sys.Uring.push_accept on GitHub">std/sys/uring.blood ↗</a></div>

```blood sig
pub fn std.sys.Uring.push_accept(mut u: std.sys.Uring, listen_fd: std.sys.NativeSocketFd, user_data: u64) -> bool needs { std.sys.Net }
```

Queues `IORING_OP_ACCEPT` (`SOCK_NONBLOCK | SOCK_CLOEXEC`). The caller must keep the
underlying listener open until the matching completion CQE arrives (or [`std.sys.Uring.close`](std-sys.html#std-sys-Uring-close)).

<div class="ref-item" id="std-sys-Uring-push_cancel_accept" data-of="std.sys.Uring"><a class="ref-name" href="#std-sys-Uring-push_cancel_accept">std.sys.Uring.push_cancel_accept</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/uring.blood#L1465" target="_blank" rel="noopener" title="std.sys.Uring.push_cancel_accept on GitHub">std/sys/uring.blood ↗</a></div>

```blood sig
pub fn std.sys.Uring.push_cancel_accept(mut u: std.sys.Uring, target_user_data: u64, user_data: u64) -> bool
```

Cancels armed `ACCEPT` operations matching `target_user_data` in O(1).

<div class="ref-item" id="std-sys-Uring-push_cancel_any" data-of="std.sys.Uring"><a class="ref-name" href="#std-sys-Uring-push_cancel_any">std.sys.Uring.push_cancel_any</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/uring.blood#L1482" target="_blank" rel="noopener" title="std.sys.Uring.push_cancel_any on GitHub">std/sys/uring.blood ↗</a></div>

```blood sig
pub fn std.sys.Uring.push_cancel_any(mut u: std.sys.Uring, user_data: u64) -> bool
```

Cancels all in-flight operations on this ring (`IORING_ASYNC_CANCEL_ANY | IORING_ASYNC_CANCEL_ALL`).

<div class="ref-item" id="std-sys-Uring-push_cancel_raw" data-of="std.sys.Uring"><a class="ref-name" href="#std-sys-Uring-push_cancel_raw">std.sys.Uring.push_cancel_raw</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/uring.blood#L1451" target="_blank" rel="noopener" title="std.sys.Uring.push_cancel_raw on GitHub">std/sys/uring.blood ↗</a></div>

```blood sig
pub fn std.sys.Uring.push_cancel_raw(mut u: std.sys.Uring, target_user_data: u64, user_data: u64) -> bool
```

Cancels armed untagged operations (`POLL`, `TIMEOUT`) matching `target_user_data` in O(1).

<div class="ref-item" id="std-sys-Uring-push_cancel_recv" data-of="std.sys.Uring"><a class="ref-name" href="#std-sys-Uring-push_cancel_recv">std.sys.Uring.push_cancel_recv</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/uring.blood#L1458" target="_blank" rel="noopener" title="std.sys.Uring.push_cancel_recv on GitHub">std/sys/uring.blood ↗</a></div>

```blood sig
pub fn std.sys.Uring.push_cancel_recv(mut u: std.sys.Uring, target_user_data: u64, user_data: u64) -> bool
```

Cancels armed `RECV` operations matching `target_user_data` in O(1).

<div class="ref-item" id="std-sys-Uring-push_cancel_send" data-of="std.sys.Uring"><a class="ref-name" href="#std-sys-Uring-push_cancel_send">std.sys.Uring.push_cancel_send</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/uring.blood#L1472" target="_blank" rel="noopener" title="std.sys.Uring.push_cancel_send on GitHub">std/sys/uring.blood ↗</a></div>

```blood sig
pub fn std.sys.Uring.push_cancel_send(mut u: std.sys.Uring, target_user_data: u64, user_data: u64) -> bool
```

Cancels an active ring-owned `SEND` operation with unique caller `target_user_data`.

<div class="ref-item" id="std-sys-Uring-push_poll_mshot" data-of="std.sys.Uring"><a class="ref-name" href="#std-sys-Uring-push_poll_mshot">std.sys.Uring.push_poll_mshot</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/uring.blood#L1361" target="_blank" rel="noopener" title="std.sys.Uring.push_poll_mshot on GitHub">std/sys/uring.blood ↗</a></div>

```blood sig
pub fn std.sys.Uring.push_poll_mshot(mut u: std.sys.Uring, fd: std.sys.NativeSocketFd, user_data: u64) -> bool needs { std.sys.Net }
```

Queues multishot `IORING_OP_POLL_ADD` (`EPOLLIN | EPOLLRDHUP`). The caller must keep the
underlying socket open until its terminal (`!MORE`) CQE arrives (or [`std.sys.Uring.close`](std-sys.html#std-sys-Uring-close)).

<div class="ref-item" id="std-sys-Uring-push_poll_wake" data-of="std.sys.Uring"><a class="ref-name" href="#std-sys-Uring-push_poll_wake">std.sys.Uring.push_poll_wake</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/uring.blood#L1378" target="_blank" rel="noopener" title="std.sys.Uring.push_poll_wake on GitHub">std/sys/uring.blood ↗</a></div>

```blood sig
pub fn std.sys.Uring.push_poll_wake(mut u: std.sys.Uring, w: std.sys.UringWake, user_data: u64) -> bool
```

Queues one-shot `IORING_OP_POLL_ADD` (`EPOLLIN`) on a sealed [`std.sys.UringWake`](std-sys.html#std-sys-UringWake) handle.
The caller must keep `w` open until this ring is closed.

<div class="ref-item" id="std-sys-Uring-push_recv_mshot" data-of="std.sys.Uring"><a class="ref-name" href="#std-sys-Uring-push_recv_mshot">std.sys.Uring.push_recv_mshot</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/uring.blood#L1394" target="_blank" rel="noopener" title="std.sys.Uring.push_recv_mshot on GitHub">std/sys/uring.blood ↗</a></div>

```blood sig
pub fn std.sys.Uring.push_recv_mshot(mut u: std.sys.Uring, fd: std.sys.NativeSocketFd, user_data: u64) -> bool needs { std.sys.Net }
```

Queues multishot `IORING_OP_RECV` with buffer selection. The caller must keep the underlying
socket open until its terminal (`!MORE`) CQE arrives (or [`std.sys.Uring.close`](std-sys.html#std-sys-Uring-close)).

<div class="ref-item" id="std-sys-Uring-push_send" data-of="std.sys.Uring"><a class="ref-name" href="#std-sys-Uring-push_send">std.sys.Uring.push_send</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/uring.blood#L1417" target="_blank" rel="noopener" title="std.sys.Uring.push_send on GitHub">std/sys/uring.blood ↗</a></div>

```blood sig
pub fn std.sys.Uring.push_send(mut u: std.sys.Uring, fd: std.sys.NativeSocketFd, move tx: std.bytes.Bytes, from: u64, user_data: u64) -> std.sys.UringSendPush needs { std.sys.Net }
```

Moves `tx` into the ring and queues `IORING_OP_SEND` (`MSG_NOSIGNAL`) over `tx[from..]`.
The ring retains ownership of `tx` (keeping its heap allocation alive and unmutated) until the
matching completion CQE is reaped via [`std.sys.Uring.pop_cqe`](std-sys.html#std-sys-Uring-pop_cqe) (reclaim with
[`std.sys.Uring.take_send_buf`](std-sys.html#std-sys-Uring-take_send_buf)) or drained by [`std.sys.Uring.close`](std-sys.html#std-sys-Uring-close). The caller must keep the
underlying socket open until that CQE arrives and use `user_data <= URING_USER_DATA_MAX`
(distinct across concurrent sends if cancelling by `user_data`).

<div class="ref-item" id="std-sys-Uring-push_timeout" data-of="std.sys.Uring"><a class="ref-name" href="#std-sys-Uring-push_timeout">std.sys.Uring.push_timeout</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/uring.blood#L1499" target="_blank" rel="noopener" title="std.sys.Uring.push_timeout on GitHub">std/sys/uring.blood ↗</a></div>

```blood sig
pub fn std.sys.Uring.push_timeout(mut u: std.sys.Uring, delay_ns: u64, user_data: u64) -> bool
```

Queues a relative `IORING_OP_TIMEOUT` completing after `delay_ns` or when 1 other completion
arrives. Each queued SQE stores its `__kernel_timespec` in the ring's dedicated per-SQE
timespec scratch region indexed by the SQE ring slot, so all `sq_entries` unsubmitted SQEs
hold independent timespecs regardless of `user_data` (without `SQPOLL`, the kernel copies the
timespec synchronously during `io_uring_enter` before advancing `sq_head`).

<div class="ref-item" id="std-sys-Uring-recycle_buf" data-of="std.sys.Uring"><a class="ref-name" href="#std-sys-Uring-recycle_buf">std.sys.Uring.recycle_buf</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/uring.blood#L2021" target="_blank" rel="noopener" title="std.sys.Uring.recycle_buf on GitHub">std/sys/uring.blood ↗</a></div>

```blood sig
pub fn std.sys.Uring.recycle_buf(mut u: std.sys.Uring, bid: u16)
```

Returns provided buffer `bid` to the ring (no-op when `bid >= 128`; published on the next `submit_and_wait`).

<div class="ref-item" id="std-sys-Uring-send_inflight" data-of="std.sys.Uring"><a class="ref-name" href="#std-sys-Uring-send_inflight">std.sys.Uring.send_inflight</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/uring.blood#L1522" target="_blank" rel="noopener" title="std.sys.Uring.send_inflight on GitHub">std/sys/uring.blood ↗</a></div>

```blood sig
pub fn std.sys.Uring.send_inflight(u: std.sys.Uring) -> u32
```

Number of ring-owned `SEND` buffers still awaiting their completion CQE.

<div class="ref-item" id="std-sys-Uring-shutdown_rd" data-of="std.sys.Uring"><a class="ref-name" href="#std-sys-Uring-shutdown_rd">std.sys.Uring.shutdown_rd</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/uring.blood#L1271" target="_blank" rel="noopener" title="std.sys.Uring.shutdown_rd on GitHub">std/sys/uring.blood ↗</a></div>

```blood sig
pub fn std.sys.Uring.shutdown_rd(u: std.sys.Uring, fd: std.sys.NativeSocketFd) needs { std.sys.Net }
```

Calls `shutdown(fd, SHUT_RD)` on Linux to stop further reads while letting an in-flight `SEND` finish.

<div class="ref-item" id="std-sys-Uring-shutdown_rdwr" data-of="std.sys.Uring"><a class="ref-name" href="#std-sys-Uring-shutdown_rdwr">std.sys.Uring.shutdown_rdwr</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/uring.blood#L1280" target="_blank" rel="noopener" title="std.sys.Uring.shutdown_rdwr on GitHub">std/sys/uring.blood ↗</a></div>

```blood sig
pub fn std.sys.Uring.shutdown_rdwr(u: std.sys.Uring, fd: std.sys.NativeSocketFd) needs { std.sys.Net }
```

Calls `shutdown(fd, SHUT_RDWR)` on Linux so a server-side close sends FIN and unblocks any
armed multishot `RECV` holding a kernel file reference even before `close(fd)` completes.

<div class="ref-item" id="std-sys-Uring-sq_pending_count" data-of="std.sys.Uring"><a class="ref-name" href="#std-sys-Uring-sq_pending_count">std.sys.Uring.sq_pending_count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/uring.blood#L1518" target="_blank" rel="noopener" title="std.sys.Uring.sq_pending_count on GitHub">std/sys/uring.blood ↗</a></div>

```blood sig
pub fn std.sys.Uring.sq_pending_count(u: std.sys.Uring) -> u32
```

<div class="ref-item" id="std-sys-Uring-submit_and_wait" data-of="std.sys.Uring"><a class="ref-name" href="#std-sys-Uring-submit_and_wait">std.sys.Uring.submit_and_wait</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/uring.blood#L1915" target="_blank" rel="noopener" title="std.sys.Uring.submit_and_wait on GitHub">std/sys/uring.blood ↗</a></div>

```blood sig
pub fn std.sys.Uring.submit_and_wait(mut u: std.sys.Uring, min_complete: u32) -> i32
```

Publishes all recycled provided buffers and queued SQEs, calls `io_uring_enter` waiting for at
least `min_complete` CQEs, and refreshes the cached CQ tail. Adds `IORING_ENTER_NO_IOWAIT` to
`GETEVENTS` calls whenever the kernel advertises `IORING_FEAT_NO_IOWAIT` so idle reactor waits
do not inflate `iowait` accounting or PSI I/O pressure.

When `min_complete == 0`, runs strictly non-blocking (retrying `EINTR` internally and skipping
`enter_blocking` / cancellation registration). When `min_complete > 0`, matches
[`std.sys.Poll.Live`](std-sys.html#std-sys-Poll-Live)'s `wait` contract: wraps the blocking wait in
`std.rt.enter_blocking(.Syscall)`, slices waits with `IORING_ENTER_EXT_ARG` under
`std.rt.pool_host_wait_slice_ns()` (calling `std.rt.pool_block_hint()` after empty rescue
slices), arms an internal `eventfd` `POLL_ADD` via `std.rt.cancel_poll_arm` inside a live
trackable task scope (falling back to `CANCEL_POLL_SLICE_NS` slices otherwise, when
`wait_min > 1`, or after a non-cancel wake-poll CQE error), and rewinds any unsubmitted
trailing internal `POLL_ADD` before returning. When the scope is already cancelled, flushes any
stale wake CQEs without arming a new `POLL_ADD` and runs a single
`min(pool_host_wait_slice_ns(), CANCEL_POLL_SLICE_NS)`-capped wait, returning the
caller-submitted count if `min_complete` caller CQEs are ready, any non-`ETIME`/non-`EINTR`
error, or `-std.os.EINTR` otherwise (throttled, never spun); mid-wait `LIVE -> CANCELLED` wakes
return immediately with the caller-submitted count if enough caller CQEs are ready or
`-std.os.EINTR` otherwise. When `to_submit > 0` and a POSIX signal interrupts the wait after all
SQEs are submitted (Linux returns the submitted count rather than `-EINTR`), returns
`-std.os.EINTR` instead of swallowing it as a slice timeout or completion; a partial submit
(`sq_pending > 0`) returns the caller-submitted count.

<div class="ref-item" id="std-sys-Uring-take_send_buf" data-of="std.sys.Uring"><a class="ref-name" href="#std-sys-Uring-take_send_buf">std.sys.Uring.take_send_buf</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/uring.blood#L1527" target="_blank" rel="noopener" title="std.sys.Uring.take_send_buf on GitHub">std/sys/uring.blood ↗</a></div>

```blood sig
pub fn std.sys.Uring.take_send_buf(mut u: std.sys.Uring) -> std.bytes.Bytes
```

Reclaims the owned `Bytes` buffer from the most recently popped `SEND` CQE (`has_send_buf`).
Returns an empty buffer if none is pending or it was already taken.

<div class="ref-item" id="std-sys-Uring-try_close" data-of="std.sys.Uring"><a class="ref-name" href="#std-sys-Uring-try_close">std.sys.Uring.try_close</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/uring.blood#L1243" target="_blank" rel="noopener" title="std.sys.Uring.try_close on GitHub">std/sys/uring.blood ↗</a></div>

```blood sig
pub fn std.sys.Uring.try_close(move u: std.sys.Uring) -> std.Result<(), std.sys.Uring>
```

Discards queued-but-unsubmitted SQEs without submitting them, then attempts bounded
cancellation and drain of all submitted `SEND`, `RECV`, and `ACCEPT` ops (closing any
unclaimed accepted descriptors). Returns `Ok(())` once every submitted tracked op is proven
complete and the ring is destroyed, or `Err(u)` leaving the ring open and owned if quiescence
could not be established within the bounded cancel/retry budget (so callers may retry or retain
ownership).

<div class="ref-item" id="std-sys-Uring-tune_tcp" data-of="std.sys.Uring"><a class="ref-name" href="#std-sys-Uring-tune_tcp">std.sys.Uring.tune_tcp</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/uring.blood#L1288" target="_blank" rel="noopener" title="std.sys.Uring.tune_tcp on GitHub">std/sys/uring.blood ↗</a></div>

```blood sig
pub fn std.sys.Uring.tune_tcp(u: std.sys.Uring, fd: std.sys.NativeSocketFd) needs { std.sys.Net }
```

Applies `TCP_NODELAY` to an accepted TCP descriptor (leaving kernel buffer auto-tuning enabled).

</div>

<div class="ref-item" id="std-sys-UringCqe"><a class="ref-name" href="#std-sys-UringCqe">std.sys.UringCqe</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/uring.blood#L150" target="_blank" rel="noopener" title="std.sys.UringCqe on GitHub">std/sys/uring.blood ↗</a></div>

```blood sig
pub struct std.sys.UringCqe { ok: bool, user_data: u64, res: i32, flags: u32, has_send_buf: bool }
```

One completion-queue entry returned by [`std.sys.Uring.pop_cqe`](std-sys.html#std-sys-Uring-pop_cqe). A failed operation has a
negative errno in `res`, so test `res < 0` before reading it as a length or as poll bits:
`-ECANCELED` has the `POLLIN` bit set.
When `has_send_buf` is true, call [`std.sys.Uring.take_send_buf`](std-sys.html#std-sys-Uring-take_send_buf) before the next `pop_cqe`
to reclaim the owned `Bytes` buffer moved into [`std.sys.Uring.push_send`](std-sys.html#std-sys-Uring-push_send) (otherwise the next
`pop_cqe` or [`std.sys.Uring.close`](std-sys.html#std-sys-Uring-close) safely drops it).

<div class="ref-item" id="std-sys-UringWake"><a class="ref-name" href="#std-sys-UringWake">std.sys.UringWake</a><a class="ref-of" href="#of-std-sys-UringWake">4 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/uring.blood#L382" target="_blank" rel="noopener" title="std.sys.UringWake on GitHub">std/sys/uring.blood ↗</a></div>

```blood sig
pub struct std.sys.UringWake
```

Sealed cross-thread Linux `eventfd` wake handle for stopping a sibling `io_uring` worker
blocked in [`std.sys.Uring.submit_and_wait`](std-sys.html#std-sys-Uring-submit_and_wait). Structurally linear (`Portable + Shareable`) via
its private `Atomic<i32>` field (matching [`std.sync.WaitFlag`](std-sync.html#std-sync-WaitFlag) and [`std.sys.Waker`](std-sys.html#std-sys-Waker)): consume
with [`std.sys.UringWake.close`](std-sys.html#std-sys-UringWake-close) strictly after every thread polling it has exited.

<div class="ref-members" id="of-std-sys-UringWake">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-sys-UringWake-close" data-of="std.sys.UringWake"><a class="ref-name" href="#std-sys-UringWake-close">std.sys.UringWake.close</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/uring.blood#L456" target="_blank" rel="noopener" title="std.sys.UringWake.close on GitHub">std/sys/uring.blood ↗</a></div>

```blood sig
pub fn std.sys.UringWake.close(move w: std.sys.UringWake)
```

Closes the underlying `eventfd`. Call only after all rings polling `w` have been closed.

<div class="ref-item" id="std-sys-UringWake-drain" data-of="std.sys.UringWake"><a class="ref-name" href="#std-sys-UringWake-drain">std.sys.UringWake.drain</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/uring.blood#L438" target="_blank" rel="noopener" title="std.sys.UringWake.drain on GitHub">std/sys/uring.blood ↗</a></div>

```blood sig
pub fn std.sys.UringWake.drain(w: std.sys.UringWake)
```

Clears any pending counter on `w` without blocking so a caller can re-arm
[`std.sys.Uring.push_poll_wake`](std-sys.html#std-sys-Uring-push_poll_wake) without spinning on a stale level-triggered readiness event.

Because [`std.sys.UringWake.open`](std-sys.html#std-sys-UringWake-open) opens a non-semaphore `EFD_NONBLOCK` `eventfd`, a single
8-byte `read(2)` atomically resets the entire counter to `0`; only `EINTR` is retried,
avoiding both a redundant `EAGAIN` syscall and livelock under concurrent `signal()` calls.
Drain *before* scanning the associated completion queue (and re-arm before blocking) so a
wake signaled concurrently with the scan is never lost. No-op on non-Linux hosts.

<div class="ref-item" id="std-sys-UringWake-open" data-of="std.sys.UringWake"><a class="ref-name" href="#std-sys-UringWake-open">std.sys.UringWake.open</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/uring.blood#L389" target="_blank" rel="noopener" title="std.sys.UringWake.open on GitHub">std/sys/uring.blood ↗</a></div>

```blood sig
pub fn std.sys.UringWake.open(listener: std.sys.NativeSocketFd) -> std.Option<std.sys.UringWake> needs { std.sys.Net }
```

Opens a non-blocking `eventfd(0, EFD_NONBLOCK | EFD_CLOEXEC)` wake handle on Linux for a
verified host socket `listener` issued by [`std.sys.Net.native_fd`](std-sys.html#std-sys-Net-native_fd), or returns `Option.None`
on non-Linux hosts, under non-native `Net` layers, or on creation failure.

<div class="ref-item" id="std-sys-UringWake-signal" data-of="std.sys.UringWake"><a class="ref-name" href="#std-sys-UringWake-signal">std.sys.UringWake.signal</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/uring.blood#L413" target="_blank" rel="noopener" title="std.sys.UringWake.signal on GitHub">std/sys/uring.blood ↗</a></div>

```blood sig
pub fn std.sys.UringWake.signal(w: std.sys.UringWake)
```

Marks `w` readable (level-triggered; wakes every ring polling `w`). Thread-safe and idempotent.

</div>

<div class="ref-item" id="std-sys-Utf16Invalid"><a class="ref-name" href="#std-sys-Utf16Invalid">std.sys.Utf16Invalid</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/paths.blood#L51" target="_blank" rel="noopener" title="std.sys.Utf16Invalid on GitHub">std/sys/pal/win/paths.blood ↗</a></div>

```blood sig
pub struct std.sys.Utf16Invalid { at: u64 }
```

Why `utf16_to_utf8` failed: the surrogate code unit at `at` is not half of a valid pair.

<div class="ref-item" id="std-sys-WaitIdInfo"><a class="ref-name" href="#std-sys-WaitIdInfo">std.sys.WaitIdInfo</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/process.blood#L91" target="_blank" rel="noopener" title="std.sys.WaitIdInfo on GitHub">std/sys/process.blood ↗</a></div>

```blood sig
pub struct std.sys.WaitIdInfo { pid: i32, exit: Exit }
```

Decoded child identity and termination status from [`std.sys.ProcSys.waitid`](std-sys.html#std-sys-ProcSys-waitid).

<div class="ref-item" id="std-sys-WaitSigInfo"><a class="ref-name" href="#std-sys-WaitSigInfo">std.sys.WaitSigInfo</a><a class="ref-of" href="#of-std-sys-WaitSigInfo">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/process.blood#L60" target="_blank" rel="noopener" title="std.sys.WaitSigInfo on GitHub">std/sys/process.blood ↗</a></div>

```blood sig
pub struct std.sys.WaitSigInfo { signo: i32, errno_val: i32, code: i32, word3: i32, word4: i32, word5: i32, word6: i32, word7: i32, tail: [u64; 12] }
```

POSIX `siginfo_t` buffer passed to [`std.sys.ProcSys.waitid`](std-sys.html#std-sys-ProcSys-waitid), 128 bytes and 8-byte aligned
(`sizeof(siginfo_t) == 128` on LP64 Linux, `104` on Darwin; `alignof == 8` on both).
`signo`, `errno_val`, and `code` sit at byte offsets `0`, `4`, and `8` on both targets.
LP64 Linux inserts a 4-byte pad at offset `12`, so `si_pid` and `si_status` sit at `word4`
(`16`) and `word6` (`24`) on Linux, versus `word3` (`12`) and `word5` (`20`) on Darwin.
Always zero-initialize with [`std.sys.WaitSigInfo.zero`](std-sys.html#std-sys-WaitSigInfo-zero) before calling `waitid`.

<div class="ref-members" id="of-std-sys-WaitSigInfo">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-sys-WaitSigInfo-zero" data-of="std.sys.WaitSigInfo"><a class="ref-name" href="#std-sys-WaitSigInfo-zero">std.sys.WaitSigInfo.zero</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/process.blood#L75" target="_blank" rel="noopener" title="std.sys.WaitSigInfo.zero on GitHub">std/sys/process.blood ↗</a></div>

```blood sig
pub fn std.sys.WaitSigInfo.zero() -> std.sys.WaitSigInfo
```

Returns a zero-initialized [`std.sys.WaitSigInfo`](std-sys.html#std-sys-WaitSigInfo) ready for [`std.sys.ProcSys.waitid`](std-sys.html#std-sys-ProcSys-waitid).
POSIX requires zeroing `si_pid` before a `WNOHANG` call because kernels may return `0`
without clearing the buffer when no waitable child changed state.

</div>

<div class="ref-item" id="std-sys-Waker"><a class="ref-name" href="#std-sys-Waker">std.sys.Waker</a><a class="ref-of" href="#of-std-sys-Waker">6 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/poll.blood#L249" target="_blank" rel="noopener" title="std.sys.Waker on GitHub">std/sys/poll.blood ↗</a></div>

```blood sig
pub struct std.sys.Waker
```

`Shareable` + `Portable` cross-thread wake handle for a [`std.sys.Poller`](std-sys.html#std-sys-Poller) (non-copy, non-discard via its sealed
[`std.rt.AtomicCell`](std-sys.html#std-rt-AtomicCell), so `.clone()` is refused and every handle is explicitly `.release()`d; call `.share()` to
hand a second owned reference to another thread, or borrow across a scoped `fork`).

Multiple concurrent [`std.sys.Waker.wake`](std-sys.html#std-sys-Waker-wake) calls before the next `Poll.wait` drains coalesce
into at most one kernel signal (`eventfd` write on Linux, `EVFILT_USER` `NOTE_TRIGGER` on
Darwin, atomic bit on [`std.sys.Poll.Test`](std-sys.html#std-sys-Poll-Test)). After `Poll.close`, `wake`
is a lock-free no-op and never touches a reused descriptor.

<div class="ref-members" id="of-std-sys-Waker">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-sys-Waker-is_closed" data-of="std.sys.Waker"><a class="ref-name" href="#std-sys-Waker-is_closed">std.sys.Waker.is_closed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/poll.blood#L826" target="_blank" rel="noopener" title="std.sys.Waker.is_closed on GitHub">std/sys/poll.blood ↗</a></div>

```blood sig
pub fn std.sys.Waker.is_closed(w: std.sys.Waker) -> bool
```

Whether the [`std.sys.Poller`](std-sys.html#std-sys-Poller) behind `w` has been closed.

<div class="ref-item" id="std-sys-Waker-release" data-of="std.sys.Waker"><a class="ref-name" href="#std-sys-Waker-release">std.sys.Waker.release</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/poll.blood#L814" target="_blank" rel="noopener" title="std.sys.Waker.release on GitHub">std/sys/poll.blood ↗</a></div>

```blood sig
pub fn std.sys.Waker.release(move w: std.sys.Waker)
```

Drops this [`std.sys.Waker`](std-sys.html#std-sys-Waker) handle; frees the shared wake cell when the last handle (and the
owning [`std.sys.Poller`](std-sys.html#std-sys-Poller)) have been released. Under `BLOOD_RT_LOCKDEP=1` or `strict`, traps
with `TRAP_DEADLOCK` if called while holding any tracked mutex.

<div class="ref-item" id="std-sys-Waker-share" data-of="std.sys.Waker"><a class="ref-name" href="#std-sys-Waker-share">std.sys.Waker.share</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/poll.blood#L807" target="_blank" rel="noopener" title="std.sys.Waker.share on GitHub">std/sys/poll.blood ↗</a></div>

```blood sig
pub fn std.sys.Waker.share(w: std.sys.Waker) -> std.sys.Waker
```

Clones `w` by bumping its atomic reference count (release each clone with
[`std.sys.Waker.release`](std-sys.html#std-sys-Waker-release)).

<div class="ref-item" id="std-sys-Waker-signal_count" data-of="std.sys.Waker"><a class="ref-name" href="#std-sys-Waker-signal_count">std.sys.Waker.signal_count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/poll.blood#L832" target="_blank" rel="noopener" title="std.sys.Waker.signal_count on GitHub">std/sys/poll.blood ↗</a></div>

```blood sig
pub fn std.sys.Waker.signal_count(w: std.sys.Waker) -> u64
```

How many uncoalesced wake attempts `w`'s channel has issued, including retries
after a failed kernel signal.

<div class="ref-item" id="std-sys-Waker-token" data-of="std.sys.Waker"><a class="ref-name" href="#std-sys-Waker-token">std.sys.Waker.token</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/poll.blood#L821" target="_blank" rel="noopener" title="std.sys.Waker.token on GitHub">std/sys/poll.blood ↗</a></div>

```blood sig
pub fn std.sys.Waker.token(w: std.sys.Waker) -> std.sys.Token
```

The [`std.sys.Token`](std-sys.html#std-sys-Token) delivered by `Poll.wait` when `w` triggers.

<div class="ref-item" id="std-sys-Waker-wake" data-of="std.sys.Waker"><a class="ref-name" href="#std-sys-Waker-wake">std.sys.Waker.wake</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/poll.blood#L680" target="_blank" rel="noopener" title="std.sys.Waker.wake on GitHub">std/sys/poll.blood ↗</a></div>

```blood sig
pub fn std.sys.Waker.wake(w: std.sys.Waker)
```

Wakes a thread blocked in `Poll.wait` on `w`'s queue. Thread-safe (`Shareable`), zero-alloc,
1-bit coalesced (repeated calls before `wait` drains emit at most one kernel signal), and a
lock-free no-op after `Poll.close`. Under `BLOOD_RT_LOCKDEP=1` or `strict`, traps with
`TRAP_DEADLOCK` if called while holding any tracked mutex.

</div>

<div class="ref-item" id="std-sys-WatchedSpawn"><a class="ref-name" href="#std-sys-WatchedSpawn">std.sys.WatchedSpawn</a><a class="ref-of" href="#of-std-sys-WatchedSpawn">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/signals.blood#L540" target="_blank" rel="noopener" title="std.sys.WatchedSpawn on GitHub">std/sys/signals.blood ↗</a></div>

```blood sig
pub linear struct std.sys.WatchedSpawn { sigdef: u64, unblock: u64, .. }
```

What a child spawned now must not inherit from the open watchers, read under the process-wide
signal table lock [`std.sys.WatchedSpawn.hold`](std-sys.html#std-sys-WatchedSpawn-hold) takes and [`std.sys.WatchedSpawn.release`](std-sys.html#std-sys-WatchedSpawn-release)
gives back around one `posix_spawn`, so no watcher opens or closes in between; a pipe that sets
its own `FD_CLOEXEC` after `pipe()` (Darwin) holds that same lock across the pipe and the flag,
so no child starts inside the window where the end would still be inheritable. Both sets are
`sigset_t` first words: `sigdef` holds the signals a Darwin watcher or an owning
[`std.sys.SigpipeGuard`](std-sys.html#std-sys-SigpipeGuard) (on Linux and Darwin) set to `SIG_IGN` over a disposition that was not
`SIG_IGN` (`exec` keeps `SIG_IGN` but resets a caught handler, so the child gets `SIG_DFL`
either way), and `unblock` the signals a Linux watcher blocked over a mask its thread had left
clear, one a worker thread created after the opener inherits through `pthread_create` included.
A signal the process already ignored (`nohup`, inherited `SIG_IGN`, or permanent
[`std.sys.Process.ignore_sigpipe`](std-sys.html#std-sys-Process-ignore_sigpipe)), or that the spawning thread blocked before its own watcher
for it opened, stays so in the child. Linear, so the lock is always given back; open or close
no watcher or `SigpipeGuard` while holding one.

<div class="ref-members" id="of-std-sys-WatchedSpawn">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-sys-WatchedSpawn-hold" data-of="std.sys.WatchedSpawn"><a class="ref-name" href="#std-sys-WatchedSpawn-hold">std.sys.WatchedSpawn.hold</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/signals.blood#L553" target="_blank" rel="noopener" title="std.sys.WatchedSpawn.hold on GitHub">std/sys/signals.blood ↗</a></div>

```blood sig
pub fn std.sys.WatchedSpawn.hold() -> std.sys.WatchedSpawn
```

Locks the signal table and answers what a child spawned before [`std.sys.WatchedSpawn.release`](std-sys.html#std-sys-WatchedSpawn-release)
must not inherit from the watchers and [`std.sys.SigpipeGuard`](std-sys.html#std-sys-SigpipeGuard) guards open now: the Darwin
watcher dispositions, any owning scoped `SIGPIPE` ignore (Linux and Darwin), and the Linux
masks the open watchers installed. Each host answers from one pass under `SIG_TBL_LOCK`: the
Darwin walk reads the per-signal counts and saved handlers, while the Linux one reads the
live-watcher and deferred-slot counts, flushing any eligible deferred unblocks for the calling
thread and reporting both still-deferred and flushed bits in `unblock`.

<div class="ref-item" id="std-sys-WatchedSpawn-release" data-of="std.sys.WatchedSpawn"><a class="ref-name" href="#std-sys-WatchedSpawn-release">std.sys.WatchedSpawn.release</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/signals.blood#L587" target="_blank" rel="noopener" title="std.sys.WatchedSpawn.release on GitHub">std/sys/signals.blood ↗</a></div>

```blood sig
pub fn std.sys.WatchedSpawn.release(move held: std.sys.WatchedSpawn)
```

Spends `held` and unlocks the signal table [`std.sys.WatchedSpawn.hold`](std-sys.html#std-sys-WatchedSpawn-hold) locked.

</div>

<div class="ref-item" id="std-sys-WinByHandleFileInfo"><a class="ref-name" href="#std-sys-WinByHandleFileInfo">std.sys.WinByHandleFileInfo</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/fs.blood#L259" target="_blank" rel="noopener" title="std.sys.WinByHandleFileInfo on GitHub">std/sys/pal/win/fs.blood ↗</a></div>

```blood sig
pub struct std.sys.WinByHandleFileInfo { attrs: u32, creation_lo: u32, creation_hi: u32, access_lo: u32, access_hi: u32, write_lo: u32, write_hi: u32, volume_serial: u32, size_hi: u32, size_lo: u32, nlink: u32, index_hi: u32, index_lo: u32 }
```

Win32 `BY_HANDLE_FILE_INFORMATION` (52 bytes).

<div class="ref-item" id="std-sys-WinConsoleScreenBufferInfo"><a class="ref-name" href="#std-sys-WinConsoleScreenBufferInfo">std.sys.WinConsoleScreenBufferInfo</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/host.blood#L87" target="_blank" rel="noopener" title="std.sys.WinConsoleScreenBufferInfo on GitHub">std/sys/pal/win/host.blood ↗</a></div>

```blood sig
pub struct std.sys.WinConsoleScreenBufferInfo { size_x: i16, size_y: i16, cur_x: i16, cur_y: i16, attrs: u16, win_left: i16, win_top: i16, win_right: i16, win_bottom: i16, max_x: i16, max_y: i16 }
```

Win32 `CONSOLE_SCREEN_BUFFER_INFO` (`<wincon.h>`, 22 bytes, 2-aligned), shared with `pkg/terminal`.
Visible viewport dimensions live in `srWindow` (`win_left..=win_right`, `win_top..=win_bottom`);
`size_x`/`size_y` (`dwSize`) is the scrollback buffer size and must NEVER be used as viewport rows.

<div class="ref-item" id="std-sys-WinDirPackStep"><a class="ref-name" href="#std-sys-WinDirPackStep">std.sys.WinDirPackStep</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/fs/convert.blood#L296" target="_blank" rel="noopener" title="std.sys.WinDirPackStep on GitHub">std/sys/pal/win/fs/convert.blood ↗</a></div>

```blood sig
pub struct std.sys.WinDirPackStep { written: u64, next_off: u64, no_space: bool }
```

Result of one incremental step of `win_pack_dir_info_step` over a native
`FILE_ID_BOTH_DIR_INFO` batch buffer.

<div class="ref-item" id="std-sys-WinFileAttrData"><a class="ref-name" href="#std-sys-WinFileAttrData">std.sys.WinFileAttrData</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/fs.blood#L244" target="_blank" rel="noopener" title="std.sys.WinFileAttrData on GitHub">std/sys/pal/win/fs.blood ↗</a></div>

```blood sig
pub struct std.sys.WinFileAttrData { attrs: u32, creation_lo: u32, creation_hi: u32, access_lo: u32, access_hi: u32, write_lo: u32, write_hi: u32, size_hi: u32, size_lo: u32 }
```

Win32 `WIN32_FILE_ATTRIBUTE_DATA` (36 bytes).

<div class="ref-item" id="std-sys-WinFileAttrTagInfo"><a class="ref-name" href="#std-sys-WinFileAttrTagInfo">std.sys.WinFileAttrTagInfo</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/fs.blood#L302" target="_blank" rel="noopener" title="std.sys.WinFileAttrTagInfo on GitHub">std/sys/pal/win/fs.blood ↗</a></div>

```blood sig
pub struct std.sys.WinFileAttrTagInfo { attrs: u32, reparse_tag: u32 }
```

Win32 `FILE_ATTRIBUTE_TAG_INFO` (8 bytes, align 4).

<div class="ref-item" id="std-sys-WinFileBasicInfo"><a class="ref-name" href="#std-sys-WinFileBasicInfo">std.sys.WinFileBasicInfo</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/fs.blood#L278" target="_blank" rel="noopener" title="std.sys.WinFileBasicInfo on GitHub">std/sys/pal/win/fs.blood ↗</a></div>

```blood sig
pub struct std.sys.WinFileBasicInfo { creation_time: i64, last_access_time: i64, last_write_time: i64, change_time: i64, file_attributes: u32, _pad: u32 }
```

Win32 `FILE_BASIC_INFO` (40 bytes, align 8).

<div class="ref-item" id="std-sys-WinFileStandardInfo"><a class="ref-name" href="#std-sys-WinFileStandardInfo">std.sys.WinFileStandardInfo</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/fs.blood#L290" target="_blank" rel="noopener" title="std.sys.WinFileStandardInfo on GitHub">std/sys/pal/win/fs.blood ↗</a></div>

```blood sig
pub struct std.sys.WinFileStandardInfo { alloc_size: i64, eof_size: i64, num_links: u32, delete_pending: u8, dir: u8, _pad: u16 }
```

Win32 `FILE_STANDARD_INFO` (24 bytes, align 8).

<div class="ref-item" id="std-sys-WinFindDataW"><a class="ref-name" href="#std-sys-WinFindDataW">std.sys.WinFindDataW</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/fs.blood#L311" target="_blank" rel="noopener" title="std.sys.WinFindDataW on GitHub">std/sys/pal/win/fs.blood ↗</a></div>

```blood sig
pub struct std.sys.WinFindDataW { attrs: u32, creation_lo: u32, creation_hi: u32, access_lo: u32, access_hi: u32, write_lo: u32, write_hi: u32, size_hi: u32, size_lo: u32, reserved0: u32, reserved1: u32, file_name: [u16; 260], alt_file_name: [u16; 14] }
```

Win32 `WIN32_FIND_DATAW` (592 bytes, align 4; `FILETIME` split into `{u32, u32}` so
`reserved0` sits at exact offset `36` and `file_name` at offset `44`).

<div class="ref-item" id="std-sys-WinInputRecord"><a class="ref-name" href="#std-sys-WinInputRecord">std.sys.WinInputRecord</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/host.blood#L108" target="_blank" rel="noopener" title="std.sys.WinInputRecord on GitHub">std/sys/pal/win/host.blood ↗</a></div>

```blood sig
pub struct std.sys.WinInputRecord { event_type: u16, pad: u16, d0: u32, d1: u32, d2: u32, d3: u32 }
```

Win32 `INPUT_RECORD` (`<wincontypes.h>`, 20 bytes, 4-aligned), shared with `pkg/terminal`.
`d0..d3` hold the 16-byte `Event` union starting at byte offset 4:
- `KEY_EVENT (0x0001)`: `d0` = `bKeyDown`, `d1` low 16 = `wRepeatCount`, `d1` high 16 = `wVirtualKeyCode`,
  `d2` low 16 = `wVirtualScanCode`, `d2` high 16 = `uChar.UnicodeChar`, `d3` = `dwControlKeyState`.
- `WINDOW_BUFFER_SIZE_EVENT (0x0004)`: `d0` low 16 = `dwSize.X`, `d0` high 16 = `dwSize.Y`.

<div class="ref-item" id="std-sys-WinOverlapped"><a class="ref-name" href="#std-sys-WinOverlapped">std.sys.WinOverlapped</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/fs.blood#L233" target="_blank" rel="noopener" title="std.sys.WinOverlapped on GitHub">std/sys/pal/win/fs.blood ↗</a></div>

```blood sig
pub struct std.sys.WinOverlapped { internal: u64, internal_high: u64, offset_low: u32, offset_high: u32, h_event: u64 }
```

Win64 `OVERLAPPED` (32 bytes, zero `Ptr<T>` fields).

<div class="ref-item" id="std-sys-WinPollMeta"><a class="ref-name" href="#std-sys-WinPollMeta">std.sys.WinPollMeta</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/poll.blood#L42" target="_blank" rel="noopener" title="std.sys.WinPollMeta on GitHub">std/sys/pal/win/poll.blood ↗</a></div>

```blood sig
pub struct std.sys.WinPollMeta { fd: i32, slot_gen: u32, token: Token, interest: Interest, is_wake: bool }
```

Parallel registration metadata stored beside `Poller.win_fds` on Windows (`win_fds[i]` <->
`win_meta[i]`). `is_wake` distinguishes the poller's private loopback wake socket by slot
identity rather than by `Token` value, so a user socket sharing the same `Token` is never
drained or misclassified as the waker.

<div class="ref-item" id="std-sys-Winsize"><a class="ref-name" href="#std-sys-Winsize">std.sys.Winsize</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/host.blood#L550" target="_blank" rel="noopener" title="std.sys.Winsize on GitHub">std/sys/host.blood ↗</a></div>

```blood sig
pub struct std.sys.Winsize { rows: u16, cols: u16, x_pixels: u16, y_pixels: u16 }
```

A terminal's size in character cells and pixels, as `TIOCGWINSZ` answers it.

<div class="ref-item" id="std-sys-WinWatchArmResult"><a class="ref-name" href="#std-sys-WinWatchArmResult">std.sys.WinWatchArmResult</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/watch.blood#L119" target="_blank" rel="noopener" title="std.sys.WinWatchArmResult on GitHub">std/sys/pal/watch.blood ↗</a></div>

```blood sig
pub struct std.sys.WinWatchArmResult { armed: bool, gle: u32 }
```

Outcome of arming `ReadDirectoryChangesExW` or `ReadDirectoryChangesW`.

<div class="ref-item" id="std-sys-WinWatchCancelResult"><a class="ref-name" href="#std-sys-WinWatchCancelResult">std.sys.WinWatchCancelResult</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/watch.blood#L126" target="_blank" rel="noopener" title="std.sys.WinWatchCancelResult on GitHub">std/sys/pal/watch.blood ↗</a></div>

```blood sig
pub struct std.sys.WinWatchCancelResult { cancelled: bool, gle: u32 }
```

Outcome of `CancelIoEx(h_dir, cell)`.

<div class="ref-item" id="std-sys-WinWatchCell"><a class="ref-name" href="#std-sys-WinWatchCell">std.sys.WinWatchCell</a><a class="ref-of" href="#of-std-sys-WinWatchCell">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/watch.blood#L267" target="_blank" rel="noopener" title="std.sys.WinWatchCell on GitHub">std/sys/pal/watch.blood ↗</a></div>

```blood sig
pub struct std.sys.WinWatchCell
```

One pinned `OVERLAPPED` + notify-buffer cell from [`std.sys.pal_watch_win_cell_alloc`](std-sys.html#std-sys-pal_watch_win_cell_alloc). Opaque
and move-only: the kernel writes into it while a request is armed, so only an address the PAL
allocated may reach `ReadDirectoryChangesExW`, `CancelIoEx` or `cell_free`.

<div class="ref-members" id="of-std-sys-WinWatchCell">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-sys-WinWatchCell-owns" data-of="std.sys.WinWatchCell"><a class="ref-name" href="#std-sys-WinWatchCell-owns">std.sys.WinWatchCell.owns</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/watch.blood#L273" target="_blank" rel="noopener" title="std.sys.WinWatchCell.owns on GitHub">std/sys/pal/watch.blood ↗</a></div>

```blood sig
pub fn std.sys.WinWatchCell.owns(cell: std.sys.WinWatchCell, ov_ptr: u64) -> bool
```

Whether a completion's `OVERLAPPED` address (`WinWatchCompletion.ov_ptr`) is `cell`'s, which
is how a completion is matched to the root whose request it retires.

</div>

<div class="ref-item" id="std-sys-WinWatchCompletion"><a class="ref-name" href="#std-sys-WinWatchCompletion">std.sys.WinWatchCompletion</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/watch.blood#L93" target="_blank" rel="noopener" title="std.sys.WinWatchCompletion on GitHub">std/sys/pal/watch.blood ↗</a></div>

```blood sig
pub struct std.sys.WinWatchCompletion { key: u64, ov_ptr: u64, internal: u64, transferred: u32 }
```

One unpacked Win64 `OVERLAPPED_ENTRY` returned by `GetQueuedCompletionStatusEx`.

<div class="ref-item" id="std-sys-WinWatchDir"><a class="ref-name" href="#std-sys-WinWatchDir">std.sys.WinWatchDir</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/watch.blood#L259" target="_blank" rel="noopener" title="std.sys.WinWatchDir on GitHub">std/sys/pal/watch.blood ↗</a></div>

```blood sig
pub struct std.sys.WinWatchDir
```

An overlapped directory `HANDLE` from [`std.sys.pal_watch_win_open_dir`](std-sys.html#std-sys-pal_watch_win_open_dir), checked to be a
directory. Opaque and move-only, like [`std.sys.WinWatchPort`](std-sys.html#std-sys-WinWatchPort).

<div class="ref-item" id="std-sys-WinWatchOverlapped"><a class="ref-name" href="#std-sys-WinWatchOverlapped">std.sys.WinWatchOverlapped</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/watch.blood#L102" target="_blank" rel="noopener" title="std.sys.WinWatchOverlapped on GitHub">std/sys/pal/watch.blood ↗</a></div>

```blood sig
pub struct std.sys.WinWatchOverlapped { ok: bool, transferred: u32, gle: u32 }
```

Outcome of `GetOverlappedResult(h_dir, cell, &transferred, FALSE)`.

<div class="ref-item" id="std-sys-WinWatchPollResult"><a class="ref-name" href="#std-sys-WinWatchPollResult">std.sys.WinWatchPollResult</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/watch.blood#L110" target="_blank" rel="noopener" title="std.sys.WinWatchPollResult on GitHub">std/sys/pal/watch.blood ↗</a></div>

```blood sig
pub struct std.sys.WinWatchPollResult { ok: bool, timed_out: bool, count: u32, gle: u32 }
```

Outcome of one `GetQueuedCompletionStatusEx` poll.

<div class="ref-item" id="std-sys-WinWatchPort"><a class="ref-name" href="#std-sys-WinWatchPort">std.sys.WinWatchPort</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/watch.blood#L252" target="_blank" rel="noopener" title="std.sys.WinWatchPort on GitHub">std/sys/pal/watch.blood ↗</a></div>

```blood sig
pub struct std.sys.WinWatchPort
```

A private Win32 I/O completion port from [`std.sys.pal_watch_win_iocp_create`](std-sys.html#std-sys-pal_watch_win_iocp_create). Opaque and
move-only (non-`Copy`, non-`Shareable`): only the PAL makes one, so no caller can hand it a
forged `HANDLE`.

<div class="ref-item" id="std-sys-WinWideEncoded"><a class="ref-name" href="#std-sys-WinWideEncoded">std.sys.WinWideEncoded</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/paths.blood#L37" target="_blank" rel="noopener" title="std.sys.WinWideEncoded on GitHub">std/sys/pal/win/paths.blood ↗</a></div>

```blood sig
pub struct std.sys.WinWideEncoded { storage: WinWideStorage, len: u64 }
```

Result of encoding a UTF-8 string into a caller-owned `(WinWideScratch, Vec<u16>)` pair.
`len` counts UTF-16 code units excluding the trailing `0u16` NUL (`buf[len] == 0u16`).

<div class="ref-item" id="std-sys-WinWideScratch"><a class="ref-name" href="#std-sys-WinWideScratch">std.sys.WinWideScratch</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/paths.blood#L22" target="_blank" rel="noopener" title="std.sys.WinWideScratch on GitHub">std/sys/pal/win/paths.blood ↗</a></div>

```blood sig
pub struct std.sys.WinWideScratch { units: [u16; 272] }
```

Caller-owned `544`-byte stack buffer for NUL-terminated Win32 UTF-16 wide paths and host
strings (`GetEnvironmentVariableW`, `CreateFileW`, etc.), eliminating heap allocations on the
common path without closure nesting.

<div class="ref-item" id="std-sys-WsaData"><a class="ref-name" href="#std-sys-WsaData">std.sys.WsaData</a><a class="ref-of" href="#of-std-sys-WsaData">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/net.blood#L75" target="_blank" rel="noopener" title="std.sys.WsaData on GitHub">std/sys/pal/win/net.blood ↗</a></div>

```blood sig
pub struct std.sys.WsaData { version: u16, high_version: u16, max_sockets: u16, max_udp_dg: u16, vendor_info: u64, description: [u8; 257], system_status: [u8; 129] }
```

Win64 (`_WIN64`) `WSADATA` (408 bytes, 8-byte aligned) for `WSAStartup(0x0202, ...)`.
Uses `u64` for `vendor_info` (`char *lpVendorInfo`) because `mut @repr(C)` out-structs forbid
`Ptr<T>` fields.

<div class="ref-members" id="of-std-sys-WsaData">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-sys-WsaData-zero" data-of="std.sys.WsaData"><a class="ref-name" href="#std-sys-WsaData-zero">std.sys.WsaData.zero</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/net.blood#L86" target="_blank" rel="noopener" title="std.sys.WsaData.zero on GitHub">std/sys/pal/win/net.blood ↗</a></div>

```blood sig
pub fn std.sys.WsaData.zero() -> std.sys.WsaData
```

Zero-initialized `WsaData` on the stack for `WSAStartup`.

</div>

<div class="ref-item" id="std-sys-WsaPollFd"><a class="ref-name" href="#std-sys-WsaPollFd">std.sys.WsaPollFd</a><a class="ref-of" href="#of-std-sys-WsaPollFd">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/net.blood#L102" target="_blank" rel="noopener" title="std.sys.WsaPollFd on GitHub">std/sys/pal/win/net.blood ↗</a></div>

```blood sig
pub struct std.sys.WsaPollFd { sock: u64, events: i16, revents: i16, pad: u32 }
```

Win64 `WSAPOLLFD` (16 bytes, 8-byte aligned): 64-bit `SOCKET`, `SHORT events`, `SHORT revents`,
and explicit 4-byte trailing padding.

<div class="ref-members" id="of-std-sys-WsaPollFd">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-sys-WsaPollFd-new" data-of="std.sys.WsaPollFd"><a class="ref-name" href="#std-sys-WsaPollFd-new">std.sys.WsaPollFd.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/net.blood#L124" target="_blank" rel="noopener" title="std.sys.WsaPollFd.new on GitHub">std/sys/pal/win/net.blood ↗</a></div>

```blood sig
pub fn std.sys.WsaPollFd.new(sock: u64, events: i16) -> std.sys.WsaPollFd
```

Constructs a single-socket `WsaPollFd` waiting for `events` (`WSA_POLL*`).

</div>


## Enums

<div class="ref-item" id="std-os-Durability"><a class="ref-name" href="#std-os-Durability">std.os.Durability</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/tree.blood#L12" target="_blank" rel="noopener" title="std.os.Durability on GitHub">std/sys/fs/tree.blood ↗</a></div>

```blood sig
pub enum std.os.Durability { Synced, RenameOnly }
```

Replacing a file. One path for every save: a new temp file beside the target, opened
with `O_EXCL` under a name no other process or call shares, then `rename`d over it, so a
reader sees the old bytes or the new ones and never a mix.

How much `std.os.replace_file` does to keep a save across a crash or power loss.

- `Synced`: The default: flush the new file (`std.os.sync`) before the `rename` and its directory after it, so a save that returned survives a power loss.
- `RenameOnly`: Only atomic: a crash can lose a save that returned, or keep an empty or partial file on file systems that reorder the `rename` ahead of the data. For benchmarks.

<div class="ref-item" id="std-os-FlockMode"><a class="ref-name" href="#std-os-FlockMode">std.os.FlockMode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/os.blood#L629" target="_blank" rel="noopener" title="std.os.FlockMode on GitHub">std/sys/fs/os.blood ↗</a></div>

```blood sig
pub enum std.os.FlockMode { Shared, SharedNonBlocking, Exclusive, ExclusiveNonBlocking, RangeShared { start: u64, len: u64 }, RangeExclusive { start: u64, len: u64 }, RangeTestExclusive { start: u64, len: u64 }, RangeUnlock { start: u64, len: u64 }, Unlock }
```

An advisory lock ask: whole-file (`flock`) or non-blocking Open File Description byte-range
(`fcntl` `F_OFD_SETLK` / `F_OFD_GETLK`) operations.

<div class="ref-item" id="std-os-SyncMode"><a class="ref-name" href="#std-os-SyncMode">std.os.SyncMode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/os.blood#L740" target="_blank" rel="noopener" title="std.os.SyncMode on GitHub">std/sys/fs/os.blood ↗</a></div>

```blood sig
pub enum std.os.SyncMode { Ordered, Stable }
```

How hard a flush pushes the file's bytes out: `Ordered` lands the data blocks in a
crash-consistent order for a fraction of the stable flush's cost (Linux `fdatasync`,
macOS `F_BARRIERFSYNC`); `Stable` also pushes metadata through the drive's own cache
(Linux `fsync`, macOS `F_FULLFSYNC` — `std.os.sync`). A local edit asks `Ordered`;
a seal others may build on asks `Stable`.

<div class="ref-item" id="std-rt-ClotmonEvent"><a class="ref-name" href="#std-rt-ClotmonEvent">std.rt.ClotmonEvent</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/clotmon.blood#L54" target="_blank" rel="noopener" title="std.rt.ClotmonEvent on GitHub">std/sys/clotmon.blood ↗</a></div>

```blood sig
pub enum ClotmonEvent { None, StarvationWake }
```

What one tick asks the runtime to do.

- `StarvationWake`: Check for a wake / elastic carrier; never a trap or guaranteed spawn.

<div class="ref-item" id="std-rt-CtlMode"><a class="ref-name" href="#std-rt-CtlMode">std.rt.CtlMode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/width_ctl.blood#L61" target="_blank" rel="noopener" title="std.rt.CtlMode on GitHub">std/sys/width_ctl.blood ↗</a></div>

```blood sig
pub enum CtlMode { ObserveOnly, Active }
```

Whether the controller only recommends (`ObserveOnly`) or also applies its target (`Active`).

<div class="ref-item" id="std-rt-CtlPhase"><a class="ref-name" href="#std-rt-CtlPhase">std.rt.CtlPhase</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/width_ctl.blood#L68" target="_blank" rel="noopener" title="std.rt.CtlPhase on GitHub">std/sys/width_ctl.blood ↗</a></div>

```blood sig
pub enum CtlPhase { Cruise, ProbeUp, Drain }
```

The controller's phase: holding, probing one extra slot, or cooling down after a shed.

<div class="ref-item" id="std-rt-CtlReason"><a class="ref-name" href="#std-rt-CtlReason">std.rt.CtlReason</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/width_ctl.blood#L76" target="_blank" rel="noopener" title="std.rt.CtlReason on GitHub">std/sys/width_ctl.blood ↗</a></div>

```blood sig
pub enum CtlReason { Init, Steady, EntitlementChanged, CfsThrottle, VmSteal, PsiPressure, MemPressure, WakeLag, ProbeStart, ProbeAccepted, ProbeRejected, IdleHold, MutexContended }
```

Why a step decided what it did.

<div class="ref-item" id="std-rt-TasksStatsSink"><a class="ref-name" href="#std-rt-TasksStatsSink">std.rt.TasksStatsSink</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/clotmon.blood#L388" target="_blank" rel="noopener" title="std.rt.TasksStatsSink on GitHub">std/sys/clotmon.blood ↗</a></div>

```blood sig
pub enum TasksStatsSink { Off, StdErr, Fd { fd: i32 } }
```

Where `blood.tasks.stats.v1` should be written.

<div class="ref-item" id="std-sys-AtomicCommitError"><a class="ref-name" href="#std-sys-AtomicCommitError">std.sys.AtomicCommitError</a><a class="ref-of" href="#of-std-sys-AtomicCommitError">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs.blood#L1263" target="_blank" rel="noopener" title="std.sys.AtomicCommitError on GitHub">std/sys/fs.blood ↗</a></div>

```blood sig
pub enum std.sys.AtomicCommitError { Sync { error: IoError }, Close { error: IoError }, Rename { error: IoError }, SyncDir { error: IoError } }
```

Failure stage reported by [`std.sys.AtomicFile.commit_durable_staged`](std-sys.html#std-sys-AtomicFile-commit_durable_staged).

Variants split strictly across the `rename` boundary so callers know whether the target path
was already replaced:
- `Sync`, `Close`, and `Rename` fail before publication: the staging descriptor is closed, its
  sibling temp file is removed (ignoring secondary errors), any existing target is untouched,
  and `error` carries the target's display path.
- `SyncDir` fails after `rename` already replaced the target: the new file stays in place
  (never unlinked), and `error` is the exact [`std.sys.IoError`](std-sys.html#std-sys-IoError) returned by
  [`std.sys.Fs.sync_dir_os`](std-sys.html#std-sys-Fs-sync_dir_os).

- `Sync { error: IoError }`: Flushing the staging descriptor (`Fs.sync`) failed before `rename`.
- `Close { error: IoError }`: Closing the staging descriptor (`Fs.close`) failed before `rename`.
- `Rename { error: IoError }`: Renaming the staging file over the target (`Fs.rename_os`) failed.
- `SyncDir { error: IoError }`: Flushing the parent directory (`Fs.sync_dir_os`) failed after `rename` succeeded.

<div class="ref-members" id="of-std-sys-AtomicCommitError">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-sys-AtomicCommitError-into_io_error" data-of="std.sys.AtomicCommitError"><a class="ref-name" href="#std-sys-AtomicCommitError-into_io_error">std.sys.AtomicCommitError.into_io_error</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs.blood#L1280" target="_blank" rel="noopener" title="std.sys.AtomicCommitError.into_io_error on GitHub">std/sys/fs.blood ↗</a></div>

```blood sig
pub fn std.sys.AtomicCommitError.into_io_error(move e: std.sys.AtomicCommitError) -> std.sys.IoError
```

Unwraps the underlying [`std.sys.IoError`](std-sys.html#std-sys-IoError), discarding which commit stage failed.

<div class="ref-item" id="std-sys-AtomicCommitError-is_published" data-of="std.sys.AtomicCommitError"><a class="ref-name" href="#std-sys-AtomicCommitError-is_published">std.sys.AtomicCommitError.is_published</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs.blood#L1275" target="_blank" rel="noopener" title="std.sys.AtomicCommitError.is_published on GitHub">std/sys/fs.blood ↗</a></div>

```blood sig
pub fn std.sys.AtomicCommitError.is_published(e: std.sys.AtomicCommitError) -> bool
```

Whether `rename` already replaced the target before the failure (`true` only for `SyncDir`).

</div>

<div class="ref-item" id="std-sys-Cap"><a class="ref-name" href="#std-sys-Cap">std.sys.Cap</a><a class="ref-of" href="#of-std-sys-Cap">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/caps.blood#L50" target="_blank" rel="noopener" title="std.sys.Cap on GitHub">std/sys/caps.blood ↗</a></div>

```blood sig
pub enum std.sys.Cap { IoUring, IoUringDeferTaskrun, IoUringNoSqarray, MembarrierPrivateExpedited, Epoll, Kqueue, Iocp, OsSyncWait, WaitOnAddress }
```

Optional platform capabilities with a live runtime probe (or OS-floor presence).

<div class="ref-members" id="of-std-sys-Cap">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-sys-Cap-fallback" data-of="std.sys.Cap"><a class="ref-name" href="#std-sys-Cap-fallback">std.sys.Cap.fallback</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/caps.blood#L78" target="_blank" rel="noopener" title="std.sys.Cap.fallback on GitHub">std/sys/caps.blood ↗</a></div>

```blood sig
pub fn std.sys.Cap.fallback(c: std.sys.Cap) -> str
```

Documented fallback when `c` is `No` or `Denied`.

<div class="ref-item" id="std-sys-Cap-name" data-of="std.sys.Cap"><a class="ref-name" href="#std-sys-Cap-name">std.sys.Cap.name</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/caps.blood#L63" target="_blank" rel="noopener" title="std.sys.Cap.name on GitHub">std/sys/caps.blood ↗</a></div>

```blood sig
pub fn std.sys.Cap.name(c: std.sys.Cap) -> str
```

Stable short key used by [`std.sys.CapSnapshot.format`](std-sys.html#std-sys-CapSnapshot-format).

</div>

<div class="ref-item" id="std-sys-CapState"><a class="ref-name" href="#std-sys-CapState">std.sys.CapState</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/caps.blood#L42" target="_blank" rel="noopener" title="std.sys.CapState on GitHub">std/sys/caps.blood ↗</a></div>

```blood sig
pub enum std.sys.CapState { Yes, No, Denied }
```

Result of probing one optional OS/kernel capability.
`No` covers both absent features and transient probe resource exhaustion (`ENOMEM`, `EMFILE`,
`ENFILE`). `Denied` covers explicit policy refusal (`EPERM`, `EACCES`).

<div class="ref-item" id="std-sys-ChildEnv"><a class="ref-name" href="#std-sys-ChildEnv">std.sys.ChildEnv</a><a class="ref-of" href="#of-std-sys-ChildEnv">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/env.blood#L85" target="_blank" rel="noopener" title="std.sys.ChildEnv on GitHub">std/sys/env.blood ↗</a></div>

```blood sig
pub enum std.sys.ChildEnv { Inherit, InheritWith { patch: EnvPatch }, Exact { env: EnvMap } }
```

Declarative environment specification for spawning a child process.

- `Inherit`: Inherit the active environment (subject to the process layer's default filter).
- `InheritWith { patch: EnvPatch }`: Inherit the active environment and apply `patch` on top.
- `Exact { env: EnvMap }`: Pass `env` verbatim, without inheriting or filtering anything.

<div class="ref-members" id="of-std-sys-ChildEnv">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-sys-ChildEnv-clear" data-of="std.sys.ChildEnv"><a class="ref-name" href="#std-sys-ChildEnv-clear">std.sys.ChildEnv.clear</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/env.blood#L95" target="_blank" rel="noopener" title="std.sys.ChildEnv.clear on GitHub">std/sys/env.blood ↗</a></div>

```blood sig
pub fn std.sys.ChildEnv.clear() -> std.sys.ChildEnv
```

An explicitly empty child environment (`Exact { env: EnvMap.empty() }`).

</div>

<div class="ref-item" id="std-sys-ChildPhase"><a class="ref-name" href="#std-sys-ChildPhase">std.sys.ChildPhase</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/process.blood#L429" target="_blank" rel="noopener" title="std.sys.ChildPhase on GitHub">std/sys/process.blood ↗</a></div>

```blood sig
pub enum std.sys.ChildPhase { Built, Spawned { pid: SpawnPid }, Reaped { exit: Exit, pgid: std.Option<i32> } }
```

How far one child got: `Built` before `posix_spawn` starts it, `Spawned` while it runs, and
`Reaped` once `waitpid` reported how it ended. `pgid` stays `Some(pid)` on `Reaped` only when
the child led its own process group (`grouped`) and `kill(-pid, 0)` did not report `ESRCH`
right after reaping (meaning a descendant still held the group alive); it is cleared once
signalled.

<div class="ref-item" id="std-sys-ColorMode"><a class="ref-name" href="#std-sys-ColorMode">std.sys.ColorMode</a><a class="ref-of" href="#of-std-sys-ColorMode">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/color.blood#L7" target="_blank" rel="noopener" title="std.sys.ColorMode on GitHub">std/sys/color.blood ↗</a></div>

```blood sig
pub enum std.sys.ColorMode { Never, Always, Auto }
```

When output is painted with ANSI color: never, always, or auto (a terminal, honoring
`NO_COLOR`, `FORCE_COLOR`, and `CLICOLOR_FORCE`).

<div class="ref-members" id="of-std-sys-ColorMode">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-sys-ColorMode-is_enabled" data-of="std.sys.ColorMode"><a class="ref-name" href="#std-sys-ColorMode-is_enabled">std.sys.ColorMode.is_enabled</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/color.blood#L45" target="_blank" rel="noopener" title="std.sys.ColorMode.is_enabled on GitHub">std/sys/color.blood ↗</a></div>

```blood sig
pub fn std.sys.ColorMode.is_enabled(c: std.sys.ColorMode, fd: i32) -> bool needs { std.sys.Env, std.sys.Stdio, std.os.Libc }
```

Whether ANSI color output should be emitted on `fd` (`1` for stdout, `2` for stderr):
- Explicit `ColorMode.Never` -> `false`.
- Explicit `ColorMode.Always` -> `true`, except on a Windows console that refuses
  `ENABLE_VIRTUAL_TERMINAL_PROCESSING` (pipes and files still return `true`).
- `ColorMode.Auto`:
  1. Non-empty `NO_COLOR` disables color (no-color.org).
  2. Non-empty, non-`"0"` `FORCE_COLOR` or `CLICOLOR_FORCE` enables color, still returning
     `false` on a Windows console that refuses `ENABLE_VIRTUAL_TERMINAL_PROCESSING` so legacy
     consoles never receive raw escapes.
  3. `CLICOLOR=0` or `TERM=dumb` disables color.
  4. Otherwise requires `Stdio.is_tty(fd)`, and on Windows idempotently enables virtual
     terminal processing on real consoles.

<div class="ref-item" id="std-sys-ColorMode-parse" data-of="std.sys.ColorMode"><a class="ref-name" href="#std-sys-ColorMode-parse">std.sys.ColorMode.parse</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/color.blood#L11" target="_blank" rel="noopener" title="std.sys.ColorMode.parse on GitHub">std/sys/color.blood ↗</a></div>

```blood sig
pub fn std.sys.ColorMode.parse(text: str) -> std.sys.ColorMode fails { std.Malformed }
```

Parses exactly `"never"`, `"always"` or `"auto"`, failing `std.Malformed { at: 0 }`
otherwise.

</div>

<div class="ref-item" id="std-sys-CopyMode"><a class="ref-name" href="#std-sys-CopyMode">std.sys.CopyMode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs.blood#L349" target="_blank" rel="noopener" title="std.sys.CopyMode on GitHub">std/sys/fs.blood ↗</a></div>

```blood sig
pub enum std.sys.CopyMode { Preserve, Default }
```

Which permission bits a copy gives the file it lands: the source's own `0o777` bits without
setuid, setgid or sticky (`Preserve`), or the `0o644` a newly created file gets (`Default`).

<div class="ref-item" id="std-sys-CopyOverwrite"><a class="ref-name" href="#std-sys-CopyOverwrite">std.sys.CopyOverwrite</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs.blood#L341" target="_blank" rel="noopener" title="std.sys.CopyOverwrite on GitHub">std/sys/fs.blood ↗</a></div>

```blood sig
pub enum std.sys.CopyOverwrite { Replace, FailIfExists }
```

What a copy does when something already stands at the target path: replace it in one atomic
step, or fail `Exists` and leave it exactly as it was.

<div class="ref-item" id="std-sys-DnsError"><a class="ref-name" href="#std-sys-DnsError">std.sys.DnsError</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/dns.blood#L98" target="_blank" rel="noopener" title="std.sys.DnsError on GitHub">std/sys/dns.blood ↗</a></div>

```blood sig
pub enum std.sys.DnsError { InvalidHost { host: str }, NotFound { host: str }, TemporaryFailure { host: str }, ServerFailure { host: str }, OutOfMemory { host: str }, Platform { host: str, code: i32 } }
```

Why resolving a host name through `std.sys.Dns` failed.

- `InvalidHost { host: str }`: Host name is empty, over 253 bytes, or contains a NUL, whitespace, or ASCII control byte.
- `NotFound { host: str }`: Host name does not exist or yielded no usable IPv4/IPv6 address (`EAI_NONAME`, `EAI_NODATA`).
- `TemporaryFailure { host: str }`: Transient name-resolution failure (`EAI_AGAIN`).
- `ServerFailure { host: str }`: Non-recoverable name-server failure (`EAI_FAIL`).
- `OutOfMemory { host: str }`: Resolver failed to allocate memory (`EAI_MEMORY`).
- `Platform { host: str, code: i32 }`: Any other `getaddrinfo` failure, carrying the host's raw `EAI_*` / Winsock code.

<div class="ref-item" id="std-sys-EnvCase"><a class="ref-name" href="#std-sys-EnvCase">std.sys.EnvCase</a><a class="ref-of" href="#of-std-sys-EnvCase">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/env.blood#L14" target="_blank" rel="noopener" title="std.sys.EnvCase on GitHub">std/sys/env.blood ↗</a></div>

```blood sig
pub enum std.sys.EnvCase { Exact, AsciiFold }
```

How environment variable names compare for equality.

- `Exact`: Exact byte-for-byte comparison (POSIX).
- `AsciiFold`: ASCII `A..Z` case-insensitive comparison, matching Windows snapshot lookups.

<div class="ref-members" id="of-std-sys-EnvCase">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-sys-EnvCase-host" data-of="std.sys.EnvCase"><a class="ref-name" href="#std-sys-EnvCase-host">std.sys.EnvCase.host</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/env.blood#L23" target="_blank" rel="noopener" title="std.sys.EnvCase.host on GitHub">std/sys/env.blood ↗</a></div>

```blood sig
pub fn std.sys.EnvCase.host() -> std.sys.EnvCase
```

The name-matching rule for the current host (`AsciiFold` on Windows, `Exact` elsewhere).

</div>

<div class="ref-item" id="std-sys-Exit"><a class="ref-name" href="#std-sys-Exit">std.sys.Exit</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys.blood#L380" target="_blank" rel="noopener" title="std.sys.Exit on GitHub">std/sys.blood ↗</a></div>

```blood sig
pub enum std.sys.Exit { Code { code: u8 }, Signal { number: u8 }, Unknown }
```

How a child process ended: the code it exited with, the signal that killed it, or `Unknown`
for the states `waitpid` reports and neither names.

<div class="ref-item" id="std-sys-FileAdvice"><a class="ref-name" href="#std-sys-FileAdvice">std.sys.FileAdvice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/advise.blood#L23" target="_blank" rel="noopener" title="std.sys.FileAdvice on GitHub">std/sys/advise.blood ↗</a></div>

```blood sig
pub enum std.sys.FileAdvice { Normal, Random, Sequential, WillNeed, DontNeed }
```

Cache-usage hint for a file range.

<div class="ref-item" id="std-sys-FileKind"><a class="ref-name" href="#std-sys-FileKind">std.sys.FileKind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs.blood#L12" target="_blank" rel="noopener" title="std.sys.FileKind on GitHub">std/sys/fs.blood ↗</a></div>

```blood sig
pub enum std.sys.FileKind { File, Dir, Symlink, Other }
```

<div class="ref-item" id="std-sys-FileTime"><a class="ref-name" href="#std-sys-FileTime">std.sys.FileTime</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs.blood#L85" target="_blank" rel="noopener" title="std.sys.FileTime on GitHub">std/sys/fs.blood ↗</a></div>

```blood sig
pub enum std.sys.FileTime { Omit, Now, At { value: std.time.Timestamp } }
```

How [`std.sys.Fs.set_times`](std-sys.html#std-sys-Fs-set_times), [`std.sys.Fs.set_times_nofollow`](std-sys.html#std-sys-Fs-set_times_nofollow), and [`std.sys.Fs.set_times_fd`](std-sys.html#std-sys-Fs-set_times_fd)
update an access or modification timestamp.

- `Omit`: Leave the timestamp unchanged (`UTIME_OMIT` on POSIX).
- `Now`: Set the timestamp to the filesystem's current time (`UTIME_NOW` on POSIX; a deterministic per-instance monotonic nanosecond tick starting at `1` on [`std.sys.MemFs`](std-test.html#std-sys-MemFs) and [`std.sys.SimFs`](std-sim.html#std-sys-SimFs)).
- `At { value: std.time.Timestamp }`: Set the timestamp to `value` (nanoseconds since 1970-01-01T00:00:00Z).

<div class="ref-item" id="std-sys-Fs-Lock-Kind"><a class="ref-name" href="#std-sys-Fs-Lock-Kind">std.sys.Fs.Lock.Kind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/lock.blood#L52" target="_blank" rel="noopener" title="std.sys.Fs.Lock.Kind on GitHub">std/sys/fs/lock.blood ↗</a></div>

```blood sig
pub enum Fs.Lock.Kind { Shared, Exclusive }
```

Sharing mode for [`std.sys.Fs.lock_path`](std-sys.html#std-sys-Fs-lock_path), [`std.sys.Fs.try_lock_path`](std-sys.html#std-sys-Fs-try_lock_path), and
[`std.sys.Fs.lock_path_within`](std-sys.html#std-sys-Fs-lock_path_within).

- `Shared`: Multiple shared holders may coexist; excludes exclusive holders.
- `Exclusive`: Excludes all other shared and exclusive holders.

<div class="ref-item" id="std-sys-InterestFlag"><a class="ref-name" href="#std-sys-InterestFlag">std.sys.InterestFlag</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/poll.blood#L49" target="_blank" rel="noopener" title="std.sys.InterestFlag on GitHub">std/sys/poll.blood ↗</a></div>

```blood sig
pub enum std.sys.InterestFlag { Readable, Writable, Edge }
```

One flag a [`std.sys.Poll`](std-sys.html#std-sys-Poll) registration can request.

- `Readable`: Wake when the descriptor can be read without blocking.
- `Writable`: Wake when the descriptor can be written without blocking.
- `Edge`: Request edge-triggered readiness (`EPOLLET`, `EV_CLEAR`): one event when the descriptor changes state, rather than one every turn while it stays ready.

<div class="ref-item" id="std-sys-IoKind"><a class="ref-name" href="#std-sys-IoKind">std.sys.IoKind</a><a class="ref-of" href="#of-std-sys-IoKind">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys.blood#L172" target="_blank" rel="noopener" title="std.sys.IoKind on GitHub">std/sys.blood ↗</a></div>

```blood sig
pub enum std.sys.IoKind { NotFound, Denied, Exists, NotDir, IsDir, Invalid, Other { code: i32 }, NotEmpty, TimedOut, BrokenPipe, UnexpectedEof, WouldBlock, NotPermitted }
```

Why a file, pipe, socket, or process operation failed. Removing a directory with children
reports `NotEmpty`; a child that outlived its run budget reports `TimedOut`; writing to a
closed pipe or socket (`EPIPE`) reports `BrokenPipe`; a non-blocking descriptor with nothing
ready, or a non-blocking lock another holder has (`EAGAIN`/`EWOULDBLOCK`, Winsock
`WSAEWOULDBLOCK`), reports `WouldBlock`.

- `Denied`: Permission denied (`EACCES`).
- `UnexpectedEof`: A positional read asked for more bytes than the file still holds.
- `WouldBlock`: Nothing was ready and the descriptor or lock asked not to wait; retry once it is.
- `NotPermitted`: Operation not permitted (`EPERM`), distinct from `Denied` (`EACCES`).

<div class="ref-members" id="of-std-sys-IoKind">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-sys-IoKind-is_interrupted" data-of="std.sys.IoKind"><a class="ref-name" href="#std-sys-IoKind-is_interrupted">std.sys.IoKind.is_interrupted</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/host.blood#L428" target="_blank" rel="noopener" title="std.sys.IoKind.is_interrupted on GitHub">std/sys/host.blood ↗</a></div>

```blood sig
pub fn std.sys.IoKind.is_interrupted(kind: std.sys.IoKind) -> bool
```

True when `kind` is an interrupted system call (`IoKind.Other { code: std.os.EINTR }`).

<div class="ref-item" id="std-sys-IoKind-message" data-of="std.sys.IoKind"><a class="ref-name" href="#std-sys-IoKind-message">std.sys.IoKind.message</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys.blood#L195" target="_blank" rel="noopener" title="std.sys.IoKind.message on GitHub">std/sys.blood ↗</a></div>

```blood sig
pub fn std.sys.IoKind.message(kind: std.sys.IoKind) -> str
```

The OS text for `kind` (`No such file or directory`), the one human message every
formatter reads. `Other` asks the canonical errno table, so a code std names reads here
exactly as it does in `strerror` on Linux, macOS, and Windows.

</div>

<div class="ref-item" id="std-sys-IpAddr"><a class="ref-name" href="#std-sys-IpAddr">std.sys.IpAddr</a><a class="ref-of" href="#of-std-sys-IpAddr">4 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/ip.blood#L47" target="_blank" rel="noopener" title="std.sys.IpAddr on GitHub">std/sys/ip.blood ↗</a></div>

```blood sig
pub enum std.sys.IpAddr { V4 (Ipv4Addr), V6 (Ipv6Addr) }
```

A bare IPv4 or IPv6 address literal.

<div class="ref-members" id="of-std-sys-IpAddr">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-sys-IpAddr-family" data-of="std.sys.IpAddr"><a class="ref-name" href="#std-sys-IpAddr-family">std.sys.IpAddr.family</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/ip.blood#L227" target="_blank" rel="noopener" title="std.sys.IpAddr.family on GitHub">std/sys/ip.blood ↗</a></div>

```blood sig
pub fn std.sys.IpAddr.family(ip: std.sys.IpAddr) -> std.sys.IpFamily
```

Returns the address family of `ip`.

<div class="ref-item" id="std-sys-IpAddr-parse" data-of="std.sys.IpAddr"><a class="ref-name" href="#std-sys-IpAddr-parse">std.sys.IpAddr.parse</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/ip.blood#L544" target="_blank" rel="noopener" title="std.sys.IpAddr.parse on GitHub">std/sys/ip.blood ↗</a></div>

```blood sig
pub fn std.sys.IpAddr.parse(s: str) -> std.sys.IpAddr fails { std.Malformed }
```

Parses a strict bare IPv4 or IPv6 literal without host capabilities.

<div class="ref-item" id="std-sys-IpAddr-parse_bytes" data-of="std.sys.IpAddr"><a class="ref-name" href="#std-sys-IpAddr-parse_bytes">std.sys.IpAddr.parse_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/ip.blood#L531" target="_blank" rel="noopener" title="std.sys.IpAddr.parse_bytes on GitHub">std/sys/ip.blood ↗</a></div>

```blood sig
pub fn std.sys.IpAddr.parse_bytes(bs: [u8]) -> std.sys.IpAddr fails { std.Malformed }
```

Parses a strict bare IPv4 or IPv6 literal from raw bytes without host capabilities.

<div class="ref-item" id="std-sys-IpAddr-text" data-of="std.sys.IpAddr"><a class="ref-name" href="#std-sys-IpAddr-text">std.sys.IpAddr.text</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/ip.blood#L232" target="_blank" rel="noopener" title="std.sys.IpAddr.text on GitHub">std/sys/ip.blood ↗</a></div>

```blood sig
pub fn std.sys.IpAddr.text(ip: std.sys.IpAddr) -> str
```

Formats `ip` in canonical dotted-quad (IPv4) or RFC 5952 (IPv6) text.

</div>

<div class="ref-item" id="std-sys-IpFamily"><a class="ref-name" href="#std-sys-IpFamily">std.sys.IpFamily</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/ip.blood#L40" target="_blank" rel="noopener" title="std.sys.IpFamily on GitHub">std/sys/ip.blood ↗</a></div>

```blood sig
pub enum std.sys.IpFamily { V4, V6 }
```

An IP address family (IPv4 or IPv6).

<div class="ref-item" id="std-sys-LinuxPinResult"><a class="ref-name" href="#std-sys-LinuxPinResult">std.sys.LinuxPinResult</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/watch.blood#L221" target="_blank" rel="noopener" title="std.sys.LinuxPinResult on GitHub">std/sys/pal/watch.blood ↗</a></div>

```blood sig
pub enum std.sys.LinuxPinResult { Pinned { fd: i32 }, Displaced, Unavailable }
```

Outcome of [`std.sys.pal_watch_linux_pin_if_id`](std-sys.html#std-sys-pal_watch_linux_pin_if_id) when opening an `O_PATH` directory descriptor
to keep a watched root's inode alive (preventing `(st_dev, st_ino)` recycling) while unbound.

- `Pinned { fd: i32 }`: `fd` is an open `O_PATH | O_DIRECTORY | O_CLOEXEC` descriptor verified via `fstat` to be a live (`st_nlink > 0`) directory matching `expected`. The caller owns `fd` and must close it.
- `Displaced`: Proved `path` is absent or a non-directory/symlink (`ENOENT`/`ENOTDIR`/`ELOOP`), names a different `(st_dev, st_ino)`, is not a directory, or is already unlinked (`st_nlink == 0`).
- `Unavailable`: Could not pin `path` (e.g. `EACCES` on an ancestor, `EMFILE`, `ENFILE`, embedded NUL, invalid `expected`, `fstat` failure, or non-Linux host).

<div class="ref-item" id="std-sys-LinuxWaitMode"><a class="ref-name" href="#std-sys-LinuxWaitMode">std.sys.LinuxWaitMode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/poll.blood#L190" target="_blank" rel="noopener" title="std.sys.LinuxWaitMode on GitHub">std/sys/poll.blood ↗</a></div>

```blood sig
pub enum std.sys.LinuxWaitMode { Pwait2, WaitMs }
```

How a Linux [`std.sys.Poller`](std-sys.html#std-sys-Poller) waits on non-zero finite timeouts: nanosecond `epoll_pwait2`
(Linux >= 5.11), latching to `epoll_wait` (whole-millisecond ceiling) once if the kernel or
seccomp reports `ENOSYS` or `EPERM`. Android before API 35 starts at `WaitMs`, because its app
filter kills the process instead of reporting an error.

<div class="ref-item" id="std-sys-LinuxWatchAddKind"><a class="ref-name" href="#std-sys-LinuxWatchAddKind">std.sys.LinuxWatchAddKind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/watch.blood#L150" target="_blank" rel="noopener" title="std.sys.LinuxWatchAddKind on GitHub">std/sys/pal/watch.blood ↗</a></div>

```blood sig
pub enum std.sys.LinuxWatchAddKind { Created, Existing, ExistingUnpinned, PinFailed, Ambiguous, Displaced, Failed }
```

Outcome of [`std.sys.pal_watch_linux_add_watch_checked`](std-sys.html#std-sys-pal_watch_linux_add_watch_checked) and
[`std.sys.pal_watch_linux_add_watch_batch_checked`](std-sys.html#std-sys-pal_watch_linux_add_watch_batch_checked).

- `Created`: `IN_MASK_CREATE` succeeded: `wd` is a freshly allocated kernel watch (any prior slab record bound to `wd` belongs to a predecessor the kernel already retired).
- `Existing`: Verified through a pinned directory descriptor that `wd` is an already-existing watch on that exact inode.
- `ExistingUnpinned`: `IN_MASK_CREATE` returned `EEXIST`, `/proc/self/fd` was unavailable, and a lookup while pinning the directory descriptor returned `wd` with matching `(st_dev, st_ino)` before and after the lookup. Callers must still confirm `wd` matches an already-tracked watch before treating it as `Existing`.
- `PinFailed`: Pre-mutation pinning failed before any watch-modifying syscall (`inotify_add_watch` without `IN_MASK_CREATE` or `inotify_rm_watch`) ran: either `IN_MASK_CREATE` returned `EEXIST` and opening the pinned directory descriptor, reading its `fstat` identity, or running a pre-mutation `IN_MASK_CREATE` recheck failed with a non-displacement errno, or [`std.sys.pal_watch_linux_add_watch_if_id`](std-sys.html#std-sys-pal_watch_linux_add_watch_if_id) could not pin through `/proc/self/fd`.
- `Ambiguous`: `IN_MASK_CREATE` returned `EEXIST`, and verification after a potentially watch-modifying lookup (`inotify_add_watch` without `IN_MASK_CREATE`) could not complete, the directory changed during the no-`/proc` fallback lookup, or `/proc` was unavailable for [`std.sys.pal_watch_linux_add_watch_fd`](std-sys.html#std-sys-pal_watch_linux_add_watch_fd).
- `Displaced`: Adding or opening the target directory proved displacement (`ENOENT`, `ENOTDIR`, or `ELOOP`).
- `Failed`: Initial `IN_MASK_CREATE` failed with a non-displacement errno (e.g. `EACCES`, `EPERM`, `EIO`, `EAGAIN`, `ENOSPC`, `ENOMEM`, `EBADF`, `EINTR`, `ENAMETOOLONG`), embedded NUL, invalid descriptor, or non-Linux host.

<div class="ref-item" id="std-sys-LinuxWatchHandoffKind"><a class="ref-name" href="#std-sys-LinuxWatchHandoffKind">std.sys.LinuxWatchHandoffKind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/watch.blood#L192" target="_blank" rel="noopener" title="std.sys.LinuxWatchHandoffKind on GitHub">std/sys/pal/watch.blood ↗</a></div>

```blood sig
pub enum std.sys.LinuxWatchHandoffKind { Transferred, Pinned, Displaced, Ambiguous }
```

Outcome of [`std.sys.pal_watch_linux_handoff_watch`](std-sys.html#std-sys-pal_watch_linux_handoff_watch) when transferring one watched root from an
overflowing `inotify` instance to its replacement while pinning the directory inode.

- `Transferred`: Confirmed on a pinned directory descriptor that `old_ifd` watched that exact inode under `expected_wd`, and installed or looked up `wd` on `new_ifd` for the same pinned inode.
- `Pinned`: Confirmed on a pinned directory descriptor that `old_ifd` watched that exact inode under `expected_wd`, but installing the watch on `new_ifd` failed (e.g. `ENOSPC` while `old_ifd` still holds watches). `pin_fd` stays open so the caller can install via [`std.sys.pal_watch_linux_add_watch_fd`](std-sys.html#std-sys-pal_watch_linux_add_watch_fd) after closing `old_ifd`, then close `pin_fd`.
- `Displaced`: Proved that `path` no longer names `expected_wd`'s inode on `old_ifd` (fresh `IN_MASK_CREATE`, `wd` mismatch, or `ENOENT`/`ENOTDIR`/`ELOOP`).
- `Ambiguous`: Could not verify `expected_wd` (any errno other than `ENOENT`/`ENOTDIR`/`ELOOP`, or no `/proc`).

<div class="ref-item" id="std-sys-LinuxWatchLive"><a class="ref-name" href="#std-sys-LinuxWatchLive">std.sys.LinuxWatchLive</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/watch.blood#L236" target="_blank" rel="noopener" title="std.sys.LinuxWatchLive on GitHub">std/sys/pal/watch.blood ↗</a></div>

```blood sig
pub enum std.sys.LinuxWatchLive { Live, Missing, Unavailable }
```

Outcome of [`std.sys.pal_watch_linux_ifd_has_watch`](std-sys.html#std-sys-pal_watch_linux_ifd_has_watch) when verifying in
`/proc/self/fdinfo/<ifd>` that `wd` is still armed on `pin_fd`'s `(s_dev, st_ino)`.

- `Live`: `/proc/self/fdinfo/<ifd>` lists `inotify wd:<wd>` with matching `ino` and `sdev`.
- `Missing`: `/proc/self/fdinfo/<ifd>` was scanned completely and has no matching `inotify wd:<wd>` entry for `pin_fd`'s `(s_dev, st_ino)`.
- `Unavailable`: Verification could not be completed (invalid descriptor, `allow_proc` is `false`, `fstat(pin_fd)` failure, non-directory `pin_fd`, `/proc/self/fdinfo/<ifd>` open/read error, line longer than 4 KiB, or non-Linux host).

<div class="ref-item" id="std-sys-OpenHow"><a class="ref-name" href="#std-sys-OpenHow">std.sys.OpenHow</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs.blood#L387" target="_blank" rel="noopener" title="std.sys.OpenHow on GitHub">std/sys/fs.blood ↗</a></div>

```blood sig
pub enum std.sys.OpenHow { Read, ReadNonBlock, ReadNonBlockNoFollow, WriteOnly, WriteOnlyNoFollow, ReadWrite, ReadWriteCreate, ReadWriteCreateNoFollow, ReadCreate, Truncate, Append, CreateNew, ReadWriteNoFollow, ReadWriteCreateNew, ReadWriteCreateTrunc }
```

How `std.sys.Fs.open` opens a file: to read it, to read it non-blocking so opening a writerless
FIFO never hangs before `Fs.stat_fd` (`ReadNonBlock`), to read and write it in place, to read
and write it making it empty when missing without truncating an existing file
(`ReadWriteCreate`, as a lock file with holder metadata is), to read it making it empty when
missing (`ReadCreate`), or to write it, creating it when it is missing and then truncating it,
appending to it, or refusing one already there (`Exists`).

`ReadNonBlockNoFollow` is `ReadNonBlock` for a name an attacker may have replaced with a link:
the kernel refuses a symlink at the final component (`O_NOFOLLOW`; a reparse point is rejected
under `FILE_FLAG_OPEN_REPARSE_POINT` on Windows) instead of following it.

`ReadWriteCreateNoFollow` is `ReadWriteCreate` for a name an attacker may have replaced with a
link: the kernel refuses a symlink at the final component (`O_NOFOLLOW`; a reparse point is
opened itself under `FILE_FLAG_OPEN_REPARSE_POINT` on Windows) instead of creating the file the
link names. `ReadWriteNoFollow` is the same without `O_CREAT`: a missing path fails
`NotFound` instead of creating a new file. `WriteOnlyNoFollow` is `WriteOnly` with
`O_NOFOLLOW`: it opens an existing file write-only without creating or truncating it and
without following a final-component symlink.

`ReadWriteCreateNew` creates a new file for reading and writing (`O_RDWR | O_CREAT | O_EXCL`),
failing `Exists` when the path already exists (including a dangling symbolic link).
`ReadWriteCreateTrunc` opens a file for reading and writing, creating it when missing and
truncating an existing file to zero length (`O_RDWR | O_CREAT | O_TRUNC`).

<div class="ref-item" id="std-sys-PipeEnd"><a class="ref-name" href="#std-sys-PipeEnd">std.sys.PipeEnd</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/process.blood#L107" target="_blank" rel="noopener" title="std.sys.PipeEnd on GitHub">std/sys/process.blood ↗</a></div>

```blood sig
pub enum std.sys.PipeEnd { Open { raw: i32 }, Closed }
```

One end of a pipe this run owns: `Open` with its raw descriptor while it is live, `Closed`
once nothing can read or write it, so a closed end is a state, not a `-1` sentinel.

<div class="ref-item" id="std-sys-Ready"><a class="ref-name" href="#std-sys-Ready">std.sys.Ready</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/poll.blood#L107" target="_blank" rel="noopener" title="std.sys.Ready on GitHub">std/sys/poll.blood ↗</a></div>

```blood sig
pub enum std.sys.Ready { Readable, Writable, Hangup, Failed }
```

One readiness condition reported back by a mock or simulated poller.

- `Readable`: The descriptor can be read without blocking.
- `Writable`: The descriptor can be written without blocking.
- `Hangup`: The peer closed its side (`EPOLLRDHUP`/`EPOLLHUP`, `EV_EOF`).
- `Failed`: The queue could not watch the descriptor (`EPOLLERR`, `EV_ERROR`).

<div class="ref-item" id="std-sys-RootSource"><a class="ref-name" href="#std-sys-RootSource">std.sys.RootSource</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/tls_roots.blood#L15" target="_blank" rel="noopener" title="std.sys.RootSource on GitHub">std/sys/tls_roots.blood ↗</a></div>

```blood sig
pub enum std.sys.RootSource { Pem { bytes: std.bytes.Bytes }, Der { certs: std.Vec<std.Vec<u8>>, ca_only: bool, denied: std.Vec<std.Vec<u8>> } }
```

Raw trust roots returned by [`std.sys.TlsRoots.system_roots`](std-sys.html#std-sys-TlsRoots-system_roots): either a PEM bundle read from a
POSIX system CA file or directory, or canonically ordered DER-encoded X.509 certificates from a
native OS trust store (Windows CryptoAPI `"ROOT"` or the macOS Keychain). `ca_only` asks
`pkg/tls` to keep only
self-signed CA certificates, since a Keychain or Windows `"ROOT"` entry can sit on a self-signed leaf.
`denied` holds the DER of every certificate the OS explicitly distrusts (the Windows
`"Disallowed"` stores, or a macOS trust-settings `Deny`), canonically ordered: `pkg/tls`
refuses each one wherever it appears on a path, leaf and intermediates included, not only as a root.

<div class="ref-item" id="std-sys-ShError"><a class="ref-name" href="#std-sys-ShError">std.sys.ShError</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/sh.blood#L23" target="_blank" rel="noopener" title="std.sys.ShError on GitHub">std/sys/sh.blood ↗</a></div>

```blood sig
pub enum std.sys.ShError { EmptyCommand, UnclosedQuote { at: u64 }, UnsupportedEscape { at: u64 }, ShellMetachar { at: u64, byte: u8 }, EmbeddedNul { arg: u64 } }
```

Validation failure surfaced by [`std.sys.ShBuilder.finish`](std-sys.html#std-sys-ShBuilder-finish).

- `EmptyCommand`: No non-empty program token was produced (e.g. empty input, whitespace, or `""`).
- `UnclosedQuote { at: u64 }`: A single- or double-quoted span opened at byte offset `at` (in concatenated `lit` bytes) was never closed before `finish`.
- `UnsupportedEscape { at: u64 }`: An unquoted `\`, an escape other than `\"` or `\\` inside `"..."`, or a trailing `\` immediately before a hole or `finish`, at byte offset `at` in concatenated `lit` bytes.
- `ShellMetachar { at: u64, byte: u8 }`: An unquoted shell metacharacter (`|`, `&`, `;`, `<`, `>`, `` ` ``, `(`, `)`) appeared in a `lit` chunk at byte offset `at`. Quote the character to pass it literally.
- `EmbeddedNul { arg: u64 }`: A NUL byte (`'\0'`) appeared in `lit` or `val` while building argv slot `arg` (`0` is `program`, `1 + i` is `args[i]`).

<div class="ref-item" id="std-sys-Signal"><a class="ref-name" href="#std-sys-Signal">std.sys.Signal</a><a class="ref-of" href="#of-std-sys-Signal">3 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/signals.blood#L70" target="_blank" rel="noopener" title="std.sys.Signal on GitHub">std/sys/signals.blood ↗</a></div>

```blood sig
pub enum std.sys.Signal { Int, Term, Hup, Quit, Usr1, Usr2 }
```

A process signal a program may watch: the interactive three (`SIGINT`, `SIGTERM`,
`SIGHUP`), the quit key a shell keeps for a core dump (`SIGQUIT`), and the two application
signals (`SIGUSR1`, `SIGUSR2`). `SIGKILL` and `SIGSTOP` can be neither caught nor
ignored, so no watcher names them.

<div class="ref-members" id="of-std-sys-Signal">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-sys-Signal-from_number" data-of="std.sys.Signal"><a class="ref-name" href="#std-sys-Signal-from_number">std.sys.Signal.from_number</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/signals.blood#L391" target="_blank" rel="noopener" title="std.sys.Signal.from_number on GitHub">std/sys/signals.blood ↗</a></div>

```blood sig
pub fn std.sys.Signal.from_number(n: i32) -> std.Option<std.sys.Signal>
```

The watched signal the host number `n` names, or `None` for a signal this service does not
watch (the same table answers the reverse lookup, so a new signal is one row).

<div class="ref-item" id="std-sys-Signal-mask_bit" data-of="std.sys.Signal"><a class="ref-name" href="#std-sys-Signal-mask_bit">std.sys.Signal.mask_bit</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/signals.blood#L401" target="_blank" rel="noopener" title="std.sys.Signal.mask_bit on GitHub">std/sys/signals.blood ↗</a></div>

```blood sig
pub fn std.sys.Signal.mask_bit(s: std.sys.Signal) -> u8
```

`s`'s bit in a watcher mask, as `1u8 << i` for its row in [`std.sys.WATCHED_SIGNALS`](std-sys.html#std-sys-WATCHED_SIGNALS).

<div class="ref-item" id="std-sys-Signal-number" data-of="std.sys.Signal"><a class="ref-name" href="#std-sys-Signal-number">std.sys.Signal.number</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/signals.blood#L378" target="_blank" rel="noopener" title="std.sys.Signal.number on GitHub">std/sys/signals.blood ↗</a></div>

```blood sig
pub fn std.sys.Signal.number(s: std.sys.Signal) -> i32
```

The number the host gives `s`: `SIGINT` 2, `SIGTERM` 15, `SIGHUP` 1, `SIGQUIT` 3, and
`SIGUSR1`/`SIGUSR2`, whose numbers differ between Linux and Darwin.

</div>

<div class="ref-item" id="std-sys-SocketAddr"><a class="ref-name" href="#std-sys-SocketAddr">std.sys.SocketAddr</a><a class="ref-of" href="#of-std-sys-SocketAddr">20 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/socket_addr.blood#L14" target="_blank" rel="noopener" title="std.sys.SocketAddr on GitHub">std/sys/socket_addr.blood ↗</a></div>

```blood sig
pub enum std.sys.SocketAddr { V4 { ip: Ipv4Addr, port: u16 }, V6 { ip: Ipv6Addr, port: u16, scope_id: u32 } }
```

An IPv4 or IPv6 socket address pairing an IP address with a host-byte-order port.

IPv6 variants carry a numeric `scope_id` defaulting to `0` (unscoped); IPv4 variants
cannot hold a scope identifier.

<div class="ref-members" id="of-std-sys-SocketAddr">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-sys-SocketAddr-family" data-of="std.sys.SocketAddr"><a class="ref-name" href="#std-sys-SocketAddr-family">std.sys.SocketAddr.family</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/socket_addr.blood#L63" target="_blank" rel="noopener" title="std.sys.SocketAddr.family on GitHub">std/sys/socket_addr.blood ↗</a></div>

```blood sig
pub fn std.sys.SocketAddr.family(a: std.sys.SocketAddr) -> std.sys.IpFamily
```

Returns the IP address family of `a`.

<div class="ref-item" id="std-sys-SocketAddr-from_dns" data-of="std.sys.SocketAddr"><a class="ref-name" href="#std-sys-SocketAddr-from_dns">std.sys.SocketAddr.from_dns</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/socket_addr.blood#L257" target="_blank" rel="noopener" title="std.sys.SocketAddr.from_dns on GitHub">std/sys/socket_addr.blood ↗</a></div>

```blood sig
pub fn std.sys.SocketAddr.from_dns(hosts: Vec<str>, port: u16) -> Vec<std.sys.SocketAddr> fails { std.Malformed }
```

Converts a borrowed list of bare IP literals (as returned by [`std.sys.Dns.resolve`](std-sys.html#std-sys-Dns-resolve))
into socket addresses sharing `port`, failing with [`std.Malformed`](std-num.html#std-Malformed) on the first
invalid entry.

<div class="ref-item" id="std-sys-SocketAddr-from_ip" data-of="std.sys.SocketAddr"><a class="ref-name" href="#std-sys-SocketAddr-from_ip">std.sys.SocketAddr.from_ip</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/socket_addr.blood#L35" target="_blank" rel="noopener" title="std.sys.SocketAddr.from_ip on GitHub">std/sys/socket_addr.blood ↗</a></div>

```blood sig
pub fn std.sys.SocketAddr.from_ip(ip: std.sys.IpAddr, port: u16) -> std.sys.SocketAddr
```

Builds a socket address from `ip` and `port` (with `scope_id == 0` for IPv6).

<div class="ref-item" id="std-sys-SocketAddr-ip" data-of="std.sys.SocketAddr"><a class="ref-name" href="#std-sys-SocketAddr-ip">std.sys.SocketAddr.ip</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/socket_addr.blood#L71" target="_blank" rel="noopener" title="std.sys.SocketAddr.ip on GitHub">std/sys/socket_addr.blood ↗</a></div>

```blood sig
pub fn std.sys.SocketAddr.ip(a: std.sys.SocketAddr) -> std.sys.IpAddr
```

Returns the IP address of `a` (dropping any IPv6 `scope_id`).

<div class="ref-item" id="std-sys-SocketAddr-is_v4" data-of="std.sys.SocketAddr"><a class="ref-name" href="#std-sys-SocketAddr-is_v4">std.sys.SocketAddr.is_v4</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/socket_addr.blood#L95" target="_blank" rel="noopener" title="std.sys.SocketAddr.is_v4 on GitHub">std/sys/socket_addr.blood ↗</a></div>

```blood sig
pub fn std.sys.SocketAddr.is_v4(a: std.sys.SocketAddr) -> bool
```

Returns `true` when `a` is an IPv4 socket address.

<div class="ref-item" id="std-sys-SocketAddr-is_v6" data-of="std.sys.SocketAddr"><a class="ref-name" href="#std-sys-SocketAddr-is_v6">std.sys.SocketAddr.is_v6</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/socket_addr.blood#L100" target="_blank" rel="noopener" title="std.sys.SocketAddr.is_v6 on GitHub">std/sys/socket_addr.blood ↗</a></div>

```blood sig
pub fn std.sys.SocketAddr.is_v6(a: std.sys.SocketAddr) -> bool
```

Returns `true` when `a` is an IPv6 socket address.

<div class="ref-item" id="std-sys-SocketAddr-localhost" data-of="std.sys.SocketAddr"><a class="ref-name" href="#std-sys-SocketAddr-localhost">std.sys.SocketAddr.localhost</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/socket_addr.blood#L43" target="_blank" rel="noopener" title="std.sys.SocketAddr.localhost on GitHub">std/sys/socket_addr.blood ↗</a></div>

```blood sig
pub fn std.sys.SocketAddr.localhost(port: u16) -> std.sys.SocketAddr
```

Builds the IPv4 loopback socket address `127.0.0.1:<port>`.

<div class="ref-item" id="std-sys-SocketAddr-localhost_v6" data-of="std.sys.SocketAddr"><a class="ref-name" href="#std-sys-SocketAddr-localhost_v6">std.sys.SocketAddr.localhost_v6</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/socket_addr.blood#L48" target="_blank" rel="noopener" title="std.sys.SocketAddr.localhost_v6 on GitHub">std/sys/socket_addr.blood ↗</a></div>

```blood sig
pub fn std.sys.SocketAddr.localhost_v6(port: u16) -> std.sys.SocketAddr
```

Builds the IPv6 loopback socket address `[::1]:<port>`.

<div class="ref-item" id="std-sys-SocketAddr-parse" data-of="std.sys.SocketAddr"><a class="ref-name" href="#std-sys-SocketAddr-parse">std.sys.SocketAddr.parse</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/socket_addr.blood#L211" target="_blank" rel="noopener" title="std.sys.SocketAddr.parse on GitHub">std/sys/socket_addr.blood ↗</a></div>

```blood sig
pub fn std.sys.SocketAddr.parse(s: str) -> std.sys.SocketAddr fails { std.Malformed }
```

Parses a strict raw socket address literal (`1.2.3.4:80`, `[::1]:80`, or
`[fe80::1%1]:80`). This accepts the raw socket text form, not the RFC 6874 URL host
form, so `%25` is not decoded (`"[fe80::1%251]:80"` parses as `scope_id` `251`).

<div class="ref-item" id="std-sys-SocketAddr-parse_bytes" data-of="std.sys.SocketAddr"><a class="ref-name" href="#std-sys-SocketAddr-parse_bytes">std.sys.SocketAddr.parse_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/socket_addr.blood#L197" target="_blank" rel="noopener" title="std.sys.SocketAddr.parse_bytes on GitHub">std/sys/socket_addr.blood ↗</a></div>

```blood sig
pub fn std.sys.SocketAddr.parse_bytes(bs: [u8]) -> std.sys.SocketAddr fails { std.Malformed }
```

Parses a strict raw socket address literal from bytes (`1.2.3.4:80`, `[::1]:80`, or
`[fe80::1%1]:80`). Rejects leading zeros, non-numeric zones, unbracketed IPv6, missing
or overflowing ports, whitespace, and trailing bytes. This accepts the raw socket text
form, not the RFC 6874 URL host form, so `%25` is not decoded (`"[fe80::1%251]:80"`
parses as `scope_id` `251`). When a leading `[` has no closing `]`, the remaining bytes
are checked left to right by character class only (ASCII hex digits, `:`, and `.`
before at most one `%`, then ASCII decimal digits `0-9`) without running the IPv6 or
zone parsers, failing at the first disallowed byte or at `bs.len()`. This does not
judge group counts, leading zeros, or numeric ranges on truncated inputs.

<div class="ref-item" id="std-sys-SocketAddr-parse_ip" data-of="std.sys.SocketAddr"><a class="ref-name" href="#std-sys-SocketAddr-parse_ip">std.sys.SocketAddr.parse_ip</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/socket_addr.blood#L250" target="_blank" rel="noopener" title="std.sys.SocketAddr.parse_ip on GitHub">std/sys/socket_addr.blood ↗</a></div>

```blood sig
pub fn std.sys.SocketAddr.parse_ip(ip: str, port: u16) -> std.sys.SocketAddr fails { std.Malformed }
```

Parses one bare IPv4 or IPv6 literal (such as an entry from [`std.sys.Dns.resolve`](std-sys.html#std-sys-Dns-resolve))
and pairs it with `port` without performing host I/O.

<div class="ref-item" id="std-sys-SocketAddr-port" data-of="std.sys.SocketAddr"><a class="ref-name" href="#std-sys-SocketAddr-port">std.sys.SocketAddr.port</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/socket_addr.blood#L79" target="_blank" rel="noopener" title="std.sys.SocketAddr.port on GitHub">std/sys/socket_addr.blood ↗</a></div>

```blood sig
pub fn std.sys.SocketAddr.port(a: std.sys.SocketAddr) -> u16
```

Returns the port of `a`.

<div class="ref-item" id="std-sys-SocketAddr-scope_id" data-of="std.sys.SocketAddr"><a class="ref-name" href="#std-sys-SocketAddr-scope_id">std.sys.SocketAddr.scope_id</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/socket_addr.blood#L87" target="_blank" rel="noopener" title="std.sys.SocketAddr.scope_id on GitHub">std/sys/socket_addr.blood ↗</a></div>

```blood sig
pub fn std.sys.SocketAddr.scope_id(a: std.sys.SocketAddr) -> u32
```

Returns the IPv6 `scope_id` of `a`, or `0` for IPv4 addresses.

<div class="ref-item" id="std-sys-SocketAddr-text" data-of="std.sys.SocketAddr"><a class="ref-name" href="#std-sys-SocketAddr-text">std.sys.SocketAddr.text</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/socket_addr.blood#L216" target="_blank" rel="noopener" title="std.sys.SocketAddr.text on GitHub">std/sys/socket_addr.blood ↗</a></div>

```blood sig
pub fn std.sys.SocketAddr.text(a: std.sys.SocketAddr) -> str
```

Formats `a` in canonical text (`1.2.3.4:80`, `[::1]:80`, or `[fe80::1%1]:80`, omitting `%0`).

<div class="ref-item" id="std-sys-SocketAddr-unspecified" data-of="std.sys.SocketAddr"><a class="ref-name" href="#std-sys-SocketAddr-unspecified">std.sys.SocketAddr.unspecified</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/socket_addr.blood#L53" target="_blank" rel="noopener" title="std.sys.SocketAddr.unspecified on GitHub">std/sys/socket_addr.blood ↗</a></div>

```blood sig
pub fn std.sys.SocketAddr.unspecified(port: u16) -> std.sys.SocketAddr
```

Builds the IPv4 unspecified socket address `0.0.0.0:<port>`.

<div class="ref-item" id="std-sys-SocketAddr-unspecified_v6" data-of="std.sys.SocketAddr"><a class="ref-name" href="#std-sys-SocketAddr-unspecified_v6">std.sys.SocketAddr.unspecified_v6</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/socket_addr.blood#L58" target="_blank" rel="noopener" title="std.sys.SocketAddr.unspecified_v6 on GitHub">std/sys/socket_addr.blood ↗</a></div>

```blood sig
pub fn std.sys.SocketAddr.unspecified_v6(port: u16) -> std.sys.SocketAddr
```

Builds the IPv6 unspecified socket address `[::]:<port>`.

<div class="ref-item" id="std-sys-SocketAddr-v4" data-of="std.sys.SocketAddr"><a class="ref-name" href="#std-sys-SocketAddr-v4">std.sys.SocketAddr.v4</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/socket_addr.blood#L20" target="_blank" rel="noopener" title="std.sys.SocketAddr.v4 on GitHub">std/sys/socket_addr.blood ↗</a></div>

```blood sig
pub fn std.sys.SocketAddr.v4(ip: std.sys.Ipv4Addr, port: u16) -> std.sys.SocketAddr
```

Builds an IPv4 socket address.

<div class="ref-item" id="std-sys-SocketAddr-v6" data-of="std.sys.SocketAddr"><a class="ref-name" href="#std-sys-SocketAddr-v6">std.sys.SocketAddr.v6</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/socket_addr.blood#L25" target="_blank" rel="noopener" title="std.sys.SocketAddr.v6 on GitHub">std/sys/socket_addr.blood ↗</a></div>

```blood sig
pub fn std.sys.SocketAddr.v6(ip: std.sys.Ipv6Addr, port: u16) -> std.sys.SocketAddr
```

Builds an unscoped (`scope_id == 0`) IPv6 socket address.

<div class="ref-item" id="std-sys-SocketAddr-v6_scoped" data-of="std.sys.SocketAddr"><a class="ref-name" href="#std-sys-SocketAddr-v6_scoped">std.sys.SocketAddr.v6_scoped</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/socket_addr.blood#L30" target="_blank" rel="noopener" title="std.sys.SocketAddr.v6_scoped on GitHub">std/sys/socket_addr.blood ↗</a></div>

```blood sig
pub fn std.sys.SocketAddr.v6_scoped(ip: std.sys.Ipv6Addr, port: u16, scope_id: u32) -> std.sys.SocketAddr
```

Builds an IPv6 socket address with an explicit numeric `scope_id`.

<div class="ref-item" id="std-sys-SocketAddr-with_port" data-of="std.sys.SocketAddr"><a class="ref-name" href="#std-sys-SocketAddr-with_port">std.sys.SocketAddr.with_port</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/socket_addr.blood#L105" target="_blank" rel="noopener" title="std.sys.SocketAddr.with_port on GitHub">std/sys/socket_addr.blood ↗</a></div>

```blood sig
pub fn std.sys.SocketAddr.with_port(a: std.sys.SocketAddr, port: u16) -> std.sys.SocketAddr
```

Returns a copy of `a` with its port replaced by `port`, preserving `scope_id` on IPv6.

</div>

<div class="ref-item" id="std-sys-SockKind"><a class="ref-name" href="#std-sys-SockKind">std.sys.SockKind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/net.blood#L8" target="_blank" rel="noopener" title="std.sys.SockKind on GitHub">std/sys/net.blood ↗</a></div>

```blood sig
pub enum std.sys.SockKind { Stream, Datagram }
```

What a socket carries: a byte stream (TCP) or datagrams (UDP).

<div class="ref-item" id="std-sys-StdinMode"><a class="ref-name" href="#std-sys-StdinMode">std.sys.StdinMode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys.blood#L240" target="_blank" rel="noopener" title="std.sys.StdinMode on GitHub">std/sys.blood ↗</a></div>

```blood sig
pub enum std.sys.StdinMode { Inherit, Null, Pipe }
```

Where a child's stdin comes from: inherited from the caller (`Inherit`), connected to the
host null device (`Null`), or fed through a pipe the caller owns (`Pipe`).

<div class="ref-item" id="std-sys-Stream"><a class="ref-name" href="#std-sys-Stream">std.sys.Stream</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys.blood#L254" target="_blank" rel="noopener" title="std.sys.Stream on GitHub">std/sys.blood ↗</a></div>

```blood sig
pub enum std.sys.Stream { Capture, Null, File { path: str, append: bool }, Inherit, MergeStdout }
```

Where a child's stdout or stderr goes: kept in `Output` (`Capture`), dropped (`Null`),
written to the file at `path` (`File`), relative to the caller's directory rather than `cwd`,
or inherited from the caller (`Inherit`). `File` creates the file when missing and truncates an
existing regular file when `append` is `false` (the default), or opens in append mode without
truncating (`O_APPEND` on POSIX; `FILE_APPEND_DATA | SYNCHRONIZE` with `OPEN_ALWAYS` on Windows)
when `append` is `true`. Sending both streams to the same `File` path and `append` mode opens
it once, like `>log 2>&1` (or `>>log 2>&1`).

- `File { path: str, append: bool }`: Without `append`, an existing file can be emptied even if the program then fails to start.
- `MergeStdout`: Redirects `stderr` to `stdout` (like `2>&1`). Only valid on `stderr`; using it on `stdout` fails `IoKind.Invalid`.

<div class="ref-item" id="std-sys-UringSendPush"><a class="ref-name" href="#std-sys-UringSendPush">std.sys.UringSendPush</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/uring.blood#L161" target="_blank" rel="noopener" title="std.sys.UringSendPush on GitHub">std/sys/uring.blood ↗</a></div>

```blood sig
pub enum std.sys.UringSendPush { Queued, Empty { buf: std.bytes.Bytes }, Full { buf: std.bytes.Bytes } }
```

Outcome of [`std.sys.Uring.push_send`](std-sys.html#std-sys-Uring-push_send). On `Queued`, the ring owns the moved buffer and keeps
its backing allocation alive and unmutated until the matching `SEND` CQE completes (or
[`std.sys.Uring.close`](std-sys.html#std-sys-Uring-close) drains it). On `Empty` or `Full`, the caller immediately regains `buf`.

<div class="ref-item" id="std-sys-WhichMode"><a class="ref-name" href="#std-sys-WhichMode">std.sys.WhichMode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/process.blood#L1249" target="_blank" rel="noopener" title="std.sys.WhichMode on GitHub">std/sys/process.blood ↗</a></div>

```blood sig
pub enum std.sys.WhichMode { BinaryOnly, AllowScripts }
```

Whether executable lookup ([`std.sys.which`](std-sys.html#std-sys-which)) accepts only native binary executables or also
Windows scripts.

- `BinaryOnly`: Native executables only: strict Windows allowlist permitting ONLY `.exe` and `.com` (case-insensitive, after stripping trailing dots/spaces), rejecting `.bat`, `.cmd`, `.vbs`, `.js`, `.wsf`, `.msc`, `.txt`, and NTFS Alternate Data Streams (`:` after prefix).
- `AllowScripts`: Also permits script extensions on Windows (while still rejecting NTFS Alternate Data Streams and CWD/relative `PATH` entries).

<div class="ref-item" id="std-sys-WinConsoleRead"><a class="ref-name" href="#std-sys-WinConsoleRead">std.sys.WinConsoleRead</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/host/console_read.blood#L6" target="_blank" rel="noopener" title="std.sys.WinConsoleRead on GitHub">std/sys/pal/win/host/console_read.blood ↗</a></div>

```blood sig
pub enum std.sys.WinConsoleRead { Eof, Data { bytes: u64 } }
```

Outcome of decoding one length-delimited UTF-16 chunk from `ReadConsoleW`.

- `Eof`: Clean end of console input (`n == 0` or leading Ctrl+Z `0x1A` with no pending surrogate).
- `Data { bytes: u64 }`: Decoded `n` code units into `out`, appending `bytes` UTF-8 bytes; a trailing high surrogate at `n - 1` is held in `pending_hi` for the next chunk.

<div class="ref-item" id="std-sys-WinFindFallbackOutcome"><a class="ref-name" href="#std-sys-WinFindFallbackOutcome">std.sys.WinFindFallbackOutcome</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/fs/paths.blood#L142" target="_blank" rel="noopener" title="std.sys.WinFindFallbackOutcome on GitHub">std/sys/pal/win/fs/paths.blood ↗</a></div>

```blood sig
pub enum std.sys.WinFindFallbackOutcome { Accept { tag: u32 }, Fail { code: i32 } }
```

Outcome of validating a `FindFirstFileW` fallback entry in `win_stat_ptr`.

<div class="ref-item" id="std-sys-WinFindPathCheck"><a class="ref-name" href="#std-sys-WinFindPathCheck">std.sys.WinFindPathCheck</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/fs/paths.blood#L17" target="_blank" rel="noopener" title="std.sys.WinFindPathCheck on GitHub">std/sys/pal/win/fs/paths.blood ↗</a></div>

```blood sig
pub enum std.sys.WinFindPathCheck { Ok { trimmed_len: u64 }, Wildcard, RootOrDot }
```

Classification of a wide path for the `FindFirstFileW` locked-file fallback in `win_stat_ptr`.

- `Ok { trimmed_len: u64 }`: Safe to pass `units[0..trimmed_len]` (NUL-terminated) to `FindFirstFileW`.
- `Wildcard`: Contains a wildcard (`*` or `?` past the `\\?\` prefix); must never call `FindFirstFileW`.
- `RootOrDot`: Volume/UNC root, empty path, or `.`/`..` leaf; skip `FindFirstFileW`.

<div class="ref-item" id="std-sys-WinPathError"><a class="ref-name" href="#std-sys-WinPathError">std.sys.WinPathError</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/paths.blood#L44" target="_blank" rel="noopener" title="std.sys.WinPathError on GitHub">std/sys/pal/win/paths.blood ↗</a></div>

```blood sig
pub enum std.sys.WinPathError { Empty, EmbeddedNul { at: u64 } }
```

Why `win_encode_wide_path_into` rejected a path: empty input or an embedded NUL byte.

<div class="ref-item" id="std-sys-WinStatFollow"><a class="ref-name" href="#std-sys-WinStatFollow">std.sys.WinStatFollow</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/fs/paths.blood#L135" target="_blank" rel="noopener" title="std.sys.WinStatFollow on GitHub">std/sys/pal/win/fs/paths.blood ↗</a></div>

```blood sig
pub enum std.sys.WinStatFollow { Follow, NoFollow }
```

Whether a Win32 stat operation follows a trailing symlink/junction.

<div class="ref-item" id="std-sys-WinWatchInfoClass"><a class="ref-name" href="#std-sys-WinWatchInfoClass">std.sys.WinWatchInfoClass</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/watch.blood#L86" target="_blank" rel="noopener" title="std.sys.WinWatchInfoClass on GitHub">std/sys/pal/watch.blood ↗</a></div>

```blood sig
pub enum std.sys.WinWatchInfoClass { Extended, Basic }
```

Which Win32 directory-change information class to arm on a root handle.

<div class="ref-item" id="std-sys-WinWideStorage"><a class="ref-name" href="#std-sys-WinWideStorage">std.sys.WinWideStorage</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/paths.blood#L29" target="_blank" rel="noopener" title="std.sys.WinWideStorage on GitHub">std/sys/pal/win/paths.blood ↗</a></div>

```blood sig
pub enum std.sys.WinWideStorage { Stack, Heap }
```

Which backing buffer holds the NUL-terminated UTF-16 output written by
`win_encode_wide_path_into` or `win_encode_wide_nul_into`.


## Refined types

<div class="ref-item" id="std-sys-Width"><a class="ref-name" href="#std-sys-Width">std.sys.Width</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/process.blood#L136" target="_blank" rel="noopener" title="std.sys.Width on GitHub">std/sys/process.blood ↗</a></div>

```blood sig
pub type std.sys.Width = u64 where self >= 1
```

A batch's concurrency: how many children run at once, always at least one.


## Traits

<div class="ref-item" id="std-sys-ToShArg"><a class="ref-name" href="#std-sys-ToShArg">std.sys.ToShArg</a><a class="ref-of" href="#of-std-sys-ToShArg">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/sh.blood#L70" target="_blank" rel="noopener" title="std.sys.ToShArg on GitHub">std/sys/sh.blood ↗</a></div>

```blood sig
pub trait std.sys.ToShArg
```

Appends `Self` verbatim into the active argument of [`std.sys.ShBuilder`](std-sys.html#std-sys-ShBuilder).

<div class="ref-members" id="of-std-sys-ToShArg">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-sys-ToShArg-write_sh_arg" data-of="std.sys.ToShArg"><a class="ref-name" href="#std-sys-ToShArg-write_sh_arg">std.sys.ToShArg.write_sh_arg</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/sh.blood#L71" target="_blank" rel="noopener" title="std.sys.ToShArg.write_sh_arg on GitHub">std/sys/sh.blood ↗</a></div>

```blood sig
fn std.sys.ToShArg.write_sh_arg(v: Self, mut b: ShBuilder)
```

</div>


## Services

<div class="ref-item" id="std-rt-WinKernelSys"><a class="ref-name" href="#std-rt-WinKernelSys">std.rt.WinKernelSys</a><a class="ref-of" href="#of-std-rt-WinKernelSys">50 operations</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/kernel.blood#L137" target="_blank" rel="noopener" title="std.rt.WinKernelSys on GitHub">std/sys/pal/win/kernel.blood ↗</a></div>

```blood sig
pub shareable extern service WinKernelSys
```

Single canonical declaration for every shared Win32 `kernel32.dll` symbol across `std/`.

Parameter and return shapes match `compiler/llvm/runtime/sigs.blood` (`C_RT_SIGS`) and
cross-package callers byte-for-byte so single-shard (`k = 1`) Release builds never hit
`conflicting shard record` on `@WriteFile`, `@ReadFile`, `@TerminateProcess`, `@GetStdHandle`,
`@SetStdHandle`, `@GetCurrentProcess`, `@CloseHandle`, `@CreateFileW`, `@CreateProcessW`, or
`@LoadLibraryExW`. `get_current_process` (used by `std/perf.blood`) and `set_std_handle`
explicitly pin `C_RT_SIGS`'s `ptr`-based handle signatures here as the single source of truth.

<div class="ref-members" id="of-std-rt-WinKernelSys">

<p class="ref-sub">Operations</p>

<div class="ref-item" id="std-rt-WinKernelSys-cancel_io_ex" data-of="std.rt.WinKernelSys"><a class="ref-name" href="#std-rt-WinKernelSys-cancel_io_ex">std.rt.WinKernelSys.cancel_io_ex</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/kernel.blood#L210" target="_blank" rel="noopener" title="std.rt.WinKernelSys.cancel_io_ex on GitHub">std/sys/pal/win/kernel.blood ↗</a></div>

```blood sig
fn std.rt.WinKernelSys.cancel_io_ex(h_file: u64, ov_ptr: std.Option<WinPtr>) -> i32 = "CancelIoEx"
```

<div class="ref-item" id="std-rt-WinKernelSys-cancel_synchronous_io" data-of="std.rt.WinKernelSys"><a class="ref-name" href="#std-rt-WinKernelSys-cancel_synchronous_io">std.rt.WinKernelSys.cancel_synchronous_io</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/kernel.blood#L160" target="_blank" rel="noopener" title="std.rt.WinKernelSys.cancel_synchronous_io on GitHub">std/sys/pal/win/kernel.blood ↗</a></div>

```blood sig
fn std.rt.WinKernelSys.cancel_synchronous_io(h_thread: u64) -> i32 = "CancelSynchronousIo"
```

<div class="ref-item" id="std-rt-WinKernelSys-close_handle" data-of="std.rt.WinKernelSys"><a class="ref-name" href="#std-rt-WinKernelSys-close_handle">std.rt.WinKernelSys.close_handle</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/kernel.blood#L143" target="_blank" rel="noopener" title="std.rt.WinKernelSys.close_handle on GitHub">std/sys/pal/win/kernel.blood ↗</a></div>

```blood sig
fn std.rt.WinKernelSys.close_handle(handle: u64) -> i32 = "CloseHandle"
```

<div class="ref-item" id="std-rt-WinKernelSys-create_event_w" data-of="std.rt.WinKernelSys"><a class="ref-name" href="#std-rt-WinKernelSys-create_event_w">std.rt.WinKernelSys.create_event_w</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/kernel.blood#L168" target="_blank" rel="noopener" title="std.rt.WinKernelSys.create_event_w on GitHub">std/sys/pal/win/kernel.blood ↗</a></div>

```blood sig
fn std.rt.WinKernelSys.create_event_w(sec: std.Option<WinPtr>, manual_reset: i32, initial_state: i32, name: std.Option<WinPtr>) -> u64 = "CreateEventW"
```

<div class="ref-item" id="std-rt-WinKernelSys-create_file_mapping_w" data-of="std.rt.WinKernelSys"><a class="ref-name" href="#std-rt-WinKernelSys-create_file_mapping_w">std.rt.WinKernelSys.create_file_mapping_w</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/kernel.blood#L242" target="_blank" rel="noopener" title="std.rt.WinKernelSys.create_file_mapping_w on GitHub">std/sys/pal/win/kernel.blood ↗</a></div>

```blood sig
fn std.rt.WinKernelSys.create_file_mapping_w(h: u64, sec: std.Option<WinPtr>, protect: u32, max_hi: u32, max_lo: u32, name: std.Option<WinPtr>) -> u64 = "CreateFileMappingW"
```

<div class="ref-item" id="std-rt-WinKernelSys-create_file_w" data-of="std.rt.WinKernelSys"><a class="ref-name" href="#std-rt-WinKernelSys-create_file_w">std.rt.WinKernelSys.create_file_w</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/kernel.blood#L185" target="_blank" rel="noopener" title="std.rt.WinKernelSys.create_file_w on GitHub">std/sys/pal/win/kernel.blood ↗</a></div>

```blood sig
fn std.rt.WinKernelSys.create_file_w(path_ptr: std.Option<WinPtr>, desired_access: u32, share_mode: u32, sec_attrs: std.Option<WinPtr>, creation_disp: u32, flags_and_attrs: u32, template_file: u64) -> u64 = "CreateFileW"
```

<div class="ref-item" id="std-rt-WinKernelSys-create_iocp" data-of="std.rt.WinKernelSys"><a class="ref-name" href="#std-rt-WinKernelSys-create_iocp">std.rt.WinKernelSys.create_iocp</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/kernel.blood#L231" target="_blank" rel="noopener" title="std.rt.WinKernelSys.create_iocp on GitHub">std/sys/pal/win/kernel.blood ↗</a></div>

```blood sig
fn std.rt.WinKernelSys.create_iocp(file_handle: u64, existing_port: u64, completion_key: u64, num_threads: u32) -> u64 = "CreateIoCompletionPort"
```

<div class="ref-item" id="std-rt-WinKernelSys-create_process_w" data-of="std.rt.WinKernelSys"><a class="ref-name" href="#std-rt-WinKernelSys-create_process_w">std.rt.WinKernelSys.create_process_w</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/kernel.blood#L212" target="_blank" rel="noopener" title="std.rt.WinKernelSys.create_process_w on GitHub">std/sys/pal/win/kernel.blood ↗</a></div>

```blood sig
fn std.rt.WinKernelSys.create_process_w(app_name: std.Option<WinPtr>, cmd_line: std.Option<WinPtr>, proc_attrs: std.Option<WinPtr>, thread_attrs: std.Option<WinPtr>, inherit_handles: i32, creation_flags: u32, env_block: std.Option<WinPtr>, cur_dir: std.Option<WinPtr>, startup_info: std.Option<WinPtr>, mut proc_info: WinProcessInformation) -> i32 = "CreateProcessW"
```

<div class="ref-item" id="std-rt-WinKernelSys-create_waitable_timer_ex_w" data-of="std.rt.WinKernelSys"><a class="ref-name" href="#std-rt-WinKernelSys-create_waitable_timer_ex_w">std.rt.WinKernelSys.create_waitable_timer_ex_w</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/kernel.blood#L169" target="_blank" rel="noopener" title="std.rt.WinKernelSys.create_waitable_timer_ex_w on GitHub">std/sys/pal/win/kernel.blood ↗</a></div>

```blood sig
fn std.rt.WinKernelSys.create_waitable_timer_ex_w(sec_attrs: std.Option<WinPtr>, name: std.Option<WinPtr>, flags: u32, access: u32) -> u64 = "CreateWaitableTimerExW"
```

<div class="ref-item" id="std-rt-WinKernelSys-duplicate_handle" data-of="std.rt.WinKernelSys"><a class="ref-name" href="#std-rt-WinKernelSys-duplicate_handle">std.rt.WinKernelSys.duplicate_handle</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/kernel.blood#L151" target="_blank" rel="noopener" title="std.rt.WinKernelSys.duplicate_handle on GitHub">std/sys/pal/win/kernel.blood ↗</a></div>

```blood sig
fn std.rt.WinKernelSys.duplicate_handle(src_proc: std.Option<WinPtr>, src_handle: u64, dst_proc: std.Option<WinPtr>, mut dst_handle: u64, desired_access: u32, inherit_handle: i32, options: u32) -> i32 = "DuplicateHandle"
```

<div class="ref-item" id="std-rt-WinKernelSys-fls_alloc" data-of="std.rt.WinKernelSys"><a class="ref-name" href="#std-rt-WinKernelSys-fls_alloc">std.rt.WinKernelSys.fls_alloc</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/kernel.blood#L170" target="_blank" rel="noopener" title="std.rt.WinKernelSys.fls_alloc on GitHub">std/sys/pal/win/kernel.blood ↗</a></div>

```blood sig
fn std.rt.WinKernelSys.fls_alloc(callback: std.Option<WinPtr>) -> u32 = "FlsAlloc"
```

<div class="ref-item" id="std-rt-WinKernelSys-fls_get_value" data-of="std.rt.WinKernelSys"><a class="ref-name" href="#std-rt-WinKernelSys-fls_get_value">std.rt.WinKernelSys.fls_get_value</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/kernel.blood#L171" target="_blank" rel="noopener" title="std.rt.WinKernelSys.fls_get_value on GitHub">std/sys/pal/win/kernel.blood ↗</a></div>

```blood sig
fn std.rt.WinKernelSys.fls_get_value(index: u32) -> std.Option<WinPtr> = "FlsGetValue"
```

<div class="ref-item" id="std-rt-WinKernelSys-fls_set_value" data-of="std.rt.WinKernelSys"><a class="ref-name" href="#std-rt-WinKernelSys-fls_set_value">std.rt.WinKernelSys.fls_set_value</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/kernel.blood#L172" target="_blank" rel="noopener" title="std.rt.WinKernelSys.fls_set_value on GitHub">std/sys/pal/win/kernel.blood ↗</a></div>

```blood sig
fn std.rt.WinKernelSys.fls_set_value(index: u32, data: std.Option<WinPtr>) -> i32 = "FlsSetValue"
```

<div class="ref-item" id="std-rt-WinKernelSys-flush_console_input_buffer" data-of="std.rt.WinKernelSys"><a class="ref-name" href="#std-rt-WinKernelSys-flush_console_input_buffer">std.rt.WinKernelSys.flush_console_input_buffer</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/kernel.blood#L181" target="_blank" rel="noopener" title="std.rt.WinKernelSys.flush_console_input_buffer on GitHub">std/sys/pal/win/kernel.blood ↗</a></div>

```blood sig
fn std.rt.WinKernelSys.flush_console_input_buffer(handle: u64) -> i32 = "FlushConsoleInputBuffer"
```

<div class="ref-item" id="std-rt-WinKernelSys-free_environment_strings_w" data-of="std.rt.WinKernelSys"><a class="ref-name" href="#std-rt-WinKernelSys-free_environment_strings_w">std.rt.WinKernelSys.free_environment_strings_w</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/kernel.blood#L164" target="_blank" rel="noopener" title="std.rt.WinKernelSys.free_environment_strings_w on GitHub">std/sys/pal/win/kernel.blood ↗</a></div>

```blood sig
fn std.rt.WinKernelSys.free_environment_strings_w(block: std.Option<WinPtr>) -> i32 = "FreeEnvironmentStringsW"
```

<div class="ref-item" id="std-rt-WinKernelSys-free_library" data-of="std.rt.WinKernelSys"><a class="ref-name" href="#std-rt-WinKernelSys-free_library">std.rt.WinKernelSys.free_library</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/kernel.blood#L257" target="_blank" rel="noopener" title="std.rt.WinKernelSys.free_library on GitHub">std/sys/pal/win/kernel.blood ↗</a></div>

```blood sig
fn std.rt.WinKernelSys.free_library(module: u64) -> i32 = "FreeLibrary"
```

<div class="ref-item" id="std-rt-WinKernelSys-get_command_line_w" data-of="std.rt.WinKernelSys"><a class="ref-name" href="#std-rt-WinKernelSys-get_command_line_w">std.rt.WinKernelSys.get_command_line_w</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/kernel.blood#L162" target="_blank" rel="noopener" title="std.rt.WinKernelSys.get_command_line_w on GitHub">std/sys/pal/win/kernel.blood ↗</a></div>

```blood sig
fn std.rt.WinKernelSys.get_command_line_w() -> std.Option<WinPtr> = "GetCommandLineW"
```

<div class="ref-item" id="std-rt-WinKernelSys-get_current_process" data-of="std.rt.WinKernelSys"><a class="ref-name" href="#std-rt-WinKernelSys-get_current_process">std.rt.WinKernelSys.get_current_process</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/kernel.blood#L146" target="_blank" rel="noopener" title="std.rt.WinKernelSys.get_current_process on GitHub">std/sys/pal/win/kernel.blood ↗</a></div>

```blood sig
fn std.rt.WinKernelSys.get_current_process() -> std.Option<WinPtr> = "GetCurrentProcess"
```

<div class="ref-item" id="std-rt-WinKernelSys-get_current_process_id" data-of="std.rt.WinKernelSys"><a class="ref-name" href="#std-rt-WinKernelSys-get_current_process_id">std.rt.WinKernelSys.get_current_process_id</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/kernel.blood#L147" target="_blank" rel="noopener" title="std.rt.WinKernelSys.get_current_process_id on GitHub">std/sys/pal/win/kernel.blood ↗</a></div>

```blood sig
fn std.rt.WinKernelSys.get_current_process_id() -> u32 = "GetCurrentProcessId"
```

<div class="ref-item" id="std-rt-WinKernelSys-get_current_thread" data-of="std.rt.WinKernelSys"><a class="ref-name" href="#std-rt-WinKernelSys-get_current_thread">std.rt.WinKernelSys.get_current_thread</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/kernel.blood#L148" target="_blank" rel="noopener" title="std.rt.WinKernelSys.get_current_thread on GitHub">std/sys/pal/win/kernel.blood ↗</a></div>

```blood sig
fn std.rt.WinKernelSys.get_current_thread() -> u64 = "GetCurrentThread"
```

<div class="ref-item" id="std-rt-WinKernelSys-get_current_thread_id" data-of="std.rt.WinKernelSys"><a class="ref-name" href="#std-rt-WinKernelSys-get_current_thread_id">std.rt.WinKernelSys.get_current_thread_id</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/kernel.blood#L149" target="_blank" rel="noopener" title="std.rt.WinKernelSys.get_current_thread_id on GitHub">std/sys/pal/win/kernel.blood ↗</a></div>

```blood sig
fn std.rt.WinKernelSys.get_current_thread_id() -> u32 = "GetCurrentThreadId"
```

<div class="ref-item" id="std-rt-WinKernelSys-get_environment_strings_w" data-of="std.rt.WinKernelSys"><a class="ref-name" href="#std-rt-WinKernelSys-get_environment_strings_w">std.rt.WinKernelSys.get_environment_strings_w</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/kernel.blood#L163" target="_blank" rel="noopener" title="std.rt.WinKernelSys.get_environment_strings_w on GitHub">std/sys/pal/win/kernel.blood ↗</a></div>

```blood sig
fn std.rt.WinKernelSys.get_environment_strings_w() -> std.Option<WinPtr> = "GetEnvironmentStringsW"
```

<div class="ref-item" id="std-rt-WinKernelSys-get_file_information_by_handle" data-of="std.rt.WinKernelSys"><a class="ref-name" href="#std-rt-WinKernelSys-get_file_information_by_handle">std.rt.WinKernelSys.get_file_information_by_handle</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/kernel.blood#L227" target="_blank" rel="noopener" title="std.rt.WinKernelSys.get_file_information_by_handle on GitHub">std/sys/pal/win/kernel.blood ↗</a></div>

```blood sig
fn std.rt.WinKernelSys.get_file_information_by_handle(h: u64, mut info: std.sys.WinByHandleFileInfo) -> i32 = "GetFileInformationByHandle"
```

<div class="ref-item" id="std-rt-WinKernelSys-get_file_type" data-of="std.rt.WinKernelSys"><a class="ref-name" href="#std-rt-WinKernelSys-get_file_type">std.rt.WinKernelSys.get_file_type</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/kernel.blood#L177" target="_blank" rel="noopener" title="std.rt.WinKernelSys.get_file_type on GitHub">std/sys/pal/win/kernel.blood ↗</a></div>

```blood sig
fn std.rt.WinKernelSys.get_file_type(handle: u64) -> u32 = "GetFileType"
```

<div class="ref-item" id="std-rt-WinKernelSys-get_final_path_name_by_handle_w" data-of="std.rt.WinKernelSys"><a class="ref-name" href="#std-rt-WinKernelSys-get_final_path_name_by_handle_w">std.rt.WinKernelSys.get_final_path_name_by_handle_w</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/kernel.blood#L228" target="_blank" rel="noopener" title="std.rt.WinKernelSys.get_final_path_name_by_handle_w on GitHub">std/sys/pal/win/kernel.blood ↗</a></div>

```blood sig
fn std.rt.WinKernelSys.get_final_path_name_by_handle_w(h: u64, buf: std.Option<WinPtr>, cch: u32, flags: u32) -> u32 = "GetFinalPathNameByHandleW"
```

<div class="ref-item" id="std-rt-WinKernelSys-get_handle_information" data-of="std.rt.WinKernelSys"><a class="ref-name" href="#std-rt-WinKernelSys-get_handle_information">std.rt.WinKernelSys.get_handle_information</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/kernel.blood#L144" target="_blank" rel="noopener" title="std.rt.WinKernelSys.get_handle_information on GitHub">std/sys/pal/win/kernel.blood ↗</a></div>

```blood sig
fn std.rt.WinKernelSys.get_handle_information(handle: u64, mut flags: u32) -> i32 = "GetHandleInformation"
```

<div class="ref-item" id="std-rt-WinKernelSys-get_last_error" data-of="std.rt.WinKernelSys"><a class="ref-name" href="#std-rt-WinKernelSys-get_last_error">std.rt.WinKernelSys.get_last_error</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/kernel.blood#L139" target="_blank" rel="noopener" title="std.rt.WinKernelSys.get_last_error on GitHub">std/sys/pal/win/kernel.blood ↗</a></div>

```blood sig
fn std.rt.WinKernelSys.get_last_error() -> u32 = "GetLastError"
```

<div class="ref-item" id="std-rt-WinKernelSys-get_module_handle_a" data-of="std.rt.WinKernelSys"><a class="ref-name" href="#std-rt-WinKernelSys-get_module_handle_a">std.rt.WinKernelSys.get_module_handle_a</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/kernel.blood#L254" target="_blank" rel="noopener" title="std.rt.WinKernelSys.get_module_handle_a on GitHub">std/sys/pal/win/kernel.blood ↗</a></div>

```blood sig
fn std.rt.WinKernelSys.get_module_handle_a(name: str) -> std.Option<WinPtr> = "GetModuleHandleA"
```

<div class="ref-item" id="std-rt-WinKernelSys-get_overlapped_result" data-of="std.rt.WinKernelSys"><a class="ref-name" href="#std-rt-WinKernelSys-get_overlapped_result">std.rt.WinKernelSys.get_overlapped_result</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/kernel.blood#L209" target="_blank" rel="noopener" title="std.rt.WinKernelSys.get_overlapped_result on GitHub">std/sys/pal/win/kernel.blood ↗</a></div>

```blood sig
fn std.rt.WinKernelSys.get_overlapped_result(h_file: u64, ov_ptr: std.Option<WinPtr>, mut transferred: u32, wait: i32) -> i32 = "GetOverlappedResult"
```

<div class="ref-item" id="std-rt-WinKernelSys-get_proc_address" data-of="std.rt.WinKernelSys"><a class="ref-name" href="#std-rt-WinKernelSys-get_proc_address">std.rt.WinKernelSys.get_proc_address</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/kernel.blood#L256" target="_blank" rel="noopener" title="std.rt.WinKernelSys.get_proc_address on GitHub">std/sys/pal/win/kernel.blood ↗</a></div>

```blood sig
fn std.rt.WinKernelSys.get_proc_address(module: u64, name: str) -> std.Option<WinPtr> = "GetProcAddress"
```

<div class="ref-item" id="std-rt-WinKernelSys-get_process_handle_count" data-of="std.rt.WinKernelSys"><a class="ref-name" href="#std-rt-WinKernelSys-get_process_handle_count">std.rt.WinKernelSys.get_process_handle_count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/kernel.blood#L161" target="_blank" rel="noopener" title="std.rt.WinKernelSys.get_process_handle_count on GitHub">std/sys/pal/win/kernel.blood ↗</a></div>

```blood sig
fn std.rt.WinKernelSys.get_process_handle_count(h: std.Option<WinPtr>, mut count: u32) -> i32 = "GetProcessHandleCount"
```

<div class="ref-item" id="std-rt-WinKernelSys-get_queued_completions_ex" data-of="std.rt.WinKernelSys"><a class="ref-name" href="#std-rt-WinKernelSys-get_queued_completions_ex">std.rt.WinKernelSys.get_queued_completions_ex</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/kernel.blood#L232" target="_blank" rel="noopener" title="std.rt.WinKernelSys.get_queued_completions_ex on GitHub">std/sys/pal/win/kernel.blood ↗</a></div>

```blood sig
fn std.rt.WinKernelSys.get_queued_completions_ex(port: u64, entries_ptr: std.Option<WinPtr>, count: u32, mut removed: u32, timeout_ms: u32, alertable: i32) -> i32 = "GetQueuedCompletionStatusEx"
```

<div class="ref-item" id="std-rt-WinKernelSys-get_std_handle" data-of="std.rt.WinKernelSys"><a class="ref-name" href="#std-rt-WinKernelSys-get_std_handle">std.rt.WinKernelSys.get_std_handle</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/kernel.blood#L175" target="_blank" rel="noopener" title="std.rt.WinKernelSys.get_std_handle on GitHub">std/sys/pal/win/kernel.blood ↗</a></div>

```blood sig
fn std.rt.WinKernelSys.get_std_handle(std_handle: i32) -> std.Option<WinPtr> = "GetStdHandle"
```

<div class="ref-item" id="std-rt-WinKernelSys-get_tick_count64" data-of="std.rt.WinKernelSys"><a class="ref-name" href="#std-rt-WinKernelSys-get_tick_count64">std.rt.WinKernelSys.get_tick_count64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/kernel.blood#L150" target="_blank" rel="noopener" title="std.rt.WinKernelSys.get_tick_count64 on GitHub">std/sys/pal/win/kernel.blood ↗</a></div>

```blood sig
fn std.rt.WinKernelSys.get_tick_count64() -> u64 = "GetTickCount64"
```

<div class="ref-item" id="std-rt-WinKernelSys-load_library_ex_w" data-of="std.rt.WinKernelSys"><a class="ref-name" href="#std-rt-WinKernelSys-load_library_ex_w">std.rt.WinKernelSys.load_library_ex_w</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/kernel.blood#L255" target="_blank" rel="noopener" title="std.rt.WinKernelSys.load_library_ex_w on GitHub">std/sys/pal/win/kernel.blood ↗</a></div>

```blood sig
fn std.rt.WinKernelSys.load_library_ex_w(path: std.Option<WinPtr>, reserved: u64, flags: u32) -> u64 = "LoadLibraryExW"
```

<div class="ref-item" id="std-rt-WinKernelSys-map_view_of_file" data-of="std.rt.WinKernelSys"><a class="ref-name" href="#std-rt-WinKernelSys-map_view_of_file">std.rt.WinKernelSys.map_view_of_file</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/kernel.blood#L250" target="_blank" rel="noopener" title="std.rt.WinKernelSys.map_view_of_file on GitHub">std/sys/pal/win/kernel.blood ↗</a></div>

```blood sig
fn std.rt.WinKernelSys.map_view_of_file(hmap: u64, access: u32, off_hi: u32, off_lo: u32, bytes: u64) -> std.Option<WinPtr> = "MapViewOfFile"
```

<div class="ref-item" id="std-rt-WinKernelSys-re_open_file" data-of="std.rt.WinKernelSys"><a class="ref-name" href="#std-rt-WinKernelSys-re_open_file">std.rt.WinKernelSys.re_open_file</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/kernel.blood#L208" target="_blank" rel="noopener" title="std.rt.WinKernelSys.re_open_file on GitHub">std/sys/pal/win/kernel.blood ↗</a></div>

```blood sig
fn std.rt.WinKernelSys.re_open_file(h_original: u64, desired_access: u32, share_mode: u32, flags_and_attrs: u32) -> u64 = "ReOpenFile"
```

<div class="ref-item" id="std-rt-WinKernelSys-read_file" data-of="std.rt.WinKernelSys"><a class="ref-name" href="#std-rt-WinKernelSys-read_file">std.rt.WinKernelSys.read_file</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/kernel.blood#L194" target="_blank" rel="noopener" title="std.rt.WinKernelSys.read_file on GitHub">std/sys/pal/win/kernel.blood ↗</a></div>

```blood sig
fn std.rt.WinKernelSys.read_file(handle: std.Option<WinPtr>, buf: std.Option<WinPtr>, to_read: u32, mut bytes_read: std.Option<WinU32Out>, overlapped: std.Option<WinPtr>) -> i32 = "ReadFile"
```

<div class="ref-item" id="std-rt-WinKernelSys-set_console_cp" data-of="std.rt.WinKernelSys"><a class="ref-name" href="#std-rt-WinKernelSys-set_console_cp">std.rt.WinKernelSys.set_console_cp</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/kernel.blood#L179" target="_blank" rel="noopener" title="std.rt.WinKernelSys.set_console_cp on GitHub">std/sys/pal/win/kernel.blood ↗</a></div>

```blood sig
fn std.rt.WinKernelSys.set_console_cp(cp: u32) -> i32 = "SetConsoleCP"
```

<div class="ref-item" id="std-rt-WinKernelSys-set_console_ctrl_handler" data-of="std.rt.WinKernelSys"><a class="ref-name" href="#std-rt-WinKernelSys-set_console_ctrl_handler">std.rt.WinKernelSys.set_console_ctrl_handler</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/kernel.blood#L182" target="_blank" rel="noopener" title="std.rt.WinKernelSys.set_console_ctrl_handler on GitHub">std/sys/pal/win/kernel.blood ↗</a></div>

```blood sig
fn std.rt.WinKernelSys.set_console_ctrl_handler(handler: std.Option<std.ffi.CFn<fn(u32) -> i32>>, add: i32) -> i32 = "SetConsoleCtrlHandler"
```

<div class="ref-item" id="std-rt-WinKernelSys-set_console_mode" data-of="std.rt.WinKernelSys"><a class="ref-name" href="#std-rt-WinKernelSys-set_console_mode">std.rt.WinKernelSys.set_console_mode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/kernel.blood#L178" target="_blank" rel="noopener" title="std.rt.WinKernelSys.set_console_mode on GitHub">std/sys/pal/win/kernel.blood ↗</a></div>

```blood sig
fn std.rt.WinKernelSys.set_console_mode(handle: u64, mode: u32) -> i32 = "SetConsoleMode"
```

<div class="ref-item" id="std-rt-WinKernelSys-set_console_output_cp" data-of="std.rt.WinKernelSys"><a class="ref-name" href="#std-rt-WinKernelSys-set_console_output_cp">std.rt.WinKernelSys.set_console_output_cp</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/kernel.blood#L180" target="_blank" rel="noopener" title="std.rt.WinKernelSys.set_console_output_cp on GitHub">std/sys/pal/win/kernel.blood ↗</a></div>

```blood sig
fn std.rt.WinKernelSys.set_console_output_cp(cp: u32) -> i32 = "SetConsoleOutputCP"
```

<div class="ref-item" id="std-rt-WinKernelSys-set_handle_information" data-of="std.rt.WinKernelSys"><a class="ref-name" href="#std-rt-WinKernelSys-set_handle_information">std.rt.WinKernelSys.set_handle_information</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/kernel.blood#L145" target="_blank" rel="noopener" title="std.rt.WinKernelSys.set_handle_information on GitHub">std/sys/pal/win/kernel.blood ↗</a></div>

```blood sig
fn std.rt.WinKernelSys.set_handle_information(handle: u64, mask: u32, flags: u32) -> i32 = "SetHandleInformation"
```

<div class="ref-item" id="std-rt-WinKernelSys-set_last_error" data-of="std.rt.WinKernelSys"><a class="ref-name" href="#std-rt-WinKernelSys-set_last_error">std.rt.WinKernelSys.set_last_error</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/kernel.blood#L140" target="_blank" rel="noopener" title="std.rt.WinKernelSys.set_last_error on GitHub">std/sys/pal/win/kernel.blood ↗</a></div>

```blood sig
fn std.rt.WinKernelSys.set_last_error(code: u32) = "SetLastError"
```

<div class="ref-item" id="std-rt-WinKernelSys-set_std_handle" data-of="std.rt.WinKernelSys"><a class="ref-name" href="#std-rt-WinKernelSys-set_std_handle">std.rt.WinKernelSys.set_std_handle</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/kernel.blood#L176" target="_blank" rel="noopener" title="std.rt.WinKernelSys.set_std_handle on GitHub">std/sys/pal/win/kernel.blood ↗</a></div>

```blood sig
fn std.rt.WinKernelSys.set_std_handle(std_handle: i32, handle: std.Option<WinPtr>) -> i32 = "SetStdHandle"
```

<div class="ref-item" id="std-rt-WinKernelSys-sleep_ms" data-of="std.rt.WinKernelSys"><a class="ref-name" href="#std-rt-WinKernelSys-sleep_ms">std.rt.WinKernelSys.sleep_ms</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/kernel.blood#L167" target="_blank" rel="noopener" title="std.rt.WinKernelSys.sleep_ms on GitHub">std/sys/pal/win/kernel.blood ↗</a></div>

```blood sig
fn std.rt.WinKernelSys.sleep_ms(ms: u32) = "Sleep"
```

<div class="ref-item" id="std-rt-WinKernelSys-terminate_process" data-of="std.rt.WinKernelSys"><a class="ref-name" href="#std-rt-WinKernelSys-terminate_process">std.rt.WinKernelSys.terminate_process</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/kernel.blood#L165" target="_blank" rel="noopener" title="std.rt.WinKernelSys.terminate_process on GitHub">std/sys/pal/win/kernel.blood ↗</a></div>

```blood sig
fn std.rt.WinKernelSys.terminate_process(h_process: std.Option<WinPtr>, exit_code: u32) -> i32 = "TerminateProcess"
```

<div class="ref-item" id="std-rt-WinKernelSys-unmap_view_of_file" data-of="std.rt.WinKernelSys"><a class="ref-name" href="#std-rt-WinKernelSys-unmap_view_of_file">std.rt.WinKernelSys.unmap_view_of_file</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/kernel.blood#L251" target="_blank" rel="noopener" title="std.rt.WinKernelSys.unmap_view_of_file on GitHub">std/sys/pal/win/kernel.blood ↗</a></div>

```blood sig
fn std.rt.WinKernelSys.unmap_view_of_file(addr: std.Option<WinPtr>) -> i32 = "UnmapViewOfFile"
```

<div class="ref-item" id="std-rt-WinKernelSys-wait_for_single_object" data-of="std.rt.WinKernelSys"><a class="ref-name" href="#std-rt-WinKernelSys-wait_for_single_object">std.rt.WinKernelSys.wait_for_single_object</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/kernel.blood#L166" target="_blank" rel="noopener" title="std.rt.WinKernelSys.wait_for_single_object on GitHub">std/sys/pal/win/kernel.blood ↗</a></div>

```blood sig
fn std.rt.WinKernelSys.wait_for_single_object(handle: u64, timeout_ms: u32) -> u32 = "WaitForSingleObject"
```

<div class="ref-item" id="std-rt-WinKernelSys-write_file" data-of="std.rt.WinKernelSys"><a class="ref-name" href="#std-rt-WinKernelSys-write_file">std.rt.WinKernelSys.write_file</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/kernel.blood#L201" target="_blank" rel="noopener" title="std.rt.WinKernelSys.write_file on GitHub">std/sys/pal/win/kernel.blood ↗</a></div>

```blood sig
fn std.rt.WinKernelSys.write_file(handle: std.Option<WinPtr>, buf: std.Option<WinPtr>, to_write: u32, mut bytes_written: std.Option<WinU32Out>, overlapped: std.Option<WinPtr>) -> i32 = "WriteFile"
```

</div>

<div class="ref-item" id="std-sys-Caps"><a class="ref-name" href="#std-sys-Caps">std.sys.Caps</a><a class="ref-of" href="#of-std-sys-Caps">1 operation</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/caps.blood#L285" target="_blank" rel="noopener" title="std.sys.Caps on GitHub">std/sys/caps.blood ↗</a></div>

```blood sig
pub service std.sys.Caps default std.sys.Caps.Live
```

Capability service for probing optional OS/kernel features.

<div class="ref-members" id="of-std-sys-Caps">

<p class="ref-sub">Operations</p>

<div class="ref-item" id="std-sys-Caps-query" data-of="std.sys.Caps"><a class="ref-name" href="#std-sys-Caps-query">std.sys.Caps.query</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/caps.blood#L286" target="_blank" rel="noopener" title="std.sys.Caps.query on GitHub">std/sys/caps.blood ↗</a></div>

```blood sig
fn std.sys.Caps.query(cap: Cap) -> CapState
```

</div>

<div class="ref-item" id="std-sys-Clock"><a class="ref-name" href="#std-sys-Clock">std.sys.Clock</a><a class="ref-of" href="#of-std-sys-Clock">4 operations</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys.blood#L8" target="_blank" rel="noopener" title="std.sys.Clock on GitHub">std/sys.blood ↗</a></div>

```blood sig
pub shareable service std.sys.Clock default std.sys.Clock.Live
```

The program's time: a monotonic clock, wall-clock UTC, the local time zone, and pausing.
Fake it with `std.sys.Clock.Fixed` (all zero, sleeps return at once), `std.sys.Clock.Test`, or a
layer of your own.

`wasm32-unknown-unknown` has no clock, so a module that reads `std.sys.Clock.Live` there fails to
link. Import the host's time as a `shareable extern service` and provide a layer over it:
`layer HostClock: std.sys.Clock needs { Host } { fn now() -> u64 { Host.now_ns() } .. }`.

<div class="ref-members" id="of-std-sys-Clock">

<p class="ref-sub">Operations</p>

<div class="ref-item" id="std-sys-Clock-now" data-of="std.sys.Clock"><a class="ref-name" href="#std-sys-Clock-now">std.sys.Clock.now</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys.blood#L10" target="_blank" rel="noopener" title="std.sys.Clock.now on GitHub">std/sys.blood ↗</a></div>

```blood sig
fn std.sys.Clock.now() -> u64
```

Nanoseconds from an arbitrary fixed point, for measuring elapsed time.

<div class="ref-item" id="std-sys-Clock-sleep" data-of="std.sys.Clock"><a class="ref-name" href="#std-sys-Clock-sleep">std.sys.Clock.sleep</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys.blood#L19" target="_blank" rel="noopener" title="std.sys.Clock.sleep on GitHub">std/sys.blood ↗</a></div>

```blood sig
fn std.sys.Clock.sleep(d: std.time.Duration)
```

Blocks for at least about `d` (microsecond resolution natively); a `d` of zero or less
returns at once.

<div class="ref-item" id="std-sys-Clock-wall" data-of="std.sys.Clock"><a class="ref-name" href="#std-sys-Clock-wall">std.sys.Clock.wall</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys.blood#L12" target="_blank" rel="noopener" title="std.sys.Clock.wall on GitHub">std/sys.blood ↗</a></div>

```blood sig
fn std.sys.Clock.wall() -> std.time.Timestamp
```

Wall-clock UTC time as a `std.time.Timestamp`.

<div class="ref-item" id="std-sys-Clock-zone_offset" data-of="std.sys.Clock"><a class="ref-name" href="#std-sys-Clock-zone_offset">std.sys.Clock.zone_offset</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys.blood#L16" target="_blank" rel="noopener" title="std.sys.Clock.zone_offset on GitHub">std/sys.blood ↗</a></div>

```blood sig
fn std.sys.Clock.zone_offset(t: std.time.Timestamp) -> i64 fails { IoError }
```

Seconds east of UTC at `t` in the local time zone, daylight saving included (`3600` for
UTC+1, `-25200` for PDT). Fails `IoError` when the zone can't answer, rather than reading
as UTC.

</div>

<div class="ref-item" id="std-sys-Dns"><a class="ref-name" href="#std-sys-Dns">std.sys.Dns</a><a class="ref-of" href="#of-std-sys-Dns">1 operation</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/dns.blood#L250" target="_blank" rel="noopener" title="std.sys.Dns on GitHub">std/sys/dns.blood ↗</a></div>

```blood sig
pub shareable service std.sys.Dns default std.sys.Dns.Live
```

Hostname and IP-literal resolution to canonical IPv4 / IPv6 text addresses.

<div class="ref-members" id="of-std-sys-Dns">

<p class="ref-sub">Operations</p>

<div class="ref-item" id="std-sys-Dns-resolve" data-of="std.sys.Dns"><a class="ref-name" href="#std-sys-Dns-resolve">std.sys.Dns.resolve</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/dns.blood#L253" target="_blank" rel="noopener" title="std.sys.Dns.resolve on GitHub">std/sys/dns.blood ↗</a></div>

```blood sig
fn std.sys.Dns.resolve(host: str) -> std.Vec<str> fails { DnsError }
```

Resolves `host` to one or more canonical address strings (dotted-quad IPv4 and RFC 5952
IPv6), preserving resolver order without duplicates.

</div>

<div class="ref-item" id="std-sys-DnsTable"><a class="ref-name" href="#std-sys-DnsTable">std.sys.DnsTable</a><a class="ref-of" href="#of-std-sys-DnsTable">5 operations</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/dns.blood#L408" target="_blank" rel="noopener" title="std.sys.DnsTable on GitHub">std/sys/dns.blood ↗</a></div>

```blood sig
pub shareable service std.sys.DnsTable
```

Control surface paired with `std.sys.Dns.Memory`: seeds addresses or simulated failures inside a
`provide { std.sys.Dns.Memory } { .. }` block without any network or OS call. Custom resolver
tests can shadow `std.sys.Dns` inside `provide { std.sys.Dns.Memory }` and read the outer seeded
table via `std.sys.DnsTable.lookup`.

<div class="ref-members" id="of-std-sys-DnsTable">

<p class="ref-sub">Operations</p>

<div class="ref-item" id="std-sys-DnsTable-clear" data-of="std.sys.DnsTable"><a class="ref-name" href="#std-sys-DnsTable-clear">std.sys.DnsTable.clear</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/dns.blood#L413" target="_blank" rel="noopener" title="std.sys.DnsTable.clear on GitHub">std/sys/dns.blood ↗</a></div>

```blood sig
fn std.sys.DnsTable.clear()
```

<div class="ref-item" id="std-sys-DnsTable-lookup" data-of="std.sys.DnsTable"><a class="ref-name" href="#std-sys-DnsTable-lookup">std.sys.DnsTable.lookup</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/dns.blood#L409" target="_blank" rel="noopener" title="std.sys.DnsTable.lookup on GitHub">std/sys/dns.blood ↗</a></div>

```blood sig
fn std.sys.DnsTable.lookup(host: str) -> std.Vec<str> fails { DnsError }
```

<div class="ref-item" id="std-sys-DnsTable-remove" data-of="std.sys.DnsTable"><a class="ref-name" href="#std-sys-DnsTable-remove">std.sys.DnsTable.remove</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/dns.blood#L412" target="_blank" rel="noopener" title="std.sys.DnsTable.remove on GitHub">std/sys/dns.blood ↗</a></div>

```blood sig
fn std.sys.DnsTable.remove(host: str)
```

<div class="ref-item" id="std-sys-DnsTable-set" data-of="std.sys.DnsTable"><a class="ref-name" href="#std-sys-DnsTable-set">std.sys.DnsTable.set</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/dns.blood#L410" target="_blank" rel="noopener" title="std.sys.DnsTable.set on GitHub">std/sys/dns.blood ↗</a></div>

```blood sig
fn std.sys.DnsTable.set(host: str, addrs: std.Vec<str>)
```

<div class="ref-item" id="std-sys-DnsTable-set_error" data-of="std.sys.DnsTable"><a class="ref-name" href="#std-sys-DnsTable-set_error">std.sys.DnsTable.set_error</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/dns.blood#L411" target="_blank" rel="noopener" title="std.sys.DnsTable.set_error on GitHub">std/sys/dns.blood ↗</a></div>

```blood sig
fn std.sys.DnsTable.set_error(host: str, err: DnsError)
```

</div>

<div class="ref-item" id="std-sys-Env"><a class="ref-name" href="#std-sys-Env">std.sys.Env</a><a class="ref-of" href="#of-std-sys-Env">7 operations, 4 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/host.blood#L9" target="_blank" rel="noopener" title="std.sys.Env on GitHub">std/sys/host.blood ↗</a></div>

```blood sig
pub service std.sys.Env default std.sys.SystemEnv
```

The process's environment variables and command-line arguments.
`Env.Snapshot` serves it from one immutable `environ` snapshot, ready for `shareable service`.

<div class="ref-members" id="of-std-sys-Env">

<p class="ref-sub">Operations</p>

<div class="ref-item" id="std-sys-Env-arg" data-of="std.sys.Env"><a class="ref-name" href="#std-sys-Env-arg">std.sys.Env.arg</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/host.blood#L24" target="_blank" rel="noopener" title="std.sys.Env.arg on GitHub">std/sys/host.blood ↗</a></div>

```blood sig
fn std.sys.Env.arg(i: u64) -> std.Option<str>
```

The `i`th argument after the program's name (`argv[i + 1]`; under `blood run`, the
`i`th after the entry), or `None` past the last. The program's own path is
`std.sys.Process.self_path`. Bytes that aren't UTF-8 become `U+FFFD`; `arg_bytes` returns
them unchanged.

<div class="ref-item" id="std-sys-Env-arg_bytes" data-of="std.sys.Env"><a class="ref-name" href="#std-sys-Env-arg_bytes">std.sys.Env.arg_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/host.blood#L30" target="_blank" rel="noopener" title="std.sys.Env.arg_bytes on GitHub">std/sys/host.blood ↗</a></div>

```blood sig
fn std.sys.Env.arg_bytes(i: u64) -> std.Option<std.bytes.Bytes>
```

Raw OS bytes of the `i`th argument after the program's name (`argv[i + 1]`), or `None`
past the last, without lossy `U+FFFD` decoding.

<div class="ref-item" id="std-sys-Env-arg0_bytes" data-of="std.sys.Env"><a class="ref-name" href="#std-sys-Env-arg0_bytes">std.sys.Env.arg0_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/host.blood#L27" target="_blank" rel="noopener" title="std.sys.Env.arg0_bytes on GitHub">std/sys/host.blood ↗</a></div>

```blood sig
fn std.sys.Env.arg0_bytes() -> std.Option<std.bytes.Bytes>
```

Raw OS bytes of the program's own name (`argv[0]`), or `None` when the active layer
provides no argument table. Layers that omit this method default to `None`.

<div class="ref-item" id="std-sys-Env-hostname" data-of="std.sys.Env"><a class="ref-name" href="#std-sys-Env-hostname">std.sys.Env.hostname</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/host.blood#L32" target="_blank" rel="noopener" title="std.sys.Env.hostname on GitHub">std/sys/host.blood ↗</a></div>

```blood sig
fn std.sys.Env.hostname() -> str fails { IoError }
```

The machine's network name, `uname`'s `nodename`.

<div class="ref-item" id="std-sys-Env-var" data-of="std.sys.Env"><a class="ref-name" href="#std-sys-Env-var">std.sys.Env.var</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/host.blood#L12" target="_blank" rel="noopener" title="std.sys.Env.var on GitHub">std/sys/host.blood ↗</a></div>

```blood sig
fn std.sys.Env.var(name: str) -> std.Option<str>
```

The strict UTF-8 value of environment variable `name`, or `None` when it is unset, `name`
is invalid (empty, `=`, or NUL), or the value is not valid UTF-8. Never produces `U+FFFD`.

<div class="ref-item" id="std-sys-Env-var_bytes" data-of="std.sys.Env"><a class="ref-name" href="#std-sys-Env-var_bytes">std.sys.Env.var_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/host.blood#L15" target="_blank" rel="noopener" title="std.sys.Env.var_bytes on GitHub">std/sys/host.blood ↗</a></div>

```blood sig
fn std.sys.Env.var_bytes(name: str) -> std.Option<std.bytes.Bytes>
```

Lossless raw OS bytes of environment variable `name`, or `None` only when it is unset or
`name` is invalid. On Windows unpaired UTF-16 surrogates use WTF-8 (matching `arg_bytes`).

<div class="ref-item" id="std-sys-Env-vars_bytes" data-of="std.sys.Env"><a class="ref-name" href="#std-sys-Env-vars_bytes">std.sys.Env.vars_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/host.blood#L19" target="_blank" rel="noopener" title="std.sys.Env.vars_bytes on GitHub">std/sys/host.blood ↗</a></div>

```blood sig
fn std.sys.Env.vars_bytes() -> std.Vec<EnvEntryBytes>
```

All environment entries as raw `(key, value)` byte pairs split once at the first `=`, in
layer order. Entries without `=` or with an empty key (such as Windows hidden per-drive
entries `=C:=...`) are omitted.

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-sys-Env-snapshot" data-of="std.sys.Env"><a class="ref-name" href="#std-sys-Env-snapshot">std.sys.Env.snapshot</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/env.blood#L493" target="_blank" rel="noopener" title="std.sys.Env.snapshot on GitHub">std/sys/env.blood ↗</a></div>

```blood sig
pub fn std.sys.Env.snapshot() -> std.sys.EnvMap needs { std.sys.Env }
```

Captures the active environment into an [`std.sys.EnvMap`](std-sys.html#std-sys-EnvMap) using [`std.sys.EnvCase.host`](std-sys.html#std-sys-EnvCase-host),
keeping every valid entry in order (first-wins on lookup) and skipping any entry that violates
OS key/value invariants (empty key, `=` in key, or embedded NUL).

<div class="ref-item" id="std-sys-Env-var_non_empty" data-of="std.sys.Env"><a class="ref-name" href="#std-sys-Env-var_non_empty">std.sys.Env.var_non_empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/env.blood#L455" target="_blank" rel="noopener" title="std.sys.Env.var_non_empty on GitHub">std/sys/env.blood ↗</a></div>

```blood sig
pub fn std.sys.Env.var_non_empty(name: str) -> std.Option<str> needs { std.sys.Env }
```

The value of `name`, mapping both unset and empty (`""`) values to `None`.

<div class="ref-item" id="std-sys-Env-var_strict" data-of="std.sys.Env"><a class="ref-name" href="#std-sys-Env-var_strict">std.sys.Env.var_strict</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/env.blood#L464" target="_blank" rel="noopener" title="std.sys.Env.var_strict on GitHub">std/sys/env.blood ↗</a></div>

```blood sig
pub fn std.sys.Env.var_strict(name: str) -> std.Option<str> needs { std.sys.Env } fails { std.Malformed }
```

Like [`std.sys.Env.var`](std-sys.html#std-sys-Env-var), except a present value whose raw bytes are not valid UTF-8 fails
with `std.Malformed { at }` instead of collapsing to `None`.

<div class="ref-item" id="std-sys-Env-vars" data-of="std.sys.Env"><a class="ref-name" href="#std-sys-Env-vars">std.sys.Env.vars</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/env.blood#L473" target="_blank" rel="noopener" title="std.sys.Env.vars on GitHub">std/sys/env.blood ↗</a></div>

```blood sig
pub fn std.sys.Env.vars() -> Vec<(str, str)> needs { std.sys.Env }
```

All environment entries whose key and value are both valid UTF-8, preserving order and
skipping non-UTF-8 entries (never producing `U+FFFD`).

</div>

<div class="ref-item" id="std-sys-EnvSys"><a class="ref-name" href="#std-sys-EnvSys">std.sys.EnvSys</a><a class="ref-of" href="#of-std-sys-EnvSys">2 operations</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/host.blood#L47" target="_blank" rel="noopener" title="std.sys.EnvSys on GitHub">std/sys/host.blood ↗</a></div>

```blood sig
pub extern service std.sys.EnvSys
```

Process-global UTF-8 `getenv` extern service (unused by `std.sys.SystemEnv`; on POSIX,
`os_env_raw`, `os_env_bytes_raw`, and `std.sys.SystemEnv` call private `EnvRawSys` in
`std/os.blood` so non-UTF-8 values do not trap at the FFI boundary).
Not `shareable`: reading the process environment races a foreign `setenv`, so anything that
reaches this service stays on one thread.

<div class="ref-members" id="of-std-sys-EnvSys">

<p class="ref-sub">Operations</p>

<div class="ref-item" id="std-sys-EnvSys-getenv" data-of="std.sys.EnvSys"><a class="ref-name" href="#std-sys-EnvSys-getenv">std.sys.EnvSys.getenv</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/host.blood#L48" target="_blank" rel="noopener" title="std.sys.EnvSys.getenv on GitHub">std/sys/host.blood ↗</a></div>

```blood sig
fn std.sys.EnvSys.getenv(name: str) -> std.Option<str> = "getenv"
```

<div class="ref-item" id="std-sys-EnvSys-getenv_cstr" data-of="std.sys.EnvSys"><a class="ref-name" href="#std-sys-EnvSys-getenv_cstr">std.sys.EnvSys.getenv_cstr</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/host.blood#L49" target="_blank" rel="noopener" title="std.sys.EnvSys.getenv_cstr on GitHub">std/sys/host.blood ↗</a></div>

```blood sig
fn std.sys.EnvSys.getenv_cstr(name: std.ffi.CStr) -> std.Option<str> = "getenv"
```

</div>

<div class="ref-item" id="std-sys-Fs"><a class="ref-name" href="#std-sys-Fs">std.sys.Fs</a><a class="ref-of" href="#of-std-sys-Fs">50 operations, 20 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs.blood#L126" target="_blank" rel="noopener" title="std.sys.Fs on GitHub">std/sys/fs.blood ↗</a></div>

```blood sig
pub shareable service std.sys.Fs default std.sys.SystemFs
```

Host filesystem access: whole-file reads, atomic writes, directory listings, metadata and
path mutations.

<div class="ref-members" id="of-std-sys-Fs">

<p class="ref-sub">Operations</p>

<div class="ref-item" id="std-sys-Fs-allow_native_child_mutations" data-of="std.sys.Fs"><a class="ref-name" href="#std-sys-Fs-allow_native_child_mutations">std.sys.Fs.allow_native_child_mutations</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs.blood#L230" target="_blank" rel="noopener" title="std.sys.Fs.allow_native_child_mutations on GitHub">std/sys/fs.blood ↗</a></div>

```blood sig
fn std.sys.Fs.allow_native_child_mutations(_dir: std.os.Fd) -> bool
```

Whether the caller may create, write, rename and remove entries directly beneath
this directory and its pinned subdirectories using native descriptor-relative calls.
A reopened directory must match the still-open `dir` by file identity. Forwarding
[`std.sys.Fs.native_fd`](std-sys.html#std-sys-Fs-native_fd) alone leaves these mutations under layer control.

<div class="ref-item" id="std-sys-Fs-close" data-of="std.sys.Fs"><a class="ref-name" href="#std-sys-Fs-close">std.sys.Fs.close</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs.blood#L236" target="_blank" rel="noopener" title="std.sys.Fs.close on GitHub">std/sys/fs.blood ↗</a></div>

```blood sig
fn std.sys.Fs.close(move fd: std.os.Fd) fails { IoError }
```

<div class="ref-item" id="std-sys-Fs-copy_file_with" data-of="std.sys.Fs"><a class="ref-name" href="#std-sys-Fs-copy_file_with">std.sys.Fs.copy_file_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs.blood#L221" target="_blank" rel="noopener" title="std.sys.Fs.copy_file_with on GitHub">std/sys/fs.blood ↗</a></div>

```blood sig
fn std.sys.Fs.copy_file_with(from: str, to: str, opts: CopyOptions) -> u64 fails { IoError }
```

Copies the regular file at `from` to `to` under `opts`, answering the bytes copied.
Never follows symlinks at either end, rejects self-copy/hardlinks, and publishes atomically.

<div class="ref-item" id="std-sys-Fs-create_dir_mode" data-of="std.sys.Fs"><a class="ref-name" href="#std-sys-Fs-create_dir_mode">std.sys.Fs.create_dir_mode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs.blood#L162" target="_blank" rel="noopener" title="std.sys.Fs.create_dir_mode on GitHub">std/sys/fs.blood ↗</a></div>

```blood sig
fn std.sys.Fs.create_dir_mode(path: str, mode: u32) fails { IoError }
```

Creates `path` atomically with permission bits `mode` (masked by umask; e.g. `0o700` = `448`
for private scratch directories). In-memory/simulated layers ignore POSIX mode bits.

<div class="ref-item" id="std-sys-Fs-create_dir_mode_os" data-of="std.sys.Fs"><a class="ref-name" href="#std-sys-Fs-create_dir_mode_os">std.sys.Fs.create_dir_mode_os</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs.blood#L261" target="_blank" rel="noopener" title="std.sys.Fs.create_dir_mode_os on GitHub">std/sys/fs.blood ↗</a></div>

```blood sig
fn std.sys.Fs.create_dir_mode_os(path: std.path.OsPath, mode: u32) fails { IoError }
```

Creates directory at lossless `OsPath` `path` with permission bits `mode`.

<div class="ref-item" id="std-sys-Fs-exchange" data-of="std.sys.Fs"><a class="ref-name" href="#std-sys-Fs-exchange">std.sys.Fs.exchange</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs.blood#L299" target="_blank" rel="noopener" title="std.sys.Fs.exchange on GitHub">std/sys/fs.blood ↗</a></div>

```blood sig
fn std.sys.Fs.exchange(_from: str, _to: str) fails { IoError }
```

Atomically exchanges the directory entries at `from` and `to` without following a trailing
symbolic link on either path (`renameat2(RENAME_EXCHANGE)` on Linux,
`renameatx_np(RENAME_SWAP)` on macOS). Both paths must already exist on the same filesystem
and may differ in kind (for example a regular file and a directory, or a file and a
symbolic link). Exchanging an existing path with itself is a no-op; a missing path leaves
the other untouched and fails `NotFound`. Never simulates exchange with a non-atomic
multi-step rename: [`std.sys.SystemFs`](std-sys.html#std-sys-SystemFs) fails `std.os.ENOTSUP` on Windows, `std.os.ENOSYS`
on WASM, and propagates unsupported-filesystem errors unchanged. Layers that do not
override this op fail `std.os.ENOTSUP`.

<div class="ref-item" id="std-sys-Fs-exists" data-of="std.sys.Fs"><a class="ref-name" href="#std-sys-Fs-exists">std.sys.Fs.exists</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs.blood#L173" target="_blank" rel="noopener" title="std.sys.Fs.exists on GitHub">std/sys/fs.blood ↗</a></div>

```blood sig
fn std.sys.Fs.exists(path: str) -> bool fails { IoError }
```

Whether anything stands at `path` (`lstat`, so a dangling symlink counts). A missing
entry, or a parent that is no directory, answers `false`; any other failure fails.

<div class="ref-item" id="std-sys-Fs-exists_os" data-of="std.sys.Fs"><a class="ref-name" href="#std-sys-Fs-exists_os">std.sys.Fs.exists_os</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs.blood#L249" target="_blank" rel="noopener" title="std.sys.Fs.exists_os on GitHub">std/sys/fs.blood ↗</a></div>

```blood sig
fn std.sys.Fs.exists_os(path: std.path.OsPath) -> bool fails { IoError }
```

Whether anything stands at lossless `OsPath` `path` (`lstat`, so a dangling symlink counts).

<div class="ref-item" id="std-sys-Fs-link_os" data-of="std.sys.Fs"><a class="ref-name" href="#std-sys-Fs-link_os">std.sys.Fs.link_os</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs.blood#L255" target="_blank" rel="noopener" title="std.sys.Fs.link_os on GitHub">std/sys/fs.blood ↗</a></div>

```blood sig
fn std.sys.Fs.link_os(from: std.path.OsPath, to: std.path.OsPath) fails { IoError }
```

Hard-links lossless `OsPath` `from` to `to`, failing `Exists` if `to` already exists.

<div class="ref-item" id="std-sys-Fs-list" data-of="std.sys.Fs"><a class="ref-name" href="#std-sys-Fs-list">std.sys.Fs.list</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs.blood#L147" target="_blank" rel="noopener" title="std.sys.Fs.list on GitHub">std/sys/fs.blood ↗</a></div>

```blood sig
fn std.sys.Fs.list(dir: str) -> std.Vec<DirEntry> fails { IoError }
```

What `dir` holds, without `.`, `..` or names that aren't UTF-8. [`std.sys.SystemFs`](std-sys.html#std-sys-SystemFs) sorts it
by name.

<div class="ref-item" id="std-sys-Fs-list_lossless" data-of="std.sys.Fs"><a class="ref-name" href="#std-sys-Fs-list_lossless">std.sys.Fs.list_lossless</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs.blood#L150" target="_blank" rel="noopener" title="std.sys.Fs.list_lossless on GitHub">std/sys/fs.blood ↗</a></div>

```blood sig
fn std.sys.Fs.list_lossless(dir: str) -> std.os.DirListing fails { IoError }
```

Lists `dir` as [`std.sys.Fs.list`](std-sys.html#std-sys-Fs-list) does, plus the raw bytes of any entry name that is not
valid UTF-8 (`invalid`). UTF-8-only virtual layers inherit empty `invalid` via `list`.

<div class="ref-item" id="std-sys-Fs-lock" data-of="std.sys.Fs"><a class="ref-name" href="#std-sys-Fs-lock">std.sys.Fs.lock</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs.blood#L200" target="_blank" rel="noopener" title="std.sys.Fs.lock on GitHub">std/sys/fs.blood ↗</a></div>

```blood sig
fn std.sys.Fs.lock(fd: std.os.Fd, how: std.os.FlockMode) fails { IoError }
```

Takes the advisory lock `how` names on `fd`, or releases it (`Unlock`). A whole-file lock
request replaces the previous whole-file mode for the same open file description; repeating
a held mode does not stack another lock. Conversion between shared and exclusive need not be
atomic: on Linux and Windows the previous lock may be released before the new mode is
acquired, and if acquiring the new mode then fails, the previous lock is not restored. On
Windows, byte-range modes (`Range*`, including `RangeTestExclusive`) overlapping the
reserved sentinel byte `0x7FFF_FFFF_0000_0000` fail with `IoKind.Invalid` (`EINVAL`). To
test a whole-file lock without waiting, open the file again and lock that descriptor with
`.ExclusiveNonBlocking`: `IoKind.WouldBlock` means someone holds it.

<div class="ref-item" id="std-sys-Fs-make_dir_all" data-of="std.sys.Fs"><a class="ref-name" href="#std-sys-Fs-make_dir_all">std.sys.Fs.make_dir_all</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs.blood#L176" target="_blank" rel="noopener" title="std.sys.Fs.make_dir_all on GitHub">std/sys/fs.blood ↗</a></div>

```blood sig
fn std.sys.Fs.make_dir_all(path: str) fails { IoError }
```

Makes the directory `path` and every missing one above it, like `mkdir -p`. A directory
or symlink already standing at a step is fine; anything else in the way fails `Exists`.

<div class="ref-item" id="std-sys-Fs-mmap_ro_fd" data-of="std.sys.Fs"><a class="ref-name" href="#std-sys-Fs-mmap_ro_fd">std.sys.Fs.mmap_ro_fd</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs.blood#L269" target="_blank" rel="noopener" title="std.sys.Fs.mmap_ro_fd on GitHub">std/sys/fs.blood ↗</a></div>

```blood sig
fn std.sys.Fs.mmap_ro_fd(fd: std.os.Fd) -> std.ReadMap from {} fails { IoError }
```

Maps the regular file already open as `fd` read-only over that descriptor, without
re-resolving any path (no TOCTOU): `SystemFs` maps it directly with one `fstat`, while
`MemFs`/`SimFs` answer an owned point-in-time snapshot of the open descriptor's bytes.

<div class="ref-item" id="std-sys-Fs-mmap_ro_os" data-of="std.sys.Fs"><a class="ref-name" href="#std-sys-Fs-mmap_ro_os">std.sys.Fs.mmap_ro_os</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs.blood#L265" target="_blank" rel="noopener" title="std.sys.Fs.mmap_ro_os on GitHub">std/sys/fs.blood ↗</a></div>

```blood sig
fn std.sys.Fs.mmap_ro_os(path: std.path.OsPath) -> std.ReadMap from {} fails { IoError }
```

Maps regular file at lossless `OsPath` `path` read-only as a linear `std.ReadMap`.

<div class="ref-item" id="std-sys-Fs-mmap_shm_ro_fd" data-of="std.sys.Fs"><a class="ref-name" href="#std-sys-Fs-mmap_shm_ro_fd">std.sys.Fs.mmap_shm_ro_fd</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs.blood#L273" target="_blank" rel="noopener" title="std.sys.Fs.mmap_shm_ro_fd on GitHub">std/sys/fs.blood ↗</a></div>

```blood sig
fn std.sys.Fs.mmap_shm_ro_fd(fd: std.os.Fd) -> std.SharedReadMap from {} fails { IoError }
```

Maps the shared-memory regular file already open as `fd` read-only as an aliasing-safe
`std.SharedReadMap`: another process may write the pages concurrently, so reads go only
through bounds-checked atomic loads (`load_u32_le`, `load_u64_le`, `copy_out`).

<div class="ref-item" id="std-sys-Fs-native_fd" data-of="std.sys.Fs"><a class="ref-name" href="#std-sys-Fs-native_fd">std.sys.Fs.native_fd</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs.blood#L225" target="_blank" rel="noopener" title="std.sys.Fs.native_fd on GitHub">std/sys/fs.blood ↗</a></div>

```blood sig
fn std.sys.Fs.native_fd(fd: std.os.Fd) -> std.Option<NativeFileFd> from fd
```

Opaque [`std.sys.NativeFileFd`](std-sys.html#std-sys-NativeFileFd) witness carrying a non-owning borrow of `fd` when it names
a real OS descriptor handled by [`std.sys.SystemFs`](std-sys.html#std-sys-SystemFs) (`Some`), or `None` for virtual,
in-memory or simulated layers whose descriptors are not kernel file descriptors.

<div class="ref-item" id="std-sys-Fs-open" data-of="std.sys.Fs"><a class="ref-name" href="#std-sys-Fs-open">std.sys.Fs.open</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs.blood#L183" target="_blank" rel="noopener" title="std.sys.Fs.open on GitHub">std/sys/fs.blood ↗</a></div>

```blood sig
fn std.sys.Fs.open(path: str, how: OpenHow) -> std.os.Fd from {} fails { IoError }
```

Opens `path` as `how` asks (permission bits `0644` when it creates the file). The
descriptor is close-on-exec, and `close` is the only way to give it back.

<div class="ref-item" id="std-sys-Fs-open_mode_os" data-of="std.sys.Fs"><a class="ref-name" href="#std-sys-Fs-open_mode_os">std.sys.Fs.open_mode_os</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs.blood#L239" target="_blank" rel="noopener" title="std.sys.Fs.open_mode_os on GitHub">std/sys/fs.blood ↗</a></div>

```blood sig
fn std.sys.Fs.open_mode_os(path: std.path.OsPath, how: OpenHow, mode: u32) -> std.os.Fd from {} fails { IoError }
```

Opens lossless `OsPath` `path` as `how` asks with explicit POSIX permission bits `mode`
when creating a new file (ignored on virtual/in-memory layers).

<div class="ref-item" id="std-sys-Fs-read" data-of="std.sys.Fs"><a class="ref-name" href="#std-sys-Fs-read">std.sys.Fs.read</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs.blood#L127" target="_blank" rel="noopener" title="std.sys.Fs.read on GitHub">std/sys/fs.blood ↗</a></div>

```blood sig
fn std.sys.Fs.read(path: str) -> std.Vec<u8> fails { IoError }
```

<div class="ref-item" id="std-sys-Fs-read_at" data-of="std.sys.Fs"><a class="ref-name" href="#std-sys-Fs-read_at">std.sys.Fs.read_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs.blood#L206" target="_blank" rel="noopener" title="std.sys.Fs.read_at on GitHub">std/sys/fs.blood ↗</a></div>

```blood sig
fn std.sys.Fs.read_at(fd: std.os.Fd, at: u64, len: u64, mut into: std.bytes.Bytes) -> u64 fails { IoError }
```

Appends up to `len` bytes of the file open as `fd`, from file offset `at`, to `into`
(`pread`, so the descriptor's own offset is neither read nor moved): how many landed,
fewer than `len` only at end of file. A failure leaves `into` as it was.

<div class="ref-item" id="std-sys-Fs-read_into" data-of="std.sys.Fs"><a class="ref-name" href="#std-sys-Fs-read_into">std.sys.Fs.read_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs.blood#L131" target="_blank" rel="noopener" title="std.sys.Fs.read_into on GitHub">std/sys/fs.blood ↗</a></div>

```blood sig
fn std.sys.Fs.read_into(path: str, mut into: std.bytes.Bytes) fails { IoError }
```

Appends the whole file at `path` to `into`, so a caller reading many files reuses one
buffer. A failure leaves the bytes and length of `into` as they were; its capacity may
have grown.

<div class="ref-item" id="std-sys-Fs-read_into_os" data-of="std.sys.Fs"><a class="ref-name" href="#std-sys-Fs-read_into_os">std.sys.Fs.read_into_os</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs.blood#L241" target="_blank" rel="noopener" title="std.sys.Fs.read_into_os on GitHub">std/sys/fs.blood ↗</a></div>

```blood sig
fn std.sys.Fs.read_into_os(path: std.path.OsPath, mut into: std.bytes.Bytes) fails { IoError }
```

Appends the whole file at lossless `OsPath` `path` to `into`.

<div class="ref-item" id="std-sys-Fs-read_link" data-of="std.sys.Fs"><a class="ref-name" href="#std-sys-Fs-read_link">std.sys.Fs.read_link</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs.blood#L163" target="_blank" rel="noopener" title="std.sys.Fs.read_link on GitHub">std/sys/fs.blood ↗</a></div>

```blood sig
fn std.sys.Fs.read_link(path: str) -> str fails { IoError }
```

<div class="ref-item" id="std-sys-Fs-read_some" data-of="std.sys.Fs"><a class="ref-name" href="#std-sys-Fs-read_some">std.sys.Fs.read_some</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs.blood#L186" target="_blank" rel="noopener" title="std.sys.Fs.read_some on GitHub">std/sys/fs.blood ↗</a></div>

```blood sig
fn std.sys.Fs.read_some(fd: std.os.Fd, mut into: std.bytes.Bytes) -> u64 fails { IoError }
```

Reads once from `fd` onto the end of `into` (`std.bytes.Bytes.read_from_fd`): how many
bytes landed, `0` at end of file.

<div class="ref-item" id="std-sys-Fs-read_some_max" data-of="std.sys.Fs"><a class="ref-name" href="#std-sys-Fs-read_some_max">std.sys.Fs.read_some_max</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs.blood#L287" target="_blank" rel="noopener" title="std.sys.Fs.read_some_max on GitHub">std/sys/fs.blood ↗</a></div>

```blood sig
fn std.sys.Fs.read_some_max(_fd: std.os.Fd, mut _into: std.bytes.Bytes, _max_bytes: u64) -> u64 fails { IoError }
```

Reads once from `fd` onto the end of `into`, appending at most `max_bytes` bytes even when
`into` holds more spare capacity. When `max_bytes == 0`, returns `0` immediately without
reserving capacity or issuing a read (pass `max_bytes > 0` to distinguish a zero cap from
EOF). On [`std.sys.SystemFs`](std-sys.html#std-sys-SystemFs), the single read requests
`min(max_bytes, max(spare, std.sys.READ_SPARE), std.os.IO_MAX)` bytes (never reserving an
unbounded `max_bytes` upfront and never consuming more than `max_bytes` from a non-seekable
stream), reusing existing spare capacity without allocating when it already covers the
request, retrying `EINTR`, and leaving `into`'s length and existing bytes unchanged on EOF
or error (capacity may have grown). [`std.sys.SimFs`](std-sim.html#std-sys-SimFs) and [`std.sys.MemFs`](std-test.html#std-sys-MemFs) read at most
`min(max_bytes, std.sys.READ_SPARE)` bytes and advance the descriptor cursor by the exact
count returned. Layers that do not override this op fail `std.os.ENOTSUP` (even when
`max_bytes == 0`) rather than calling [`std.sys.Fs.read_some`](std-sys.html#std-sys-Fs-read_some) and truncating, which would
discard unread bytes from a non-seekable stream.

<div class="ref-item" id="std-sys-Fs-read_text" data-of="std.sys.Fs"><a class="ref-name" href="#std-sys-Fs-read_text">std.sys.Fs.read_text</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs.blood#L132" target="_blank" rel="noopener" title="std.sys.Fs.read_text on GitHub">std/sys/fs.blood ↗</a></div>

```blood sig
fn std.sys.Fs.read_text(path: str) -> str fails { IoError, std.Malformed }
```

<div class="ref-item" id="std-sys-Fs-remove" data-of="std.sys.Fs"><a class="ref-name" href="#std-sys-Fs-remove">std.sys.Fs.remove</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs.blood#L158" target="_blank" rel="noopener" title="std.sys.Fs.remove on GitHub">std/sys/fs.blood ↗</a></div>

```blood sig
fn std.sys.Fs.remove(path: str) fails { IoError }
```

<div class="ref-item" id="std-sys-Fs-remove_os" data-of="std.sys.Fs"><a class="ref-name" href="#std-sys-Fs-remove_os">std.sys.Fs.remove_os</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs.blood#L251" target="_blank" rel="noopener" title="std.sys.Fs.remove_os on GitHub">std/sys/fs.blood ↗</a></div>

```blood sig
fn std.sys.Fs.remove_os(path: std.path.OsPath) fails { IoError }
```

Removes the file, symlink, or empty directory at lossless `OsPath` `path`.

<div class="ref-item" id="std-sys-Fs-remove_tree" data-of="std.sys.Fs"><a class="ref-name" href="#std-sys-Fs-remove_tree">std.sys.Fs.remove_tree</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs.blood#L180" target="_blank" rel="noopener" title="std.sys.Fs.remove_tree on GitHub">std/sys/fs.blood ↗</a></div>

```blood sig
fn std.sys.Fs.remove_tree(path: str) fails { IoError }
```

Removes the file, link or whole directory tree at `path`, like `rm -r`, unlinking a
symlink and never following it. A `path` that is already gone is done, not a failure.
When removing an entry inside a directory fails, `IoError.path` names that entry.

<div class="ref-item" id="std-sys-Fs-rename" data-of="std.sys.Fs"><a class="ref-name" href="#std-sys-Fs-rename">std.sys.Fs.rename</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs.blood#L159" target="_blank" rel="noopener" title="std.sys.Fs.rename on GitHub">std/sys/fs.blood ↗</a></div>

```blood sig
fn std.sys.Fs.rename(from: str, to: str) fails { IoError }
```

<div class="ref-item" id="std-sys-Fs-rename_os" data-of="std.sys.Fs"><a class="ref-name" href="#std-sys-Fs-rename_os">std.sys.Fs.rename_os</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs.blood#L253" target="_blank" rel="noopener" title="std.sys.Fs.rename_os on GitHub">std/sys/fs.blood ↗</a></div>

```blood sig
fn std.sys.Fs.rename_os(from: std.path.OsPath, to: std.path.OsPath) fails { IoError }
```

Atomically renames lossless `OsPath` `from` over `to`.

<div class="ref-item" id="std-sys-Fs-resolve" data-of="std.sys.Fs"><a class="ref-name" href="#std-sys-Fs-resolve">std.sys.Fs.resolve</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs.blood#L170" target="_blank" rel="noopener" title="std.sys.Fs.resolve on GitHub">std/sys/fs.blood ↗</a></div>

```blood sig
fn std.sys.Fs.resolve(path: str) -> str fails { IoError }
```

Resolves `path` against the working directory, expanding symbolic links and folding `.`
and `..`. Missing trailing components stay folded after their resolved prefix; an empty
path or a missing component before `..` fails `NotFound`, a non-directory parent
(including before `..`) fails `NotDir`, and a symlink cycle fails `ELOOP`. If the path
or a link in its final component ends in a separator or a `.` component, resolving
an existing non-directory fails `NotDir`.

<div class="ref-item" id="std-sys-Fs-set_times" data-of="std.sys.Fs"><a class="ref-name" href="#std-sys-Fs-set_times">std.sys.Fs.set_times</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs.blood#L308" target="_blank" rel="noopener" title="std.sys.Fs.set_times on GitHub">std/sys/fs.blood ↗</a></div>

```blood sig
fn std.sys.Fs.set_times(path: str, _atime: FileTime, _mtime: FileTime) fails { IoError }
```

Sets access and modification timestamps on `path`, following a trailing symbolic link
(`utimensat(AT_FDCWD, path, times, 0)` on POSIX; `SetFileInformationByHandle(FileBasicInfo)`
on Windows). Because [`std.sys.Stat`](std-sys.html#std-sys-Stat) exposes only `modified`, [`std.sys.MemFs`](std-test.html#std-sys-MemFs) and
[`std.sys.SimFs`](std-sim.html#std-sys-SimFs) accept `atime` and store only `mtime`. Both virtual layers use a
deterministic counter updated only by `set_times*`, not wall-clock writes or truncates.
Fails `ENOSYS` on WASM and on layers that do not override this op.

<div class="ref-item" id="std-sys-Fs-set_times_fd" data-of="std.sys.Fs"><a class="ref-name" href="#std-sys-Fs-set_times_fd">std.sys.Fs.set_times_fd</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs.blood#L322" target="_blank" rel="noopener" title="std.sys.Fs.set_times_fd on GitHub">std/sys/fs.blood ↗</a></div>

```blood sig
fn std.sys.Fs.set_times_fd(_fd: std.os.Fd, _atime: FileTime, _mtime: FileTime) fails { IoError }
```

Sets access and modification timestamps on open descriptor `fd` (`futimens(2)` on POSIX;
`SetFileInformationByHandle(FileBasicInfo)` with a `ReOpenFile` fallback on Windows). Works
on read-only and directory descriptors on POSIX, Windows, [`std.sys.MemFs`](std-test.html#std-sys-MemFs), and
[`std.sys.SimFs`](std-sim.html#std-sys-SimFs). Fails `ENOSYS` on WASM and on layers that do not override this op.

<div class="ref-item" id="std-sys-Fs-set_times_nofollow" data-of="std.sys.Fs"><a class="ref-name" href="#std-sys-Fs-set_times_nofollow">std.sys.Fs.set_times_nofollow</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs.blood#L315" target="_blank" rel="noopener" title="std.sys.Fs.set_times_nofollow on GitHub">std/sys/fs.blood ↗</a></div>

```blood sig
fn std.sys.Fs.set_times_nofollow(path: str, _atime: FileTime, _mtime: FileTime) fails { IoError }
```

Sets access and modification timestamps on `path` without following a trailing symbolic link
(`utimensat(AT_FDCWD, path, times, AT_SYMLINK_NOFOLLOW)` on POSIX; `FILE_FLAG_OPEN_REPARSE_POINT`
on Windows), so dangling symbolic links succeed. Fails `ENOSYS` on WASM and on layers that
do not override this op.

<div class="ref-item" id="std-sys-Fs-size" data-of="std.sys.Fs"><a class="ref-name" href="#std-sys-Fs-size">std.sys.Fs.size</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs.blood#L202" target="_blank" rel="noopener" title="std.sys.Fs.size on GitHub">std/sys/fs.blood ↗</a></div>

```blood sig
fn std.sys.Fs.size(fd: std.os.Fd) -> u64 fails { IoError }
```

The size in bytes of the file open as `fd` (`fstat`).

<div class="ref-item" id="std-sys-Fs-stat" data-of="std.sys.Fs"><a class="ref-name" href="#std-sys-Fs-stat">std.sys.Fs.stat</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs.blood#L154" target="_blank" rel="noopener" title="std.sys.Fs.stat on GitHub">std/sys/fs.blood ↗</a></div>

```blood sig
fn std.sys.Fs.stat(path: str) -> Stat fails { IoError }
```

Metadata for `path` itself, the entry a symbolic link is rather than its target (`lstat`):
a link answers `kind = FileKind.Symlink`, so a caller tells the two apart. [`std.sys.Fs.lstat`](std-sys.html#std-sys-Fs-lstat)
spells the same guarantee for code where the `lstat` answer is the point.

<div class="ref-item" id="std-sys-Fs-stat_fd" data-of="std.sys.Fs"><a class="ref-name" href="#std-sys-Fs-stat_fd">std.sys.Fs.stat_fd</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs.blood#L157" target="_blank" rel="noopener" title="std.sys.Fs.stat_fd on GitHub">std/sys/fs.blood ↗</a></div>

```blood sig
fn std.sys.Fs.stat_fd(fd: std.os.Fd) -> Stat fails { IoError }
```

The metadata of the file open as `fd` (`fstat`), in the shape `stat` answers for a path.
A caller can compare its file_id with the path's without closing the descriptor.

<div class="ref-item" id="std-sys-Fs-stat_follow_os" data-of="std.sys.Fs"><a class="ref-name" href="#std-sys-Fs-stat_follow_os">std.sys.Fs.stat_follow_os</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs.blood#L247" target="_blank" rel="noopener" title="std.sys.Fs.stat_follow_os on GitHub">std/sys/fs.blood ↗</a></div>

```blood sig
fn std.sys.Fs.stat_follow_os(path: std.path.OsPath) -> Stat fails { IoError }
```

Metadata for lossless `OsPath` `path` following symbolic links (`stat`).

<div class="ref-item" id="std-sys-Fs-stat_os" data-of="std.sys.Fs"><a class="ref-name" href="#std-sys-Fs-stat_os">std.sys.Fs.stat_os</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs.blood#L245" target="_blank" rel="noopener" title="std.sys.Fs.stat_os on GitHub">std/sys/fs.blood ↗</a></div>

```blood sig
fn std.sys.Fs.stat_os(path: std.path.OsPath) -> Stat fails { IoError }
```

Metadata for lossless `OsPath` `path` itself without following a final symbolic link (`lstat`).

<div class="ref-item" id="std-sys-Fs-symlink" data-of="std.sys.Fs"><a class="ref-name" href="#std-sys-Fs-symlink">std.sys.Fs.symlink</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs.blood#L259" target="_blank" rel="noopener" title="std.sys.Fs.symlink on GitHub">std/sys/fs.blood ↗</a></div>

```blood sig
fn std.sys.Fs.symlink(_target: str, link: str) fails { IoError }
```

Creates a symbolic link at `link` pointing to `target` (`symlinkat(2)` on POSIX). Fails
`ENOSYS` on Windows, WASM, and virtual layers unless overridden (implemented by
[`std.sys.MemFs`](std-test.html#std-sys-MemFs) and [`std.sys.SimFs`](std-sim.html#std-sys-SimFs)).

<div class="ref-item" id="std-sys-Fs-sync" data-of="std.sys.Fs"><a class="ref-name" href="#std-sys-Fs-sync">std.sys.Fs.sync</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs.blood#L190" target="_blank" rel="noopener" title="std.sys.Fs.sync on GitHub">std/sys/fs.blood ↗</a></div>

```blood sig
fn std.sys.Fs.sync(fd: std.os.Fd, how: std.os.SyncMode) fails { IoError }
```

Flushes `fd`'s written bytes as `how` asks (`std.os.sync_as`).

<div class="ref-item" id="std-sys-Fs-sync_dir_os" data-of="std.sys.Fs"><a class="ref-name" href="#std-sys-Fs-sync_dir_os">std.sys.Fs.sync_dir_os</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs.blood#L263" target="_blank" rel="noopener" title="std.sys.Fs.sync_dir_os on GitHub">std/sys/fs.blood ↗</a></div>

```blood sig
fn std.sys.Fs.sync_dir_os(dir: std.path.OsPath) fails { IoError }
```

Flushes directory metadata at lossless `OsPath` `dir` (`""` means working directory `"."`).

<div class="ref-item" id="std-sys-Fs-temp_seed" data-of="std.sys.Fs"><a class="ref-name" href="#std-sys-Fs-temp_seed">std.sys.Fs.temp_seed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs.blood#L218" target="_blank" rel="noopener" title="std.sys.Fs.temp_seed on GitHub">std/sys/fs.blood ↗</a></div>

```blood sig
fn std.sys.Fs.temp_seed(leaf: str) -> (i32, u64)
```

Returns `(pid, nonce)` to seed exclusive sibling temp filenames beside `leaf` in
[`std.sys.Fs.write_atomic`](std-sys.html#std-sys-Fs-write_atomic): real `(getpid, temp_nonce)` on host filesystems and
deterministic `(0, 0)` on virtual or simulated filesystems.

<div class="ref-item" id="std-sys-Fs-truncate" data-of="std.sys.Fs"><a class="ref-name" href="#std-sys-Fs-truncate">std.sys.Fs.truncate</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs.blood#L214" target="_blank" rel="noopener" title="std.sys.Fs.truncate on GitHub">std/sys/fs.blood ↗</a></div>

```blood sig
fn std.sys.Fs.truncate(fd: std.os.Fd, len: u64) fails { IoError }
```

Cuts or extends the file open as `fd` to exactly `len` bytes (`ftruncate`); an
extension reads back as zeros.

<div class="ref-item" id="std-sys-Fs-write" data-of="std.sys.Fs"><a class="ref-name" href="#std-sys-Fs-write">std.sys.Fs.write</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs.blood#L144" target="_blank" rel="noopener" title="std.sys.Fs.write on GitHub">std/sys/fs.blood ↗</a></div>

```blood sig
fn std.sys.Fs.write(path: str, bytes: std.Vec<u8>) fails { IoError }
```

Replaces `path` with `bytes`. Under [`std.sys.SystemFs`](std-sys.html#std-sys-SystemFs), delegates to
[`std.os.save_atomic`](std-sys.html#std-os-save_atomic): writes a sibling temporary file, flushes file data to stable
storage (`fsync` or its platform equivalent), atomically renames it over `path`, and syncs
the parent directory. On POSIX, replacing an existing regular file preserves its `0777`
mode bits; creating a new file uses mode `0600` masked by `umask`.

[`std.sys.Fs.write_atomic`](std-sys.html#std-sys-Fs-write_atomic) also uses a sibling temporary file and atomic rename, but omits
`fsync`, so use it for fast atomic replacement when power-loss durability is not required.
[`std.sys.Fs.open`](std-sys.html#std-sys-Fs-open) (or [`std.sys.Fs.open_mode_os`](std-sys.html#std-sys-Fs-open_mode_os)) with [`std.sys.Fs.write_all`](std-sys.html#std-sys-Fs-write_all) streams
directly without temporary files or `fsync`. Use [`std.sys.Fs.write_durable`](std-sys.html#std-sys-Fs-write_durable) for explicit
[`std.os.SyncMode`](std-sys.html#std-os-SyncMode) control.

<div class="ref-item" id="std-sys-Fs-write_all" data-of="std.sys.Fs"><a class="ref-name" href="#std-sys-Fs-write_all">std.sys.Fs.write_all</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs.blood#L188" target="_blank" rel="noopener" title="std.sys.Fs.write_all on GitHub">std/sys/fs.blood ↗</a></div>

```blood sig
fn std.sys.Fs.write_all(fd: std.os.Fd, bytes: [u8]) fails { IoError }
```

Writes all of `bytes` to `fd`.

<div class="ref-item" id="std-sys-Fs-write_at" data-of="std.sys.Fs"><a class="ref-name" href="#std-sys-Fs-write_at">std.sys.Fs.write_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs.blood#L211" target="_blank" rel="noopener" title="std.sys.Fs.write_at on GitHub">std/sys/fs.blood ↗</a></div>

```blood sig
fn std.sys.Fs.write_at(fd: std.os.Fd, at: u64, bytes: [u8]) -> u64 fails { IoError }
```

Writes all of `bytes` to the file open as `fd` starting at file offset `at` (`pwrite`, so
the descriptor's own offset is neither read nor moved), returning `bytes.len` once all bytes
have landed. Rejects `at > MAX_FILE_LEN`, `at + bytes.len > MAX_FILE_LEN`, `OpenHow.Append`
(`Invalid` / `EINVAL`), and read-only descriptors (`io_of(EBADF)`).

<div class="ref-item" id="std-sys-Fs-write_os" data-of="std.sys.Fs"><a class="ref-name" href="#std-sys-Fs-write_os">std.sys.Fs.write_os</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs.blood#L243" target="_blank" rel="noopener" title="std.sys.Fs.write_os on GitHub">std/sys/fs.blood ↗</a></div>

```blood sig
fn std.sys.Fs.write_os(path: std.path.OsPath, bytes: std.Vec<u8>) fails { IoError }
```

Durably writes `bytes` to lossless `OsPath` `path` (`save_atomic`).

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-sys-Fs-close_quiet" data-of="std.sys.Fs"><a class="ref-name" href="#std-sys-Fs-close_quiet">std.sys.Fs.close_quiet</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs.blood#L1926" target="_blank" rel="noopener" title="std.sys.Fs.close_quiet on GitHub">std/sys/fs.blood ↗</a></div>

```blood sig
pub fn std.sys.Fs.close_quiet(move fd: std.os.Fd) needs { std.sys.Fs }
```

Consume a descriptor in cleanup without masking the original error if close fails.

<div class="ref-item" id="std-sys-Fs-copy_file" data-of="std.sys.Fs"><a class="ref-name" href="#std-sys-Fs-copy_file">std.sys.Fs.copy_file</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs.blood#L1878" target="_blank" rel="noopener" title="std.sys.Fs.copy_file on GitHub">std/sys/fs.blood ↗</a></div>

```blood sig
pub fn std.sys.Fs.copy_file(from: str, to: str) -> u64 needs { std.sys.Fs } fails { std.sys.IoError }
```

Copies the file at `from` to `to` through [`std.sys.Fs`](std-sys.html#std-sys-Fs) with default [`std.sys.CopyOptions`](std-sys.html#std-sys-CopyOptions)
(`Replace` + `Preserve`), returning the byte count copied.

<div class="ref-item" id="std-sys-Fs-create_dir" data-of="std.sys.Fs"><a class="ref-name" href="#std-sys-Fs-create_dir">std.sys.Fs.create_dir</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs.blood#L1109" target="_blank" rel="noopener" title="std.sys.Fs.create_dir on GitHub">std/sys/fs.blood ↗</a></div>

```blood sig
pub fn std.sys.Fs.create_dir(path: str) needs { std.sys.Fs } fails { std.sys.IoError }
```

Creates one directory through [`std.sys.Fs.create_dir_mode`](std-sys.html#std-sys-Fs-create_dir_mode) with mode `0777` before umask.

<div class="ref-item" id="std-sys-Fs-create_dir_os" data-of="std.sys.Fs"><a class="ref-name" href="#std-sys-Fs-create_dir_os">std.sys.Fs.create_dir_os</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs.blood#L1114" target="_blank" rel="noopener" title="std.sys.Fs.create_dir_os on GitHub">std/sys/fs.blood ↗</a></div>

```blood sig
pub fn std.sys.Fs.create_dir_os(path: std.path.OsPath) needs { std.sys.Fs } fails { std.sys.IoError }
```

Creates directory at lossless `OsPath` `path` with default mode `0777` masked by umask.

<div class="ref-item" id="std-sys-Fs-lock_path" data-of="std.sys.Fs"><a class="ref-name" href="#std-sys-Fs-lock_path">std.sys.Fs.lock_path</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/lock.blood#L127" target="_blank" rel="noopener" title="std.sys.Fs.lock_path on GitHub">std/sys/fs/lock.blood ↗</a></div>

```blood sig
pub fn Fs.lock_path(path: str, kind: Fs.Lock.Kind = .Exclusive) -> Fs.Lock needs { std.sys.Fs } fails { std.sys.IoError }
```

Acquires a blocking lock of `kind` on the sibling sentinel for `path`.

Virtual layers whose [`std.sys.Fs.lock`](std-sys.html#std-sys-Fs-lock) does not wait (such as [`std.sys.SimFs`](std-sim.html#std-sys-SimFs) and
[`std.sys.MemFs`](std-test.html#std-sys-MemFs)) propagate `IoKind.WouldBlock` on contention.

<div class="ref-item" id="std-sys-Fs-lock_path_within" data-of="std.sys.Fs"><a class="ref-name" href="#std-sys-Fs-lock_path_within">std.sys.Fs.lock_path_within</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/lock.blood#L169" target="_blank" rel="noopener" title="std.sys.Fs.lock_path_within on GitHub">std/sys/fs/lock.blood ↗</a></div>

```blood sig
pub fn Fs.lock_path_within(path: str, timeout: std.time.Duration, kind: Fs.Lock.Kind = .Exclusive) -> Fs.Lock needs { std.sys.Fs, std.sys.Clock } fails { std.sys.IoError }
```

Attempts to lock the sibling sentinel for `path`, waiting up to `timeout` on contention.

Always performs at least one immediate non-blocking attempt after opening the sentinel, even if
opening or `std.u64.MAX` saturation already reached the deadline. A zero or negative `timeout`
never reads or sleeps on [`std.sys.Clock`](std-sys.html#std-sys-Clock) and fails with `IoKind.TimedOut` on contention. A
positive `timeout` computes its deadline from [`std.sys.Clock.now`](std-sys.html#std-sys-Clock-now) with
[`std.u64.saturating_add`](std-num.html#std-u64-saturating_add) before opening the sentinel, keeps the single validated descriptor
open across retries, and checks `Clock.now() >= deadline` after each contended attempt. While
time remains, it sleeps with exponential backoff from 1 ms up to 64 ms clamped to
`deadline - now` and probes once more on wake (expecting [`std.sys.Clock.now`](std-sys.html#std-sys-Clock-now) to advance across
[`std.sys.Clock.sleep`](std-sys.html#std-sys-Clock-sleep)). Because the probe runs after waking so the final clamped sleep is not
wasted, that probe can still succeed when the sleep wakes at or past the deadline, provided the
lock is available when probed. On timeout or error, closes the descriptor without unlocking and
fails, reporting `IoKind.TimedOut` with the computed sentinel path on timeout.

<div class="ref-item" id="std-sys-Fs-lstat" data-of="std.sys.Fs"><a class="ref-name" href="#std-sys-Fs-lstat">std.sys.Fs.lstat</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs.blood#L1083" target="_blank" rel="noopener" title="std.sys.Fs.lstat on GitHub">std/sys/fs.blood ↗</a></div>

```blood sig
pub fn std.sys.Fs.lstat(path: str) -> std.sys.Stat needs { std.sys.Fs } fails { std.sys.IoError }
```

The metadata of the entry at `path` itself, never of what a symbolic link points to: a link
answers `kind = FileKind.Symlink`, which is how `needs { std.sys.Fs }` code tells a link from
its target. Every layer's [`std.sys.Fs.stat`](std-sys.html#std-sys-Fs-stat) already answers the `lstat` shape, so this is
the same call under the name that promises it, reachable without `std.os.Libc` or any FFI.

<div class="ref-item" id="std-sys-Fs-open_os" data-of="std.sys.Fs"><a class="ref-name" href="#std-sys-Fs-open_os">std.sys.Fs.open_os</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs.blood#L1089" target="_blank" rel="noopener" title="std.sys.Fs.open_os on GitHub">std/sys/fs.blood ↗</a></div>

```blood sig
pub fn std.sys.Fs.open_os(path: std.path.OsPath, how: std.sys.OpenHow) -> std.os.Fd needs { std.sys.Fs } fails { std.sys.IoError }
```

Opens lossless `OsPath` `path` as `how` asks (permission bits `0644` when creating a file),
routing strictly through the active [`std.sys.Fs`](std-sys.html#std-sys-Fs) layer with zero direct `Libc` bypass.

<div class="ref-item" id="std-sys-Fs-read_exact_at" data-of="std.sys.Fs"><a class="ref-name" href="#std-sys-Fs-read_exact_at">std.sys.Fs.read_exact_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs.blood#L1463" target="_blank" rel="noopener" title="std.sys.Fs.read_exact_at on GitHub">std/sys/fs.blood ↗</a></div>

```blood sig
pub fn std.sys.Fs.read_exact_at(fd: std.os.Fd, at: u64, len: u64) -> Vec<u8> needs { std.sys.Fs } fails { std.sys.IoError }
```

Reads exactly `len` bytes at file offset `at` (`pread`), answering a failure instead of a
short buffer: fewer bytes than asked means the file ended, reported as
`IoKind.UnexpectedEof`, while a real `EIO` keeps its own kind. An out-of-range or
overflowing `(at, len)` fails `IoKind.Invalid` like [`std.sys.Fs.read_at`](std-sys.html#std-sys-Fs-read_at) and
[`std.sys.Fs.write_at`](std-sys.html#std-sys-Fs-write_at), so an untrusted offset is an error, not a `requires` trap; the
descriptor's own offset is not read or moved.

<div class="ref-item" id="std-sys-Fs-read_os" data-of="std.sys.Fs"><a class="ref-name" href="#std-sys-Fs-read_os">std.sys.Fs.read_os</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs.blood#L1094" target="_blank" rel="noopener" title="std.sys.Fs.read_os on GitHub">std/sys/fs.blood ↗</a></div>

```blood sig
pub fn std.sys.Fs.read_os(path: std.path.OsPath) -> std.Vec<u8> needs { std.sys.Fs } fails { std.sys.IoError }
```

Reads the whole file at lossless `OsPath` `path` through [`std.sys.Fs.read_into_os`](std-sys.html#std-sys-Fs-read_into_os).

<div class="ref-item" id="std-sys-Fs-read_regular_bounded" data-of="std.sys.Fs"><a class="ref-name" href="#std-sys-Fs-read_regular_bounded">std.sys.Fs.read_regular_bounded</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs.blood#L2032" target="_blank" rel="noopener" title="std.sys.Fs.read_regular_bounded on GitHub">std/sys/fs.blood ↗</a></div>

```blood sig
pub fn std.sys.Fs.read_regular_bounded(path: str, max_bytes: u64) -> std.bytes.Bytes needs { std.sys.Fs } fails { std.sys.IoError }
```

Reads the regular file at `path` (following symbolic links) into one `Bytes` when its byte
length is at most `max_bytes`, routing strictly through [`std.sys.Fs`](std-sys.html#std-sys-Fs). Opens `path` with
`std.sys.OpenHow.ReadNonBlock` once (so a writerless FIFO never hangs on `open`), checks
`Fs.stat_fd` on the open descriptor (failing `IsDir` for a directory and `Invalid` for a FIFO,
socket, device or other non-regular entry), refuses `st.len > max_bytes` with `Invalid` before
allocating a read buffer, and reads bounded ranges + a 1-byte EOF probe through `Fs.read_at` so
small files never pay `READ_SPARE` over-allocation while concurrent growth past `max_bytes` is
still caught. Use [`std.sys.Fs.read_regular_bounded_nofollow`](std-sys.html#std-sys-Fs-read_regular_bounded_nofollow) to refuse a symbolic link at the
final path component.

<div class="ref-item" id="std-sys-Fs-read_regular_bounded_fd" data-of="std.sys.Fs"><a class="ref-name" href="#std-sys-Fs-read_regular_bounded_fd">std.sys.Fs.read_regular_bounded_fd</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs.blood#L1951" target="_blank" rel="noopener" title="std.sys.Fs.read_regular_bounded_fd on GitHub">std/sys/fs.blood ↗</a></div>

```blood sig
pub fn std.sys.Fs.read_regular_bounded_fd(fd: std.os.Fd, max_bytes: u64) -> std.bytes.Bytes needs { std.sys.Fs } fails { std.sys.IoError }
```

Reads the regular file already open as `fd`, from offset zero, with the same file-kind,
allocation and growth bounds as [`std.sys.Fs.read_regular_bounded`](std-sys.html#std-sys-Fs-read_regular_bounded). The descriptor's own
offset is unchanged; callers can use the same descriptor for identity and contents.

<div class="ref-item" id="std-sys-Fs-read_regular_bounded_nofollow" data-of="std.sys.Fs"><a class="ref-name" href="#std-sys-Fs-read_regular_bounded_nofollow">std.sys.Fs.read_regular_bounded_nofollow</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs.blood#L2044" target="_blank" rel="noopener" title="std.sys.Fs.read_regular_bounded_nofollow on GitHub">std/sys/fs.blood ↗</a></div>

```blood sig
pub fn std.sys.Fs.read_regular_bounded_nofollow(path: str, max_bytes: u64) -> std.bytes.Bytes needs { std.sys.Fs } fails { std.sys.IoError }
```

Like [`std.sys.Fs.read_regular_bounded`](std-sys.html#std-sys-Fs-read_regular_bounded), but opens `path` with
`std.sys.OpenHow.ReadNonBlockNoFollow` so a symbolic link at the final path component is
refused instead of followed (matching `O_NOFOLLOW`; symlinked parent directories are still
traversed by the OS). Propagates the open error (for example `IoKind.Other { code: ELOOP }` on
POSIX and Windows file symlinks, or `IoKind.Invalid` on `SimFs` and `MemFs`) without following
the link, and rejects any non-regular descriptor returned by `Fs.stat_fd` (`IsDir` for a
directory, `Invalid` otherwise, including `FileKind.Symlink`).

<div class="ref-item" id="std-sys-Fs-read_text_os" data-of="std.sys.Fs"><a class="ref-name" href="#std-sys-Fs-read_text_os">std.sys.Fs.read_text_os</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs.blood#L1102" target="_blank" rel="noopener" title="std.sys.Fs.read_text_os on GitHub">std/sys/fs.blood ↗</a></div>

```blood sig
pub fn std.sys.Fs.read_text_os(path: std.path.OsPath) -> str needs { std.sys.Fs } fails { std.sys.IoError, std.Malformed }
```

Reads and UTF-8 validates the whole file at lossless `OsPath` `path` through
[`std.sys.Fs.read_into_os`](std-sys.html#std-sys-Fs-read_into_os), transferring the read buffer without copying.

<div class="ref-item" id="std-sys-Fs-try_lock_path" data-of="std.sys.Fs"><a class="ref-name" href="#std-sys-Fs-try_lock_path">std.sys.Fs.try_lock_path</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/lock.blood#L142" target="_blank" rel="noopener" title="std.sys.Fs.try_lock_path on GitHub">std/sys/fs/lock.blood ↗</a></div>

```blood sig
pub fn Fs.try_lock_path(path: str, kind: Fs.Lock.Kind = .Exclusive) -> Option<Fs.Lock> needs { std.sys.Fs } fails { std.sys.IoError }
```

Attempts to lock the sibling sentinel for `path` without waiting on lock contention.

Returns `.None` when [`std.sys.Fs.lock`](std-sys.html#std-sys-Fs-lock) reports `IoKind.WouldBlock` and fails on other I/O
errors, closing the sentinel descriptor before returning in both cases.

<div class="ref-item" id="std-sys-Fs-with_lock" data-of="std.sys.Fs"><a class="ref-name" href="#std-sys-Fs-with_lock">std.sys.Fs.with_lock</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs.blood#L1490" target="_blank" rel="noopener" title="std.sys.Fs.with_lock on GitHub">std/sys/fs.blood ↗</a></div>

```blood sig
pub fn std.sys.Fs.with_lock<R>(path: str, mode: std.os.FlockMode, f: || -> R from { f } fails E) -> R needs { std.sys.Fs } fails { std.sys.IoError, E }
```

Holds advisory lock `mode` on `path` (opened `ReadWriteCreateNoFollow`, so a lock file may be
new without following a trailing symlink, and verified via [`std.sys.Fs.stat_fd`](std-sys.html#std-sys-Fs-stat_fd) to be a
regular file before locking) for exactly the call to `f`: the lock is taken before `f` runs
and released by `defer` on every exit, including a failing `f`, before the descriptor is
closed. Answers what `f` answers. The lock file stays where it is.

<div class="ref-item" id="std-sys-Fs-write_atomic" data-of="std.sys.Fs"><a class="ref-name" href="#std-sys-Fs-write_atomic">std.sys.Fs.write_atomic</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs.blood#L1429" target="_blank" rel="noopener" title="std.sys.Fs.write_atomic on GitHub">std/sys/fs.blood ↗</a></div>

```blood sig
pub fn std.sys.Fs.write_atomic(path: str, bytes: [u8]) needs { std.sys.Fs } fails { std.sys.IoError }
```

Atomically replaces `path` with `bytes` through [`std.sys.Fs`](std-sys.html#std-sys-Fs): creates a sibling temp file
(`OpenHow.CreateNew` / `O_EXCL`, mode `0644` masked by `umask`) seeded via
[`std.sys.Fs.temp_seed`](std-sys.html#std-sys-Fs-temp_seed), writes all of `bytes`, closes it, and renames it over `path`
(replacing a symlink without following it). `CreateNew` keeps the temp exclusive, never opening
a planted symlink.
Any failure before `rename` succeeds unlinks the temp file and leaves any existing file at
`path` intact.

Delegates to [`std.sys.AtomicFile`](std-sys.html#std-sys-AtomicFile), so path-based calls invoke [`std.sys.Fs.open_mode_os`](std-sys.html#std-sys-Fs-open_mode_os),
[`std.sys.Fs.rename_os`](std-sys.html#std-sys-Fs-rename_os), [`std.sys.Fs.remove_os`](std-sys.html#std-sys-Fs-remove_os) (on cleanup), and [`std.sys.Fs.stat_os`](std-sys.html#std-sys-Fs-stat_os)
(when `path` ends with a separator) rather than `open`, `rename`, `remove`, or `stat`,
alongside [`std.sys.Fs.temp_seed`](std-sys.html#std-sys-Fs-temp_seed), [`std.sys.Fs.write_all`](std-sys.html#std-sys-Fs-write_all), and [`std.sys.Fs.close`](std-sys.html#std-sys-Fs-close). A
layer that should see the rename overrides `rename_os` (and likewise for the other `*_os`
operations).

Provides rename atomicity without calling `fsync`; use [`std.sys.Fs.write`](std-sys.html#std-sys-Fs-write) or
[`std.os.save_atomic`](std-sys.html#std-os-save_atomic) (`std.os.Durability.Synced`) when power-loss durability or mode `0600`
with existing permission preservation is required, or [`std.sys.Fs.write_durable`](std-sys.html#std-sys-Fs-write_durable) for explicit
[`std.os.SyncMode`](std-sys.html#std-os-SyncMode) control.

<div class="ref-item" id="std-sys-Fs-write_atomic_os" data-of="std.sys.Fs"><a class="ref-name" href="#std-sys-Fs-write_atomic_os">std.sys.Fs.write_atomic_os</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs.blood#L1406" target="_blank" rel="noopener" title="std.sys.Fs.write_atomic_os on GitHub">std/sys/fs.blood ↗</a></div>

```blood sig
pub fn std.sys.Fs.write_atomic_os(path: std.path.OsPath, bytes: [u8]) needs { std.sys.Fs } fails { std.sys.IoError }
```

Atomically replaces lossless `OsPath` `path` with `bytes` purely through [`std.sys.Fs`](std-sys.html#std-sys-Fs):
creates an exclusive sibling temp file (`OpenHow.CreateNew`, mode `0644`) seeded via
[`std.sys.Fs.temp_seed`](std-sys.html#std-sys-Fs-temp_seed), writes `bytes`, closes it, and renames it over `path`.
Provides rename atomicity without calling `fsync`.

<div class="ref-item" id="std-sys-Fs-write_durable" data-of="std.sys.Fs"><a class="ref-name" href="#std-sys-Fs-write_durable">std.sys.Fs.write_durable</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs.blood#L1445" target="_blank" rel="noopener" title="std.sys.Fs.write_durable on GitHub">std/sys/fs.blood ↗</a></div>

```blood sig
pub fn std.sys.Fs.write_durable(path: str, bytes: [u8], mode: std.os.SyncMode) needs { std.sys.Fs } fails { std.sys.IoError }
```

Durably replaces `path` with `bytes`: an exclusive sibling temp seeded by
[`std.sys.Fs.temp_seed`](std-sys.html#std-sys-Fs-temp_seed), `write_all`, a file flush as `mode` asks ([`std.sys.Fs.sync`](std-sys.html#std-sys-Fs-sync)),
**close before rename** so Windows renames a closed handle, the atomic rename, and finally a
parent-directory flush ([`std.sys.Fs.sync_dir_os`](std-sys.html#std-sys-Fs-sync_dir_os)). Any failure before the rename removes the
temp; a failed directory flush leaves the new file in place, never unlinks a published name.
With [`std.sys.SystemFs`](std-sys.html#std-sys-SystemFs) on POSIX, the new file gets mode `0644`, less the umask, and
[`std.os.save_atomic`](std-sys.html#std-os-save_atomic) keeps an existing regular file's `0777` bits instead.

Like [`std.sys.Fs.write_atomic`](std-sys.html#std-sys-Fs-write_atomic), it delegates to [`std.sys.AtomicFile`](std-sys.html#std-sys-AtomicFile), so a wrapping `Fs`
layer intercepts its path-based calls through [`std.sys.Fs.open_mode_os`](std-sys.html#std-sys-Fs-open_mode_os),
[`std.sys.Fs.rename_os`](std-sys.html#std-sys-Fs-rename_os), [`std.sys.Fs.remove_os`](std-sys.html#std-sys-Fs-remove_os), [`std.sys.Fs.stat_os`](std-sys.html#std-sys-Fs-stat_os) (on a trailing
separator), and [`std.sys.Fs.sync_dir_os`](std-sys.html#std-sys-Fs-sync_dir_os) rather than `open`, `rename`, `remove`, or `stat`.

<div class="ref-item" id="std-sys-Fs-write_durable_os" data-of="std.sys.Fs"><a class="ref-name" href="#std-sys-Fs-write_durable_os">std.sys.Fs.write_durable_os</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs.blood#L1452" target="_blank" rel="noopener" title="std.sys.Fs.write_durable_os on GitHub">std/sys/fs.blood ↗</a></div>

```blood sig
pub fn std.sys.Fs.write_durable_os(path: std.path.OsPath, bytes: [u8], mode: std.os.SyncMode) needs { std.sys.Fs } fails { std.sys.IoError }
```

Lossless `OsPath` form of [`std.sys.Fs.write_durable`](std-sys.html#std-sys-Fs-write_durable), preserving non-UTF-8 names while
reporting `path.display_safe()` in failures.

</div>

<div class="ref-item" id="std-sys-FsSys"><a class="ref-name" href="#std-sys-FsSys">std.sys.FsSys</a><a class="ref-of" href="#of-std-sys-FsSys">14 operations</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/os.blood#L11" target="_blank" rel="noopener" title="std.sys.FsSys on GitHub">std/sys/fs/os.blood ↗</a></div>

```blood sig
pub shareable extern service std.sys.FsSys
```

The filesystem calls past `std.os.Libc`: the ones `std.sys.SystemFs` makes, and `link`, which
a caller reaches directly to give a file's bytes a second name. Apart from `Libc` so its fakes
needn't grow with them. `getdents64` (Linux) and `getdirentries` (Darwin) pack many directory
entries into one call, each answering how many bytes of `buf` it filled.

<div class="ref-members" id="of-std-sys-FsSys">

<p class="ref-sub">Operations</p>

<div class="ref-item" id="std-sys-FsSys-copy_file_range" data-of="std.sys.FsSys"><a class="ref-name" href="#std-sys-FsSys-copy_file_range">std.sys.FsSys.copy_file_range</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/os.blood#L29" target="_blank" rel="noopener" title="std.sys.FsSys.copy_file_range on GitHub">std/sys/fs/os.blood ↗</a></div>

```blood sig
fn std.sys.FsSys.copy_file_range(fd_in: i32, mut off_in: i64, fd_out: i32, mut off_out: i64, len: u64, flags: u32) -> i64 fails { std.os.Errno } = "copy_file_range"
```

Copies up to `len` bytes from `fd_in` to `fd_out` in the kernel, advancing `off_in` and
`off_out` rather than either descriptor's own offset: how many bytes it moved, `0` at end
of file.

<div class="ref-item" id="std-sys-FsSys-fchmod" data-of="std.sys.FsSys"><a class="ref-name" href="#std-sys-FsSys-fchmod">std.sys.FsSys.fchmod</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/os.blood#L21" target="_blank" rel="noopener" title="std.sys.FsSys.fchmod on GitHub">std/sys/fs/os.blood ↗</a></div>

```blood sig
fn std.sys.FsSys.fchmod(fd: i32, mode: u32) -> i32 fails { std.os.Errno } = "fchmod"
```

<div class="ref-item" id="std-sys-FsSys-fclonefileat" data-of="std.sys.FsSys"><a class="ref-name" href="#std-sys-FsSys-fclonefileat">std.sys.FsSys.fclonefileat</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/os.blood#L25" target="_blank" rel="noopener" title="std.sys.FsSys.fclonefileat on GitHub">std/sys/fs/os.blood ↗</a></div>

```blood sig
fn std.sys.FsSys.fclonefileat(src_fd: i32, dst_dirfd: i32, dst: str, flags: u32) -> i32 fails { std.os.Errno } = "fclonefileat"
```

Clones the file open as `src_fd` to the new path `dst`, under `dst_dirfd` (`AT_FDCWD` for
a path): the clone shares the source's bytes copy-on-write and copies its mode. `dst` must
not exist (`EEXIST`), and `src_fd` is left open. `0` on success.

<div class="ref-item" id="std-sys-FsSys-ftruncate" data-of="std.sys.FsSys"><a class="ref-name" href="#std-sys-FsSys-ftruncate">std.sys.FsSys.ftruncate</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/os.blood#L20" target="_blank" rel="noopener" title="std.sys.FsSys.ftruncate on GitHub">std/sys/fs/os.blood ↗</a></div>

```blood sig
fn std.sys.FsSys.ftruncate(fd: i32, len: i64) -> i32 fails { std.os.Errno } = "ftruncate"
```

<div class="ref-item" id="std-sys-FsSys-getcwd" data-of="std.sys.FsSys"><a class="ref-name" href="#std-sys-FsSys-getcwd">std.sys.FsSys.getcwd</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/os.blood#L18" target="_blank" rel="noopener" title="std.sys.FsSys.getcwd on GitHub">std/sys/fs/os.blood ↗</a></div>

```blood sig
fn std.sys.FsSys.getcwd(mut buf: [u8]) -> u64 = "getcwd"
```

<div class="ref-item" id="std-sys-FsSys-getdirentries" data-of="std.sys.FsSys"><a class="ref-name" href="#std-sys-FsSys-getdirentries">std.sys.FsSys.getdirentries</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/os.blood#L17" target="_blank" rel="noopener" title="std.sys.FsSys.getdirentries on GitHub">std/sys/fs/os.blood ↗</a></div>

```blood sig
fn std.sys.FsSys.getdirentries(fd: i32, mut buf: [u8], mut base: DirSeek) -> i64 fails { std.os.Errno } = "__getdirentries64"
```

<div class="ref-item" id="std-sys-FsSys-getpid" data-of="std.sys.FsSys"><a class="ref-name" href="#std-sys-FsSys-getpid">std.sys.FsSys.getpid</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/os.blood#L15" target="_blank" rel="noopener" title="std.sys.FsSys.getpid on GitHub">std/sys/fs/os.blood ↗</a></div>

```blood sig
fn std.sys.FsSys.getpid() -> i32 = "getpid"
```

<div class="ref-item" id="std-sys-FsSys-link" data-of="std.sys.FsSys"><a class="ref-name" href="#std-sys-FsSys-link">std.sys.FsSys.link</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/os.blood#L19" target="_blank" rel="noopener" title="std.sys.FsSys.link on GitHub">std/sys/fs/os.blood ↗</a></div>

```blood sig
fn std.sys.FsSys.link(from: str, to: str) -> i32 fails { std.os.Errno } = "link"
```

<div class="ref-item" id="std-sys-FsSys-lstat" data-of="std.sys.FsSys"><a class="ref-name" href="#std-sys-FsSys-lstat">std.sys.FsSys.lstat</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/os.blood#L16" target="_blank" rel="noopener" title="std.sys.FsSys.lstat on GitHub">std/sys/fs/os.blood ↗</a></div>

```blood sig
fn std.sys.FsSys.lstat(path: str, mut st: CStat) -> i32 fails { std.os.Errno } = "lstat"
```

<div class="ref-item" id="std-sys-FsSys-mkdir" data-of="std.sys.FsSys"><a class="ref-name" href="#std-sys-FsSys-mkdir">std.sys.FsSys.mkdir</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/os.blood#L12" target="_blank" rel="noopener" title="std.sys.FsSys.mkdir on GitHub">std/sys/fs/os.blood ↗</a></div>

```blood sig
fn std.sys.FsSys.mkdir(path: str, mode: u32) -> i32 fails { std.os.Errno } = "mkdir"
```

<div class="ref-item" id="std-sys-FsSys-posix_fallocate" data-of="std.sys.FsSys"><a class="ref-name" href="#std-sys-FsSys-posix_fallocate">std.sys.FsSys.posix_fallocate</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/os.blood#L32" target="_blank" rel="noopener" title="std.sys.FsSys.posix_fallocate on GitHub">std/sys/fs/os.blood ↗</a></div>

```blood sig
fn std.sys.FsSys.posix_fallocate(fd: i32, offset: i64, len: i64) -> i32 = "posix_fallocate"
```

Reserves disk space for `[offset, offset + len)` on Linux, returning `0` on success or
a positive POSIX error code directly (never `-1` + `errno`).

<div class="ref-item" id="std-sys-FsSys-readlink" data-of="std.sys.FsSys"><a class="ref-name" href="#std-sys-FsSys-readlink">std.sys.FsSys.readlink</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/os.blood#L14" target="_blank" rel="noopener" title="std.sys.FsSys.readlink on GitHub">std/sys/fs/os.blood ↗</a></div>

```blood sig
fn std.sys.FsSys.readlink(path: str, mut buf: [u8]) -> i64 fails { std.os.Errno } = "readlink"
```

<div class="ref-item" id="std-sys-FsSys-renamex_np" data-of="std.sys.FsSys"><a class="ref-name" href="#std-sys-FsSys-renamex_np">std.sys.FsSys.renamex_np</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/os.blood#L34" target="_blank" rel="noopener" title="std.sys.FsSys.renamex_np on GitHub">std/sys/fs/os.blood ↗</a></div>

```blood sig
fn std.sys.FsSys.renamex_np(from: str, to: str, flags: u32) -> i32 fails { std.os.Errno } = "renamex_np"
```

Atomically renames/exchanges `from` and `to` on macOS (`<sys/stdio.h>`).

<div class="ref-item" id="std-sys-FsSys-rmdir" data-of="std.sys.FsSys"><a class="ref-name" href="#std-sys-FsSys-rmdir">std.sys.FsSys.rmdir</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/os.blood#L13" target="_blank" rel="noopener" title="std.sys.FsSys.rmdir on GitHub">std/sys/fs/os.blood ↗</a></div>

```blood sig
fn std.sys.FsSys.rmdir(path: str) -> i32 fails { std.os.Errno } = "rmdir"
```

</div>

<div class="ref-item" id="std-sys-HostTelemetry"><a class="ref-name" href="#std-sys-HostTelemetry">std.sys.HostTelemetry</a><a class="ref-of" href="#of-std-sys-HostTelemetry">1 operation</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/telemetry.blood#L72" target="_blank" rel="noopener" title="std.sys.HostTelemetry on GitHub">std/sys/telemetry.blood ↗</a></div>

```blood sig
pub service std.sys.HostTelemetry default std.sys.HostTelemetry.Live
```

Samples the host. [`std.sys.HostTelemetry.Live`](std-sys.html#std-sys-HostTelemetry-Live) reads the machine; tests provide scripted layers.

<div class="ref-members" id="of-std-sys-HostTelemetry">

<p class="ref-sub">Operations</p>

<div class="ref-item" id="std-sys-HostTelemetry-sample" data-of="std.sys.HostTelemetry"><a class="ref-name" href="#std-sys-HostTelemetry-sample">std.sys.HostTelemetry.sample</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/telemetry.blood#L73" target="_blank" rel="noopener" title="std.sys.HostTelemetry.sample on GitHub">std/sys/telemetry.blood ↗</a></div>

```blood sig
fn std.sys.HostTelemetry.sample() -> TelemetrySnapshot
```

</div>

<div class="ref-item" id="std-sys-Net"><a class="ref-name" href="#std-sys-Net">std.sys.Net</a><a class="ref-of" href="#of-std-sys-Net">26 operations, 3 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/net.blood#L53" target="_blank" rel="noopener" title="std.sys.Net on GitHub">std/sys/net.blood ↗</a></div>

```blood sig
pub shareable service std.sys.Net default std.sys.Net.Live
```

IPv4 and IPv6 networking. Socket creation, TCP listen/connect, binding, datagram I/O,
`connect_fd`, `local_addrs`, and `join_multicast_v4` take typed `IpFamily`, `SocketAddr`, and
`Ipv4Addr` values. A TCP socket `accept` or `connect` returns has `TCP_NODELAY` set; `send`
and `send_from` suppress `SIGPIPE` (`MSG_NOSIGNAL` on Linux, `SO_NOSIGPIPE` on Darwin), so a
write to a closed peer fails `EPIPE` without altering process-wide `SIGPIPE`. When `listen`,
`connect`, `connect_start` or `bind` fails, `IoError.path` names the address, unless a lower
layer already gave another path.

<div class="ref-members" id="of-std-sys-Net">

<p class="ref-sub">Operations</p>

<div class="ref-item" id="std-sys-Net-accept" data-of="std.sys.Net"><a class="ref-name" href="#std-sys-Net-accept">std.sys.Net.accept</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/net.blood#L69" target="_blank" rel="noopener" title="std.sys.Net.accept on GitHub">std/sys/net.blood ↗</a></div>

```blood sig
fn std.sys.Net.accept(listener: std.os.Fd) -> std.os.Fd from {} fails { IoError }
```

The next connection on `listener`, waiting unless it is non-blocking. On Linux and macOS,
`Net.Live` accepts both TCP and Unix-domain listeners.

<div class="ref-item" id="std-sys-Net-accept_nonblocking" data-of="std.sys.Net"><a class="ref-name" href="#std-sys-Net-accept_nonblocking">std.sys.Net.accept_nonblocking</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/net.blood#L73" target="_blank" rel="noopener" title="std.sys.Net.accept_nonblocking on GitHub">std/sys/net.blood ↗</a></div>

```blood sig
fn std.sys.Net.accept_nonblocking(listener: std.os.Fd) -> std.os.Fd from {} fails { IoError }
```

The next connection on `listener`, switched to non-blocking (`O_NONBLOCK` / `FIONBIO`),
so a read or write with nothing ready fails `WouldBlock` (`EAGAIN`) instead of waiting.
Supports the same listeners as `accept`. `listener` itself keeps its mode.

<div class="ref-item" id="std-sys-Net-bind" data-of="std.sys.Net"><a class="ref-name" href="#std-sys-Net-bind">std.sys.Net.bind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/net.blood#L127" target="_blank" rel="noopener" title="std.sys.Net.bind on GitHub">std/sys/net.blood ↗</a></div>

```blood sig
fn std.sys.Net.bind(fd: std.os.Fd, addr: SocketAddr) fails { IoError }
```

Binds `fd` to `addr` (port `0` lets the kernel pick an ephemeral port, read via
`local_port`). Does not enable `SO_REUSEADDR` (sets `SO_EXCLUSIVEADDRUSE` on Windows).

<div class="ref-item" id="std-sys-Net-close" data-of="std.sys.Net"><a class="ref-name" href="#std-sys-Net-close">std.sys.Net.close</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/net.blood#L176" target="_blank" rel="noopener" title="std.sys.Net.close on GitHub">std/sys/net.blood ↗</a></div>

```blood sig
fn std.sys.Net.close(move fd: std.os.Fd) fails { IoError }
```

<div class="ref-item" id="std-sys-Net-connect" data-of="std.sys.Net"><a class="ref-name" href="#std-sys-Net-connect">std.sys.Net.connect</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/net.blood#L77" target="_blank" rel="noopener" title="std.sys.Net.connect on GitHub">std/sys/net.blood ↗</a></div>

```blood sig
fn std.sys.Net.connect(addr: SocketAddr, timeout: std.Option<std.os.Timespec>) -> std.os.Fd from {} fails { IoError }
```

Dials IPv4 or IPv6 `addr`, waiting at most `timeout` when one is given, and returns a
blocking stream socket with `TCP_NODELAY` (and `SO_NOSIGPIPE` on Darwin) set. WASM fails
`std.os.ENOSYS`.

<div class="ref-item" id="std-sys-Net-connect_fd" data-of="std.sys.Net"><a class="ref-name" href="#std-sys-Net-connect_fd">std.sys.Net.connect_fd</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/net.blood#L173" target="_blank" rel="noopener" title="std.sys.Net.connect_fd on GitHub">std/sys/net.blood ↗</a></div>

```blood sig
fn std.sys.Net.connect_fd(_fd: std.os.Fd, _addr: SocketAddr) fails { IoError }
```

Connects an existing IPv4 (`AF_INET`) or IPv6 (`AF_INET6`) socket `fd` (stream or datagram)
to `addr`, leaving `fd` open on failure (`std.os.connect_fd`). Completes `EINTR` via `poll`
/ `WSAPoll` and `SO_ERROR`; on a non-blocking socket, an in-progress handshake fails
`EINPROGRESS` (POSIX) or `EAGAIN` (Windows `WSAEWOULDBLOCK`). Layers that do not override
this op fail `std.os.ENOTSUP`; WASM fails `std.os.ENOSYS`.

<div class="ref-item" id="std-sys-Net-connect_finish" data-of="std.sys.Net"><a class="ref-name" href="#std-sys-Net-connect_finish">std.sys.Net.connect_finish</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/net.blood#L86" target="_blank" rel="noopener" title="std.sys.Net.connect_finish on GitHub">std/sys/net.blood ↗</a></div>

```blood sig
fn std.sys.Net.connect_finish(fd: std.os.Fd) fails { IoError }
```

Completes an `InProgress` socket returned by `connect_start` once writable: checks
`SO_ERROR` and applies `TCP_NODELAY` (and `SO_NOSIGPIPE` on Darwin), preserving
non-blocking mode. Leaves `fd` open on failure for the caller to deregister and close.

<div class="ref-item" id="std-sys-Net-connect_start" data-of="std.sys.Net"><a class="ref-name" href="#std-sys-Net-connect_start">std.sys.Net.connect_start</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/net.blood#L82" target="_blank" rel="noopener" title="std.sys.Net.connect_start on GitHub">std/sys/net.blood ↗</a></div>

```blood sig
fn std.sys.Net.connect_start(addr: SocketAddr) -> std.os.TcpConnectStart from {} fails { IoError }
```

Starts a non-blocking TCP dial to IPv4 or IPv6 `addr`, returning an owned non-blocking
socket (`O_NONBLOCK` / `FIONBIO`). `Connected` already has `TCP_NODELAY` (and `SO_NOSIGPIPE`
on Darwin) applied; `InProgress` completes once writable via `connect_finish`. Closes the
socket before returning on any error. WASM fails `std.os.ENOSYS`.

<div class="ref-item" id="std-sys-Net-join_multicast_v4" data-of="std.sys.Net"><a class="ref-name" href="#std-sys-Net-join_multicast_v4">std.sys.Net.join_multicast_v4</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/net.blood#L147" target="_blank" rel="noopener" title="std.sys.Net.join_multicast_v4 on GitHub">std/sys/net.blood ↗</a></div>

```blood sig
fn std.sys.Net.join_multicast_v4(_fd: std.os.Fd, _multiaddr: Ipv4Addr, _interface: Ipv4Addr) fails { IoError }
```

Joins IPv4 socket `fd` to multicast group `multiaddr` (`224.0.0.0/4`) on local interface
`interface` (`Ipv4Addr.UNSPECIFIED` selects the OS default interface). Rejects
non-multicast `multiaddr` with `IoKind.Invalid` and negative descriptors with
`std.os.EBADF`. Layers that do not override this op fail `std.os.ENOTSUP`; WASM fails
`std.os.ENOSYS`.

<div class="ref-item" id="std-sys-Net-listen" data-of="std.sys.Net"><a class="ref-name" href="#std-sys-Net-listen">std.sys.Net.listen</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/net.blood#L66" target="_blank" rel="noopener" title="std.sys.Net.listen on GitHub">std/sys/net.blood ↗</a></div>

```blood sig
fn std.sys.Net.listen(addr: SocketAddr, options: ListenOptions) -> std.os.Fd from {} fails { IoError }
```

A TCP listener on IPv4 or IPv6 `addr` (port `0` lets the layer pick; `local_port` reads it)
under `options` (`SO_REUSEADDR`, `SO_REUSEPORT` on POSIX; `SO_EXCLUSIVEADDRUSE` on Windows;
`IPV6_V6ONLY` when `v6_only` is `Some`, else the host kernel's default policy on IPv6).
A layer that cannot honour a requested option must fail `std.os.ENOTSUP` and never ignore
it silently. [`std.sys.Net.Live`](std-sys.html#std-sys-Net-Live) fails `std.os.ENOPROTOOPT` on Windows when `reuse_port`
is `true` without opening a socket (and binds with `SO_EXCLUSIVEADDRUSE` rather than Winsock
`SO_REUSEADDR`), fails `std.os.ENOTSUP` when `v6_only` is `Some` for an IPv4 address without
opening a socket, and `std.os.ENOSYS` on WASM.

<div class="ref-item" id="std-sys-Net-local_addrs" data-of="std.sys.Net"><a class="ref-name" href="#std-sys-Net-local_addrs">std.sys.Net.local_addrs</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/net.blood#L139" target="_blank" rel="noopener" title="std.sys.Net.local_addrs on GitHub">std/sys/net.blood ↗</a></div>

```blood sig
fn std.sys.Net.local_addrs() -> std.Vec<Ipv4Addr> fails { IoError }
```

Local IPv4 addresses of network interfaces that are currently up (`IFF_UP`), deduplicated in
OS-reported order (including loopback such as `127.0.0.1`, excluding unspecified
`0.0.0.0`). Layers that do not override this op fail `std.os.ENOTSUP`; WASM fails
`std.os.ENOSYS`.

<div class="ref-item" id="std-sys-Net-local_port" data-of="std.sys.Net"><a class="ref-name" href="#std-sys-Net-local_port">std.sys.Net.local_port</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/net.blood#L91" target="_blank" rel="noopener" title="std.sys.Net.local_port on GitHub">std/sys/net.blood ↗</a></div>

```blood sig
fn std.sys.Net.local_port(fd: std.os.Fd) -> u16 fails { IoError }
```

The port `fd` is bound to.

<div class="ref-item" id="std-sys-Net-native_fd" data-of="std.sys.Net"><a class="ref-name" href="#std-sys-Net-native_fd">std.sys.Net.native_fd</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/net.blood#L114" target="_blank" rel="noopener" title="std.sys.Net.native_fd on GitHub">std/sys/net.blood ↗</a></div>

```blood sig
fn std.sys.Net.native_fd(fd: std.os.Fd) -> std.Option<NativeSocketFd> from fd
```

Opaque [`std.sys.NativeSocketFd`](std-sys.html#std-sys-NativeSocketFd) witness carrying a non-owning borrow of `fd` when it
names a real host socket owned by [`std.sys.Net.Live`](std-sys.html#std-sys-Net-Live), or `None` for virtual, simulated,
or intercepting layers so kernel-bypass paths (such as `io_uring`) never touch foreign FDs.

<div class="ref-item" id="std-sys-Net-readable" data-of="std.sys.Net"><a class="ref-name" href="#std-sys-Net-readable">std.sys.Net.readable</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/net.blood#L122" target="_blank" rel="noopener" title="std.sys.Net.readable on GitHub">std/sys/net.blood ↗</a></div>

```blood sig
fn std.sys.Net.readable(fd: std.os.Fd) -> u64 fails { IoError }
```

How many bytes `fd` holds that a `recv` would return without waiting.

<div class="ref-item" id="std-sys-Net-recv_from" data-of="std.sys.Net"><a class="ref-name" href="#std-sys-Net-recv_from">std.sys.Net.recv_from</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/net.blood#L134" target="_blank" rel="noopener" title="std.sys.Net.recv_from on GitHub">std/sys/net.blood ↗</a></div>

```blood sig
fn std.sys.Net.recv_from(fd: std.os.Fd, mut into: std.bytes.Bytes, max: u64) -> DatagramInfo fails { IoError }
```

Receives one IPv4 or IPv6 datagram from `fd` onto the end of `into`, accepting at most
`max` bytes. Oversized datagrams fail `EMSGSIZE` without modifying `into`; `len == 0` is a
valid empty datagram, not EOF.

<div class="ref-item" id="std-sys-Net-recv_upto" data-of="std.sys.Net"><a class="ref-name" href="#std-sys-Net-recv_upto">std.sys.Net.recv_upto</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/net.blood#L120" target="_blank" rel="noopener" title="std.sys.Net.recv_upto on GitHub">std/sys/net.blood ↗</a></div>

```blood sig
fn std.sys.Net.recv_upto(fd: std.os.Fd, mut into: std.bytes.Bytes, max_bytes: u64) -> u64 fails { IoError }
```

Reads once from `fd` onto the end of `into`, appending at most `max_bytes` bytes (clamped
to the platform per-call limit: `std.os.IO_MAX` on POSIX, `std.sys.WIN_NET_IO_MAX` on
Windows) even when `into` holds more spare capacity. When `max_bytes == 0`, returns `0`
immediately without reserving or reading (pass `max_bytes > 0` to distinguish a zero cap
from EOF). Otherwise returns how many bytes landed, or `0` once the peer closed.

<div class="ref-item" id="std-sys-Net-send" data-of="std.sys.Net"><a class="ref-name" href="#std-sys-Net-send">std.sys.Net.send</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/net.blood#L95" target="_blank" rel="noopener" title="std.sys.Net.send on GitHub">std/sys/net.blood ↗</a></div>

```blood sig
fn std.sys.Net.send(fd: std.os.Fd, bytes: [u8]) fails { IoError }
```

Writes all of `bytes` to `fd`. On a non-blocking socket it can send part of `bytes` and then
fail `WouldBlock` without saying how much went out, so use `send_from` there. Empty `bytes`
returns successfully without a syscall or validating `fd`.

<div class="ref-item" id="std-sys-Net-send_from" data-of="std.sys.Net"><a class="ref-name" href="#std-sys-Net-send_from">std.sys.Net.send_from</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/net.blood#L99" target="_blank" rel="noopener" title="std.sys.Net.send_from on GitHub">std/sys/net.blood ↗</a></div>

```blood sig
fn std.sys.Net.send_from(fd: std.os.Fd, tx: std.bytes.Bytes, from: u64) -> u64 fails { IoError }
```

One write of `tx[from..]`: how many bytes the socket took, fewer when its send buffer
filled (`send` writes all of `bytes`). Both `from > tx.len()` and `from == tx.len()`
skip the syscall and `fd` validation: the former fails `.Invalid`, and the latter returns `0`.

<div class="ref-item" id="std-sys-Net-send_to" data-of="std.sys.Net"><a class="ref-name" href="#std-sys-Net-send_to">std.sys.Net.send_to</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/net.blood#L130" target="_blank" rel="noopener" title="std.sys.Net.send_to on GitHub">std/sys/net.blood ↗</a></div>

```blood sig
fn std.sys.Net.send_to(fd: std.os.Fd, addr: SocketAddr, bytes: [u8]) -> u64 fails { IoError }
```

Sends `bytes` as one whole datagram to `addr`, returning the packet byte count. Zero-byte
datagrams are valid; payloads are never split across packets.

<div class="ref-item" id="std-sys-Net-send_vectored2" data-of="std.sys.Net"><a class="ref-name" href="#std-sys-Net-send_vectored2">std.sys.Net.send_vectored2</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/net.blood#L103" target="_blank" rel="noopener" title="std.sys.Net.send_vectored2 on GitHub">std/sys/net.blood ↗</a></div>

```blood sig
fn std.sys.Net.send_vectored2(fd: std.os.Fd, a: [u8], b: [u8]) -> u64 fails { IoError }
```

One scatter-gather write of `a` then `b` in a single syscall (`writev`/`sendmsg`), returning
how many bytes the socket took, fewer when its send buffer filled. Empty slices are skipped;
both empty returns `0` without a syscall or validating `fd`. Suppresses `SIGPIPE` like `send`.

<div class="ref-item" id="std-sys-Net-set_broadcast" data-of="std.sys.Net"><a class="ref-name" href="#std-sys-Net-set_broadcast">std.sys.Net.set_broadcast</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/net.blood#L165" target="_blank" rel="noopener" title="std.sys.Net.set_broadcast on GitHub">std/sys/net.blood ↗</a></div>

```blood sig
fn std.sys.Net.set_broadcast(_fd: std.os.Fd, _on: bool) fails { IoError }
```

Enables or disables `SO_BROADCAST` on datagram socket `fd` (allowing sends to broadcast
addresses such as `255.255.255.255`). Layers that do not override this op fail
`std.os.ENOTSUP` without touching host `Libc`. [`std.sys.Net.Live`](std-sys.html#std-sys-Net-Live) passes `1` or `0` to
`setsockopt(SOL_SOCKET, SO_BROADCAST)` on Linux, macOS, and Windows (and `std.os.EBADF` on
a negative descriptor), and `std.os.ENOSYS` on WASM.

<div class="ref-item" id="std-sys-Net-set_mark" data-of="std.sys.Net"><a class="ref-name" href="#std-sys-Net-set_mark">std.sys.Net.set_mark</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/net.blood#L157" target="_blank" rel="noopener" title="std.sys.Net.set_mark on GitHub">std/sys/net.blood ↗</a></div>

```blood sig
fn std.sys.Net.set_mark(_fd: std.os.Fd, _mark: u32) fails { IoError }
```

Sets Linux's `SO_MARK` packet-routing mark on socket `fd` (`0` clears the mark; works on
both stream and datagram sockets). Layers that do not override this op fail
`std.os.ENOTSUP` without touching host `Libc`. [`std.sys.Net.Live`](std-sys.html#std-sys-Net-Live) passes the 32-bit mark
bit-for-bit to `setsockopt(SOL_SOCKET, SO_MARK)` on Linux (failing `IoKind.NotPermitted`
when `setsockopt` returns `EPERM` without `CAP_NET_RAW`/`CAP_NET_ADMIN`, and `std.os.EBADF`
on a negative descriptor), `std.os.ENOPROTOOPT` on macOS and Windows without calling
`setsockopt`, and `std.os.ENOSYS` on WASM.

<div class="ref-item" id="std-sys-Net-set_nonblocking" data-of="std.sys.Net"><a class="ref-name" href="#std-sys-Net-set_nonblocking">std.sys.Net.set_nonblocking</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/net.blood#L89" target="_blank" rel="noopener" title="std.sys.Net.set_nonblocking on GitHub">std/sys/net.blood ↗</a></div>

```blood sig
fn std.sys.Net.set_nonblocking(fd: std.os.Fd, on: bool) fails { IoError }
```

Switches `fd` between non-blocking (`on` is `true`, so reads and writes with nothing ready
fail `EAGAIN` instead of waiting) and blocking (`on` is `false`).

<div class="ref-item" id="std-sys-Net-shutdown_write" data-of="std.sys.Net"><a class="ref-name" href="#std-sys-Net-shutdown_write">std.sys.Net.shutdown_write</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/net.blood#L124" target="_blank" rel="noopener" title="std.sys.Net.shutdown_write on GitHub">std/sys/net.blood ↗</a></div>

```blood sig
fn std.sys.Net.shutdown_write(fd: std.os.Fd) fails { IoError }
```

Ends our side of `fd`: the peer reads every queued byte, then a clean EOF.

<div class="ref-item" id="std-sys-Net-socket" data-of="std.sys.Net"><a class="ref-name" href="#std-sys-Net-socket">std.sys.Net.socket</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/net.blood#L57" target="_blank" rel="noopener" title="std.sys.Net.socket on GitHub">std/sys/net.blood ↗</a></div>

```blood sig
fn std.sys.Net.socket(family: IpFamily, kind: SockKind) -> std.os.Fd from {} fails { IoError }
```

A fresh socket of `family` and `kind`, unbound and unconnected. Leaves the host kernel's
default `IPV6_V6ONLY` policy unchanged on `IpFamily.V6` (set it via
`std.sys.ListenOptions.v6_only` for listeners). WASM fails `std.os.ENOSYS`.

<div class="ref-item" id="std-sys-Net-try_sendfile_os" data-of="std.sys.Net"><a class="ref-name" href="#std-sys-Net-try_sendfile_os">std.sys.Net.try_sendfile_os</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/net.blood#L110" target="_blank" rel="noopener" title="std.sys.Net.try_sendfile_os on GitHub">std/sys/net.blood ↗</a></div>

```blood sig
fn std.sys.Net.try_sendfile_os(fd: std.os.Fd, file: NativeFileFd, offset: u64, len: u64) -> std.Option<u64> fails { IoError }
```

Kernel zero-copy `sendfile` of up to `len` bytes from the opaque native-file witness
`file` (issued only by [`std.sys.Fs.native_fd`](std-sys.html#std-sys-Fs-native_fd) for host descriptors) at `offset` to
socket `fd`: `Some` with bytes moved when this layer has native OS descriptors
(`Net.Live`), `None` for virtual/simulated/mocked layers, or on a blocking socket when
the wait must be sliced (`std.net_wait_is_sliced`: in a task scope, or while the pool has no
rescue thread), so [`std.sys.Net.sendfile`](std-sys.html#std-sys-Net-sendfile) falls back through [`std.sys.Fs`](std-sys.html#std-sys-Fs) and `send_from`.

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-sys-Net-close_quiet" data-of="std.sys.Net"><a class="ref-name" href="#std-sys-Net-close_quiet">std.sys.Net.close_quiet</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/net.blood#L1111" target="_blank" rel="noopener" title="std.sys.Net.close_quiet on GitHub">std/sys/net.blood ↗</a></div>

```blood sig
pub fn std.sys.Net.close_quiet(move fd: std.os.Fd) needs { std.sys.Net }
```

Closes `fd` through `std.sys.Net.close`, ignoring any `IoError`. Intended for `defer` and
error-cleanup paths (`defer std.sys.Net.close_quiet(move fd)`) so pure-`.Net` packages close
sockets without pulling `.Fs` via `std.sys.close_quiet`.

<div class="ref-item" id="std-sys-Net-recv" data-of="std.sys.Net"><a class="ref-name" href="#std-sys-Net-recv">std.sys.Net.recv</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/net.blood#L181" target="_blank" rel="noopener" title="std.sys.Net.recv on GitHub">std/sys/net.blood ↗</a></div>

```blood sig
pub fn std.sys.Net.recv(fd: std.os.Fd, mut into: std.bytes.Bytes) -> u64 needs { std.sys.Net } fails { std.sys.IoError }
```

Reads once from `fd` through [`std.sys.Net.recv_upto`](std-sys.html#std-sys-Net-recv_upto) with a cap of `std.sys.READ_SPARE` bytes.
Appends to `into` and returns the number of bytes read, or zero at EOF.

<div class="ref-item" id="std-sys-Net-sendfile" data-of="std.sys.Net"><a class="ref-name" href="#std-sys-Net-sendfile">std.sys.Net.sendfile</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/net.blood#L194" target="_blank" rel="noopener" title="std.sys.Net.sendfile on GitHub">std/sys/net.blood ↗</a></div>

```blood sig
pub fn std.sys.Net.sendfile(fd: std.os.Fd, file: std.os.Fd, offset: u64, len: u64) -> u64 needs { std.sys.Net, std.sys.Fs } fails { std.sys.IoError }
```

Sends up to `len` bytes of open file `file` starting at `offset` to stream socket `fd`
through the active [`std.sys.Net`](std-sys.html#std-sys-Net) and [`std.sys.Fs`](std-sys.html#std-sys-Fs) layers, returning how many bytes this call
moved (`0` at end of file). Rejects `offset > std.sys.MAX_FILE_LEN` with `IoKind.Invalid`,
treats `len == 0` as a no-op, and uses kernel `sendfile(2)` when `Fs.native_fd(file)` answers
`Some` and `Net.try_sendfile_os` returns `Some`. Otherwise (virtual, in-memory or mocked
descriptors, or blocking sockets when `try_sendfile_os` returns `None`; native file reads
remain bracketed with `std.rt.enter_blocking`) it reads one bounded chunk of at most 32 KiB
through `std.sys.Fs.read_at` and sends it with `std.sys.Net.send_from`, preserving layer
faults and hooks.

</div>

<div class="ref-item" id="std-sys-Poll"><a class="ref-name" href="#std-sys-Poll">std.sys.Poll</a><a class="ref-of" href="#of-std-sys-Poll">7 operations, 4 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/poll.blood#L522" target="_blank" rel="noopener" title="std.sys.Poll on GitHub">std/sys/poll.blood ↗</a></div>

```blood sig
pub shareable service std.sys.Poll default std.sys.Poll.Live
```

Readiness polling: register descriptors under a token, then wait for any of them. Events go
into the caller's own list, which `wait` clears and refills in place, so a loop that reserves
its list once never allocates again. Every layer is stateless: the queue is the caller's
[`std.sys.Poller`](std-sys.html#std-sys-Poller).

<div class="ref-members" id="of-std-sys-Poll">

<p class="ref-sub">Operations</p>

<div class="ref-item" id="std-sys-Poll-batch_capacity" data-of="std.sys.Poll"><a class="ref-name" href="#std-sys-Poll-batch_capacity">std.sys.Poll.batch_capacity</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/poll.blood#L554" target="_blank" rel="noopener" title="std.sys.Poll.batch_capacity on GitHub">std/sys/poll.blood ↗</a></div>

```blood sig
fn std.sys.Poll.batch_capacity() -> u64
```

Single-wait event-count threshold the active provider uses to judge whether `wait` may have
left more ready descriptors behind. Defaults to [`std.sys.POLL_BATCH`](std-sys.html#std-sys-POLL_BATCH) (64);
[`std.sys.Poll.Live`](std-sys.html#std-sys-Poll-Live) overrides this to `LINUX_POLL_BATCH` (512) on Linux.
[`std.sys.Poll.Test`](std-sys.html#std-sys-Poll-Test) drains every ready registration without a cap and inherits the 64
default. Wrapper layers that forward `..` to an inner `Poll` and cap `wait` below the inner
provider's batch size must also override `batch_capacity`.

<div class="ref-item" id="std-sys-Poll-close" data-of="std.sys.Poll"><a class="ref-name" href="#std-sys-Poll-close">std.sys.Poll.close</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/poll.blood#L547" target="_blank" rel="noopener" title="std.sys.Poll.close on GitHub">std/sys/poll.blood ↗</a></div>

```blood sig
fn std.sys.Poll.close(mut p: Poller) fails { IoError }
```

Closes the queue, releasing the kernel's descriptor, and leaves `p` spent: every later op
on it fails `Invalid` rather than reaching a descriptor the process has since reused. A
second close is a no-op, so a caller that unwinds twice does not fail on the way out.
Registered descriptors are not closed.

<div class="ref-item" id="std-sys-Poll-deregister" data-of="std.sys.Poll"><a class="ref-name" href="#std-sys-Poll-deregister">std.sys.Poll.deregister</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/poll.blood#L536" target="_blank" rel="noopener" title="std.sys.Poll.deregister on GitHub">std/sys/poll.blood ↗</a></div>

```blood sig
fn std.sys.Poll.deregister(mut p: Poller, fd: i32) fails { IoError }
```

Stops watching `fd`. A descriptor that is not registered is not an error: the answer is the
same either way, and a caller closing an fd it may or may not have registered says it once.
Events a `wait` has already returned stay in its buffer, so skip a closed descriptor's.

<div class="ref-item" id="std-sys-Poll-modify" data-of="std.sys.Poll"><a class="ref-name" href="#std-sys-Poll-modify">std.sys.Poll.modify</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/poll.blood#L532" target="_blank" rel="noopener" title="std.sys.Poll.modify on GitHub">std/sys/poll.blood ↗</a></div>

```blood sig
fn std.sys.Poll.modify(mut p: Poller, fd: i32, token: Token, interest: Interest) fails { IoError }
```

Replaces what `fd`'s events report and ask for. Fails `NotFound` when `fd` is not registered.
When `std.sys.InterestFlag.Edge` is set, modifying an existing registration rearms kept filters on Linux
and macOS even if the token is unchanged (matching `epoll_ctl(EPOLL_CTL_MOD)`).

<div class="ref-item" id="std-sys-Poll-open" data-of="std.sys.Poll"><a class="ref-name" href="#std-sys-Poll-open">std.sys.Poll.open</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/poll.blood#L524" target="_blank" rel="noopener" title="std.sys.Poll.open on GitHub">std/sys/poll.blood ↗</a></div>

```blood sig
fn std.sys.Poll.open() -> Poller fails { IoError }
```

A new, empty queue.

<div class="ref-item" id="std-sys-Poll-register" data-of="std.sys.Poll"><a class="ref-name" href="#std-sys-Poll-register">std.sys.Poll.register</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/poll.blood#L528" target="_blank" rel="noopener" title="std.sys.Poll.register on GitHub">std/sys/poll.blood ↗</a></div>

```blood sig
fn std.sys.Poll.register(mut p: Poller, fd: i32, token: Token, interest: Interest) fails { IoError }
```

Asks for `interest` on descriptor `fd` (`some_fd.raw`), its events tagged `token`.
Registering a descriptor the queue already holds fails `Exists`. Callers holding a linear
`std.os.Fd`, `std.os.DirFd`, or `std.os.BorrowedFd` should prefer [`std.sys.Poll.register_fd`](std-sys.html#std-sys-Poll-register_fd).

<div class="ref-item" id="std-sys-Poll-wait" data-of="std.sys.Poll"><a class="ref-name" href="#std-sys-Poll-wait">std.sys.Poll.wait</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/poll.blood#L542" target="_blank" rel="noopener" title="std.sys.Poll.wait on GitHub">std/sys/poll.blood ↗</a></div>

```blood sig
fn std.sys.Poll.wait(mut p: Poller, mut out: std.Vec<PollEvent>, timeout_ns: std.Option<u64>) -> u64 fails { IoError }
```

Clears `out` at entry before validation (keeping its room), so `out` remains empty on error
or timeout. Waits until at least one registered descriptor is ready or `timeout_ns` passes
(`None` waits until one is), appends the ready events and answers how many. A signal that
ends the wait early reports none (under [`std.sys.Poll.Live`](std-sys.html#std-sys-Poll-Live), setting
[`std.sys.Poller.was_interrupted`](std-sys.html#std-sys-Poller-was_interrupted) until the next `wait` or `close`); call again.

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-sys-Poll-deregister_fd" data-of="std.sys.Poll"><a class="ref-name" href="#std-sys-Poll-deregister_fd">std.sys.Poll.deregister_fd</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/poll.blood#L576" target="_blank" rel="noopener" title="std.sys.Poll.deregister_fd on GitHub">std/sys/poll.blood ↗</a></div>

```blood sig
pub fn std.sys.Poll.deregister_fd(mut p: std.sys.Poller, fd: std.os.BorrowedFd) needs { std.sys.Poll } fails { std.sys.IoError }
```

Stops watching borrowed descriptor `fd` on `p` (no-op if not registered). Delegates to
[`std.sys.Poll.deregister`](std-sys.html#std-sys-Poll-deregister) with the same validation (`EBADF` on negative descriptors under
`Poll.Live`).

<div class="ref-item" id="std-sys-Poll-modify_fd" data-of="std.sys.Poll"><a class="ref-name" href="#std-sys-Poll-modify_fd">std.sys.Poll.modify_fd</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/poll.blood#L569" target="_blank" rel="noopener" title="std.sys.Poll.modify_fd on GitHub">std/sys/poll.blood ↗</a></div>

```blood sig
pub fn std.sys.Poll.modify_fd(mut p: std.sys.Poller, fd: std.os.BorrowedFd, token: std.sys.Token, interest: std.sys.Interest) needs { std.sys.Poll } fails { std.sys.IoError }
```

Replaces `token` and `interest` for borrowed descriptor `fd` on `p`. Delegates to
[`std.sys.Poll.modify`](std-sys.html#std-sys-Poll-modify) with the same validation (`EBADF` on negative descriptors under
`Poll.Live` and `Poll.Test`).

<div class="ref-item" id="std-sys-Poll-register_fd" data-of="std.sys.Poll"><a class="ref-name" href="#std-sys-Poll-register_fd">std.sys.Poll.register_fd</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/poll.blood#L562" target="_blank" rel="noopener" title="std.sys.Poll.register_fd on GitHub">std/sys/poll.blood ↗</a></div>

```blood sig
pub fn std.sys.Poll.register_fd(mut p: std.sys.Poller, fd: std.os.BorrowedFd, token: std.sys.Token, interest: std.sys.Interest) needs { std.sys.Poll } fails { std.sys.IoError }
```

Registers borrowed descriptor `fd` on `p` for `interest` tagged with `token`, without
dismantling the caller's linear [`std.os.Fd`](std-os.html#std-os-Fd) via `into_raw` / `from_raw`. Delegates to
[`std.sys.Poll.register`](std-sys.html#std-sys-Poll-register) (so [`std.sys.Poll.Live`](std-sys.html#std-sys-Poll-Live), [`std.sys.Poll.Test`](std-sys.html#std-sys-Poll-Test),
and custom `Poll` layers inherit it unchanged, and `Poll.Live` and `Poll.Test` reject
negative descriptors with `EBADF`).

<div class="ref-item" id="std-sys-Poll-wait_timers" data-of="std.sys.Poll"><a class="ref-name" href="#std-sys-Poll-wait_timers">std.sys.Poll.wait_timers</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/timer_heap.blood#L259" target="_blank" rel="noopener" title="std.sys.Poll.wait_timers on GitHub">std/sys/timer_heap.blood ↗</a></div>

```blood sig
pub fn std.sys.Poll.wait_timers(mut p: std.sys.Poller, mut timers: std.sys.TimerHeap, mut out: Vec<std.sys.PollEvent>, timeout_ns: Option<u64>) -> u64 needs { std.sys.Poll, std.sys.Clock } fails { std.sys.IoError }
```

[`std.sys.Poll`](std-sys.html#std-sys-Poll)'s `wait` bounded by `timers`. With no timer armed it is exactly
`Poll.wait(p, out, timeout_ns)` and reads no clock. Otherwise it reads [`std.sys.Clock`](std-sys.html#std-sys-Clock)
(nanoseconds) once, asks the queue to wait at most `min(timeout_ns, earliest - now)` (`None`
means no caller bound; a past deadline asks for `0`), reads the clock again after the wait,
and appends one event per timer due by that second reading, after the descriptor events, in
firing order: tagged [`std.sys.timer_token`](std-sys.html#std-sys-timer_token), every readiness bit clear, the deadline removed
and the slot marked fired. Answers how many events `out` holds.

Handling the descriptor events first can cancel, re-arm or free a slot whose timer event is
already queued later in the same `out`, so dispatch a timer event only when
[`std.sys.TimerHeap.take_fired`](std-sys.html#std-sys-TimerHeap-take_fired) answers true for its slot; any `set` on the slot clears the mark.
The mark names the slot, not one firing, so finish a batch before the next `wait_timers`.

The bound is a request, not a guarantee: `epoll_wait` (the `epoll_pwait2` fallback) and
`WSAPoll` round up to whole milliseconds and the scheduler can run late, so a timer fires on
the first wait that ends at or after its deadline. A wait that ends just short of one reports
what it saw; call again. Under [`std.sys.Poll.Test`](std-sys.html#std-sys-Poll-Test) with a stepped clock, or `std.sim.NetEnv`
(whose `SimPoll` advances the virtual clock through the wait), a run fires the same timers in
the same order every time.

</div>

<div class="ref-item" id="std-sys-Process"><a class="ref-name" href="#std-sys-Process">std.sys.Process</a><a class="ref-of" href="#of-std-sys-Process">6 operations, 1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys.blood#L476" target="_blank" rel="noopener" title="std.sys.Process on GitHub">std/sys.blood ↗</a></div>

```blood sig
pub shareable service std.sys.Process default std.sys.SystemProcess
```

<div class="ref-members" id="of-std-sys-Process">

<p class="ref-sub">Operations</p>

<div class="ref-item" id="std-sys-Process-exit" data-of="std.sys.Process"><a class="ref-name" href="#std-sys-Process-exit">std.sys.Process.exit</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys.blood#L497" target="_blank" rel="noopener" title="std.sys.Process.exit on GitHub">std/sys.blood ↗</a></div>

```blood sig
fn std.sys.Process.exit(code: u8)
```

Ends the process with exit status `code`. The machine layer never returns; a test's
layer may.

<div class="ref-item" id="std-sys-Process-ignore_sigpipe" data-of="std.sys.Process"><a class="ref-name" href="#std-sys-Process-ignore_sigpipe">std.sys.Process.ignore_sigpipe</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys.blood#L494" target="_blank" rel="noopener" title="std.sys.Process.ignore_sigpipe on GitHub">std/sys.blood ↗</a></div>

```blood sig
fn std.sys.Process.ignore_sigpipe()
```

Makes `SIGPIPE` ignored by this process, so writing to a pipe no one reads fails `EPIPE`
at the write instead of ending the process. A failure leaves the disposition as it was and
is dropped, which is what every caller can do about it.

<div class="ref-item" id="std-sys-Process-kill" data-of="std.sys.Process"><a class="ref-name" href="#std-sys-Process-kill">std.sys.Process.kill</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys.blood#L490" target="_blank" rel="noopener" title="std.sys.Process.kill on GitHub">std/sys.blood ↗</a></div>

```blood sig
fn std.sys.Process.kill(pid: u64, sig: i32) fails { std.os.Errno }
```

Sends `sig` to process `pid`: `0` asks only whether it exists, which is how a caller
holding a pid it wrote earlier tells a live writer from one that exited (`ESRCH`). A pid
of `0` or above `INT_MAX` would signal a process group, so it fails `EINVAL` instead. On
Windows, non-zero signals in `1..=255` terminate `pid` via `TerminateProcess` with
`0xC000_0009` (`SIGKILL`) or a customer-defined NTSTATUS sentinel (`0xE042_4C00 + sig`,
not `128 + sig`) decoded back to `Exit.Signal` on wait; values outside `0..=255` fail
`EINVAL`.

<div class="ref-item" id="std-sys-Process-pid" data-of="std.sys.Process"><a class="ref-name" href="#std-sys-Process-pid">std.sys.Process.pid</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys.blood#L482" target="_blank" rel="noopener" title="std.sys.Process.pid on GitHub">std/sys.blood ↗</a></div>

```blood sig
fn std.sys.Process.pid() -> u32
```

This process's id (`getpid`).

<div class="ref-item" id="std-sys-Process-run_status" data-of="std.sys.Process"><a class="ref-name" href="#std-sys-Process-run_status">std.sys.Process.run_status</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys.blood#L478" target="_blank" rel="noopener" title="std.sys.Process.run_status on GitHub">std/sys.blood ↗</a></div>

```blood sig
fn std.sys.Process.run_status(cmd: Command) -> Output from {} fails { IoError }
```

Runs `cmd` and returns its status as data. Use [`std.sys.Process.run`](std-sys.html#std-sys-Process-run) to require exit code zero.

<div class="ref-item" id="std-sys-Process-self_path" data-of="std.sys.Process"><a class="ref-name" href="#std-sys-Process-self_path">std.sys.Process.self_path</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys.blood#L480" target="_blank" rel="noopener" title="std.sys.Process.self_path on GitHub">std/sys.blood ↗</a></div>

```blood sig
fn std.sys.Process.self_path() -> str fails { IoError }
```

The running program's own path as the platform states it (`std.os.self_path`).

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-sys-Process-run" data-of="std.sys.Process"><a class="ref-name" href="#std-sys-Process-run">std.sys.Process.run</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/process.blood#L477" target="_blank" rel="noopener" title="std.sys.Process.run on GitHub">std/sys/process.blood ↗</a></div>

```blood sig
pub fn std.sys.Process.run(cmd: std.sys.Command) -> std.sys.Output from {} needs { std.sys.Process } fails { std.sys.IoError, std.sys.Nonzero }
```

Runs `cmd` once through the selected [`std.sys.Process.run_status`](std-sys.html#std-sys-Process-run_status) layer. Only exit code zero
succeeds. Any other status fails `Nonzero` with the complete output; I/O failures pass through.

</div>

<div class="ref-item" id="std-sys-ProcSys"><a class="ref-name" href="#std-sys-ProcSys">std.sys.ProcSys</a><a class="ref-of" href="#of-std-sys-ProcSys">25 operations</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/process.blood#L258" target="_blank" rel="noopener" title="std.sys.ProcSys on GitHub">std/sys/process.blood ↗</a></div>

```blood sig
pub shareable extern service std.sys.ProcSys
```

The POSIX C calls behind `SystemProcess.run_status`: spawning with one action set, polling and waiting.
Every call is POSIX MT-Safe (`posix_spawnp`, `waitpid`, `waitid`, `pipe`, `sigmask`), and a run touches
only pipes and children it made itself, so a scoped worker may reach this service: `bgrep -z`
forks a decompression tool from inside a directory-walk worker. The process-wide calls here
(`signal`, `sigaction`, `_exit`, `execve`, and `kill` of a pid outside the run) stay the caller's business.

<div class="ref-members" id="of-std-sys-ProcSys">

<p class="ref-sub">Operations</p>

<div class="ref-item" id="std-sys-ProcSys-_exit" data-of="std.sys.ProcSys"><a class="ref-name" href="#std-sys-ProcSys-_exit">std.sys.ProcSys._exit</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/process.blood#L304" target="_blank" rel="noopener" title="std.sys.ProcSys._exit on GitHub">std/sys/process.blood ↗</a></div>

```blood sig
fn std.sys.ProcSys._exit(status: i32) = "_exit"
```

Ends the process at once with `status`, running no exit handlers.

<div class="ref-item" id="std-sys-ProcSys-actions_destroy" data-of="std.sys.ProcSys"><a class="ref-name" href="#std-sys-ProcSys-actions_destroy">std.sys.ProcSys.actions_destroy</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/process.blood#L265" target="_blank" rel="noopener" title="std.sys.ProcSys.actions_destroy on GitHub">std/sys/process.blood ↗</a></div>

```blood sig
fn std.sys.ProcSys.actions_destroy(mut actions: SpawnActions) -> i32 = "posix_spawn_file_actions_destroy"
```

<div class="ref-item" id="std-sys-ProcSys-actions_dir" data-of="std.sys.ProcSys"><a class="ref-name" href="#std-sys-ProcSys-actions_dir">std.sys.ProcSys.actions_dir</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/process.blood#L275" target="_blank" rel="noopener" title="std.sys.ProcSys.actions_dir on GitHub">std/sys/process.blood ↗</a></div>

```blood sig
fn std.sys.ProcSys.actions_dir(mut actions: SpawnActions, path: str) -> i32 fails { std.os.Errno } = "posix_spawn_file_actions_addchdir_np"
```

Makes `path` the child's working directory, leaving this process where it is (Darwin only;
call [`std.sys.actions_dir`](std-sys.html#std-sys-actions_dir) for portable Linux/macOS handling).

<div class="ref-item" id="std-sys-ProcSys-actions_dup" data-of="std.sys.ProcSys"><a class="ref-name" href="#std-sys-ProcSys-actions_dup">std.sys.ProcSys.actions_dup</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/process.blood#L271" target="_blank" rel="noopener" title="std.sys.ProcSys.actions_dup on GitHub">std/sys/process.blood ↗</a></div>

```blood sig
fn std.sys.ProcSys.actions_dup(mut actions: SpawnActions, from: i32, to: i32) -> i32 = "posix_spawn_file_actions_adddup2"
```

Duplicates this run's pipe `from` to `to` in the child.

<div class="ref-item" id="std-sys-ProcSys-actions_init" data-of="std.sys.ProcSys"><a class="ref-name" href="#std-sys-ProcSys-actions_init">std.sys.ProcSys.actions_init</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/process.blood#L263" target="_blank" rel="noopener" title="std.sys.ProcSys.actions_init on GitHub">std/sys/process.blood ↗</a></div>

```blood sig
fn std.sys.ProcSys.actions_init(mut actions: SpawnActions) -> i32 = "posix_spawn_file_actions_init"
```

<div class="ref-item" id="std-sys-ProcSys-actions_open" data-of="std.sys.ProcSys"><a class="ref-name" href="#std-sys-ProcSys-actions_open">std.sys.ProcSys.actions_open</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/process.blood#L268" target="_blank" rel="noopener" title="std.sys.ProcSys.actions_open on GitHub">std/sys/process.blood ↗</a></div>

```blood sig
fn std.sys.ProcSys.actions_open(mut actions: SpawnActions, fd: i32, path: str, flags: i32, mode: u16) -> i32 = "posix_spawn_file_actions_addopen"
```

Opens `path` in the child as `fd` with `open` `flags`, creating it with `mode`.

<div class="ref-item" id="std-sys-ProcSys-attrs_destroy" data-of="std.sys.ProcSys"><a class="ref-name" href="#std-sys-ProcSys-attrs_destroy">std.sys.ProcSys.attrs_destroy</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/process.blood#L314" target="_blank" rel="noopener" title="std.sys.ProcSys.attrs_destroy on GitHub">std/sys/process.blood ↗</a></div>

```blood sig
fn std.sys.ProcSys.attrs_destroy(mut attrs: SpawnAttrs) -> i32 = "posix_spawnattr_destroy"
```

<div class="ref-item" id="std-sys-ProcSys-attrs_flags" data-of="std.sys.ProcSys"><a class="ref-name" href="#std-sys-ProcSys-attrs_flags">std.sys.ProcSys.attrs_flags</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/process.blood#L316" target="_blank" rel="noopener" title="std.sys.ProcSys.attrs_flags on GitHub">std/sys/process.blood ↗</a></div>

```blood sig
fn std.sys.ProcSys.attrs_flags(mut attrs: SpawnAttrs, flags: i16) -> i32 = "posix_spawnattr_setflags"
```

<div class="ref-item" id="std-sys-ProcSys-attrs_init" data-of="std.sys.ProcSys"><a class="ref-name" href="#std-sys-ProcSys-attrs_init">std.sys.ProcSys.attrs_init</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/process.blood#L312" target="_blank" rel="noopener" title="std.sys.ProcSys.attrs_init on GitHub">std/sys/process.blood ↗</a></div>

```blood sig
fn std.sys.ProcSys.attrs_init(mut attrs: SpawnAttrs) -> i32 = "posix_spawnattr_init"
```

<div class="ref-item" id="std-sys-ProcSys-attrs_pgroup" data-of="std.sys.ProcSys"><a class="ref-name" href="#std-sys-ProcSys-attrs_pgroup">std.sys.ProcSys.attrs_pgroup</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/process.blood#L318" target="_blank" rel="noopener" title="std.sys.ProcSys.attrs_pgroup on GitHub">std/sys/process.blood ↗</a></div>

```blood sig
fn std.sys.ProcSys.attrs_pgroup(mut attrs: SpawnAttrs, pgroup: i32) -> i32 = "posix_spawnattr_setpgroup"
```

<div class="ref-item" id="std-sys-ProcSys-attrs_sigdefault" data-of="std.sys.ProcSys"><a class="ref-name" href="#std-sys-ProcSys-attrs_sigdefault">std.sys.ProcSys.attrs_sigdefault</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/process.blood#L322" target="_blank" rel="noopener" title="std.sys.ProcSys.attrs_sigdefault on GitHub">std/sys/process.blood ↗</a></div>

```blood sig
fn std.sys.ProcSys.attrs_sigdefault(mut attrs: SpawnAttrs, mut set: SigSet) -> i32 = "posix_spawnattr_setsigdefault"
```

<div class="ref-item" id="std-sys-ProcSys-attrs_sigmask" data-of="std.sys.ProcSys"><a class="ref-name" href="#std-sys-ProcSys-attrs_sigmask">std.sys.ProcSys.attrs_sigmask</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/process.blood#L320" target="_blank" rel="noopener" title="std.sys.ProcSys.attrs_sigmask on GitHub">std/sys/process.blood ↗</a></div>

```blood sig
fn std.sys.ProcSys.attrs_sigmask(mut attrs: SpawnAttrs, mut mask: SigSet) -> i32 = "posix_spawnattr_setsigmask"
```

<div class="ref-item" id="std-sys-ProcSys-darwin_sigaction" data-of="std.sys.ProcSys"><a class="ref-name" href="#std-sys-ProcSys-darwin_sigaction">std.sys.ProcSys.darwin_sigaction</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/process.blood#L296" target="_blank" rel="noopener" title="std.sys.ProcSys.darwin_sigaction on GitHub">std/sys/process.blood ↗</a></div>

```blood sig
fn std.sys.ProcSys.darwin_sigaction(sig: i32, act: std.Option<std.os.DarwinSigaction>, mut old: std.os.DarwinSigaction) -> i32 fails { std.os.Errno } = "sigaction"
```

Darwin `sigaction(2)`: when `act` is `Some`, installs it for `sig`; when `None`
(`NULL`), queries the current disposition without modifying it. Writes the prior/current
disposition (`sa_handler`, `sa_mask`, `sa_flags`) into `old`.

<div class="ref-item" id="std-sys-ProcSys-execve" data-of="std.sys.ProcSys"><a class="ref-name" href="#std-sys-ProcSys-execve">std.sys.ProcSys.execve</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/process.blood#L310" target="_blank" rel="noopener" title="std.sys.ProcSys.execve on GitHub">std/sys/process.blood ↗</a></div>

```blood sig
fn std.sys.ProcSys.execve(path: str, argv: std.Vec<str>, envp: std.Vec<str>) -> i32 fails { std.os.Errno } = "execve"
```

Replaces the current process image with `path`, passing `argv` and `envp` directly (no `PATH` search).

<div class="ref-item" id="std-sys-ProcSys-kill" data-of="std.sys.ProcSys"><a class="ref-name" href="#std-sys-ProcSys-kill">std.sys.ProcSys.kill</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/process.blood#L284" target="_blank" rel="noopener" title="std.sys.ProcSys.kill on GitHub">std/sys/process.blood ↗</a></div>

```blood sig
fn std.sys.ProcSys.kill(pid: i32, sig: i32) -> i32 = "kill"
```

Sends `sig` to `pid`, a child this run spawned: `0`, or `-1` with `errno` set.

<div class="ref-item" id="std-sys-ProcSys-linux_sigaction" data-of="std.sys.ProcSys"><a class="ref-name" href="#std-sys-ProcSys-linux_sigaction">std.sys.ProcSys.linux_sigaction</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/process.blood#L301" target="_blank" rel="noopener" title="std.sys.ProcSys.linux_sigaction on GitHub">std/sys/process.blood ↗</a></div>

```blood sig
fn std.sys.ProcSys.linux_sigaction(sig: i32, act: std.Option<std.os.LinuxSigaction>, mut old: std.os.LinuxSigaction) -> i32 fails { std.os.Errno } = "sigaction"
```

Linux `sigaction(2)`: installs `act` for `sig` (or queries when `None`) and saves the
full prior disposition (`sa_handler`, `sa_mask`, `sa_flags`, `sa_restorer`) into `old`.
Passes the glibc and musl layout as is, which Android's Bionic misreads.

<div class="ref-item" id="std-sys-ProcSys-pipe" data-of="std.sys.ProcSys"><a class="ref-name" href="#std-sys-ProcSys-pipe">std.sys.ProcSys.pipe</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/process.blood#L277" target="_blank" rel="noopener" title="std.sys.ProcSys.pipe on GitHub">std/sys/process.blood ↗</a></div>

```blood sig
fn std.sys.ProcSys.pipe(mut fds: PipePair) -> i32 fails { std.os.Errno } = "pipe"
```

<div class="ref-item" id="std-sys-ProcSys-pipe2" data-of="std.sys.ProcSys"><a class="ref-name" href="#std-sys-ProcSys-pipe2">std.sys.ProcSys.pipe2</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/process.blood#L281" target="_blank" rel="noopener" title="std.sys.ProcSys.pipe2 on GitHub">std/sys/process.blood ↗</a></div>

```blood sig
fn std.sys.ProcSys.pipe2(mut fds: PipePair, flags: i32) -> i32 fails { std.os.Errno } = "pipe2"
```

`pipe` with `flags` set on both ends as it makes them. Called on Linux only: Darwin's headers
declare none, though its library exports one.

<div class="ref-item" id="std-sys-ProcSys-send_signal" data-of="std.sys.ProcSys"><a class="ref-name" href="#std-sys-ProcSys-send_signal">std.sys.ProcSys.send_signal</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/process.blood#L288" target="_blank" rel="noopener" title="std.sys.ProcSys.send_signal on GitHub">std/sys/process.blood ↗</a></div>

```blood sig
fn std.sys.ProcSys.send_signal(pid: i32, sig: i32) -> i32 fails { std.os.Errno } = "kill"
```

Sends `sig` to any process `pid` (`SIGTERM` 15, `SIGKILL` 9, `0` to probe it), failing
with its `errno`.

<div class="ref-item" id="std-sys-ProcSys-sigmask" data-of="std.sys.ProcSys"><a class="ref-name" href="#std-sys-ProcSys-sigmask">std.sys.ProcSys.sigmask</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/process.blood#L325" target="_blank" rel="noopener" title="std.sys.ProcSys.sigmask on GitHub">std/sys/process.blood ↗</a></div>

```blood sig
fn std.sys.ProcSys.sigmask(how: i32, mut set: SigSet, mut old: SigSet) -> i32 = "sigprocmask"
```

Changes this thread's signal mask by `how` with `set`, writing the mask it had into `old`.

<div class="ref-item" id="std-sys-ProcSys-signal" data-of="std.sys.ProcSys"><a class="ref-name" href="#std-sys-ProcSys-signal">std.sys.ProcSys.signal</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/process.blood#L291" target="_blank" rel="noopener" title="std.sys.ProcSys.signal on GitHub">std/sys/process.blood ↗</a></div>

```blood sig
fn std.sys.ProcSys.signal(sig: i32, handler: u64) -> u64 = "signal"
```

Sets the process-wide disposition of `sig` to `handler`, answering the one it had.

<div class="ref-item" id="std-sys-ProcSys-sigpending" data-of="std.sys.ProcSys"><a class="ref-name" href="#std-sys-ProcSys-sigpending">std.sys.ProcSys.sigpending</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/process.blood#L328" target="_blank" rel="noopener" title="std.sys.ProcSys.sigpending on GitHub">std/sys/process.blood ↗</a></div>

```blood sig
fn std.sys.ProcSys.sigpending(mut set: SigSet) -> i32 = "sigpending"
```

The signals raised while this thread holds them back.

<div class="ref-item" id="std-sys-ProcSys-spawn_attrs" data-of="std.sys.ProcSys"><a class="ref-name" href="#std-sys-ProcSys-spawn_attrs">std.sys.ProcSys.spawn_attrs</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/process.blood#L307" target="_blank" rel="noopener" title="std.sys.ProcSys.spawn_attrs on GitHub">std/sys/process.blood ↗</a></div>

```blood sig
fn std.sys.ProcSys.spawn_attrs(mut pid: SpawnPid, path: str, actions: std.Option<SpawnActions>, attrs: std.Option<SpawnAttrs>, argv: std.Vec<str>, envp: std.Vec<str>) -> i32 fails { std.os.Errno } = "posix_spawnp"
```

Starts `path` with `argv`, `envp`, optional `actions`, and optional `attrs` (`PATH` search when no `/`).

<div class="ref-item" id="std-sys-ProcSys-wait" data-of="std.sys.ProcSys"><a class="ref-name" href="#std-sys-ProcSys-wait">std.sys.ProcSys.wait</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/process.blood#L261" target="_blank" rel="noopener" title="std.sys.ProcSys.wait on GitHub">std/sys/process.blood ↗</a></div>

```blood sig
fn std.sys.ProcSys.wait(pid: i32, mut status: SpawnStatus, options: i32) -> i32 fails { std.os.Errno } = "waitpid"
```

Waits for `pid`, a child this run spawned, and writes its wait status into `status`.

<div class="ref-item" id="std-sys-ProcSys-waitid" data-of="std.sys.ProcSys"><a class="ref-name" href="#std-sys-ProcSys-waitid">std.sys.ProcSys.waitid</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/process.blood#L335" target="_blank" rel="noopener" title="std.sys.ProcSys.waitid on GitHub">std/sys/process.blood ↗</a></div>

```blood sig
fn std.sys.ProcSys.waitid(idtype: i32, id: u32, mut info: WaitSigInfo, options: i32) -> i32 fails { std.os.Errno } = "waitid"
```

Waits for a child selected by `idtype` (`P_ALL`, `P_PID`, `P_PGID`) and `id` with `options`
(combining e.g. `WEXITED`, `WNOHANG`, and `WNOWAIT`), writing its `siginfo_t` into `info`.
Callers must zero-initialize `info` via [`std.sys.WaitSigInfo.zero`](std-sys.html#std-sys-WaitSigInfo-zero) before calling with
`WNOHANG`, because POSIX returns `0` without guaranteeing `info` is cleared when no child
changed state.

</div>

<div class="ref-item" id="std-sys-Signals"><a class="ref-name" href="#std-sys-Signals">std.sys.Signals</a><a class="ref-of" href="#of-std-sys-Signals">5 operations</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/signals.blood#L499" target="_blank" rel="noopener" title="std.sys.Signals on GitHub">std/sys/signals.blood ↗</a></div>

```blood sig
pub service std.sys.Signals default std.sys.Signals.Live
```

Process signals: `open` holds the signals a caller names and answers the one handle that
reads them, `try_recv` takes one that already arrived, `wait` suspends until one does, and
`close` spends the handle and restores what the process changed once the last watcher for each
signal closes (on Linux, an earlier closing thread defers unblocking its own mask until the
last watcher closes and pays it back the next time that thread enters `Signals.open`,
`Signals.close`, or [`std.sys.WatchedSpawn.hold`](std-sys.html#std-sys-WatchedSpawn-hold)).

Platform notes:
- Darwin registers `EVFILT_SIGNAL` before setting `SIG_IGN` via `sigaction(2)`, preserving
  `sa_mask` and `sa_flags` on restore; `SIG_IGN` discards signals already pending before
  `open`, and `kqueue()` has a brief non-atomic window before `fcntl(FD_CLOEXEC)` (matching
  `std.sys.Poll`).
- Linux blocks the watched signals via `sigprocmask(SIG_BLOCK)` and reads them from a
  non-blocking `signalfd`; open watchers before spawning worker threads so the threads
  inherit the blocked mask. If an early-closing thread never re-enters `Signals` or spawns a
  child after the last watcher closes, POSIX/Linux per-thread `sigprocmask` cannot clear its
  mask asynchronously from another thread.
- A child process `std.sys` spawns while a watcher is open (or while the spawning thread still
  holds a deferred Linux unblock) inherits neither the Darwin `SIG_IGN` nor the Linux block
  ([`std.sys.WatchedSpawn`](std-sys.html#std-sys-WatchedSpawn)).

<div class="ref-members" id="of-std-sys-Signals">

<p class="ref-sub">Operations</p>

<div class="ref-item" id="std-sys-Signals-close" data-of="std.sys.Signals"><a class="ref-name" href="#std-sys-Signals-close">std.sys.Signals.close</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/signals.blood#L518" target="_blank" rel="noopener" title="std.sys.Signals.close on GitHub">std/sys/signals.blood ↗</a></div>

```blood sig
fn std.sys.Signals.close(move w: SignalWatcher) fails { IoError }
```

Spends the handle: closes the kernel descriptor and restores dispositions/masks on the
process-wide `1 -> 0` watcher refcount transition (on Linux, earlier closes defer their
per-thread unblock until the next `Signals.open`, `Signals.close`, or
[`std.sys.WatchedSpawn.hold`](std-sys.html#std-sys-WatchedSpawn-hold) on that thread once the count reaches zero). A watcher from
another layer fails `Invalid`.

<div class="ref-item" id="std-sys-Signals-open" data-of="std.sys.Signals"><a class="ref-name" href="#std-sys-Signals-open">std.sys.Signals.open</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/signals.blood#L504" target="_blank" rel="noopener" title="std.sys.Signals.open on GitHub">std/sys/signals.blood ↗</a></div>

```blood sig
fn std.sys.Signals.open(signals: std.Vec<Signal>) -> SignalWatcher fails { IoError }
```

Watches `signals` and answers the handle that reads them. The named signals no longer run
their default action (the process no longer dies on a watched `SIGINT`), and `close`
restores dispositions and the closing thread's mask once the last watcher for each signal
closes (deferring earlier closing Linux threads until they next enter `Signals` or spawn).

<div class="ref-item" id="std-sys-Signals-poll_fd" data-of="std.sys.Signals"><a class="ref-name" href="#std-sys-Signals-poll_fd">std.sys.Signals.poll_fd</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/signals.blood#L507" target="_blank" rel="noopener" title="std.sys.Signals.poll_fd on GitHub">std/sys/signals.blood ↗</a></div>

```blood sig
fn std.sys.Signals.poll_fd(w: view SignalWatcher) -> std.Option<std.os.BorrowedFd> from w
```

Non-owning tracked borrow of the watcher's pollable descriptor (tied to `w` via
`from { w }`), or `None` when the watcher owns no kernel descriptor (a tape's watcher).

<div class="ref-item" id="std-sys-Signals-try_recv" data-of="std.sys.Signals"><a class="ref-name" href="#std-sys-Signals-try_recv">std.sys.Signals.try_recv</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/signals.blood#L509" target="_blank" rel="noopener" title="std.sys.Signals.try_recv on GitHub">std/sys/signals.blood ↗</a></div>

```blood sig
fn std.sys.Signals.try_recv(w: SignalWatcher) -> std.Option<Signal> fails { IoError }
```

One signal that already arrived, or `None` when none is pending. Never blocks.

<div class="ref-item" id="std-sys-Signals-wait" data-of="std.sys.Signals"><a class="ref-name" href="#std-sys-Signals-wait">std.sys.Signals.wait</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/signals.blood#L512" target="_blank" rel="noopener" title="std.sys.Signals.wait on GitHub">std/sys/signals.blood ↗</a></div>

```blood sig
fn std.sys.Signals.wait(w: SignalWatcher, timeout_ns: std.Option<u64>) -> std.Option<Signal> fails { IoError }
```

Suspends until one watched signal arrives or `timeout_ns` passes (`None` waits until one
does), and answers it, or `None` when the timeout passed or a signal ended the wait early.

</div>

<div class="ref-item" id="std-sys-Signals-TestControl"><a class="ref-name" href="#std-sys-Signals-TestControl">std.sys.Signals.TestControl</a><a class="ref-of" href="#of-std-sys-Signals-TestControl">3 operations</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/signals/test_layer.blood#L132" target="_blank" rel="noopener" title="std.sys.Signals.TestControl on GitHub">std/sys/signals/test_layer.blood ↗</a></div>

```blood sig
pub service std.sys.Signals.TestControl
```

Internal control service for `std.sys.Signals.Test` (no duplicate `std.sys.Signals` ops).
Call `std.sys.Signals.Test.{inject, open_count, is_watching}` rather than its ops directly;
list `std.sys.Signals.TestControl` in `needs { ... }` on helpers that drive test signals.

<div class="ref-members" id="of-std-sys-Signals-TestControl">

<p class="ref-sub">Operations</p>

<div class="ref-item" id="std-sys-Signals-TestControl-inject" data-of="std.sys.Signals.TestControl"><a class="ref-name" href="#std-sys-Signals-TestControl-inject">std.sys.Signals.TestControl.inject</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/signals/test_layer.blood#L136" target="_blank" rel="noopener" title="std.sys.Signals.TestControl.inject on GitHub">std/sys/signals/test_layer.blood ↗</a></div>

```blood sig
fn std.sys.Signals.TestControl.inject(sig: std.sys.Signal)
```

Raises `sig` for every open watcher that watches it. A raise while the signal is already
pending is coalesced, as a blocked signal is: the mask bit stays set and the queue keeps
one delivery.

<div class="ref-item" id="std-sys-Signals-TestControl-is_watching" data-of="std.sys.Signals.TestControl"><a class="ref-name" href="#std-sys-Signals-TestControl-is_watching">std.sys.Signals.TestControl.is_watching</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/signals/test_layer.blood#L140" target="_blank" rel="noopener" title="std.sys.Signals.TestControl.is_watching on GitHub">std/sys/signals/test_layer.blood ↗</a></div>

```blood sig
fn std.sys.Signals.TestControl.is_watching(sig: std.sys.Signal) -> bool
```

Whether any open watcher watches `sig`.

<div class="ref-item" id="std-sys-Signals-TestControl-open_count" data-of="std.sys.Signals.TestControl"><a class="ref-name" href="#std-sys-Signals-TestControl-open_count">std.sys.Signals.TestControl.open_count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/signals/test_layer.blood#L138" target="_blank" rel="noopener" title="std.sys.Signals.TestControl.open_count on GitHub">std/sys/signals/test_layer.blood ↗</a></div>

```blood sig
fn std.sys.Signals.TestControl.open_count() -> u64
```

How many watchers are still open.

</div>

<div class="ref-item" id="std-sys-SleepSys"><a class="ref-name" href="#std-sys-SleepSys">std.sys.SleepSys</a><a class="ref-of" href="#of-std-sys-SleepSys">1 operation</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys.blood#L42" target="_blank" rel="noopener" title="std.sys.SleepSys on GitHub">std/sys.blood ↗</a></div>

```blood sig
pub shareable extern service std.sys.SleepSys
```

The C call `std.sys.Clock.Live.sleep` makes: `usleep` (a `useconds_t`, so std asks for at
most half a second at a time), `0` or `-1` with `errno` set.
`shareable`: `usleep` is POSIX MT-Safe.

<div class="ref-members" id="of-std-sys-SleepSys">

<p class="ref-sub">Operations</p>

<div class="ref-item" id="std-sys-SleepSys-usleep" data-of="std.sys.SleepSys"><a class="ref-name" href="#std-sys-SleepSys-usleep">std.sys.SleepSys.usleep</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys.blood#L43" target="_blank" rel="noopener" title="std.sys.SleepSys.usleep on GitHub">std/sys.blood ↗</a></div>

```blood sig
fn std.sys.SleepSys.usleep(us: i32) -> i32 = "usleep"
```

</div>

<div class="ref-item" id="std-sys-Stdio"><a class="ref-name" href="#std-sys-Stdio">std.sys.Stdio</a><a class="ref-of" href="#of-std-sys-Stdio">8 operations, 3 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/host.blood#L169" target="_blank" rel="noopener" title="std.sys.Stdio on GitHub">std/sys/host.blood ↗</a></div>

```blood sig
pub shareable service std.sys.Stdio default std.sys.SystemStdio
```

The process's standard streams: input read in chunks, output written whole, and an error line
that cannot fail. A test provides its own layer to feed input or keep what was written.

<div class="ref-members" id="of-std-sys-Stdio">

<p class="ref-sub">Operations</p>

<div class="ref-item" id="std-sys-Stdio-eprintln" data-of="std.sys.Stdio"><a class="ref-name" href="#std-sys-Stdio-eprintln">std.sys.Stdio.eprintln</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/host.blood#L184" target="_blank" rel="noopener" title="std.sys.Stdio.eprintln on GitHub">std/sys/host.blood ↗</a></div>

```blood sig
fn std.sys.Stdio.eprintln(s: str)
```

Writes `s` and a newline to standard error in one write; a failed write is dropped.

<div class="ref-item" id="std-sys-Stdio-is_tty" data-of="std.sys.Stdio"><a class="ref-name" href="#std-sys-Stdio-is_tty">std.sys.Stdio.is_tty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/host.blood#L186" target="_blank" rel="noopener" title="std.sys.Stdio.is_tty on GitHub">std/sys/host.blood ↗</a></div>

```blood sig
fn std.sys.Stdio.is_tty(fd: i32) -> bool
```

Whether descriptor `fd` (`0` stdin, `1` stdout, `2` stderr) refers to a terminal (`isatty(3)`).

<div class="ref-item" id="std-sys-Stdio-read_in" data-of="std.sys.Stdio"><a class="ref-name" href="#std-sys-Stdio-read_in">std.sys.Stdio.read_in</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/host.blood#L172" target="_blank" rel="noopener" title="std.sys.Stdio.read_in on GitHub">std/sys/host.blood ↗</a></div>

```blood sig
fn std.sys.Stdio.read_in(mut into: std.bytes.Bytes) -> u64 fails { IoError }
```

Reads once from standard input onto the end of `into`: how many bytes landed, `0` at end
of input. A failure names `"<stdin>"`.

<div class="ref-item" id="std-sys-Stdio-read_in_max" data-of="std.sys.Stdio"><a class="ref-name" href="#std-sys-Stdio-read_in_max">std.sys.Stdio.read_in_max</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/host.blood#L206" target="_blank" rel="noopener" title="std.sys.Stdio.read_in_max on GitHub">std/sys/host.blood ↗</a></div>

```blood sig
fn std.sys.Stdio.read_in_max(mut _into: std.bytes.Bytes, _max_bytes: u64) -> u64 fails { IoError }
```

Reads once from standard input onto the end of `into`, appending at most `max_bytes` bytes
even when `into` holds more spare capacity. When `max_bytes == 0`, returns `0` immediately
without reserving capacity or issuing a read (pass `max_bytes > 0` to distinguish a zero cap
from end of input). On [`std.sys.SystemStdio`](std-sys.html#std-sys-SystemStdio) for POSIX/WASM, the single read requests
`min(max_bytes, max(spare, std.sys.READ_SPARE), std.os.IO_MAX)` bytes (never reserving an
unbounded `max_bytes` upfront and never consuming more than `max_bytes` from a non-seekable
stream), reuses existing spare capacity without allocating when it already covers the
request, retries `EINTR`, and leaves `into`'s length and existing bytes unchanged on EOF or
error (capacity may have grown). On Windows, redirected handles request at most
`min(max_bytes, std.sys.READ_SPARE)` bytes (delivering partial bytes on `ERROR_MORE_DATA`
and avoiding zero-filling large spare tails); interactive consoles decode UTF-16 via
`ReadConsoleW` under a dedicated console lock, fetching at most `(max_bytes - 1) / 3` code
units (plus 1 trailing low surrogate when needed) for `max_bytes >= 4` and reading at the
granularity of one Unicode scalar for `1 <= max_bytes <= 3` while buffering the remaining
`0..=3` UTF-8 bytes in a per-process spill slot keyed by the console handle so subsequent
`read_in` or `read_in_max` calls never lose bytes or exceed `max_bytes`. A failure names
`"<stdin>"`. Layers that do not override this op fail `std.os.ENOTSUP` naming `"<stdin>"`
(even when `max_bytes == 0`) rather than calling [`std.sys.Stdio.read_in`](std-sys.html#std-sys-Stdio-read_in) and truncating,
which would discard unread bytes from a non-seekable stream.

<div class="ref-item" id="std-sys-Stdio-write_err_bytes" data-of="std.sys.Stdio"><a class="ref-name" href="#std-sys-Stdio-write_err_bytes">std.sys.Stdio.write_err_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/host.blood#L182" target="_blank" rel="noopener" title="std.sys.Stdio.write_err_bytes on GitHub">std/sys/host.blood ↗</a></div>

```blood sig
fn std.sys.Stdio.write_err_bytes(bytes: [u8]) fails { IoError }
```

Writes all of `bytes` to standard error. A failure names `"<stderr>"`.

<div class="ref-item" id="std-sys-Stdio-write_err_bytes_no_sigpipe" data-of="std.sys.Stdio"><a class="ref-name" href="#std-sys-Stdio-write_err_bytes_no_sigpipe">std.sys.Stdio.write_err_bytes_no_sigpipe</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/host.blood#L255" target="_blank" rel="noopener" title="std.sys.Stdio.write_err_bytes_no_sigpipe on GitHub">std/sys/host.blood ↗</a></div>

```blood sig
fn std.sys.Stdio.write_err_bytes_no_sigpipe(bytes: [u8]) fails { IoError }
```

Writes all of `bytes` to standard error without letting a closed stderr pipe kill the
process via `SIGPIPE` when `SIGPIPE` is at `SIG_DFL` (Blood's startup default).

On [`std.sys.SystemStdio`](std-sys.html#std-sys-SystemStdio), empty `bytes` returns immediately without calling into the OS;
Linux blocks `SIGPIPE` on only the calling thread via `pthread_sigmask` around the write
to descriptor `2`, drains a resulting broken-pipe signal via zero-timeout `sigtimedwait`
(preserving a `SIGPIPE` that was already blocked and pending on entry), and unblocks
`SIGPIPE` only if it started unblocked and draining succeeded; macOS acquires a
process-wide refcounted `F_SETNOSIGPIPE` guard on stderr's
open file description (fd `2`) under `SIG_TBL_LOCK` (`RtRoot[ROOT_SIGNALS_TABLE]`),
releasing the lock before writing and restoring `0` when the last concurrent caller exits
if the `0 -> 1` caller observed it clear, propagating any `fcntl` error before writing;
Windows and WebAssembly have no `SIGPIPE` and write directly. Because macOS tracks fd `1`
and fd `2` in separate refcount slots, this assumes fd `2` is not concurrently swapped via
`dup2` and does not share an open file description with fd `1` (such as `2>&1`), where the
first owning slot to exit can restore `0` while a concurrent write on the other descriptor
is still in flight.

Layers that do not override this op delegate to [`std.sys.Stdio.write_err_bytes`](std-sys.html#std-sys-Stdio-write_err_bytes) without
touching descriptor `2` or the thread's signal mask. A failure names `"<stderr>"`.

<div class="ref-item" id="std-sys-Stdio-write_out" data-of="std.sys.Stdio"><a class="ref-name" href="#std-sys-Stdio-write_out">std.sys.Stdio.write_out</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/host.blood#L174" target="_blank" rel="noopener" title="std.sys.Stdio.write_out on GitHub">std/sys/host.blood ↗</a></div>

```blood sig
fn std.sys.Stdio.write_out(bytes: [u8]) fails { IoError }
```

Writes all of `bytes` to standard output. A failure names `"<stdout>"`.

<div class="ref-item" id="std-sys-Stdio-write_out_no_sigpipe" data-of="std.sys.Stdio"><a class="ref-name" href="#std-sys-Stdio-write_out_no_sigpipe">std.sys.Stdio.write_out_no_sigpipe</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/host.blood#L232" target="_blank" rel="noopener" title="std.sys.Stdio.write_out_no_sigpipe on GitHub">std/sys/host.blood ↗</a></div>

```blood sig
fn std.sys.Stdio.write_out_no_sigpipe(bytes: [u8]) fails { IoError }
```

Writes all of `bytes` to standard output without letting a closed stdout pipe kill the
process via `SIGPIPE` when `SIGPIPE` is at `SIG_DFL` (Blood's startup default).

On [`std.sys.SystemStdio`](std-sys.html#std-sys-SystemStdio), empty `bytes` returns immediately without calling into the OS,
and any failure names `"<stdout>"`. Linux blocks `SIGPIPE` on only the calling thread via
`pthread_sigmask` around the write to descriptor `1`, drains a resulting broken-pipe signal
via zero-timeout `sigtimedwait` (preserving a `SIGPIPE` that was already blocked and
pending on entry), and unblocks `SIGPIPE` only if it started unblocked and draining
succeeded; macOS acquires a process-wide refcounted `F_SETNOSIGPIPE` guard on stdout's
open file description (fd `1`) under `SIG_TBL_LOCK` (`RtRoot[ROOT_SIGNALS_TABLE]`),
releasing the lock before writing and restoring `0` when the last concurrent caller exits
if the `0 -> 1` caller observed it clear, propagating any `fcntl` error before writing;
Windows and WebAssembly have no `SIGPIPE` and write directly. Because macOS tracks fd `1`
and fd `2` in separate refcount slots, this assumes fd `1` is not concurrently swapped via
`dup2` and does not share an open file description with fd `2` (such as `2>&1`), where the
first owning slot to exit can restore `0` while a concurrent write on the other descriptor
is still in flight.

Layers inheriting the default body (neither overriding this op nor forwarding it with `..`)
delegate directly to [`std.sys.Stdio.write_out`](std-sys.html#std-sys-Stdio-write_out): the default body performs no descriptor
`1` or signal-mask operations of its own and propagates any `IoError` from `write_out`
unchanged. Forwarding wrappers using `..` without overriding this op forward it to the
captured `Stdio` provider, bypassing any `write_out` override on the wrapper.

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-sys-Stdio-read_all_bytes" data-of="std.sys.Stdio"><a class="ref-name" href="#std-sys-Stdio-read_all_bytes">std.sys.Stdio.read_all_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/host.blood#L456" target="_blank" rel="noopener" title="std.sys.Stdio.read_all_bytes on GitHub">std/sys/host.blood ↗</a></div>

```blood sig
pub fn std.sys.Stdio.read_all_bytes(cap: u64) -> std.bytes.Bytes needs { std.sys.Stdio } fails { std.sys.IoError }
```

Reads standard input to its end into one `Bytes`, failing `Invalid` naming `"<stdin>"` once
more than `cap` bytes are available.

Calls [`std.sys.Stdio.read_in_max`](std-sys.html#std-sys-Stdio-read_in_max) so both storage growth and bytes consumed before refusal
stay bounded: the returned buffer starts at `min(cap, std.sys.READ_SPARE)` bytes and grows
geometrically without exceeding `cap` in retained capacity (allocating a fresh `cap`-byte
buffer on the final clamped step when doubling would exceed `cap`, so retained capacity is at
most `cap` plus the separate 1-byte probe buffer, while the transient peak during that final
copy briefly holds both the old buffer and the new `cap`-byte buffer — approaching `2 * cap`
bytes before allocator rounding, as on a copying `realloc`). Once `cap` bytes have been read a
separate 1-byte probe reads at most 1 additional byte to distinguish exact-cap EOF from
overflow, leaving every byte past `cap + 1` unread on the stream. `cap == 0` probes 1 byte and
returns an empty zero-capacity `Bytes` on EOF; `std.u64.MAX` reads to EOF without overflow or
huge upfront allocation. Layers that do not override `read_in_max` fail `std.os.ENOTSUP`
naming `"<stdin>"`.

<div class="ref-item" id="std-sys-Stdio-stdin_stat" data-of="std.sys.Stdio"><a class="ref-name" href="#std-sys-Stdio-stdin_stat">std.sys.Stdio.stdin_stat</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/host.blood#L536" target="_blank" rel="noopener" title="std.sys.Stdio.stdin_stat on GitHub">std/sys/host.blood ↗</a></div>

```blood sig
pub fn std.sys.Stdio.stdin_stat() -> Option<std.sys.Stat> needs { std.sys.Fs }
```

Inspect descriptor 0 through the active Fs layer, leaving stdin open.

<div class="ref-item" id="std-sys-Stdio-write_out_or_broken_pipe" data-of="std.sys.Stdio"><a class="ref-name" href="#std-sys-Stdio-write_out_or_broken_pipe">std.sys.Stdio.write_out_or_broken_pipe</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/host.blood#L514" target="_blank" rel="noopener" title="std.sys.Stdio.write_out_or_broken_pipe on GitHub">std/sys/host.blood ↗</a></div>

```blood sig
pub fn std.sys.Stdio.write_out_or_broken_pipe(bytes: [u8]) -> bool needs { std.sys.Stdio } fails { std.sys.IoError }
```

Writes `bytes` to standard output, returning `false` only for `std.sys.IoKind.BrokenPipe`
(how the system layer reports `EPIPE`); any other `IoError` propagates with its kind and path.

Unlike [`std.sys.Stdio.write_out_no_sigpipe`](std-sys.html#std-sys-Stdio-write_out_no_sigpipe) and [`std.sys.Stdio.write_err_bytes_no_sigpipe`](std-sys.html#std-sys-Stdio-write_err_bytes_no_sigpipe),
`write_out` on `SystemStdio` does not suppress `SIGPIPE`, and Blood does not alter its
inherited disposition at startup (defaulting to `SIG_DFL` unless inherited as `SIG_IGN`). On
POSIX, when `SIGPIPE` has its default disposition, call `std.sys.Process.ignore_sigpipe()`
(on the native `std.sys.SystemProcess` layer) or hold `std.sys.ignore_sigpipe_scoped()` before
writing to a pipe so a closed reader yields `EPIPE` (`false`) instead of terminating the
process, or call [`std.sys.Stdio.write_out_no_sigpipe`](std-sys.html#std-sys-Stdio-write_out_no_sigpipe) directly and handle
`std.sys.IoKind.BrokenPipe`.

</div>

<div class="ref-item" id="std-sys-Threads"><a class="ref-name" href="#std-sys-Threads">std.sys.Threads</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/thread.blood#L41" target="_blank" rel="noopener" title="std.sys.Threads on GitHub">std/sys/thread.blood ↗</a></div>

```blood sig
pub shareable service Threads default Threads.Live
```

Capability to spawn dedicated, joinable OS threads outside `std.tasks.PoolTasks`.

Sealed: `spawn_raw` is `priv`, so external packages cannot call, override, or forward it.
An external layer implementing `Threads` inherits the default body and denies spawns that reach
it with `IoKind.Denied` (after `Thread.spawn`'s Wasm/VM check, option validation, and
argument-slot allocation).

<div class="ref-item" id="std-sys-TlsRoots"><a class="ref-name" href="#std-sys-TlsRoots">std.sys.TlsRoots</a><a class="ref-of" href="#of-std-sys-TlsRoots">1 operation</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/tls_roots.blood#L34" target="_blank" rel="noopener" title="std.sys.TlsRoots on GitHub">std/sys/tls_roots.blood ↗</a></div>

```blood sig
pub shareable service std.sys.TlsRoots default std.sys.TlsRoots.Live
```

Host TLS trust anchor lookup. Production code wires `std.sys.TlsRoots.Live` (included in
`std.sys.Host`); tests wire `std.sys.TlsRoots.Empty` or `std.sys.TlsRoots.Test`.

<div class="ref-members" id="of-std-sys-TlsRoots">

<p class="ref-sub">Operations</p>

<div class="ref-item" id="std-sys-TlsRoots-system_roots" data-of="std.sys.TlsRoots"><a class="ref-name" href="#std-sys-TlsRoots-system_roots">std.sys.TlsRoots.system_roots</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/tls_roots.blood#L36" target="_blank" rel="noopener" title="std.sys.TlsRoots.system_roots on GitHub">std/sys/tls_roots.blood ↗</a></div>

```blood sig
fn std.sys.TlsRoots.system_roots() -> RootSource fails { IoError }
```

Loads the machine's trusted root certificates as PEM bytes or DER blobs.

</div>

<div class="ref-item" id="std-sys-Tty"><a class="ref-name" href="#std-sys-Tty">std.sys.Tty</a><a class="ref-of" href="#of-std-sys-Tty">3 operations, 1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/host.blood#L645" target="_blank" rel="noopener" title="std.sys.Tty on GitHub">std/sys/host.blood ↗</a></div>

```blood sig
pub service std.sys.Tty default std.sys.Tty.Live
```

The terminal open as a descriptor: its size, and raw mode in and out. A descriptor that is
no terminal fails `Other` with `ENOTTY` (or `ENODEV` for `/dev/null` on Darwin); negative
descriptors fail `EBADF`, and WebAssembly fails `ENOSYS`.

<div class="ref-members" id="of-std-sys-Tty">

<p class="ref-sub">Operations</p>

<div class="ref-item" id="std-sys-Tty-raw_mode" data-of="std.sys.Tty"><a class="ref-name" href="#std-sys-Tty-raw_mode">std.sys.Tty.raw_mode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/host.blood#L662" target="_blank" rel="noopener" title="std.sys.Tty.raw_mode on GitHub">std/sys/host.blood ↗</a></div>

```blood sig
fn std.sys.Tty.raw_mode(fd: std.os.Fd) -> TtyMode fails { IoError }
```

Puts `fd` in raw mode: bytes arrive one at a time, unechoed and unedited. Uses
`TCGETS`/`TCSETSF` (`cfmakeraw` bits) on Linux, `cfmakeraw` + `tcsetattr(TCSAFLUSH)` on
macOS, and Win32 `GetConsoleMode`/`SetConsoleMode` on Windows (input console handles only;
console output handles fail `ENOTTY`, and write-only console handles without read access
fail `IoKind.Denied`, translated from `EACCES` via `win_tty_console_mode`), clearing
`ENABLE_PROCESSED_INPUT | ENABLE_LINE_INPUT | ENABLE_ECHO_INPUT` and setting
`ENABLE_VIRTUAL_TERMINAL_INPUT` (retrying without `ENABLE_VIRTUAL_TERMINAL_INPUT` if
`SetConsoleMode` returns `ERROR_INVALID_PARAMETER` on a legacy console, and best-effort
restoring the prior mode on failure); fails `Other` with `ENOSYS` on Wasm. Returns the mode
it replaced, for `restore`.

<div class="ref-item" id="std-sys-Tty-restore" data-of="std.sys.Tty"><a class="ref-name" href="#std-sys-Tty-restore">std.sys.Tty.restore</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/host.blood#L665" target="_blank" rel="noopener" title="std.sys.Tty.restore on GitHub">std/sys/host.blood ↗</a></div>

```blood sig
fn std.sys.Tty.restore(fd: std.os.Fd, mode: TtyMode) fails { IoError }
```

Puts back a mode `raw_mode` returned. On Windows, write-only console handles without read
access fail `IoKind.Denied` (translated from `EACCES` via `win_tty_console_mode`).

<div class="ref-item" id="std-sys-Tty-winsize" data-of="std.sys.Tty"><a class="ref-name" href="#std-sys-Tty-winsize">std.sys.Tty.winsize</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/host.blood#L651" target="_blank" rel="noopener" title="std.sys.Tty.winsize on GitHub">std/sys/host.blood ↗</a></div>

```blood sig
fn std.sys.Tty.winsize(fd: std.os.Fd) -> Winsize fails { IoError }
```

Returns the terminal's visible size in cells (and pixels when available; `0` on Windows).
Uses `TIOCGWINSZ` on POSIX and Win32 `GetConsoleScreenBufferInfo` (`srWindow`) on
Windows (console output handles are queried directly; validated console input handles
query `CONOUT$`; console handles without read access fail `IoKind.Denied`, translated from
`EACCES` by `io_of`); fails `Other` with `ENOSYS` on Wasm.

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-sys-Tty-prompt_no_echo" data-of="std.sys.Tty"><a class="ref-name" href="#std-sys-Tty-prompt_no_echo">std.sys.Tty.prompt_no_echo</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/host.blood#L1026" target="_blank" rel="noopener" title="std.sys.Tty.prompt_no_echo on GitHub">std/sys/host.blood ↗</a></div>

```blood sig
pub fn std.sys.Tty.prompt_no_echo(prompt: str, max_bytes: u64) -> std.bytes.Bytes needs { std.sys.Stdio, std.sys.Tty } fails { std.sys.IoError }
```

Switches standard input (descriptor `0`) into raw mode via `std.sys.Tty`, writes non-empty
`prompt` to standard error, and reads one unechoed line of at most `max_bytes` bytes (excluding
the terminating `\r`, `\n`, or `\r\n`). Keep `prompt` single-line (or use explicit `\r\n`), as
raw mode disables `OPOST` on POSIX.

Always restores the previous terminal mode before returning (including on error, EOF, Ctrl-C,
Ctrl-D, or over-length input) and writes a trailing `\n` to standard error only after cooked
mode is restored. Stderr writes go through [`std.sys.Stdio.write_err_bytes_no_sigpipe`](std-sys.html#std-sys-Stdio-write_err_bytes_no_sigpipe) so
[`std.sys.SystemStdio`](std-sys.html#std-sys-SystemStdio) prevents a closed stderr pipe from killing the process while stdin is
raw (blocking `SIGPIPE` on the calling thread on Linux, and acquiring the process-wide
refcounted `F_SETNOSIGPIPE` guard on fd `2` on macOS, assuming fd `2` is not concurrently
swapped via `dup2`), while non-system `Stdio` layers such as `Stdio.Capture` write directly
via `write_err_bytes` without touching descriptor `2` or the thread's signal mask. Fails with `raw_mode`'s error
(typically `ENOTTY`, leaving stderr untouched) when
stdin is not a terminal; `IoKind.Other { code: EINTR }` on Ctrl-C (`0x03`);
`IoKind.UnexpectedEof` on Ctrl-D (`0x04`) or EOF; and `IoKind.Invalid` if input exceeds
`max_bytes` (staying in raw mode to discard remaining bytes until `\r` or `\n` before restoring
so trailing characters are never echoed). Backspace (`0x7f`/`0x08`) deletes one UTF-8 scalar
value (no-op when empty or after overflow). Any input already buffered in the same read past the
first `\r` or `\n` is discarded; POSIX `TCSETSF`/`TCSAFLUSH` also flushes queued unread
type-ahead on `raw_mode` and `restore`, whereas Windows `SetConsoleMode` does not flush unread
console input (so a `\r\n` split across two reads on Windows may leave a leading `\n` for a
subsequent prompt). Scratch buffers, replaced growth buffers, erased bytes, and aborted results
are zeroized; the caller should zeroize the returned `Bytes` after use.

</div>

<div class="ref-item" id="std-sys-Unix"><a class="ref-name" href="#std-sys-Unix">std.sys.Unix</a><a class="ref-of" href="#of-std-sys-Unix">7 operations</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/unix.blood#L18" target="_blank" rel="noopener" title="std.sys.Unix on GitHub">std/sys/unix.blood ↗</a></div>

```blood sig
pub service std.sys.Unix default std.sys.Unix.Live
```

Unix-domain stream sockets named by a filesystem path. Every returned socket is non-inheritable
(and carries `SO_NOSIGPIPE` on Darwin; `std.sys.Net` sends pass `MSG_NOSIGNAL` on Linux), so a
write to a closed peer fails `BrokenPipe` instead of raising `SIGPIPE`. Failures carry the path
they named (`NotFound` for a missing endpoint, `Invalid` for an empty or NUL-containing path,
`Other { ENAMETOOLONG }` past `std.os.UNIX_PATH_MAX`), and a non-blocking socket with nothing
ready fails `WouldBlock`.

<div class="ref-members" id="of-std-sys-Unix">

<p class="ref-sub">Operations</p>

<div class="ref-item" id="std-sys-Unix-accept" data-of="std.sys.Unix"><a class="ref-name" href="#std-sys-Unix-accept">std.sys.Unix.accept</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/unix.blood#L31" target="_blank" rel="noopener" title="std.sys.Unix.accept on GitHub">std/sys/unix.blood ↗</a></div>

```blood sig
fn std.sys.Unix.accept(listener: std.os.Fd) -> std.os.Fd from {} fails { IoError }
```

The next connection on `listener`, waiting for one unless `listener` is non-blocking.

<div class="ref-item" id="std-sys-Unix-connect" data-of="std.sys.Unix"><a class="ref-name" href="#std-sys-Unix-connect">std.sys.Unix.connect</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/unix.blood#L29" target="_blank" rel="noopener" title="std.sys.Unix.connect on GitHub">std/sys/unix.blood ↗</a></div>

```blood sig
fn std.sys.Unix.connect(path: str) -> std.os.Fd from {} fails { IoError }
```

Connects to the listener at `path`. Fails `NotFound` when there's no file, `Denied` without
permission, and `Other { code: ECONNREFUSED }` when nothing listens on it.

<div class="ref-item" id="std-sys-Unix-listen" data-of="std.sys.Unix"><a class="ref-name" href="#std-sys-Unix-listen">std.sys.Unix.listen</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/unix.blood#L21" target="_blank" rel="noopener" title="std.sys.Unix.listen on GitHub">std/sys/unix.blood ↗</a></div>

```blood sig
fn std.sys.Unix.listen(path: str, backlog: i32) -> std.os.Fd from {} fails { IoError }
```

A listener bound to `path` with `backlog`. Never unlinks: an existing entry fails
`EADDRINUSE`, and the caller removes `path` once the listener is closed.

<div class="ref-item" id="std-sys-Unix-listen_with_mode" data-of="std.sys.Unix"><a class="ref-name" href="#std-sys-Unix-listen_with_mode">std.sys.Unix.listen_with_mode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/unix.blood#L26" target="_blank" rel="noopener" title="std.sys.Unix.listen_with_mode on GitHub">std/sys/unix.blood ↗</a></div>

```blood sig
fn std.sys.Unix.listen_with_mode(path: str, backlog: i32, mode: u32) -> std.os.Fd from {} fails { IoError }
```

Like `listen`, but publishes the listening socket at `path` atomically with exact POSIX
permission bits `mode & 0o777`, independent of the process `umask` and without a
pre-chmod or symlink-swap window. Never unlinks or overwrites an existing entry
(`EADDRINUSE`), and the caller removes `path` once the listener is closed.

<div class="ref-item" id="std-sys-Unix-pair" data-of="std.sys.Unix"><a class="ref-name" href="#std-sys-Unix-pair">std.sys.Unix.pair</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/unix.blood#L33" target="_blank" rel="noopener" title="std.sys.Unix.pair on GitHub">std/sys/unix.blood ↗</a></div>

```blood sig
fn std.sys.Unix.pair() -> (std.os.Fd, std.os.Fd) from {} fails { IoError }
```

An unnamed pair of connected Unix-domain stream sockets (`socketpair(2)`).

<div class="ref-item" id="std-sys-Unix-pair_nonblocking" data-of="std.sys.Unix"><a class="ref-name" href="#std-sys-Unix-pair_nonblocking">std.sys.Unix.pair_nonblocking</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/unix.blood#L36" target="_blank" rel="noopener" title="std.sys.Unix.pair_nonblocking on GitHub">std/sys/unix.blood ↗</a></div>

```blood sig
fn std.sys.Unix.pair_nonblocking() -> (std.os.Fd, std.os.Fd) from {} fails { IoError }
```

Non-blocking variant of `pair`: both ends start with `O_NONBLOCK` set (`SOCK_NONBLOCK` on
Linux, `O_NONBLOCK` on Darwin), so reads or writes with nothing ready fail `WouldBlock`.

<div class="ref-item" id="std-sys-Unix-peer" data-of="std.sys.Unix"><a class="ref-name" href="#std-sys-Unix-peer">std.sys.Unix.peer</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/unix.blood#L39" target="_blank" rel="noopener" title="std.sys.Unix.peer on GitHub">std/sys/unix.blood ↗</a></div>

```blood sig
fn std.sys.Unix.peer(fd: std.os.Fd) -> std.os.UnixPeer fails { IoError }
```

The effective uid and gid (and, on Linux, the PID) of the process at the other end of
connected `fd`, as the kernel reports them. An unconnected socket fails `ENOTCONN`.

</div>


## Service bundles

<div class="ref-item" id="std-sys-Host"><a class="ref-name" href="#std-sys-Host">std.sys.Host</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/host.blood#L1136" target="_blank" rel="noopener" title="std.sys.Host on GitHub">std/sys/host.blood ↗</a></div>

```blood sig
pub layer std.sys.Host
```

Every machine layer std has, as one provider: what a `main`, a test or a driver entry
provides so the code under it may name any of `Fs`, `Clock`, `Process`, `Net`, `Unix`,
`Dns`, `Poll`, `Signals`, `Env`, `Stdio`, `Tty`, `Random` and `TlsRoots`. Name a new host
layer `Service.Live`; the four `System*` names are older.


## Layers

<div class="ref-item" id="std-sys-Caps-Denied"><a class="ref-name" href="#std-sys-Caps-Denied">std.sys.Caps.Denied</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/caps.blood#L306" target="_blank" rel="noopener" title="std.sys.Caps.Denied on GitHub">std/sys/caps.blood ↗</a></div>

```blood sig
pub layer std.sys.Caps.Denied: std.sys.Caps
```

Test layer returning `Denied` for every capability (forces seccomp/policy-denied fallback paths).

<div class="ref-item" id="std-sys-Caps-Empty"><a class="ref-name" href="#std-sys-Caps-Empty">std.sys.Caps.Empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/caps.blood#L298" target="_blank" rel="noopener" title="std.sys.Caps.Empty on GitHub">std/sys/caps.blood ↗</a></div>

```blood sig
pub layer std.sys.Caps.Empty: std.sys.Caps
```

Test layer returning `No` for every capability (forces unavailable fallback paths).

<div class="ref-item" id="std-sys-Caps-Live"><a class="ref-name" href="#std-sys-Caps-Live">std.sys.Caps.Live</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/caps.blood#L293" target="_blank" rel="noopener" title="std.sys.Caps.Live on GitHub">std/sys/caps.blood ↗</a></div>

```blood sig
pub layer std.sys.Caps.Live: std.sys.Caps needs { std.os.Libc }
```

Live host probe layer. Requires [`std.os.Libc`](std-os.html#std-os-Libc) (`.Ffi` capability) so pure `caps: []`
packages cannot wire host `syscall`/`dlsym` probes without explicit authority (`Cap.Caps`
is a derived bit, widened one-way from `Cap.Ffi` by `widen_derived_caps`). Each `query` runs its
probe directly; call [`std.sys.caps_snapshot`](std-sys.html#std-sys-caps_snapshot) once at startup rather than in a hot loop.

<div class="ref-item" id="std-sys-Clock-Live"><a class="ref-name" href="#std-sys-Clock-Live">std.sys.Clock.Live</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys.blood#L88" target="_blank" rel="noopener" title="std.sys.Clock.Live on GitHub">std/sys.blood ↗</a></div>

```blood sig
pub layer std.sys.Clock.Live: std.sys.Clock
```

The machine's clocks, on every backend but Metal. `zone_offset` uses a dynamic timezone
lookup on Windows and `TZ` / `/etc/localtime` through `localtime_r` on POSIX; an instant it
can't convert fails `IoError` rather than reading as UTC. `sleep` uses a high-resolution
waitable timer on Windows (falling back to `Sleep`) and bounded `usleep` calls on POSIX; a
signal only ends the current call, not the sleep. On non-WASM targets, native sleeps bracket
the wait with `std.rt.enter_blocking(.Syscall)` / `exit_blocking` (fixing the monotonic
deadline before handoff and subtracting handoff latency first) and slice long sleeps to
`std.rt.pool_host_wait_slice_ns()`, calling `std.rt.pool_block_hint()` after each partial slice
so queued work cannot strand when no rescue thread is running.

On Wasm every operation calls wasi-libc, so using one needs it on the link line. Without it, as
on `wasm32-unknown-unknown`, the link fails on an undefined symbol (`__wasi_clock_time_get` for
`now` and `wall`); provide your own layer over the host's time instead ([`std.sys.Clock`](std-sys.html#std-sys-Clock)).

<div class="ref-item" id="std-sys-Dns-Live"><a class="ref-name" href="#std-sys-Dns-Live">std.sys.Dns.Live</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/dns.blood#L313" target="_blank" rel="noopener" title="std.sys.Dns.Live on GitHub">std/sys/dns.blood ↗</a></div>

```blood sig
pub layer std.sys.Dns.Live: std.sys.Dns
```

The machine's resolver via `getaddrinfo`. Calls `std.sys.wsa_ensure()` first on Windows and
frees the `addrinfo` list via `freeaddrinfo` on every exit path once `getaddrinfo` succeeds.
Brackets `getaddrinfo` with `std.rt.enter_blocking` / `std.rt.exit_blocking` on non-Wasm
targets so blocking DNS calls release their `PoolTasks` runnable slot.

<div class="ref-item" id="std-sys-Dns-Memory"><a class="ref-name" href="#std-sys-Dns-Memory">std.sys.Dns.Memory</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/dns.blood#L501" target="_blank" rel="noopener" title="std.sys.Dns.Memory on GitHub">std/sys/dns.blood ↗</a></div>

```blood sig
pub layer std.sys.Dns.Memory: std.sys.Dns, std.sys.DnsTable
```

Pure in-memory `std.sys.Dns` and `std.sys.DnsTable` for offline deterministic unit tests.
Provide `std.sys.Dns.Memory` alone — each `provide` owns a fresh table shared by `std.sys.Dns`
and `std.sys.DnsTable`, released automatically when the scope ends. Host names are validated
with `dns_validate_host` and matched ASCII case-insensitively. For custom resolver tests over a
separately seeded table, provide `std.sys.Dns.Memory` on the outside and a narrower
`std.sys.Dns` wrapper inside it (forwarding `std.sys.DnsTable` or outer `std.sys.Dns`).

<div class="ref-item" id="std-sys-Env-Empty"><a class="ref-name" href="#std-sys-Env-Empty">std.sys.Env.Empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/env.blood#L511" target="_blank" rel="noopener" title="std.sys.Env.Empty on GitHub">std/sys/env.blood ↗</a></div>

```blood sig
pub layer std.sys.Env.Empty: std.sys.Env
```

An empty, zero-allocation immutable [`std.sys.Env`](std-sys.html#std-sys-Env) with no variables, no arguments, and an
empty host name.

<div class="ref-item" id="std-sys-Env-Fixed"><a class="ref-name" href="#std-sys-Env-Fixed">std.sys.Env.Fixed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/env.blood#L500" target="_blank" rel="noopener" title="std.sys.Env.Fixed on GitHub">std/sys/env.blood ↗</a></div>

```blood sig
pub layer std.sys.Env.Fixed(move map: std.sys.EnvMap): std.sys.Env
```

An immutable [`std.sys.Env`](std-sys.html#std-sys-Env) served from `map`, with no arguments and an empty host name.

<div class="ref-item" id="std-sys-Env-Overlay"><a class="ref-name" href="#std-sys-Env-Overlay">std.sys.Env.Overlay</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/env.blood#L524" target="_blank" rel="noopener" title="std.sys.Env.Overlay on GitHub">std/sys/env.blood ↗</a></div>

```blood sig
pub layer std.sys.Env.Overlay(move patch: std.sys.EnvPatch): std.sys.Env needs { std.sys.Env }
```

Layers `patch` over the enclosing [`std.sys.Env`](std-sys.html#std-sys-Env) using [`std.sys.EnvCase.host`](std-sys.html#std-sys-EnvCase-host) without
mutating process state. Single-key lookups scan `patch` in reverse in O(ops) before querying
the outer layer; `arg`, `arg0_bytes`, `arg_bytes`, and `hostname` delegate directly to the
outer layer.

<div class="ref-item" id="std-sys-Env-Snapshot"><a class="ref-name" href="#std-sys-Env-Snapshot">std.sys.Env.Snapshot</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/host.blood#L122" target="_blank" rel="noopener" title="std.sys.Env.Snapshot on GitHub">std/sys/host.blood ↗</a></div>

```blood sig
pub layer std.sys.Env.Snapshot: std.sys.Env
```

The machine's environment read from one immutable snapshot, the way Go's `syscall.Getenv`
reads the copy the runtime took at startup: on every host `var`, `var_bytes`, and `vars_bytes`
read the snapshot the first lookup published (`std.rt.env_snapshot_var`,
`std.rt.env_snapshot_var_bytes`, `std.rt.env_snapshot_entries_bytes`) — `environ` on
POSIX, `GetEnvironmentStringsW` decoded as WTF-8 with ASCII case-folding on Windows — so it
never calls libc `getenv` or `GetEnvironmentVariableW` after capture, a later `setenv` neither
races nor shows in a lookup, and a forked child sees its parent's copy. Arguments and
`hostname` are `SystemEnv`'s. `SystemEnv` stays live until in-process `host_setenv` callers are
removed.

<div class="ref-item" id="std-sys-HostTelemetry-Live"><a class="ref-name" href="#std-sys-HostTelemetry-Live">std.sys.HostTelemetry.Live</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/telemetry.blood#L78" target="_blank" rel="noopener" title="std.sys.HostTelemetry.Live on GitHub">std/sys/telemetry.blood ↗</a></div>

```blood sig
pub layer std.sys.HostTelemetry.Live: std.sys.HostTelemetry needs { std.os.Libc }
```

The machine's telemetry. Requires [`std.os.Libc`](std-os.html#std-os-Libc) (`.Ffi`), so a `caps: []` package cannot
wire host procfs, cgroupfs or `sysctl` reads without explicit authority.

<div class="ref-item" id="std-sys-Net-Live"><a class="ref-name" href="#std-sys-Net-Live">std.sys.Net.Live</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/net.blood#L636" target="_blank" rel="noopener" title="std.sys.Net.Live on GitHub">std/sys/net.blood ↗</a></div>

```blood sig
pub layer std.sys.Net.Live: std.sys.Net
```

The machine's sockets, through `std.os.Libc` on POSIX and Winsock2 on Windows; every call
retries `EINTR`.

A call that waits for its peer stops when its task's scope is cancelled, and fails
`Other { code: std.os.ECANCELED }`; in a `defer` it waits as long as it takes. What is ready is still
delivered: a cancelled task can take a waiting message and fill free buffer space, so a `send` may have
written part of its bytes. In a scope that is already cancelled a call still waits up to 20 ms before it
fails. Waits are checked in growing slices (an eighth of the time waited, 20 to 250 ms), so a call that
has waited 2 s or more may notice a cancel up to 250 ms late. The descriptor stays open and blocking,
and a `connect_fd` leaves its handshake under way.

A cancel does not end an `accept` whose connection went to another process, to a task outside any
scope, or to one that uses another descriptor of the same listener; an `accept` on a descriptor above
1,048,575; a `recv` from a pipe whose data another reader took; a send on a future macOS that refuses
`MSG_NBIO` (which falls back to a plain call under the blocking handoff); or a call on a socket whose
blocking mode the host refuses to tell. On POSIX, `accept` may fail `ENOMEM` if the 4 MiB turn table
cannot be mapped. On macOS, `accept` on an unconnected non-listening Unix stream socket may wait until
cancelled (or while a pool slice is active outside a scope). On Windows it ends no call that lost its
connection or data to any other task, and no `send` of up to 64 KiB that has already begun.

<div class="ref-item" id="std-sys-Poll-Live"><a class="ref-name" href="#std-sys-Poll-Live">std.sys.Poll.Live</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/poll.blood#L837" target="_blank" rel="noopener" title="std.sys.Poll.Live on GitHub">std/sys/poll.blood ↗</a></div>

```blood sig
pub layer std.sys.Poll.Live: std.sys.Poll
```

The machine's readiness queue. See [`std.sys.Poll`](std-sys.html#std-sys-Poll).

<div class="ref-item" id="std-sys-Poll-Test"><a class="ref-name" href="#std-sys-Poll-Test">std.sys.Poll.Test</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/poll/test_layer.blood#L102" target="_blank" rel="noopener" title="std.sys.Poll.Test on GitHub">std/sys/poll/test_layer.blood ↗</a></div>

```blood sig
pub layer std.sys.Poll.Test: std.sys.Poll
```

A queue a test drives: the handle holds the registrations, the test says what is ready,
[`std.sys.Waker.wake`](std-sys.html#std-sys-Waker-wake) sets an atomic coalesced pending bit, and no system call runs, so a wait
is deterministic on every machine and in every run.

<div class="ref-item" id="std-sys-Process-Test"><a class="ref-name" href="#std-sys-Process-Test">std.sys.Process.Test</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/process.blood#L540" target="_blank" rel="noopener" title="std.sys.Process.Test on GitHub">std/sys/process.blood ↗</a></div>

```blood sig
pub layer std.sys.Process.Test: std.sys.Process
```

A deterministic `Process` for tests: an empty `program` fails `NotFound`; every other command
returns exit code `0` with empty `stdout` and `stderr`, so `run` never fails `Nonzero`.

<div class="ref-item" id="std-sys-Signals-Live"><a class="ref-name" href="#std-sys-Signals-Live">std.sys.Signals.Live</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/signals.blood#L620" target="_blank" rel="noopener" title="std.sys.Signals.Live on GitHub">std/sys/signals.blood ↗</a></div>

```blood sig
pub layer std.sys.Signals.Live: std.sys.Signals needs { std.sys.Process }
```

The machine's signal watcher: `kqueue`'s `EVFILT_SIGNAL` on Darwin, `signalfd` on Linux,
and `ENOSYS` on any other host. `needs { std.sys.Process }` is the capability its
process-global signal calls carry while the granular `Cap` set has no `Signals` variant.
See [`std.sys.Signals`](std-sys.html#std-sys-Signals).

<div class="ref-item" id="std-sys-Signals-Test"><a class="ref-name" href="#std-sys-Signals-Test">std.sys.Signals.Test</a><a class="ref-of" href="#of-std-sys-Signals-Test">3 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/signals/test_layer.blood#L152" target="_blank" rel="noopener" title="std.sys.Signals.Test on GitHub">std/sys/signals/test_layer.blood ↗</a></div>

```blood sig
pub layer std.sys.Signals.Test: std.sys.Signals, std.sys.Signals.TestControl
```

A `std.sys.Signals` answered from memory: a test raises signals with `std.sys.Signals.Test.inject`
while code under test sees only `std.sys.Signals`. `poll_fd` answers `None` because a test
watcher owns no kernel descriptor (so `serve_on_signals` works cleanly over `Poll.Live` +
`Signals.Test` without `EBADF`). Nothing blocks, so `wait` answers the oldest pending signal or
`None` at once, with first-raised-first-read delivery and one pending delivery per signal (a
second raise before reading coalesces). Provide `std.sys.Signals.Test` alone — each `provide`
creates fresh state shared by `std.sys.Signals` and `std.sys.Signals.TestControl`. Close OS
watchers with `std.sys.Signals.Live` (`Signals.Test` holds no `Process` capability and fails `Invalid`
on a mislayered OS watcher).

<div class="ref-members" id="of-std-sys-Signals-Test">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-sys-Signals-Test-inject" data-of="std.sys.Signals.Test"><a class="ref-name" href="#std-sys-Signals-Test-inject">std.sys.Signals.Test.inject</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/signals/test_layer.blood#L195" target="_blank" rel="noopener" title="std.sys.Signals.Test.inject on GitHub">std/sys/signals/test_layer.blood ↗</a></div>

```blood sig
pub fn std.sys.Signals.Test.inject(sig: std.sys.Signal) needs { std.sys.Signals.TestControl }
```

Raises `sig` for every open watcher watching it on the active `std.sys.Signals.Test`.

<div class="ref-item" id="std-sys-Signals-Test-is_watching" data-of="std.sys.Signals.Test"><a class="ref-name" href="#std-sys-Signals-Test-is_watching">std.sys.Signals.Test.is_watching</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/signals/test_layer.blood#L207" target="_blank" rel="noopener" title="std.sys.Signals.Test.is_watching on GitHub">std/sys/signals/test_layer.blood ↗</a></div>

```blood sig
pub fn std.sys.Signals.Test.is_watching(sig: std.sys.Signal) -> bool needs { std.sys.Signals.TestControl }
```

Returns whether any open watcher on the active `std.sys.Signals.Test` watches `sig`.

<div class="ref-item" id="std-sys-Signals-Test-open_count" data-of="std.sys.Signals.Test"><a class="ref-name" href="#std-sys-Signals-Test-open_count">std.sys.Signals.Test.open_count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/signals/test_layer.blood#L201" target="_blank" rel="noopener" title="std.sys.Signals.Test.open_count on GitHub">std/sys/signals/test_layer.blood ↗</a></div>

```blood sig
pub fn std.sys.Signals.Test.open_count() -> u64 needs { std.sys.Signals.TestControl }
```

Returns how many watchers are still open on the active `std.sys.Signals.Test`.

</div>

<div class="ref-item" id="std-sys-SystemEnv"><a class="ref-name" href="#std-sys-SystemEnv">std.sys.SystemEnv</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/host.blood#L73" target="_blank" rel="noopener" title="std.sys.SystemEnv on GitHub">std/sys/host.blood ↗</a></div>

```blood sig
pub layer std.sys.SystemEnv: std.sys.Env
```

The machine's environment: `getenv`, `uname` and the runtime's argument table
(`std.os.Argv`).

<div class="ref-item" id="std-sys-SystemFs"><a class="ref-name" href="#std-sys-SystemFs">std.sys.SystemFs</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs.blood#L496" target="_blank" rel="noopener" title="std.sys.SystemFs on GitHub">std/sys/fs.blood ↗</a></div>

```blood sig
pub layer std.sys.SystemFs: std.sys.Fs
```

The machine's filesystem, through `libc` on every backend but Metal. A failure is an
`IoError` raised here, naming the path. Blocking file, lock, sync, listing, mapping,
path-resolve, make_dir_all and remove_tree operations bracket their host calls with
`std.rt.enter_blocking(.Syscall)` on non-WASM targets, skipping zero-length reads/writes
and non-blocking flock modes; single-step metadata, path-entry and set-times calls stay
unbracketed.

<div class="ref-item" id="std-sys-SystemProcess"><a class="ref-name" href="#std-sys-SystemProcess">std.sys.SystemProcess</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/process.blood#L485" target="_blank" rel="noopener" title="std.sys.SystemProcess on GitHub">std/sys/process.blood ↗</a></div>

```blood sig
pub layer std.sys.SystemProcess: std.sys.Process
```

The machine's process layer. A failure is an `IoError` naming the program or the
`Stream.File` that can't be opened.

<div class="ref-item" id="std-sys-SystemStdio"><a class="ref-name" href="#std-sys-SystemStdio">std.sys.SystemStdio</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/host.blood#L344" target="_blank" rel="noopener" title="std.sys.SystemStdio on GitHub">std/sys/host.blood ↗</a></div>

```blood sig
pub layer std.sys.SystemStdio: std.sys.Stdio
```

The machine's standard streams: Win32 `ReadFile`/`WriteFile`/`GetConsoleMode` on Windows,
and descriptors `0`, `1` and `2` retrying `EINTR` on POSIX. Blocking reads and writes
bracket their host call with `std.rt.enter_blocking(.Syscall)` on non-WASM targets, skipping
`is_tty` and zero-length calls.

<div class="ref-item" id="std-sys-Threads-Denied"><a class="ref-name" href="#std-sys-Threads-Denied">std.sys.Threads.Denied</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/thread.blood#L70" target="_blank" rel="noopener" title="std.sys.Threads.Denied on GitHub">std/sys/thread.blood ↗</a></div>

```blood sig
pub layer Threads.Denied: Threads
```

Stateless provider that refuses spawns on native targets with `IoKind.Denied` and returns the
unconsumed argument. `Thread.spawn` still runs its Wasm/VM check (`ENOTSUP`), option
validation (`IoKind.Invalid`), and argument-slot host allocation (`ENOMEM` or a heap-budget
trap) before calling the provider, and frees the slot once denied.

This is a service provider, not a sandbox: code that holds `Cap.Scheduler` authority can still
explicitly write `provide { Threads.Live }`.

<div class="ref-item" id="std-sys-Threads-Live"><a class="ref-name" href="#std-sys-Threads-Live">std.sys.Threads.Live</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/thread.blood#L53" target="_blank" rel="noopener" title="std.sys.Threads.Live on GitHub">std/sys/thread.blood ↗</a></div>

```blood sig
pub layer Threads.Live: Threads
```

Machine provider backed by `pthread_create` (Linux and macOS) and `CreateThread` (Windows).
Gated by `Cap.Scheduler`.

<div class="ref-item" id="std-sys-TlsRoots-Live"><a class="ref-name" href="#std-sys-TlsRoots-Live">std.sys.TlsRoots.Live</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/tls_roots.blood#L213" target="_blank" rel="noopener" title="std.sys.TlsRoots.Live on GitHub">std/sys/tls_roots.blood ↗</a></div>

```blood sig
pub layer std.sys.TlsRoots.Live: std.sys.TlsRoots
```

Machine TLS trust roots: Keychain trust settings via the `std`-private `darwin_system_trust_roots`
on macOS, CryptoAPI `"ROOT"` store via `std.sys.win_system_trust_roots` on Windows, and on other
POSIX hosts the first readable non-empty file in `POSIX_TLS_ROOT_PATHS`, falling back to
`POSIX_TLS_ROOT_DIRS` (Android system CA directories).

`SSL_CERT_FILE` / `SSL_CERT_DIR` are intentionally not read here because `std.sys.EnvSys` is
non-`shareable` and `std.sys.TlsRoots.Live` runs inside `fork` workers. Callers needing an
override read those variables before `fork` (or through `std.sys.Env.Snapshot`, which serves
the immutable startup environment snapshot) and pass `std.sys.RootSource.Pem` or layer
`std.sys.TlsRoots`.

<div class="ref-item" id="std-sys-Tty-Live"><a class="ref-name" href="#std-sys-Tty-Live">std.sys.Tty.Live</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/host.blood#L1038" target="_blank" rel="noopener" title="std.sys.Tty.Live on GitHub">std/sys/host.blood ↗</a></div>

```blood sig
pub layer std.sys.Tty.Live: std.sys.Tty
```

The machine's terminal: `ioctl` (`TIOCGWINSZ`, plus Linux `TCGETS`/`TCSETSF`) through
`std.os.Libc`, Darwin `termios` through `std.sys.TtySys` (each retrying `EINTR`), and Win32
`GetConsoleMode`/`SetConsoleMode`/`GetConsoleScreenBufferInfo` on Windows.

<div class="ref-item" id="std-sys-Unix-Live"><a class="ref-name" href="#std-sys-Unix-Live">std.sys.Unix.Live</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/unix.blood#L63" target="_blank" rel="noopener" title="std.sys.Unix.Live on GitHub">std/sys/unix.blood ↗</a></div>

```blood sig
pub layer std.sys.Unix.Live: std.sys.Unix
```

The machine's Unix-domain sockets, through `std.os.Libc`; every call retries `EINTR`. A
`connect` or `accept` that may wait gives its pool slot to another task meanwhile, and stops
waiting with `Other { code: std.os.ECANCELED }` when its task's scope is cancelled, as calls on
[`std.sys.Net.Live`](std-sys.html#std-sys-Net-Live) do, with the same exceptions. On macOS an `accept` on an unconnected stream socket that
never listened may wait, until such a cancel (or while a pool slice is active outside a scope), instead of failing `Invalid`.


## Functions

<div class="ref-item" id="std-os-clone_file_fd_to_path"><a class="ref-name" href="#std-os-clone_file_fd_to_path">std.os.clone_file_fd_to_path</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/os.blood#L1306" target="_blank" rel="noopener" title="std.os.clone_file_fd_to_path on GitHub">std/sys/fs/os.blood ↗</a></div>

```blood sig
pub fn std.os.clone_file_fd_to_path(src_fd: std.os.Fd, dst_path: str) -> bool needs { std.os.Libc } fails { std.os.Errno }
```

Clones the file open as `src_fd` to the new path `dst_path` in one call on macOS
(`fclonefileat`, which shares the bytes copy-on-write and copies the source's mode too).
Answers `true` when the clone landed, and `false` when this host or file system cannot
clone ([`std.os.clone_unsupported`](std-sys.html#std-os-clone_unsupported)) so the caller copies the bytes; a real failure
(`EEXIST`, `ENOSPC`, `EIO`) fails. Non-macOS targets (Linux, Windows, WASM) answer `false`
at once without reaching the `@target(os = "macos")` symbol.

<div class="ref-item" id="std-os-clone_unsupported"><a class="ref-name" href="#std-os-clone_unsupported">std.os.clone_unsupported</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/os.blood#L1279" target="_blank" rel="noopener" title="std.os.clone_unsupported on GitHub">std/sys/fs/os.blood ↗</a></div>

```blood sig
pub fn std.os.clone_unsupported(code: i32) -> bool
```

Whether a failed `fclonefileat` means this host or file system cannot clone a file, so the
caller copies the bytes instead: a cross-device pair (`EXDEV`), a file system or kernel
without cloning (`ENOTSUP`, `EINVAL`, `ENOSYS`), or a permission only the clone needs
(`EACCES`, `EPERM`). `EEXIST`, `ENOSPC` and `EIO` are real failures, not fallbacks.
Public, like `std.os.full_sync_unsupported`, so a test can read the rule the copy path spells.

<div class="ref-item" id="std-os-close_quiet"><a class="ref-name" href="#std-os-close_quiet">std.os.close_quiet</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/os.blood#L145" target="_blank" rel="noopener" title="std.os.close_quiet on GitHub">std/sys/fs/os.blood ↗</a></div>

```blood sig
pub fn std.os.close_quiet(move fd: std.os.Fd) needs { std.os.Libc }
```

Closes `fd` on an error cleanup path, ignoring any secondary `close` error so the caller's
original `Errno` is preserved.

<div class="ref-item" id="std-os-copy_file_range_all"><a class="ref-name" href="#std-os-copy_file_range_all">std.os.copy_file_range_all</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/os.blood#L1333" target="_blank" rel="noopener" title="std.os.copy_file_range_all on GitHub">std/sys/fs/os.blood ↗</a></div>

```blood sig
pub fn std.os.copy_file_range_all(src_fd: std.os.Fd, dst_fd: std.os.Fd) -> Option<u64> needs { std.os.Libc } fails { std.os.Errno }
```

Copies bytes from offset 0 in `src_fd` to offset 0 in `dst_fd` in the kernel
(`copy_file_range`), answering the byte count, or `None` when the first call cannot copy this
pair ([`std.os.copy_range_unsupported`](std-sys.html#std-os-copy_range_unsupported)) or moves `0` bytes, so the caller streams the bytes
instead. Neither descriptor's own offset moves; non-Linux targets answer `None` at once.

<div class="ref-item" id="std-os-copy_range_unsupported"><a class="ref-name" href="#std-os-copy_range_unsupported">std.os.copy_range_unsupported</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/os.blood#L1287" target="_blank" rel="noopener" title="std.os.copy_range_unsupported on GitHub">std/sys/fs/os.blood ↗</a></div>

```blood sig
pub fn std.os.copy_range_unsupported(code: i32) -> bool
```

Whether a failed `copy_file_range` means the kernel cannot copy this pair, so the caller
streams the bytes instead: a cross-device pair (`EXDEV`), a kernel or file system without
the call (`ENOSYS`, `ENOTSUP`, `EINVAL`), or a seccomp/container sandbox blocking it
(`EPERM`). Public for the same reason as `std.os.clone_unsupported`.

<div class="ref-item" id="std-os-current_pid"><a class="ref-name" href="#std-os-current_pid">std.os.current_pid</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/os.blood#L97" target="_blank" rel="noopener" title="std.os.current_pid on GitHub">std/sys/fs/os.blood ↗</a></div>

```blood sig
pub fn std.os.current_pid() -> u32
```

Returns the current process identifier across all targets: Win32 `GetCurrentProcessId` on
Windows, POSIX `getpid` on Linux/macOS, and `0` on WASM.

<div class="ref-item" id="std-os-exchange"><a class="ref-name" href="#std-os-exchange">std.os.exchange</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/os.blood#L435" target="_blank" rel="noopener" title="std.os.exchange on GitHub">std/sys/fs/os.blood ↗</a></div>

```blood sig
pub fn std.os.exchange(from: str, to: str) needs { std.os.Libc } fails { std.os.Errno }
```

Atomically exchanges the directory entries at `from` and `to` without following a trailing
symbolic link on either path (`syscall(SYS_renameat2, AT_FDCWD, ..., RENAME_EXCHANGE)` on Linux;
`renameatx_np(AT_FDCWD, ..., RENAME_SWAP)` on macOS), retrying `EINTR`. Both entries must already exist
and may differ in kind (for example a regular file and a directory, or a file and a symbolic
link). Exchanging a path with itself is a no-op when it exists and fails `ENOENT` when missing.
Never falls back to a non-atomic three-way rename: Windows fails `ENOTSUP`, WASM fails
`ENOSYS`, and filesystems without swap support propagate the kernel error unchanged. Rejects
embedded NUL bytes with `EINVAL` and empty paths with `ENOENT`.

<div class="ref-item" id="std-os-exists"><a class="ref-name" href="#std-os-exists">std.os.exists</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/tree.blood#L196" target="_blank" rel="noopener" title="std.os.exists on GitHub">std/sys/fs/tree.blood ↗</a></div>

```blood sig
pub fn std.os.exists(path: str) -> bool needs { std.os.Libc } fails { std.os.Errno }
```

Whether anything stands at `path` — file, directory or symlink, a dangling symlink included,
since `lstat` never follows it — without opening or reading it: the presence probe
`std.os.open`-and-read once stood in for. `ENOENT` (or
`ENOTDIR`, a parent that is no directory) answers no; any other errno fails.

<div class="ref-item" id="std-os-exists_bytes"><a class="ref-name" href="#std-os-exists_bytes">std.os.exists_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/tree.blood#L963" target="_blank" rel="noopener" title="std.os.exists_bytes on GitHub">std/sys/fs/tree.blood ↗</a></div>

```blood sig
pub fn std.os.exists_bytes(path: [u8]) -> bool needs { std.os.Libc } fails { std.os.Errno }
```

Presence probe (`lstat`) over raw OS-byte `path`, matching [`std.os.exists`](std-sys.html#std-os-exists).

<div class="ref-item" id="std-os-fchmod"><a class="ref-name" href="#std-os-fchmod">std.os.fchmod</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/os.blood#L127" target="_blank" rel="noopener" title="std.os.fchmod on GitHub">std/sys/fs/os.blood ↗</a></div>

```blood sig
pub fn std.os.fchmod(raw_fd: i32, mode: u32) needs { std.os.Libc } fails { std.os.Errno }
```

Sets POSIX permission bits `mode` on open descriptor `raw_fd` (or maps write bits to
`FILE_ATTRIBUTE_READONLY` on Windows regular files, no-op on directories), retrying `EINTR`.

<div class="ref-item" id="std-os-flock"><a class="ref-name" href="#std-os-flock">std.os.flock</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/os.blood#L707" target="_blank" rel="noopener" title="std.os.flock on GitHub">std/sys/fs/os.blood ↗</a></div>

```blood sig
pub fn std.os.flock(fd: std.os.Fd, mode: std.os.FlockMode) needs { std.os.Libc } fails { std.os.Errno }
```

Takes or probes the advisory lock `mode` names on the file open as `fd`. Fails `ENOSYS`
cleanly on targets without OS file locking (`wasm`).

<div class="ref-item" id="std-os-flock_flags"><a class="ref-name" href="#std-os-flock_flags">std.os.flock_flags</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/os.blood#L643" target="_blank" rel="noopener" title="std.os.flock_flags on GitHub">std/sys/fs/os.blood ↗</a></div>

```blood sig
pub fn std.os.flock_flags(mode: std.os.FlockMode) -> i32
```

The `flock` operation `mode` names — public, like `std.os.full_sync_unsupported`, so a
test can read the rule the raw `std.os.Libc.flock` flags spell (`0` for byte-range `fcntl` asks).

<div class="ref-item" id="std-os-full_sync_unsupported"><a class="ref-name" href="#std-os-full_sync_unsupported">std.os.full_sync_unsupported</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/os.blood#L749" target="_blank" rel="noopener" title="std.os.full_sync_unsupported on GitHub">std/sys/fs/os.blood ↗</a></div>

```blood sig
pub fn std.os.full_sync_unsupported(code: i32) -> bool
```

Whether a full flush that failed with `code` means the file system has none (`EINVAL`,
`ENOTSUP`), so a plain `fsync` is the right fallback. Any other code (`EIO`) is a disk error.
It's a public function so other files can share the rule and tests can check it directly, because
the compiler refuses a test layer over `std.os.Libc`.

<div class="ref-item" id="std-os-io_end"><a class="ref-name" href="#std-os-io_end">std.os.io_end</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/os.blood#L177" target="_blank" rel="noopener" title="std.os.io_end on GitHub">std/sys/fs/os.blood ↗</a></div>

```blood sig
pub fn std.os.io_end(at: u64, end: u64) -> u64
```

The end of the next chunk of `at..end` one `read` or `write` call may take, at most
`std.os.IO_MAX` bytes past `at`.

<div class="ref-item" id="std-os-link"><a class="ref-name" href="#std-os-link">std.os.link</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/os.blood#L599" target="_blank" rel="noopener" title="std.os.link on GitHub">std/sys/fs/os.blood ↗</a></div>

```blood sig
pub fn std.os.link(from: str, to: str) needs { std.os.Libc } fails { std.os.Errno }
```

Gives `to` a second name for the file at `from`, one directory entry of the same bytes, and
fails `EEXIST` when `to` already stands (also used as the `FailIfExists` publish fallback on
hosts lacking atomic no-replace rename).

<div class="ref-item" id="std-os-list_dir"><a class="ref-name" href="#std-os-list_dir">std.os.list_dir</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/stat.blood#L553" target="_blank" rel="noopener" title="std.os.list_dir on GitHub">std/sys/fs/stat.blood ↗</a></div>

```blood sig
pub fn std.os.list_dir(path: str) -> Vec<std.sys.DirEntry> needs { std.os.Libc } fails { std.os.Errno }
```

Lists the entries of `path` without sorting, skipping `.`, `..`, and non-UTF-8 names, for
callers that scan large trees and filter or rank entries themselves.

<div class="ref-item" id="std-os-list_dir_lossless"><a class="ref-name" href="#std-os-list_dir_lossless">std.os.list_dir_lossless</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/stat.blood#L543" target="_blank" rel="noopener" title="std.os.list_dir_lossless on GitHub">std/sys/fs/stat.blood ↗</a></div>

```blood sig
pub fn std.os.list_dir_lossless(path: str) -> std.os.DirListing needs { std.os.Libc } fails { std.os.Errno }
```

Lists `path` as [`std.os.list_dir`](std-sys.html#std-os-list_dir) does, and also returns the raw bytes of every name that is
not valid UTF-8 (`invalid`), so a caller can report a name no `str` spells instead of losing
it. One directory pass; unsorted, like `std.os.list_dir`.

<div class="ref-item" id="std-os-lock_file"><a class="ref-name" href="#std-os-lock_file">std.os.lock_file</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/tree.blood#L138" target="_blank" rel="noopener" title="std.os.lock_file on GitHub">std/sys/fs/tree.blood ↗</a></div>

```blood sig
pub fn std.os.lock_file(path: str) -> std.os.Fd needs { std.os.Libc } fails { std.os.Errno }
```

An exclusive lock on the regular file at `path` (created when missing), held until the returned
descriptor closes, the process's exit included. Opens with `O_NOFOLLOW` and verifies via
`fstat` that the descriptor is a regular file before taking the lock, rejecting trailing
symlinks (`ELOOP`), directories (`EISDIR`), and other non-regular files such as FIFOs
(`EINVAL`). A second holder, another process or another `lock_file` in this one, fails `EAGAIN`
at once instead of waiting. Lock a file that nothing renames over: a lock follows the file, not
the name.

<div class="ref-item" id="std-os-lock_file_blocking"><a class="ref-name" href="#std-os-lock_file_blocking">std.os.lock_file_blocking</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/tree.blood#L146" target="_blank" rel="noopener" title="std.os.lock_file_blocking on GitHub">std/sys/fs/tree.blood ↗</a></div>

```blood sig
pub fn std.os.lock_file_blocking(path: str) -> std.os.Fd needs { std.os.Libc } fails { std.os.Errno }
```

Like [`std.os.lock_file`](std-sys.html#std-os-lock_file) but waits for an exclusive lock instead of failing `EAGAIN` when
another holder has it: passes `FlockMode.Exclusive`, whose `std.os.flock` retries `EINTR`.
Brackets the blocking `flock` wait with `std.rt.enter_blocking(.Syscall)` on non-WASM targets.
Same regular-file checks (`O_NOFOLLOW`, `fstat`) and descriptor cleanup on failure.

<div class="ref-item" id="std-os-lstat"><a class="ref-name" href="#std-os-lstat">std.os.lstat</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/stat.blood#L148" target="_blank" rel="noopener" title="std.os.lstat on GitHub">std/sys/fs/stat.blood ↗</a></div>

```blood sig
pub fn std.os.lstat(path: str) -> std.sys.CStat needs { std.os.Libc } fails { std.os.Errno }
```

Reads host metadata for `path` itself, including a symbolic link rather than its target.
Use [`std.sys.Fs.lstat`](std-sys.html#std-sys-Fs-lstat) to query the active filesystem through `std.sys.Fs`.

<div class="ref-item" id="std-os-lstat_code"><a class="ref-name" href="#std-os-lstat_code">std.os.lstat_code</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/stat.blood#L130" target="_blank" rel="noopener" title="std.os.lstat_code on GitHub">std/sys/fs/stat.blood ↗</a></div>

```blood sig
pub fn std.os.lstat_code(path: str, mut st: std.sys.CStat) -> i32 needs { std.os.Libc }
```

`lstat`s `path` into `st`, which describes a symbolic link itself rather than its target:
`0`, or the `errno` it failed with.

<div class="ref-item" id="std-os-mkdir"><a class="ref-name" href="#std-os-mkdir">std.os.mkdir</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/os.blood#L108" target="_blank" rel="noopener" title="std.os.mkdir on GitHub">std/sys/fs/os.blood ↗</a></div>

```blood sig
pub fn std.os.mkdir(path: str, mode: u32) needs { std.os.Libc } fails { std.os.Errno }
```

Creates a single directory at `path` with POSIX permission bits `mode` (ignored on Windows).

<div class="ref-item" id="std-os-mkdir_all"><a class="ref-name" href="#std-os-mkdir_all">std.os.mkdir_all</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/tree.blood#L242" target="_blank" rel="noopener" title="std.os.mkdir_all on GitHub">std/sys/fs/tree.blood ↗</a></div>

```blood sig
pub fn std.os.mkdir_all(path: str) needs { std.os.Libc } fails { std.os.Errno }
```

Makes the directory `path` and every missing one above it, like `mkdir -p`. Empty paths
and interior NUL bytes fail `EINVAL`. A directory or a symlink already standing at a step is
fine; anything else in the way fails that step's `EEXIST`, and deeper steps are not made.
The drivers' `make_dir` shapes this by hand.

<div class="ref-item" id="std-os-mmap_ro"><a class="ref-name" href="#std-os-mmap_ro">std.os.mmap_ro</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/os.blood#L1008" target="_blank" rel="noopener" title="std.os.mmap_ro on GitHub">std/sys/fs/os.blood ↗</a></div>

```blood sig
pub fn std.os.mmap_ro(path: str) -> std.ReadMap needs { std.os.Libc } fails { std.os.Errno }
```

A read-only memory-mapped view of the whole file at `path`: its bytes without reading
them, each `byte` and `read_slice` answered by the host's page cache, handed back with
`ReadMap.close`. The file is opened read-only with `O_NONBLOCK` (so a writerless POSIX FIFO
reaches `fstat` instead of blocking in `open(2)`), sized with `fstat` and mapped
`PROT_READ | MAP_PRIVATE`, so the view never writes it; only a regular file maps — once
opened, the `st_mode` check is `S_IFMT` (61440) against `S_IFREG` (32768), so a non-regular
file fails `EINVAL` (while earlier `open` failures such as `EISDIR` on Windows directories,
`ENXIO`/`ENODEV`, or `ENOENT` propagate directly). The descriptor is closed before
the view returns; the mapping outlives it. An empty file is an empty view, not a failure. Map a file
nothing truncates: a truncation under a mapped view is a fault the host raises, not a failure
this call can carry.

<div class="ref-item" id="std-os-mmap_ro_bytes"><a class="ref-name" href="#std-os-mmap_ro_bytes">std.os.mmap_ro_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/os.blood#L1086" target="_blank" rel="noopener" title="std.os.mmap_ro_bytes on GitHub">std/sys/fs/os.blood ↗</a></div>

```blood sig
pub fn std.os.mmap_ro_bytes(path: [u8]) -> std.ReadMap needs { std.os.Libc } fails { std.os.Errno }
```

Read-only memory-mapped view of the regular file at raw OS-byte `path`, closing the descriptor
before returning. Opens with `O_NONBLOCK` so a planted FIFO reaches `fstat` (and fails
`EINVAL` as non-regular) instead of blocking forever for a writer.

<div class="ref-item" id="std-os-mmap_ro_prefix"><a class="ref-name" href="#std-os-mmap_ro_prefix">std.os.mmap_ro_prefix</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/os.blood#L1019" target="_blank" rel="noopener" title="std.os.mmap_ro_prefix on GitHub">std/sys/fs/os.blood ↗</a></div>

```blood sig
pub fn std.os.mmap_ro_prefix(path: str, prefix: u64) -> std.ReadMap needs { std.os.Libc } fails { std.os.Errno }
```

Maps ONLY the first `prefix` bytes of `path` read-only (`PROT_READ | MAP_PRIVATE`), failing
`EINVAL` if the file is shorter than `prefix` or not a regular file. Opens with `O_NONBLOCK`
so a writerless POSIX FIFO reaches `fstat` instead of blocking in `open(2)`, failing `EINVAL`
if the opened file is not regular or is shorter than `prefix` (earlier `open` failures
propagate directly). The descriptor is always closed before returning. Use this for
append-only files whose tail past `prefix` may be truncated by recovery, so no mapped page
ever lies past EOF.

<div class="ref-item" id="std-os-open"><a class="ref-name" href="#std-os-open">std.os.open</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/os.blood#L156" target="_blank" rel="noopener" title="std.os.open on GitHub">std/sys/fs/os.blood ↗</a></div>

```blood sig
pub fn std.os.open(path: str, flags: i32, mode: u32) -> std.os.Fd needs { std.os.Libc } fails { std.os.Errno }
```

Opens `path` with `open` `flags` (`O_*`), creating it with permission bits `mode` when
`flags` has `O_CREAT`. The descriptor is close-on-exec.

<div class="ref-item" id="std-os-physical_path"><a class="ref-name" href="#std-os-physical_path">std.os.physical_path</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/physical_path.blood#L156" target="_blank" rel="noopener" title="std.os.physical_path on GitHub">std/sys/fs/physical_path.blood ↗</a></div>

```blood sig
pub fn std.os.physical_path(path: str) -> str needs { std.os.Libc } fails { std.os.Errno }
```

Resolves an existing file or directory `path` to its absolute physical path with symlinks
expanded and `.` / `..` segments folded. Fails `ENOENT` when `path` is empty or any component
(including the final one) is missing on POSIX, and `EINVAL` on interior NUL bytes or non-UTF-8
paths. On Windows, ordinary (non-verbatim) paths have `.` and `..` folded lexically by Win32
before `CreateFileW` opens them, so `missing\..\existing` resolves to `existing` without
inspecting `missing` (while POSIX fails `ENOENT`).

On macOS (`F_GETPATH`) and Windows (`GetFinalPathNameByHandleW`), the returned path uses the
filesystem's stored case. On macOS, `F_GETPATH` opens the target with `O_RDONLY`, so search-only
(`0111`) directories fail with `EACCES`. On Windows, a leading `\\?\` verbatim prefix is
stripped only when reopening the normalized path without following reparse points yields the
same `FileIdInfo` identity; otherwise the verbatim path is kept. On Linux, symlink expansion
and dot folding run via [`std.sys.SystemFs`](std-sys.html#std-sys-SystemFs) and do not recover stored case on
case-insensitive Linux mounts. Other targets fail `ENOSYS`.

<div class="ref-item" id="std-os-preallocate"><a class="ref-name" href="#std-os-preallocate">std.os.preallocate</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/os.blood#L801" target="_blank" rel="noopener" title="std.os.preallocate on GitHub">std/sys/fs/os.blood ↗</a></div>

```blood sig
pub fn std.os.preallocate(fd: std.os.Fd, len: u64) needs { std.os.Libc } fails { std.os.Errno }
```

Reserves backing storage and extends regular file `fd` to `len` bytes when shorter: Linux uses
`posix_fallocate(fd, 0, len)` over `[0, len)`, while macOS uses `fcntl(F_PREALLOCATE)` with
`F_PEOFPOSMODE` + `ftruncate`, reserving `[cur, len)` past EOF (where `cur` is the current
size) without materializing pre-existing sparse holes (so `cur >= len` is a no-op after
validation, and a failed `ftruncate` trims best-effort back to `cur`). Leaves `fd`'s cursor
unchanged and never shrinks a file already at least `len` bytes long. On Linux and macOS,
`len == 0` still validates `fd` without extending the file or calling `posix_fallocate` with a
zero length. Fails `EBADF` on a negative, invalid, or non-writable descriptor, `EINVAL` on a
non-regular file or when `len` exceeds `std.sys.MAX_FILE_LEN`, and `ENOSYS` on Windows and
WASM.

<div class="ref-item" id="std-os-read"><a class="ref-name" href="#std-os-read">std.os.read</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/os.blood#L182" target="_blank" rel="noopener" title="std.os.read on GitHub">std/sys/fs/os.blood ↗</a></div>

```blood sig
pub fn std.os.read(fd: std.os.Fd, mut buf: [u8]) -> u64 needs { std.os.Libc } fails { std.os.Errno }
```

Reads once from `fd` into `buf` and returns how many bytes it read (`0` on an empty `buf` or at end of file).

<div class="ref-item" id="std-os-read_file"><a class="ref-name" href="#std-os-read_file">std.os.read_file</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/os.blood#L318" target="_blank" rel="noopener" title="std.os.read_file on GitHub">std/sys/fs/os.blood ↗</a></div>

```blood sig
pub fn std.os.read_file(path: str, mut into: std.bytes.Bytes) needs { std.os.Libc } fails { std.os.Errno }
```

Appends the whole of the file at `path` to `into`.

<div class="ref-item" id="std-os-read_file_bytes"><a class="ref-name" href="#std-os-read_file_bytes">std.os.read_file_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/os.blood#L1024" target="_blank" rel="noopener" title="std.os.read_file_bytes on GitHub">std/sys/fs/os.blood ↗</a></div>

```blood sig
pub fn std.os.read_file_bytes(path: [u8], mut into: std.bytes.Bytes) needs { std.os.Libc } fails { std.os.Errno }
```

Appends the whole of the file at raw OS-byte `path` to `into`.

<div class="ref-item" id="std-os-read_stdin"><a class="ref-name" href="#std-os-read_stdin">std.os.read_stdin</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/os.blood#L350" target="_blank" rel="noopener" title="std.os.read_stdin on GitHub">std/sys/fs/os.blood ↗</a></div>

```blood sig
pub fn std.os.read_stdin(mut into: std.bytes.Bytes) needs { std.os.Libc } fails { std.os.Errno }
```

Appends all of standard input (descriptor 0) to `into`, reading until end of file, from a
pipe, a file or a terminal alike. A redirected regular file is sized from `fstat` and read
into one allocation, like `read_file`. Leaves descriptor 0 open; on an error `into` keeps
only what it held before.

<div class="ref-item" id="std-os-regular_file_size"><a class="ref-name" href="#std-os-regular_file_size">std.os.regular_file_size</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/os.blood#L368" target="_blank" rel="noopener" title="std.os.regular_file_size on GitHub">std/sys/fs/os.blood ↗</a></div>

```blood sig
pub fn std.os.regular_file_size(fd: std.os.Fd) -> u64 needs { std.os.Libc }
```

The size of the regular file open as `fd` (`fstat`), or `0` when it is not a regular file
or `fstat` fails, as for a pipe. Use it only to size a buffer: the file can grow or shrink
before it is read.

<div class="ref-item" id="std-os-remove_all"><a class="ref-name" href="#std-os-remove_all">std.os.remove_all</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/tree.blood#L528" target="_blank" rel="noopener" title="std.os.remove_all on GitHub">std/sys/fs/tree.blood ↗</a></div>

```blood sig
pub fn std.os.remove_all(path: str) needs { std.os.Libc } fails { std.os.Errno }
```

Removes the file, link or whole directory tree at `path`, like `rm -r`: directories are
opened `O_DIRECTORY | O_NOFOLLOW | O_CLOEXEC` and emptied via descriptor-relative `openat` /
`unlinkat`, so symlinks — at `path` or inside it — are unlinked and never followed. Holds at
most `RM_TREE_MAX_OPEN_DIRS` (64) open descriptors at once, unwinding and re-descending on deep
trees or `EMFILE`. A `path` that is already gone is the answer, not a failure.
Roots and final "." or ".." components fail EINVAL. On Windows, incomplete prefixes and
non-verbatim non-'.' / non-'..' components ending in ASCII '.' or ' ' also fail EINVAL (pass
a strict "\\?\" path to target a literal entry). A trailing separator requires a
directory, except that a final symlink is still unlinked without touching its target.

<div class="ref-item" id="std-os-rename"><a class="ref-name" href="#std-os-rename">std.os.rename</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/os.blood#L411" target="_blank" rel="noopener" title="std.os.rename on GitHub">std/sys/fs/os.blood ↗</a></div>

```blood sig
pub fn std.os.rename(from: str, to: str) needs { std.os.Libc } fails { std.os.Errno }
```

Moves `from` to `to` in one step, replacing any file at `to`.

<div class="ref-item" id="std-os-replace_file"><a class="ref-name" href="#std-os-replace_file">std.os.replace_file</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/tree.blood#L121" target="_blank" rel="noopener" title="std.os.replace_file on GitHub">std/sys/fs/tree.blood ↗</a></div>

```blood sig
pub fn std.os.replace_file(path: str, bytes: [u8], durability: std.os.Durability) needs { std.os.Libc } fails { std.os.Errno }
```

Replaces the file at `path` with `bytes` atomically, with `durability`: writes a new
`.<leaf>.blood-tmp-<pid>-<n>` beside it (`O_EXCL`, mode `0600`, so two writers never share
one and partial writes are never group/world-readable), preserves an existing regular target's
`0o777` permission bits via `fchmod` (leaving new files `0600`), then renames it over `path`.
A failure before the `rename` leaves `path` as it was and no temp file behind; a `Synced`
failure after it (flushing the directory) leaves the new bytes there, not yet safe from a
crash. Two processes saving one path each land whole; the last `rename` wins.

<div class="ref-item" id="std-os-replace_file_bytes"><a class="ref-name" href="#std-os-replace_file_bytes">std.os.replace_file_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/tree.blood#L949" target="_blank" rel="noopener" title="std.os.replace_file_bytes on GitHub">std/sys/fs/tree.blood ↗</a></div>

```blood sig
pub fn std.os.replace_file_bytes(path: [u8], bytes: [u8], durability: std.os.Durability) needs { std.os.Libc } fails { std.os.Errno }
```

Atomically replaces raw OS-byte `path` with `bytes`, matching [`std.os.replace_file`](std-sys.html#std-os-replace_file)
(new files are created with mode `0600`).

<div class="ref-item" id="std-os-replace_file_bytes_with_mode"><a class="ref-name" href="#std-os-replace_file_bytes_with_mode">std.os.replace_file_bytes_with_mode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/tree.blood#L936" target="_blank" rel="noopener" title="std.os.replace_file_bytes_with_mode on GitHub">std/sys/fs/tree.blood ↗</a></div>

```blood sig
pub fn std.os.replace_file_bytes_with_mode(path: [u8], bytes: [u8], durability: std.os.Durability, create_mode: u32) needs { std.os.Libc } fails { std.os.Errno }
```

Atomically replaces raw OS-byte `path` with `bytes`, using `create_mode` (subject to the
process `umask` on POSIX) when creating a new file and preserving an existing regular target's
`0o777` permission bits (staging overwrites at `0600` before `fchmod`).

<div class="ref-item" id="std-os-replace_preserves_mode"><a class="ref-name" href="#std-os-replace_preserves_mode">std.os.replace_preserves_mode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/tree.blood#L88" target="_blank" rel="noopener" title="std.os.replace_preserves_mode on GitHub">std/sys/fs/tree.blood ↗</a></div>

```blood sig
pub fn std.os.replace_preserves_mode(target_os: u8, durability: std.os.Durability) -> bool
```

Whether `std.os.replace_file` probes and preserves an existing regular file's POSIX mode bits.
On Windows (`target_os == 2u8`) with `Durability.RenameOnly`, skip the `win_lstat` pre-probe
and `win_fchmod` (Windows has no POSIX mode bits to preserve across rename), saving 3-4 NTFS
minifilter syscalls per temp-file write while preserving POSIX and `Durability.Synced` behavior.

<div class="ref-item" id="std-os-rmdir"><a class="ref-name" href="#std-os-rmdir">std.os.rmdir</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/os.blood#L117" target="_blank" rel="noopener" title="std.os.rmdir on GitHub">std/sys/fs/os.blood ↗</a></div>

```blood sig
pub fn std.os.rmdir(path: str) needs { std.os.Libc } fails { std.os.Errno }
```

Removes an empty directory at `path`.

<div class="ref-item" id="std-os-save_atomic"><a class="ref-name" href="#std-os-save_atomic">std.os.save_atomic</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/tree.blood#L127" target="_blank" rel="noopener" title="std.os.save_atomic on GitHub">std/sys/fs/tree.blood ↗</a></div>

```blood sig
pub fn std.os.save_atomic(path: str, bytes: [u8]) needs { std.os.Libc } fails { std.os.Errno }
```

Replaces the file at `path` with `bytes` so the save survives a crash or power loss once it
returns: `std.os.replace_file` with `Durability.Synced`.

<div class="ref-item" id="std-os-save_atomic_bytes"><a class="ref-name" href="#std-os-save_atomic_bytes">std.os.save_atomic_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/tree.blood#L958" target="_blank" rel="noopener" title="std.os.save_atomic_bytes on GitHub">std/sys/fs/tree.blood ↗</a></div>

```blood sig
pub fn std.os.save_atomic_bytes(path: [u8], bytes: [u8]) needs { std.os.Libc } fails { std.os.Errno }
```

Durable crash-safe atomic replacement of raw OS-byte `path` (`Durability.Synced`).

<div class="ref-item" id="std-os-self_end"><a class="ref-name" href="#std-os-self_end">std.os.self_end</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/os.blood#L1220" target="_blank" rel="noopener" title="std.os.self_end on GitHub">std/sys/fs/os.blood ↗</a></div>

```blood sig
pub fn std.os.self_end(b: std.os.SelfBuf) -> Option<u64>
```

The place of the first NUL among `b`'s bytes, or none: `_NSGetExecutablePath` writes no
length back on success, so the path is the bytes before that NUL.

<div class="ref-item" id="std-os-self_path"><a class="ref-name" href="#std-os-self_path">std.os.self_path</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/os.blood#L1239" target="_blank" rel="noopener" title="std.os.self_path on GitHub">std/sys/fs/os.blood ↗</a></div>

```blood sig
pub fn std.os.self_path() -> str needs { std.os.Libc } fails { std.os.Errno }
```

The running program's own path as the platform states it: `/proc/self/exe` on Linux, read
like any link (`read_link_text`; not UTF-8 fails `EINVAL`), `_NSGetExecutablePath` canonicalized
through symlink resolution on macOS. The macOS read fills one
`std.os.SELF_BUF_LEN`-byte buffer and writes no length back on success, so the path is
the bytes up to its first NUL: no NUL there fails `EINVAL`.

<div class="ref-item" id="std-os-sync"><a class="ref-name" href="#std-os-sync">std.os.sync</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/os.blood#L902" target="_blank" rel="noopener" title="std.os.sync on GitHub">std/sys/fs/os.blood ↗</a></div>

```blood sig
pub fn std.os.sync(fd: std.os.Fd) needs { std.os.Libc } fails { std.os.Errno }
```

Flushes `fd`'s written bytes to stable storage: `fsync` on Linux, `fcntl(F_FULLFSYNC)` on
macOS, and `FlushFileBuffers` on Windows.

<div class="ref-item" id="std-os-sync_as"><a class="ref-name" href="#std-os-sync_as">std.os.sync_as</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/os.blood#L943" target="_blank" rel="noopener" title="std.os.sync_as on GitHub">std/sys/fs/os.blood ↗</a></div>

```blood sig
pub fn std.os.sync_as(fd: std.os.Fd, mode: std.os.SyncMode) needs { std.os.Libc } fails { std.os.Errno }
```

Flushes `fd`'s written bytes as `mode` asks: the ordered data flush, or the stable one.

<div class="ref-item" id="std-os-sync_dir"><a class="ref-name" href="#std-os-sync_dir">std.os.sync_dir</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/os.blood#L953" target="_blank" rel="noopener" title="std.os.sync_dir on GitHub">std/sys/fs/os.blood ↗</a></div>

```blood sig
pub fn std.os.sync_dir(dir: str) needs { std.os.Libc } fails { std.os.Errno }
```

Flushes directory `dir` (`""` is the working directory), so an entry a `rename` changed in it
survives a crash. A file system that can't sync a directory (`EINVAL`, `ENOTSUP`) counts as
done; Windows directories need no explicit directory flush (NTFS journals metadata).

<div class="ref-item" id="std-os-sync_dir_bytes"><a class="ref-name" href="#std-os-sync_dir_bytes">std.os.sync_dir_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/os.blood#L1053" target="_blank" rel="noopener" title="std.os.sync_dir_bytes on GitHub">std/sys/fs/os.blood ↗</a></div>

```blood sig
pub fn std.os.sync_dir_bytes(dir: [u8]) needs { std.os.Libc } fails { std.os.Errno }
```

Flushes directory at raw OS-byte `dir` (`b""` is the working directory `b"."`).

<div class="ref-item" id="std-os-sync_ordered"><a class="ref-name" href="#std-os-sync_ordered">std.os.sync_ordered</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/os.blood#L923" target="_blank" rel="noopener" title="std.os.sync_ordered on GitHub">std/sys/fs/os.blood ↗</a></div>

```blood sig
pub fn std.os.sync_ordered(fd: std.os.Fd) needs { std.os.Libc } fails { std.os.Errno }
```

The ordered flush `std.os.sync_as`'s `Ordered` asks for: `fdatasync` on Linux,
`fcntl(F_BARRIERFSYNC)` on macOS, `FlushFileBuffers` on Windows.

<div class="ref-item" id="std-os-temp_dir"><a class="ref-name" href="#std-os-temp_dir">std.os.temp_dir</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/tree.blood#L648" target="_blank" rel="noopener" title="std.os.temp_dir on GitHub">std/sys/fs/tree.blood ↗</a></div>

```blood sig
pub fn std.os.temp_dir(dir: str, what: str) -> str needs { std.os.Libc } fails { std.os.Errno }
```

A fresh empty directory for scratch work: `<dir>/.<what>.blood-tmp-<pid>-<n>`, the first
of those names nothing holds. The folder is the caller's to take back — `std.os.remove_all` —
on every path that continues past it; one that fails leaves it, as a failed process leaves
anything. For scoped cleanup, pair with `defer` or use `std/test/temp_dir.blood`.
On Windows, `"/tmp"` redirects to `TEMP`, `TMP`, `TMPDIR`, or `%SystemRoot%\Temp` (defaulting
`SystemRoot` to `C:\Windows`). The parent `dir` must already exist; the 64th name in use fails
`EEXIST`.

<div class="ref-item" id="std-os-temp_dir_base_in"><a class="ref-name" href="#std-os-temp_dir_base_in">std.os.temp_dir_base_in</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/tree.blood#L593" target="_blank" rel="noopener" title="std.os.temp_dir_base_in on GitHub">std/sys/fs/tree.blood ↗</a></div>

```blood sig
pub fn std.os.temp_dir_base_in(flavor: std.path.PathFlavor, dir: str, win_temp: str, win_tmp: str) -> str
```

Resolves the effective parent directory for [`std.os.temp_dir`](std-sys.html#std-os-temp_dir) under `flavor`: on Windows,
redirects the POSIX sentinel `"/tmp"` to `TEMP` or `TMP` via [`std.path.temp_base_of_in`](std-path.html#std-path-temp_base_of_in).

<div class="ref-item" id="std-os-temp_name"><a class="ref-name" href="#std-os-temp_name">std.os.temp_name</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/tree.blood#L76" target="_blank" rel="noopener" title="std.os.temp_name on GitHub">std/sys/fs/tree.blood ↗</a></div>

```blood sig
pub fn std.os.temp_name(dir: str, leaf: str, pid: i32, n: u64) -> str
```

The `n`th name `std.os.replace_file` tries for its temp file beside `leaf` in `dir`:
`.<leaf>.blood-tmp-<pid>-<n>`, trimming `leaf` at a UTF-8 boundary when needed so the entry
never exceeds `NAME_MAX` (255 bytes).

<div class="ref-item" id="std-os-temp_name_bytes_in"><a class="ref-name" href="#std-os-temp_name_bytes_in">std.os.temp_name_bytes_in</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/tree.blood#L784" target="_blank" rel="noopener" title="std.os.temp_name_bytes_in on GitHub">std/sys/fs/tree.blood ↗</a></div>

```blood sig
pub fn std.os.temp_name_bytes_in(flavor: std.path.PathFlavor, dir: [u8], leaf: [u8], pid: i32, n: u64) -> std.path.OsPath
```

The `n`th sibling temp path beside raw `leaf` in `dir` under `flavor`:
`<dir><sep>.<leaf>.blood-tmp-<pid>-<n>`, bounded to `NAME_MAX` (255 bytes).

<div class="ref-item" id="std-os-temp_name_in"><a class="ref-name" href="#std-os-temp_name_in">std.os.temp_name_in</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/tree.blood#L65" target="_blank" rel="noopener" title="std.os.temp_name_in on GitHub">std/sys/fs/tree.blood ↗</a></div>

```blood sig
pub fn std.os.temp_name_in(flavor: std.path.PathFlavor, dir: str, leaf: str, pid: i32, n: u64) -> str
```

The `n`th sibling temp path beside `leaf` in `dir` under `flavor`:
`<dir><sep>.<leaf>.blood-tmp-<pid>-<n>`, trimming `leaf` at a UTF-8 boundary so the entry
never exceeds `NAME_MAX` (255 bytes) and joining with flavor-appropriate separators.

<div class="ref-item" id="std-os-unlink"><a class="ref-name" href="#std-os-unlink">std.os.unlink</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/os.blood#L394" target="_blank" rel="noopener" title="std.os.unlink on GitHub">std/sys/fs/os.blood ↗</a></div>

```blood sig
pub fn std.os.unlink(path: str) needs { std.os.Libc } fails { std.os.Errno }
```

<div class="ref-item" id="std-os-unlink_quiet"><a class="ref-name" href="#std-os-unlink_quiet">std.os.unlink_quiet</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/os.blood#L150" target="_blank" rel="noopener" title="std.os.unlink_quiet on GitHub">std/sys/fs/os.blood ↗</a></div>

```blood sig
pub fn std.os.unlink_quiet(path: str) needs { std.os.Libc }
```

Unlinks `path` on an error cleanup path, ignoring any secondary `unlink` error.

<div class="ref-item" id="std-os-write_all"><a class="ref-name" href="#std-os-write_all">std.os.write_all</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/os.blood#L234" target="_blank" rel="noopener" title="std.os.write_all on GitHub">std/sys/fs/os.blood ↗</a></div>

```blood sig
pub fn std.os.write_all(fd: std.os.Fd, bytes: [u8]) needs { std.os.Libc } fails { std.os.Errno }
```

Writes all of `bytes` to `fd`, writing again after each short write.

<div class="ref-item" id="std-os-write_raw_all"><a class="ref-name" href="#std-os-write_raw_all">std.os.write_raw_all</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/os.blood#L202" target="_blank" rel="noopener" title="std.os.write_raw_all on GitHub">std/sys/fs/os.blood ↗</a></div>

```blood sig
pub fn std.os.write_raw_all(raw: i32, bytes: [u8]) needs { std.os.Libc } fails { std.os.Errno }
```

Writes all of `bytes` to raw descriptor `raw`, retrying `EINTR` and continuing short writes.

<div class="ref-item" id="std-remove_tree_target"><a class="ref-name" href="#std-remove_tree_target">std.remove_tree_target</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/tree.blood#L515" target="_blank" rel="noopener" title="std.remove_tree_target on GitHub">std/sys/fs/tree.blood ↗</a></div>

```blood sig
fn std.remove_tree_target(path: str) -> str fails { std.os.Errno }
```

<div class="ref-item" id="std-remove_tree_target_in"><a class="ref-name" href="#std-remove_tree_target_in">std.remove_tree_target_in</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/tree.blood#L508" target="_blank" rel="noopener" title="std.remove_tree_target_in on GitHub">std/sys/fs/tree.blood ↗</a></div>

```blood sig
fn std.remove_tree_target_in(flavor: std.path.PathFlavor, path: str) -> str fails { std.os.Errno }
```

Validate `path` for `flavor` without resolving anything (including a symlink before "..").
Never pass trailing separators to O_NOFOLLOW: the kernel would first follow a final link. On
Windows, incomplete prefixes and non-verbatim non-'.' / non-'..' components ending in ASCII
'.' or ' ' also fail EINVAL because Win32 strips trailing dots/spaces before opening targets.

<div class="ref-item" id="std-resolve_next_is_parent"><a class="ref-name" href="#std-resolve_next_is_parent">std.resolve_next_is_parent</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs.blood#L1861" target="_blank" rel="noopener" title="std.resolve_next_is_parent on GitHub">std/sys/fs.blood ↗</a></div>

```blood sig
fn std.resolve_next_is_parent(w: std.path.ResolveWalk) -> bool
```

Whether the next unconsumed component of `w` is `..`.

<div class="ref-item" id="std-rt-clotmon_ctl_due"><a class="ref-name" href="#std-rt-clotmon_ctl_due">std.rt.clotmon_ctl_due</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/clotmon.blood#L199" target="_blank" rel="noopener" title="std.rt.clotmon_ctl_due on GitHub">std/sys/clotmon.blood ↗</a></div>

```blood sig
fn std.rt.clotmon_ctl_due(c: ClotmonState, now_ns: u64) -> bool
```

<div class="ref-item" id="std-rt-clotmon_ctl_mode_name"><a class="ref-name" href="#std-rt-clotmon_ctl_mode_name">std.rt.clotmon_ctl_mode_name</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/clotmon.blood#L487" target="_blank" rel="noopener" title="std.rt.clotmon_ctl_mode_name on GitHub">std/sys/clotmon.blood ↗</a></div>

```blood sig
fn std.rt.clotmon_ctl_mode_name(m: CtlMode) -> str
```

<div class="ref-item" id="std-rt-clotmon_ctl_phase_name"><a class="ref-name" href="#std-rt-clotmon_ctl_phase_name">std.rt.clotmon_ctl_phase_name</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/clotmon.blood#L494" target="_blank" rel="noopener" title="std.rt.clotmon_ctl_phase_name on GitHub">std/sys/clotmon.blood ↗</a></div>

```blood sig
fn std.rt.clotmon_ctl_phase_name(p: CtlPhase) -> str
```

<div class="ref-item" id="std-rt-clotmon_ctl_reason_name"><a class="ref-name" href="#std-rt-clotmon_ctl_reason_name">std.rt.clotmon_ctl_reason_name</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/clotmon.blood#L502" target="_blank" rel="noopener" title="std.rt.clotmon_ctl_reason_name on GitHub">std/sys/clotmon.blood ↗</a></div>

```blood sig
fn std.rt.clotmon_ctl_reason_name(r: CtlReason) -> str
```

<div class="ref-item" id="std-rt-clotmon_json_key_bool"><a class="ref-name" href="#std-rt-clotmon_json_key_bool">std.rt.clotmon_json_key_bool</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/clotmon.blood#L471" target="_blank" rel="noopener" title="std.rt.clotmon_json_key_bool on GitHub">std/sys/clotmon.blood ↗</a></div>

```blood sig
fn std.rt.clotmon_json_key_bool(mut out: [u8], at: u64, key: str, value: bool) -> u64
```

<div class="ref-item" id="std-rt-clotmon_json_key_str"><a class="ref-name" href="#std-rt-clotmon_json_key_str">std.rt.clotmon_json_key_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/clotmon.blood#L479" target="_blank" rel="noopener" title="std.rt.clotmon_json_key_str on GitHub">std/sys/clotmon.blood ↗</a></div>

```blood sig
fn std.rt.clotmon_json_key_str(mut out: [u8], at: u64, key: str, value: str) -> u64
```

<div class="ref-item" id="std-rt-clotmon_json_key_u64"><a class="ref-name" href="#std-rt-clotmon_json_key_u64">std.rt.clotmon_json_key_u64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/clotmon.blood#L463" target="_blank" rel="noopener" title="std.rt.clotmon_json_key_u64 on GitHub">std/sys/clotmon.blood ↗</a></div>

```blood sig
fn std.rt.clotmon_json_key_u64(mut out: [u8], at: u64, key: str, value: u64) -> u64
```

<div class="ref-item" id="std-rt-clotmon_json_put_str"><a class="ref-name" href="#std-rt-clotmon_json_put_str">std.rt.clotmon_json_put_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/clotmon.blood#L457" target="_blank" rel="noopener" title="std.rt.clotmon_json_put_str on GitHub">std/sys/clotmon.blood ↗</a></div>

```blood sig
pub fn clotmon_json_put_str(mut out: [u8], at: u64, s: str) -> u64
```

Writes `s` as one quoted RFC 8259 JSON string into `out` at `at`, escaping quotes,
backslashes and control bytes; returns the new cursor (may exceed `out.len()` when short).

<div class="ref-item" id="std-rt-clotmon_keepalive_ns"><a class="ref-name" href="#std-rt-clotmon_keepalive_ns">std.rt.clotmon_keepalive_ns</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/clotmon.blood#L380" target="_blank" rel="noopener" title="std.rt.clotmon_keepalive_ns on GitHub">std/sys/clotmon.blood ↗</a></div>

```blood sig
pub fn clotmon_keepalive_ns(base_ns: u64, mem_pressure_bp: u32, mem_pressure_high: bool) -> u64
```

PSI-scaled idle carrier keep-alive: `base_ns * (10000 - pressure_bp) / 10000` in exact
integer math, clamped to `[0, base_ns]`; `mem_pressure_high` returns 0 (immediate reap).

<div class="ref-item" id="std-rt-ctl_applied"><a class="ref-name" href="#std-rt-ctl_applied">std.rt.ctl_applied</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/width_ctl.blood#L368" target="_blank" rel="noopener" title="std.rt.ctl_applied on GitHub">std/sys/width_ctl.blood ↗</a></div>

```blood sig
fn std.rt.ctl_applied(c: WidthController) -> u32
```

The width the scheduler runs under `c`'s mode.

<div class="ref-item" id="std-rt-ctl_cap_slots"><a class="ref-name" href="#std-rt-ctl_cap_slots">std.rt.ctl_cap_slots</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/width_ctl.blood#L396" target="_blank" rel="noopener" title="std.rt.ctl_cap_slots on GitHub">std/sys/width_ctl.blood ↗</a></div>

```blood sig
fn std.rt.ctl_cap_slots(c: WidthController, p: u32) -> u32
```

Clamps an entitlement to `cfg.max_slots` (at least 1).

<div class="ref-item" id="std-rt-ctl_ceil_periods"><a class="ref-name" href="#std-rt-ctl_ceil_periods">std.rt.ctl_ceil_periods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/width_ctl.blood#L253" target="_blank" rel="noopener" title="std.rt.ctl_ceil_periods on GitHub">std/sys/width_ctl.blood ↗</a></div>

```blood sig
fn std.rt.ctl_ceil_periods(dt_ns: u64, period_us: u64) -> u64
```

Most `period_us` CFS boundaries that can cross an unaligned `(t, t + dt_ns]` window.

<div class="ref-item" id="std-rt-ctl_cfs_period_units"><a class="ref-name" href="#std-rt-ctl_cfs_period_units">std.rt.ctl_cfs_period_units</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/width_ctl.blood#L261" target="_blank" rel="noopener" title="std.rt.ctl_cfs_period_units on GitHub">std/sys/width_ctl.blood ↗</a></div>

```blood sig
fn std.rt.ctl_cfs_period_units(d_thr_us: u64, period_us: u64, running: u64, allow_pm: u64) -> (u64, u64)
```

Lower and upper bounds on `d_thr_us` in normalized `CTL_CFS_UNIT` threshold periods for
`running` slots at `allow_pm` (= `excess_pm + 1`, matching integer `rate > excess_pm`).

<div class="ref-item" id="std-rt-ctl_cfs_units_at_least"><a class="ref-name" href="#std-rt-ctl_cfs_units_at_least">std.rt.ctl_cfs_units_at_least</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/width_ctl.blood#L279" target="_blank" rel="noopener" title="std.rt.ctl_cfs_units_at_least on GitHub">std/sys/width_ctl.blood ↗</a></div>

```blood sig
fn std.rt.ctl_cfs_units_at_least(units: u64, periods: u64) -> bool
```

Whether `units >= periods * CTL_CFS_UNIT` without overflow.

<div class="ref-item" id="std-rt-ctl_cfs_units_below"><a class="ref-name" href="#std-rt-ctl_cfs_units_below">std.rt.ctl_cfs_units_below</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/width_ctl.blood#L285" target="_blank" rel="noopener" title="std.rt.ctl_cfs_units_below on GitHub">std/sys/width_ctl.blood ↗</a></div>

```blood sig
fn std.rt.ctl_cfs_units_below(units: u64, periods: u64) -> bool
```

Whether `units < periods * CTL_CFS_UNIT` without overflow (saturated `units` never qualify).

<div class="ref-item" id="std-rt-ctl_clamp_target"><a class="ref-name" href="#std-rt-ctl_clamp_target">std.rt.ctl_clamp_target</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/width_ctl.blood#L352" target="_blank" rel="noopener" title="std.rt.ctl_clamp_target on GitHub">std/sys/width_ctl.blood ↗</a></div>

```blood sig
fn std.rt.ctl_clamp_target(mut c: WidthController, p_eff: u32, pressured: bool)
```

Clamps `c.target` to `p_eff` when an entitlement shrinks below it, recording an active
pressure boundary (floored at 2 when clamping to 1, since width 1 forces `par_map`/`par_for`
onto their serial path without backlog and would strand mid-utilization recovery once the
entitlement returns; an actual sustained shed to 1 still records `pressure_cap = 1`) while
keeping pending CFS resolution and probe backoff intact.

<div class="ref-item" id="std-rt-ctl_clear_strikes"><a class="ref-name" href="#std-rt-ctl_clear_strikes">std.rt.ctl_clear_strikes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/width_ctl.blood#L320" target="_blank" rel="noopener" title="std.rt.ctl_clear_strikes on GitHub">std/sys/width_ctl.blood ↗</a></div>

```blood sig
fn std.rt.ctl_clear_strikes(mut c: WidthController)
```

Clears accumulated non-CFS and CFS throttle strike counts and any unconfirmed fallback
excess window while preserving `throttle_pending` until a clean CFS period resolves it.

<div class="ref-item" id="std-rt-ctl_counted_expiry_ns"><a class="ref-name" href="#std-rt-ctl_counted_expiry_ns">std.rt.ctl_counted_expiry_ns</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/width_ctl.blood#L241" target="_blank" rel="noopener" title="std.rt.ctl_counted_expiry_ns on GitHub">std/sys/width_ctl.blood ↗</a></div>

```blood sig
fn std.rt.ctl_counted_expiry_ns(period_us: u64) -> u64
```

Wall-time expiry (ns) for a pending counted CFS throttle when `nr_periods` stalls: two full
CFS periods (saturating at `u64::MAX`), so a live period cannot expire early under jitter.

<div class="ref-item" id="std-rt-ctl_decide"><a class="ref-name" href="#std-rt-ctl_decide">std.rt.ctl_decide</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/width_ctl.blood#L373" target="_blank" rel="noopener" title="std.rt.ctl_decide on GitHub">std/sys/width_ctl.blood ↗</a></div>

```blood sig
fn std.rt.ctl_decide(mut c: WidthController, before: u32, reason: CtlReason) -> CtlDecision
```

Closes a step: draws the next epoch and reports `reason`.

<div class="ref-item" id="std-rt-ctl_floor_cap"><a class="ref-name" href="#std-rt-ctl_floor_cap">std.rt.ctl_floor_cap</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/width_ctl.blood#L402" target="_blank" rel="noopener" title="std.rt.ctl_floor_cap on GitHub">std/sys/width_ctl.blood ↗</a></div>

```blood sig
fn std.rt.ctl_floor_cap(c: WidthController) -> u32
```

Slot ceiling before self-returned leases, used to anchor the half-entitlement floor.

<div class="ref-item" id="std-rt-ctl_floor_periods"><a class="ref-name" href="#std-rt-ctl_floor_periods">std.rt.ctl_floor_periods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/width_ctl.blood#L247" target="_blank" rel="noopener" title="std.rt.ctl_floor_periods on GitHub">std/sys/width_ctl.blood ↗</a></div>

```blood sig
fn std.rt.ctl_floor_periods(dt_ns: u64, period_us: u64) -> u64
```

Fewest `period_us` CFS boundaries that can cross an unaligned `(t, t + dt_ns]` window.

<div class="ref-item" id="std-rt-ctl_floor_slots"><a class="ref-name" href="#std-rt-ctl_floor_slots">std.rt.ctl_floor_slots</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/width_ctl.blood#L408" target="_blank" rel="noopener" title="std.rt.ctl_floor_slots on GitHub">std/sys/width_ctl.blood ↗</a></div>

```blood sig
fn std.rt.ctl_floor_slots(c_eff_pm: u32, p: u32) -> u32
```

Half the CPU entitlement, capped by half the non-returned lease/slot baseline when lower.

<div class="ref-item" id="std-rt-ctl_mark_recovered"><a class="ref-name" href="#std-rt-ctl_mark_recovered">std.rt.ctl_mark_recovered</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/width_ctl.blood#L327" target="_blank" rel="noopener" title="std.rt.ctl_mark_recovered on GitHub">std/sys/width_ctl.blood ↗</a></div>

```blood sig
fn std.rt.ctl_mark_recovered(mut c: WidthController)
```

Records `c.target` as proven clean during recovery, clearing `pressure_from` once reached.

<div class="ref-item" id="std-rt-ctl_max_u64"><a class="ref-name" href="#std-rt-ctl_max_u64">std.rt.ctl_max_u64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/width_ctl.blood#L226" target="_blank" rel="noopener" title="std.rt.ctl_max_u64 on GitHub">std/sys/width_ctl.blood ↗</a></div>

```blood sig
fn std.rt.ctl_max_u64(a: u64, b: u64) -> u64
```

<div class="ref-item" id="std-rt-ctl_min_u64"><a class="ref-name" href="#std-rt-ctl_min_u64">std.rt.ctl_min_u64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/width_ctl.blood#L222" target="_blank" rel="noopener" title="std.rt.ctl_min_u64 on GitHub">std/sys/width_ctl.blood ↗</a></div>

```blood sig
fn std.rt.ctl_min_u64(a: u64, b: u64) -> u64
```

<div class="ref-item" id="std-rt-ctl_natural_throttle_pm"><a class="ref-name" href="#std-rt-ctl_natural_throttle_pm">std.rt.ctl_natural_throttle_pm</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/width_ctl.blood#L417" target="_blank" rel="noopener" title="std.rt.ctl_natural_throttle_pm on GitHub">std/sys/width_ctl.blood ↗</a></div>

```blood sig
fn std.rt.ctl_natural_throttle_pm(c_eff_pm: u32, target: u32) -> u64
```

The per-slot throttle a fractional quota causes on its own at `target`: `1 - c_eff / target`
per mille, or `0` when the entitlement covers every slot.

<div class="ref-item" id="std-rt-ctl_next_epoch"><a class="ref-name" href="#std-rt-ctl_next_epoch">std.rt.ctl_next_epoch</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/width_ctl.blood#L305" target="_blank" rel="noopener" title="std.rt.ctl_next_epoch on GitHub">std/sys/width_ctl.blood ↗</a></div>

```blood sig
fn std.rt.ctl_next_epoch(mut c: WidthController) -> u64
```

The next delay in `[base - jitter, base + jitter]` from xorshift64 state `rng`.

<div class="ref-item" id="std-rt-ctl_period_us"><a class="ref-name" href="#std-rt-ctl_period_us">std.rt.ctl_period_us</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/width_ctl.blood#L235" target="_blank" rel="noopener" title="std.rt.ctl_period_us on GitHub">std/sys/width_ctl.blood ↗</a></div>

```blood sig
fn std.rt.ctl_period_us(period_us: u64) -> u64
```

The CFS period in microseconds, defaulting a zero period to 100 ms.

<div class="ref-item" id="std-rt-ctl_reject_cooldown"><a class="ref-name" href="#std-rt-ctl_reject_cooldown">std.rt.ctl_reject_cooldown</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/width_ctl.blood#L338" target="_blank" rel="noopener" title="std.rt.ctl_reject_cooldown on GitHub">std/sys/width_ctl.blood ↗</a></div>

```blood sig
fn std.rt.ctl_reject_cooldown(mut c: WidthController)
```

Applies exponentially backed-off probe cooldown and counts a consecutive rejected probe.

<div class="ref-item" id="std-rt-ctl_reset_cfs_dirty"><a class="ref-name" href="#std-rt-ctl_reset_cfs_dirty">std.rt.ctl_reset_cfs_dirty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/width_ctl.blood#L291" target="_blank" rel="noopener" title="std.rt.ctl_reset_cfs_dirty on GitHub">std/sys/width_ctl.blood ↗</a></div>

```blood sig
fn std.rt.ctl_reset_cfs_dirty(mut c: WidthController)
```

Resets the uncounted CFS excess-accumulation window.

<div class="ref-item" id="std-rt-ctl_reset_cfs_windows"><a class="ref-name" href="#std-rt-ctl_reset_cfs_windows">std.rt.ctl_reset_cfs_windows</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/width_ctl.blood#L297" target="_blank" rel="noopener" title="std.rt.ctl_reset_cfs_windows on GitHub">std/sys/width_ctl.blood ↗</a></div>

```blood sig
fn std.rt.ctl_reset_cfs_windows(mut c: WidthController)
```

Resets both uncounted CFS fallback windows.

<div class="ref-item" id="std-rt-ctl_sat_add"><a class="ref-name" href="#std-rt-ctl_sat_add">std.rt.ctl_sat_add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/width_ctl.blood#L230" target="_blank" rel="noopener" title="std.rt.ctl_sat_add on GitHub">std/sys/width_ctl.blood ↗</a></div>

```blood sig
fn std.rt.ctl_sat_add(a: u64, b: u64) -> u64
```

<div class="ref-item" id="std-rt-darwin_trigger_wake"><a class="ref-name" href="#std-rt-darwin_trigger_wake">std.rt.darwin_trigger_wake</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/poll/backend.blood#L300" target="_blank" rel="noopener" title="std.rt.darwin_trigger_wake on GitHub">std/sys/poll/backend.blood ↗</a></div>

```blood sig
pub fn std.rt.darwin_trigger_wake(kq: i32, token: std.sys.Token) -> bool
```

Triggers the registered Darwin `EVFILT_USER` wake knote, retrying `EINTR`.

<div class="ref-item" id="std-rt-dns_read_ipv4"><a class="ref-name" href="#std-rt-dns_read_ipv4">std.rt.dns_read_ipv4</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/dns.blood#L535" target="_blank" rel="noopener" title="std.rt.dns_read_ipv4 on GitHub">std/sys/dns.blood ↗</a></div>

```blood sig
pub fn dns_read_ipv4(sa: u64, off: u64) -> [u8; 4]
```

Copies 4 IPv4 address bytes from `sa + off` (`sockaddr_in.sin_addr`).

<div class="ref-item" id="std-rt-dns_read_ipv6"><a class="ref-name" href="#std-rt-dns_read_ipv6">std.rt.dns_read_ipv6</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/dns.blood#L546" target="_blank" rel="noopener" title="std.rt.dns_read_ipv6 on GitHub">std/sys/dns.blood ↗</a></div>

```blood sig
pub fn dns_read_ipv6(sa: u64, off: u64) -> [u8; 16]
```

Copies 16 IPv6 address bytes from `sa + off` (`sockaddr_in6.sin6_addr`).

<div class="ref-item" id="std-rt-dns_read_u32_le"><a class="ref-name" href="#std-rt-dns_read_u32_le">std.rt.dns_read_u32_le</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/dns.blood#L520" target="_blank" rel="noopener" title="std.rt.dns_read_u32_le on GitHub">std/sys/dns.blood ↗</a></div>

```blood sig
pub fn dns_read_u32_le(base: u64, off: u64) -> u32
```

Reads a little-endian `u32` at `base + off` from a C-owned struct (`struct addrinfo`).

<div class="ref-item" id="std-rt-dns_read_u64"><a class="ref-name" href="#std-rt-dns_read_u64">std.rt.dns_read_u64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/dns.blood#L529" target="_blank" rel="noopener" title="std.rt.dns_read_u64 on GitHub">std/sys/dns.blood ↗</a></div>

```blood sig
pub fn dns_read_u64(base: u64, off: u64) -> u64
```

Reads an 8-byte aligned pointer / word at `base + off` from a C-owned struct.

<div class="ref-item" id="std-rt-linux_trigger_eventfd"><a class="ref-name" href="#std-rt-linux_trigger_eventfd">std.rt.linux_trigger_eventfd</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/poll/backend.blood#L223" target="_blank" rel="noopener" title="std.rt.linux_trigger_eventfd on GitHub">std/sys/poll/backend.blood ↗</a></div>

```blood sig
pub fn std.rt.linux_trigger_eventfd(efd: i32) -> bool
```

Writes `1u64` to Linux `eventfd` `efd` from the stack, retrying `EINTR` and treating `EAGAIN`
(counter already saturated at `u64::MAX - 1`, so already readable) as success.

<div class="ref-item" id="std-rt-parse_tasks_stats_env"><a class="ref-name" href="#std-rt-parse_tasks_stats_env">std.rt.parse_tasks_stats_env</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/clotmon.blood#L431" target="_blank" rel="noopener" title="std.rt.parse_tasks_stats_env on GitHub">std/sys/clotmon.blood ↗</a></div>

```blood sig
pub fn parse_tasks_stats_env(raw: Option<str>, fd_raw: Option<str>) -> TasksStatsConfig
```

Pure parser for `BLOOD_TASKS_STATS` and `BLOOD_TASKS_STATS_FD`: `BLOOD_TASKS_STATS="1"` or
`"stderr"` enables to stderr; a decimal fd in `BLOOD_TASKS_STATS_FD` (or in
`BLOOD_TASKS_STATS` other than 1) enables to that descriptor; unset, empty, `"0"`, `"off"`
and malformed values are disabled. An explicitly set but invalid FD disables.

<div class="ref-item" id="std-rt-poll_cancel_wake"><a class="ref-name" href="#std-rt-poll_cancel_wake">std.rt.poll_cancel_wake</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/poll.blood#L789" target="_blank" rel="noopener" title="std.rt.poll_cancel_wake on GitHub">std/sys/poll.blood ↗</a></div>

```blood sig
pub fn std.rt.poll_cancel_wake(cell: u64)
```

Ends a [`std.sys.Poll.Live`](std-sys.html#std-sys-Poll-Live) wait whose task scope was cancelled: `std.tasks` calls it from a
native cancel for the wait node armed on that scope, while the waiting thread still holds the
queue (its wait has not returned, so the cell is alive). Sets `WAKE_FLAG_CANCEL` and signals the
kernel channel through the same in-flight barrier as [`std.sys.Waker.wake`](std-sys.html#std-sys-Waker-wake), but never sets
`WAKE_STATE_PENDING`, so the wait returns early and reports no event for it (`wake_consume`).

<div class="ref-item" id="std-rt-push_base36_u64"><a class="ref-name" href="#std-rt-push_base36_u64">std.rt.push_base36_u64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/tree.blood#L33" target="_blank" rel="noopener" title="std.rt.push_base36_u64 on GitHub">std/sys/fs/tree.blood ↗</a></div>

```blood sig
pub fn std.rt.push_base36_u64(mut out: str, value: u64)
```

Appends `value` in lowercase base36 (`0-9a-z`), keeping a full 64-bit value to at most 13 bytes
and safe on case-insensitive filesystems.

<div class="ref-item" id="std-rt-tasks_stats_emit"><a class="ref-name" href="#std-rt-tasks_stats_emit">std.rt.tasks_stats_emit</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/clotmon.blood#L571" target="_blank" rel="noopener" title="std.rt.tasks_stats_emit on GitHub">std/sys/clotmon.blood ↗</a></div>

```blood sig
pub fn tasks_stats_emit(mut out: [u8], cfg: TasksStatsConfig, stats: TasksStats, snap: std.sys.TelemetrySnapshot, cm: ClotmonSnapshot) -> u64
```

Writes one stats line when `cfg` is enabled; the disabled path returns 0 without touching
`out` or allocating.

<div class="ref-item" id="std-rt-tasks_stats_write_json"><a class="ref-name" href="#std-rt-tasks_stats_write_json">std.rt.tasks_stats_write_json</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/clotmon.blood#L525" target="_blank" rel="noopener" title="std.rt.tasks_stats_write_json on GitHub">std/sys/clotmon.blood ↗</a></div>

```blood sig
pub fn tasks_stats_write_json(mut out: [u8], stats: TasksStats, snap: std.sys.TelemetrySnapshot, cm: ClotmonSnapshot) -> u64
```

Formats one compact NDJSON line (`blood.tasks.stats.v1`, ending in `\n`) into `out` from a
caller buffer with no heap allocation. Returns bytes written, or 0 when `out` is too small.
Fields are TasksStats in declaration order (with `handoffs_clotmon` from `cm` between
`handoffs_explicit` and `handoffs_aba_retries`), then host telemetry, then Clotmon fields.
The v1 key `clotmon_retakes` is always 0: Clotmon never takes `P` from a running carrier.

<div class="ref-item" id="std-rt-temp_leaf"><a class="ref-name" href="#std-rt-temp_leaf">std.rt.temp_leaf</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/tree.blood#L54" target="_blank" rel="noopener" title="std.rt.temp_leaf on GitHub">std/sys/fs/tree.blood ↗</a></div>

```blood sig
pub fn std.rt.temp_leaf(prefix: str, suffix: str) -> str
```

Formats `.<prefix><suffix>`, trimming `prefix` at a UTF-8 boundary so the leaf stays within
`TEMP_NAME_MAX` (255 bytes) when `suffix` fits (otherwise `prefix` is trimmed to empty).

<div class="ref-item" id="std-rt-temp_nonce"><a class="ref-name" href="#std-rt-temp_nonce">std.rt.temp_nonce</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/tree.blood#L27" target="_blank" rel="noopener" title="std.rt.temp_nonce on GitHub">std/sys/fs/tree.blood ↗</a></div>

```blood sig
pub fn std.rt.temp_nonce(pid: i32, hint: str) -> u64
```

Unpredictable 64-bit starting nonce for temp files/dirs: draws 8 bytes from OS entropy
(`BCryptGenRandom` on Windows, `getentropy` on POSIX/WASI), falling back to SplitMix64 over
monotonic time, `pid`, and `hint` bytes if unavailable.

<div class="ref-item" id="std-rt-temp_nonce_bytes"><a class="ref-name" href="#std-rt-temp_nonce_bytes">std.rt.temp_nonce_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/tree.blood#L737" target="_blank" rel="noopener" title="std.rt.temp_nonce_bytes on GitHub">std/sys/fs/tree.blood ↗</a></div>

```blood sig
pub fn std.rt.temp_nonce_bytes(pid: i32, hint: [u8]) -> u64
```

Byte-slice counterpart of [`std.rt.temp_nonce`](std-sys.html#std-rt-temp_nonce).

<div class="ref-item" id="std-rt-utf8_encode_utf16_nul_at"><a class="ref-name" href="#std-rt-utf8_encode_utf16_nul_at">std.rt.utf8_encode_utf16_nul_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/paths.blood#L388" target="_blank" rel="noopener" title="std.rt.utf8_encode_utf16_nul_at on GitHub">std/sys/pal/win/paths.blood ↗</a></div>

```blood sig
pub fn std.rt.utf8_encode_utf16_nul_at(s: str, base: u64, off: u64)
```

Encodes `s` plus one trailing `0u16` NUL as little-endian UTF-16 directly into `base + off`
without allocating. Callers must reserve at least `utf8_utf16_nul_units(s) * 2` bytes.

<div class="ref-item" id="std-rt-utf8_utf16_nul_units"><a class="ref-name" href="#std-rt-utf8_utf16_nul_units">std.rt.utf8_utf16_nul_units</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/paths.blood#L380" target="_blank" rel="noopener" title="std.rt.utf8_utf16_nul_units on GitHub">std/sys/pal/win/paths.blood ↗</a></div>

```blood sig
pub fn std.rt.utf8_utf16_nul_units(s: str) -> std.Option<u64>
```

Exact UTF-16 code-unit count of `s` including one trailing `0u16` NUL, without allocating.
Returns `.None` if adding the trailing NUL would overflow `u64`.

<div class="ref-item" id="std-rt-win_closesocket"><a class="ref-name" href="#std-rt-win_closesocket">std.rt.win_closesocket</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/net/waker.blood#L40" target="_blank" rel="noopener" title="std.rt.win_closesocket on GitHub">std/sys/pal/win/net/waker.blood ↗</a></div>

```blood sig
pub fn std.rt.win_closesocket(sock: u64) -> i32
```

Closes a raw Winsock `SOCKET`, returning the raw `closesocket` status (`0` on success,
`SOCKET_ERROR` on failure). Shared with `std/os/win_fd_table.blood` so `closesocket` is
declared once across `std/`.

<div class="ref-item" id="std-rt-win_cwd"><a class="ref-name" href="#std-rt-win_cwd">std.rt.win_cwd</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/fs/dir.blood#L230" target="_blank" rel="noopener" title="std.rt.win_cwd on GitHub">std/sys/pal/win/fs/dir.blood ↗</a></div>

```blood sig
pub fn std.rt.win_cwd() -> str fails { std.os.Errno }
```

Reads the current working directory via `GetCurrentDirectoryW`.

<div class="ref-item" id="std-rt-win_exists"><a class="ref-name" href="#std-rt-win_exists">std.rt.win_exists</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/fs/meta.blood#L514" target="_blank" rel="noopener" title="std.rt.win_exists on GitHub">std/sys/pal/win/fs/meta.blood ↗</a></div>

```blood sig
pub fn std.rt.win_exists(path: str) -> bool fails { std.os.Errno }
```

Fast single-syscall `exists` probe via `GetFileAttributesExW` (handling `APPEXECLINK` safely).
Uses `WinWideScratch` for zero heap allocations on paths `<= 271` final UTF-16 units.

<div class="ref-item" id="std-rt-win_fchmod"><a class="ref-name" href="#std-rt-win_fchmod">std.rt.win_fchmod</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/fs/meta.blood#L33" target="_blank" rel="noopener" title="std.rt.win_fchmod on GitHub">std/sys/pal/win/fs/meta.blood ↗</a></div>

```blood sig
pub fn std.rt.win_fchmod(raw: i32, mode: u32) fails { std.os.Errno }
```

Applies POSIX write-bit clearance (`mode & 0o222 == 0`) to `FILE_ATTRIBUTE_READONLY` on `raw`
via `SetFileInformationByHandle(FileBasicInfo)`, clearing `FILE_ATTRIBUTE_NORMAL` when setting
`READONLY` (never emitting invalid `0x81`). When `raw` was opened `O_RDONLY` without
`FILE_WRITE_ATTRIBUTES` (`ERROR_ACCESS_DENIED`), reopens the handle via `ReOpenFile` with
`FILE_WRITE_ATTRIBUTES` + `WIN_SHARE_ALL`, applies `FileBasicInfo`, and closes the temporary
handle.

<div class="ref-item" id="std-rt-win_fd_resolve_socket"><a class="ref-name" href="#std-rt-win_fd_resolve_socket">std.rt.win_fd_resolve_socket</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/net/waker.blood#L8" target="_blank" rel="noopener" title="std.rt.win_fd_resolve_socket on GitHub">std/sys/pal/win/net/waker.blood ↗</a></div>

```blood sig
pub fn std.rt.win_fd_resolve_socket(raw: i32) -> (u64, u32) fails { std.os.Errno }
```

Pins `win_fd_table` descriptor `raw`, verifies it holds a live `WinFdKind.Socket`, and returns
its Win64 Winsock `SOCKET` handle paired with its current slot generation `gen32` (captured
atomically while pinned so `Poll.Live` can detect close+reuse ABA). Fails `EBADF` for
invalid/closed descriptors and `ENOTSOCK` for non-socket handles (`File`, `Pipe`, `Dir`, `Null`).

<div class="ref-item" id="std-rt-win_flock"><a class="ref-name" href="#std-rt-win_flock">std.rt.win_flock</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/fs/io.blood#L929" target="_blank" rel="noopener" title="std.rt.win_flock on GitHub">std/sys/pal/win/fs/io.blood ↗</a></div>

```blood sig
pub fn std.rt.win_flock(raw: i32, mode: std.os.FlockMode) fails { std.os.Errno }
```

Takes or releases a whole-file sentinel lock (`0x7FFF_FFFF_0000_0000`, `1`B) or exact
byte-range lock on `raw` via `LockFileEx` / `UnlockFileEx`.

Whole-file modes track one lock per descriptor slot behind a slot-local transition gate (other
slots do not share it; `std` has no Windows `dup`/`dup2`, and callers must not mutate the
sentinel byte directly via `std.os.with_win32_handle` or alias two imported stdio handles onto
one locked file object). Re-requesting the held mode on an idle slot is a lock-free no-op;
converting between shared and exclusive unlocks first and then locks the new mode (non-atomic,
matching Linux `flock(2)`; if `UnlockFileEx` succeeds and the new `LockFileEx` fails, the slot
is left unlocked). Non-blocking requests fail `EAGAIN` if another thread is mid-transition on
the same slot; blocking requests and `Unlock` wait on the slot gate.

Byte ranges overlapping the reserved sentinel byte fail `EINVAL`. Win32 exposes no read-only
`F_GETLK` query, so `RangeTestExclusive` fails `ENOSYS` without mutating lock state;
`RangeUnlock` requires an exact prior lock match and propagates `ERROR_NOT_LOCKED` (`EINVAL`).

<div class="ref-item" id="std-rt-win_fstatat"><a class="ref-name" href="#std-rt-win_fstatat">std.rt.win_fstatat</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/fs/meta.blood#L453" target="_blank" rel="noopener" title="std.rt.win_fstatat on GitHub">std/sys/pal/win/fs/meta.blood ↗</a></div>

```blood sig
pub fn std.rt.win_fstatat(raw_dir: i32, rel_bytes: [u8], mut st: std.sys.CStat, flags: i32) fails { std.os.Errno }
```

Handle-relative `fstatat` on Windows via `NtCreateFile(RootDirectory = pinned_dir_handle)`.

<div class="ref-item" id="std-rt-win_ftruncate"><a class="ref-name" href="#std-rt-win_ftruncate">std.rt.win_ftruncate</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/fs/io.blood#L617" target="_blank" rel="noopener" title="std.rt.win_ftruncate on GitHub">std/sys/pal/win/fs/io.blood ↗</a></div>

```blood sig
pub fn std.rt.win_ftruncate(raw: i32, len: u64) fails { std.os.Errno }
```

Atomically truncates or extends `raw` to exactly `len` bytes via
`SetFileInformationByHandle(FileEndOfFileInfo)` without mutating the file cursor.

<div class="ref-item" id="std-rt-win_link"><a class="ref-name" href="#std-rt-win_link">std.rt.win_link</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/fs/mutate.blood#L796" target="_blank" rel="noopener" title="std.rt.win_link on GitHub">std/sys/pal/win/fs/mutate.blood ↗</a></div>

```blood sig
pub fn std.rt.win_link(from: str, to: str) fails { std.os.Errno }
```

Hard-links existing `from` to new path `to` via `CreateHardLinkW(to, from, NULL)`.
Uses dual caller-owned `WinWideScratch` buffers (zero heap allocs for paths `<= 271` units).

<div class="ref-item" id="std-rt-win_link_at"><a class="ref-name" href="#std-rt-win_link_at">std.rt.win_link_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/fs/mutate.blood#L838" target="_blank" rel="noopener" title="std.rt.win_link_at on GitHub">std/sys/pal/win/fs/mutate.blood ↗</a></div>

```blood sig
pub fn std.rt.win_link_at(old_dir: i32, old_rel: [u8], new_dir: i32, new_rel: [u8]) fails { std.os.Errno }
```

Hard-links `(old_dir, old_rel)` to `(new_dir, new_rel)` via `CreateHardLinkW`.

<div class="ref-item" id="std-rt-win_load_system_dll"><a class="ref-name" href="#std-rt-win_load_system_dll">std.rt.win_load_system_dll</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/kernel.blood#L285" target="_blank" rel="noopener" title="std.rt.win_load_system_dll on GitHub">std/sys/pal/win/kernel.blood ↗</a></div>

```blood sig
pub fn win_load_system_dll(dll_name: str) -> Result<u64, u32>
```

Loads a Windows system DLL strictly from `%SystemRoot%\System32`
(`LOAD_LIBRARY_SEARCH_SYSTEM32`) via `LoadLibraryExW`, preventing DLL search-order hijacking.
Rejects empty names, `.`, `..`, `/`, `\`, `:`, and embedded NUL bytes with
`Err { error: 87u32 }` (`ERROR_INVALID_PARAMETER`) on all targets. Otherwise returns
`Ok { value: hmod }` on success, `Err { error: win32_error }` on failure, or
`Err { error: 0u32 }` on non-Windows targets. Callers release the module handle with
`std.rt.WinKernelSys.free_library(hmod)`.

<div class="ref-item" id="std-rt-win_lseek"><a class="ref-name" href="#std-rt-win_lseek">std.rt.win_lseek</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/fs/io.blood#L428" target="_blank" rel="noopener" title="std.rt.win_lseek on GitHub">std/sys/pal/win/fs/io.blood ↗</a></div>

```blood sig
pub fn std.rt.win_lseek(raw: i32, offset: i64, whence: i32) -> u64 fails { std.os.Errno }
```

Repositions `raw`'s file offset via `SetFilePointerEx`.

<div class="ref-item" id="std-rt-win_mkdir"><a class="ref-name" href="#std-rt-win_mkdir">std.rt.win_mkdir</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/fs/dir.blood#L7" target="_blank" rel="noopener" title="std.rt.win_mkdir on GitHub">std/sys/pal/win/fs/dir.blood ↗</a></div>

```blood sig
pub fn std.rt.win_mkdir(path: str) fails { std.os.Errno }
```

Creates directory `path` via `CreateDirectoryW` using caller-owned `WinWideScratch`
(zero heap allocs for paths `<= 271` final UTF-16 units).

<div class="ref-item" id="std-rt-win_mkdir_at"><a class="ref-name" href="#std-rt-win_mkdir_at">std.rt.win_mkdir_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/fs/dir.blood#L42" target="_blank" rel="noopener" title="std.rt.win_mkdir_at on GitHub">std/sys/pal/win/fs/dir.blood ↗</a></div>

```blood sig
pub fn std.rt.win_mkdir_at(raw_dir: i32, rel_bytes: [u8]) fails { std.os.Errno }
```

Handle-relative `mkdirat` via `NtCreateFile(RootDirectory, FILE_CREATE | FILE_DIRECTORY_FILE)`.

<div class="ref-item" id="std-rt-win_net_accept"><a class="ref-name" href="#std-rt-win_net_accept">std.rt.win_net_accept</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/net.blood#L710" target="_blank" rel="noopener" title="std.rt.win_net_accept on GitHub">std/sys/pal/win/net.blood ↗</a></div>

```blood sig
pub fn std.rt.win_net_accept(lraw: i32) -> std.os.Fd fails { std.os.Errno }
```

Accepts a blocking TCP connection on Windows listener `lraw`, non-inheritable with `TCP_NODELAY`.

<div class="ref-item" id="std-rt-win_net_accept_nonblocking"><a class="ref-name" href="#std-rt-win_net_accept_nonblocking">std.rt.win_net_accept_nonblocking</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/net.blood#L716" target="_blank" rel="noopener" title="std.rt.win_net_accept_nonblocking on GitHub">std/sys/pal/win/net.blood ↗</a></div>

```blood sig
pub fn std.rt.win_net_accept_nonblocking(lraw: i32) -> std.os.Fd fails { std.os.Errno }
```

Accepts a non-blocking TCP connection on Windows listener `lraw`, non-inheritable with
`TCP_NODELAY`.

<div class="ref-item" id="std-rt-win_net_bind"><a class="ref-name" href="#std-rt-win_net_bind">std.rt.win_net_bind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/net/datagram.blood#L6" target="_blank" rel="noopener" title="std.rt.win_net_bind on GitHub">std/sys/pal/win/net/datagram.blood ↗</a></div>

```blood sig
pub fn std.rt.win_net_bind(raw: i32, addr: std.sys.SocketAddr) fails { std.os.Errno }
```

Binds Windows socket `raw` to IPv4 or IPv6 `addr` with `SO_EXCLUSIVEADDRUSE` (never
`SO_REUSEADDR`), encoded via [`std.os.sockaddr_encode`](std-os.html#std-os-sockaddr_encode).

<div class="ref-item" id="std-rt-win_net_bind_listen"><a class="ref-name" href="#std-rt-win_net_bind_listen">std.rt.win_net_bind_listen</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/net.blood#L608" target="_blank" rel="noopener" title="std.rt.win_net_bind_listen on GitHub">std/sys/pal/win/net.blood ↗</a></div>

```blood sig
pub fn std.rt.win_net_bind_listen(raw: i32, addr: std.sys.SocketAddr, options: std.sys.ListenOptions) fails { std.os.Errno }
```

Configures listener options, binds `raw` to IPv4 or IPv6 `addr`, and listens with
`options.backlog`.

On Windows, `reuse_port: true` fails cleanly with `ENOPROTOOPT` (Winsock has no `SO_REUSEPORT`).
Ordinary listeners set `SO_EXCLUSIVEADDRUSE` (`-5`) and never set Winsock `SO_REUSEADDR` (which
allows active port hijacking).

<div class="ref-item" id="std-rt-win_net_bytes_readable"><a class="ref-name" href="#std-rt-win_net_bytes_readable">std.rt.win_net_bytes_readable</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/net/datagram.blood#L203" target="_blank" rel="noopener" title="std.rt.win_net_bytes_readable on GitHub">std/sys/pal/win/net/datagram.blood ↗</a></div>

```blood sig
pub fn std.rt.win_net_bytes_readable(raw: i32) -> u64 fails { std.os.Errno }
```

Bytes immediately readable on Windows socket `raw` via `ioctlsocket(sock, FIONREAD, &avail)`.

<div class="ref-item" id="std-rt-win_net_connect_blocking"><a class="ref-name" href="#std-rt-win_net_connect_blocking">std.rt.win_net_connect_blocking</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/net/connect_dns.blood#L64" target="_blank" rel="noopener" title="std.rt.win_net_connect_blocking on GitHub">std/sys/pal/win/net/connect_dns.blood ↗</a></div>

```blood sig
pub fn std.rt.win_net_connect_blocking(raw: i32, sin: std.os.SockAddrIn, namelen: i32) fails { std.os.Errno }
```

Blocking IPv4 or IPv6 Winsock `connect` on `raw` with `namelen` (`16` or `28`), completing via
`WSAPoll` + `SO_ERROR` on `WSAEINTR`. Public direct caller, so the wait never slices or calls
`std.rt.pool_block_hint()`.

<div class="ref-item" id="std-rt-win_net_connect_deadline"><a class="ref-name" href="#std-rt-win_net_connect_deadline">std.rt.win_net_connect_deadline</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/net/connect_dns.blood#L146" target="_blank" rel="noopener" title="std.rt.win_net_connect_deadline on GitHub">std/sys/pal/win/net/connect_dns.blood ↗</a></div>

```blood sig
pub fn std.rt.win_net_connect_deadline(raw: i32, sin: std.os.SockAddrIn, namelen: i32, deadline: std.os.Timespec) fails { std.os.Errno }
```

Deadline-bounded IPv4 or IPv6 Winsock `connect` on `raw` with `namelen` (`16` or `28`):
computes the monotonic instant from `deadline` and delegates to
`std.os.win_net_connect_deadline_at`.

<div class="ref-item" id="std-rt-win_net_connect_finish"><a class="ref-name" href="#std-rt-win_net_connect_finish">std.rt.win_net_connect_finish</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/net/connect_dns.blood#L399" target="_blank" rel="noopener" title="std.rt.win_net_connect_finish on GitHub">std/sys/pal/win/net/connect_dns.blood ↗</a></div>

```blood sig
pub fn std.rt.win_net_connect_finish(raw: i32) fails { std.os.Errno }
```

Completes a non-blocking Winsock `connect` on `raw`: checks `SO_ERROR` (translating non-zero
Winsock errors via `wsa_err_to_errno`) and applies `TCP_NODELAY` (Windows `stream_options`),
preserving `FIONBIO`. Leaves `raw` open on failure so the caller closes it.

<div class="ref-item" id="std-rt-win_net_connect_start"><a class="ref-name" href="#std-rt-win_net_connect_start">std.rt.win_net_connect_start</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/net/connect_dns.blood#L384" target="_blank" rel="noopener" title="std.rt.win_net_connect_start on GitHub">std/sys/pal/win/net/connect_dns.blood ↗</a></div>

```blood sig
pub fn std.rt.win_net_connect_start(addr: std.sys.SocketAddr) -> std.os.TcpConnectStart fails { std.os.Errno }
```

Opens a non-blocking, non-inheritable IPv4 or IPv6 Winsock TCP socket and begins connecting to
`addr`. Returns `Connected` (with `TCP_NODELAY` applied) on immediate completion, or `InProgress`
on `WSAEWOULDBLOCK` (`EAGAIN`), `WSAEINPROGRESS`, or `WSAEINTR`. Closes the socket before
returning on any error.

<div class="ref-item" id="std-rt-win_net_freeaddrinfo"><a class="ref-name" href="#std-rt-win_net_freeaddrinfo">std.rt.win_net_freeaddrinfo</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/net/connect_dns.blood#L420" target="_blank" rel="noopener" title="std.rt.win_net_freeaddrinfo on GitHub">std/sys/pal/win/net/connect_dns.blood ↗</a></div>

```blood sig
pub fn std.rt.win_net_freeaddrinfo(res_addr: u64)
```

Frees an `ADDRINFOA` list returned by `std.rt.win_net_getaddrinfo` via Winsock2 `freeaddrinfo`.

<div class="ref-item" id="std-rt-win_net_get_option_raw"><a class="ref-name" href="#std-rt-win_net_get_option_raw">std.rt.win_net_get_option_raw</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/net.blood#L556" target="_blank" rel="noopener" title="std.rt.win_net_get_option_raw on GitHub">std/sys/pal/win/net.blood ↗</a></div>

```blood sig
pub fn std.rt.win_net_get_option_raw(raw: i32, level: i32, name: i32) -> i32 fails { std.os.Errno }
```

Reads integer socket option `name` at `level` on Windows socket `raw` via `getsockopt`.

<div class="ref-item" id="std-rt-win_net_getaddrinfo"><a class="ref-name" href="#std-rt-win_net_getaddrinfo">std.rt.win_net_getaddrinfo</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/net/connect_dns.blood#L410" target="_blank" rel="noopener" title="std.rt.win_net_getaddrinfo on GitHub">std/sys/pal/win/net/connect_dns.blood ↗</a></div>

```blood sig
pub fn std.rt.win_net_getaddrinfo(node: std.ffi.CStr, hints: std.sys.CAddrInfo, mut res_addr: u64) -> i32
```

Calls Winsock2 `getaddrinfo` with a `std.ffi.CStr` hostname (`service == NULL`) and writes the
resulting `ADDRINFOA *` address into `res_addr`. Caller must call `std.sys.wsa_ensure()` first
and free non-zero `res_addr` with `std.rt.win_net_freeaddrinfo`.

<div class="ref-item" id="std-rt-win_net_join_multicast_v4"><a class="ref-name" href="#std-rt-win_net_join_multicast_v4">std.rt.win_net_join_multicast_v4</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/net.blood#L434" target="_blank" rel="noopener" title="std.rt.win_net_join_multicast_v4 on GitHub">std/sys/pal/win/net.blood ↗</a></div>

```blood sig
pub fn std.rt.win_net_join_multicast_v4(raw: i32, multiaddr_be: u32, interface_be: u32) fails { std.os.Errno }
```

Joins Windows socket `raw` to an IPv4 multicast group via `setsockopt(IP_ADD_MEMBERSHIP)`.
Both `multiaddr_be` and `interface_be` are in network byte order.

<div class="ref-item" id="std-rt-win_net_local_addrs"><a class="ref-name" href="#std-rt-win_net_local_addrs">std.rt.win_net_local_addrs</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/net.blood#L488" target="_blank" rel="noopener" title="std.rt.win_net_local_addrs on GitHub">std/sys/pal/win/net.blood ↗</a></div>

```blood sig
pub fn std.rt.win_net_local_addrs() -> Vec<u32> fails { std.os.Errno }
```

Enumerates local IPv4 addresses of `IFF_UP` interfaces on Windows via `ws2_32`
`WSAIoctl(SIO_GET_INTERFACE_LIST)` without linking `iphlpapi`.

<div class="ref-item" id="std-rt-win_net_port_of"><a class="ref-name" href="#std-rt-win_net_port_of">std.rt.win_net_port_of</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/net/datagram.blood#L148" target="_blank" rel="noopener" title="std.rt.win_net_port_of on GitHub">std/sys/pal/win/net/datagram.blood ↗</a></div>

```blood sig
pub fn std.rt.win_net_port_of(raw: i32) -> u16 fails { std.os.Errno }
```

Reads the host-byte-order local port bound to Windows socket `raw` via `getsockname`.
Returns `0u16` when Winsock reports `WSAEINVAL` (unbound socket, matching POSIX `getsockname`).

<div class="ref-item" id="std-rt-win_net_recv"><a class="ref-name" href="#std-rt-win_net_recv">std.rt.win_net_recv</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/net.blood#L750" target="_blank" rel="noopener" title="std.rt.win_net_recv on GitHub">std/sys/pal/win/net.blood ↗</a></div>

```blood sig
pub fn std.rt.win_net_recv(raw: i32, mut buf: [u8]) -> u64 fails { std.os.Errno }
```

Receives up to `min(buf.len, 0x7FFF_FFFF)` bytes from Windows socket `raw` via Winsock `recv`,
retrying `EINTR` and returning `0` on clean EOF.

<div class="ref-item" id="std-rt-win_net_recv_from_into"><a class="ref-name" href="#std-rt-win_net_recv_from_into">std.rt.win_net_recv_from_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/net/datagram.blood#L56" target="_blank" rel="noopener" title="std.rt.win_net_recv_from_into on GitHub">std/sys/pal/win/net/datagram.blood ↗</a></div>

```blood sig
pub fn std.rt.win_net_recv_from_into(fd: std.os.Fd, mut into: std.bytes.Bytes, max: u64) -> std.sys.DatagramInfo fails { std.os.Errno }
```

Receives one IPv4 or IPv6 datagram from Windows socket `fd` onto the end of `into`, accepting
at most `max` bytes. Uses a non-NULL stack dummy (`WinWakerByte`) when `max == 0`, resets
`SockLen` to `128` on every retry, decodes `AF_INET` (`>= 16`) and `AF_INET6` (`>= 28`)
via [`std.os.sockaddr_decode`](std-os.html#std-os-sockaddr_decode), maps `WSAEMSGSIZE` to `EMSGSIZE` while restoring `into`,
and treats `len == 0` as a valid empty datagram (never EOF).

<div class="ref-item" id="std-rt-win_net_recv_into"><a class="ref-name" href="#std-rt-win_net_recv_into">std.rt.win_net_recv_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/net.blood#L780" target="_blank" rel="noopener" title="std.rt.win_net_recv_into on GitHub">std/sys/pal/win/net.blood ↗</a></div>

```blood sig
pub fn std.rt.win_net_recv_into(fd: std.os.Fd, mut into: std.bytes.Bytes, max_bytes: u64) -> u64 fails { std.os.Errno }
```

Receives once from Windows socket `fd` directly into `into`'s spare tail, capped at
`min(max_bytes, std.sys.WIN_NET_IO_MAX)` even when `into` holds more spare capacity. Returns
`0` immediately without reserving or reading when `max_bytes == 0`, fails `ENOMEM` if
`into.len()` plus the clamped cap overflows `u64`, and restores `into`'s length on error.

<div class="ref-item" id="std-rt-win_net_send"><a class="ref-name" href="#std-rt-win_net_send">std.rt.win_net_send</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/net.blood#L722" target="_blank" rel="noopener" title="std.rt.win_net_send on GitHub">std/sys/pal/win/net.blood ↗</a></div>

```blood sig
pub fn std.rt.win_net_send(raw: i32, bytes: [u8]) -> u64 fails { std.os.Errno }
```

Sends up to `min(bytes.len, 0x7FFF_FFFF)` bytes on Windows socket `raw` via Winsock `send`,
retrying `EINTR` and preserving partial progress.

<div class="ref-item" id="std-rt-win_net_send_to"><a class="ref-name" href="#std-rt-win_net_send_to">std.rt.win_net_send_to</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/net/datagram.blood#L17" target="_blank" rel="noopener" title="std.rt.win_net_send_to on GitHub">std/sys/pal/win/net/datagram.blood ↗</a></div>

```blood sig
pub fn std.rt.win_net_send_to(raw: i32, addr: std.sys.SocketAddr, bytes: [u8]) -> u64 fails { std.os.Errno }
```

Sends `bytes` as one whole IPv4 or IPv6 datagram on Windows socket `raw` to `addr`, encoded via
[`std.os.sockaddr_encode`](std-os.html#std-os-sockaddr_encode). Uses a non-NULL stack dummy (`WinWakerByte`) for 0-byte datagrams,
never `win_ptr(0)`, and fails `EMSGSIZE` rather than splitting payloads past `WIN_NET_IO_MAX`.

<div class="ref-item" id="std-rt-win_net_set_nonblocking"><a class="ref-name" href="#std-rt-win_net_set_nonblocking">std.rt.win_net_set_nonblocking</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/net.blood#L581" target="_blank" rel="noopener" title="std.rt.win_net_set_nonblocking on GitHub">std/sys/pal/win/net.blood ↗</a></div>

```blood sig
pub fn std.rt.win_net_set_nonblocking(raw: i32, mode: u32) fails { std.os.Errno }
```

Sets (`mode != 0`) or clears (`mode == 0`) non-blocking mode on Windows socket `raw` via
`ioctlsocket(sock, FIONBIO, &arg)` and mirrors `WIN_FD_FLAG_NONBLOCK` in `win_fd_table`.

<div class="ref-item" id="std-rt-win_net_set_option_raw"><a class="ref-name" href="#std-rt-win_net_set_option_raw">std.rt.win_net_set_option_raw</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/net.blood#L410" target="_blank" rel="noopener" title="std.rt.win_net_set_option_raw on GitHub">std/sys/pal/win/net.blood ↗</a></div>

```blood sig
pub fn std.rt.win_net_set_option_raw(raw: i32, level: i32, name: i32, value: i32) fails { std.os.Errno }
```

Sets integer socket option `name` at `level` on Windows socket `raw` via `setsockopt`.

<div class="ref-item" id="std-rt-win_net_shutdown_write"><a class="ref-name" href="#std-rt-win_net_shutdown_write">std.rt.win_net_shutdown_write</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/net.blood#L816" target="_blank" rel="noopener" title="std.rt.win_net_shutdown_write on GitHub">std/sys/pal/win/net.blood ↗</a></div>

```blood sig
pub fn std.rt.win_net_shutdown_write(raw: i32) fails { std.os.Errno }
```

Shuts down the write half of Windows socket `raw` (`SD_SEND = 1`).

<div class="ref-item" id="std-rt-win_net_socket_of"><a class="ref-name" href="#std-rt-win_net_socket_of">std.rt.win_net_socket_of</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/net.blood#L392" target="_blank" rel="noopener" title="std.rt.win_net_socket_of on GitHub">std/sys/pal/win/net.blood ↗</a></div>

```blood sig
pub fn std.rt.win_net_socket_of(ty: i32) -> i32 fails { std.os.Errno }
```

<div class="ref-item" id="std-rt-win_net_socket_of_v6"><a class="ref-name" href="#std-rt-win_net_socket_of_v6">std.rt.win_net_socket_of_v6</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/net.blood#L402" target="_blank" rel="noopener" title="std.rt.win_net_socket_of_v6 on GitHub">std/sys/pal/win/net.blood ↗</a></div>

```blood sig
pub fn std.rt.win_net_socket_of_v6(ty: i32) -> i32 fails { std.os.Errno }
```

Opens a non-inheritable overlapped IPv6 (`AF_INET6`) Winsock2 socket (`WSASocketW` +
`WSA_FLAG_OVERLAPPED | WSA_FLAG_NO_HANDLE_INHERIT`), disabling `SIO_UDP_CONNRESET` on datagram
sockets. Leaves Windows' default `IPV6_V6ONLY` (`1`) unchanged.

<div class="ref-item" id="std-rt-win_open"><a class="ref-name" href="#std-rt-win_open">std.rt.win_open</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/fs/open.blood#L850" target="_blank" rel="noopener" title="std.rt.win_open on GitHub">std/sys/pal/win/fs/open.blood ↗</a></div>

```blood sig
pub fn std.rt.win_open(path: str, flags: i32, _mode: u32) -> i32 fails { std.os.Errno }
```

Opens `path` on Windows with POSIX-equivalent `flags` and returns a descriptor table index.
Uses caller-owned `WinWideScratch` for zero heap allocations on paths `<= 271` final units.

<div class="ref-item" id="std-rt-win_open_at"><a class="ref-name" href="#std-rt-win_open_at">std.rt.win_open_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/fs/open.blood#L877" target="_blank" rel="noopener" title="std.rt.win_open_at on GitHub">std/sys/pal/win/fs/open.blood ↗</a></div>

```blood sig
pub fn std.rt.win_open_at(raw_dir: i32, rel_bytes: [u8], flags: i32, mode: u32) -> i32 fails { std.os.Errno }
```

Opens `rel_bytes` relative to directory descriptor `raw_dir` (or `AT_FDCWD`) on Windows.
Uses kernel handle-relative `NtCreateFile(RootDirectory = pinned_dir_handle)` for relative
names so concurrent ancestor renames or junction swaps cannot redirect the open.

<div class="ref-item" id="std-rt-win_opt_ptr"><a class="ref-name" href="#std-rt-win_opt_ptr">std.rt.win_opt_ptr</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/kernel.blood#L47" target="_blank" rel="noopener" title="std.rt.win_opt_ptr on GitHub">std/sys/pal/win/kernel.blood ↗</a></div>

```blood sig
pub fn win_opt_ptr(addr: u64) -> Option<WinPtr>
```

Wraps a raw address or handle into a nullable `WinPtr` (`0` becomes `None` / C `NULL`).

<div class="ref-item" id="std-rt-win_opt_ptr_raw"><a class="ref-name" href="#std-rt-win_opt_ptr_raw">std.rt.win_opt_ptr_raw</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/kernel.blood#L58" target="_blank" rel="noopener" title="std.rt.win_opt_ptr_raw on GitHub">std/sys/pal/win/kernel.blood ↗</a></div>

```blood sig
pub fn win_opt_ptr_raw(opt: Option<WinPtr>) -> u64
```

Extracts the raw `u64` address/handle from a nullable `WinPtr` (`None` -> `0`).

<div class="ref-item" id="std-rt-win_opt_ptr_raw_uncounted"><a class="ref-name" href="#std-rt-win_opt_ptr_raw_uncounted">std.rt.win_opt_ptr_raw_uncounted</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/kernel.blood#L83" target="_blank" rel="noopener" title="std.rt.win_opt_ptr_raw_uncounted on GitHub">std/sys/pal/win/kernel.blood ↗</a></div>

```blood sig
pub fn win_opt_ptr_raw_uncounted(opt: Option<WinPtr>) -> u64
```

`@cold` and `pub` for `compiler.unit_name_is_step_uncounted` registration (internal to
`std.rt`), so step-uncounted arena boundaries do not call `StepCount.Shared` helpers under
tight `@budget(max_steps)` cones on Windows.

<div class="ref-item" id="std-rt-win_opt_ptr_uncounted"><a class="ref-name" href="#std-rt-win_opt_ptr_uncounted">std.rt.win_opt_ptr_uncounted</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/kernel.blood#L70" target="_blank" rel="noopener" title="std.rt.win_opt_ptr_uncounted on GitHub">std/sys/pal/win/kernel.blood ↗</a></div>

```blood sig
pub fn win_opt_ptr_uncounted(addr: u64) -> Option<WinPtr>
```

`@cold` and `pub` for `compiler.unit_name_is_step_uncounted` registration (internal to
`std.rt`), so step-uncounted arena boundaries do not call `StepCount.Shared` helpers under
tight `@budget(max_steps)` cones on Windows.

<div class="ref-item" id="std-rt-win_pread"><a class="ref-name" href="#std-rt-win_pread">std.rt.win_pread</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/fs/io.blood#L207" target="_blank" rel="noopener" title="std.rt.win_pread on GitHub">std/sys/pal/win/fs/io.blood ↗</a></div>

```blood sig
pub fn std.rt.win_pread(raw: i32, mut buf: [u8], offset: u64) -> u64 fails { std.os.Errno }
```

Lock-free random-access `pread` on Windows.

Keeps `WinFdSlot.raw_handle` synchronous for sequential `read`/`write`/`seek` and lazily opens
an independent `FILE_FLAG_OVERLAPPED` read handle via `ReOpenFile` cached in
`WinFdSlot.aux_reserved`. Validates target, descriptor pin, `WIN_FD_FLAG_WRONLY -> EBADF`,
and descriptor kind (`Dir -> EISDIR`, `Null -> 0`, `!File -> ESPIPE`) before the 0-byte
short-circuit. Every overlapped `ReadFile` passes a stack `WinOverlapped` (zero `Arena`/`RtTls`),
`NULL` `lpNumberOfBytesRead`, and the calling thread's FLS manual-reset `io_event_handle`
(never `hEvent == 0`), completing via `win_overlapped_complete` so stack `ov` and `buf` never
dangle under DMA. Falls back safely to save/restore `SetFilePointerEx` (capturing
`GetLastError()` before restoring the cursor) if `ReOpenFile` or FLS event creation fails.

<div class="ref-item" id="std-rt-win_process_handle_count"><a class="ref-name" href="#std-rt-win_process_handle_count">std.rt.win_process_handle_count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/kernel.blood#L314" target="_blank" rel="noopener" title="std.rt.win_process_handle_count on GitHub">std/sys/pal/win/kernel.blood ↗</a></div>

```blood sig
pub fn std.rt.win_process_handle_count() -> u32
```

Current open Win32 kernel handle count for this process (`GetProcessHandleCount`), or `0`
on non-Windows hosts. Lives in `namespace std.rt` so every `std` module shares one canonical
`GetProcessHandleCount` declaration without leaking into `std.sig`.

<div class="ref-item" id="std-rt-win_ptr"><a class="ref-name" href="#std-rt-win_ptr">std.rt.win_ptr</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/kernel.blood#L40" target="_blank" rel="noopener" title="std.rt.win_ptr on GitHub">std/sys/pal/win/kernel.blood ↗</a></div>

```blood sig
pub fn win_ptr(addr: u64) -> WinPtr
```

Wraps a non-zero address into `WinPtr` (passing `0` traps at the C boundary).

<div class="ref-item" id="std-rt-win_pwrite"><a class="ref-name" href="#std-rt-win_pwrite">std.rt.win_pwrite</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/fs/io.blood#L299" target="_blank" rel="noopener" title="std.rt.win_pwrite on GitHub">std/sys/pal/win/fs/io.blood ↗</a></div>

```blood sig
pub fn std.rt.win_pwrite(raw: i32, bytes: [u8], offset: u64) -> u64 fails { std.os.Errno }
```

Lock-free random-access `pwrite` on Windows.

Shares the lazily reopened `FILE_FLAG_OVERLAPPED` handle in `WinFdSlot.aux_reserved`
(`win_overlapped_aux_handle`) so `pin.handle`'s synchronous cursor is never read or mutated.
Validates descriptor kind and flags (`Dir -> EISDIR`, `Pipe/Socket -> ESPIPE`,
`WIN_FD_FLAG_RDONLY -> EBADF`, `WIN_FD_FLAG_APPEND -> EINVAL`) BEFORE the 0-byte
short-circuit. Never falls back to synchronous cursor save/restore: fails cleanly if the
overlapped aux handle or FLS I/O event cannot be obtained. Uses 64-bit `offset_low`/`offset_high`,
`WIN_IO_CHUNK_MAX`, `GetOverlappedResult`, and `CancelIoEx` + blocking drain on abnormal wait
failure so stack `ov` and `bytes` never dangle under DMA.

<div class="ref-item" id="std-rt-win_read"><a class="ref-name" href="#std-rt-win_read">std.rt.win_read</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/fs/io.blood#L25" target="_blank" rel="noopener" title="std.rt.win_read on GitHub">std/sys/pal/win/fs/io.blood ↗</a></div>

```blood sig
pub fn std.rt.win_read(raw: i32, mut buf: [u8]) -> u64 fails { std.os.Errno }
```

Reads once from descriptor `raw` into `buf` via `ReadFile`, pinning `raw` around the syscall.

<div class="ref-item" id="std-rt-win_read_dents"><a class="ref-name" href="#std-rt-win_read_dents">std.rt.win_read_dents</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/fs/dir.blood#L161" target="_blank" rel="noopener" title="std.rt.win_read_dents on GitHub">std/sys/pal/win/fs/dir.blood ↗</a></div>

```blood sig
pub fn std.rt.win_read_dents(raw_dir: i32, mut buf: [u8]) -> i64 fails { std.os.Errno }
```

Reads the next batch of directory entries from open directory descriptor `raw_dir` using
`GetFileInformationByHandleEx(FileIdBothDirectoryInfo)` backed by a lazy two-tier
`WinDirState` (32 B header + 32 KiB native batch slab freed immediately on
`ERROR_NO_MORE_FILES`), repacking incrementally via `win_pack_dir_info_step` so small caller
buffers never drop entries and `EINVAL` preserves the cursor position.

<div class="ref-item" id="std-rt-win_read_link"><a class="ref-name" href="#std-rt-win_read_link">std.rt.win_read_link</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/fs/meta.blood#L561" target="_blank" rel="noopener" title="std.rt.win_read_link on GitHub">std/sys/pal/win/fs/meta.blood ↗</a></div>

```blood sig
pub fn std.rt.win_read_link(path: str) -> str fails { std.os.Errno }
```

Reads the target of a Windows symlink or directory junction via `FSCTL_GET_REPARSE_POINT`.
Fails `EINVAL` for non-symlinks (including `IO_REPARSE_TAG_APPEXECLINK`), matching `readlink`.

<div class="ref-item" id="std-rt-win_rename"><a class="ref-name" href="#std-rt-win_rename">std.rt.win_rename</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/fs/mutate.blood#L740" target="_blank" rel="noopener" title="std.rt.win_rename on GitHub">std/sys/pal/win/fs/mutate.blood ↗</a></div>

```blood sig
pub fn std.rt.win_rename(from: str, to: str) fails { std.os.Errno }
```

Atomically renames `from` over `to` on Windows with POSIX `rename(2)` checks: rejects terminal
`.`/`..` leaves with `EINVAL`, directory-over-non-directory and trailing separators on
non-directories with `ENOTDIR`, and non-directory-over-directory with `EISDIR`; treats distinct
hardlinks to the same file as a no-op while preserving same-entry case-only renames (failing
closed with `EIO` when `FileIdInfo` is unavailable and both entries have `nlink != 1`).
Opens `from` with `DELETE | FILE_READ_ATTRIBUTES` (retrying transient open errors with the
shared `1, 2, 4, 8, 16, 32 ms` backoff and inspecting metadata on the opened handle), runs
`FileRenameInfoEx` with `FILE_RENAME_POSIX_SEMANTICS`, and falls back to classic
`FileRenameInfo` on the same retained source handle (with `ReplaceIfExists = FALSE` for
directories) only when `FileRenameInfoEx` is unsupported. Fails closed if `from` cannot be
opened with `DELETE` or `FileRenameInfo` is also unsupported, never re-resolving `from` for a
replacing rename. Because Win32 has no kernel flag to
make same-file hardlink rename a no-op, a concurrent `CreateHardLinkW` racing between the
preflight query and the rename syscall cannot be excluded in user space.
Uses dual caller-owned `WinWideScratch` buffers (zero heap allocs for path encoding when
`<= 271` units; `FileRenameInfoEx` uses a scratch arena and multi-link checks may allocate).

<div class="ref-item" id="std-rt-win_rename_at_noreplace"><a class="ref-name" href="#std-rt-win_rename_at_noreplace">std.rt.win_rename_at_noreplace</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/fs/mutate.blood#L585" target="_blank" rel="noopener" title="std.rt.win_rename_at_noreplace on GitHub">std/sys/pal/win/fs/mutate.blood ↗</a></div>

```blood sig
pub fn std.rt.win_rename_at_noreplace(raw_dir: i32, old_rel: [u8], new_rel: [u8]) fails { std.os.Errno }
```

Handle-relative, non-replacing same-directory rename on Windows.
Opens `old_rel` strictly relative to `raw_dir`'s pinned kernel directory handle via
`NtCreateFile(RootDirectory, FILE_OPEN_REPARSE_POINT)` (never following symlinks or junctions)
and renames it to `new_rel` via `NtSetInformationFile(FileRenameInformation)` with
`ReplaceIfExists = FALSE` and `RootDirectory = pin.handle`. Concurrent `FILE_SHARE_DELETE`
renames of `raw_dir` or any ancestor cannot redirect the rename, and an existing sibling fails
with `EEXIST`. Both names must be strict single path components (no `/`, `\`, `:`, NUL,
`.`, or `..`). Fails `ENOSYS` on non-Windows targets or if `NtSetInformationFile` is absent.

<div class="ref-item" id="std-rt-win_rmdir"><a class="ref-name" href="#std-rt-win_rmdir">std.rt.win_rmdir</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/fs/dir.blood#L91" target="_blank" rel="noopener" title="std.rt.win_rmdir on GitHub">std/sys/pal/win/fs/dir.blood ↗</a></div>

```blood sig
pub fn std.rt.win_rmdir(path: str) fails { std.os.Errno }
```

Removes empty directory `path` on Windows using caller-owned `WinWideScratch`
(zero heap allocs for paths `<= 271` final UTF-16 units). Fails `ENOENT` on empty input and
`EINVAL` on embedded NULs, roots, incomplete prefixes, exact `.`/`..` leaves, or non-verbatim
paths with any non-`.` / non-`..` component ending in ASCII `'.'` or `' '`.

<div class="ref-item" id="std-rt-win_self_path"><a class="ref-name" href="#std-rt-win_self_path">std.rt.win_self_path</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/fs/dir.blood#L266" target="_blank" rel="noopener" title="std.rt.win_self_path on GitHub">std/sys/pal/win/fs/dir.blood ↗</a></div>

```blood sig
pub fn std.rt.win_self_path() -> str fails { std.os.Errno }
```

Reads the running executable's path via `GetModuleFileNameW(NULL, ...)`, growing the buffer
strictly when `got >= cap` (never inspecting stale `GetLastError()` after a successful call).

<div class="ref-item" id="std-rt-win_set_times_fd"><a class="ref-name" href="#std-rt-win_set_times_fd">std.rt.win_set_times_fd</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/fs/meta.blood#L249" target="_blank" rel="noopener" title="std.rt.win_set_times_fd on GitHub">std/sys/pal/win/fs/meta.blood ↗</a></div>

```blood sig
pub fn std.rt.win_set_times_fd(raw: i32, atime: std.sys.FileTime, mtime: std.sys.FileTime) fails { std.os.Errno }
```

Updates access and modification timestamps on open descriptor `raw` on Windows (supporting files
and directories, reopening handles without `FILE_WRITE_ATTRIBUTES` via `ReOpenFile` for files
and handle-relative `NtCreateFile` for directories).

<div class="ref-item" id="std-rt-win_set_times_path"><a class="ref-name" href="#std-rt-win_set_times_path">std.rt.win_set_times_path</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/fs/meta.blood#L197" target="_blank" rel="noopener" title="std.rt.win_set_times_path on GitHub">std/sys/pal/win/fs/meta.blood ↗</a></div>

```blood sig
pub fn std.rt.win_set_times_path(path: str, atime: std.sys.FileTime, mtime: std.sys.FileTime, follow: bool) fails { std.os.Errno }
```

Updates access and modification timestamps on `path` on Windows, toggling
`FILE_FLAG_OPEN_REPARSE_POINT` via `follow` and using `FILE_FLAG_BACKUP_SEMANTICS` so
directories are supported.

<div class="ref-item" id="std-rt-win_sync"><a class="ref-name" href="#std-rt-win_sync">std.rt.win_sync</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/fs/io.blood#L633" target="_blank" rel="noopener" title="std.rt.win_sync on GitHub">std/sys/pal/win/fs/io.blood ↗</a></div>

```blood sig
pub fn std.rt.win_sync(raw: i32) fails { std.os.Errno }
```

Flushes `raw` via `FlushFileBuffers`. Treats directories, `Null` slots, and `ERROR_ACCESS_DENIED`
on read-only handles as clean no-ops.

<div class="ref-item" id="std-rt-win_tty_winsize"><a class="ref-name" href="#std-rt-win_tty_winsize">std.rt.win_tty_winsize</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/host.blood#L509" target="_blank" rel="noopener" title="std.rt.win_tty_winsize on GitHub">std/sys/pal/win/host.blood ↗</a></div>

```blood sig
pub fn std.rt.win_tty_winsize(raw: i32) -> std.sys.Winsize fails { std.os.Errno }
```

Returns the visible console viewport size (`srWindow`) for Windows descriptor `raw`. Console
output handles are queried directly; validated console input handles query `CONOUT$`. Fails
`ENOSYS` on non-Windows targets, `EBADF` for invalid descriptors, `EACCES` for console handles
without read access, `ENOTTY` for non-console descriptors, and `EIO` when
`win_tty_winsize_from_info` returns `None` for negative or inverted `srWindow` coordinates.

<div class="ref-item" id="std-rt-win_u32_out_none"><a class="ref-name" href="#std-rt-win_u32_out_none">std.rt.win_u32_out_none</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/kernel.blood#L105" target="_blank" rel="noopener" title="std.rt.win_u32_out_none on GitHub">std/sys/pal/win/kernel.blood ↗</a></div>

```blood sig
pub fn win_u32_out_none() -> Option<WinU32Out>
```

Constructs a `None` (`NULL`) `WinU32Out` out-parameter for async overlapped Win32 calls.

<div class="ref-item" id="std-rt-win_u32_out_some"><a class="ref-name" href="#std-rt-win_u32_out_some">std.rt.win_u32_out_some</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/kernel.blood#L100" target="_blank" rel="noopener" title="std.rt.win_u32_out_some on GitHub">std/sys/pal/win/kernel.blood ↗</a></div>

```blood sig
pub fn win_u32_out_some() -> Option<WinU32Out>
```

Constructs an initialized `Some` `WinU32Out` out-parameter for synchronous Win32 calls.

<div class="ref-item" id="std-rt-win_u32_out_value"><a class="ref-name" href="#std-rt-win_u32_out_value">std.rt.win_u32_out_value</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/kernel.blood#L110" target="_blank" rel="noopener" title="std.rt.win_u32_out_value on GitHub">std/sys/pal/win/kernel.blood ↗</a></div>

```blood sig
pub fn win_u32_out_value(opt: Option<WinU32Out>) -> u32
```

Extracts the `u32` written by Win32 into a `Some` `WinU32Out` (`0` when `None`).

<div class="ref-item" id="std-rt-win_unlink"><a class="ref-name" href="#std-rt-win_unlink">std.rt.win_unlink</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/fs/mutate.blood#L463" target="_blank" rel="noopener" title="std.rt.win_unlink on GitHub">std/sys/pal/win/fs/mutate.blood ↗</a></div>

```blood sig
pub fn std.rt.win_unlink(path: str) fails { std.os.Errno }
```

Unlinks `path` on Windows using caller-owned `WinWideScratch` (zero heap allocs `<= 271` units).
Fails `ENOENT` on empty input and `EINVAL` on embedded NULs, roots, incomplete prefixes, exact
`.`/`..` leaves, or non-verbatim paths with any non-`.` / non-`..` component ending in ASCII
`'.'` or `' '`.

<div class="ref-item" id="std-rt-win_unlink_at"><a class="ref-name" href="#std-rt-win_unlink_at">std.rt.win_unlink_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/fs/mutate.blood#L489" target="_blank" rel="noopener" title="std.rt.win_unlink_at on GitHub">std/sys/pal/win/fs/mutate.blood ↗</a></div>

```blood sig
pub fn std.rt.win_unlink_at(raw_dir: i32, rel_bytes: [u8], flags: i32) fails { std.os.Errno }
```

Handle-relative `unlinkat` on Windows: opens the child strictly relative to `raw_dir`'s kernel
handle via `NtCreateFile(RootDirectory, FILE_OPEN_REPARSE_POINT)` and deletes THAT opened
handle via `FileDispositionInfoEx` (never re-resolving pathnames, immune to CVE-2022-21658).
Standalone paths (matching `win_rel_ignores_base`) ignore `raw_dir` (matching POSIX `unlinkat`)
and delegate straight to `win_unlink` / `win_rmdir`. Fails `EINVAL` when `rel_bytes` has no
final component (roots, `.`, `..`, `sub\.`, `sub\..`), keeps clean relative `NtCreateFile`
opens literal, and enforces the same `EINVAL` guard as `win_unlink` on fallback paths.

<div class="ref-item" id="std-rt-win_waker_trigger"><a class="ref-name" href="#std-rt-win_waker_trigger">std.rt.win_waker_trigger</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/net/waker.blood#L276" target="_blank" rel="noopener" title="std.rt.win_waker_trigger on GitHub">std/sys/pal/win/net/waker.blood ↗</a></div>

```blood sig
pub fn std.rt.win_waker_trigger(write_sock: u64, read_sock: Option<u64>) -> bool
```

Sends one wake byte on the Windows loopback waker's `write_sock`, retrying `EINTR` and staying
inside `std.rt` so callers holding a wake pin remain step-uncounted. When `send` returns
`EAGAIN` and `read_sock` is `.Some(rd)` (a valid peer socket), coalesces the full send buffer
only if a zero-timeout `WSAPoll` reports `rd` already readable. Returns `true` when the wake
is queued or already readable, and `false` otherwise (including on non-Windows targets or
invalid sockets) so the caller can mark the wake for retry.

<div class="ref-item" id="std-rt-win_write_all"><a class="ref-name" href="#std-rt-win_write_all">std.rt.win_write_all</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/fs/io.blood#L405" target="_blank" rel="noopener" title="std.rt.win_write_all on GitHub">std/sys/pal/win/fs/io.blood ↗</a></div>

```blood sig
pub fn std.rt.win_write_all(raw: i32, bytes: [u8]) fails { std.os.Errno }
```

Writes all of `bytes` to `raw` on Windows. Standard output (`1`) and standard error (`2`)
delegate to `std/sys/pal/win/host.blood`'s `win_write_std` when still bound to stdio so interactive
Windows consoles receive UTF-16 `WriteConsoleW`.

<div class="ref-item" id="std-rt-win_wsa_close_socket"><a class="ref-name" href="#std-rt-win_wsa_close_socket">std.rt.win_wsa_close_socket</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/net/waker.blood#L48" target="_blank" rel="noopener" title="std.rt.win_wsa_close_socket on GitHub">std/sys/pal/win/net/waker.blood ↗</a></div>

```blood sig
pub fn std.rt.win_wsa_close_socket(sock: u64)
```

Closes a raw Winsock `SOCKET` quietly when valid (`!= WIN_INVALID_SOCKET`).

<div class="ref-item" id="std-rt-win_wsa_last_error_code"><a class="ref-name" href="#std-rt-win_wsa_last_error_code">std.rt.win_wsa_last_error_code</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/net/waker.blood#L30" target="_blank" rel="noopener" title="std.rt.win_wsa_last_error_code on GitHub">std/sys/pal/win/net/waker.blood ↗</a></div>

```blood sig
pub fn std.rt.win_wsa_last_error_code() -> i32
```

Returns the raw `WSAGetLastError()` code on Windows (`0` on non-Windows).

<div class="ref-item" id="std-rt-win_wsa_poll_many"><a class="ref-name" href="#std-rt-win_wsa_poll_many">std.rt.win_wsa_poll_many</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/net/waker.blood#L20" target="_blank" rel="noopener" title="std.rt.win_wsa_poll_many on GitHub">std/sys/pal/win/net/waker.blood ↗</a></div>

```blood sig
pub fn std.rt.win_wsa_poll_many(fds_ptr: u64, nfds: u32, timeout_ms: i32) -> i32
```

Calls `WSAPoll` over a contiguous `WsaPollFd` array at `fds_ptr` (`nfds >= 1`).

<div class="ref-item" id="std-rt-win_wsa_waker_drain"><a class="ref-name" href="#std-rt-win_wsa_waker_drain">std.rt.win_wsa_waker_drain</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/net/waker.blood#L303" target="_blank" rel="noopener" title="std.rt.win_wsa_waker_drain on GitHub">std/sys/pal/win/net/waker.blood ↗</a></div>

```blood sig
pub fn std.rt.win_wsa_waker_drain(read_sock: u64)
```

Drains all buffered bytes from the Windows loopback waker's read socket using a stack-allocated
64-byte `@repr(C)` buffer — zero `Arena`, zero `RtTls`, zero heap allocations.

<div class="ref-item" id="std-rt-win_wsa_waker_open_pair"><a class="ref-name" href="#std-rt-win_wsa_waker_open_pair">std.rt.win_wsa_waker_open_pair</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/net/waker.blood#L108" target="_blank" rel="noopener" title="std.rt.win_wsa_waker_open_pair on GitHub">std/sys/pal/win/net/waker.blood ↗</a></div>

```blood sig
pub fn std.rt.win_wsa_waker_open_pair() -> (u64, u64) fails { std.os.Errno }
```

Creates a private connected loopback TCP socket pair `(read_sock, write_sock)` on `127.0.0.1:0`
using an exclusive temporary listener (`SO_EXCLUSIVEADDRUSE`), verifying that the accepted peer
matches the connecting client's exact local endpoint, closing the listener, and marking both
endpoints non-blocking, `TCP_NODELAY`, and non-inheritable (`WSA_FLAG_NO_HANDLE_INHERIT` +
`SetHandleInformation(..., HANDLE_FLAG_INHERIT, 0)`).

<div class="ref-item" id="std-rt-win_wsa_waker_send_byte"><a class="ref-name" href="#std-rt-win_wsa_waker_send_byte">std.rt.win_wsa_waker_send_byte</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/net/waker.blood#L266" target="_blank" rel="noopener" title="std.rt.win_wsa_waker_send_byte on GitHub">std/sys/pal/win/net/waker.blood ↗</a></div>

```blood sig
pub fn std.rt.win_wsa_waker_send_byte(write_sock: u64)
```

Sends one byte to the Windows loopback waker's write socket using a stack-allocated 1-byte
`@repr(C)` struct — zero `Arena`, zero `RtTls`, zero heap allocations.

<div class="ref-item" id="std-rt-win32_error_to_errno"><a class="ref-name" href="#std-rt-win32_error_to_errno">std.rt.win32_error_to_errno</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/host.blood#L154" target="_blank" rel="noopener" title="std.rt.win32_error_to_errno on GitHub">std/sys/pal/win/host.blood ↗</a></div>

```blood sig
pub fn std.rt.win32_error_to_errno(err: u32) -> i32
```

Step-uncounted body of [`std.sys.win32_error_to_errno`](std-sys.html#std-sys-win32_error_to_errno) for `std.rt` callers (sealed from user
packages).

<div class="ref-item" id="std-rt-wsa_err_to_errno"><a class="ref-name" href="#std-rt-wsa_err_to_errno">std.rt.wsa_err_to_errno</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/net.blood#L211" target="_blank" rel="noopener" title="std.rt.wsa_err_to_errno on GitHub">std/sys/pal/win/net.blood ↗</a></div>

```blood sig
pub fn std.rt.wsa_err_to_errno(wsa: i32) -> i32
```

Uncounted Winsock error table shared by [`std.sys.wsa_err_to_errno`](std-sys.html#std-sys-wsa_err_to_errno),
`std.rt.win32_error_to_errno`, and the `std.rt` waker.

<div class="ref-item" id="std-stat_number"><a class="ref-name" href="#std-stat_number">std.stat_number</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/stat.blood#L270" target="_blank" rel="noopener" title="std.stat_number on GitHub">std/sys/fs/stat.blood ↗</a></div>

```blood sig
fn std.stat_number(st: std.sys.CStat) -> std.sys.FileId
```

<div class="ref-item" id="std-stat_timespec_at"><a class="ref-name" href="#std-stat_timespec_at">std.stat_timespec_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/stat.blood#L200" target="_blank" rel="noopener" title="std.stat_timespec_at on GitHub">std/sys/fs/stat.blood ↗</a></div>

```blood sig
fn std.stat_timespec_at(st: std.sys.CStat, at: u64) -> std.os.Timespec
```

<div class="ref-item" id="std-sys-actions_dir"><a class="ref-name" href="#std-sys-actions_dir">std.sys.actions_dir</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/process/linux_chdir.blood#L136" target="_blank" rel="noopener" title="std.sys.actions_dir on GitHub">std/sys/process/linux_chdir.blood ↗</a></div>

```blood sig
pub fn std.sys.actions_dir(mut actions: std.sys.SpawnActions, path: str) -> i32 needs { std.sys.ProcSys }
```

Adds a child working-directory change (`posix_spawn_file_actions_addchdir_np`) to `actions`.
On Linux the symbol is resolved via `dlsym` so binaries remain linkable against glibc 2.27–2.28
(which lack it), returning `ENOSYS` when absent. Returns `EINVAL` when `path` contains an
embedded NUL byte on Linux (before symbol lookup) or macOS.

<div class="ref-item" id="std-sys-addrinfo_layout"><a class="ref-name" href="#std-sys-addrinfo_layout">std.sys.addrinfo_layout</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/dns.blood#L178" target="_blank" rel="noopener" title="std.sys.addrinfo_layout on GitHub">std/sys/dns.blood ↗</a></div>

```blood sig
pub fn std.sys.addrinfo_layout() -> std.sys.AddrInfoLayout
```

Default layout for this OS tag ([`std.sys.addrinfo_layout_for_os`](std-sys.html#std-sys-addrinfo_layout_for_os)). On `.Linux`, this uses
glibc/musl offsets (`ai_addr` at 24, `ai_canonname` at 32); Android's Bionic swaps those two
pointers (`ai_canonname` at 24, `ai_addr` at 32), so Linux-tagged callers parsing raw
`addrinfo` results with `AI_CANONNAME` unset select the swapped layout when the pointer at
offset 24 is null (musl may populate both slots).

<div class="ref-item" id="std-sys-addrinfo_layout_for_os"><a class="ref-name" href="#std-sys-addrinfo_layout_for_os">std.sys.addrinfo_layout_for_os</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/dns.blood#L151" target="_blank" rel="noopener" title="std.sys.addrinfo_layout_for_os on GitHub">std/sys/dns.blood ↗</a></div>

```blood sig
pub fn std.sys.addrinfo_layout_for_os(os: std.os.Os) -> std.sys.AddrInfoLayout
```

Default `struct addrinfo` / `ADDRINFOA` layout for `os` (`.Linux` assumes glibc or musl).

<div class="ref-item" id="std-sys-advise_file"><a class="ref-name" href="#std-sys-advise_file">std.sys.advise_file</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/advise.blood#L79" target="_blank" rel="noopener" title="std.sys.advise_file on GitHub">std/sys/advise.blood ↗</a></div>

```blood sig
pub fn std.sys.advise_file(fd: std.os.BorrowedFd, offset: u64, len: u64, advice: std.sys.FileAdvice) needs { std.sys.Fs } fails { std.sys.IoError }
```

Hints the kernel about expected access to `[offset, offset + len)` of borrowed descriptor `fd`
(`len == 0` means to end of file on Linux). Accepts a non-owning [`std.os.BorrowedFd`](std-os.html#std-os-BorrowedFd) (for
example from [`std.os.Fd.borrow`](std-os.html#std-os-Fd-borrow) or [`std.os.borrow_fd_opt`](std-os.html#std-os-borrow_fd_opt)) so callers holding
`Option<std.os.Fd>` can advise in place without moving it out. Purely advisory; see the module
docs for per-OS behavior. A descriptor the active `std.sys.Fs` layer does not vouch for with
`Fs.native_fd` is a no-op.

Fails `Invalid` when `offset` or `len` exceeds `i64::MAX`, `EBADF` for a negative host
descriptor, or the error the OS reports.

<div class="ref-item" id="std-sys-allows_native_spawn"><a class="ref-name" href="#std-sys-allows_native_spawn">std.sys.allows_native_spawn</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys.blood#L509" target="_blank" rel="noopener" title="std.sys.allows_native_spawn on GitHub">std/sys.blood ↗</a></div>

```blood sig
pub fn std.sys.allows_native_spawn() -> bool needs { std.sys.Process }
```

Reports whether the active [`std.sys.Process`](std-sys.html#std-sys-Process) layer authorizes native OS process spawning.
Backed by the sealed `priv` operation `Process.native_spawn_token()`, so custom or
`..`-forwarding layers cannot spoof `true`; only [`std.sys.SystemProcess`](std-sys.html#std-sys-SystemProcess) returns `true`.

<div class="ref-item" id="std-sys-allows_native_watch"><a class="ref-name" href="#std-sys-allows_native_watch">std.sys.allows_native_watch</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs.blood#L120" target="_blank" rel="noopener" title="std.sys.allows_native_watch on GitHub">std/sys/fs.blood ↗</a></div>

```blood sig
pub fn std.sys.allows_native_watch() -> bool needs { std.sys.Fs }
```

Reports whether the active [`std.sys.Fs`](std-sys.html#std-sys-Fs) layer is the machine's own, so the native file-watcher
helpers may run. Custom and `..`-forwarding layers cannot forge `true`.

<div class="ref-item" id="std-sys-arg"><a class="ref-name" href="#std-sys-arg">std.sys.arg</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys.blood#L323" target="_blank" rel="noopener" title="std.sys.arg on GitHub">std/sys.blood ↗</a></div>

```blood sig
pub fn std.sys.arg(mut cmd: std.sys.Command, a: str)
```

<div class="ref-item" id="std-sys-argv_command"><a class="ref-name" href="#std-sys-argv_command">std.sys.argv_command</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/process.blood#L1219" target="_blank" rel="noopener" title="std.sys.argv_command on GitHub">std/sys/process.blood ↗</a></div>

```blood sig
pub fn std.sys.argv_command(argv: Vec<str>) -> std.sys.Command
```

`argv` as a `Command`: `argv[0]` is the program and the rest its args, its stdout is dropped
and its stderr captured, the shape a compiler, linker or remote shell is read in. An empty
`argv` names no program and fails to start.

<div class="ref-item" id="std-sys-batch_progress"><a class="ref-name" href="#std-sys-batch_progress">std.sys.batch_progress</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/process.blood#L591" target="_blank" rel="noopener" title="std.sys.batch_progress on GitHub">std/sys/process.blood ↗</a></div>

```blood sig
pub fn std.sys.batch_progress() -> std.sys.BatchProgress
```

Fresh `BatchProgress` ready for `std.sys.run_batch_each`.

<div class="ref-item" id="std-sys-bind_udp"><a class="ref-name" href="#std-sys-bind_udp">std.sys.bind_udp</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/net.blood#L1118" target="_blank" rel="noopener" title="std.sys.bind_udp on GitHub">std/sys/net.blood ↗</a></div>

```blood sig
pub fn std.sys.bind_udp(addr: std.sys.SocketAddr) -> std.os.Fd from {} needs { std.sys.Net } fails { std.sys.IoError }
```

Opens a UDP (`SockKind.Datagram`) socket matching `addr.family()` and binds it to `addr`
(port `0` lets the layer pick an ephemeral port, read via `Net.local_port`). Closes the socket
through `std.sys.Net.close_quiet` if `bind` fails.

<div class="ref-item" id="std-sys-cache_dir"><a class="ref-name" href="#std-sys-cache_dir">std.sys.cache_dir</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/host/dirs.blood#L60" target="_blank" rel="noopener" title="std.sys.cache_dir on GitHub">std/sys/host/dirs.blood ↗</a></div>

```blood sig
pub fn std.sys.cache_dir() -> std.Option<str> needs { std.sys.Env }
```

Current user's cache directory (`XDG_CACHE_HOME` -> `$HOME/.cache` on POSIX;
`LOCALAPPDATA` -> `$USERPROFILE\.cache` on Windows).

<div class="ref-item" id="std-sys-cache_dir_for"><a class="ref-name" href="#std-sys-cache_dir_for">std.sys.cache_dir_for</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/host/dirs.blood#L50" target="_blank" rel="noopener" title="std.sys.cache_dir_for on GitHub">std/sys/host/dirs.blood ↗</a></div>

```blood sig
pub fn std.sys.cache_dir_for(flavor: std.path.PathFlavor) -> std.Option<str> needs { std.sys.Env }
```

User cache directory under `flavor`: `XDG_CACHE_HOME` -> `$HOME/.cache` on POSIX;
`LOCALAPPDATA` -> `$USERPROFILE\.cache` on Windows.

<div class="ref-item" id="std-sys-canon_rel_path"><a class="ref-name" href="#std-sys-canon_rel_path">std.sys.canon_rel_path</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/paths.blood#L181" target="_blank" rel="noopener" title="std.sys.canon_rel_path on GitHub">std/sys/pal/win/paths.blood ↗</a></div>

```blood sig
pub fn std.sys.canon_rel_path(path: str) -> str fails { std.sys.PathEscape }
```

The store's canonical relative path: `\\` and `/` both become `/`, `.` and empty segments
vanish, an internal `..` pops the segment before it, and an absolute path, a drive or any
colon, or a `..` that would climb above the root fails `PathEscape`. Two spellings of one
file therefore hash identically in every OS's store view.

<div class="ref-item" id="std-sys-cap_all"><a class="ref-name" href="#std-sys-cap_all">std.sys.cap_all</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/caps.blood#L93" target="_blank" rel="noopener" title="std.sys.cap_all on GitHub">std/sys/caps.blood ↗</a></div>

```blood sig
pub fn std.sys.cap_all() -> [std.sys.Cap; 9]
```

All capability variants in canonical index order.

<div class="ref-item" id="std-sys-caps_snapshot"><a class="ref-name" href="#std-sys-caps_snapshot">std.sys.caps_snapshot</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/caps.blood#L314" target="_blank" rel="noopener" title="std.sys.caps_snapshot on GitHub">std/sys/caps.blood ↗</a></div>

```blood sig
pub fn std.sys.caps_snapshot() -> std.sys.CapSnapshot needs { std.sys.Caps }
```

Probes every capability in [`std.sys.cap_all`](std-sys.html#std-sys-cap_all) once and returns a compact [`std.sys.CapSnapshot`](std-sys.html#std-sys-CapSnapshot).

<div class="ref-item" id="std-sys-close_on_exec"><a class="ref-name" href="#std-sys-close_on_exec">std.sys.close_on_exec</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/process/spawn.blood#L953" target="_blank" rel="noopener" title="std.sys.close_on_exec on GitHub">std/sys/process/spawn.blood ↗</a></div>

```blood sig
pub fn std.sys.close_on_exec(raw: i32) needs { std.os.Libc } fails { std.os.Errno }
```

Marks descriptor `raw` close-on-exec, so no child keeps it past its own actions, retrying
`EINTR`. No-op on Windows (where `win_fd_table` handles are created non-inheritable) and WASM.

<div class="ref-item" id="std-sys-close_quiet"><a class="ref-name" href="#std-sys-close_quiet">std.sys.close_quiet</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs.blood#L1921" target="_blank" rel="noopener" title="std.sys.close_quiet on GitHub">std/sys/fs.blood ↗</a></div>

```blood sig
pub fn std.sys.close_quiet(move fd: std.os.Fd) needs { std.sys.Fs }
```

Closes `fd` through `std.sys.Fs.close`, ignoring any `IoError`. Intended for `defer` and
error-cleanup paths (`defer std.sys.close_quiet(move fd)`) so a secondary close failure does
not mask the caller's original failure. It names no `std.os.Libc`, so a package with
`caps: [.Fs]` and no `ffi` (or a `.Net`/`.Fs` library above one) closes quietly without a
hand-rolled wrapper.

<div class="ref-item" id="std-sys-close_raw"><a class="ref-name" href="#std-sys-close_raw">std.sys.close_raw</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/process/capture/drain.blood#L382" target="_blank" rel="noopener" title="std.sys.close_raw on GitHub">std/sys/process/capture/drain.blood ↗</a></div>

```blood sig
pub fn std.sys.close_raw(raw: i32) needs { std.os.Libc }
```

Closes descriptor `raw`, ignoring the error of a descriptor already closed; `-1` is none.

<div class="ref-item" id="std-sys-command"><a class="ref-name" href="#std-sys-command">std.sys.command</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys.blood#L312" target="_blank" rel="noopener" title="std.sys.command on GitHub">std/sys.blood ↗</a></div>

```blood sig
pub fn std.sys.command(program: str) -> std.sys.Command
```

A `Command` for `program` with no arguments and the current working directory.

<div class="ref-item" id="std-sys-config_dir"><a class="ref-name" href="#std-sys-config_dir">std.sys.config_dir</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/host/dirs.blood#L76" target="_blank" rel="noopener" title="std.sys.config_dir on GitHub">std/sys/host/dirs.blood ↗</a></div>

```blood sig
pub fn std.sys.config_dir() -> std.Option<str> needs { std.sys.Env }
```

Current user's configuration directory (`XDG_CONFIG_HOME` -> `$HOME/.config` on POSIX;
`APPDATA` -> `LOCALAPPDATA` -> `$USERPROFILE\.config` on Windows).

<div class="ref-item" id="std-sys-config_dir_for"><a class="ref-name" href="#std-sys-config_dir_for">std.sys.config_dir_for</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/host/dirs.blood#L66" target="_blank" rel="noopener" title="std.sys.config_dir_for on GitHub">std/sys/host/dirs.blood ↗</a></div>

```blood sig
pub fn std.sys.config_dir_for(flavor: std.path.PathFlavor) -> std.Option<str> needs { std.sys.Env }
```

User configuration directory under `flavor`: `XDG_CONFIG_HOME` -> `$HOME/.config` on POSIX;
`APPDATA` -> `LOCALAPPDATA` -> `$USERPROFILE\.config` on Windows.

<div class="ref-item" id="std-sys-cwd"><a class="ref-name" href="#std-sys-cwd">std.sys.cwd</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/stat.blood#L622" target="_blank" rel="noopener" title="std.sys.cwd on GitHub">std/sys/fs/stat.blood ↗</a></div>

```blood sig
pub fn std.sys.cwd() -> str needs { std.sys.FsSys } fails { std.sys.IoError }
```

The process's working directory, absolute (`getcwd` / Win32 `GetCurrentDirectoryW`): a first
4096-byte ask, doubled while the host answers `ERANGE` up to `CWD_MAX_CAP` (`ENAMETOOLONG`
past it), and any other refusal reported as the `errno` it is, naming `.`.

<div class="ref-item" id="std-sys-darwin_add"><a class="ref-name" href="#std-sys-darwin_add">std.sys.darwin_add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/poll/backend.blood#L652" target="_blank" rel="noopener" title="std.sys.darwin_add on GitHub">std/sys/poll/backend.blood ↗</a></div>

```blood sig
fn std.sys.darwin_add(mut p: std.sys.Poller, fd: i32, token: std.sys.Token, interest: std.sys.Interest) -> i32 needs { std.os.KqueueSys }
```

A successful add records the original tag and filters. Roll back partial two-filter adds.

<div class="ref-item" id="std-sys-darwin_modify"><a class="ref-name" href="#std-sys-darwin_modify">std.sys.darwin_modify</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/poll/backend.blood#L727" target="_blank" rel="noopener" title="std.sys.darwin_modify on GitHub">std/sys/poll/backend.blood ↗</a></div>

```blood sig
fn std.sys.darwin_modify(mut p: std.sys.Poller, fd: i32, token: std.sys.Token, interest: std.sys.Interest) -> i32 needs { std.os.KqueueSys }
```

Single-syscall macOS `modify` when `fd` is tracked in `darwin_regs`: emits `EV_DELETE` for
dropped filters, `EV_ENABLE` for every kept filter when `InterestFlag.Edge` stays enabled with the same token
(rearming already-delivered edges to match Linux `epoll_ctl(EPOLL_CTL_MOD)` while preserving
`EV_CLEAR`, or for one kept filter when level-triggered and no filter is dropped to verify the
registration still exists), followed by `EV_ADD` for added filters or changed token/edge, all
in one `kevent64_8` batch. On any error (including `ENOENT` from a closed-and-reused fd), rolls
back with `darwin_forget` and drops the `darwin_regs` entry. Falls back to the untracked
delete-then-add path when `darwin_regs` misses.

<div class="ref-item" id="std-sys-darwin_modify_delete_code"><a class="ref-name" href="#std-sys-darwin_modify_delete_code">std.sys.darwin_modify_delete_code</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/poll/backend.blood#L713" target="_blank" rel="noopener" title="std.sys.darwin_modify_delete_code on GitHub">std/sys/poll/backend.blood ↗</a></div>

```blood sig
pub fn std.sys.darwin_modify_delete_code(del_r: i32, del_w: i32) -> i32
```

Combines the two `EV_DELETE` results (read and write filters) for `modify`:
any non-`ENOENT` failure wins; `ENOENT` on both means `fd` was unregistered; deleting at
least one filter succeeds with `0`.

<div class="ref-item" id="std-sys-darwin_register"><a class="ref-name" href="#std-sys-darwin_register">std.sys.darwin_register</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/poll/backend.blood#L665" target="_blank" rel="noopener" title="std.sys.darwin_register on GitHub">std/sys/poll/backend.blood ↗</a></div>

```blood sig
fn std.sys.darwin_register(mut p: std.sys.Poller, fd: i32, token: std.sys.Token, interest: std.sys.Interest) -> i32 needs { std.os.KqueueSys }
```

Closing an fd removes its filters automatically (e.g. batch child pipes). On a cache hit,
check a previously installed filter without EV_ADD, retaining its original token. ENOENT
means the descriptor number was reused and the old registration is gone.

<div class="ref-item" id="std-sys-darwin_wake_register_change"><a class="ref-name" href="#std-sys-darwin_wake_register_change">std.sys.darwin_wake_register_change</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/poll/backend.blood#L159" target="_blank" rel="noopener" title="std.sys.darwin_wake_register_change on GitHub">std/sys/poll/backend.blood ↗</a></div>

```blood sig
pub fn std.sys.darwin_wake_register_change(token: std.sys.Token) -> std.os.Kevent64
```

Darwin `Kevent64` change installing the persistent edge-cleared `EVFILT_USER` wake knote.

<div class="ref-item" id="std-sys-darwin_wake_trigger_change"><a class="ref-name" href="#std-sys-darwin_wake_trigger_change">std.sys.darwin_wake_trigger_change</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/poll/backend.blood#L185" target="_blank" rel="noopener" title="std.sys.darwin_wake_trigger_change on GitHub">std/sys/poll/backend.blood ↗</a></div>

```blood sig
pub fn std.sys.darwin_wake_trigger_change(token: std.sys.Token) -> std.os.Kevent64
```

Darwin `Kevent64` change triggering the registered `EVFILT_USER` wake knote cross-thread.

<div class="ref-item" id="std-sys-decode_utf8_lossy"><a class="ref-name" href="#std-sys-decode_utf8_lossy">std.sys.decode_utf8_lossy</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/process/capture/drain.blood#L192" target="_blank" rel="noopener" title="std.sys.decode_utf8_lossy on GitHub">std/sys/process/capture/drain.blood ↗</a></div>

```blood sig
pub fn std.sys.decode_utf8_lossy(bytes: std.Vec<u8>) -> str
```

Decodes `bytes` as UTF-8, replacing each maximal ill-formed subsequence with U+FFFD.

<div class="ref-item" id="std-sys-decode_waitid_siginfo"><a class="ref-name" href="#std-sys-decode_waitid_siginfo">std.sys.decode_waitid_siginfo</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/process.blood#L345" target="_blank" rel="noopener" title="std.sys.decode_waitid_siginfo on GitHub">std/sys/process.blood ↗</a></div>

```blood sig
pub fn std.sys.decode_waitid_siginfo(linux: bool, info: std.sys.WaitSigInfo) -> Option<std.sys.WaitIdInfo>
```

Decodes `info` filled by [`std.sys.ProcSys.waitid`](std-sys.html#std-sys-ProcSys-waitid) for `WEXITED` using the Linux
(`linux == true`) or Darwin (`linux == false`) `siginfo_t` layout. Returns `None` when
`si_pid <= 0` (no waitable child changed state under `WNOHANG` on a zero-initialized buffer).
Unlike `waitpid`, `waitid` places the raw exit status or signal number directly in `si_status`:
`CLD_EXITED` maps to `Exit.Code` (low 8 bits), `CLD_KILLED` and `CLD_DUMPED` map to
`Exit.Signal` when `1..=255`, and any other `si_code` or out-of-range signal maps to
`Exit.Unknown` (matching [`std.sys.wait_exit`](std-sys.html#std-sys-wait_exit)).

<div class="ref-item" id="std-sys-default_width"><a class="ref-name" href="#std-sys-default_width">std.sys.default_width</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/process.blood#L1228" target="_blank" rel="noopener" title="std.sys.default_width on GitHub">std/sys/process.blood ↗</a></div>

```blood sig
pub fn std.sys.default_width() -> std.sys.Width needs { std.os.Libc }
```

The concurrency a batch takes when its caller names none: the machine's online cores,
clamped to `1..=MAX_WIDTH`.

<div class="ref-item" id="std-sys-dial_udp"><a class="ref-name" href="#std-sys-dial_udp">std.sys.dial_udp</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/net.blood#L1136" target="_blank" rel="noopener" title="std.sys.dial_udp on GitHub">std/sys/net.blood ↗</a></div>

```blood sig
pub fn std.sys.dial_udp(addr: std.sys.SocketAddr) -> std.os.Fd from {} needs { std.sys.Net } fails { std.sys.IoError }
```

Opens a UDP (`SockKind.Datagram`) socket matching `addr.family()` and connects it to `addr` so
`Net.send`, `Net.send_from`, `Net.recv`, and `Net.recv_upto` communicate with that peer.
Closes the socket through `std.sys.Net.close_quiet` if `connect_fd` fails.

<div class="ref-item" id="std-sys-dirent_layout"><a class="ref-name" href="#std-sys-dirent_layout">std.sys.dirent_layout</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/stat.blood#L120" target="_blank" rel="noopener" title="std.sys.dirent_layout on GitHub">std/sys/fs/stat.blood ↗</a></div>

```blood sig
pub fn std.sys.dirent_layout() -> std.sys.DirentLayout
```

Chosen per target, in the shape of `std.sys.stat_layout`.

<div class="ref-item" id="std-sys-dns_error_of"><a class="ref-name" href="#std-sys-dns_error_of">std.sys.dns_error_of</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/dns.blood#L214" target="_blank" rel="noopener" title="std.sys.dns_error_of on GitHub">std/sys/dns.blood ↗</a></div>

```blood sig
pub fn std.sys.dns_error_of(host: str, code: i32) -> std.sys.DnsError
```

Maps a non-zero `getaddrinfo` return `code` on this target OS to `DnsError`.

<div class="ref-item" id="std-sys-dns_error_of_for_os"><a class="ref-name" href="#std-sys-dns_error_of_for_os">std.sys.dns_error_of_for_os</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/dns.blood#L197" target="_blank" rel="noopener" title="std.sys.dns_error_of_for_os on GitHub">std/sys/dns.blood ↗</a></div>

```blood sig
pub fn std.sys.dns_error_of_for_os(os: std.os.Os, host: str, code: i32) -> std.sys.DnsError
```

Maps a non-zero `getaddrinfo` return `code` to `DnsError` for target OS `os`.

<div class="ref-item" id="std-sys-dns_validate_host"><a class="ref-name" href="#std-sys-dns_validate_host">std.sys.dns_validate_host</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/dns.blood#L184" target="_blank" rel="noopener" title="std.sys.dns_validate_host on GitHub">std/sys/dns.blood ↗</a></div>

```blood sig
pub fn std.sys.dns_validate_host(host: str) fails { std.sys.DnsError }
```

Validates `host` before any resolver call: rejects empty, `> 253` bytes, embedded NUL,
ASCII whitespace (`<= 0x20`), and DEL (`0x7f`) with `DnsError.InvalidHost`.

<div class="ref-item" id="std-sys-effective_entitlement"><a class="ref-name" href="#std-sys-effective_entitlement">std.sys.effective_entitlement</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/telemetry.blood#L354" target="_blank" rel="noopener" title="std.sys.effective_entitlement on GitHub">std/sys/telemetry.blood ↗</a></div>

```blood sig
pub fn std.sys.effective_entitlement(snap: std.sys.TelemetrySnapshot) -> (u32, u32)
```

The CPU entitlement in `snap` as `(p_eff_int, c_eff_pm)`: `c_eff_pm` is the fractional
entitlement in milli-CPUs (`min(perf or logical CPUs, quota / period)`, so `1.5` CPUs is
`1500`), and `p_eff_int = ceil(c_eff)` clamped to `1..=256` and capped by a nonzero
`jobserver_ceiling`.

<div class="ref-item" id="std-sys-enable_vt_fd"><a class="ref-name" href="#std-sys-enable_vt_fd">std.sys.enable_vt_fd</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/host.blood#L586" target="_blank" rel="noopener" title="std.sys.enable_vt_fd on GitHub">std/sys/pal/win/host.blood ↗</a></div>

```blood sig
pub fn std.sys.enable_vt_fd(fd: i32) -> bool needs { std.os.Libc }
```

Enables `ENABLE_VIRTUAL_TERMINAL_PROCESSING` (`0x0004`) on Windows standard output (`fd == 1`)
or standard error (`fd == 2`) when that handle is an interactive console. Returns `true` if VT
ANSI escapes are supported (always `true` on non-Windows targets), or `false` on pipes/files
and legacy `conhost` consoles where VT cannot be enabled.

<div class="ref-item" id="std-sys-enable_vt_if_console"><a class="ref-name" href="#std-sys-enable_vt_if_console">std.sys.enable_vt_if_console</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/host.blood#L617" target="_blank" rel="noopener" title="std.sys.enable_vt_if_console on GitHub">std/sys/pal/win/host.blood ↗</a></div>

```blood sig
pub fn std.sys.enable_vt_if_console(fd: i32) -> bool needs { std.os.Libc }
```

Idempotently enables `ENABLE_VIRTUAL_TERMINAL_PROCESSING` on Windows when `fd` is a real
Win32 console handle; returns `false` only when `fd` is a real legacy console that refuses VT
mode, so fake-`Stdio` tests running under a piped harness stay deterministic on Windows.

<div class="ref-item" id="std-sys-enable_vt_out"><a class="ref-name" href="#std-sys-enable_vt_out">std.sys.enable_vt_out</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/host.blood#L631" target="_blank" rel="noopener" title="std.sys.enable_vt_out on GitHub">std/sys/pal/win/host.blood ↗</a></div>

```blood sig
pub fn std.sys.enable_vt_out() -> bool needs { std.os.Libc }
```

Enables `ENABLE_VIRTUAL_TERMINAL_PROCESSING` (`0x0004`) on Windows `STD_OUTPUT_HANDLE` when
stdout is an interactive console. Returns `true` if VT ANSI escapes are supported (always
`true` on non-Windows targets), or `false` on legacy `conhost` consoles where VT cannot be
enabled so callers avoid emitting raw escape sequences.

<div class="ref-item" id="std-sys-entry_type"><a class="ref-name" href="#std-sys-entry_type">std.sys.entry_type</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/stat.blood#L413" target="_blank" rel="noopener" title="std.sys.entry_type on GitHub">std/sys/fs/stat.blood ↗</a></div>

```blood sig
pub fn std.sys.entry_type(e: std.sys.CDirent) -> u8
```

The `d_type` of `e`: byte 20 on Darwin, byte 18 on Linux.

<div class="ref-item" id="std-sys-env_knob"><a class="ref-name" href="#std-sys-env_knob">std.sys.env_knob</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/host.blood#L37" target="_blank" rel="noopener" title="std.sys.env_knob on GitHub">std/sys/host.blood ↗</a></div>

```blood sig
pub fn std.sys.env_knob(suffix: str) -> std.Option<str> needs { std.sys.Env }
```

The value of a tuning knob named `BLOOD_<suffix>` (for example `BLOOD_VERIFY` or
`BLOOD_DB`), or `None` when it is unset or empty.

<div class="ref-item" id="std-sys-epoll_event_of"><a class="ref-name" href="#std-sys-epoll_event_of">std.sys.epoll_event_of</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/poll/backend.blood#L366" target="_blank" rel="noopener" title="std.sys.epoll_event_of on GitHub">std/sys/poll/backend.blood ↗</a></div>

```blood sig
pub fn std.sys.epoll_event_of(data: u64, flags: u32) -> std.sys.PollEvent
```

The event one `epoll` entry reports, tagged `data`: `EPOLLIN`, `EPOLLRDHUP`, `EPOLLHUP` and
`EPOLLERR` all read as readiness to read, because a read after a hangup returns `0` at once and
one on an errored descriptor returns its error at once; `EPOLLOUT` and `EPOLLERR` read as
readiness to write, the same both-directions answer `kevent_event_of` gives `EV_ERROR`.

<div class="ref-item" id="std-sys-epoll_flags"><a class="ref-name" href="#std-sys-epoll_flags">std.sys.epoll_flags</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/poll/backend.blood#L344" target="_blank" rel="noopener" title="std.sys.epoll_flags on GitHub">std/sys/poll/backend.blood ↗</a></div>

```blood sig
pub fn std.sys.epoll_flags(interest: std.sys.Interest) -> u32
```

The `epoll` events an `Interest` asks for: `EPOLLIN` with `EPOLLRDHUP` (so a closed peer is
reported as readiness to read), `EPOLLOUT`, and `EPOLLET` for an edge-triggered register.

<div class="ref-item" id="std-sys-exec_replace"><a class="ref-name" href="#std-sys-exec_replace">std.sys.exec_replace</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/process.blood#L1094" target="_blank" rel="noopener" title="std.sys.exec_replace on GitHub">std/sys/process.blood ↗</a></div>

```blood sig
pub fn std.sys.exec_replace(path: str, argv: Vec<str>, env: std.sys.EnvMap) needs { std.sys.ProcSys } fails { std.os.Errno }
```

Replaces the current POSIX process image with `path`, passing `argv` and `env` verbatim via
`execve(2)` (no `PATH` search, no parent-environment mutation, preserving raw POSIX bytes).
Never returns on success; fails `ENOSYS` on Windows/Wasm or `execve`'s `Errno` on error.

<div class="ref-item" id="std-sys-file_time_to_timespec"><a class="ref-name" href="#std-sys-file_time_to_timespec">std.sys.file_time_to_timespec</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs.blood#L429" target="_blank" rel="noopener" title="std.sys.file_time_to_timespec on GitHub">std/sys/fs.blood ↗</a></div>

```blood sig
pub fn std.sys.file_time_to_timespec(t: std.sys.FileTime) -> std.os.Timespec
```

Converts `t` to a POSIX `timespec`, using floor division for pre-1970 timestamps so
`0 <= nsec < 1_000_000_000` (never colliding with `UTIME_NOW` / `UTIME_OMIT`) across all
`i64` nanosecond values including `i64.MIN`.

<div class="ref-item" id="std-sys-format_ipv4"><a class="ref-name" href="#std-sys-format_ipv4">std.sys.format_ipv4</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/dns.blood#L219" target="_blank" rel="noopener" title="std.sys.format_ipv4 on GitHub">std/sys/dns.blood ↗</a></div>

```blood sig
pub fn std.sys.format_ipv4(octets: [u8; 4]) -> str
```

Formats four IPv4 address octets in canonical dotted-quad text (`127.0.0.1`).

<div class="ref-item" id="std-sys-format_ipv6"><a class="ref-name" href="#std-sys-format_ipv6">std.sys.format_ipv6</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/dns.blood#L226" target="_blank" rel="noopener" title="std.sys.format_ipv6 on GitHub">std/sys/dns.blood ↗</a></div>

```blood sig
pub fn std.sys.format_ipv6(bytes: [u8; 16]) -> str
```

Formats sixteen IPv6 address bytes in canonical RFC 5952 text (lowercase hex, no leading
zeros, first longest run of two or more zero groups collapsed to `::`, and IPv4-mapped
`::ffff:a.b.c.d`).

<div class="ref-item" id="std-sys-hard_carrier_cap"><a class="ref-name" href="#std-sys-hard_carrier_cap">std.sys.hard_carrier_cap</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/telemetry.blood#L389" target="_blank" rel="noopener" title="std.sys.hard_carrier_cap on GitHub">std/sys/telemetry.blood ↗</a></div>

```blood sig
pub fn std.sys.hard_carrier_cap(logical_cpus: u32, rlimit_nproc: u64, pids_max: u64, pids_current: u64) -> u32
```

The hard ceiling on OS carrier threads: `min(max(256, 16 * cpus), rlimit_nproc / 4,
(pids_max - pids_current) / 2, pids_max / 4)`, where `0` limits are unlimited, at least `1`
and at most `u32::MAX`.

<div class="ref-item" id="std-sys-home_dir"><a class="ref-name" href="#std-sys-home_dir">std.sys.home_dir</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/host/dirs.blood#L44" target="_blank" rel="noopener" title="std.sys.home_dir on GitHub">std/sys/host/dirs.blood ↗</a></div>

```blood sig
pub fn std.sys.home_dir() -> std.Option<str> needs { std.sys.Env }
```

Current user's home directory (`HOME` on POSIX; `USERPROFILE` -> `HOME` on Windows).

<div class="ref-item" id="std-sys-home_dir_for"><a class="ref-name" href="#std-sys-home_dir_for">std.sys.home_dir_for</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/host/dirs.blood#L36" target="_blank" rel="noopener" title="std.sys.home_dir_for on GitHub">std/sys/host/dirs.blood ↗</a></div>

```blood sig
pub fn std.sys.home_dir_for(flavor: std.path.PathFlavor) -> std.Option<str> needs { std.sys.Env }
```

User home directory under `flavor`: `HOME` on POSIX; `USERPROFILE` then `HOME` on Windows.

<div class="ref-item" id="std-sys-host_is_windows"><a class="ref-name" href="#std-sys-host_is_windows">std.sys.host_is_windows</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/host/dirs.blood#L7" target="_blank" rel="noopener" title="std.sys.host_is_windows on GitHub">std/sys/host/dirs.blood ↗</a></div>

```blood sig
pub fn std.sys.host_is_windows() -> bool needs { std.sys.Env }
```

Whether this build targets or runs on Windows: native Windows builds fold directly to `true`
via `std.os.target() is .Windows`, while POSIX/interpreter hosts also honor `OS=Windows_NT` so
fake-`Env` tests can simulate a Windows host without a Windows target.

<div class="ref-item" id="std-sys-ignore_sigpipe_scoped"><a class="ref-name" href="#std-sys-ignore_sigpipe_scoped">std.sys.ignore_sigpipe_scoped</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/signals/sigpipe.blood#L79" target="_blank" rel="noopener" title="std.sys.ignore_sigpipe_scoped on GitHub">std/sys/signals/sigpipe.blood ↗</a></div>

```blood sig
pub fn std.sys.ignore_sigpipe_scoped() -> std.sys.SigpipeGuard needs { std.sys.Process } fails { std.os.Errno }
```

Ignores `SIGPIPE` for the lifetime of the returned linear [`std.sys.SigpipeGuard`](std-sys.html#std-sys-SigpipeGuard).
Nested calls increment a shared refcount without clobbering the `0 -> 1` saved disposition;
[`std.sys.SigpipeGuard.restore`](std-sys.html#std-sys-SigpipeGuard-restore) restores the full saved `sigaction` only when the final guard
drops and only if our `SIG_IGN` is still installed ([`std.sys.SigpipeGuard.reraise`](std-sys.html#std-sys-SigpipeGuard-reraise) does the
same and then re-raises `SIGPIPE`). Returns an inactive no-op (`owned == false`) when the
active `Process` layer disallows native spawning or on Windows/WASM.

<div class="ref-item" id="std-sys-in_dir"><a class="ref-name" href="#std-sys-in_dir">std.sys.in_dir</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys.blood#L340" target="_blank" rel="noopener" title="std.sys.in_dir on GitHub">std/sys.blood ↗</a></div>

```blood sig
pub fn std.sys.in_dir(mut cmd: std.sys.Command, cwd: str)
```

<div class="ref-item" id="std-sys-inherited_env"><a class="ref-name" href="#std-sys-inherited_env">std.sys.inherited_env</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/process/spawn.blood#L999" target="_blank" rel="noopener" title="std.sys.inherited_env on GitHub">std/sys/process/spawn.blood ↗</a></div>

```blood sig
pub fn std.sys.inherited_env() -> Vec<str> needs { std.sys.ProcSys }
```

The host's environment, one `KEY=VALUE` entry each, for a child's explicit `envp`, read in
one pass via [`std.rt.env_at`], which returns an owned copy of each entry and `None` past the
last one.

<div class="ref-item" id="std-sys-io"><a class="ref-name" href="#std-sys-io">std.sys.io</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys.blood#L456" target="_blank" rel="noopener" title="std.sys.io on GitHub">std/sys.blood ↗</a></div>

```blood sig
pub fn std.sys.io(kind: std.sys.IoKind, path: str) -> std.sys.IoError
```

The `IoError` for `kind` at `path`: the one way a caller builds an io failure by name.

<div class="ref-item" id="std-sys-io_of"><a class="ref-name" href="#std-sys-io_of">std.sys.io_of</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys.blood#L463" target="_blank" rel="noopener" title="std.sys.io_of on GitHub">std/sys.blood ↗</a></div>

```blood sig
pub fn std.sys.io_of(code: i32, path: str) -> std.sys.IoError
```

The `IoError` for `code`, the `errno` a host call failed with, at `path`: the same builder
from the number the host reported. (`std.sys.Process`'s file reads it; a priv fn in this
file cannot cross to it.)

<div class="ref-item" id="std-sys-is_pwait2_unsupported"><a class="ref-name" href="#std-sys-is_pwait2_unsupported">std.sys.is_pwait2_unsupported</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/poll/backend.blood#L13" target="_blank" rel="noopener" title="std.sys.is_pwait2_unsupported on GitHub">std/sys/poll/backend.blood ↗</a></div>

```blood sig
pub fn std.sys.is_pwait2_unsupported(errno: i32) -> bool
```

Whether `errno` from `SYS_epoll_pwait2` means the kernel or seccomp filter does not allow it
(`ENOSYS` on Linux < 5.11, `EPERM` under legacy seccomp allowlists) and `wait` should fall
back to `epoll_wait`.

<div class="ref-item" id="std-sys-kevent_event_of"><a class="ref-name" href="#std-sys-kevent_event_of">std.sys.kevent_event_of</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/poll/backend.blood#L381" target="_blank" rel="noopener" title="std.sys.kevent_event_of on GitHub">std/sys/poll/backend.blood ↗</a></div>

```blood sig
pub fn std.sys.kevent_event_of(ev: std.os.Kevent64) -> std.sys.PollEvent
```

The event one `kqueue` `Kevent64` reports: its filter says which readiness (`EVFILT_USER`
reports as `readable`), `EV_EOF` that the peer closed, and `EV_ERROR` that the queue refused
the descriptor (`data` is the errno).

<div class="ref-item" id="std-sys-linux_stat_layout"><a class="ref-name" href="#std-sys-linux_stat_layout">std.sys.linux_stat_layout</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/stat.blood#L91" target="_blank" rel="noopener" title="std.sys.linux_stat_layout on GitHub">std/sys/fs/stat.blood ↗</a></div>

```blood sig
pub fn std.sys.linux_stat_layout(arch: std.os.CpuArch) -> std.sys.StatLayout
```

Linux's `struct stat` in words, per CPU: both share `st_dev` (0), `st_ino` (8), `st_size`
(48), `st_blocks` (64), `st_atim` (72), `st_mtim` (88) and `st_ctim` (104); x86_64 puts 8B
`st_nlink` at 16, 4B `st_mode` at 24 and 8B `st_rdev` at 40, whereas aarch64 puts 4B `st_mode`
at 16, 4B `st_nlink` at 20 and 8B `st_rdev` at 32.

<div class="ref-item" id="std-sys-mmap_shm_rw_fd"><a class="ref-name" href="#std-sys-mmap_shm_rw_fd">std.sys.mmap_shm_rw_fd</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/os.blood#L1126" target="_blank" rel="noopener" title="std.sys.mmap_shm_rw_fd on GitHub">std/sys/fs/os.blood ↗</a></div>

```blood sig
pub fn std.sys.mmap_shm_rw_fd(fd: std.os.Fd) -> std.SharedReadWriteMap needs { std.sys.Fs } fails { std.sys.IoError }
```

Maps the regular file open as `fd` read-write and shared (`PROT_READ | PROT_WRITE`,
`MAP_SHARED`) over its current length as a [`std.SharedReadWriteMap`](std-sys.html#std-SharedReadWriteMap), through the active
`std.sys.Fs` layer: only a descriptor that layer vouches for with `Fs.native_fd` maps, so
[`std.sys.NativeFileFd`](std-sys.html#std-sys-NativeFileFd) stays an opaque witness and code without `Fs` maps nothing.
Fails `IoKind.Other { code: ENOSYS }` on Windows, WASM and virtual layers (`MemFs`, `SimFs`),
which keep descriptor `read_at`/`write_at`; `Denied` for a descriptor opened read-only (an
empty file included); `Invalid` for a non-regular file; the `ENOMEM` kind when the
process-wide view table is full (the pages are unmapped first); or the host error. An empty
writable file maps as the empty map.

<div class="ref-item" id="std-sys-open_flags"><a class="ref-name" href="#std-sys-open_flags">std.sys.open_flags</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs.blood#L406" target="_blank" rel="noopener" title="std.sys.open_flags on GitHub">std/sys/fs.blood ↗</a></div>

```blood sig
pub fn std.sys.open_flags(how: std.sys.OpenHow) -> i32
```

The `open` flags `how` names; `std.os.open` adds close-on-exec.

<div class="ref-item" id="std-sys-os_path_vkey"><a class="ref-name" href="#std-sys-os_path_vkey">std.sys.os_path_vkey</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs.blood#L1021" target="_blank" rel="noopener" title="std.sys.os_path_vkey on GitHub">std/sys/fs.blood ↗</a></div>

```blood sig
pub fn std.sys.os_path_vkey(path: std.path.OsPath) -> str fails { std.sys.IoError }
```

Bijective virtual path key for in-memory/simulated `std.sys.Fs` layers:
- Rejects embedded NUL bytes with `IoKind.Invalid` (`path.display_safe()`).
- Rejects non-UTF-8 `OsPath` bytes when `std.os.target() is .Windows` (Windows).
- Returns valid UTF-8 paths containing no `0x01` byte verbatim so `str` and `OsPath` ops share
  the exact same virtual tree entry.
- Escapes `0x01` as `"\x0101"` and each ill-formed UTF-8 byte as `"\x01<hh>"`, keeping POSIX
  separators (`'/'`, `'.'`) intact while never colliding with literal `U+FFFD` or `"\xhh"`.

<div class="ref-item" id="std-sys-pal_watch_darwin_canonical"><a class="ref-name" href="#std-sys-pal_watch_darwin_canonical">std.sys.pal_watch_darwin_canonical</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/watch/darwin.blood#L474" target="_blank" rel="noopener" title="std.sys.pal_watch_darwin_canonical on GitHub">std/sys/pal/watch/darwin.blood ↗</a></div>

```blood sig
pub fn std.sys.pal_watch_darwin_canonical(path: str) -> Option<str> needs { std.sys.Fs }
```

The kernel's own path for `path`: `F_GETPATH` on the directory's descriptor states the case
and Unicode form the file system stores, which is the only spelling `FSEvents` ever reports. A
root attached as `mydir` while `MyDir` stands (APFS folds case) or in NFD while APFS stores
NFC would otherwise compare every record against a prefix that never appears and stay silent
forever. `None` when the host is not macOS, `path` does not open as a directory, or the kernel
refuses the query.

<div class="ref-item" id="std-sys-pal_watch_darwin_close"><a class="ref-name" href="#std-sys-pal_watch_darwin_close">std.sys.pal_watch_darwin_close</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/watch/darwin.blood#L432" target="_blank" rel="noopener" title="std.sys.pal_watch_darwin_close on GitHub">std/sys/pal/watch/darwin.blood ↗</a></div>

```blood sig
pub fn std.sys.pal_watch_darwin_close(move h: std.sys.DarwinWatchHandles) needs { std.sys.Fs }
```

Closes the queue and the pipe and drops the frameworks when no stream is live. When a stream
is still live, the queue, frameworks and pipe descriptors stay open so a callback that was never
stopped cannot write into a reused descriptor; the shared state stays alive until every stream
reference drops.

<div class="ref-item" id="std-sys-pal_watch_darwin_ctx_free"><a class="ref-name" href="#std-sys-pal_watch_darwin_ctx_free">std.sys.pal_watch_darwin_ctx_free</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/watch/darwin.blood#L620" target="_blank" rel="noopener" title="std.sys.pal_watch_darwin_ctx_free on GitHub">std/sys/pal/watch/darwin.blood ↗</a></div>

```blood sig
pub fn std.sys.pal_watch_darwin_ctx_free(move ctx: std.sys.DarwinWatchCtx) needs { std.sys.Fs }
```

Frees one stream's pinned ring. Frees only after the stream is stopped and the queue barrier has
reached its stop epoch; otherwise leaves the context and its state reference allocated.

<div class="ref-item" id="std-sys-pal_watch_darwin_next"><a class="ref-name" href="#std-sys-pal_watch_darwin_next">std.sys.pal_watch_darwin_next</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/watch/darwin.blood#L637" target="_blank" rel="noopener" title="std.sys.pal_watch_darwin_next on GitHub">std/sys/pal/watch/darwin.blood ↗</a></div>

```blood sig
pub fn std.sys.pal_watch_darwin_next(c: std.sys.DarwinWatchCtx, mut path: std.bytes.Bytes) -> Option<std.sys.DarwinWatchRecord> needs { std.sys.Fs }
```

Takes the next record a stream's callback left, copying its path into `path`; `None` when the
ring is empty. Records keep their arrival order, and records dropped for want of room show up
once, through [`std.sys.pal_watch_darwin_take_overrun`](std-sys.html#std-sys-pal_watch_darwin_take_overrun).

<div class="ref-item" id="std-sys-pal_watch_darwin_open"><a class="ref-name" href="#std-sys-pal_watch_darwin_open">std.sys.pal_watch_darwin_open</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/watch/darwin.blood#L375" target="_blank" rel="noopener" title="std.sys.pal_watch_darwin_open on GitHub">std/sys/pal/watch/darwin.blood ↗</a></div>

```blood sig
pub fn std.sys.pal_watch_darwin_open() -> std.sys.DarwinWatchHandles needs { std.sys.Fs } fails { std.sys.IoError }
```

Opens one watcher's wakeup pipe, serial `dispatch_queue` and framework handles. Fails `ENOSYS`
on a host that is not macOS, on layers without the native watcher token, and when a framework
or an entry point the watcher needs is absent.

<div class="ref-item" id="std-sys-pal_watch_darwin_queue_barrier"><a class="ref-name" href="#std-sys-pal_watch_darwin_queue_barrier">std.sys.pal_watch_darwin_queue_barrier</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/watch/darwin.blood#L600" target="_blank" rel="noopener" title="std.sys.pal_watch_darwin_queue_barrier on GitHub">std/sys/pal/watch/darwin.blood ↗</a></div>

```blood sig
pub fn std.sys.pal_watch_darwin_queue_barrier(h: std.sys.DarwinWatchHandles) needs { std.sys.Fs }
```

Meets the serial queue after every stream is stopped: the no-op runs only once each callback the
framework already dispatched has returned, which is what makes freeing a stream's ring safe.

<div class="ref-item" id="std-sys-pal_watch_darwin_started_ns"><a class="ref-name" href="#std-sys-pal_watch_darwin_started_ns">std.sys.pal_watch_darwin_started_ns</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/watch/darwin.blood#L493" target="_blank" rel="noopener" title="std.sys.pal_watch_darwin_started_ns on GitHub">std/sys/pal/watch/darwin.blood ↗</a></div>

```blood sig
pub fn std.sys.pal_watch_darwin_started_ns(ctx: std.sys.DarwinWatchCtx) -> i64 needs { std.sys.Fs }
```

Wall-clock nanoseconds since the Unix epoch when stream `ctx` started: the line a path's birth
time is compared against to tell a create from the first change to a file already there.

<div class="ref-item" id="std-sys-pal_watch_darwin_stream_open"><a class="ref-name" href="#std-sys-pal_watch_darwin_stream_open">std.sys.pal_watch_darwin_stream_open</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/watch/darwin.blood#L501" target="_blank" rel="noopener" title="std.sys.pal_watch_darwin_stream_open on GitHub">std/sys/pal/watch/darwin.blood ↗</a></div>

```blood sig
pub fn std.sys.pal_watch_darwin_stream_open(h: std.sys.DarwinWatchHandles, root: str) -> Option<std.sys.DarwinWatchCtx> needs { std.sys.Fs }
```

Opens one stream over the canonical path `root`, answering its pinned context. The stream is
live and flushed before this returns, so a change made right after `attach` is reported rather
than held while the service establishes its start-up watermark.

<div class="ref-item" id="std-sys-pal_watch_darwin_stream_stop"><a class="ref-name" href="#std-sys-pal_watch_darwin_stream_stop">std.sys.pal_watch_darwin_stream_stop</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/watch/darwin.blood#L579" target="_blank" rel="noopener" title="std.sys.pal_watch_darwin_stream_stop on GitHub">std/sys/pal/watch/darwin.blood ↗</a></div>

```blood sig
pub fn std.sys.pal_watch_darwin_stream_stop(h: std.sys.DarwinWatchHandles, c: std.sys.DarwinWatchCtx) needs { std.sys.Fs }
```

Stops one stream and lets the framework retire it. Its context stays pinned: the barrier that
proves no callback can still run comes later, for the watcher as a whole.

<div class="ref-item" id="std-sys-pal_watch_darwin_take_overrun"><a class="ref-name" href="#std-sys-pal_watch_darwin_take_overrun">std.sys.pal_watch_darwin_take_overrun</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/watch/darwin.blood#L661" target="_blank" rel="noopener" title="std.sys.pal_watch_darwin_take_overrun on GitHub">std/sys/pal/watch/darwin.blood ↗</a></div>

```blood sig
pub fn std.sys.pal_watch_darwin_take_overrun(ctx: std.sys.DarwinWatchCtx) -> u64 needs { std.sys.Fs }
```

How many records a stream dropped for want of ring room since the last call. A dropped record is
news the consumer cannot get back, so it rescans that root.

<div class="ref-item" id="std-sys-pal_watch_darwin_wait"><a class="ref-name" href="#std-sys-pal_watch_darwin_wait">std.sys.pal_watch_darwin_wait</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/watch/darwin.blood#L669" target="_blank" rel="noopener" title="std.sys.pal_watch_darwin_wait on GitHub">std/sys/pal/watch/darwin.blood ↗</a></div>

```blood sig
pub fn std.sys.pal_watch_darwin_wait(h: std.sys.DarwinWatchHandles, timeout_ms: i32) -> bool needs { std.sys.Fs } fails { std.sys.IoError }
```

Waits up to `timeout_ms` for any stream to wake the watcher (`0` is one non-blocking look), then
empties the pipe and answers whether a wakeup was there. Every record the callback wrote is
already in its stream's ring; the pipe only says "look".

<div class="ref-item" id="std-sys-pal_watch_linux_add_watch"><a class="ref-name" href="#std-sys-pal_watch_linux_add_watch">std.sys.pal_watch_linux_add_watch</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/watch/linux.blood#L56" target="_blank" rel="noopener" title="std.sys.pal_watch_linux_add_watch on GitHub">std/sys/pal/watch/linux.blood ↗</a></div>

```blood sig
pub fn std.sys.pal_watch_linux_add_watch(ifd: i32, path: [u8], mask: u32) -> i32 needs { std.sys.Fs }
```

Adds one `inotify` watch for raw OS `path` bytes (preserving valid non-UTF-8 Linux paths).
Returns `-1` on failure or on non-Linux hosts.

<div class="ref-item" id="std-sys-pal_watch_linux_add_watch_batch"><a class="ref-name" href="#std-sys-pal_watch_linux_add_watch_batch">std.sys.pal_watch_linux_add_watch_batch</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/watch/linux.blood#L77" target="_blank" rel="noopener" title="std.sys.pal_watch_linux_add_watch_batch on GitHub">std/sys/pal/watch/linux.blood ↗</a></div>

```blood sig
pub fn std.sys.pal_watch_linux_add_watch_batch(ifd: i32, paths: Vec<std.bytes.Bytes>, mask: u32, mut out_wds: Vec<i32>) needs { std.sys.Fs }
```

Adds a batch of `inotify` watches (raw OS byte paths) inside a single `Arena` frame so
50k-directory attaches recycle page-guarded `CStr` slots instead of allocating one frame per dir.

<div class="ref-item" id="std-sys-pal_watch_linux_add_watch_batch_checked"><a class="ref-name" href="#std-sys-pal_watch_linux_add_watch_batch_checked">std.sys.pal_watch_linux_add_watch_batch_checked</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/watch/linux_guard.blood#L917" target="_blank" rel="noopener" title="std.sys.pal_watch_linux_add_watch_batch_checked on GitHub">std/sys/pal/watch/linux_guard.blood ↗</a></div>

```blood sig
pub fn std.sys.pal_watch_linux_add_watch_batch_checked(ifd: i32, paths: Vec<std.bytes.Bytes>, mask: u32, mut out: Vec<std.sys.LinuxWatchAdd>) needs { std.sys.Fs }
```

Batch variant of [`std.sys.pal_watch_linux_add_watch_checked`](std-sys.html#std-sys-pal_watch_linux_add_watch_checked) inside a single `Arena` frame.
Runs `IN_MASK_CREATE` and any `EEXIST` pinned-fd verification strictly in index order per entry
so causal ordering of `Created` and `Existing` outcomes is preserved.

<div class="ref-item" id="std-sys-pal_watch_linux_add_watch_checked"><a class="ref-name" href="#std-sys-pal_watch_linux_add_watch_checked">std.sys.pal_watch_linux_add_watch_checked</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/watch/linux_guard.blood#L890" target="_blank" rel="noopener" title="std.sys.pal_watch_linux_add_watch_checked on GitHub">std/sys/pal/watch/linux_guard.blood ↗</a></div>

```blood sig
pub fn std.sys.pal_watch_linux_add_watch_checked(ifd: i32, path: [u8], mask: u32) -> std.sys.LinuxWatchAdd needs { std.sys.Fs }
```

Adds or looks up one Linux `inotify` directory watch for raw OS `path` bytes, distinguishing a
newly created watch (`Created`) from a verified existing watch on the same pinned inode
(`Existing`), a pre-mutation post-`EEXIST` pin failure (`PinFailed`), an unverifiable
post-lookup probe (`Ambiguous`), proven displacement (`Displaced`), or another failure
(`Failed`). Requires Linux 4.18+ for `IN_MASK_CREATE`.

<div class="ref-item" id="std-sys-pal_watch_linux_add_watch_checked_unproc"><a class="ref-name" href="#std-sys-pal_watch_linux_add_watch_checked_unproc">std.sys.pal_watch_linux_add_watch_checked_unproc</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/watch/linux_guard.blood#L903" target="_blank" rel="noopener" title="std.sys.pal_watch_linux_add_watch_checked_unproc on GitHub">std/sys/pal/watch/linux_guard.blood ↗</a></div>

```blood sig
pub fn std.sys.pal_watch_linux_add_watch_checked_unproc(ifd: i32, path: [u8], mask: u32) -> std.sys.LinuxWatchAdd needs { std.sys.Fs }
```

Like [`std.sys.pal_watch_linux_add_watch_checked`](std-sys.html#std-sys-pal_watch_linux_add_watch_checked), bypassing `/proc/self/fd` to exercise the
pinned-descriptor `(st_dev, st_ino)` fallback directly.

<div class="ref-item" id="std-sys-pal_watch_linux_add_watch_fd"><a class="ref-name" href="#std-sys-pal_watch_linux_add_watch_fd">std.sys.pal_watch_linux_add_watch_fd</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/watch/linux_guard.blood#L688" target="_blank" rel="noopener" title="std.sys.pal_watch_linux_add_watch_fd on GitHub">std/sys/pal/watch/linux_guard.blood ↗</a></div>

```blood sig
pub fn std.sys.pal_watch_linux_add_watch_fd(ifd: i32, dir_fd: i32, mask: u32) -> std.sys.LinuxWatchAdd needs { std.sys.Fs }
```

Adds or looks up one Linux `inotify` directory watch on an already-open directory descriptor
`dir_fd` via `/proc/self/fd/<dir_fd>`.

<div class="ref-item" id="std-sys-pal_watch_linux_add_watch_if_id"><a class="ref-name" href="#std-sys-pal_watch_linux_add_watch_if_id">std.sys.pal_watch_linux_add_watch_if_id</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/watch/linux_guard.blood#L842" target="_blank" rel="noopener" title="std.sys.pal_watch_linux_add_watch_if_id on GitHub">std/sys/pal/watch/linux_guard.blood ↗</a></div>

```blood sig
pub fn std.sys.pal_watch_linux_add_watch_if_id(ifd: i32, path: [u8], mask: u32, expected: std.sys.FileId, allow_proc: bool) -> std.sys.LinuxWatchAdd needs { std.sys.Fs }
```

Opens `path` as a directory descriptor, confirms its `fstat` identity matches `expected`, and
installs or looks up a Linux `inotify` watch on that pinned inode via `/proc/self/fd/<fd>`.
Returns `Displaced` on `ENOENT`/`ENOTDIR`/`ELOOP` or an identity mismatch, `Failed` on other
`open` errors, and `PinFailed` without calling pathname-based `inotify_add_watch` when
`allow_proc` is `false` or `/proc/self/fd` is unavailable (preventing an `A -> B -> A` ancestor
swap from binding a different inode under `expected`'s identity).

<div class="ref-item" id="std-sys-pal_watch_linux_close"><a class="ref-name" href="#std-sys-pal_watch_linux_close">std.sys.pal_watch_linux_close</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/watch/linux.blood#L236" target="_blank" rel="noopener" title="std.sys.pal_watch_linux_close on GitHub">std/sys/pal/watch/linux.blood ↗</a></div>

```blood sig
pub fn std.sys.pal_watch_linux_close(ifd: i32, ep: i32) needs { std.sys.Fs }
```

Closes both Linux watcher descriptors (`ep` and `ifd`). Safe on negative descriptors.

<div class="ref-item" id="std-sys-pal_watch_linux_guard_open"><a class="ref-name" href="#std-sys-pal_watch_linux_guard_open">std.sys.pal_watch_linux_guard_open</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/watch/linux_guard.blood#L154" target="_blank" rel="noopener" title="std.sys.pal_watch_linux_guard_open on GitHub">std/sys/pal/watch/linux_guard.blood ↗</a></div>

```blood sig
pub fn std.sys.pal_watch_linux_guard_open(ifd: i32, ep: i32) -> std.sys.LinuxWatchGuard needs { std.sys.Fs } fails { std.sys.IoError }
```

Opens a private `epoll` sentinel registering `ifd` (under `token`) and `ep` (under
`token ^ 1`) so later ownership checks verify the exact open file descriptions.

<div class="ref-item" id="std-sys-pal_watch_linux_guard_owns"><a class="ref-name" href="#std-sys-pal_watch_linux_guard_owns">std.sys.pal_watch_linux_guard_owns</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/watch/linux_guard.blood#L198" target="_blank" rel="noopener" title="std.sys.pal_watch_linux_guard_owns on GitHub">std/sys/pal/watch/linux_guard.blood ↗</a></div>

```blood sig
pub fn std.sys.pal_watch_linux_guard_owns(guard_ep: i32, fd: i32, tag: u64) -> bool needs { std.sys.Fs }
```

Whether `fd` still refers to the exact open file description registered in `guard_ep` under
`tag`. Reads `/proc/self/fdinfo/<guard_ep>` first when available so a replaced `guard_ep` is
never mutated, then confirms with `epoll_ctl(EPOLL_CTL_MOD)` against the kernel's
`(struct file *, fd)` entry (which also catches `dup` + `close` + reuse and works without
`/proc`).

<div class="ref-item" id="std-sys-pal_watch_linux_handoff_watch"><a class="ref-name" href="#std-sys-pal_watch_linux_handoff_watch">std.sys.pal_watch_linux_handoff_watch</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/watch/linux_guard.blood#L665" target="_blank" rel="noopener" title="std.sys.pal_watch_linux_handoff_watch on GitHub">std/sys/pal/watch/linux_guard.blood ↗</a></div>

```blood sig
pub fn std.sys.pal_watch_linux_handoff_watch(old_ifd: i32, new_ifd: i32, path: [u8], mask: u32, expected_wd: i32) -> std.sys.LinuxWatchHandoff needs { std.sys.Fs }
```

Verifies on a pinned directory descriptor that `old_ifd` still watches `path`'s inode under
`expected_wd` and installs (or looks up) the matching watch on `new_ifd` while holding that
same descriptor open so a concurrent rename cannot bind a replacement directory.

<div class="ref-item" id="std-sys-pal_watch_linux_ifd_has_watch"><a class="ref-name" href="#std-sys-pal_watch_linux_ifd_has_watch">std.sys.pal_watch_linux_ifd_has_watch</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/watch/linux_guard.blood#L797" target="_blank" rel="noopener" title="std.sys.pal_watch_linux_ifd_has_watch on GitHub">std/sys/pal/watch/linux_guard.blood ↗</a></div>

```blood sig
pub fn std.sys.pal_watch_linux_ifd_has_watch(ifd: i32, wd: i32, pin_fd: i32, allow_proc: bool) -> std.sys.LinuxWatchLive needs { std.sys.Fs }
```

Checks read-only via `/proc/self/fdinfo/<ifd>` whether `ifd` still holds watch descriptor
`wd` for `pin_fd`'s directory inode (`(s_dev, st_ino)`), streaming in a fixed 8 KiB buffer
without truncating large watch tables. Stats `pin_fd` before opening `fdinfo` so a caller
holding `pin_fd` open proves `wd`'s original inode remained live past `pin_fd`'s open.
Filesystems whose `stat.st_dev` differs from `inode->i_sb->s_dev` (such as separate btrfs
subvolumes) fail closed with `Missing` rather than matching by `st_ino` alone.

<div class="ref-item" id="std-sys-pal_watch_linux_list_subdirs"><a class="ref-name" href="#std-sys-pal_watch_linux_list_subdirs">std.sys.pal_watch_linux_list_subdirs</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/watch/linux.blood#L131" target="_blank" rel="noopener" title="std.sys.pal_watch_linux_list_subdirs on GitHub">std/sys/pal/watch/linux.blood ↗</a></div>

```blood sig
pub fn std.sys.pal_watch_linux_list_subdirs(dir: [u8], follow_dir: bool, mut out_names: Vec<std.bytes.Bytes>) -> bool needs { std.sys.Fs }
```

Lists immediate subdirectory names (raw OS bytes, including valid non-UTF-8 Linux names)
inside `dir`. Follows symlinks only when `follow_dir` is true (for a symlinked watch root);
subdirectories are always checked without following symlinks (`DT_DIR` or `AT_SYMLINK_NOFOLLOW`).

<div class="ref-item" id="std-sys-pal_watch_linux_open"><a class="ref-name" href="#std-sys-pal_watch_linux_open">std.sys.pal_watch_linux_open</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/watch/linux.blood#L20" target="_blank" rel="noopener" title="std.sys.pal_watch_linux_open on GitHub">std/sys/pal/watch/linux.blood ↗</a></div>

```blood sig
pub fn std.sys.pal_watch_linux_open() -> std.sys.LinuxWatchHandles needs { std.sys.Fs } fails { std.sys.IoError }
```

Opens one Linux `inotify` descriptor (`IN_NONBLOCK | IN_CLOEXEC`) and one `epoll` descriptor
(`EPOLL_CLOEXEC`) with `ifd` registered for `EPOLLIN`. Fails `ENOSYS` on non-Linux hosts or
layers without the native watcher token.

<div class="ref-item" id="std-sys-pal_watch_linux_pin_close"><a class="ref-name" href="#std-sys-pal_watch_linux_pin_close">std.sys.pal_watch_linux_pin_close</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/watch/linux_guard.blood#L786" target="_blank" rel="noopener" title="std.sys.pal_watch_linux_pin_close on GitHub">std/sys/pal/watch/linux_guard.blood ↗</a></div>

```blood sig
pub fn std.sys.pal_watch_linux_pin_close(pin_fd: i32) needs { std.sys.Fs }
```

Unconditionally closes an exclusively owned directory pin descriptor `pin_fd` (no-op when
negative), matching owned `pin_fds` cleanup so `fstat` failures such as `ESTALE` or `EIO`
can never leak the descriptor. Callers must clear their stored slot so `pin_fd` is never
closed twice. On Linux `close(2)` releases the descriptor even on `EINTR`, and
[`std.sys.pal_watch_linux_close`](std-sys.html#std-sys-pal_watch_linux_close) invokes `close` once without retrying.

<div class="ref-item" id="std-sys-pal_watch_linux_pin_if_id"><a class="ref-name" href="#std-sys-pal_watch_linux_pin_if_id">std.sys.pal_watch_linux_pin_if_id</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/watch/linux_guard.blood#L708" target="_blank" rel="noopener" title="std.sys.pal_watch_linux_pin_if_id on GitHub">std/sys/pal/watch/linux_guard.blood ↗</a></div>

```blood sig
pub fn std.sys.pal_watch_linux_pin_if_id(path: [u8], expected: std.sys.FileId, follow: bool) -> std.sys.LinuxPinResult needs { std.sys.Fs }
```

Opens `path` with `O_PATH | O_DIRECTORY | O_CLOEXEC` (plus `O_NOFOLLOW` when `follow` is
`false`) and verifies via `fstat` that it is a live (`st_nlink > 0`) directory matching
`expected`. On Linux, `O_PATH` succeeds on `chmod 000` directories when ancestors are
searchable, keeping the kernel `struct inode` alive so `(st_dev, st_ino)` cannot be recycled
while a root watch is unbound.

<div class="ref-item" id="std-sys-pal_watch_linux_pin_is_live"><a class="ref-name" href="#std-sys-pal_watch_linux_pin_is_live">std.sys.pal_watch_linux_pin_is_live</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/watch/linux_guard.blood#L767" target="_blank" rel="noopener" title="std.sys.pal_watch_linux_pin_is_live on GitHub">std/sys/pal/watch/linux_guard.blood ↗</a></div>

```blood sig
pub fn std.sys.pal_watch_linux_pin_is_live(pin_fd: i32, expected: std.sys.FileId) -> bool needs { std.sys.Fs }
```

Whether `pin_fd` still refers to a live (`st_nlink > 0`) directory matching `expected`.
Retries `EINTR` on `fstat`; returns `false` on any other `fstat` error (including `ESTALE`
or `EIO`), non-directory, identity mismatch, or `st_nlink == 0`.

<div class="ref-item" id="std-sys-pal_watch_linux_read"><a class="ref-name" href="#std-sys-pal_watch_linux_read">std.sys.pal_watch_linux_read</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/watch/linux.blood#L221" target="_blank" rel="noopener" title="std.sys.pal_watch_linux_read on GitHub">std/sys/pal/watch/linux.blood ↗</a></div>

```blood sig
pub fn std.sys.pal_watch_linux_read(ifd: i32, mut buf: [u8]) -> i64 needs { std.sys.Fs }
```

Non-blocking read from the Linux `inotify` fd. Returns bytes read, or `-1` on `EAGAIN`/error.

<div class="ref-item" id="std-sys-pal_watch_linux_rm_watch"><a class="ref-name" href="#std-sys-pal_watch_linux_rm_watch">std.sys.pal_watch_linux_rm_watch</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/watch/linux.blood#L183" target="_blank" rel="noopener" title="std.sys.pal_watch_linux_rm_watch on GitHub">std/sys/pal/watch/linux.blood ↗</a></div>

```blood sig
pub fn std.sys.pal_watch_linux_rm_watch(ifd: i32, wd: i32) needs { std.sys.Fs }
```

Removes one Linux `inotify` watch descriptor; errors are ignored because the kernel may have
already retired `wd`.

<div class="ref-item" id="std-sys-pal_watch_linux_wait"><a class="ref-name" href="#std-sys-pal_watch_linux_wait">std.sys.pal_watch_linux_wait</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/watch/linux.blood#L199" target="_blank" rel="noopener" title="std.sys.pal_watch_linux_wait on GitHub">std/sys/pal/watch/linux.blood ↗</a></div>

```blood sig
pub fn std.sys.pal_watch_linux_wait(ep: i32, timeout_ms: i32) -> bool needs { std.sys.Fs } fails { std.sys.IoError }
```

Waits up to `timeout_ms` on the Linux watcher's `epoll` fd. Returns `true` when readable,
`false` on timeout or `EINTR`.

<div class="ref-item" id="std-sys-pal_watch_win_arm"><a class="ref-name" href="#std-sys-pal_watch_win_arm">std.sys.pal_watch_win_arm</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/watch/windows.blood#L145" target="_blank" rel="noopener" title="std.sys.pal_watch_win_arm on GitHub">std/sys/pal/watch/windows.blood ↗</a></div>

```blood sig
pub fn std.sys.pal_watch_win_arm(dir: std.sys.WinWatchDir, c: std.sys.WinWatchCell, buf_len: u32, mode: std.sys.WinWatchInfoClass) -> std.sys.WinWatchArmResult needs { std.sys.Fs }
```

Zeroes `OVERLAPPED` at `cell + 0..32` and arms one recursive overlapped
`ReadDirectoryChangesExW` (`Extended`) or `ReadDirectoryChangesW` (`Basic`).

<div class="ref-item" id="std-sys-pal_watch_win_cancel"><a class="ref-name" href="#std-sys-pal_watch_win_cancel">std.sys.pal_watch_win_cancel</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/watch/windows.blood#L279" target="_blank" rel="noopener" title="std.sys.pal_watch_win_cancel on GitHub">std/sys/pal/watch/windows.blood ↗</a></div>

```blood sig
pub fn std.sys.pal_watch_win_cancel(dir: std.sys.WinWatchDir, cell: std.sys.WinWatchCell) -> std.sys.WinWatchCancelResult needs { std.sys.Fs }
```

Cancels the pending overlapped request on `(h_dir, cell)` via `CancelIoEx`. Callers MUST still
drain the IOCP until the completion packet arrives even if `gle == 1168` (`ERROR_NOT_FOUND`).

<div class="ref-item" id="std-sys-pal_watch_win_cell_alloc"><a class="ref-name" href="#std-sys-pal_watch_win_cell_alloc">std.sys.pal_watch_win_cell_alloc</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/watch/windows.blood#L103" target="_blank" rel="noopener" title="std.sys.pal_watch_win_cell_alloc on GitHub">std/sys/pal/watch/windows.blood ↗</a></div>

```blood sig
pub fn std.sys.pal_watch_win_cell_alloc() -> Option<std.sys.WinWatchCell> needs { std.sys.Fs }
```

Allocates one pinned 64-byte-aligned cell (`OVERLAPPED` at `+0..32`, in-flight word at `+32`,
63 KiB notify buffer at `+64`) and zeroes all of it. `None` on allocation failure, non-Windows
hosts, or layers without the native watcher token.

<div class="ref-item" id="std-sys-pal_watch_win_cell_copy"><a class="ref-name" href="#std-sys-pal_watch_win_cell_copy">std.sys.pal_watch_win_cell_copy</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/watch/windows.blood#L129" target="_blank" rel="noopener" title="std.sys.pal_watch_win_cell_copy on GitHub">std/sys/pal/watch/windows.blood ↗</a></div>

```blood sig
pub fn std.sys.pal_watch_win_cell_copy(cell: std.sys.WinWatchCell, bytes: u64, mut out: std.bytes.Bytes) needs { std.sys.Fs }
```

Copies `bytes` (clamped to `PAL_WATCH_WIN_BUF_CAP`) out of `cell + 64` into `out` so the
caller can immediately re-arm the pinned buffer before parsing.

<div class="ref-item" id="std-sys-pal_watch_win_cell_free"><a class="ref-name" href="#std-sys-pal_watch_win_cell_free">std.sys.pal_watch_win_cell_free</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/watch/windows.blood#L121" target="_blank" rel="noopener" title="std.sys.pal_watch_win_cell_free on GitHub">std/sys/pal/watch/windows.blood ↗</a></div>

```blood sig
pub fn std.sys.pal_watch_win_cell_free(move cell: std.sys.WinWatchCell) needs { std.sys.Fs }
```

Frees a pinned cell allocated by [`std.sys.pal_watch_win_cell_alloc`](std-sys.html#std-sys-pal_watch_win_cell_alloc). Only call after
proving the kernel has retired the cell's `OVERLAPPED` operation; a cell with an overlapped
request still in flight stays allocated.

<div class="ref-item" id="std-sys-pal_watch_win_close_dir"><a class="ref-name" href="#std-sys-pal_watch_win_close_dir">std.sys.pal_watch_win_close_dir</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/watch/windows.blood#L306" target="_blank" rel="noopener" title="std.sys.pal_watch_win_close_dir on GitHub">std/sys/pal/watch/windows.blood ↗</a></div>

```blood sig
pub fn std.sys.pal_watch_win_close_dir(move dir: std.sys.WinWatchDir) needs { std.sys.Fs }
```

Closes a directory handle from [`std.sys.pal_watch_win_open_dir`](std-sys.html#std-sys-pal_watch_win_open_dir).

<div class="ref-item" id="std-sys-pal_watch_win_close_port"><a class="ref-name" href="#std-sys-pal_watch_win_close_port">std.sys.pal_watch_win_close_port</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/watch/windows.blood#L311" target="_blank" rel="noopener" title="std.sys.pal_watch_win_close_port on GitHub">std/sys/pal/watch/windows.blood ↗</a></div>

```blood sig
pub fn std.sys.pal_watch_win_close_port(move port: std.sys.WinWatchPort) needs { std.sys.Fs }
```

Closes a completion port from [`std.sys.pal_watch_win_iocp_create`](std-sys.html#std-sys-pal_watch_win_iocp_create).

<div class="ref-item" id="std-sys-pal_watch_win_final_path"><a class="ref-name" href="#std-sys-pal_watch_win_final_path">std.sys.pal_watch_win_final_path</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/watch/windows.blood#L325" target="_blank" rel="noopener" title="std.sys.pal_watch_win_final_path on GitHub">std/sys/pal/watch/windows.blood ↗</a></div>

```blood sig
pub fn std.sys.pal_watch_win_final_path(dir: std.sys.WinWatchDir) -> Option<Vec<u16>> needs { std.sys.Fs }
```

Queries the current normalized final path (`GetFinalPathNameByHandleW(..., 0)`) of `h_dir` as
exact UTF-16 code units (excluding NUL) for silent root-rename detection.

<div class="ref-item" id="std-sys-pal_watch_win_handle_count"><a class="ref-name" href="#std-sys-pal_watch_win_handle_count">std.sys.pal_watch_win_handle_count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/watch/windows.blood#L300" target="_blank" rel="noopener" title="std.sys.pal_watch_win_handle_count on GitHub">std/sys/pal/watch/windows.blood ↗</a></div>

```blood sig
pub fn std.sys.pal_watch_win_handle_count() -> u32 needs { std.sys.Fs }
```

Current open Win32 kernel handle count for this process (`GetProcessHandleCount`), or `0`
on non-Windows hosts or layers without the native watcher token. Used by teardown leak tests.

<div class="ref-item" id="std-sys-pal_watch_win_iocp_associate"><a class="ref-name" href="#std-sys-pal_watch_win_iocp_associate">std.sys.pal_watch_win_iocp_associate</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/watch/windows.blood#L90" target="_blank" rel="noopener" title="std.sys.pal_watch_win_iocp_associate on GitHub">std/sys/pal/watch/windows.blood ↗</a></div>

```blood sig
pub fn std.sys.pal_watch_win_iocp_associate(h_dir: std.sys.WinWatchDir, port: std.sys.WinWatchPort, key: u64) -> bool needs { std.sys.Fs }
```

Associates an open overlapped directory handle `h_dir` with `port` under `key`.

<div class="ref-item" id="std-sys-pal_watch_win_iocp_create"><a class="ref-name" href="#std-sys-pal_watch_win_iocp_create">std.sys.pal_watch_win_iocp_create</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/watch/windows.blood#L22" target="_blank" rel="noopener" title="std.sys.pal_watch_win_iocp_create on GitHub">std/sys/pal/watch/windows.blood ↗</a></div>

```blood sig
pub fn std.sys.pal_watch_win_iocp_create() -> std.sys.WinWatchPort needs { std.sys.Fs } fails { std.sys.IoError }
```

Creates a private Win32 I/O Completion Port (`NumberOfConcurrentThreads = 1`).

<div class="ref-item" id="std-sys-pal_watch_win_open_dir"><a class="ref-name" href="#std-sys-pal_watch_win_open_dir">std.sys.pal_watch_win_open_dir</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/watch/windows.blood#L41" target="_blank" rel="noopener" title="std.sys.pal_watch_win_open_dir on GitHub">std/sys/pal/watch/windows.blood ↗</a></div>

```blood sig
pub fn std.sys.pal_watch_win_open_dir(path: str) -> Option<std.sys.WinWatchDir> needs { std.sys.Fs }
```

Opens an existing directory for overlapped `ReadDirectoryChangesExW` / `ReadDirectoryChangesW`
(`FILE_LIST_DIRECTORY`, full share `R|W|D`, `OPEN_EXISTING`,
`FILE_FLAG_BACKUP_SEMANTICS | FILE_FLAG_OVERLAPPED`), validating via
`GetFileInformationByHandle` that the target is a directory (never a regular file).

<div class="ref-item" id="std-sys-pal_watch_win_overlapped_result"><a class="ref-name" href="#std-sys-pal_watch_win_overlapped_result">std.sys.pal_watch_win_overlapped_result</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/watch/windows.blood#L257" target="_blank" rel="noopener" title="std.sys.pal_watch_win_overlapped_result on GitHub">std/sys/pal/watch/windows.blood ↗</a></div>

```blood sig
pub fn std.sys.pal_watch_win_overlapped_result(dir: std.sys.WinWatchDir, cell: std.sys.WinWatchCell) -> std.sys.WinWatchOverlapped needs { std.sys.Fs }
```

Calls `GetOverlappedResult(h_dir, cell, &transferred, FALSE)` after an IOCP completion arrives
so Win32 translates `OVERLAPPED.Internal` (`NTSTATUS`) into `GetLastError()`.

<div class="ref-item" id="std-sys-pal_watch_win_poll"><a class="ref-name" href="#std-sys-pal_watch_win_poll">std.sys.pal_watch_win_poll</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/watch/windows.blood#L208" target="_blank" rel="noopener" title="std.sys.pal_watch_win_poll on GitHub">std/sys/pal/watch/windows.blood ↗</a></div>

```blood sig
pub fn std.sys.pal_watch_win_poll(port: std.sys.WinWatchPort, timeout_ms: u32, mut out: Vec<std.sys.WinWatchCompletion>) -> std.sys.WinWatchPollResult needs { std.sys.Fs }
```

Polls up to 32 IOCP completions from `port` into `out` with `timeout_ms` (`PAL_WATCH_WIN_INFINITE`
waits indefinitely).

<div class="ref-item" id="std-sys-parse_cgroup_cpu_max"><a class="ref-name" href="#std-sys-parse_cgroup_cpu_max">std.sys.parse_cgroup_cpu_max</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/telemetry.blood#L190" target="_blank" rel="noopener" title="std.sys.parse_cgroup_cpu_max on GitHub">std/sys/telemetry.blood ↗</a></div>

```blood sig
pub fn std.sys.parse_cgroup_cpu_max(s: str) -> (u64, u64)
```

Linux cgroup v2 `cpu.max` (`"<quota|max> [period]"`) as `(quota_us, period_us)`, with quota
`0` for unlimited. A missing period reads as 100 ms; malformed, zero-period or overflowing
input reads as unlimited.

<div class="ref-item" id="std-sys-parse_cgroup_cpu_stat"><a class="ref-name" href="#std-sys-parse_cgroup_cpu_stat">std.sys.parse_cgroup_cpu_stat</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/telemetry.blood#L235" target="_blank" rel="noopener" title="std.sys.parse_cgroup_cpu_stat on GitHub">std/sys/telemetry.blood ↗</a></div>

```blood sig
pub fn std.sys.parse_cgroup_cpu_stat(s: str) -> (u64, u64)
```

cgroup v2 `cpu.stat` as `(nr_throttled, throttled_usec)`; absent or malformed fields read
as `0`.

<div class="ref-item" id="std-sys-parse_cgroup_pids_max"><a class="ref-name" href="#std-sys-parse_cgroup_pids_max">std.sys.parse_cgroup_pids_max</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/telemetry.blood#L250" target="_blank" rel="noopener" title="std.sys.parse_cgroup_pids_max on GitHub">std/sys/telemetry.blood ↗</a></div>

```blood sig
pub fn std.sys.parse_cgroup_pids_max(s: str) -> u64
```

cgroup v2 `pids.max` (`"max"` or a count); `0` is unlimited, and malformed input reads as
unlimited. A numeric `0` (no new tasks at all) reads as `1`, the tightest limit this
encoding carries.

<div class="ref-item" id="std-sys-parse_cgroup_stat_field"><a class="ref-name" href="#std-sys-parse_cgroup_stat_field">std.sys.parse_cgroup_stat_field</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/telemetry.blood#L215" target="_blank" rel="noopener" title="std.sys.parse_cgroup_stat_field on GitHub">std/sys/telemetry.blood ↗</a></div>

```blood sig
pub fn std.sys.parse_cgroup_stat_field(s: str, key: str) -> u64
```

The value of `key` in a flat `"<key> <u64>\n"` file such as cgroup v2 `cpu.stat`: the line
must hold exactly the key, blanks, and one decimal integer. Absent, malformed or overflowing
values read as `0`.

<div class="ref-item" id="std-sys-parse_cgroup_u64"><a class="ref-name" href="#std-sys-parse_cgroup_u64">std.sys.parse_cgroup_u64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/telemetry.blood#L241" target="_blank" rel="noopener" title="std.sys.parse_cgroup_u64 on GitHub">std/sys/telemetry.blood ↗</a></div>

```blood sig
pub fn std.sys.parse_cgroup_u64(s: str) -> u64
```

A single-number cgroup v2 file such as `pids.current`; `max`, malformed and overflowing
input read as `0`.

<div class="ref-item" id="std-sys-parse_proc_stat_cpu_totals"><a class="ref-name" href="#std-sys-parse_proc_stat_cpu_totals">std.sys.parse_proc_stat_cpu_totals</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/telemetry.blood#L307" target="_blank" rel="noopener" title="std.sys.parse_proc_stat_cpu_totals on GitHub">std/sys/telemetry.blood ↗</a></div>

```blood sig
pub fn std.sys.parse_proc_stat_cpu_totals(s: str) -> (u64, u64)
```

`/proc/stat`'s aggregate `cpu` line as `(total_ticks, steal_ticks)`, where total sums user,
nice, system, idle, iowait, irq, softirq and steal (guest time is already inside user and
nice). Kernels without a steal column report `0` steal; a missing, malformed or overflowing
line reads as `(0, 0)`.

<div class="ref-item" id="std-sys-parse_psi_some_avg10_bp"><a class="ref-name" href="#std-sys-parse_psi_some_avg10_bp">std.sys.parse_psi_some_avg10_bp</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/telemetry.blood#L284" target="_blank" rel="noopener" title="std.sys.parse_psi_some_avg10_bp on GitHub">std/sys/telemetry.blood ↗</a></div>

```blood sig
pub fn std.sys.parse_psi_some_avg10_bp(s: str) -> u32
```

PSI `some avg10=<pct>` (`cpu.pressure`, `memory.pressure`, `/proc/pressure/*`) in basis
points, clamped to `10000`. Reads the integer part and up to two decimals; an absent `some`
line, a malformed value or an overflowing one reads as `0`.

<div class="ref-item" id="std-sys-peek_child_exit"><a class="ref-name" href="#std-sys-peek_child_exit">std.sys.peek_child_exit</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/process.blood#L413" target="_blank" rel="noopener" title="std.sys.peek_child_exit on GitHub">std/sys/process.blood ↗</a></div>

```blood sig
pub fn std.sys.peek_child_exit(pid: i32) -> Option<std.sys.Exit> needs { std.sys.ProcSys } fails { std.sys.IoError }
```

Non-blocking `waitid(P_PID, pid, ..., WEXITED | WNOHANG | WNOWAIT)` probe: returns `None`
while `pid` is still running, or `Some(exit)` once `pid` has terminated, keeping the zombie
unreaped so its PID and PGID cannot be recycled while the caller kills its process group or
drains pipes before reaping it. Rejects `pid <= 0` with `IoKind.Invalid` (`EINVAL`); fails
with `ENOSYS` on Windows and WASM.

<div class="ref-item" id="std-sys-pids_carrier_bound"><a class="ref-name" href="#std-sys-pids_carrier_bound">std.sys.pids_carrier_bound</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/telemetry.blood#L378" target="_blank" rel="noopener" title="std.sys.pids_carrier_bound on GitHub">std/sys/telemetry.blood ↗</a></div>

```blood sig
pub fn std.sys.pids_carrier_bound(pids_max: u64, pids_current: u64) -> u64
```

The carriers a cgroup PID budget leaves: `min((pids_max - pids_current) / 2, pids_max / 4)`,
at least `1` when `pids_max` is small or the budget is spent, and `u64::MAX` when `pids_max`
is `0` (unlimited).

<div class="ref-item" id="std-sys-poll_timeout_ms"><a class="ref-name" href="#std-sys-poll_timeout_ms">std.sys.poll_timeout_ms</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/poll/backend.blood#L313" target="_blank" rel="noopener" title="std.sys.poll_timeout_ms on GitHub">std/sys/poll/backend.blood ↗</a></div>

```blood sig
pub fn std.sys.poll_timeout_ms(timeout_ns: std.Option<u64>) -> i32
```

The 32-bit words a timeout of `timeout_ns` is worth to `epoll_wait`, which counts whole
milliseconds: `-1` waits for ever, and a non-zero ask rounds up so a sub-millisecond timeout
never spin-loops at `0` ms when `epoll_pwait2` is unavailable.

<div class="ref-item" id="std-sys-poll_timespec"><a class="ref-name" href="#std-sys-poll_timespec">std.sys.poll_timespec</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/poll/backend.blood#L327" target="_blank" rel="noopener" title="std.sys.poll_timespec on GitHub">std/sys/poll/backend.blood ↗</a></div>

```blood sig
pub fn std.sys.poll_timespec(timeout_ns: std.Option<u64>) -> std.Option<std.os.Timespec>
```

`timeout_ns` as the `timespec` `kevent64` and `epoll_pwait2` count: whole seconds and the
nanoseconds after, capped at `2^31 - 1` seconds (about 68 years) because Darwin's `kevent64`
fails `EINVAL` on a longer one, as `poll_timeout_ms` caps its milliseconds.

<div class="ref-item" id="std-sys-pool_carrier_limit"><a class="ref-name" href="#std-sys-pool_carrier_limit">std.sys.pool_carrier_limit</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/telemetry.blood#L402" target="_blank" rel="noopener" title="std.sys.pool_carrier_limit on GitHub">std/sys/telemetry.blood ↗</a></div>

```blood sig
pub fn std.sys.pool_carrier_limit() -> u64 needs { std.os.Libc }
```

Actual live carrier-slot ceiling (including slot 0) of the initialized `std.tasks.PoolTasks`
root pool, starting it on first use. Returns `1` when pool initialization failed or no detached
carrier can run, and never recomputes an independent host probe that could exceed a frozen cap.

<div class="ref-item" id="std-sys-put_stat"><a class="ref-name" href="#std-sys-put_stat">std.sys.put_stat</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/stat.blood#L186" target="_blank" rel="noopener" title="std.sys.put_stat on GitHub">std/sys/fs/stat.blood ↗</a></div>

```blood sig
pub fn std.sys.put_stat(mut words: [i64; 18], mode: i64, size: i64)
```

Writes `mode` and `size` into `words` at the build target's `struct stat` offsets.

<div class="ref-item" id="std-sys-raw_shell_command_for"><a class="ref-name" href="#std-sys-raw_shell_command_for">std.sys.raw_shell_command_for</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/process.blood#L1414" target="_blank" rel="noopener" title="std.sys.raw_shell_command_for on GitHub">std/sys/process.blood ↗</a></div>

```blood sig
pub fn std.sys.raw_shell_command_for(flavor: std.path.PathFlavor, script: [u8]) -> std.sys.RawCommand needs { std.sys.Env } fails { std.sys.IoError }
```

Builds a raw-byte shell command for `script` under `flavor`, rejecting embedded NUL bytes with
`IoKind.Invalid`:
- POSIX: `["/bin/sh", "-c", "--", script]`, preserving non-UTF-8 bytes verbatim.
- Windows: decodes `script` as UTF-8 (failing `IoKind.Invalid` on ill-formed UTF-8) and mirrors
  [`std.sys.shell_command_for`](std-sys.html#std-sys-shell_command_for), carrying the verbatim `/d /s /c "<script>"` tail in
  `raw_win_args`.

<div class="ref-item" id="std-sys-read_fd_within"><a class="ref-name" href="#std-sys-read_fd_within">std.sys.read_fd_within</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/read_pipe.blood#L84" target="_blank" rel="noopener" title="std.sys.read_fd_within on GitHub">std/sys/read_pipe.blood ↗</a></div>

```blood sig
pub fn std.sys.read_fd_within(fd: i32, program: str, mut into: std.bytes.Bytes, timeout_ns: u64, eio_is_eof: bool) -> u64 needs { std.os.Libc } fails { std.sys.IoError }
```

Waits up to `timeout_ns` for POSIX descriptor `fd` to become readable and reads up to
`std.sys.READ_SPARE` bytes into `into` inside a single `std.rt` blocking bracket, using the
runtime monotonic clock and slicing waits by `pool_host_wait_slice_ns`. Zero polls once.
When `eio_is_eof` is true (such as a Linux PTY master whose slave closed), `EIO` yields `0`.

<div class="ref-item" id="std-sys-read_raw"><a class="ref-name" href="#std-sys-read_raw">std.sys.read_raw</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/process/capture/drain.blood#L198" target="_blank" rel="noopener" title="std.sys.read_raw on GitHub">std/sys/process/capture/drain.blood ↗</a></div>

```blood sig
pub fn std.sys.read_raw(raw: i32, mut buf: [u8]) -> u64 needs { std.os.Libc } fails { std.os.Errno }
```

Reads once from `raw` into `buf`, retrying `EINTR` on POSIX and dispatching to `win_read`
on Windows (so pipe and stdin reads work over `win_fd_table` slots); `0` is end of file.

<div class="ref-item" id="std-sys-resolve_needs_cwd_in"><a class="ref-name" href="#std-sys-resolve_needs_cwd_in">std.sys.resolve_needs_cwd_in</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs.blood#L1869" target="_blank" rel="noopener" title="std.sys.resolve_needs_cwd_in on GitHub">std/sys/fs.blood ↗</a></div>

```blood sig
pub fn std.sys.resolve_needs_cwd_in(flavor: std.path.PathFlavor, path: str) -> bool
```

Whether resolving `path` under `flavor` requires the current working directory as `base`.
On POSIX, only relative paths need `cwd`; on Windows, bare rooted paths (`\foo`, `/foo`) also
need `cwd` to supply their drive/volume prefix, so only paths carrying a Windows prefix skip it.

<div class="ref-item" id="std-sys-run_argvs"><a class="ref-name" href="#std-sys-run_argvs">std.sys.run_argvs</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/process.blood#L1210" target="_blank" rel="noopener" title="std.sys.run_argvs on GitHub">std/sys/process.blood ↗</a></div>

```blood sig
pub fn std.sys.run_argvs(argvs: Vec<Vec<str>>, width: u64) -> Vec<std.sys.Output> needs { std.sys.Process } fails { std.sys.IoError }
```

Runs each of `argvs` like `run_batch` runs a `Command`, with one difference that is the
point of it: stdout is dropped and stderr captured, so a compiler or linker batch reads each
child's complaint and exit code and nothing else, and pays for no stdout pipe. `argv[0]` is
the program, the rest its args; an empty `argv` names no program and fails to start.

<div class="ref-item" id="std-sys-run_batch"><a class="ref-name" href="#std-sys-run_batch">std.sys.run_batch</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/process.blood#L951" target="_blank" rel="noopener" title="std.sys.run_batch on GitHub">std/sys/process.blood ↗</a></div>

```blood sig
pub fn std.sys.run_batch(cmds: Vec<std.sys.Command>, width: u64) -> Vec<std.sys.Output> needs { std.sys.Process } fails { std.sys.IoError }
```

Runs `cmds` on this machine with at most `width` children alive at once (at least one), and
answers each `Output` in input order. A status is data, as in `Process.run_status`: a child a
signal killed is `Exit.Signal`, never a clean exit, and a child that outlives its budget is
killed and reads `Exit.Signal` too. A grandchild that outlives its child cannot hold the batch
open: the pipes it still holds are read out and closed as soon as the child itself is gone. A
command that fails to start causes `run_batch` to fail with the first spawn error once the
batch finishes, discarding all outputs; use `run_bytes_batch` or `run_batch_each` to inspect
per-slot `spawn` errors alongside sibling results.
Kept as a free function so custom `std.sys.Process` layers do not have to implement a `run_batch` op.

<div class="ref-item" id="std-sys-run_batch_each"><a class="ref-name" href="#std-sys-run_batch_each">std.sys.run_batch_each</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/process.blood#L1170" target="_blank" rel="noopener" title="std.sys.run_batch_each on GitHub">std/sys/process.blood ↗</a></div>

```blood sig
pub fn std.sys.run_batch_each(cmds: Vec<std.sys.Command>, width: u64, mut out: Vec<std.sys.Output>, mut progress: std.sys.BatchProgress, on_done: |std.sys.BatchProgress, std.sys.Output| -> bool) -> Option<std.sys.IoError> needs { std.sys.Process }
```

Runs `cmds` on this machine with at most `width` children alive at once (at least one),
updates `progress` and invokes `on_done(progress, output)` as each child finishes in
completion order, writing every `Output` into `out` in input order — the slot that could not
start included, as an `Exit.Unknown` the callback saw like any other. On POSIX that slot's
`on_done` runs before the next queued command launches, so a fail-fast callback never pays for
a command it asked not to start. (Windows' `win_batch_run` records such a slot only in `out`
and never through `progress`; matching this ordering there is deferred while
`std/sys/win_process.blood` is fenced.) Returning `false` from `on_done` stops launching
remaining queued commands while draining and reaping all in-flight children (unlaunched entries
keep `Exit.Unknown`). Returns `None` on success or `Some(err)` when a command could not start,
answered after the rest of the batch has run and after `out` holds every slot, so the error
never takes its neighbours' output with it. The batch's one
[`std.sys.Poll`](std-sys.html#std-sys-Poll) queue is opened before the first child and closed after the last, so no step
builds a queue of its own. Each child leads a process group of its own, so a kill takes what it
started too, and `SIGHUP`, `SIGINT` and `SIGTERM` are held back while the batch runs: one that
arrives kills and reaps every child's group, then lands, so a stopped caller leaves no orphans.
An error that stops the whole batch, such as a denied spawn, leaves `out` as it was.

<div class="ref-item" id="std-sys-run_bytes"><a class="ref-name" href="#std-sys-run_bytes">std.sys.run_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/process/spawn.blood#L70" target="_blank" rel="noopener" title="std.sys.run_bytes on GitHub">std/sys/process/spawn.blood ↗</a></div>

```blood sig
pub fn std.sys.run_bytes(cmd: std.sys.Command, limit: u64) -> std.sys.BytesOutput needs { std.sys.Process } fails { std.sys.IoError }
```

Runs `cmd` and captures its stdout as raw bytes, keeping at most `limit` bytes (`0` means
`std.sys.MAX_CAPTURE_BYTES`). A program that writes past the limit is killed and answered with
`truncated = true` instead of buffering the rest. `stderr` is captured the same way and
returned in `BytesOutput.stderr` on POSIX and Windows.

<div class="ref-item" id="std-sys-run_bytes_batch"><a class="ref-name" href="#std-sys-run_bytes_batch">std.sys.run_bytes_batch</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/process.blood#L973" target="_blank" rel="noopener" title="std.sys.run_bytes_batch on GitHub">std/sys/process.blood ↗</a></div>

```blood sig
pub fn std.sys.run_bytes_batch(cmds: Vec<std.sys.RawCommand>, width: u64) -> Vec<std.sys.BytesOutput> needs { std.sys.Process } fails { std.sys.IoError }
```

Runs `cmds` on this machine with at most `width` children alive at once (at least one) and
answers each child's own stdout and stderr bytes in input order: `run_batch`'s window over
commands whose words are OS bytes, without the UTF-8 decode its `Output` applies, for a caller
that hands a child a name the OS stores as bytes and forwards the bytes it writes back. A
command that cannot start is that slot's own answer (`std.sys.BytesOutput.spawn`) while its
wave's other children finish; a window fault still fails the batch. On Windows, an empty
program fails its own slot with `IoKind.NotFound`, and a nonempty program with ill-formed
UTF-8 in `argv` fails its own slot with `IoKind.Invalid` and a lossy UTF-8 `path` before
lowering through `command_of_raw`, matching the sibling raw runners.

<div class="ref-item" id="std-sys-run_capture_batch"><a class="ref-name" href="#std-sys-run_capture_batch">std.sys.run_capture_batch</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/process.blood#L1046" target="_blank" rel="noopener" title="std.sys.run_capture_batch on GitHub">std/sys/process.blood ↗</a></div>

```blood sig
pub fn std.sys.run_capture_batch(window: Vec<std.sys.Command>, width: u64) -> Vec<std.sys.BytesOutput> needs { std.sys.Process } fails { std.sys.IoError }
```

Like [`std.sys.run_bytes_batch`](std-sys.html#std-sys-run_bytes_batch), preserving `Command` environments and deadlines.

<div class="ref-item" id="std-sys-run_prepared_batch"><a class="ref-name" href="#std-sys-run_prepared_batch">std.sys.run_prepared_batch</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/process.blood#L808" target="_blank" rel="noopener" title="std.sys.run_prepared_batch on GitHub">std/sys/process.blood ↗</a></div>

```blood sig
pub fn std.sys.run_prepared_batch(cmds: Vec<std.sys.Command>, width: u64, launch: |std.sys.Command, std.sys.SigSet| -> Result<std.sys.Child, std.sys.IoError>) -> Vec<std.sys.BytesOutput> needs { std.sys.Process } fails { std.sys.IoError }
```

POSIX capture for a process supervisor which already knows how to launch each child.
A successful launch transfers its two read ends and process group to this window. The
launcher must restore `mask` in the child; the supervisor keeps its signal guard.

<div class="ref-item" id="std-sys-run_raw_inherit"><a class="ref-name" href="#std-sys-run_raw_inherit">std.sys.run_raw_inherit</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/process/capture/read_pipe.blood#L177" target="_blank" rel="noopener" title="std.sys.run_raw_inherit on GitHub">std/sys/process/capture/read_pipe.blood ↗</a></div>

```blood sig
pub fn std.sys.run_raw_inherit(cmd: std.sys.RawCommand, opts: std.sys.SpawnOptions) -> std.sys.Exit needs { std.sys.Process } fails { std.sys.IoError }
```

Runs raw-byte command `cmd` synchronously with no captured pipes and returns its [`std.sys.Exit`](std-sys.html#std-sys-Exit).
Forbids `opts.stdin is StdinMode.Pipe`, `Stream.Capture` on `stdout`/`stderr`, and
`opts.detached` (failing `IoKind.Invalid`). Fails `IoKind.Denied` when the active `Process` layer disallows native
spawning.

<div class="ref-item" id="std-sys-set_file_mode"><a class="ref-name" href="#std-sys-set_file_mode">std.sys.set_file_mode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs.blood#L1900" target="_blank" rel="noopener" title="std.sys.set_file_mode on GitHub">std/sys/fs.blood ↗</a></div>

```blood sig
pub fn std.sys.set_file_mode(fd: std.os.Fd, mode: u32) needs { std.sys.Fs } fails { std.sys.IoError }
```

Sets the permission bits of the open file `fd` to `mode & 0o7777` without applying the
process `umask`, gated on the active [`std.sys.Fs`](std-sys.html#std-sys-Fs) layer.

Only a descriptor the active layer vouches for with [`std.sys.Fs.native_fd`](std-sys.html#std-sys-Fs-native_fd) reaches the OS
(`fchmod(2)` on POSIX with `EINTR` retry; `FILE_ATTRIBUTE_READONLY` from the `0o222` write
bits on Windows regular files, no-op on Windows directories). Bits above `0o7777` (such as
`S_IFMT` file-type bits) are masked off portably. Virtual descriptors (`MemFs`, `SimFs`, and
other non-native layers) never touch a host descriptor and fail with the `ENOTSUP` kind; a
negative host descriptor fails with the `EBADF` kind.

<div class="ref-item" id="std-sys-set_file_nocache"><a class="ref-name" href="#std-sys-set_file_nocache">std.sys.set_file_nocache</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/advise.blood#L113" target="_blank" rel="noopener" title="std.sys.set_file_nocache on GitHub">std/sys/advise.blood ↗</a></div>

```blood sig
pub fn std.sys.set_file_nocache(fd: std.os.BorrowedFd, enabled: bool) needs { std.sys.Fs } fails { std.sys.IoError }
```

Enables or disables page-cache bypass for borrowed descriptor `fd` (`fcntl(F_NOCACHE)`) on
macOS. Accepts a non-owning [`std.os.BorrowedFd`](std-os.html#std-os-BorrowedFd) so callers holding `Option<std.os.Fd>` can
configure caching in place via [`std.os.borrow_fd_opt`](std-os.html#std-os-borrow_fd_opt). Linux has no per-descriptor equivalent
without reopening with `O_DIRECT`, so non-macOS hosts and virtual descriptors (no
`Fs.native_fd`) fail with the `ENOTSUP` kind. A negative host descriptor fails `EBADF`.

<div class="ref-item" id="std-sys-shell_command"><a class="ref-name" href="#std-sys-shell_command">std.sys.shell_command</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/process.blood#L1404" target="_blank" rel="noopener" title="std.sys.shell_command on GitHub">std/sys/process.blood ↗</a></div>

```blood sig
pub fn std.sys.shell_command(script: str) -> std.sys.Command needs { std.sys.Env }
```

Builds a host shell command for `script` using [`std.path.host_flavor`](std-path.html#std-path-host_flavor).

<div class="ref-item" id="std-sys-shell_command_for"><a class="ref-name" href="#std-sys-shell_command_for">std.sys.shell_command_for</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/process.blood#L1371" target="_blank" rel="noopener" title="std.sys.shell_command_for on GitHub">std/sys/process.blood ↗</a></div>

```blood sig
pub fn std.sys.shell_command_for(flavor: std.path.PathFlavor, script: str) -> std.sys.Command needs { std.sys.Env }
```

Builds a shell command for `script` under `flavor`:
- POSIX: `/bin/sh -c -- <script>`.
- Windows: fully-qualified `%ComSpec%` (falling back to fully-qualified
  `%SystemRoot%\System32\cmd.exe`, else `C:\Windows\System32\cmd.exe`) invoked via
  [`std.sys.Command.win_shell`](std-sys.html#std-sys-Command-win_shell) (`/d /s /c "<script>"`). Relative `ComSpec`/`SystemRoot`
  values are ignored so shell dispatch never resolves from CWD.

<div class="ref-item" id="std-sys-sleep_step_us"><a class="ref-name" href="#std-sys-sleep_step_us">std.sys.sleep_step_us</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys.blood#L69" target="_blank" rel="noopener" title="std.sys.sleep_step_us on GitHub">std/sys.blood ↗</a></div>

```blood sig
pub fn std.sys.sleep_step_us(ns: u64, elapsed: u64) -> i32
```

Next bounded usleep request after a wake, using elapsed time rather than assuming the
previous request completed. Cap before rounding so even a u64.MAX budget fits.

<div class="ref-item" id="std-sys-slot_spawn_error"><a class="ref-name" href="#std-sys-slot_spawn_error">std.sys.slot_spawn_error</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/process.blood#L1137" target="_blank" rel="noopener" title="std.sys.slot_spawn_error on GitHub">std/sys/process.blood ↗</a></div>

```blood sig
pub fn std.sys.slot_spawn_error(err: std.sys.IoError) -> std.sys.IoError
```

The `IoError` a window records for a command that could not start, with `path` decoded
lossily. A [`std.sys.RawCommand`](std-sys.html#std-sys-RawCommand)'s program word is OS bytes carried by an unchecked `str`
(`os_word`), so the error's path — public, printed, and handed to every caller — is always
valid UTF-8: a name that is not UTF-8 reaches a child, never a `str` the error exposes.

<div class="ref-item" id="std-sys-sock_type"><a class="ref-name" href="#std-sys-sock_type">std.sys.sock_type</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/net.blood#L14" target="_blank" rel="noopener" title="std.sys.sock_type on GitHub">std/sys/net.blood ↗</a></div>

```blood sig
pub fn std.sys.sock_type(kind: std.sys.SockKind) -> i32
```

The `SOCK_*` type `kind` names.

<div class="ref-item" id="std-sys-spawn_io"><a class="ref-name" href="#std-sys-spawn_io">std.sys.spawn_io</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/process/capture.blood#L412" target="_blank" rel="noopener" title="std.sys.spawn_io on GitHub">std/sys/process/capture.blood ↗</a></div>

```blood sig
pub fn std.sys.spawn_io(cmd: std.sys.Command, options: std.sys.SpawnOptions) -> std.sys.IoChild needs { std.sys.Process } fails { std.sys.IoError }
```

Spawns `cmd` for full-duplex streaming I/O according to `options` (honoring `cmd.cwd`,
`cmd.env`, `cmd.timeout_ns`, and `cmd.raw_win_args`; `options.stdout` and `options.stderr`
override `cmd`'s streams, supporting separate `Stream.Capture` pipes or `Stream.MergeStdout`).
Set `options.detached = true` and consume the handle with [`std.sys.IoChild.detach`](std-sys.html#std-sys-IoChild-detach) to start a
child in its own session/process group that can outlive the launcher.

Every parent pipe end is created close-on-exec (`FD_CLOEXEC`) and non-blocking on POSIX, and
child pipe ends are closed in the parent immediately after spawn. If any pipe creation, setup,
or spawn step fails, all already-opened descriptors are closed (and a started child is killed
and reaped) before failing. When `options.stdin` is `StdinMode.Pipe` on POSIX, `IoChild` holds
a scoped [`std.sys.SigpipeGuard`](std-sys.html#std-sys-SigpipeGuard) acquired after spawn so broken writes fail with
`IoKind.BrokenPipe` instead of killing the caller with `SIGPIPE`; [`std.sys.WatchedSpawn`](std-sys.html#std-sys-WatchedSpawn)
resets `SIGPIPE` to `SIG_DFL` in children while an owning guard is live so unrelated spawns
never inherit the temporary `SIG_IGN` (preserving an already-ignored parent `SIGPIPE` unless
`options.reset_sigpipe` is `true`). Fails `IoKind.Denied` when the active
[`std.sys.Process`](std-sys.html#std-sys-Process) layer does not authorize native spawning.

<div class="ref-item" id="std-sys-spawn_stdin"><a class="ref-name" href="#std-sys-spawn_stdin">std.sys.spawn_stdin</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/process/capture.blood#L35" target="_blank" rel="noopener" title="std.sys.spawn_stdin on GitHub">std/sys/process/capture.blood ↗</a></div>

```blood sig
pub fn std.sys.spawn_stdin(cmd: std.sys.Command) -> std.sys.PipeChild needs { std.sys.Process } fails { std.sys.IoError }
```

Spawns `cmd` in its own process group with a writable `stdin` pipe (`fd 0`) and returns a
structurally linear `PipeChild`. Callers stream input via `PipeChild.write_all` and consume
the handle via `PipeChild.close(move c)` or `PipeChild.abort(move c)`. On POSIX, the handle
holds a scoped [`std.sys.SigpipeGuard`](std-sys.html#std-sys-SigpipeGuard) acquired after spawn so broken writes fail with
`IoKind.BrokenPipe` instead of ending the caller with `SIGPIPE`, without leaking `SIG_IGN`
into the spawned child.

<div class="ref-item" id="std-sys-spawn_stdin_raw"><a class="ref-name" href="#std-sys-spawn_stdin_raw">std.sys.spawn_stdin_raw</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/process/capture.blood#L271" target="_blank" rel="noopener" title="std.sys.spawn_stdin_raw on GitHub">std/sys/process/capture.blood ↗</a></div>

```blood sig
pub fn std.sys.spawn_stdin_raw(cmd: std.sys.RawCommand, opts: std.sys.SpawnOptions) -> std.sys.PipeChild needs { std.sys.Process } fails { std.sys.IoError }
```

Spawns raw-byte command `cmd` with a writable `stdin` pipe according to `opts`.
Requires `opts.stdin is StdinMode.Pipe` and forbids `Stream.Capture` on `stdout` and `stderr`
as well as `opts.detached` (failing `IoKind.Invalid`). On POSIX, holds a scoped
[`std.sys.SigpipeGuard`](std-sys.html#std-sys-SigpipeGuard) acquired after spawn so broken writes fail with `IoKind.BrokenPipe`
instead of ending the caller with `SIGPIPE`. Fails `IoKind.Denied` when the active `Process`
layer disallows native spawning.

<div class="ref-item" id="std-sys-spawn_stdout_raw"><a class="ref-name" href="#std-sys-spawn_stdout_raw">std.sys.spawn_stdout_raw</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/process/capture/read_pipe.blood#L20" target="_blank" rel="noopener" title="std.sys.spawn_stdout_raw on GitHub">std/sys/process/capture/read_pipe.blood ↗</a></div>

```blood sig
pub fn std.sys.spawn_stdout_raw(cmd: std.sys.RawCommand, opts: std.sys.SpawnOptions) -> std.sys.ReadPipeChild needs { std.sys.Process } fails { std.sys.IoError }
```

Spawns raw-byte command `cmd` owning the child's `stdout` pipe.
Requires `opts.stdout is Stream.Inherit` (the placeholder for the owned pipe), forbids
`opts.stdin is StdinMode.Pipe`, and forbids `opts.stderr is Stream.Capture` and
`opts.detached` (failing `IoKind.Invalid`). Fails `IoKind.Denied` when the active `Process` layer disallows native
spawning.

<div class="ref-item" id="std-sys-stat_atime"><a class="ref-name" href="#std-sys-stat_atime">std.sys.stat_atime</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/stat.blood#L209" target="_blank" rel="noopener" title="std.sys.stat_atime on GitHub">std/sys/fs/stat.blood ↗</a></div>

```blood sig
pub fn std.sys.stat_atime(st: std.sys.CStat) -> std.os.Timespec
```

The `st_atim` of `st`: byte 32 on Darwin/Windows, byte 72 on Linux and WASM.

<div class="ref-item" id="std-sys-stat_birth"><a class="ref-name" href="#std-sys-stat_birth">std.sys.stat_birth</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/stat.blood#L266" target="_blank" rel="noopener" title="std.sys.stat_birth on GitHub">std/sys/fs/stat.blood ↗</a></div>

```blood sig
pub fn std.sys.stat_birth(st: std.sys.CStat) -> Option<std.os.Timespec>
```

The `st_birthtim` of `st` (Darwin's `st_birthtimespec`, byte 80): when the entry itself was
created, which a later write or a rename leaves alone. `None` where the kernel states no birth
time (Linux, Windows, WASM).

<div class="ref-item" id="std-sys-stat_birth_of"><a class="ref-name" href="#std-sys-stat_birth_of">std.sys.stat_birth_of</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/stat.blood#L254" target="_blank" rel="noopener" title="std.sys.stat_birth_of on GitHub">std/sys/fs/stat.blood ↗</a></div>

```blood sig
pub fn std.sys.stat_birth_of(st: std.sys.CStat, n: std.sys.StatLayout) -> Option<std.os.Timespec>
```

The `st_birthtim` of `st` at `n`'s offsets: the one decode of the birth word, for a caller that
already holds the layout. A layout whose `birth_at` is `.None` answers `.None` without touching
`st` at all.

<div class="ref-item" id="std-sys-stat_blocks"><a class="ref-name" href="#std-sys-stat_blocks">std.sys.stat_blocks</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/stat.blood#L297" target="_blank" rel="noopener" title="std.sys.stat_blocks on GitHub">std/sys/fs/stat.blood ↗</a></div>

```blood sig
pub fn std.sys.stat_blocks(st: std.sys.CStat) -> i64
```

The `st_blocks` (512-byte blocks) of `st`: byte 104 on Darwin/Windows, byte 64 on Linux and WASM.

<div class="ref-item" id="std-sys-stat_ctime"><a class="ref-name" href="#std-sys-stat_ctime">std.sys.stat_ctime</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/stat.blood#L247" target="_blank" rel="noopener" title="std.sys.stat_ctime on GitHub">std/sys/fs/stat.blood ↗</a></div>

```blood sig
pub fn std.sys.stat_ctime(st: std.sys.CStat) -> std.os.Timespec
```

The `st_ctim` of `st`: byte 64 on Darwin/Windows, byte 104 on both Linux CPUs, and
`wasi-libc`'s bytes 104/112 (`i64` sec, low `i32` nsec) on WASM.

<div class="ref-item" id="std-sys-stat_ctime_wasi"><a class="ref-name" href="#std-sys-stat_ctime_wasi">std.sys.stat_ctime_wasi</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/stat.blood#L241" target="_blank" rel="noopener" title="std.sys.stat_ctime_wasi on GitHub">std/sys/fs/stat.blood ↗</a></div>

```blood sig
pub fn std.sys.stat_ctime_wasi(st: std.sys.CStat) -> std.os.Timespec
```

Decodes `wasi-libc`'s `struct stat.st_ctim`: `tv_sec` (`i64`) at byte 104 (word 13) and
`tv_nsec` (`long`, signed 32-bit) at byte 112 (low 32 bits of word 14, ignoring the 4-byte
tail padding in the high half on little-endian `wasm32`).

<div class="ref-item" id="std-sys-stat_dev"><a class="ref-name" href="#std-sys-stat_dev">std.sys.stat_dev</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/stat.blood#L277" target="_blank" rel="noopener" title="std.sys.stat_dev on GitHub">std/sys/fs/stat.blood ↗</a></div>

```blood sig
pub fn std.sys.stat_dev(st: std.sys.CStat) -> u64
```

POSIX st_dev or the full 64-bit Windows volume serial.

<div class="ref-item" id="std-sys-stat_flags"><a class="ref-name" href="#std-sys-stat_flags">std.sys.stat_flags</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/stat.blood#L302" target="_blank" rel="noopener" title="std.sys.stat_flags on GitHub">std/sys/fs/stat.blood ↗</a></div>

```blood sig
pub fn std.sys.stat_flags(st: std.sys.CStat) -> u32
```

The `st_flags` of `st`: `u32` at byte 116 on Darwin, `0` on Linux and WASM.

<div class="ref-item" id="std-sys-stat_gid"><a class="ref-name" href="#std-sys-stat_gid">std.sys.stat_gid</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/stat.blood#L233" target="_blank" rel="noopener" title="std.sys.stat_gid on GitHub">std/sys/fs/stat.blood ↗</a></div>

```blood sig
pub fn std.sys.stat_gid(st: std.sys.CStat) -> u32
```

The `st_gid` of `st`: byte 20 on Darwin/Windows (the high word beside `st_uid`), byte 32
(x86_64, WASM) or 28 (aarch64).

<div class="ref-item" id="std-sys-stat_ino"><a class="ref-name" href="#std-sys-stat_ino">std.sys.stat_ino</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/stat.blood#L220" target="_blank" rel="noopener" title="std.sys.stat_ino on GitHub">std/sys/fs/stat.blood ↗</a></div>

```blood sig
pub fn std.sys.stat_ino(st: std.sys.CStat) -> u64
```

POSIX st_ino, or zero if a Windows file number cannot fit. For comparisons use
[`std.sys.Stat.file_id`](std-sys.html#std-sys-Stat-file_id) on [`std.sys.stat_meta`](std-sys.html#std-sys-stat_meta).

<div class="ref-item" id="std-sys-stat_layout"><a class="ref-name" href="#std-sys-stat_layout">std.sys.stat_layout</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/stat.blood#L52" target="_blank" rel="noopener" title="std.sys.stat_layout on GitHub">std/sys/fs/stat.blood ↗</a></div>

```blood sig
pub fn std.sys.stat_layout() -> std.sys.StatLayout
```

Chosen per target, in the shape of std.os's per-target rules (the `O_*` flags, errno): a
function, because the checker admits a call in a body where a const's initializer takes
literals only. The target test folds, so this is the same one layout every call reads.

<div class="ref-item" id="std-sys-stat_meta"><a class="ref-name" href="#std-sys-stat_meta">std.sys.stat_meta</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/stat.blood#L330" target="_blank" rel="noopener" title="std.sys.stat_meta on GitHub">std/sys/fs/stat.blood ↗</a></div>

```blood sig
pub fn std.sys.stat_meta(st: std.sys.CStat) -> std.sys.Stat
```

The metadata `st` states, as `stat` and `stat_fd` answer it: one mapping of a `struct stat`
onto `std.sys.Stat`, so a path and the descriptor open on it say the same thing.

<div class="ref-item" id="std-sys-stat_mode"><a class="ref-name" href="#std-sys-stat_mode">std.sys.stat_mode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/stat.blood#L161" target="_blank" rel="noopener" title="std.sys.stat_mode on GitHub">std/sys/fs/stat.blood ↗</a></div>

```blood sig
pub fn std.sys.stat_mode(st: std.sys.CStat) -> u16
```

The `st_mode` of `st`: a `u16` at byte 4 on Darwin/Windows, a `u32` at byte 24 on x86_64 Linux
and WASM, and byte 16 on aarch64 Linux.

<div class="ref-item" id="std-sys-stat_mtime"><a class="ref-name" href="#std-sys-stat_mtime">std.sys.stat_mtime</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/stat.blood#L214" target="_blank" rel="noopener" title="std.sys.stat_mtime on GitHub">std/sys/fs/stat.blood ↗</a></div>

```blood sig
pub fn std.sys.stat_mtime(st: std.sys.CStat) -> std.os.Timespec
```

The `st_mtim` of `st`: byte 48 on Darwin/Windows, byte 88 on Linux and WASM.

<div class="ref-item" id="std-sys-stat_nlink"><a class="ref-name" href="#std-sys-stat_nlink">std.sys.stat_nlink</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/stat.blood#L291" target="_blank" rel="noopener" title="std.sys.stat_nlink on GitHub">std/sys/fs/stat.blood ↗</a></div>

```blood sig
pub fn std.sys.stat_nlink(st: std.sys.CStat) -> u64
```

The `st_nlink` of `st`: `u16` at byte 6 on Darwin, `u64` at 16 (x86_64 Linux, WASM),
`u32` at 20 (aarch64 Linux), or `u32` at 120 in the packed Windows record.

<div class="ref-item" id="std-sys-stat_of"><a class="ref-name" href="#std-sys-stat_of">std.sys.stat_of</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/stat.blood#L179" target="_blank" rel="noopener" title="std.sys.stat_of on GitHub">std/sys/fs/stat.blood ↗</a></div>

```blood sig
pub fn std.sys.stat_of(mode: u16, size: i64) -> std.sys.CStat
```

A `CStat` with only `st_mode` and `st_size` set, at the build target's offsets: what a fake
`fstat` reports.

<div class="ref-item" id="std-sys-stat_rdev"><a class="ref-name" href="#std-sys-stat_rdev">std.sys.stat_rdev</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/stat.blood#L283" target="_blank" rel="noopener" title="std.sys.stat_rdev on GitHub">std/sys/fs/stat.blood ↗</a></div>

```blood sig
pub fn std.sys.stat_rdev(st: std.sys.CStat) -> u64
```

POSIX `st_rdev`: `u32` at byte 24 on Darwin, `u64` at byte 40 (x86_64 Linux, WASM) or byte 32
(aarch64 Linux), and `0` on Windows.

<div class="ref-item" id="std-sys-stat_size"><a class="ref-name" href="#std-sys-stat_size">std.sys.stat_size</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/stat.blood#L173" target="_blank" rel="noopener" title="std.sys.stat_size on GitHub">std/sys/fs/stat.blood ↗</a></div>

```blood sig
pub fn std.sys.stat_size(st: std.sys.CStat) -> i64
```

The `st_size` of `st`: byte 96 on Darwin/Windows, byte 48 on Linux and WASM.

<div class="ref-item" id="std-sys-stat_timespec_wasi"><a class="ref-name" href="#std-sys-stat_timespec_wasi">std.sys.stat_timespec_wasi</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/stat.blood#L195" target="_blank" rel="noopener" title="std.sys.stat_timespec_wasi on GitHub">std/sys/fs/stat.blood ↗</a></div>

```blood sig
pub fn std.sys.stat_timespec_wasi(st: std.sys.CStat, at: u64) -> std.os.Timespec
```

Decodes a `wasi-libc` `struct timespec` starting at word `at`: `tv_sec` (`i64`) at `at` and
`tv_nsec` (`long`, signed 32-bit) in the low 32 bits of `at + 1`, ignoring the 4-byte tail
padding in the high half on little-endian `wasm32`.

<div class="ref-item" id="std-sys-stat_uid"><a class="ref-name" href="#std-sys-stat_uid">std.sys.stat_uid</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/stat.blood#L226" target="_blank" rel="noopener" title="std.sys.stat_uid on GitHub">std/sys/fs/stat.blood ↗</a></div>

```blood sig
pub fn std.sys.stat_uid(st: std.sys.CStat) -> u32
```

The `st_uid` of `st`: byte 16 on Darwin/Windows, byte 28 (x86_64, WASM) or 24 (aarch64).

<div class="ref-item" id="std-sys-state_dir"><a class="ref-name" href="#std-sys-state_dir">std.sys.state_dir</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/host/dirs.blood#L91" target="_blank" rel="noopener" title="std.sys.state_dir on GitHub">std/sys/host/dirs.blood ↗</a></div>

```blood sig
pub fn std.sys.state_dir() -> std.Option<str> needs { std.sys.Env }
```

Current user's state directory (`XDG_STATE_HOME` -> `$HOME/.local/state` on POSIX;
`LOCALAPPDATA` on Windows). Ignores `XDG_STATE_HOME` unless it's an absolute path.

<div class="ref-item" id="std-sys-state_dir_for"><a class="ref-name" href="#std-sys-state_dir_for">std.sys.state_dir_for</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/host/dirs.blood#L82" target="_blank" rel="noopener" title="std.sys.state_dir_for on GitHub">std/sys/host/dirs.blood ↗</a></div>

```blood sig
pub fn std.sys.state_dir_for(flavor: std.path.PathFlavor) -> std.Option<str> needs { std.sys.Env }
```

User state directory under `flavor`: `XDG_STATE_HOME` -> `$HOME/.local/state` on POSIX;
`LOCALAPPDATA` on Windows.

<div class="ref-item" id="std-sys-stdin_size"><a class="ref-name" href="#std-sys-stdin_size">std.sys.stdin_size</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/host.blood#L542" target="_blank" rel="noopener" title="std.sys.stdin_size on GitHub">std/sys/host.blood ↗</a></div>

```blood sig
pub fn std.sys.stdin_size() -> u64 needs { std.sys.Fs }
```

Byte length of standard input when descriptor `0` refers to a regular file, or `0` for pipes,
sockets, terminals, or when `std.sys.stdin_stat` returns `None`.

<div class="ref-item" id="std-sys-stdin_stat"><a class="ref-name" href="#std-sys-stdin_stat">std.sys.stdin_stat</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/host.blood#L528" target="_blank" rel="noopener" title="std.sys.stdin_stat on GitHub">std/sys/host.blood ↗</a></div>

```blood sig
pub fn std.sys.stdin_stat() -> std.Option<std.sys.Stat> needs { std.sys.Fs }
```

Metadata for standard input (descriptor `0`) via `std.sys.Fs.stat_fd`, without taking
ownership of or closing descriptor `0`. Returns `None` when `stat_fd` fails (for example on a
closed stdin or a fake `Fs` layer without descriptor `0`).

<div class="ref-item" id="std-sys-steal_permille"><a class="ref-name" href="#std-sys-steal_permille">std.sys.steal_permille</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/telemetry.blood#L337" target="_blank" rel="noopener" title="std.sys.steal_permille on GitHub">std/sys/telemetry.blood ↗</a></div>

```blood sig
pub fn std.sys.steal_permille(prev_total: u64, prev_steal: u64, total: u64, steal: u64) -> u32
```

Steal over the interval between two `/proc/stat` readings, per mille (`0..=1000`). A counter
that did not advance or went backwards reads as `0`.

<div class="ref-item" id="std-sys-telemetry_cgroup_dir"><a class="ref-name" href="#std-sys-telemetry_cgroup_dir">std.sys.telemetry_cgroup_dir</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/telemetry.blood#L436" target="_blank" rel="noopener" title="std.sys.telemetry_cgroup_dir on GitHub">std/sys/telemetry.blood ↗</a></div>

```blood sig
fn std.sys.telemetry_cgroup_dir() -> str needs { std.os.Libc }
```

This process's cgroup v2 directory under `/sys/fs/cgroup` (from `/proc/self/cgroup`'s `0::`
line), or the root when it is absent or names `..` or NUL.

<div class="ref-item" id="std-sys-telemetry_is_blank"><a class="ref-name" href="#std-sys-telemetry_is_blank">std.sys.telemetry_is_blank</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/telemetry.blood#L111" target="_blank" rel="noopener" title="std.sys.telemetry_is_blank on GitHub">std/sys/telemetry.blood ↗</a></div>

```blood sig
fn std.sys.telemetry_is_blank(b: u8) -> bool
```

<div class="ref-item" id="std-sys-telemetry_last_slash"><a class="ref-name" href="#std-sys-telemetry_last_slash">std.sys.telemetry_last_slash</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/telemetry.blood#L458" target="_blank" rel="noopener" title="std.sys.telemetry_last_slash on GitHub">std/sys/telemetry.blood ↗</a></div>

```blood sig
fn std.sys.telemetry_last_slash(s: str, end: u64) -> u64
```

The index of the last `/` in `s` before `end`, or `0`.

<div class="ref-item" id="std-sys-telemetry_line_end"><a class="ref-name" href="#std-sys-telemetry_line_end">std.sys.telemetry_line_end</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/telemetry.blood#L137" target="_blank" rel="noopener" title="std.sys.telemetry_line_end on GitHub">std/sys/telemetry.blood ↗</a></div>

```blood sig
fn std.sys.telemetry_line_end(s: str, at: u64) -> u64
```

The index of the `\n` ending the line holding `at`, or `s.len()`.

<div class="ref-item" id="std-sys-telemetry_mul_div"><a class="ref-name" href="#std-sys-telemetry_mul_div">std.sys.telemetry_mul_div</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/telemetry.blood#L97" target="_blank" rel="noopener" title="std.sys.telemetry_mul_div on GitHub">std/sys/telemetry.blood ↗</a></div>

```blood sig
pub fn std.sys.telemetry_mul_div(a: u64, b: u64, c: u64) -> u64
```

`floor(a * b / c)` exactly, through a 128-bit product: saturates at `std.u64.MAX` when the
quotient does not fit, and `c == 0` reads as `0`.

<div class="ref-item" id="std-sys-telemetry_next_line"><a class="ref-name" href="#std-sys-telemetry_next_line">std.sys.telemetry_next_line</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/telemetry.blood#L145" target="_blank" rel="noopener" title="std.sys.telemetry_next_line on GitHub">std/sys/telemetry.blood ↗</a></div>

```blood sig
fn std.sys.telemetry_next_line(s: str, at: u64) -> u64
```

The index just past the line holding `at` (past its `\n`, or `s.len()`).

<div class="ref-item" id="std-sys-telemetry_prefix_at"><a class="ref-name" href="#std-sys-telemetry_prefix_at">std.sys.telemetry_prefix_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/telemetry.blood#L162" target="_blank" rel="noopener" title="std.sys.telemetry_prefix_at on GitHub">std/sys/telemetry.blood ↗</a></div>

```blood sig
fn std.sys.telemetry_prefix_at(s: str, at: u64, key: str) -> bool
```

Whether `s` holds `key` at `at`, with anything after it.

<div class="ref-item" id="std-sys-telemetry_psi_value_bp"><a class="ref-name" href="#std-sys-telemetry_psi_value_bp">std.sys.telemetry_psi_value_bp</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/telemetry.blood#L261" target="_blank" rel="noopener" title="std.sys.telemetry_psi_value_bp on GitHub">std/sys/telemetry.blood ↗</a></div>

```blood sig
fn std.sys.telemetry_psi_value_bp(s: str, at: u64, end: u64) -> u32
```

PSI `avg10=<pct>` at `at` in basis points (clamped to `10000`), or `0` when malformed.

<div class="ref-item" id="std-sys-telemetry_ratio_lt"><a class="ref-name" href="#std-sys-telemetry_ratio_lt">std.sys.telemetry_ratio_lt</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/telemetry.blood#L89" target="_blank" rel="noopener" title="std.sys.telemetry_ratio_lt on GitHub">std/sys/telemetry.blood ↗</a></div>

```blood sig
pub fn std.sys.telemetry_ratio_lt(a: u64, b: u64, c: u64, d: u64) -> bool
```

Whether `a / b < c / d` exactly (by 128-bit cross products), for nonzero `b` and `d`.

<div class="ref-item" id="std-sys-telemetry_read_small"><a class="ref-name" href="#std-sys-telemetry_read_small">std.sys.telemetry_read_small</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/telemetry.blood#L408" target="_blank" rel="noopener" title="std.sys.telemetry_read_small on GitHub">std/sys/telemetry.blood ↗</a></div>

```blood sig
fn std.sys.telemetry_read_small(path: str) -> str needs { std.os.Libc }
```

A small procfs, cgroupfs or PSI file as text (at most `TELEMETRY_READ_MAX` bytes), or `""`
when it cannot be opened or any read fails (discarding partial bytes).

<div class="ref-item" id="std-sys-telemetry_rest_blank"><a class="ref-name" href="#std-sys-telemetry_rest_blank">std.sys.telemetry_rest_blank</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/telemetry.blood#L132" target="_blank" rel="noopener" title="std.sys.telemetry_rest_blank on GitHub">std/sys/telemetry.blood ↗</a></div>

```blood sig
fn std.sys.telemetry_rest_blank(s: str, at: u64) -> bool
```

Whether only ASCII whitespace follows `at`.

<div class="ref-item" id="std-sys-telemetry_sample_host"><a class="ref-name" href="#std-sys-telemetry_sample_host">std.sys.telemetry_sample_host</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/telemetry.blood#L533" target="_blank" rel="noopener" title="std.sys.telemetry_sample_host on GitHub">std/sys/telemetry.blood ↗</a></div>

```blood sig
fn std.sys.telemetry_sample_host() -> std.sys.TelemetrySnapshot needs { std.os.Libc }
```

One live reading of this host.

<div class="ref-item" id="std-sys-telemetry_sample_linux"><a class="ref-name" href="#std-sys-telemetry_sample_linux">std.sys.telemetry_sample_linux</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/telemetry.blood#L470" target="_blank" rel="noopener" title="std.sys.telemetry_sample_linux on GitHub">std/sys/telemetry.blood ↗</a></div>

```blood sig
fn std.sys.telemetry_sample_linux(mut snap: std.sys.TelemetrySnapshot) needs { std.os.Libc }
```

Linux: the tightest `cpu.max` along the cgroup ancestry (by quota / period) and that level's
`cpu.stat`, the tightest `pids.max` level with its own `pids.current`, the leaf's PSI, and
`/proc/stat` ticks.

<div class="ref-item" id="std-sys-telemetry_scan_u64"><a class="ref-name" href="#std-sys-telemetry_scan_u64">std.sys.telemetry_scan_u64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/telemetry.blood#L174" target="_blank" rel="noopener" title="std.sys.telemetry_scan_u64 on GitHub">std/sys/telemetry.blood ↗</a></div>

```blood sig
pub fn std.sys.telemetry_scan_u64(s: str, at: u64) -> (u64, u64, bool)
```

The decimal digits at `at`: `(value, end, ok)`. `ok` is false when no digit starts at `at` or
the value overflows `u64`; `end` is past every digit either way.

<div class="ref-item" id="std-sys-telemetry_skip_blank"><a class="ref-name" href="#std-sys-telemetry_skip_blank">std.sys.telemetry_skip_blank</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/telemetry.blood#L124" target="_blank" rel="noopener" title="std.sys.telemetry_skip_blank on GitHub">std/sys/telemetry.blood ↗</a></div>

```blood sig
fn std.sys.telemetry_skip_blank(s: str, at: u64) -> u64
```

The first index at or after `at` that is not ASCII whitespace.

<div class="ref-item" id="std-sys-telemetry_skip_spaces"><a class="ref-name" href="#std-sys-telemetry_skip_spaces">std.sys.telemetry_skip_spaces</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/telemetry.blood#L116" target="_blank" rel="noopener" title="std.sys.telemetry_skip_spaces on GitHub">std/sys/telemetry.blood ↗</a></div>

```blood sig
fn std.sys.telemetry_skip_spaces(s: str, at: u64) -> u64
```

The first index at or after `at` that is not a space or tab.

<div class="ref-item" id="std-sys-telemetry_sub_sat"><a class="ref-name" href="#std-sys-telemetry_sub_sat">std.sys.telemetry_sub_sat</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/telemetry.blood#L107" target="_blank" rel="noopener" title="std.sys.telemetry_sub_sat on GitHub">std/sys/telemetry.blood ↗</a></div>

```blood sig
pub fn std.sys.telemetry_sub_sat(a: u64, b: u64) -> u64
```

`a - b`, or `0` when `b > a` (a counter that reset or went backwards).

<div class="ref-item" id="std-sys-telemetry_word_at"><a class="ref-name" href="#std-sys-telemetry_word_at">std.sys.telemetry_word_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/telemetry.blood#L151" target="_blank" rel="noopener" title="std.sys.telemetry_word_at on GitHub">std/sys/telemetry.blood ↗</a></div>

```blood sig
fn std.sys.telemetry_word_at(s: str, at: u64, word: str) -> bool
```

Whether `word` sits at `at`, followed by a space, tab, line end or the end of `s`.

<div class="ref-item" id="std-sys-temp_dir"><a class="ref-name" href="#std-sys-temp_dir">std.sys.temp_dir</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/host/dirs.blood#L121" target="_blank" rel="noopener" title="std.sys.temp_dir on GitHub">std/sys/host/dirs.blood ↗</a></div>

```blood sig
pub fn std.sys.temp_dir() -> str needs { std.sys.Env }
```

Host temporary directory (`TMPDIR` -> `"/tmp"` on POSIX; `TEMP` -> `TMP` -> `TMPDIR` ->
`%SystemRoot%\Temp` on Windows).

<div class="ref-item" id="std-sys-temp_dir_for"><a class="ref-name" href="#std-sys-temp_dir_for">std.sys.temp_dir_for</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/host/dirs.blood#L98" target="_blank" rel="noopener" title="std.sys.temp_dir_for on GitHub">std/sys/host/dirs.blood ↗</a></div>

```blood sig
pub fn std.sys.temp_dir_for(flavor: std.path.PathFlavor) -> str needs { std.sys.Env }
```

Temporary directory under `flavor`, with trailing non-root separators trimmed:
`TMPDIR` -> `"/tmp"` on POSIX; `TEMP` -> `TMP` -> `TMPDIR` -> `%SystemRoot%\Temp`
(defaulting `SystemRoot` to `"C:\Windows"`) on Windows.

<div class="ref-item" id="std-sys-test_poll_count"><a class="ref-name" href="#std-sys-test_poll_count">std.sys.test_poll_count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/poll/test_layer.blood#L177" target="_blank" rel="noopener" title="std.sys.test_poll_count on GitHub">std/sys/poll/test_layer.blood ↗</a></div>

```blood sig
pub fn std.sys.test_poll_count(p: std.sys.Poller) -> u64
```

How many descriptors `p` holds.

<div class="ref-item" id="std-sys-test_poll_interest"><a class="ref-name" href="#std-sys-test_poll_interest">std.sys.test_poll_interest</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/poll/test_layer.blood#L169" target="_blank" rel="noopener" title="std.sys.test_poll_interest on GitHub">std/sys/poll/test_layer.blood ↗</a></div>

```blood sig
pub fn std.sys.test_poll_interest(p: std.sys.Poller, fd: i32) -> std.Option<std.sys.Interest>
```

The [`std.sys.Interest`](std-sys.html#std-sys-Interest) `fd` is registered under in mock queue `p`, or `None`.

<div class="ref-item" id="std-sys-test_poll_last_timeout"><a class="ref-name" href="#std-sys-test_poll_last_timeout">std.sys.test_poll_last_timeout</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/poll/test_layer.blood#L187" target="_blank" rel="noopener" title="std.sys.test_poll_last_timeout on GitHub">std/sys/poll/test_layer.blood ↗</a></div>

```blood sig
pub fn std.sys.test_poll_last_timeout(p: std.sys.Poller) -> std.Option<u64>
```

The timeout the last wait on `p` was asked for.

<div class="ref-item" id="std-sys-test_poll_ready"><a class="ref-name" href="#std-sys-test_poll_ready">std.sys.test_poll_ready</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/poll/test_layer.blood#L152" target="_blank" rel="noopener" title="std.sys.test_poll_ready on GitHub">std/sys/poll/test_layer.blood ↗</a></div>

```blood sig
pub fn std.sys.test_poll_ready(mut p: std.sys.Poller, fd: i32, ready: std.sys.ReadySet) fails { std.sys.IoError }
```

Says what a [`std.sys.Poll.Test`](std-sys.html#std-sys-Poll-Test) reports for `fd` on the next `wait` as a
[`std.sys.ReadySet`](std-sys.html#std-sys-ReadySet); [`std.sys.ReadySet.empty`](std-sys.html#std-sys-ReadySet-empty) makes it quiet again. Each readiness is
reported once, so the next wait must be told again.

<div class="ref-item" id="std-sys-test_poll_registered"><a class="ref-name" href="#std-sys-test_poll_registered">std.sys.test_poll_registered</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/poll/test_layer.blood#L164" target="_blank" rel="noopener" title="std.sys.test_poll_registered on GitHub">std/sys/poll/test_layer.blood ↗</a></div>

```blood sig
pub fn std.sys.test_poll_registered(p: std.sys.Poller, fd: i32) -> bool
```

Whether `fd` is registered in `p`.

<div class="ref-item" id="std-sys-test_poll_set_interrupted"><a class="ref-name" href="#std-sys-test_poll_set_interrupted">std.sys.test_poll_set_interrupted</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/poll/test_layer.blood#L217" target="_blank" rel="noopener" title="std.sys.test_poll_set_interrupted on GitHub">std/sys/poll/test_layer.blood ↗</a></div>

```blood sig
pub fn std.sys.test_poll_set_interrupted(mut p: std.sys.Poller, interrupted: bool) fails { std.sys.IoError }
```

Sets the interrupted flag reported by [`std.sys.Poller.was_interrupted`](std-sys.html#std-sys-Poller-was_interrupted) on mock queue `p` so
custom test `Poll` layers wrapping [`std.sys.Poll.Test`](std-sys.html#std-sys-Poll-Test) can exercise the `EINTR` -> `0`
contract; fails `Invalid` on a system or closed queue. [`std.sys.Poll.Test`](std-sys.html#std-sys-Poll-Test) clears this flag
to `false` on `wait` and `close`.

<div class="ref-item" id="std-sys-test_poll_set_tag"><a class="ref-name" href="#std-sys-test_poll_set_tag">std.sys.test_poll_set_tag</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/poll/test_layer.blood#L208" target="_blank" rel="noopener" title="std.sys.test_poll_set_tag on GitHub">std/sys/poll/test_layer.blood ↗</a></div>

```blood sig
pub fn std.sys.test_poll_set_tag(mut p: std.sys.Poller, tag: u64) fails { std.sys.IoError }
```

Stores an opaque `tag` on mock queue `p` without adding a descriptor registration; fails
`Invalid` on a system or closed queue.

<div class="ref-item" id="std-sys-test_poll_tag"><a class="ref-name" href="#std-sys-test_poll_tag">std.sys.test_poll_tag</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/poll/test_layer.blood#L202" target="_blank" rel="noopener" title="std.sys.test_poll_tag on GitHub">std/sys/poll/test_layer.blood ↗</a></div>

```blood sig
pub fn std.sys.test_poll_tag(p: std.sys.Poller) -> std.Option<u64>
```

The opaque tag stored on mock queue `p` via [`std.sys.test_poll_set_tag`](std-sys.html#std-sys-test_poll_set_tag), or `None` when
untagged, closed, or not a mock queue.

<div class="ref-item" id="std-sys-test_poll_waits"><a class="ref-name" href="#std-sys-test_poll_waits">std.sys.test_poll_waits</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/poll/test_layer.blood#L182" target="_blank" rel="noopener" title="std.sys.test_poll_waits on GitHub">std/sys/poll/test_layer.blood ↗</a></div>

```blood sig
pub fn std.sys.test_poll_waits(p: std.sys.Poller) -> u64
```

How many waits `p` has served.

<div class="ref-item" id="std-sys-test_poll_wake_signals"><a class="ref-name" href="#std-sys-test_poll_wake_signals">std.sys.test_poll_wake_signals</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/poll/test_layer.blood#L192" target="_blank" rel="noopener" title="std.sys.test_poll_wake_signals on GitHub">std/sys/poll/test_layer.blood ↗</a></div>

```blood sig
pub fn std.sys.test_poll_wake_signals(p: std.sys.Poller) -> u64
```

How many uncoalesced `0 -> 1` wake transitions `p`'s waker has issued (`0` if none attached).

<div class="ref-item" id="std-sys-test_poller"><a class="ref-name" href="#std-sys-test_poller">std.sys.test_poller</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/poll/test_layer.blood#L6" target="_blank" rel="noopener" title="std.sys.test_poller on GitHub">std/sys/poll/test_layer.blood ↗</a></div>

```blood sig
pub fn std.sys.test_poller() -> std.sys.Poller
```

A fresh mock [`std.sys.Poller`](std-sys.html#std-sys-Poller) with no kernel descriptor behind it, for [`std.sys.Poll.Test`](std-sys.html#std-sys-Poll-Test)
and custom test `Poll` layers.

<div class="ref-item" id="std-sys-timeout"><a class="ref-name" href="#std-sys-timeout">std.sys.timeout</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys.blood#L373" target="_blank" rel="noopener" title="std.sys.timeout on GitHub">std/sys.blood ↗</a></div>

```blood sig
pub fn std.sys.timeout(mut cmd: std.sys.Command, ns: u64)
```

Sets `cmd`'s run budget: a child still running past `ns` nanoseconds is killed and the run
fails `IoError` (`TimedOut`).

<div class="ref-item" id="std-sys-timer_before"><a class="ref-name" href="#std-sys-timer_before">std.sys.timer_before</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/timer_heap.blood#L182" target="_blank" rel="noopener" title="std.sys.timer_before on GitHub">std/sys/timer_heap.blood ↗</a></div>

```blood sig
fn std.sys.timer_before(a: TimerEntry, b: TimerEntry) -> bool
```

Whether `a` fires before `b`: the earlier deadline, then the lower slot.

<div class="ref-item" id="std-sys-timer_sift_down"><a class="ref-name" href="#std-sys-timer_sift_down">std.sys.timer_sift_down</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/timer_heap.blood#L203" target="_blank" rel="noopener" title="std.sys.timer_sift_down on GitHub">std/sys/timer_heap.blood ↗</a></div>

```blood sig
fn std.sys.timer_sift_down(mut h: std.sys.TimerHeap, from: u64)
```

Moves the entry at `from` toward the leaves while one of its up to four children fires first.

<div class="ref-item" id="std-sys-timer_sift_up"><a class="ref-name" href="#std-sys-timer_sift_up">std.sys.timer_sift_up</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/timer_heap.blood#L187" target="_blank" rel="noopener" title="std.sys.timer_sift_up on GitHub">std/sys/timer_heap.blood ↗</a></div>

```blood sig
fn std.sys.timer_sift_up(mut h: std.sys.TimerHeap, from: u64)
```

Moves the entry at `from` toward the root while it fires before its parent.

<div class="ref-item" id="std-sys-timer_token"><a class="ref-name" href="#std-sys-timer_token">std.sys.timer_token</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/timer_heap.blood#L225" target="_blank" rel="noopener" title="std.sys.timer_token on GitHub">std/sys/timer_heap.blood ↗</a></div>

```blood sig
pub fn std.sys.timer_token(slot: u64) -> std.sys.Token requires slot < std.sys.TIMER_SLOTS
```

The token [`std.sys.Poll.wait_timers`](std-sys.html#std-sys-Poll-wait_timers) reports `slot`'s due timer under.

<div class="ref-item" id="std-sys-to_win32_wide_path"><a class="ref-name" href="#std-sys-to_win32_wide_path">std.sys.to_win32_wide_path</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/paths.blood#L553" target="_blank" rel="noopener" title="std.sys.to_win32_wide_path on GitHub">std/sys/pal/win/paths.blood ↗</a></div>

```blood sig
pub fn std.sys.to_win32_wide_path(path: str) -> Vec<u16>
```

`path` as the NUL-terminated UTF-16 a Win32 `*W` call takes, with every `/` written as `\\`.
When a normalized absolute path is 248 UTF-16 units or more (and has no `.`/`..` segments),
adds the Win32 verbatim prefix: `\\?\` for drive-absolute paths (`C:\...`) and `\\?\UNC\`
for UNC paths (`\\server\share\...`). Already-prefixed (`\\?\`, `\\.\`) and relative paths
are never double-prefixed or corrupted. The returned list always ends in one `0u16` and is
built in a single `Vec<u16>` allocation.

<div class="ref-item" id="std-sys-utf16_decode_chunk_into"><a class="ref-name" href="#std-sys-utf16_decode_chunk_into">std.sys.utf16_decode_chunk_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/paths.blood#L111" target="_blank" rel="noopener" title="std.sys.utf16_decode_chunk_into on GitHub">std/sys/pal/win/paths.blood ↗</a></div>

```blood sig
pub fn std.sys.utf16_decode_chunk_into(units: [u16], mut pending_hi: u16, mut out: std.bytes.Bytes) fails { std.sys.Utf16Invalid }
```

Appends the UTF-8 encoding of every code unit in `units` to `out`, preserving leading and
embedded `U+0000` (`0u16` -> `0x00u8`) instead of stopping at NUL.

Carries a surrogate pair across chunk boundaries via `pending_hi` (`0u16` when no high
surrogate is pending, or `0xD800..=0xDBFF` from the previous chunk's final unit):
- If `pending_hi != 0u16` and `units.len > 0`, `units[0]` must be a low surrogate
  (`0xDC00..=0xDFFF`); pairs them into the 4-byte UTF-8 scalar and clears `pending_hi`.
- If `units` ends on a high surrogate at `units.len - 1`, stores it in `pending_hi` for the
  next chunk rather than failing.
- Fails `Utf16Invalid { at }` on any lone low surrogate, unpaired high surrogate, or invalid
  non-zero `pending_hi`, restoring `out` and `pending_hi` to their entry values.

<div class="ref-item" id="std-sys-utf16_decode_finish"><a class="ref-name" href="#std-sys-utf16_decode_finish">std.sys.utf16_decode_finish</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/paths.blood#L171" target="_blank" rel="noopener" title="std.sys.utf16_decode_finish on GitHub">std/sys/pal/win/paths.blood ↗</a></div>

```blood sig
pub fn std.sys.utf16_decode_finish(pending_hi: u16) fails { std.sys.Utf16Invalid }
```

Finalizes a chunked UTF-16 decode at end-of-stream, failing `Utf16Invalid { at: 0 }` if a
trailing high surrogate is still pending in `pending_hi`.

<div class="ref-item" id="std-sys-utf16_slice_to_utf8"><a class="ref-name" href="#std-sys-utf16_slice_to_utf8">std.sys.utf16_slice_to_utf8</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/paths.blood#L70" target="_blank" rel="noopener" title="std.sys.utf16_slice_to_utf8 on GitHub">std/sys/pal/win/paths.blood ↗</a></div>

```blood sig
pub fn std.sys.utf16_slice_to_utf8(units: [u16]) -> str fails { std.sys.Utf16Invalid }
```

The UTF-8 text of `units` up to its first NUL (or its end), or `Utf16Invalid { at }` at a
lone surrogate. A high surrogate must be followed by a low one; a low one alone is refused.

<div class="ref-item" id="std-sys-utf16_to_utf8"><a class="ref-name" href="#std-sys-utf16_to_utf8">std.sys.utf16_to_utf8</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/paths.blood#L96" target="_blank" rel="noopener" title="std.sys.utf16_to_utf8 on GitHub">std/sys/pal/win/paths.blood ↗</a></div>

```blood sig
pub fn std.sys.utf16_to_utf8(units: Vec<u16>) -> str fails { std.sys.Utf16Invalid }
```

The UTF-8 text of `units` up to its first NUL (or its end), or `Utf16Invalid { at }` at a
lone surrogate. A high surrogate must be followed by a low one; a low one alone is refused.

<div class="ref-item" id="std-sys-utf8_to_utf16_nul"><a class="ref-name" href="#std-sys-utf8_to_utf16_nul">std.sys.utf8_to_utf16_nul</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/paths.blood#L62" target="_blank" rel="noopener" title="std.sys.utf8_to_utf16_nul on GitHub">std/sys/pal/win/paths.blood ↗</a></div>

```blood sig
pub fn std.sys.utf8_to_utf16_nul(s: str) -> Vec<u16>
```

The UTF-16 code units of `s` as Win32 `*W` APIs take them: every scalar encoded (a
supplementary scalar as its surrogate pair) and one trailing `0u16` NUL.

<div class="ref-item" id="std-sys-uts_nodename"><a class="ref-name" href="#std-sys-uts_nodename">std.sys.uts_nodename</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/host.blood#L55" target="_blank" rel="noopener" title="std.sys.uts_nodename on GitHub">std/sys/host.blood ↗</a></div>

```blood sig
pub fn std.sys.uts_nodename(name: std.os.UtsName) -> str fails { std.Malformed }
```

The `nodename` `uname(2)` wrote into `name`: its second field, at byte 65 on Linux (six
65-byte fields) and byte 256 on Darwin (five 256-byte ones), up to its first NUL. Not UTF-8
fails `Malformed`.

<div class="ref-item" id="std-sys-wait_exit"><a class="ref-name" href="#std-sys-wait_exit">std.sys.wait_exit</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/process/capture/drain.blood#L340" target="_blank" rel="noopener" title="std.sys.wait_exit on GitHub">std/sys/process/capture/drain.blood ↗</a></div>

```blood sig
pub fn std.sys.wait_exit(bits: i32) -> std.sys.Exit
```

`waitpid`'s encoding of how a child ended: its exit code, the signal that killed it, or
`Unknown` for a stop or an encoding this host does not use.

<div class="ref-item" id="std-sys-wait_no_reap"><a class="ref-name" href="#std-sys-wait_no_reap">std.sys.wait_no_reap</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/process.blood#L371" target="_blank" rel="noopener" title="std.sys.wait_no_reap on GitHub">std/sys/process.blood ↗</a></div>

```blood sig
pub fn std.sys.wait_no_reap(idtype: i32, id: i32, nohang: bool) -> Option<std.sys.WaitIdInfo> needs { std.sys.ProcSys } fails { std.sys.IoError }
```

Waits for an exited child selected by `idtype` and `id` with `WEXITED | WNOWAIT` (plus
`WNOHANG` when `nohang` is `true`), leaving any matched child unreaped so its PID/PGID stays
pinned until a later `waitpid` (`ProcSys.wait`). Retries `EINTR`, re-zeroing the `siginfo_t`
buffer before every call, and returns `None` when `nohang` is `true` and no matching child has
exited. Rejects `id <= 0` for `P_PID`/`P_PGID`, `id != 0` for `P_ALL`, and unknown `idtype`
values with `IoKind.Invalid` (`EINVAL`); fails with `ENOSYS` on Windows and WASM.

<div class="ref-item" id="std-sys-wasi_stat_layout"><a class="ref-name" href="#std-sys-wasi_stat_layout">std.sys.wasi_stat_layout</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/stat.blood#L83" target="_blank" rel="noopener" title="std.sys.wasi_stat_layout on GitHub">std/sys/fs/stat.blood ↗</a></div>

```blood sig
pub fn std.sys.wasi_stat_layout() -> std.sys.StatLayout
```

`wasi-libc`'s `struct stat` in words (`wasm32-wasip1`, 144 bytes, 8-byte aligned): matches
Linux x86_64 field offsets (`st_dev` 0, `st_ino` 8, `st_nlink` 16, `st_mode` 24, `st_uid` 28,
`st_gid` 32, `st_rdev` 40, `st_size` 48, `st_blocks` 64, `st_atim` 72, `st_mtim` 88,
`st_ctim` 104, trailing `long long __reserved[3]` at 120..143), with no `st_flags` or birth
time. Unlike Linux x86_64, `st_blksize` (56) and each `struct timespec.tv_nsec` are 32-bit
`long` followed by 4 bytes of padding, so timestamp readers sign-extend only the low 32 bits of
`words[at + 1]` on `.Wasm`.

<div class="ref-item" id="std-sys-which"><a class="ref-name" href="#std-sys-which">std.sys.which</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/process.blood#L1361" target="_blank" rel="noopener" title="std.sys.which on GitHub">std/sys/process.blood ↗</a></div>

```blood sig
pub fn std.sys.which(prog: str, mode: std.sys.WhichMode) -> Option<str> needs { std.sys.Env, std.sys.Fs }
```

Locates executable `prog` for the host target's [`std.path.host_flavor`](std-path.html#std-path-host_flavor).

<div class="ref-item" id="std-sys-which_for"><a class="ref-name" href="#std-sys-which_for">std.sys.which_for</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/process.blood#L1316" target="_blank" rel="noopener" title="std.sys.which_for on GitHub">std/sys/process.blood ↗</a></div>

```blood sig
pub fn std.sys.which_for(flavor: std.path.PathFlavor, prog: str, mode: std.sys.WhichMode) -> Option<str> needs { std.sys.Env, std.sys.Fs }
```

Locates executable `prog` under `flavor` using `std.sys.Env` and `std.sys.Fs`:
- On Windows, delegates to the single shared `win_resolve_in_fs` resolver (same rules as
  `SystemProcess.run_status`: strict `.exe`/`.com` allowlist under `WhichMode.BinaryOnly`, zero CWD
  hijacking, zero NTFS ADS bypasses).
- On POSIX, searches absolute `PATH` directories (or checks `prog` directly when it contains
  `'/'`), follows symlinks, and enforces execute permission bits (`0o111`).

<div class="ref-item" id="std-sys-width"><a class="ref-name" href="#std-sys-width">std.sys.width</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/process.blood#L1234" target="_blank" rel="noopener" title="std.sys.width on GitHub">std/sys/process.blood ↗</a></div>

```blood sig
pub fn std.sys.width(n: u64) -> std.sys.Width
```

`n` as a `Width`: a caller's job count, at least one.

<div class="ref-item" id="std-sys-win_attrs_to_mode"><a class="ref-name" href="#std-sys-win_attrs_to_mode">std.sys.win_attrs_to_mode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/fs/convert.blood#L114" target="_blank" rel="noopener" title="std.sys.win_attrs_to_mode on GitHub">std/sys/pal/win/fs/convert.blood ↗</a></div>

```blood sig
pub fn std.sys.win_attrs_to_mode(attrs: u32, reparse_tag: u32) -> u16
```

Maps Win32 `dwFileAttributes` and optional `reparse_tag` into POSIX `st_mode`:
- Name-surrogate reparse point -> `0xA000` (`S_IFLNK`)
- `IO_REPARSE_TAG_APPEXECLINK` -> `0x8000` (`S_IFREG`, handled safely without crashing)
- `FILE_ATTRIBUTE_DIRECTORY` -> `0x4000` (`S_IFDIR`)
- Regular -> `0x8000` (`S_IFREG`)
- `FILE_ATTRIBUTE_READONLY` clears `0o222` (`146`) write permission bits.

<div class="ref-item" id="std-sys-win_build_command_line"><a class="ref-name" href="#std-sys-win_build_command_line">std.sys.win_build_command_line</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/win_process/argv_env.blood#L485" target="_blank" rel="noopener" title="std.sys.win_build_command_line on GitHub">std/sys/win_process/argv_env.blood ↗</a></div>

```blood sig
pub fn std.sys.win_build_command_line(program: str, args: Vec<str>) -> str
```

Quotes `program` (`argv[0]`) for `CreateProcessW` and appends every argument in `args`
separated by a single space using [`std.sys.win_quote_arg`].

<div class="ref-item" id="std-sys-win_build_env_block"><a class="ref-name" href="#std-sys-win_build_env_block">std.sys.win_build_env_block</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/win_process/argv_env.blood#L589" target="_blank" rel="noopener" title="std.sys.win_build_env_block on GitHub">std/sys/win_process/argv_env.blood ↗</a></div>

```blood sig
pub fn std.sys.win_build_env_block(entries: Vec<str>) -> Vec<u16>
```

Builds the UTF-16 `CREATE_UNICODE_ENVIRONMENT` block for `CreateProcessW`: each `"KEY=VALUE"`
entry deduplicated and sorted ASCII case-insensitively, NUL-terminated, ending in an extra
`0u16` sentinel (`[0u16, 0u16]` when empty).

<div class="ref-item" id="std-sys-win_check_find_fallback_path"><a class="ref-name" href="#std-sys-win_check_find_fallback_path">std.sys.win_check_find_fallback_path</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/fs/paths.blood#L93" target="_blank" rel="noopener" title="std.sys.win_check_find_fallback_path on GitHub">std/sys/pal/win/fs/paths.blood ↗</a></div>

```blood sig
pub fn std.sys.win_check_find_fallback_path(units: [u16], len: u64) -> std.sys.WinFindPathCheck
```

Validates `units[0..len]` before calling `FindFirstFileW`:
- Rejects any Win32/DOS wildcard (`*`, `?`, `<`, `>`, `"`) past the `\\?\` verbatim prefix (index 2).
- Trims non-root trailing `\` / `/` separators.
- Rejects root paths and `.` / `..` leaves that `FindFirstFileW` cannot query cleanly.

<div class="ref-item" id="std-sys-win_command_line_for"><a class="ref-name" href="#std-sys-win_command_line_for">std.sys.win_command_line_for</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/win_process/argv_env.blood#L504" target="_blank" rel="noopener" title="std.sys.win_command_line_for on GitHub">std/sys/win_process/argv_env.blood ↗</a></div>

```blood sig
pub fn std.sys.win_command_line_for(cmd: std.sys.Command) -> str
```

Builds the full Win32 `CreateProcessW` command line for `cmd`: uses `cmd.raw_win_args`
verbatim after the quoted `program` when set (preventing MSVCRT `\"` mangling on
`cmd.exe /d /s /c`), otherwise MSVCRT-quotes every entry in `cmd.args`.

<div class="ref-item" id="std-sys-win_ctrl_to_signal"><a class="ref-name" href="#std-sys-win_ctrl_to_signal">std.sys.win_ctrl_to_signal</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/signals.blood#L78" target="_blank" rel="noopener" title="std.sys.win_ctrl_to_signal on GitHub">std/sys/pal/win/signals.blood ↗</a></div>

```blood sig
pub fn std.sys.win_ctrl_to_signal(ctrl_type: u32) -> std.Option<std.sys.Signal>
```

Maps a Win32 `dwCtrlType` (`CTRL_*_EVENT`) to its [`std.sys.Signal`](std-sys.html#std-sys-Signal), or `None` for unknown
control codes.

<div class="ref-item" id="std-sys-win_decode_console_units"><a class="ref-name" href="#std-sys-win_decode_console_units">std.sys.win_decode_console_units</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/host/console_read.blood#L20" target="_blank" rel="noopener" title="std.sys.win_decode_console_units on GitHub">std/sys/pal/win/host/console_read.blood ↗</a></div>

```blood sig
pub fn std.sys.win_decode_console_units(units: [u16], n: u64, mut pending_hi: u16, mut out: std.bytes.Bytes) -> std.sys.WinConsoleRead fails { std.sys.Utf16Invalid }
```

Decodes `units[0..n]` from Windows `ReadConsoleW` into UTF-8 bytes appended to `out`.

Preserves leading and embedded `U+0000` (`0u16` -> `0x00u8`), pairs a carried `pending_hi`
surrogate across chunk boundaries, and treats `n == 0` or leading Ctrl+Z (`0x1A` at index 0
when `pending_hi == 0`) as clean `WinConsoleRead.Eof`. Fails `Utf16Invalid` if EOF or a
non-low surrogate arrives while `pending_hi != 0`, or on any lone surrogate.

<div class="ref-item" id="std-sys-win_decode_reparse_target"><a class="ref-name" href="#std-sys-win_decode_reparse_target">std.sys.win_decode_reparse_target</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/fs/convert.blood#L492" target="_blank" rel="noopener" title="std.sys.win_decode_reparse_target on GitHub">std/sys/pal/win/fs/convert.blood ↗</a></div>

```blood sig
pub fn std.sys.win_decode_reparse_target(buf: [u8], len: u64) -> Option<str>
```

Decodes a Win32 `REPARSE_DATA_BUFFER` from `FSCTL_GET_REPARSE_POINT` into its UTF-8 link
target for `IO_REPARSE_TAG_SYMLINK` and `IO_REPARSE_TAG_MOUNT_POINT`. Normalizes the NT
object prefix `\??\`: drive-absolute `\??\X:\...` becomes `X:\...`, `\??\UNC\...` (with a
non-empty, non-separator-leading tail) becomes `\\...`, and all other `\??\...` targets (such
as `\??\Volume{guid}\...` or `\??\C:`) become Win32 verbatim `\\?\...` paths instead of
relative ones. Returns `None` for non-symlink reparse points (such as
`IO_REPARSE_TAG_APPEXECLINK`) or malformed buffers.

<div class="ref-item" id="std-sys-win_encode_wide_nul_into"><a class="ref-name" href="#std-sys-win_encode_wide_nul_into">std.sys.win_encode_wide_nul_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/paths.blood#L526" target="_blank" rel="noopener" title="std.sys.win_encode_wide_nul_into on GitHub">std/sys/pal/win/paths.blood ↗</a></div>

```blood sig
pub fn std.sys.win_encode_wide_nul_into(s: str, mut stk: std.sys.WinWideScratch, mut heap: Vec<u16>) -> std.sys.WinWideEncoded
```

Encodes `s` as NUL-terminated UTF-16 into caller-owned `stk` when it fits (`<= 271` UTF-16
code units + NUL, zero heap allocations), or spills into `heap` for longer strings. Preserves
slashes verbatim (intended for environment keys and general Win32 `*W` strings).

<div class="ref-item" id="std-sys-win_encode_wide_path_into"><a class="ref-name" href="#std-sys-win_encode_wide_path_into">std.sys.win_encode_wide_path_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/paths.blood#L483" target="_blank" rel="noopener" title="std.sys.win_encode_wide_path_into on GitHub">std/sys/pal/win/paths.blood ↗</a></div>

```blood sig
pub fn std.sys.win_encode_wide_path_into(path: str, mut stk: std.sys.WinWideScratch, mut heap: Vec<u16>) -> std.sys.WinWideEncoded fails { std.sys.WinPathError }
```

Encodes `path` as a NUL-terminated Win32 UTF-16 path into caller-owned `stk` (zero heap
allocations whenever the final wide path is `<= 271` code units, including 259-unit UNC paths
expanded with `\\?\UNC\`) or falls back to `heap` for longer paths.

Rewrites `'/'` to `'\\'` outside already-prefixed verbatim/device paths (`\\?\`, `\\.\`), adds
`\\?\` / `\\?\UNC\` at the unified `>= 248`-unit threshold for normalized absolute paths
without `.`/`..` segments, and fails `WinPathError.Empty` or `WinPathError.EmbeddedNul`.

<div class="ref-item" id="std-sys-win_error_to_io"><a class="ref-name" href="#std-sys-win_error_to_io">std.sys.win_error_to_io</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/win_process/argv_env.blood#L12" target="_blank" rel="noopener" title="std.sys.win_error_to_io on GitHub">std/sys/win_process/argv_env.blood ↗</a></div>

```blood sig
pub fn std.sys.win_error_to_io(code: u32, path: str) -> std.sys.IoError
```

Maps a Win32 error code from `GetLastError()` to `std.sys.IoError`. Every
`IoKind.Other.code` is a target errno, including for Winsock and unmapped Win32 codes.
Invalid handles, overlong filenames, and bad executable formats keep their `Invalid` classification.

<div class="ref-item" id="std-sys-win_exit_code_to_exit"><a class="ref-name" href="#std-sys-win_exit_code_to_exit">std.sys.win_exit_code_to_exit</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/win_process/argv_env.blood#L35" target="_blank" rel="noopener" title="std.sys.win_exit_code_to_exit on GitHub">std/sys/win_process/argv_env.blood ↗</a></div>

```blood sig
pub fn std.sys.win_exit_code_to_exit(code: u32) -> std.sys.Exit
```

Maps a 32-bit Win32 process exit code (`DWORD` from `GetExitCodeProcess`, read ONLY after
waiting on `hProcess`!) to `std.sys.Exit` without ever truncating a non-zero exit code to
`Exit.Code { code: 0 }`:

- `0` -> `Exit.Code { code: 0 }`
- Known NTSTATUS crash/signal codes (`0xC000013A` CONTROL_C_EXIT -> 2, `0xC000001D`
  ILLEGAL_INSTRUCTION -> 4, `0x80000003` BREAKPOINT -> 5, `0xC0000409` FAST_FAIL /
  `0xC0000374` HEAP_CORRUPTION -> 6, `0xC000008E..=0xC0000095` arithmetic traps incl.
  INT_DIVIDE_BY_ZERO -> 8, `0xC0000009` timeout/abort/`SIGKILL` -> 9, `0xC0000005`
  ACCESS_VIOLATION / `0xC00000FD` STACK_OVERFLOW -> 11) and the customer-defined range
  `0xE042_4C01..=0xE042_4CFF` (emitted by `Process.kill` for non-`SIGKILL` signals in
  `1..=255`) map to `Exit.Signal`.
- All other non-zero codes — including ordinary negative exit codes like `-1` (`0xFFFF_FFFF`
  -> `Exit.Code { code: 255 }`) and `259` (`STILL_ACTIVE` as a real exit code -> `3`) — map to
  `Exit.Code`, clamping a zero low byte (e.g. `0x0100`, `0xC000_0100`) to `1` so no failure
  ever reads as a false pass.

<div class="ref-item" id="std-sys-win_file_id_info"><a class="ref-name" href="#std-sys-win_file_id_info">std.sys.win_file_id_info</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/fs/meta.blood#L6" target="_blank" rel="noopener" title="std.sys.win_file_id_info on GitHub">std/sys/pal/win/fs/meta.blood ↗</a></div>

```blood sig
pub fn std.sys.win_file_id_info(buf: [u8]) -> Option<std.sys.FileId>
```

FILE_ID_INFO contains a 64-bit volume serial and a 128-bit file number.

<div class="ref-item" id="std-sys-win_filetime_to_timespec"><a class="ref-name" href="#std-sys-win_filetime_to_timespec">std.sys.win_filetime_to_timespec</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/fs/convert.blood#L68" target="_blank" rel="noopener" title="std.sys.win_filetime_to_timespec on GitHub">std/sys/pal/win/fs/convert.blood ↗</a></div>

```blood sig
pub fn std.sys.win_filetime_to_timespec(lo: u32, hi: u32) -> (i64, i64)
```

Converts a Win32 `FILETIME` (`lo`, `hi`, 100 ns intervals since 1601-01-01 UTC) to a Unix
`(tv_sec, tv_nsec)` pair (`0 <= tv_nsec < 1_000_000_000`).

<div class="ref-item" id="std-sys-win_fill_cstat_from_attrs"><a class="ref-name" href="#std-sys-win_fill_cstat_from_attrs">std.sys.win_fill_cstat_from_attrs</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/fs/convert.blood#L268" target="_blank" rel="noopener" title="std.sys.win_fill_cstat_from_attrs on GitHub">std/sys/pal/win/fs/convert.blood ↗</a></div>

```blood sig
pub fn std.sys.win_fill_cstat_from_attrs(mut st: std.sys.CStat, data: std.sys.WinFileAttrData, reparse_tag: u32)
```

Fills `st` from `WIN32_FILE_ATTRIBUTE_DATA` + verified `reparse_tag` (handle-denied root
fallback where `identity` is `.None` and Win32 exposes only `ftCreationTime`, no `ChangeTime`).

<div class="ref-item" id="std-sys-win_fill_cstat_from_find"><a class="ref-name" href="#std-sys-win_fill_cstat_from_find">std.sys.win_fill_cstat_from_find</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/fs/convert.blood#L278" target="_blank" rel="noopener" title="std.sys.win_fill_cstat_from_find on GitHub">std/sys/pal/win/fs/convert.blood ↗</a></div>

```blood sig
pub fn std.sys.win_fill_cstat_from_find(mut st: std.sys.CStat, data: std.sys.WinFindDataW, reparse_tag: u32)
```

Fills `st` from `WIN32_FIND_DATAW` + verified `reparse_tag` (handle-denied locked-path
fallback where `identity` is `.None` and Win32 exposes only `ftCreationTime`, no `ChangeTime`).

<div class="ref-item" id="std-sys-win_fill_cstat_from_info"><a class="ref-name" href="#std-sys-win_fill_cstat_from_info">std.sys.win_fill_cstat_from_info</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/fs/convert.blood#L245" target="_blank" rel="noopener" title="std.sys.win_fill_cstat_from_info on GitHub">std/sys/pal/win/fs/convert.blood ↗</a></div>

```blood sig
pub fn std.sys.win_fill_cstat_from_info(mut st: std.sys.CStat, info: std.sys.WinByHandleFileInfo, identity: Option<std.sys.FileId>, reparse_tag: u32, alloc_bytes: u64, change_time: Option<i64>)
```

Fills `st` from `BY_HANDLE_FILE_INFORMATION` + verified `reparse_tag` + NTFS `alloc_bytes` +
optional NTFS/ReFS `FILE_BASIC_INFO.ChangeTime` (`change_time`).

When `change_time` is `.Some(ct)` (`ct > 0`, 100 ns intervals since 1601-01-01 UTC), `ctime`
reflects `FILE_BASIC_INFO.ChangeTime` — advancing on every data write, rename, attribute
update, and `SetFileTime` mtime restoration (POSIX `st_ctime` semantics). When `.None` (e.g.
FAT32/exFAT where `ChangeTime` is `0` or unsupported), falls back to `ftCreationTime`.

<div class="ref-item" id="std-sys-win_find_fallback_decision"><a class="ref-name" href="#std-sys-win_find_fallback_decision">std.sys.win_find_fallback_decision</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/fs/paths.blood#L155" target="_blank" rel="noopener" title="std.sys.win_find_fallback_decision on GitHub">std/sys/pal/win/fs/paths.blood ↗</a></div>

```blood sig
pub fn std.sys.win_find_fallback_decision(attrs: u32, reserved0: u32, follow: std.sys.WinStatFollow, trimmed_len: u64, path_len: u64, gle: u32) -> std.sys.WinFindFallbackOutcome
```

Validates a `FindFirstFileW` fallback result `(attrs, reserved0)` against `follow`,
trailing-separator trimming (`trimmed_len < path_len`), and unknown-tag reparse points:
- Unknown reparse tag (`FILE_ATTRIBUTE_REPARSE_POINT` with `reserved0 == 0`): fail closed.
- Trailing separator trimmed (`trimmed_len < path_len`):
  - Non-directory (`(attrs & FILE_ATTRIBUTE_DIRECTORY) == 0`): fail `ENOTDIR` immediately.
  - Symlink or junction (even for `lstat` / `NoFollow`): fail closed with `gle` (never return
    `S_IFLNK` for `lstat("sym/")`).
- `Follow` on a symlink or junction: fail closed with `gle`.

<div class="ref-item" id="std-sys-win_fstat"><a class="ref-name" href="#std-sys-win_fstat">std.sys.win_fstat</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/fs.blood#L426" target="_blank" rel="noopener" title="std.sys.win_fstat on GitHub">std/sys/pal/win/fs.blood ↗</a></div>

```blood sig
pub fn std.sys.win_fstat(raw: i32, mut st: std.sys.CStat) needs { std.os.Libc } fails { std.os.Errno }
```

Both path and descriptor stats use FileIdInfo on the same pinned handle as the metadata.

<div class="ref-item" id="std-sys-win_is_batch_extension"><a class="ref-name" href="#std-sys-win_is_batch_extension">std.sys.win_is_batch_extension</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/win_process/argv_env.blood#L113" target="_blank" rel="noopener" title="std.sys.win_is_batch_extension on GitHub">std/sys/win_process/argv_env.blood ↗</a></div>

```blood sig
pub fn std.sys.win_is_batch_extension(path: str) -> bool
```

True when `path` names a Windows batch script (`.bat` or `.cmd`, case-insensitive, after
stripping trailing ASCII spaces and dots that Windows normalizes away — CVE-2024-24576).

<div class="ref-item" id="std-sys-win_is_native_binary_extension"><a class="ref-name" href="#std-sys-win_is_native_binary_extension">std.sys.win_is_native_binary_extension</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/win_process/argv_env.blood#L124" target="_blank" rel="noopener" title="std.sys.win_is_native_binary_extension on GitHub">std/sys/win_process/argv_env.blood ↗</a></div>

```blood sig
pub fn std.sys.win_is_native_binary_extension(path: str) -> bool
```

True when `path` ends with a native Win32 executable extension (`.exe` or `.com`,
case-insensitive, after stripping trailing ASCII spaces and dots that Windows normalizes
away) and carries no NTFS Alternate Data Stream colon. Rejects `.bat`, `.cmd`, `.vbs`,
`.js`, `.wsf`, `.msc`, `.txt`, extensionless files, and ADS paths such as `run.bat::$DATA`.

<div class="ref-item" id="std-sys-win_is_symlink_or_junction"><a class="ref-name" href="#std-sys-win_is_symlink_or_junction">std.sys.win_is_symlink_or_junction</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/fs/convert.blood#L104" target="_blank" rel="noopener" title="std.sys.win_is_symlink_or_junction on GitHub">std/sys/pal/win/fs/convert.blood ↗</a></div>

```blood sig
pub fn std.sys.win_is_symlink_or_junction(attrs: u32, reparse_tag: u32) -> bool
```

Whether `(attrs, reparse_tag)` denotes a Windows name-surrogate reparse point (symlinks,
directory mount-point junctions, WSL symlinks, etc.) via the standard name-surrogate bit
`0x2000_0000`. Excludes `IO_REPARSE_TAG_APPEXECLINK` (`0x8000_001B`) and cloud placeholders.

<div class="ref-item" id="std-sys-win_join_wide_path"><a class="ref-name" href="#std-sys-win_join_wide_path">std.sys.win_join_wide_path</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/fs/paths.blood#L201" target="_blank" rel="noopener" title="std.sys.win_join_wide_path on GitHub">std/sys/pal/win/fs/paths.blood ↗</a></div>

```blood sig
pub fn std.sys.win_join_wide_path(base_units: [u16], rel: str) -> Vec<u16>
```

Joins relative UTF-8 path `rel` onto a `DirFd`'s wide `base_units`, collapsing `.` and `..`
segments cleanly so `\\?\` verbatim paths remain valid, and returning a NUL-terminated
`Vec<u16>`. If `rel` is already drive-absolute or UNC, ignores `base_units`. If `rel` is
root-relative (a single leading `/` or `\`), resolves it against `base_units`'s root. Preserves
a single trailing `\` past the root when a joined `rel` ends in a separator or `.` segment
(bare `..` does not append `\`).

<div class="ref-item" id="std-sys-win_lstat"><a class="ref-name" href="#std-sys-win_lstat">std.sys.win_lstat</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/fs.blood#L453" target="_blank" rel="noopener" title="std.sys.win_lstat on GitHub">std/sys/pal/win/fs.blood ↗</a></div>

```blood sig
pub fn std.sys.win_lstat(path: str, mut st: std.sys.CStat) needs { std.os.Libc } fails { std.os.Errno }
```

`lstat` on Windows (does not follow symlinks or directory junctions).

<div class="ref-item" id="std-sys-win_mask_watches_int"><a class="ref-name" href="#std-sys-win_mask_watches_int">std.sys.win_mask_watches_int</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/signals.blood#L141" target="_blank" rel="noopener" title="std.sys.win_mask_watches_int on GitHub">std/sys/pal/win/signals.blood ↗</a></div>

```blood sig
pub fn std.sys.win_mask_watches_int(mask: u8) -> bool
```

Whether `mask` watches `Int` (requires clearing any inherited `CTRL_C` ignore attribute via
`SetConsoleCtrlHandler(NULL, FALSE)` before installing our handler).

<div class="ref-item" id="std-sys-win_net_peer_addr"><a class="ref-name" href="#std-sys-win_net_peer_addr">std.sys.win_net_peer_addr</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/net/datagram.blood#L179" target="_blank" rel="noopener" title="std.sys.win_net_peer_addr on GitHub">std/sys/pal/win/net/datagram.blood ↗</a></div>

```blood sig
pub fn std.sys.win_net_peer_addr(raw: i32) -> u32 needs { std.os.Libc } fails { std.os.Errno }
```

Reads the host-byte-order IPv4 peer address of connected Windows socket `raw` via `getpeername`.

<div class="ref-item" id="std-sys-win_nt_rel_wide"><a class="ref-name" href="#std-sys-win_nt_rel_wide">std.sys.win_nt_rel_wide</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/fs/paths.blood#L277" target="_blank" rel="noopener" title="std.sys.win_nt_rel_wide on GitHub">std/sys/pal/win/fs/paths.blood ↗</a></div>

```blood sig
pub fn std.sys.win_nt_rel_wide(rel: str) -> Option<Vec<u16>>
```

Converts a clean relative UTF-8 path `rel` into a backslash-separated UTF-16 buffer (NO
trailing NUL, NO leading backslash) suitable for `NtCreateFile`'s `OBJECT_ATTRIBUTES` with
`RootDirectory = dir_handle`. Returns `None` if `rel` is drive-absolute, UNC, starts with a
separator, or contains a `..` segment (those fall back to path join). Preserves a single
trailing `\` on non-empty output when `rel` ends in a separator or `.` segment (`"."` and
`"./"` yield empty `[]`).

<div class="ref-item" id="std-sys-win_ntstatus_to_errno"><a class="ref-name" href="#std-sys-win_ntstatus_to_errno">std.sys.win_ntstatus_to_errno</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/fs/convert.blood#L10" target="_blank" rel="noopener" title="std.sys.win_ntstatus_to_errno on GitHub">std/sys/pal/win/fs/convert.blood ↗</a></div>

```blood sig
pub fn std.sys.win_ntstatus_to_errno(status: u32) -> i32
```

Translates an `NTSTATUS` failure code from `NtCreateFile` into the matching `std.os.E*` errno.

<div class="ref-item" id="std-sys-win_pack_cstat"><a class="ref-name" href="#std-sys-win_pack_cstat">std.sys.win_pack_cstat</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/fs/convert.blood#L171" target="_blank" rel="noopener" title="std.sys.win_pack_cstat on GitHub">std/sys/pal/win/fs/convert.blood ↗</a></div>

```blood sig
pub fn std.sys.win_pack_cstat(mut st: std.sys.CStat, identity: Option<std.sys.FileId>, mode: u16, nlink: u64, size: u64, alloc_bytes: u64, atime_sec: i64, atime_nsec: i64, mtime_sec: i64, mtime_nsec: i64, ctime_sec: i64, ctime_nsec: i64)
```

Populates `st` (`CStat`) at the target's `StatLayout` offsets from Win32 metadata fields.
Computes `st_blocks` as ceiling 512-byte blocks from `alloc_bytes`.

<div class="ref-item" id="std-sys-win_pack_dir_info"><a class="ref-name" href="#std-sys-win_pack_dir_info">std.sys.win_pack_dir_info</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/fs/convert.blood#L451" target="_blank" rel="noopener" title="std.sys.win_pack_dir_info on GitHub">std/sys/pal/win/fs/convert.blood ↗</a></div>

```blood sig
pub fn std.sys.win_pack_dir_info(src: [u8], filled: u64, mut dst: [u8]) -> u64
```

Repacks a kernel `FILE_ID_BOTH_DIR_INFO` buffer `src[0..filled]` into `dst` using the target's
`DirentLayout` with zero heap allocations. Delegates to `win_pack_dir_info_step` at offset `0`.

<div class="ref-item" id="std-sys-win_pack_dir_info_step"><a class="ref-name" href="#std-sys-win_pack_dir_info_step">std.sys.win_pack_dir_info_step</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/fs/convert.blood#L360" target="_blank" rel="noopener" title="std.sys.win_pack_dir_info_step on GitHub">std/sys/pal/win/fs/convert.blood ↗</a></div>

```blood sig
pub fn std.sys.win_pack_dir_info_step(src: [u8], src_off: u64, filled: u64, mut dst: [u8]) -> std.sys.WinDirPackStep
```

Incrementally repacks kernel `FILE_ID_BOTH_DIR_INFO` entries from `src[src_off..limit]` into
`dst` using the target's `DirentLayout` with zero heap allocations:
- Stores `FILE_ATTRIBUTE_HIDDEN` (`0x2`) as `1u8`/`0u8` in the unused reserved header byte
  `dst[out_at + 8]` without altering `dtype` (`layout.type_at`).
- Skips and advances past `Malformed` entries (odd `name_bytes`, lone surrogates, empty names).
- Halts **without** advancing `next_off` on `NoSpace` so callers never drop entries when `dst`
  is smaller than a kernel batch.

<div class="ref-item" id="std-sys-win_parse_path_dirs"><a class="ref-name" href="#std-sys-win_parse_path_dirs">std.sys.win_parse_path_dirs</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/win_process/argv_env.blood#L135" target="_blank" rel="noopener" title="std.sys.win_parse_path_dirs on GitHub">std/sys/win_process/argv_env.blood ↗</a></div>

```blood sig
pub fn std.sys.win_parse_path_dirs(path_env: str) -> Vec<str>
```

Splits a Windows `PATH` value on unquoted `';'`, stripping `"` quotes and keeping only
fully-qualified Windows directory entries (`C:\...`, `\\srv\share`, verbatim/device) to
prevent CWD and bare-rooted executable hijacking.

<div class="ref-item" id="std-sys-win_parse_pathext"><a class="ref-name" href="#std-sys-win_parse_pathext">std.sys.win_parse_pathext</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/win_process/argv_env.blood#L184" target="_blank" rel="noopener" title="std.sys.win_parse_pathext on GitHub">std/sys/win_process/argv_env.blood ↗</a></div>

```blood sig
pub fn std.sys.win_parse_pathext(pathext_env: str) -> Vec<str>
```

Splits a Windows `PATHEXT` value on `';'` using the strict `std.sys.WhichMode.BinaryOnly`
allowlist (`.EXE`/`.COM` only, defaulting to `[".EXE", ".COM"]`).

<div class="ref-item" id="std-sys-win_parse_pathext_for"><a class="ref-name" href="#std-sys-win_parse_pathext_for">std.sys.win_parse_pathext_for</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/win_process/argv_env.blood#L150" target="_blank" rel="noopener" title="std.sys.win_parse_pathext_for on GitHub">std/sys/win_process/argv_env.blood ↗</a></div>

```blood sig
pub fn std.sys.win_parse_pathext_for(pathext_env: str, mode: std.sys.WhichMode) -> Vec<str>
```

Splits a Windows `PATHEXT` value on `';'` under `mode`:
- `WhichMode.BinaryOnly`: strict allowlist keeping ONLY `.exe` / `.com` (case-insensitive,
  stripping trailing dots/spaces), defaulting to `[".EXE", ".COM"]` when empty.
- `WhichMode.AllowScripts`: keeps any non-ADS `.ext` entry (`len >= 2`), defaulting to
  `[".EXE", ".COM", ".BAT", ".CMD"]` when empty.

<div class="ref-item" id="std-sys-win_poll_collect"><a class="ref-name" href="#std-sys-win_poll_collect">std.sys.win_poll_collect</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/poll.blood#L101" target="_blank" rel="noopener" title="std.sys.win_poll_collect on GitHub">std/sys/pal/win/poll.blood ↗</a></div>

```blood sig
pub fn std.sys.win_poll_collect(fds: [std.sys.WsaPollFd], meta: [std.sys.WinPollMeta], cursor: u64, batch_max: u64, mut out: Vec<std.sys.PollEvent>) -> (u64, bool)
```

Scans `fds`/`meta` starting at `cursor` (round-robin), appending up to `batch_max` ready
events into `out` with zero heap allocations. Returns `(next_cursor, wake_ready)`:
- `next_cursor` advances past the last visited ready entry when capped by `batch_max`,
  guaranteeing no socket starves when more than [`std.sys.POLL_BATCH`](std-sys.html#std-sys-POLL_BATCH) sockets stay ready.
- `wake_ready` is `true` iff the poller's private wake slot (`meta[i].is_wake`) was emitted in
  this batch (distinguished by slot identity, never by `Token` value).

<div class="ref-item" id="std-sys-win_poll_timeout_ms"><a class="ref-name" href="#std-sys-win_poll_timeout_ms">std.sys.win_poll_timeout_ms</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/poll.blood#L80" target="_blank" rel="noopener" title="std.sys.win_poll_timeout_ms on GitHub">std/sys/pal/win/poll.blood ↗</a></div>

```blood sig
pub fn std.sys.win_poll_timeout_ms(timeout_ns: Option<u64>) -> i32
```

Converts `timeout_ns` into the signed millisecond `INT` timeout `WSAPoll` expects:
- `None` -> `-1` (wait indefinitely)
- `Some(0)` -> `0` (non-blocking probe)
- `Some(ns > 0)` -> ceiling-rounded milliseconds clamped to `i32::MAX` (`2_147_483_647`),
  never overflowing into negative / `INFINITE` (`-1`).

<div class="ref-item" id="std-sys-win_quote_arg"><a class="ref-name" href="#std-sys-win_quote_arg">std.sys.win_quote_arg</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/win_process/argv_env.blood#L455" target="_blank" rel="noopener" title="std.sys.win_quote_arg on GitHub">std/sys/win_process/argv_env.blood ↗</a></div>

```blood sig
pub fn std.sys.win_quote_arg(arg: str) -> str
```

Quotes one command-line argument according to the exact MSVCRT `CommandLineToArgvW` rules:
- Empty arguments or arguments containing whitespace (`' '`, `'\t'`, `'\n'`, `'\x0b'`, `'\r'`)
  or `'"'` are wrapped in double quotes.
- Every `k` consecutive backslashes immediately preceding `'"'` become `2*k + 1` backslashes
  followed by `'"'`.
- Every `k` trailing backslashes before the closing `'"'` become `2*k` backslashes.
- All other backslashes are emitted verbatim.

<div class="ref-item" id="std-sys-win_read_fail_bytes"><a class="ref-name" href="#std-sys-win_read_fail_bytes">std.sys.win_read_fail_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/fs/io.blood#L10" target="_blank" rel="noopener" title="std.sys.win_read_fail_bytes on GitHub">std/sys/pal/win/fs/io.blood ↗</a></div>

```blood sig
pub fn std.sys.win_read_fail_bytes(gle: u32, got: u32) -> Option<u64>
```

Classifies a Win32 `ReadFile` failure (`ok == 0`) from `(gle, got)`:
- `ERROR_MORE_DATA (234)` with `got > 0` on a message-mode named pipe delivers those `got` bytes.
- `ERROR_BROKEN_PIPE (109)`, `ERROR_HANDLE_EOF (38)`, `ERROR_NO_DATA (232)`, and
  `ERROR_PIPE_NOT_CONNECTED (233)` report clean EOF (`0`).
- Every other error returns `None` so the caller maps `gle` via `win32_error_to_errno`.

<div class="ref-item" id="std-sys-win_resolve_alloc_bytes"><a class="ref-name" href="#std-sys-win_resolve_alloc_bytes">std.sys.win_resolve_alloc_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/fs/convert.blood#L143" target="_blank" rel="noopener" title="std.sys.win_resolve_alloc_bytes on GitHub">std/sys/pal/win/fs/convert.blood ↗</a></div>

```blood sig
pub fn std.sys.win_resolve_alloc_bytes(size: u64, alloc_bytes: u64, attrs: u32, reparse_tag: u32) -> u64
```

Resolves effective allocated bytes for `st_blocks`: preserves true NTFS `AllocationSize`
(including `0` for sparse holes, fully compressed 0-cluster files, and dehydrated cloud
placeholders) and substitutes `size` only for uncompressed, non-sparse, hydrated resident
files where NTFS reports `AllocationSize == 0`.

<div class="ref-item" id="std-sys-win_sig_timeout_ms"><a class="ref-name" href="#std-sys-win_sig_timeout_ms">std.sys.win_sig_timeout_ms</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/signals.blood#L113" target="_blank" rel="noopener" title="std.sys.win_sig_timeout_ms on GitHub">std/sys/pal/win/signals.blood ↗</a></div>

```blood sig
pub fn std.sys.win_sig_timeout_ms(timeout_ns: std.Option<u64>) -> u32
```

Converts a nanosecond wait budget to ceiling-rounded finite milliseconds clamped below
`INFINITE` (`0xFFFF_FFFF`), or `0` for `Some(0)`.

<div class="ref-item" id="std-sys-win_signal_supported"><a class="ref-name" href="#std-sys-win_signal_supported">std.sys.win_signal_supported</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/signals.blood#L90" target="_blank" rel="noopener" title="std.sys.win_signal_supported on GitHub">std/sys/pal/win/signals.blood ↗</a></div>

```blood sig
pub fn std.sys.win_signal_supported(sig: std.sys.Signal) -> bool
```

Whether `sig` is supported by Windows `SetConsoleCtrlHandler` (`Int`, `Term`, `Hup`, `Quit`).
`Usr1` and `Usr2` have no Windows console equivalent and are rejected explicitly with `ENOTSUP`.

<div class="ref-item" id="std-sys-win_sleep_ns"><a class="ref-name" href="#std-sys-win_sleep_ns">std.sys.win_sleep_ns</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/host.blood#L844" target="_blank" rel="noopener" title="std.sys.win_sleep_ns on GitHub">std/sys/pal/win/host.blood ↗</a></div>

```blood sig
pub fn std.sys.win_sleep_ns(ns: u64) needs { std.os.Libc }
```

Blocks for at least `ns` nanoseconds using the calling thread's FLS-cached high-resolution
Win32 waitable timer (`std.rt.win_fls_waitable_timer`, cleaned up automatically on thread/fiber
exit by `blood_win_fls_dtor`), beating the 15.6 ms system timer floor with zero per-sleep
handle churn. Discards the cached timer on `WAIT_FAILED` and falls back to chunked `Sleep(ms)`.

<div class="ref-item" id="std-sys-win_sort_env"><a class="ref-name" href="#std-sys-win_sort_env">std.sys.win_sort_env</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/win_process/argv_env.blood#L577" target="_blank" rel="noopener" title="std.sys.win_sort_env on GitHub">std/sys/win_process/argv_env.blood ↗</a></div>

```blood sig
pub fn std.sys.win_sort_env(entries: Vec<str>) -> Vec<str>
```

Deduplicates `entries` by ASCII case-insensitive key name (later entry wins) and returns them
sorted ASCII case-insensitively, matching Windows `CREATE_UNICODE_ENVIRONMENT` rules.

<div class="ref-item" id="std-sys-win_stat"><a class="ref-name" href="#std-sys-win_stat">std.sys.win_stat</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/fs.blood#L458" target="_blank" rel="noopener" title="std.sys.win_stat on GitHub">std/sys/pal/win/fs.blood ↗</a></div>

```blood sig
pub fn std.sys.win_stat(path: str, mut st: std.sys.CStat) needs { std.os.Libc } fails { std.os.Errno }
```

`stat` on Windows (follows symlinks).

<div class="ref-item" id="std-sys-win_stat_number"><a class="ref-name" href="#std-sys-win_stat_number">std.sys.win_stat_number</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/fs/convert.blood#L161" target="_blank" rel="noopener" title="std.sys.win_stat_number on GitHub">std/sys/pal/win/fs/convert.blood ↗</a></div>

```blood sig
pub fn std.sys.win_stat_number(st: std.sys.CStat) -> std.sys.FileId
```

<div class="ref-item" id="std-sys-win_system_trust_roots"><a class="ref-name" href="#std-sys-win_system_trust_roots">std.sys.win_system_trust_roots</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/tls_roots.blood#L1061" target="_blank" rel="noopener" title="std.sys.win_system_trust_roots on GitHub">std/sys/pal/win/tls_roots.blood ↗</a></div>

```blood sig
pub fn std.sys.win_system_trust_roots() -> std.sys.RootSource needs { std.sys.Fs } fails { std.sys.IoError }
```

Loads filtered, canonically ordered DER-encoded X.509 trust roots from the Windows `"ROOT"`
CryptoAPI certificate store (capped at `WIN_MAX_ROOT_CERTS = 4096` certificates), excluding any
certificate whose DER bytes appear in the `"Disallowed"` system store (`CURRENT_USER` or
`LOCAL_MACHINE`), as `RootSource.Der { ca_only: true }`. Every `"Disallowed"` certificate is
also returned, canonically ordered, in `denied`, so a distrusted intermediate or leaf is refused
on any path and not only as a root. Requires `std.sys.Fs` capability; fails `std.sys.IoError` on non-Windows
targets or if `crypt32.dll`, `"ROOT"`, or an existing `"Disallowed"` store cannot be opened or
enumerated.

<div class="ref-item" id="std-sys-win_timestamp_to_filetime_ticks"><a class="ref-name" href="#std-sys-win_timestamp_to_filetime_ticks">std.sys.win_timestamp_to_filetime_ticks</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/fs/convert.blood#L94" target="_blank" rel="noopener" title="std.sys.win_timestamp_to_filetime_ticks on GitHub">std/sys/pal/win/fs/convert.blood ↗</a></div>

```blood sig
pub fn std.sys.win_timestamp_to_filetime_ticks(ns: i64) -> i64
```

Converts a Unix timestamp in signed nanoseconds (matching [`std.time.Timestamp`](std-time.html#std-time-Timestamp), 1677..2262)
to a Win32 `FILETIME` tick count (100 ns intervals since 1601-01-01 UTC), flooring negative
sub-100-ns remainders to match [`std.sys.win_filetime_to_timespec`](std-sys.html#std-sys-win_filetime_to_timespec). Every `i64` nanosecond
value lies strictly after 1601-01-01 and fits in a positive `i64`.

<div class="ref-item" id="std-sys-win_tty_raw_input_mode"><a class="ref-name" href="#std-sys-win_tty_raw_input_mode">std.sys.win_tty_raw_input_mode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/host.blood#L324" target="_blank" rel="noopener" title="std.sys.win_tty_raw_input_mode on GitHub">std/sys/pal/win/host.blood ↗</a></div>

```blood sig
pub fn std.sys.win_tty_raw_input_mode(orig: u32) -> u32
```

Computes the Win32 raw console input mode from `orig` by clearing processed input, canonical
line buffering, and echo (`ENABLE_PROCESSED_INPUT | ENABLE_LINE_INPUT | ENABLE_ECHO_INPUT`)
and setting `ENABLE_VIRTUAL_TERMINAL_INPUT` so Esc, arrow, and function keys arrive as VT
sequences through `ReadConsoleW`. All other bits (including `ENABLE_QUICK_EDIT_MODE`,
`ENABLE_EXTENDED_FLAGS`, and `ENABLE_WINDOW_INPUT`) stay untouched to preserve their behavior
for `ReadConsoleW` callers in raw mode (`restore` always writes back saved `orig`).

<div class="ref-item" id="std-sys-win_validate_signals"><a class="ref-name" href="#std-sys-win_validate_signals">std.sys.win_validate_signals</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/signals.blood#L99" target="_blank" rel="noopener" title="std.sys.win_validate_signals on GitHub">std/sys/pal/win/signals.blood ↗</a></div>

```blood sig
pub fn std.sys.win_validate_signals(signals: std.Vec<std.sys.Signal>) -> u8 fails { std.sys.IoError }
```

Validates every signal in `signals` for Windows and returns its deduplicated mask, failing
`ENOTSUP` if any unsupported signal (`Usr1` or `Usr2`) is requested.

<div class="ref-item" id="std-sys-win_write_handle"><a class="ref-name" href="#std-sys-win_write_handle">std.sys.win_write_handle</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/host.blood#L278" target="_blank" rel="noopener" title="std.sys.win_write_handle on GitHub">std/sys/pal/win/host.blood ↗</a></div>

```blood sig
pub fn std.sys.win_write_handle(h: u64, bytes: [u8]) needs { std.os.Libc } fails { std.os.Errno }
```

Writes all of `bytes` directly to raw Win32 handle `h`.
Interactive consoles emit valid UTF-8 segments via surrogate-safe UTF-16 `WriteConsoleW` so
legacy console code pages never garble non-ASCII text, buffer `1..=3` trailing bytes of an
incomplete UTF-8 scalar (or 1..=2 orphaned raw bytes after a partial flush failure) until the
next `win_write_handle` console write on the same handle, and write redirected pipes/files (and
invalid or orphaned raw bytes) through chunked `WriteFile`. A pending direct-handle console tail
is preserved across writes to an unrelated redirected handle, and is discarded on a nonempty
console write to a different handle, a nonempty redirected write reusing the same handle value,
or process exit;
`stdout`, `stderr`, and direct `win_write_handle` calls each keep their own tail.

<div class="ref-item" id="std-sys-win_wsa_event_of"><a class="ref-name" href="#std-sys-win_wsa_event_of">std.sys.win_wsa_event_of</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/poll.blood#L63" target="_blank" rel="noopener" title="std.sys.win_wsa_event_of on GitHub">std/sys/pal/win/poll.blood ↗</a></div>

```blood sig
pub fn std.sys.win_wsa_event_of(token: std.sys.Token, revents: i16) -> std.sys.PollEvent
```

Translates one `WSAPoll` `revents` mask for `token` into a [`std.sys.PollEvent`](std-sys.html#std-sys-PollEvent).
`WSA_POLLHUP` reads as `readable` too (matching POSIX `epoll`/`kqueue`), and `WSA_POLLERR` /
`WSA_POLLNVAL` set `error` (and wake both read and write waiters so failed non-blocking
connects never stall).

<div class="ref-item" id="std-sys-win_wsa_events"><a class="ref-name" href="#std-sys-win_wsa_events">std.sys.win_wsa_events</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/poll.blood#L52" target="_blank" rel="noopener" title="std.sys.win_wsa_events on GitHub">std/sys/pal/win/poll.blood ↗</a></div>

```blood sig
pub fn std.sys.win_wsa_events(interest: std.sys.Interest) -> i16
```

Translates a [`std.sys.Interest`](std-sys.html#std-sys-Interest) to Winsock2 `WSAPoll` event flags (`WSA_POLLRDNORM` and/or
`WSA_POLLWRNORM`). Rejecting `InterestFlag.Edge` happens at registration/modification before calling this.

<div class="ref-item" id="std-sys-win_zone_offset"><a class="ref-name" href="#std-sys-win_zone_offset">std.sys.win_zone_offset</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/host.blood#L897" target="_blank" rel="noopener" title="std.sys.win_zone_offset on GitHub">std/sys/pal/win/host.blood ↗</a></div>

```blood sig
pub fn std.sys.win_zone_offset(t: std.time.Timestamp) -> i64 fails { std.sys.IoError }
```

Seconds east of UTC at `t` using Windows dynamic timezone rules
(`FileTimeToSystemTime` + `SystemTimeToTzSpecificLocalTimeEx` + `SystemTimeToFileTime`).

<div class="ref-item" id="std-sys-win32_error_to_errno"><a class="ref-name" href="#std-sys-win32_error_to_errno">std.sys.win32_error_to_errno</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/host.blood#L150" target="_blank" rel="noopener" title="std.sys.win32_error_to_errno on GitHub">std/sys/pal/win/host.blood ↗</a></div>

```blood sig
pub fn std.sys.win32_error_to_errno(err: u32) -> i32
```

Translates a Win32 `GetLastError()` (or Winsock `WSAGetLastError()`) code to the build
target's matching `std.os.E*` constant so Win32 PAL adapters feed the same `Errno` /
`std.sys.io_of` error pipeline as POSIX. Unmapped codes fall back to `std.os.EIO`.

<div class="ref-item" id="std-sys-write_at_non_append_fd"><a class="ref-name" href="#std-sys-write_at_non_append_fd">std.sys.write_at_non_append_fd</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/os.blood#L1163" target="_blank" rel="noopener" title="std.sys.write_at_non_append_fd on GitHub">std/sys/fs/os.blood ↗</a></div>

```blood sig
pub fn std.sys.write_at_non_append_fd(fd: std.os.Fd, at: u64, bytes: [u8]) -> u64 needs { std.sys.Fs } fails { std.sys.IoError }
```

Writes all of `bytes` to the file open as `fd` from offset `at`, as `Fs.write_at` does, but
without its per-write `fcntl(F_GETFL)` append probe on a host descriptor. The caller proves
`fd`'s *current* status flags carry no `O_APPEND`: it was opened with an [`std.sys.OpenHow`](std-sys.html#std-sys-OpenHow)
other than `Append` and nothing has set the flag since (`fcntl(F_SETFL)`). A descriptor the
active `std.sys.Fs` layer does not vouch for with `Fs.native_fd` (`MemFs`, `SimFs`, test
layers) goes through `Fs.write_at`. Fails `Invalid` past `MAX_FILE_LEN`, else the host error.

<div class="ref-item" id="std-sys-write_text"><a class="ref-name" href="#std-sys-write_text">std.sys.write_text</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs.blood#L1882" target="_blank" rel="noopener" title="std.sys.write_text on GitHub">std/sys/fs.blood ↗</a></div>

```blood sig
pub fn std.sys.write_text(path: str, text: str) needs { std.sys.Fs } fails { std.sys.IoError }
```

Atomically writes UTF-8 `text` to `path` through `std.sys.Fs.write`.

<div class="ref-item" id="std-sys-wsa_chunk_len"><a class="ref-name" href="#std-sys-wsa_chunk_len">std.sys.wsa_chunk_len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/net.blood#L134" target="_blank" rel="noopener" title="std.sys.wsa_chunk_len on GitHub">std/sys/pal/win/net.blood ↗</a></div>

```blood sig
pub fn std.sys.wsa_chunk_len(len: u64) -> i32
```

Clamps a byte length to Winsock's `INT_MAX` (`0x7FFF_FFFF`) per-call `send`/`recv` ceiling.

<div class="ref-item" id="std-sys-wsa_connect_revents_ready"><a class="ref-name" href="#std-sys-wsa_connect_revents_ready">std.sys.wsa_connect_revents_ready</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/net.blood#L129" target="_blank" rel="noopener" title="std.sys.wsa_connect_revents_ready on GitHub">std/sys/pal/win/net.blood ↗</a></div>

```blood sig
pub fn std.sys.wsa_connect_revents_ready(revents: i16) -> bool
```

Whether `WSAPoll` reported connect completion (writable, error, or hangup) in `revents`.

<div class="ref-item" id="std-sys-wsa_ensure"><a class="ref-name" href="#std-sys-wsa_ensure">std.sys.wsa_ensure</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/net.blood#L252" target="_blank" rel="noopener" title="std.sys.wsa_ensure on GitHub">std/sys/pal/win/net.blood ↗</a></div>

```blood sig
pub fn std.sys.wsa_ensure() fails { std.os.Errno }
```

Ensures Winsock 2.2 has been initialized once for this process via `WSAStartup(0x0202, ...)`,
using the atomic latch at `RtRoot[std.rt.ROOT_WSA_INIT]`.

Publishes `WSA_STATE_READY` only after `WSAStartup` returns `0` and negotiates version `2.2`.
If `WSAStartup` succeeds with a mismatched version, rolls back that reference via `WSACleanup()`
before resetting the latch; once version `2.2` is published, `WSACleanup()` is never called
before process exit.

<div class="ref-item" id="std-sys-wsa_err_to_errno"><a class="ref-name" href="#std-sys-wsa_err_to_errno">std.sys.wsa_err_to_errno</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/net.blood#L205" target="_blank" rel="noopener" title="std.sys.wsa_err_to_errno on GitHub">std/sys/pal/win/net.blood ↗</a></div>

```blood sig
pub fn std.sys.wsa_err_to_errno(wsa: i32) -> i32
```

Canonical Winsock `WSAGetLastError()` (and `SO_ERROR` / `WSAStartup`) error translation table
(forwards to [`std.rt.wsa_err_to_errno`](std-sys.html#std-rt-wsa_err_to_errno); `std.rt.win32_error_to_errno` calls
`std.rt.wsa_err_to_errno` directly for `10000..=11999`). Unmapped codes fall
back to `std.os.EIO`.

<div class="ref-item" id="std-sys-zero_stat"><a class="ref-name" href="#std-sys-zero_stat">std.sys.zero_stat</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/stat.blood#L155" target="_blank" rel="noopener" title="std.sys.zero_stat on GitHub">std/sys/fs/stat.blood ↗</a></div>

```blood sig
pub fn std.sys.zero_stat() -> std.sys.CStat
```


## Methods

<p class="ref-owner" id="of-std-os-DirFd">std.os.DirFd</p>

<div class="ref-item" id="std-os-DirFd-clear_tree"><a class="ref-name" href="#std-os-DirFd-clear_tree">std.os.DirFd.clear_tree</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/tree.blood#L415" target="_blank" rel="noopener" title="std.os.DirFd.clear_tree on GitHub">std/sys/fs/tree.blood ↗</a></div>

```blood sig
pub fn std.os.DirFd.clear_tree(dir: std.os.DirFd) needs { std.os.Libc } fails { std.os.Errno }
```

Removes every entry inside the already-open directory `dir` via descriptor-relative
`openat(O_NOFOLLOW)` / `unlinkat` without reopening `dir` by path and without following
symlinks. Scans through a fresh handle opened relative to `dir` (`"."`) so `dir`'s own
directory cursor stays untouched and callers can invoke `clear_tree` after `list_dir` or
repeatedly on the same `DirFd`. Leaves `dir` itself open and empty.


## Constants

<div class="ref-item" id="std-os-F_BARRIERFSYNC"><a class="ref-name" href="#std-os-F_BARRIERFSYNC">std.os.F_BARRIERFSYNC</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/os.blood#L70" target="_blank" rel="noopener" title="std.os.F_BARRIERFSYNC on GitHub">std/sys/fs/os.blood ↗</a></div>

```blood sig
pub const std.os.F_BARRIERFSYNC: i32
```

Darwin's `fcntl` command that orders a file's data blocks without the drive-cache flush
`F_FULLFSYNC` does: the ordered half of `std.os.sync_as` there.

<div class="ref-item" id="std-os-F_FULLFSYNC"><a class="ref-name" href="#std-os-F_FULLFSYNC">std.os.F_FULLFSYNC</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/os.blood#L67" target="_blank" rel="noopener" title="std.os.F_FULLFSYNC on GitHub">std/sys/fs/os.blood ↗</a></div>

```blood sig
pub const std.os.F_FULLFSYNC: i32
```

<div class="ref-item" id="std-os-F_GETFL"><a class="ref-name" href="#std-os-F_GETFL">std.os.F_GETFL</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/os.blood#L65" target="_blank" rel="noopener" title="std.os.F_GETFL on GitHub">std/sys/fs/os.blood ↗</a></div>

```blood sig
pub const std.os.F_GETFL: i32
```

<div class="ref-item" id="std-os-F_OFD_GETLK"><a class="ref-name" href="#std-os-F_OFD_GETLK">std.os.F_OFD_GETLK</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/os.blood#L620" target="_blank" rel="noopener" title="std.os.F_OFD_GETLK on GitHub">std/sys/fs/os.blood ↗</a></div>

```blood sig
pub const std.os.F_OFD_GETLK: i32
```

Open File Description (`OFD`) advisory byte-range lock `fcntl` commands and lock types
(`<fcntl.h>` on Linux 3.15+, `<sys/fcntl.h>` on Darwin 10.12+). Unlike legacy `F_SETLK`,
OFD locks belong to the open file description rather than `(pid, inode)`, so closing a
second descriptor to the same inode in the same process never strips locks held on `fd`,
while interoperating in the kernel VFS lock table with foreign processes' `F_SETLK`.

<div class="ref-item" id="std-os-F_OFD_SETLK"><a class="ref-name" href="#std-os-F_OFD_SETLK">std.os.F_OFD_SETLK</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/os.blood#L621" target="_blank" rel="noopener" title="std.os.F_OFD_SETLK on GitHub">std/sys/fs/os.blood ↗</a></div>

```blood sig
pub const std.os.F_OFD_SETLK: i32
```

<div class="ref-item" id="std-os-F_PREALLOCATE"><a class="ref-name" href="#std-os-F_PREALLOCATE">std.os.F_PREALLOCATE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/os.blood#L72" target="_blank" rel="noopener" title="std.os.F_PREALLOCATE on GitHub">std/sys/fs/os.blood ↗</a></div>

```blood sig
pub const std.os.F_PREALLOCATE: i32
```

Darwin's `fcntl` command that preallocates backing storage (`<sys/fcntl.h>`).

<div class="ref-item" id="std-os-F_RDLCK"><a class="ref-name" href="#std-os-F_RDLCK">std.os.F_RDLCK</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/os.blood#L622" target="_blank" rel="noopener" title="std.os.F_RDLCK on GitHub">std/sys/fs/os.blood ↗</a></div>

```blood sig
pub const std.os.F_RDLCK: i32
```

<div class="ref-item" id="std-os-F_SETFD"><a class="ref-name" href="#std-os-F_SETFD">std.os.F_SETFD</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/os.blood#L63" target="_blank" rel="noopener" title="std.os.F_SETFD on GitHub">std/sys/fs/os.blood ↗</a></div>

```blood sig
pub const std.os.F_SETFD: i32
```

`fcntl` commands for reading and setting a descriptor's flags, the `FD_CLOEXEC` flag
`F_SETFD` sets on one, and one that flushes a file through the drive's own write cache.

<div class="ref-item" id="std-os-F_SETFL"><a class="ref-name" href="#std-os-F_SETFL">std.os.F_SETFL</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/os.blood#L66" target="_blank" rel="noopener" title="std.os.F_SETFL on GitHub">std/sys/fs/os.blood ↗</a></div>

```blood sig
pub const std.os.F_SETFL: i32
```

<div class="ref-item" id="std-os-F_UNLCK"><a class="ref-name" href="#std-os-F_UNLCK">std.os.F_UNLCK</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/os.blood#L624" target="_blank" rel="noopener" title="std.os.F_UNLCK on GitHub">std/sys/fs/os.blood ↗</a></div>

```blood sig
pub const std.os.F_UNLCK: i32
```

<div class="ref-item" id="std-os-F_WRLCK"><a class="ref-name" href="#std-os-F_WRLCK">std.os.F_WRLCK</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/os.blood#L623" target="_blank" rel="noopener" title="std.os.F_WRLCK on GitHub">std/sys/fs/os.blood ↗</a></div>

```blood sig
pub const std.os.F_WRLCK: i32
```

<div class="ref-item" id="std-os-FD_CLOEXEC"><a class="ref-name" href="#std-os-FD_CLOEXEC">std.os.FD_CLOEXEC</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/os.blood#L64" target="_blank" rel="noopener" title="std.os.FD_CLOEXEC on GitHub">std/sys/fs/os.blood ↗</a></div>

```blood sig
pub const std.os.FD_CLOEXEC: i32
```

<div class="ref-item" id="std-os-IO_MAX"><a class="ref-name" href="#std-os-IO_MAX">std.os.IO_MAX</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/os.blood#L173" target="_blank" rel="noopener" title="std.os.IO_MAX on GitHub">std/sys/fs/os.blood ↗</a></div>

```blood sig
pub const std.os.IO_MAX: u64
```

The most bytes one `read` or `write` call asks for: macOS rejects counts over `INT_MAX`
and Linux caps one call at `0x7ffff000`, so bigger transfers go in chunks.

<div class="ref-item" id="std-os-LOCK_EX"><a class="ref-name" href="#std-os-LOCK_EX">std.os.LOCK_EX</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/os.blood#L79" target="_blank" rel="noopener" title="std.os.LOCK_EX on GitHub">std/sys/fs/os.blood ↗</a></div>

```blood sig
pub const std.os.LOCK_EX: i32
```

<div class="ref-item" id="std-os-LOCK_NB"><a class="ref-name" href="#std-os-LOCK_NB">std.os.LOCK_NB</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/os.blood#L80" target="_blank" rel="noopener" title="std.os.LOCK_NB on GitHub">std/sys/fs/os.blood ↗</a></div>

```blood sig
pub const std.os.LOCK_NB: i32
```

<div class="ref-item" id="std-os-LOCK_SH"><a class="ref-name" href="#std-os-LOCK_SH">std.os.LOCK_SH</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/os.blood#L78" target="_blank" rel="noopener" title="std.os.LOCK_SH on GitHub">std/sys/fs/os.blood ↗</a></div>

```blood sig
pub const std.os.LOCK_SH: i32
```

`flock` operations, the same four values on Darwin and Linux.

<div class="ref-item" id="std-os-LOCK_UN"><a class="ref-name" href="#std-os-LOCK_UN">std.os.LOCK_UN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/os.blood#L81" target="_blank" rel="noopener" title="std.os.LOCK_UN on GitHub">std/sys/fs/os.blood ↗</a></div>

```blood sig
pub const std.os.LOCK_UN: i32
```

<div class="ref-item" id="std-os-O_APPEND"><a class="ref-name" href="#std-os-O_APPEND">std.os.O_APPEND</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/os.blood#L53" target="_blank" rel="noopener" title="std.os.O_APPEND on GitHub">std/sys/fs/os.blood ↗</a></div>

```blood sig
pub const std.os.O_APPEND: i32
```

<div class="ref-item" id="std-os-O_CLOEXEC"><a class="ref-name" href="#std-os-O_CLOEXEC">std.os.O_CLOEXEC</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/os.blood#L57" target="_blank" rel="noopener" title="std.os.O_CLOEXEC on GitHub">std/sys/fs/os.blood ↗</a></div>

```blood sig
pub const std.os.O_CLOEXEC: i32
```

<div class="ref-item" id="std-os-O_CREAT"><a class="ref-name" href="#std-os-O_CREAT">std.os.O_CREAT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/os.blood#L54" target="_blank" rel="noopener" title="std.os.O_CREAT on GitHub">std/sys/fs/os.blood ↗</a></div>

```blood sig
pub const std.os.O_CREAT: i32
```

<div class="ref-item" id="std-os-O_EXCL"><a class="ref-name" href="#std-os-O_EXCL">std.os.O_EXCL</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/os.blood#L56" target="_blank" rel="noopener" title="std.os.O_EXCL on GitHub">std/sys/fs/os.blood ↗</a></div>

```blood sig
pub const std.os.O_EXCL: i32
```

<div class="ref-item" id="std-os-O_EXLOCK"><a class="ref-name" href="#std-os-O_EXLOCK">std.os.O_EXLOCK</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/os.blood#L59" target="_blank" rel="noopener" title="std.os.O_EXLOCK on GitHub">std/sys/fs/os.blood ↗</a></div>

```blood sig
pub const std.os.O_EXLOCK: i32
```

Darwin's `open` flag that takes `flock(LOCK_EX)` on the file as it opens it.

<div class="ref-item" id="std-os-O_NONBLOCK"><a class="ref-name" href="#std-os-O_NONBLOCK">std.os.O_NONBLOCK</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/os.blood#L52" target="_blank" rel="noopener" title="std.os.O_NONBLOCK on GitHub">std/sys/fs/os.blood ↗</a></div>

```blood sig
pub const std.os.O_NONBLOCK: i32
```

<div class="ref-item" id="std-os-O_RDONLY"><a class="ref-name" href="#std-os-O_RDONLY">std.os.O_RDONLY</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/os.blood#L49" target="_blank" rel="noopener" title="std.os.O_RDONLY on GitHub">std/sys/fs/os.blood ↗</a></div>

```blood sig
pub const std.os.O_RDONLY: i32
```

Constants for the calls below: one value where Darwin and Linux agree, else chosen by
`std.os.linux()`.

`open` flags (`<fcntl.h>`).

<div class="ref-item" id="std-os-O_RDWR"><a class="ref-name" href="#std-os-O_RDWR">std.os.O_RDWR</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/os.blood#L51" target="_blank" rel="noopener" title="std.os.O_RDWR on GitHub">std/sys/fs/os.blood ↗</a></div>

```blood sig
pub const std.os.O_RDWR: i32
```

<div class="ref-item" id="std-os-O_TRUNC"><a class="ref-name" href="#std-os-O_TRUNC">std.os.O_TRUNC</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/os.blood#L55" target="_blank" rel="noopener" title="std.os.O_TRUNC on GitHub">std/sys/fs/os.blood ↗</a></div>

```blood sig
pub const std.os.O_TRUNC: i32
```

<div class="ref-item" id="std-os-O_WRONLY"><a class="ref-name" href="#std-os-O_WRONLY">std.os.O_WRONLY</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/os.blood#L50" target="_blank" rel="noopener" title="std.os.O_WRONLY on GitHub">std/sys/fs/os.blood ↗</a></div>

```blood sig
pub const std.os.O_WRONLY: i32
```

<div class="ref-item" id="std-os-RENAME_EXCHANGE"><a class="ref-name" href="#std-os-RENAME_EXCHANGE">std.os.RENAME_EXCHANGE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/os.blood#L87" target="_blank" rel="noopener" title="std.os.RENAME_EXCHANGE on GitHub">std/sys/fs/os.blood ↗</a></div>

```blood sig
pub const std.os.RENAME_EXCHANGE: u32
```

Linux `renameat2(2)` flag that atomically exchanges two existing entries (`<linux/fs.h>`).

<div class="ref-item" id="std-os-RENAME_EXCL"><a class="ref-name" href="#std-os-RENAME_EXCL">std.os.RENAME_EXCL</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/os.blood#L93" target="_blank" rel="noopener" title="std.os.RENAME_EXCL on GitHub">std/sys/fs/os.blood ↗</a></div>

```blood sig
pub const std.os.RENAME_EXCL: u32
```

Darwin `renamex_np(2)` / `renameatx_np(2)` flag that fails `EEXIST` instead of replacing an
existing target (`<sys/stdio.h>`).

<div class="ref-item" id="std-os-RENAME_NOREPLACE"><a class="ref-name" href="#std-os-RENAME_NOREPLACE">std.os.RENAME_NOREPLACE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/os.blood#L85" target="_blank" rel="noopener" title="std.os.RENAME_NOREPLACE on GitHub">std/sys/fs/os.blood ↗</a></div>

```blood sig
pub const std.os.RENAME_NOREPLACE: u32
```

Linux `renameat2(2)` flag that fails `EEXIST` instead of replacing an existing target
(`<linux/fs.h>`).

<div class="ref-item" id="std-os-RENAME_SWAP"><a class="ref-name" href="#std-os-RENAME_SWAP">std.os.RENAME_SWAP</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/os.blood#L90" target="_blank" rel="noopener" title="std.os.RENAME_SWAP on GitHub">std/sys/fs/os.blood ↗</a></div>

```blood sig
pub const std.os.RENAME_SWAP: u32
```

Darwin `renamex_np(2)` / `renameatx_np(2)` flag that atomically exchanges two existing entries
(`<sys/stdio.h>`).

<div class="ref-item" id="std-os-SELF_BUF_LEN"><a class="ref-name" href="#std-os-SELF_BUF_LEN">std.os.SELF_BUF_LEN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/os.blood#L1199" target="_blank" rel="noopener" title="std.os.SELF_BUF_LEN on GitHub">std/sys/fs/os.blood ↗</a></div>

```blood sig
pub const std.os.SELF_BUF_LEN: u32
```

The bytes `std.os.SelfBuf` holds — the count `_NSGetExecutablePath` is offered. The call
writes no length back on success, so the path ends at the buffer's first NUL.

<div class="ref-item" id="std-os-TCSADRAIN"><a class="ref-name" href="#std-os-TCSADRAIN">std.os.TCSADRAIN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/host.blood#L584" target="_blank" rel="noopener" title="std.os.TCSADRAIN on GitHub">std/sys/host.blood ↗</a></div>

```blood sig
pub const std.os.TCSADRAIN: i32
```

<div class="ref-item" id="std-os-TCSAFLUSH"><a class="ref-name" href="#std-os-TCSAFLUSH">std.os.TCSAFLUSH</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/host.blood#L586" target="_blank" rel="noopener" title="std.os.TCSAFLUSH on GitHub">std/sys/host.blood ↗</a></div>

```blood sig
pub const std.os.TCSAFLUSH: i32
```

`tcsetattr`'s "after the output drains, dropping unread input", the same on both.

<div class="ref-item" id="std-os-TCSANOW"><a class="ref-name" href="#std-os-TCSANOW">std.os.TCSANOW</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/host.blood#L583" target="_blank" rel="noopener" title="std.os.TCSANOW on GitHub">std/sys/host.blood ↗</a></div>

```blood sig
pub const std.os.TCSANOW: i32
```

`tcsetattr`'s timing selectors, identical on Linux and Darwin.

<div class="ref-item" id="std-os-TIOCGWINSZ"><a class="ref-name" href="#std-os-TIOCGWINSZ">std.os.TIOCGWINSZ</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/host.blood#L581" target="_blank" rel="noopener" title="std.os.TIOCGWINSZ on GitHub">std/sys/host.blood ↗</a></div>

```blood sig
pub const std.os.TIOCGWINSZ: u64
```

`TIOCGWINSZ`: Darwin's `_IOR('t', 104, struct winsize)`, Linux's `0x5413`.

<div class="ref-item" id="std-rt-CLOTMON_FD_MAX"><a class="ref-name" href="#std-rt-CLOTMON_FD_MAX">std.rt.CLOTMON_FD_MAX</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/clotmon.blood#L37" target="_blank" rel="noopener" title="std.rt.CLOTMON_FD_MAX on GitHub">std/sys/clotmon.blood ↗</a></div>

```blood sig
const std.rt.CLOTMON_FD_MAX: u64
```

<div class="ref-item" id="std-rt-CLOTMON_KEEPALIVE_BASE_NS"><a class="ref-name" href="#std-rt-CLOTMON_KEEPALIVE_BASE_NS">std.rt.CLOTMON_KEEPALIVE_BASE_NS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/clotmon.blood#L34" target="_blank" rel="noopener" title="std.rt.CLOTMON_KEEPALIVE_BASE_NS on GitHub">std/sys/clotmon.blood ↗</a></div>

```blood sig
pub const CLOTMON_KEEPALIVE_BASE_NS: u64
```

Baseline idle carrier trim at zero memory pressure: 5 s.

<div class="ref-item" id="std-rt-CLOTMON_PRESSURE_FULL_BP"><a class="ref-name" href="#std-rt-CLOTMON_PRESSURE_FULL_BP">std.rt.CLOTMON_PRESSURE_FULL_BP</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/clotmon.blood#L36" target="_blank" rel="noopener" title="std.rt.CLOTMON_PRESSURE_FULL_BP on GitHub">std/sys/clotmon.blood ↗</a></div>

```blood sig
const std.rt.CLOTMON_PRESSURE_FULL_BP: u64
```

<div class="ref-item" id="std-rt-CLOTMON_SLEEP_BASE_NS"><a class="ref-name" href="#std-rt-CLOTMON_SLEEP_BASE_NS">std.rt.CLOTMON_SLEEP_BASE_NS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/clotmon.blood#L28" target="_blank" rel="noopener" title="std.rt.CLOTMON_SLEEP_BASE_NS on GitHub">std/sys/clotmon.blood ↗</a></div>

```blood sig
pub const CLOTMON_SLEEP_BASE_NS: u64
```

Base monitor sleep while work is queued: 20 us.

<div class="ref-item" id="std-rt-CLOTMON_SLEEP_MAX_NS"><a class="ref-name" href="#std-rt-CLOTMON_SLEEP_MAX_NS">std.rt.CLOTMON_SLEEP_MAX_NS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/clotmon.blood#L30" target="_blank" rel="noopener" title="std.rt.CLOTMON_SLEEP_MAX_NS on GitHub">std/sys/clotmon.blood ↗</a></div>

```blood sig
pub const CLOTMON_SLEEP_MAX_NS: u64
```

Maximum idle monitor sleep: 10 ms (well below the 230 ms controller epoch).

<div class="ref-item" id="std-rt-CLOTMON_STARVATION_NS"><a class="ref-name" href="#std-rt-CLOTMON_STARVATION_NS">std.rt.CLOTMON_STARVATION_NS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/clotmon.blood#L32" target="_blank" rel="noopener" title="std.rt.CLOTMON_STARVATION_NS on GitHub">std/sys/clotmon.blood ↗</a></div>

```blood sig
pub const CLOTMON_STARVATION_NS: u64
```

Queued work with no completion this long emits a starvation wake: 1 s.

<div class="ref-item" id="std-rt-CTL_CFS_SCALE"><a class="ref-name" href="#std-rt-CTL_CFS_SCALE">std.rt.CTL_CFS_SCALE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/width_ctl.blood#L41" target="_blank" rel="noopener" title="std.rt.CTL_CFS_SCALE on GitHub">std/sys/width_ctl.blood ↗</a></div>

```blood sig
const std.rt.CTL_CFS_SCALE: u64
```

Microseconds-to-normalized-units multiplier (`1000 * CTL_CFS_UNIT`).

<div class="ref-item" id="std-rt-CTL_CFS_UNIT"><a class="ref-name" href="#std-rt-CTL_CFS_UNIT">std.rt.CTL_CFS_UNIT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/width_ctl.blood#L38" target="_blank" rel="noopener" title="std.rt.CTL_CFS_UNIT on GitHub">std/sys/width_ctl.blood ↗</a></div>

```blood sig
const std.rt.CTL_CFS_UNIT: u64
```

Normalized CFS fallback unit: one period throttled right at the excess threshold.

<div class="ref-item" id="std-rt-CTL_FALLBACK_PERIOD_US"><a class="ref-name" href="#std-rt-CTL_FALLBACK_PERIOD_US">std.rt.CTL_FALLBACK_PERIOD_US</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/width_ctl.blood#L35" target="_blank" rel="noopener" title="std.rt.CTL_FALLBACK_PERIOD_US on GitHub">std/sys/width_ctl.blood ↗</a></div>

```blood sig
const std.rt.CTL_FALLBACK_PERIOD_US: u64
```

The CFS period used by the wall-time fallback when a snapshot names none (100 ms).

<div class="ref-item" id="std-rt-CTL_PROBE_BACKOFF_MAX"><a class="ref-name" href="#std-rt-CTL_PROBE_BACKOFF_MAX">std.rt.CTL_PROBE_BACKOFF_MAX</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/width_ctl.blood#L57" target="_blank" rel="noopener" title="std.rt.CTL_PROBE_BACKOFF_MAX on GitHub">std/sys/width_ctl.blood ↗</a></div>

```blood sig
const std.rt.CTL_PROBE_BACKOFF_MAX: u32
```

Maximum shift applied to `cooldown_epochs` on consecutive rejected probes (`1..=16x`).

<div class="ref-item" id="std-rt-CTL_PROBE_BUSY_PM"><a class="ref-name" href="#std-rt-CTL_PROBE_BUSY_PM">std.rt.CTL_PROBE_BUSY_PM</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/width_ctl.blood#L44" target="_blank" rel="noopener" title="std.rt.CTL_PROBE_BUSY_PM on GitHub">std/sys/width_ctl.blood ↗</a></div>

```blood sig
const std.rt.CTL_PROBE_BUSY_PM: u64
```

Per-slot CPU occupancy (per mille) a probe needs: the slots must be busy.

<div class="ref-item" id="std-rt-CTL_SEED_FALLBACK"><a class="ref-name" href="#std-rt-CTL_SEED_FALLBACK">std.rt.CTL_SEED_FALLBACK</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/width_ctl.blood#L54" target="_blank" rel="noopener" title="std.rt.CTL_SEED_FALLBACK on GitHub">std/sys/width_ctl.blood ↗</a></div>

```blood sig
const std.rt.CTL_SEED_FALLBACK: u64
```

The xorshift seed used when the caller passes `0`.

<div class="ref-item" id="std-rt-CTL_SUSTAIN_EPOCHS"><a class="ref-name" href="#std-rt-CTL_SUSTAIN_EPOCHS">std.rt.CTL_SUSTAIN_EPOCHS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/width_ctl.blood#L32" target="_blank" rel="noopener" title="std.rt.CTL_SUSTAIN_EPOCHS on GitHub">std/sys/width_ctl.blood ↗</a></div>

```blood sig
const std.rt.CTL_SUSTAIN_EPOCHS: u32
```

Consecutive contended epochs before the target sheds.

<div class="ref-item" id="std-rt-CTL_USED_PM_MAX"><a class="ref-name" href="#std-rt-CTL_USED_PM_MAX">std.rt.CTL_USED_PM_MAX</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/width_ctl.blood#L51" target="_blank" rel="noopener" title="std.rt.CTL_USED_PM_MAX on GitHub">std/sys/width_ctl.blood ↗</a></div>

```blood sig
const std.rt.CTL_USED_PM_MAX: u64
```

The largest per-epoch CPU use (milli-CPUs) the controller reasons about; larger deltas
(a clock jump or a scripted overflow) saturate here so no product overflows.

<div class="ref-item" id="std-rt-CTL_WAKE_LAG_IDLE_PM"><a class="ref-name" href="#std-rt-CTL_WAKE_LAG_IDLE_PM">std.rt.CTL_WAKE_LAG_IDLE_PM</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/width_ctl.blood#L47" target="_blank" rel="noopener" title="std.rt.CTL_WAKE_LAG_IDLE_PM on GitHub">std/sys/width_ctl.blood ↗</a></div>

```blood sig
const std.rt.CTL_WAKE_LAG_IDLE_PM: u64
```

Per-slot CPU occupancy (per mille) under which wake lag reads as host contention.

<div class="ref-item" id="std-rt-WIN_LOAD_LIBRARY_SEARCH_SYSTEM32"><a class="ref-name" href="#std-rt-WIN_LOAD_LIBRARY_SEARCH_SYSTEM32">std.rt.WIN_LOAD_LIBRARY_SEARCH_SYSTEM32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/kernel.blood#L26" target="_blank" rel="noopener" title="std.rt.WIN_LOAD_LIBRARY_SEARCH_SYSTEM32 on GitHub">std/sys/pal/win/kernel.blood ↗</a></div>

```blood sig
pub const WIN_LOAD_LIBRARY_SEARCH_SYSTEM32: u32
```

`LoadLibraryExW` flag restricting lookup strictly to `%SystemRoot%\System32` (prevents DLL
search-order hijacking / planting for system DLLs).

<div class="ref-item" id="std-sys-BATCH_GUARD_BEAT_US"><a class="ref-name" href="#std-sys-BATCH_GUARD_BEAT_US">std.sys.BATCH_GUARD_BEAT_US</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/process.blood#L156" target="_blank" rel="noopener" title="std.sys.BATCH_GUARD_BEAT_US on GitHub">std/sys/process.blood ↗</a></div>

```blood sig
pub const std.sys.BATCH_GUARD_BEAT_US: i32
```

How long a batch step with no stream left sleeps: the same beat a held-back guard is seen at.

<div class="ref-item" id="std-sys-BATCH_GUARD_BITS"><a class="ref-name" href="#std-sys-BATCH_GUARD_BITS">std.sys.BATCH_GUARD_BITS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/process.blood#L153" target="_blank" rel="noopener" title="std.sys.BATCH_GUARD_BITS on GitHub">std/sys/process.blood ↗</a></div>

```blood sig
pub const std.sys.BATCH_GUARD_BITS: u64
```

The signals a batch holds back while its children run, as `SigSet` bits: `SIGHUP` (1),
`SIGINT` (2) and `SIGTERM` (15), the same numbers on Darwin and Linux.

<div class="ref-item" id="std-sys-CLD_DUMPED"><a class="ref-name" href="#std-sys-CLD_DUMPED">std.sys.CLD_DUMPED</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/process.blood#L239" target="_blank" rel="noopener" title="std.sys.CLD_DUMPED on GitHub">std/sys/process.blood ↗</a></div>

```blood sig
pub const std.sys.CLD_DUMPED: i32
```

<div class="ref-item" id="std-sys-CLD_EXITED"><a class="ref-name" href="#std-sys-CLD_EXITED">std.sys.CLD_EXITED</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/process.blood#L237" target="_blank" rel="noopener" title="std.sys.CLD_EXITED on GitHub">std/sys/process.blood ↗</a></div>

```blood sig
pub const std.sys.CLD_EXITED: i32
```

`siginfo_t.si_code` values reported for `SIGCHLD` termination, identical on Linux and Darwin.

<div class="ref-item" id="std-sys-CLD_KILLED"><a class="ref-name" href="#std-sys-CLD_KILLED">std.sys.CLD_KILLED</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/process.blood#L238" target="_blank" rel="noopener" title="std.sys.CLD_KILLED on GitHub">std/sys/process.blood ↗</a></div>

```blood sig
pub const std.sys.CLD_KILLED: i32
```

<div class="ref-item" id="std-sys-CLOSED_QUEUE"><a class="ref-name" href="#std-sys-CLOSED_QUEUE">std.sys.CLOSED_QUEUE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/poll.blood#L270" target="_blank" rel="noopener" title="std.sys.CLOSED_QUEUE on GitHub">std/sys/poll.blood ↗</a></div>

```blood sig
pub const std.sys.CLOSED_QUEUE: i32
```

`Poller.fd` once `close` has taken the queue back. Every op refuses it, so a handle used
twice over after its close fails instead of writing to a descriptor the process has since
reused.

<div class="ref-item" id="std-sys-COPY_CHUNK"><a class="ref-name" href="#std-sys-COPY_CHUNK">std.sys.COPY_CHUNK</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs.blood#L336" target="_blank" rel="noopener" title="std.sys.COPY_CHUNK on GitHub">std/sys/fs.blood ↗</a></div>

```blood sig
pub const std.sys.COPY_CHUNK: u64
```

How many bytes `std.sys.Fs.copy_file` moves per read and write when it streams a file: one
fixed buffer, so the memory a copy costs never follows the file's size.

<div class="ref-item" id="std-sys-DNS_MAX_HOST_LEN"><a class="ref-name" href="#std-sys-DNS_MAX_HOST_LEN">std.sys.DNS_MAX_HOST_LEN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/dns.blood#L11" target="_blank" rel="noopener" title="std.sys.DNS_MAX_HOST_LEN on GitHub">std/sys/dns.blood ↗</a></div>

```blood sig
pub const std.sys.DNS_MAX_HOST_LEN: u64
```

Maximum length of a DNS hostname in bytes (RFC 1035 §2.3.4).

<div class="ref-item" id="std-sys-EAI_AGAIN"><a class="ref-name" href="#std-sys-EAI_AGAIN">std.sys.EAI_AGAIN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/dns.blood#L86" target="_blank" rel="noopener" title="std.sys.EAI_AGAIN on GitHub">std/sys/dns.blood ↗</a></div>

```blood sig
pub const std.sys.EAI_AGAIN: i32
```

<div class="ref-item" id="std-sys-EAI_BADFLAGS"><a class="ref-name" href="#std-sys-EAI_BADFLAGS">std.sys.EAI_BADFLAGS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/dns.blood#L84" target="_blank" rel="noopener" title="std.sys.EAI_BADFLAGS on GitHub">std/sys/dns.blood ↗</a></div>

```blood sig
pub const std.sys.EAI_BADFLAGS: i32
```

`getaddrinfo` error codes (`<netdb.h>` / `<ws2tcpip.h>`): negative under Linux glibc, small
positive values on Darwin, Winsock error codes on Windows.

<div class="ref-item" id="std-sys-EAI_FAIL"><a class="ref-name" href="#std-sys-EAI_FAIL">std.sys.EAI_FAIL</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/dns.blood#L87" target="_blank" rel="noopener" title="std.sys.EAI_FAIL on GitHub">std/sys/dns.blood ↗</a></div>

```blood sig
pub const std.sys.EAI_FAIL: i32
```

<div class="ref-item" id="std-sys-EAI_FAMILY"><a class="ref-name" href="#std-sys-EAI_FAMILY">std.sys.EAI_FAMILY</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/dns.blood#L89" target="_blank" rel="noopener" title="std.sys.EAI_FAMILY on GitHub">std/sys/dns.blood ↗</a></div>

```blood sig
pub const std.sys.EAI_FAMILY: i32
```

<div class="ref-item" id="std-sys-EAI_MEMORY"><a class="ref-name" href="#std-sys-EAI_MEMORY">std.sys.EAI_MEMORY</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/dns.blood#L92" target="_blank" rel="noopener" title="std.sys.EAI_MEMORY on GitHub">std/sys/dns.blood ↗</a></div>

```blood sig
pub const std.sys.EAI_MEMORY: i32
```

<div class="ref-item" id="std-sys-EAI_NODATA"><a class="ref-name" href="#std-sys-EAI_NODATA">std.sys.EAI_NODATA</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/dns.blood#L88" target="_blank" rel="noopener" title="std.sys.EAI_NODATA on GitHub">std/sys/dns.blood ↗</a></div>

```blood sig
pub const std.sys.EAI_NODATA: i32
```

<div class="ref-item" id="std-sys-EAI_NONAME"><a class="ref-name" href="#std-sys-EAI_NONAME">std.sys.EAI_NONAME</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/dns.blood#L85" target="_blank" rel="noopener" title="std.sys.EAI_NONAME on GitHub">std/sys/dns.blood ↗</a></div>

```blood sig
pub const std.sys.EAI_NONAME: i32
```

<div class="ref-item" id="std-sys-EAI_OVERFLOW"><a class="ref-name" href="#std-sys-EAI_OVERFLOW">std.sys.EAI_OVERFLOW</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/dns.blood#L94" target="_blank" rel="noopener" title="std.sys.EAI_OVERFLOW on GitHub">std/sys/dns.blood ↗</a></div>

```blood sig
pub const std.sys.EAI_OVERFLOW: i32
```

<div class="ref-item" id="std-sys-EAI_SERVICE"><a class="ref-name" href="#std-sys-EAI_SERVICE">std.sys.EAI_SERVICE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/dns.blood#L91" target="_blank" rel="noopener" title="std.sys.EAI_SERVICE on GitHub">std/sys/dns.blood ↗</a></div>

```blood sig
pub const std.sys.EAI_SERVICE: i32
```

<div class="ref-item" id="std-sys-EAI_SOCKTYPE"><a class="ref-name" href="#std-sys-EAI_SOCKTYPE">std.sys.EAI_SOCKTYPE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/dns.blood#L90" target="_blank" rel="noopener" title="std.sys.EAI_SOCKTYPE on GitHub">std/sys/dns.blood ↗</a></div>

```blood sig
pub const std.sys.EAI_SOCKTYPE: i32
```

<div class="ref-item" id="std-sys-EAI_SYSTEM"><a class="ref-name" href="#std-sys-EAI_SYSTEM">std.sys.EAI_SYSTEM</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/dns.blood#L93" target="_blank" rel="noopener" title="std.sys.EAI_SYSTEM on GitHub">std/sys/dns.blood ↗</a></div>

```blood sig
pub const std.sys.EAI_SYSTEM: i32
```

<div class="ref-item" id="std-sys-Ipv4Addr-LOCALHOST"><a class="ref-name" href="#std-sys-Ipv4Addr-LOCALHOST">std.sys.Ipv4Addr.LOCALHOST</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/ip.blood#L19" target="_blank" rel="noopener" title="std.sys.Ipv4Addr.LOCALHOST on GitHub">std/sys/ip.blood ↗</a></div>

```blood sig
pub const std.sys.Ipv4Addr.LOCALHOST: std.sys.Ipv4Addr
```

The IPv4 loopback address (`127.0.0.1`).

<div class="ref-item" id="std-sys-Ipv4Addr-UNSPECIFIED"><a class="ref-name" href="#std-sys-Ipv4Addr-UNSPECIFIED">std.sys.Ipv4Addr.UNSPECIFIED</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/ip.blood#L22" target="_blank" rel="noopener" title="std.sys.Ipv4Addr.UNSPECIFIED on GitHub">std/sys/ip.blood ↗</a></div>

```blood sig
pub const std.sys.Ipv4Addr.UNSPECIFIED: std.sys.Ipv4Addr
```

The IPv4 unspecified address (`0.0.0.0`).

<div class="ref-item" id="std-sys-Ipv6Addr-LOCALHOST"><a class="ref-name" href="#std-sys-Ipv6Addr-LOCALHOST">std.sys.Ipv6Addr.LOCALHOST</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/ip.blood#L33" target="_blank" rel="noopener" title="std.sys.Ipv6Addr.LOCALHOST on GitHub">std/sys/ip.blood ↗</a></div>

```blood sig
pub const std.sys.Ipv6Addr.LOCALHOST: std.sys.Ipv6Addr
```

The IPv6 loopback address (`::1`).

<div class="ref-item" id="std-sys-Ipv6Addr-UNSPECIFIED"><a class="ref-name" href="#std-sys-Ipv6Addr-UNSPECIFIED">std.sys.Ipv6Addr.UNSPECIFIED</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/ip.blood#L36" target="_blank" rel="noopener" title="std.sys.Ipv6Addr.UNSPECIFIED on GitHub">std/sys/ip.blood ↗</a></div>

```blood sig
pub const std.sys.Ipv6Addr.UNSPECIFIED: std.sys.Ipv6Addr
```

The IPv6 unspecified address (`::`).

<div class="ref-item" id="std-sys-MAX_CAPTURE_BYTES"><a class="ref-name" href="#std-sys-MAX_CAPTURE_BYTES">std.sys.MAX_CAPTURE_BYTES</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/process.blood#L125" target="_blank" rel="noopener" title="std.sys.MAX_CAPTURE_BYTES on GitHub">std/sys/process.blood ↗</a></div>

```blood sig
pub const std.sys.MAX_CAPTURE_BYTES: u64
```

Default maximum bytes captured per child stream (`stdout` and `stderr` independently: 128 MiB
each), large enough for legitimate compiler/benchmark outputs while stopping runaway children
(e.g. `yes`) from exhausting host RAM. Exceeding this fails `IoError` with `EFBIG` (27).

<div class="ref-item" id="std-sys-MAX_FILE_LEN"><a class="ref-name" href="#std-sys-MAX_FILE_LEN">std.sys.MAX_FILE_LEN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs.blood#L332" target="_blank" rel="noopener" title="std.sys.MAX_FILE_LEN on GitHub">std/sys/fs.blood ↗</a></div>

```blood sig
pub const std.sys.MAX_FILE_LEN: u64
```

The longest file `std.sys.Fs.truncate` can ask for: `off_t` is signed 64-bit.

<div class="ref-item" id="std-sys-MAX_WIDTH"><a class="ref-name" href="#std-sys-MAX_WIDTH">std.sys.MAX_WIDTH</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/process.blood#L133" target="_blank" rel="noopener" title="std.sys.MAX_WIDTH on GitHub">std/sys/process.blood ↗</a></div>

```blood sig
pub const std.sys.MAX_WIDTH: u64
```

Upper bound on the concurrency `default_width` hands a batch: more children than this gain a
build nothing and only crowd the machine.

<div class="ref-item" id="std-sys-MOCK_QUEUE"><a class="ref-name" href="#std-sys-MOCK_QUEUE">std.sys.MOCK_QUEUE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/poll.blood#L265" target="_blank" rel="noopener" title="std.sys.MOCK_QUEUE on GitHub">std/sys/poll.blood ↗</a></div>

```blood sig
pub const std.sys.MOCK_QUEUE: i32
```

`Poller.fd` for a queue [`std.sys.Poll.Test`](std-sys.html#std-sys-Poll-Test) answers: no kernel is behind it.

<div class="ref-item" id="std-sys-MODE_FILE"><a class="ref-name" href="#std-sys-MODE_FILE">std.sys.MODE_FILE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/process.blood#L251" target="_blank" rel="noopener" title="std.sys.MODE_FILE on GitHub">std/sys/process.blood ↗</a></div>

```blood sig
pub const std.sys.MODE_FILE: u16
```

The mode an ordinary file is created with — read and write for its owner, read for everyone
else (`0o644`) — so `Stream.File` and the `check_stream` probe create one the same way.

<div class="ref-item" id="std-sys-P_ALL"><a class="ref-name" href="#std-sys-P_ALL">std.sys.P_ALL</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/process.blood#L225" target="_blank" rel="noopener" title="std.sys.P_ALL on GitHub">std/sys/process.blood ↗</a></div>

```blood sig
pub const std.sys.P_ALL: i32
```

`waitid`'s `idtype` values (`P_ALL`, `P_PID`, `P_PGID`), identical on Linux and Darwin.

<div class="ref-item" id="std-sys-P_PGID"><a class="ref-name" href="#std-sys-P_PGID">std.sys.P_PGID</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/process.blood#L227" target="_blank" rel="noopener" title="std.sys.P_PGID on GitHub">std/sys/process.blood ↗</a></div>

```blood sig
pub const std.sys.P_PGID: i32
```

<div class="ref-item" id="std-sys-P_PID"><a class="ref-name" href="#std-sys-P_PID">std.sys.P_PID</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/process.blood#L226" target="_blank" rel="noopener" title="std.sys.P_PID on GitHub">std/sys/process.blood ↗</a></div>

```blood sig
pub const std.sys.P_PID: i32
```

<div class="ref-item" id="std-sys-PAL_WATCH_DARWIN_CTX_ALIGN"><a class="ref-name" href="#std-sys-PAL_WATCH_DARWIN_CTX_ALIGN">std.sys.PAL_WATCH_DARWIN_CTX_ALIGN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/watch/darwin.blood#L47" target="_blank" rel="noopener" title="std.sys.PAL_WATCH_DARWIN_CTX_ALIGN on GitHub">std/sys/pal/watch/darwin.blood ↗</a></div>

```blood sig
pub const std.sys.PAL_WATCH_DARWIN_CTX_ALIGN: u64
```

One stream's pinned context: the 128-byte header above, then `PAL_WATCH_DARWIN_RING_SLOTS`
slots of 1056 bytes.

<div class="ref-item" id="std-sys-PAL_WATCH_DARWIN_CTX_BYTES"><a class="ref-name" href="#std-sys-PAL_WATCH_DARWIN_CTX_BYTES">std.sys.PAL_WATCH_DARWIN_CTX_BYTES</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/watch/darwin.blood#L48" target="_blank" rel="noopener" title="std.sys.PAL_WATCH_DARWIN_CTX_BYTES on GitHub">std/sys/pal/watch/darwin.blood ↗</a></div>

```blood sig
pub const std.sys.PAL_WATCH_DARWIN_CTX_BYTES: u64
```

<div class="ref-item" id="std-sys-PAL_WATCH_DARWIN_EVENT_IDS_WRAPPED"><a class="ref-name" href="#std-sys-PAL_WATCH_DARWIN_EVENT_IDS_WRAPPED">std.sys.PAL_WATCH_DARWIN_EVENT_IDS_WRAPPED</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/watch/darwin.blood#L77" target="_blank" rel="noopener" title="std.sys.PAL_WATCH_DARWIN_EVENT_IDS_WRAPPED on GitHub">std/sys/pal/watch/darwin.blood ↗</a></div>

```blood sig
pub const std.sys.PAL_WATCH_DARWIN_EVENT_IDS_WRAPPED: u32
```

<div class="ref-item" id="std-sys-PAL_WATCH_DARWIN_ITEM_CHANGE_OWNER"><a class="ref-name" href="#std-sys-PAL_WATCH_DARWIN_ITEM_CHANGE_OWNER">std.sys.PAL_WATCH_DARWIN_ITEM_CHANGE_OWNER</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/watch/darwin.blood#L92" target="_blank" rel="noopener" title="std.sys.PAL_WATCH_DARWIN_ITEM_CHANGE_OWNER on GitHub">std/sys/pal/watch/darwin.blood ↗</a></div>

```blood sig
pub const std.sys.PAL_WATCH_DARWIN_ITEM_CHANGE_OWNER: u32
```

<div class="ref-item" id="std-sys-PAL_WATCH_DARWIN_ITEM_CREATED"><a class="ref-name" href="#std-sys-PAL_WATCH_DARWIN_ITEM_CREATED">std.sys.PAL_WATCH_DARWIN_ITEM_CREATED</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/watch/darwin.blood#L86" target="_blank" rel="noopener" title="std.sys.PAL_WATCH_DARWIN_ITEM_CREATED on GitHub">std/sys/pal/watch/darwin.blood ↗</a></div>

```blood sig
pub const std.sys.PAL_WATCH_DARWIN_ITEM_CREATED: u32
```

`kFSEventStreamEventFlagItem*`: what happened to one path.

<div class="ref-item" id="std-sys-PAL_WATCH_DARWIN_ITEM_FINDER_INFO_MOD"><a class="ref-name" href="#std-sys-PAL_WATCH_DARWIN_ITEM_FINDER_INFO_MOD">std.sys.PAL_WATCH_DARWIN_ITEM_FINDER_INFO_MOD</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/watch/darwin.blood#L91" target="_blank" rel="noopener" title="std.sys.PAL_WATCH_DARWIN_ITEM_FINDER_INFO_MOD on GitHub">std/sys/pal/watch/darwin.blood ↗</a></div>

```blood sig
pub const std.sys.PAL_WATCH_DARWIN_ITEM_FINDER_INFO_MOD: u32
```

<div class="ref-item" id="std-sys-PAL_WATCH_DARWIN_ITEM_INODE_META_MOD"><a class="ref-name" href="#std-sys-PAL_WATCH_DARWIN_ITEM_INODE_META_MOD">std.sys.PAL_WATCH_DARWIN_ITEM_INODE_META_MOD</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/watch/darwin.blood#L88" target="_blank" rel="noopener" title="std.sys.PAL_WATCH_DARWIN_ITEM_INODE_META_MOD on GitHub">std/sys/pal/watch/darwin.blood ↗</a></div>

```blood sig
pub const std.sys.PAL_WATCH_DARWIN_ITEM_INODE_META_MOD: u32
```

<div class="ref-item" id="std-sys-PAL_WATCH_DARWIN_ITEM_IS_DIR"><a class="ref-name" href="#std-sys-PAL_WATCH_DARWIN_ITEM_IS_DIR">std.sys.PAL_WATCH_DARWIN_ITEM_IS_DIR</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/watch/darwin.blood#L94" target="_blank" rel="noopener" title="std.sys.PAL_WATCH_DARWIN_ITEM_IS_DIR on GitHub">std/sys/pal/watch/darwin.blood ↗</a></div>

```blood sig
pub const std.sys.PAL_WATCH_DARWIN_ITEM_IS_DIR: u32
```

<div class="ref-item" id="std-sys-PAL_WATCH_DARWIN_ITEM_MODIFIED"><a class="ref-name" href="#std-sys-PAL_WATCH_DARWIN_ITEM_MODIFIED">std.sys.PAL_WATCH_DARWIN_ITEM_MODIFIED</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/watch/darwin.blood#L90" target="_blank" rel="noopener" title="std.sys.PAL_WATCH_DARWIN_ITEM_MODIFIED on GitHub">std/sys/pal/watch/darwin.blood ↗</a></div>

```blood sig
pub const std.sys.PAL_WATCH_DARWIN_ITEM_MODIFIED: u32
```

<div class="ref-item" id="std-sys-PAL_WATCH_DARWIN_ITEM_REMOVED"><a class="ref-name" href="#std-sys-PAL_WATCH_DARWIN_ITEM_REMOVED">std.sys.PAL_WATCH_DARWIN_ITEM_REMOVED</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/watch/darwin.blood#L87" target="_blank" rel="noopener" title="std.sys.PAL_WATCH_DARWIN_ITEM_REMOVED on GitHub">std/sys/pal/watch/darwin.blood ↗</a></div>

```blood sig
pub const std.sys.PAL_WATCH_DARWIN_ITEM_REMOVED: u32
```

<div class="ref-item" id="std-sys-PAL_WATCH_DARWIN_ITEM_RENAMED"><a class="ref-name" href="#std-sys-PAL_WATCH_DARWIN_ITEM_RENAMED">std.sys.PAL_WATCH_DARWIN_ITEM_RENAMED</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/watch/darwin.blood#L89" target="_blank" rel="noopener" title="std.sys.PAL_WATCH_DARWIN_ITEM_RENAMED on GitHub">std/sys/pal/watch/darwin.blood ↗</a></div>

```blood sig
pub const std.sys.PAL_WATCH_DARWIN_ITEM_RENAMED: u32
```

<div class="ref-item" id="std-sys-PAL_WATCH_DARWIN_ITEM_XATTR_MOD"><a class="ref-name" href="#std-sys-PAL_WATCH_DARWIN_ITEM_XATTR_MOD">std.sys.PAL_WATCH_DARWIN_ITEM_XATTR_MOD</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/watch/darwin.blood#L93" target="_blank" rel="noopener" title="std.sys.PAL_WATCH_DARWIN_ITEM_XATTR_MOD on GitHub">std/sys/pal/watch/darwin.blood ↗</a></div>

```blood sig
pub const std.sys.PAL_WATCH_DARWIN_ITEM_XATTR_MOD: u32
```

<div class="ref-item" id="std-sys-PAL_WATCH_DARWIN_KERNEL_DROPPED"><a class="ref-name" href="#std-sys-PAL_WATCH_DARWIN_KERNEL_DROPPED">std.sys.PAL_WATCH_DARWIN_KERNEL_DROPPED</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/watch/darwin.blood#L76" target="_blank" rel="noopener" title="std.sys.PAL_WATCH_DARWIN_KERNEL_DROPPED on GitHub">std/sys/pal/watch/darwin.blood ↗</a></div>

```blood sig
pub const std.sys.PAL_WATCH_DARWIN_KERNEL_DROPPED: u32
```

<div class="ref-item" id="std-sys-PAL_WATCH_DARWIN_LOST"><a class="ref-name" href="#std-sys-PAL_WATCH_DARWIN_LOST">std.sys.PAL_WATCH_DARWIN_LOST</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/watch/darwin.blood#L83" target="_blank" rel="noopener" title="std.sys.PAL_WATCH_DARWIN_LOST on GitHub">std/sys/pal/watch/darwin.blood ↗</a></div>

```blood sig
pub const std.sys.PAL_WATCH_DARWIN_LOST: u32
```

Every flag above in one mask: an event carrying any of them drops the rest of its batch.

<div class="ref-item" id="std-sys-PAL_WATCH_DARWIN_MOUNT"><a class="ref-name" href="#std-sys-PAL_WATCH_DARWIN_MOUNT">std.sys.PAL_WATCH_DARWIN_MOUNT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/watch/darwin.blood#L79" target="_blank" rel="noopener" title="std.sys.PAL_WATCH_DARWIN_MOUNT on GitHub">std/sys/pal/watch/darwin.blood ↗</a></div>

```blood sig
pub const std.sys.PAL_WATCH_DARWIN_MOUNT: u32
```

<div class="ref-item" id="std-sys-PAL_WATCH_DARWIN_MUST_SCAN_SUBDIRS"><a class="ref-name" href="#std-sys-PAL_WATCH_DARWIN_MUST_SCAN_SUBDIRS">std.sys.PAL_WATCH_DARWIN_MUST_SCAN_SUBDIRS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/watch/darwin.blood#L74" target="_blank" rel="noopener" title="std.sys.PAL_WATCH_DARWIN_MUST_SCAN_SUBDIRS on GitHub">std/sys/pal/watch/darwin.blood ↗</a></div>

```blood sig
pub const std.sys.PAL_WATCH_DARWIN_MUST_SCAN_SUBDIRS: u32
```

`kFSEventStreamEventFlag*` (`<CoreServices/FSEvents.h>`) that says events were dropped, or that
the watched root itself moved: the consumer has to rescan the root, because no path can be
replayed.

<div class="ref-item" id="std-sys-PAL_WATCH_DARWIN_RING_SLOTS"><a class="ref-name" href="#std-sys-PAL_WATCH_DARWIN_RING_SLOTS">std.sys.PAL_WATCH_DARWIN_RING_SLOTS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/watch/darwin.blood#L14" target="_blank" rel="noopener" title="std.sys.PAL_WATCH_DARWIN_RING_SLOTS on GitHub">std/sys/pal/watch/darwin.blood ↗</a></div>

```blood sig
pub const std.sys.PAL_WATCH_DARWIN_RING_SLOTS: u64
```

One FSEvents callback slot: a 16-byte header (the `kFSEventStreamEventFlag` bits packed with
the path's byte length, then the service's event id) and a `PATH_MAX` path.

4096 slots (~4.1 MiB per root) hold an ordinary burst — a package manager writing 400 files, a
build tree touching 2000 — without the ring itself dropping a record; the kernel's own
`KernelDropped` flag stays the only place a drop is reported.

<div class="ref-item" id="std-sys-PAL_WATCH_DARWIN_ROOT_CHANGED"><a class="ref-name" href="#std-sys-PAL_WATCH_DARWIN_ROOT_CHANGED">std.sys.PAL_WATCH_DARWIN_ROOT_CHANGED</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/watch/darwin.blood#L78" target="_blank" rel="noopener" title="std.sys.PAL_WATCH_DARWIN_ROOT_CHANGED on GitHub">std/sys/pal/watch/darwin.blood ↗</a></div>

```blood sig
pub const std.sys.PAL_WATCH_DARWIN_ROOT_CHANGED: u32
```

<div class="ref-item" id="std-sys-PAL_WATCH_DARWIN_UNMOUNT"><a class="ref-name" href="#std-sys-PAL_WATCH_DARWIN_UNMOUNT">std.sys.PAL_WATCH_DARWIN_UNMOUNT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/watch/darwin.blood#L80" target="_blank" rel="noopener" title="std.sys.PAL_WATCH_DARWIN_UNMOUNT on GitHub">std/sys/pal/watch/darwin.blood ↗</a></div>

```blood sig
pub const std.sys.PAL_WATCH_DARWIN_UNMOUNT: u32
```

<div class="ref-item" id="std-sys-PAL_WATCH_DARWIN_USER_DROPPED"><a class="ref-name" href="#std-sys-PAL_WATCH_DARWIN_USER_DROPPED">std.sys.PAL_WATCH_DARWIN_USER_DROPPED</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/watch/darwin.blood#L75" target="_blank" rel="noopener" title="std.sys.PAL_WATCH_DARWIN_USER_DROPPED on GitHub">std/sys/pal/watch/darwin.blood ↗</a></div>

```blood sig
pub const std.sys.PAL_WATCH_DARWIN_USER_DROPPED: u32
```

<div class="ref-item" id="std-sys-PAL_WATCH_WIN_BUF_CAP"><a class="ref-name" href="#std-sys-PAL_WATCH_WIN_BUF_CAP">std.sys.PAL_WATCH_WIN_BUF_CAP</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/watch.blood#L56" target="_blank" rel="noopener" title="std.sys.PAL_WATCH_WIN_BUF_CAP on GitHub">std/sys/pal/watch.blood ↗</a></div>

```blood sig
pub const std.sys.PAL_WATCH_WIN_BUF_CAP: u32
```

<div class="ref-item" id="std-sys-PAL_WATCH_WIN_BUF_OFF"><a class="ref-name" href="#std-sys-PAL_WATCH_WIN_BUF_OFF">std.sys.PAL_WATCH_WIN_BUF_OFF</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/watch.blood#L55" target="_blank" rel="noopener" title="std.sys.PAL_WATCH_WIN_BUF_OFF on GitHub">std/sys/pal/watch.blood ↗</a></div>

```blood sig
pub const std.sys.PAL_WATCH_WIN_BUF_OFF: u64
```

Pinned cell layout on Windows: `OVERLAPPED` occupies `+0..32`; the 64-byte-aligned notify
buffer (`64512` B = 63 KiB, staying below SMB1/2/3's 64 KiB cap and satisfying 8-byte
`FILE_NOTIFY_EXTENDED_INFORMATION` alignment) starts at `+64`.

<div class="ref-item" id="std-sys-PAL_WATCH_WIN_CELL_ALIGN"><a class="ref-name" href="#std-sys-PAL_WATCH_WIN_CELL_ALIGN">std.sys.PAL_WATCH_WIN_CELL_ALIGN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/watch.blood#L58" target="_blank" rel="noopener" title="std.sys.PAL_WATCH_WIN_CELL_ALIGN on GitHub">std/sys/pal/watch.blood ↗</a></div>

```blood sig
pub const std.sys.PAL_WATCH_WIN_CELL_ALIGN: u64
```

<div class="ref-item" id="std-sys-PAL_WATCH_WIN_CELL_BYTES"><a class="ref-name" href="#std-sys-PAL_WATCH_WIN_CELL_BYTES">std.sys.PAL_WATCH_WIN_CELL_BYTES</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/watch.blood#L57" target="_blank" rel="noopener" title="std.sys.PAL_WATCH_WIN_CELL_BYTES on GitHub">std/sys/pal/watch.blood ↗</a></div>

```blood sig
pub const std.sys.PAL_WATCH_WIN_CELL_BYTES: u64
```

<div class="ref-item" id="std-sys-PAL_WATCH_WIN_INFINITE"><a class="ref-name" href="#std-sys-PAL_WATCH_WIN_INFINITE">std.sys.PAL_WATCH_WIN_INFINITE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/watch.blood#L59" target="_blank" rel="noopener" title="std.sys.PAL_WATCH_WIN_INFINITE on GitHub">std/sys/pal/watch.blood ↗</a></div>

```blood sig
pub const std.sys.PAL_WATCH_WIN_INFINITE: u32
```

<div class="ref-item" id="std-sys-PAL_WATCH_WIN_NOTIFY_FILTER"><a class="ref-name" href="#std-sys-PAL_WATCH_WIN_NOTIFY_FILTER">std.sys.PAL_WATCH_WIN_NOTIFY_FILTER</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/watch.blood#L62" target="_blank" rel="noopener" title="std.sys.PAL_WATCH_WIN_NOTIFY_FILTER on GitHub">std/sys/pal/watch.blood ↗</a></div>

```blood sig
pub const std.sys.PAL_WATCH_WIN_NOTIFY_FILTER: u32
```

`FILE_NOTIFY_CHANGE_FILE_NAME | DIR_NAME | ATTRIBUTES | SIZE | LAST_WRITE | CREATION`.

<div class="ref-item" id="std-sys-PID_MAX"><a class="ref-name" href="#std-sys-PID_MAX">std.sys.PID_MAX</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/process.blood#L149" target="_blank" rel="noopener" title="std.sys.PID_MAX on GitHub">std/sys/process.blood ↗</a></div>

```blood sig
pub const std.sys.PID_MAX: u64
```

The largest pid `std.sys.Process.kill` accepts: `pid_t` is a signed int, and a negative one
names a process group.

<div class="ref-item" id="std-sys-POLL_BATCH"><a class="ref-name" href="#std-sys-POLL_BATCH">std.sys.POLL_BATCH</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/poll.blood#L275" target="_blank" rel="noopener" title="std.sys.POLL_BATCH on GitHub">std/sys/poll.blood ↗</a></div>

```blood sig
pub const std.sys.POLL_BATCH: u64
```

Shared default event-batch size (used by Darwin `KeventBatch64`, 64 × 48 = 3072 bytes,
Windows `WSAPoll`, and `epoll_wait_kevents`). See [`std.sys.Poll.batch_capacity`](std-sys.html#std-sys-Poll-batch_capacity) for the
active provider's batch threshold (512 for Linux `Poll.Live`).

<div class="ref-item" id="std-sys-READ_CHUNK"><a class="ref-name" href="#std-sys-READ_CHUNK">std.sys.READ_CHUNK</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/process.blood#L120" target="_blank" rel="noopener" title="std.sys.READ_CHUNK on GitHub">std/sys/process.blood ↗</a></div>

```blood sig
pub const std.sys.READ_CHUNK: u64
```

The most bytes one `read` of a captured stream asks for.

<div class="ref-item" id="std-sys-READ_SPARE"><a class="ref-name" href="#std-sys-READ_SPARE">std.sys.READ_SPARE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs.blood#L329" target="_blank" rel="noopener" title="std.sys.READ_SPARE on GitHub">std/sys/fs.blood ↗</a></div>

```blood sig
pub const std.sys.READ_SPARE: u64
```

The free bytes a descriptor read (`Fs.read_some`, `Net.recv`, `Stdio.read_in`) makes room for
at the end of its `Bytes` before it reads.

<div class="ref-item" id="std-sys-REAP_SLICE_US"><a class="ref-name" href="#std-sys-REAP_SLICE_US">std.sys.REAP_SLICE_US</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/process.blood#L243" target="_blank" rel="noopener" title="std.sys.REAP_SLICE_US on GitHub">std/sys/process.blood ↗</a></div>

```blood sig
pub const std.sys.REAP_SLICE_US: i32
```

Default 10 ms reap-poll slice in microseconds (`RUN_EXIT_POLL_NS` in us); currently unused
internally because budgeted waits block on kernel exit notifications with bounded backoff.

<div class="ref-item" id="std-sys-SIG_BLOCK"><a class="ref-name" href="#std-sys-SIG_BLOCK">std.sys.SIG_BLOCK</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/process.blood#L162" target="_blank" rel="noopener" title="std.sys.SIG_BLOCK on GitHub">std/sys/process.blood ↗</a></div>

```blood sig
pub const std.sys.SIG_BLOCK: i32
```

`sigprocmask`'s "add these to the mask" and "set the mask to this" (`SIG_BLOCK`, `SIG_SETMASK`).

<div class="ref-item" id="std-sys-SIG_IGN"><a class="ref-name" href="#std-sys-SIG_IGN">std.sys.SIG_IGN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/process.blood#L145" target="_blank" rel="noopener" title="std.sys.SIG_IGN on GitHub">std/sys/process.blood ↗</a></div>

```blood sig
pub const std.sys.SIG_IGN: u64
```

`signal`'s "ignore this signal" handler, the same number on Darwin and Linux.

<div class="ref-item" id="std-sys-SIG_SETMASK"><a class="ref-name" href="#std-sys-SIG_SETMASK">std.sys.SIG_SETMASK</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/process.blood#L163" target="_blank" rel="noopener" title="std.sys.SIG_SETMASK on GitHub">std/sys/process.blood ↗</a></div>

```blood sig
pub const std.sys.SIG_SETMASK: i32
```

<div class="ref-item" id="std-sys-SIGKILL"><a class="ref-name" href="#std-sys-SIGKILL">std.sys.SIGKILL</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/process.blood#L139" target="_blank" rel="noopener" title="std.sys.SIGKILL on GitHub">std/sys/process.blood ↗</a></div>

```blood sig
pub const std.sys.SIGKILL: i32
```

The signal that cannot be caught or ignored, for a child that outlived its run budget.

<div class="ref-item" id="std-sys-SIGPIPE"><a class="ref-name" href="#std-sys-SIGPIPE">std.sys.SIGPIPE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/process.blood#L142" target="_blank" rel="noopener" title="std.sys.SIGPIPE on GitHub">std/sys/process.blood ↗</a></div>

```blood sig
pub const std.sys.SIGPIPE: i32
```

The signal a write to a pipe no one reads raises, which ends a process that does not ignore it.

<div class="ref-item" id="std-sys-SIN_ADDR_OFF"><a class="ref-name" href="#std-sys-SIN_ADDR_OFF">std.sys.SIN_ADDR_OFF</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/dns.blood#L18" target="_blank" rel="noopener" title="std.sys.SIN_ADDR_OFF on GitHub">std/sys/dns.blood ↗</a></div>

```blood sig
pub const std.sys.SIN_ADDR_OFF: u64
```

Byte offset of `sin_addr` in `struct sockaddr_in` and `sin6_addr` in `struct sockaddr_in6`.

<div class="ref-item" id="std-sys-SIN6_ADDR_OFF"><a class="ref-name" href="#std-sys-SIN6_ADDR_OFF">std.sys.SIN6_ADDR_OFF</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/dns.blood#L19" target="_blank" rel="noopener" title="std.sys.SIN6_ADDR_OFF on GitHub">std/sys/dns.blood ↗</a></div>

```blood sig
pub const std.sys.SIN6_ADDR_OFF: u64
```

<div class="ref-item" id="std-sys-SOCKADDR_IN_LEN"><a class="ref-name" href="#std-sys-SOCKADDR_IN_LEN">std.sys.SOCKADDR_IN_LEN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/dns.blood#L15" target="_blank" rel="noopener" title="std.sys.SOCKADDR_IN_LEN on GitHub">std/sys/dns.blood ↗</a></div>

```blood sig
pub const std.sys.SOCKADDR_IN_LEN: u32
```

Minimum byte length of `struct sockaddr_in` and `struct sockaddr_in6` (same on Linux, Darwin,
and Windows).

<div class="ref-item" id="std-sys-SOCKADDR_IN6_LEN"><a class="ref-name" href="#std-sys-SOCKADDR_IN6_LEN">std.sys.SOCKADDR_IN6_LEN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/dns.blood#L16" target="_blank" rel="noopener" title="std.sys.SOCKADDR_IN6_LEN on GitHub">std/sys/dns.blood ↗</a></div>

```blood sig
pub const std.sys.SOCKADDR_IN6_LEN: u32
```

<div class="ref-item" id="std-sys-SPAWN_SETPGROUP"><a class="ref-name" href="#std-sys-SPAWN_SETPGROUP">std.sys.SPAWN_SETPGROUP</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/process.blood#L167" target="_blank" rel="noopener" title="std.sys.SPAWN_SETPGROUP on GitHub">std/sys/process.blood ↗</a></div>

```blood sig
pub const std.sys.SPAWN_SETPGROUP: i16
```

`POSIX_SPAWN_SETPGROUP` (`2` on Darwin and Linux): places a child in its own process group, so
a batch budget or `PipeChild.abort` kills its entire process tree.

<div class="ref-item" id="std-sys-SPAWN_SETSID"><a class="ref-name" href="#std-sys-SPAWN_SETSID">std.sys.SPAWN_SETSID</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/process.blood#L180" target="_blank" rel="noopener" title="std.sys.SPAWN_SETSID on GitHub">std/sys/process.blood ↗</a></div>

```blood sig
pub const std.sys.SPAWN_SETSID: i16
```

`POSIX_SPAWN_SETSID` (`0x80` on Linux, `0x0400` on Darwin): starts the child in a new session
and process group (`sid == pgid == pid`) with no controlling terminal. Do not combine with
`SPAWN_SETPGROUP`, as `setsid` already makes the child a process-group leader.

<div class="ref-item" id="std-sys-SPAWN_SETSIGDEF"><a class="ref-name" href="#std-sys-SPAWN_SETSIGDEF">std.sys.SPAWN_SETSIGDEF</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/process.blood#L171" target="_blank" rel="noopener" title="std.sys.SPAWN_SETSIGDEF on GitHub">std/sys/process.blood ↗</a></div>

```blood sig
pub const std.sys.SPAWN_SETSIGDEF: i16
```

`POSIX_SPAWN_SETSIGDEF` (`4` on Darwin and Linux): resets the attribute's signals to `SIG_DFL`
in the child, so a `SIG_IGN` an open `SignalWatcher` installed is not inherited across `exec`.

<div class="ref-item" id="std-sys-SPAWN_SETSIGMASK"><a class="ref-name" href="#std-sys-SPAWN_SETSIGMASK">std.sys.SPAWN_SETSIGMASK</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/process.blood#L175" target="_blank" rel="noopener" title="std.sys.SPAWN_SETSIGMASK on GitHub">std/sys/process.blood ↗</a></div>

```blood sig
pub const std.sys.SPAWN_SETSIGMASK: i16
```

`POSIX_SPAWN_SETSIGMASK` (`8` on Darwin and Linux): starts the child with the attribute's
signal mask: the mask a batch hands it, less what an open `SignalWatcher` blocked.

<div class="ref-item" id="std-sys-TELEMETRY_DEFAULT_PERIOD_US"><a class="ref-name" href="#std-sys-TELEMETRY_DEFAULT_PERIOD_US">std.sys.TELEMETRY_DEFAULT_PERIOD_US</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/telemetry.blood#L18" target="_blank" rel="noopener" title="std.sys.TELEMETRY_DEFAULT_PERIOD_US on GitHub">std/sys/telemetry.blood ↗</a></div>

```blood sig
const std.sys.TELEMETRY_DEFAULT_PERIOD_US: u64
```

The CFS period Linux uses when `cpu.max` names none (100 ms).

<div class="ref-item" id="std-sys-TELEMETRY_MAX_CPUS"><a class="ref-name" href="#std-sys-TELEMETRY_MAX_CPUS">std.sys.TELEMETRY_MAX_CPUS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/telemetry.blood#L21" target="_blank" rel="noopener" title="std.sys.TELEMETRY_MAX_CPUS on GitHub">std/sys/telemetry.blood ↗</a></div>

```blood sig
const std.sys.TELEMETRY_MAX_CPUS: u64
```

The widest entitlement in CPUs a snapshot reports: one per scheduler slot.

<div class="ref-item" id="std-sys-TELEMETRY_MEM_PRESSURE_BP"><a class="ref-name" href="#std-sys-TELEMETRY_MEM_PRESSURE_BP">std.sys.TELEMETRY_MEM_PRESSURE_BP</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/telemetry.blood#L24" target="_blank" rel="noopener" title="std.sys.TELEMETRY_MEM_PRESSURE_BP on GitHub">std/sys/telemetry.blood ↗</a></div>

```blood sig
const std.sys.TELEMETRY_MEM_PRESSURE_BP: u32
```

`memory.pressure` `some avg10` at or above this (basis points) marks reclaim pressure.

<div class="ref-item" id="std-sys-TELEMETRY_READ_MAX"><a class="ref-name" href="#std-sys-TELEMETRY_READ_MAX">std.sys.TELEMETRY_READ_MAX</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/telemetry.blood#L27" target="_blank" rel="noopener" title="std.sys.TELEMETRY_READ_MAX on GitHub">std/sys/telemetry.blood ↗</a></div>

```blood sig
const std.sys.TELEMETRY_READ_MAX: u64
```

The largest procfs, cgroupfs or PSI file the sampler reads.

<div class="ref-item" id="std-sys-TIMER_SLOTS"><a class="ref-name" href="#std-sys-TIMER_SLOTS">std.sys.TIMER_SLOTS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/timer_heap.blood#L26" target="_blank" rel="noopener" title="std.sys.TIMER_SLOTS on GitHub">std/sys/timer_heap.blood ↗</a></div>

```blood sig
pub const std.sys.TIMER_SLOTS: u64
```

How many slots a [`std.sys.TimerHeap`](std-sys.html#std-sys-TimerHeap) can index: slots `0` through `TIMER_SLOTS - 1`. The
last two `u32` values mark a slot with no deadline and one whose reported firing is untaken.

<div class="ref-item" id="std-sys-TIMER_TOKEN_TAG"><a class="ref-name" href="#std-sys-TIMER_TOKEN_TAG">std.sys.TIMER_TOKEN_TAG</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/timer_heap.blood#L32" target="_blank" rel="noopener" title="std.sys.TIMER_TOKEN_TAG on GitHub">std/sys/timer_heap.blood ↗</a></div>

```blood sig
pub const std.sys.TIMER_TOKEN_TAG: u64
```

The high word reserved for timer events: [`std.sys.timer_token`](std-sys.html#std-sys-timer_token) is `TIMER_TOKEN_TAG | slot`.
A loop that uses [`std.sys.Poll.wait_timers`](std-sys.html#std-sys-Poll-wait_timers) must give every descriptor and every
[`std.sys.Poller.waker`](std-sys.html#std-sys-Poller-waker) a token whose high word differs, or its events decode as timers too.
[`std.sys.WAKE_TOKEN`](std-sys.html#std-sys-WAKE_TOKEN)'s high word is `0xffff_ffff`, so it never collides.

<div class="ref-item" id="std-sys-URING_CQE_F_BUFFER"><a class="ref-name" href="#std-sys-URING_CQE_F_BUFFER">std.sys.URING_CQE_F_BUFFER</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/uring.blood#L92" target="_blank" rel="noopener" title="std.sys.URING_CQE_F_BUFFER on GitHub">std/sys/uring.blood ↗</a></div>

```blood sig
pub const std.sys.URING_CQE_F_BUFFER: u32
```

<div class="ref-item" id="std-sys-URING_CQE_F_MORE"><a class="ref-name" href="#std-sys-URING_CQE_F_MORE">std.sys.URING_CQE_F_MORE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/uring.blood#L93" target="_blank" rel="noopener" title="std.sys.URING_CQE_F_MORE on GitHub">std/sys/uring.blood ↗</a></div>

```blood sig
pub const std.sys.URING_CQE_F_MORE: u32
```

<div class="ref-item" id="std-sys-URING_PBUF_BYTES"><a class="ref-name" href="#std-sys-URING_PBUF_BYTES">std.sys.URING_PBUF_BYTES</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/uring.blood#L94" target="_blank" rel="noopener" title="std.sys.URING_PBUF_BYTES on GitHub">std/sys/uring.blood ↗</a></div>

```blood sig
pub const std.sys.URING_PBUF_BYTES: u64
```

<div class="ref-item" id="std-sys-URING_USER_DATA_MAX"><a class="ref-name" href="#std-sys-URING_USER_DATA_MAX">std.sys.URING_USER_DATA_MAX</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/uring.blood#L98" target="_blank" rel="noopener" title="std.sys.URING_USER_DATA_MAX on GitHub">std/sys/uring.blood ↗</a></div>

```blood sig
pub const std.sys.URING_USER_DATA_MAX: u64
```

Maximum `user_data` value accepted by all `push_*` operations; bits 61..63 are reserved
internally for ring-owned `SEND` buffers, `ACCEPT` tracking, `RECV` tracking, the internal
cancellation wake poll, and close cancel.

<div class="ref-item" id="std-sys-WAKE_CHANNEL_TOKEN"><a class="ref-name" href="#std-sys-WAKE_CHANNEL_TOKEN">std.sys.WAKE_CHANNEL_TOKEN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/poll.blood#L45" target="_blank" rel="noopener" title="std.sys.WAKE_CHANNEL_TOKEN on GitHub">std/sys/poll.blood ↗</a></div>

```blood sig
pub const std.sys.WAKE_CHANNEL_TOKEN: std.sys.Token
```

The kernel tag of a queue's own wake channel (`u64.MAX - 255`): Linux registers the channel's
`eventfd` under it whichever [`std.sys.Token`](std-sys.html#std-sys-Token) its [`std.sys.Waker`](std-sys.html#std-sys-Waker) reports, so the channel's
event is told from a descriptor's by tag alone, never by draining the `eventfd` to see. A
channel also ends a [`std.sys.Poll.Live`](std-sys.html#std-sys-Poll-Live) wait whose task scope is cancelled, before any
`Poller.waker` call. `Poll.Live` and `Poll.Test` `register` and `modify` refuse it for a descriptor.

<div class="ref-item" id="std-sys-WAKE_TOKEN"><a class="ref-name" href="#std-sys-WAKE_TOKEN">std.sys.WAKE_TOKEN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/poll.blood#L38" target="_blank" rel="noopener" title="std.sys.WAKE_TOKEN on GitHub">std/sys/poll.blood ↗</a></div>

```blood sig
pub const std.sys.WAKE_TOKEN: std.sys.Token
```

Conventional sentinel token for a [`std.sys.Poller`](std-sys.html#std-sys-Poller)'s cross-thread [`std.sys.Waker`](std-sys.html#std-sys-Waker).
Callers may pass any [`std.sys.Token`](std-sys.html#std-sys-Token) to [`std.sys.Poller.waker`](std-sys.html#std-sys-Poller-waker).

<div class="ref-item" id="std-sys-WATCHED_SIGNALS"><a class="ref-name" href="#std-sys-WATCHED_SIGNALS">std.sys.WATCHED_SIGNALS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/signals.blood#L81" target="_blank" rel="noopener" title="std.sys.WATCHED_SIGNALS on GitHub">std/sys/signals.blood ↗</a></div>

```blood sig
pub const std.sys.WATCHED_SIGNALS: [std.sys.Signal; 6]
```

Every watched signal, in mask-bit order: bit `i` of a watcher mask is `WATCHED_SIGNALS[i]`,
so `mask_bit`, the number lookup and the `open`/`close` walks all read this one table.

<div class="ref-item" id="std-sys-WEXITED"><a class="ref-name" href="#std-sys-WEXITED">std.sys.WEXITED</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/process.blood#L230" target="_blank" rel="noopener" title="std.sys.WEXITED on GitHub">std/sys/process.blood ↗</a></div>

```blood sig
pub const std.sys.WEXITED: i32
```

`waitid`'s flag selecting children that have terminated (`0x0000_0004` on Linux and Darwin).

<div class="ref-item" id="std-sys-WIN_CP_UTF8"><a class="ref-name" href="#std-sys-WIN_CP_UTF8">std.sys.WIN_CP_UTF8</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/host.blood#L39" target="_blank" rel="noopener" title="std.sys.WIN_CP_UTF8 on GitHub">std/sys/pal/win/host.blood ↗</a></div>

```blood sig
pub const std.sys.WIN_CP_UTF8: u32
```

<div class="ref-item" id="std-sys-WIN_CTRL_BREAK_EVENT"><a class="ref-name" href="#std-sys-WIN_CTRL_BREAK_EVENT">std.sys.WIN_CTRL_BREAK_EVENT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/signals.blood#L34" target="_blank" rel="noopener" title="std.sys.WIN_CTRL_BREAK_EVENT on GitHub">std/sys/pal/win/signals.blood ↗</a></div>

```blood sig
pub const std.sys.WIN_CTRL_BREAK_EVENT: u32
```

<div class="ref-item" id="std-sys-WIN_CTRL_C_EVENT"><a class="ref-name" href="#std-sys-WIN_CTRL_C_EVENT">std.sys.WIN_CTRL_C_EVENT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/signals.blood#L33" target="_blank" rel="noopener" title="std.sys.WIN_CTRL_C_EVENT on GitHub">std/sys/pal/win/signals.blood ↗</a></div>

```blood sig
pub const std.sys.WIN_CTRL_C_EVENT: u32
```

Win32 console control event codes (`<wincon.h>`).

<div class="ref-item" id="std-sys-WIN_CTRL_CLOSE_EVENT"><a class="ref-name" href="#std-sys-WIN_CTRL_CLOSE_EVENT">std.sys.WIN_CTRL_CLOSE_EVENT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/signals.blood#L35" target="_blank" rel="noopener" title="std.sys.WIN_CTRL_CLOSE_EVENT on GitHub">std/sys/pal/win/signals.blood ↗</a></div>

```blood sig
pub const std.sys.WIN_CTRL_CLOSE_EVENT: u32
```

<div class="ref-item" id="std-sys-WIN_CTRL_LOGOFF_EVENT"><a class="ref-name" href="#std-sys-WIN_CTRL_LOGOFF_EVENT">std.sys.WIN_CTRL_LOGOFF_EVENT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/signals.blood#L36" target="_blank" rel="noopener" title="std.sys.WIN_CTRL_LOGOFF_EVENT on GitHub">std/sys/pal/win/signals.blood ↗</a></div>

```blood sig
pub const std.sys.WIN_CTRL_LOGOFF_EVENT: u32
```

<div class="ref-item" id="std-sys-WIN_CTRL_SHUTDOWN_EVENT"><a class="ref-name" href="#std-sys-WIN_CTRL_SHUTDOWN_EVENT">std.sys.WIN_CTRL_SHUTDOWN_EVENT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/signals.blood#L37" target="_blank" rel="noopener" title="std.sys.WIN_CTRL_SHUTDOWN_EVENT on GitHub">std/sys/pal/win/signals.blood ↗</a></div>

```blood sig
pub const std.sys.WIN_CTRL_SHUTDOWN_EVENT: u32
```

<div class="ref-item" id="std-sys-WIN_DISABLE_NEWLINE_AUTO_RETURN"><a class="ref-name" href="#std-sys-WIN_DISABLE_NEWLINE_AUTO_RETURN">std.sys.WIN_DISABLE_NEWLINE_AUTO_RETURN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/host.blood#L38" target="_blank" rel="noopener" title="std.sys.WIN_DISABLE_NEWLINE_AUTO_RETURN on GitHub">std/sys/pal/win/host.blood ↗</a></div>

```blood sig
pub const std.sys.WIN_DISABLE_NEWLINE_AUTO_RETURN: u32
```

<div class="ref-item" id="std-sys-WIN_ENABLE_ECHO_INPUT"><a class="ref-name" href="#std-sys-WIN_ENABLE_ECHO_INPUT">std.sys.WIN_ENABLE_ECHO_INPUT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/host.blood#L30" target="_blank" rel="noopener" title="std.sys.WIN_ENABLE_ECHO_INPUT on GitHub">std/sys/pal/win/host.blood ↗</a></div>

```blood sig
pub const std.sys.WIN_ENABLE_ECHO_INPUT: u32
```

<div class="ref-item" id="std-sys-WIN_ENABLE_EXTENDED_FLAGS"><a class="ref-name" href="#std-sys-WIN_ENABLE_EXTENDED_FLAGS">std.sys.WIN_ENABLE_EXTENDED_FLAGS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/host.blood#L34" target="_blank" rel="noopener" title="std.sys.WIN_ENABLE_EXTENDED_FLAGS on GitHub">std/sys/pal/win/host.blood ↗</a></div>

```blood sig
pub const std.sys.WIN_ENABLE_EXTENDED_FLAGS: u32
```

Mandatory flag required by Windows `SetConsoleMode` to clear `ENABLE_QUICK_EDIT_MODE`.

<div class="ref-item" id="std-sys-WIN_ENABLE_LINE_INPUT"><a class="ref-name" href="#std-sys-WIN_ENABLE_LINE_INPUT">std.sys.WIN_ENABLE_LINE_INPUT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/host.blood#L29" target="_blank" rel="noopener" title="std.sys.WIN_ENABLE_LINE_INPUT on GitHub">std/sys/pal/win/host.blood ↗</a></div>

```blood sig
pub const std.sys.WIN_ENABLE_LINE_INPUT: u32
```

<div class="ref-item" id="std-sys-WIN_ENABLE_PROCESSED_INPUT"><a class="ref-name" href="#std-sys-WIN_ENABLE_PROCESSED_INPUT">std.sys.WIN_ENABLE_PROCESSED_INPUT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/host.blood#L28" target="_blank" rel="noopener" title="std.sys.WIN_ENABLE_PROCESSED_INPUT on GitHub">std/sys/pal/win/host.blood ↗</a></div>

```blood sig
pub const std.sys.WIN_ENABLE_PROCESSED_INPUT: u32
```

Win32 console input/output mode flags (`<wincon.h>`), shared with `pkg/terminal`.

<div class="ref-item" id="std-sys-WIN_ENABLE_PROCESSED_OUTPUT"><a class="ref-name" href="#std-sys-WIN_ENABLE_PROCESSED_OUTPUT">std.sys.WIN_ENABLE_PROCESSED_OUTPUT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/host.blood#L36" target="_blank" rel="noopener" title="std.sys.WIN_ENABLE_PROCESSED_OUTPUT on GitHub">std/sys/pal/win/host.blood ↗</a></div>

```blood sig
pub const std.sys.WIN_ENABLE_PROCESSED_OUTPUT: u32
```

<div class="ref-item" id="std-sys-WIN_ENABLE_QUICK_EDIT_MODE"><a class="ref-name" href="#std-sys-WIN_ENABLE_QUICK_EDIT_MODE">std.sys.WIN_ENABLE_QUICK_EDIT_MODE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/host.blood#L32" target="_blank" rel="noopener" title="std.sys.WIN_ENABLE_QUICK_EDIT_MODE on GitHub">std/sys/pal/win/host.blood ↗</a></div>

```blood sig
pub const std.sys.WIN_ENABLE_QUICK_EDIT_MODE: u32
```

<div class="ref-item" id="std-sys-WIN_ENABLE_VIRTUAL_TERMINAL_INPUT"><a class="ref-name" href="#std-sys-WIN_ENABLE_VIRTUAL_TERMINAL_INPUT">std.sys.WIN_ENABLE_VIRTUAL_TERMINAL_INPUT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/host.blood#L35" target="_blank" rel="noopener" title="std.sys.WIN_ENABLE_VIRTUAL_TERMINAL_INPUT on GitHub">std/sys/pal/win/host.blood ↗</a></div>

```blood sig
pub const std.sys.WIN_ENABLE_VIRTUAL_TERMINAL_INPUT: u32
```

<div class="ref-item" id="std-sys-WIN_ENABLE_VIRTUAL_TERMINAL_PROCESSING"><a class="ref-name" href="#std-sys-WIN_ENABLE_VIRTUAL_TERMINAL_PROCESSING">std.sys.WIN_ENABLE_VIRTUAL_TERMINAL_PROCESSING</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/host.blood#L37" target="_blank" rel="noopener" title="std.sys.WIN_ENABLE_VIRTUAL_TERMINAL_PROCESSING on GitHub">std/sys/pal/win/host.blood ↗</a></div>

```blood sig
pub const std.sys.WIN_ENABLE_VIRTUAL_TERMINAL_PROCESSING: u32
```

<div class="ref-item" id="std-sys-WIN_ENABLE_WINDOW_INPUT"><a class="ref-name" href="#std-sys-WIN_ENABLE_WINDOW_INPUT">std.sys.WIN_ENABLE_WINDOW_INPUT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/host.blood#L31" target="_blank" rel="noopener" title="std.sys.WIN_ENABLE_WINDOW_INPUT on GitHub">std/sys/pal/win/host.blood ↗</a></div>

```blood sig
pub const std.sys.WIN_ENABLE_WINDOW_INPUT: u32
```

<div class="ref-item" id="std-sys-WIN_FOCUS_EVENT"><a class="ref-name" href="#std-sys-WIN_FOCUS_EVENT">std.sys.WIN_FOCUS_EVENT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/host.blood#L46" target="_blank" rel="noopener" title="std.sys.WIN_FOCUS_EVENT on GitHub">std/sys/pal/win/host.blood ↗</a></div>

```blood sig
pub const std.sys.WIN_FOCUS_EVENT: u16
```

<div class="ref-item" id="std-sys-WIN_INVALID_SOCKET"><a class="ref-name" href="#std-sys-WIN_INVALID_SOCKET">std.sys.WIN_INVALID_SOCKET</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/net.blood#L49" target="_blank" rel="noopener" title="std.sys.WIN_INVALID_SOCKET on GitHub">std/sys/pal/win/net.blood ↗</a></div>

```blood sig
pub const std.sys.WIN_INVALID_SOCKET: u64
```

Win64 `INVALID_SOCKET` (`(SOCKET)(~0)`, all-1s `UINT_PTR`).

<div class="ref-item" id="std-sys-WIN_KEY_EVENT"><a class="ref-name" href="#std-sys-WIN_KEY_EVENT">std.sys.WIN_KEY_EVENT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/host.blood#L42" target="_blank" rel="noopener" title="std.sys.WIN_KEY_EVENT on GitHub">std/sys/pal/win/host.blood ↗</a></div>

```blood sig
pub const std.sys.WIN_KEY_EVENT: u16
```

Win32 `INPUT_RECORD.EventType` tags (`<wincontypes.h>`), shared with `pkg/terminal`.

<div class="ref-item" id="std-sys-WIN_LOCK_OFFSET_HI"><a class="ref-name" href="#std-sys-WIN_LOCK_OFFSET_HI">std.sys.WIN_LOCK_OFFSET_HI</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/fs.blood#L30" target="_blank" rel="noopener" title="std.sys.WIN_LOCK_OFFSET_HI on GitHub">std/sys/pal/win/fs.blood ↗</a></div>

```blood sig
pub const std.sys.WIN_LOCK_OFFSET_HI: u32
```

<div class="ref-item" id="std-sys-WIN_LOCK_OFFSET_LO"><a class="ref-name" href="#std-sys-WIN_LOCK_OFFSET_LO">std.sys.WIN_LOCK_OFFSET_LO</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/fs.blood#L29" target="_blank" rel="noopener" title="std.sys.WIN_LOCK_OFFSET_LO on GitHub">std/sys/pal/win/fs.blood ↗</a></div>

```blood sig
pub const std.sys.WIN_LOCK_OFFSET_LO: u32
```

High sentinel byte offset (`0x7FFF_FFFF_0000_0000`, past EOF) locked by `LockFileEx` so
mandatory Windows byte-range locks behave like POSIX advisory `flock` and never block
`ReadFile` on bytes `0..256` (e.g. `compiler/drive_core/disk.blood:lock_read_raw_meta`).

<div class="ref-item" id="std-sys-WIN_MENU_EVENT"><a class="ref-name" href="#std-sys-WIN_MENU_EVENT">std.sys.WIN_MENU_EVENT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/host.blood#L45" target="_blank" rel="noopener" title="std.sys.WIN_MENU_EVENT on GitHub">std/sys/pal/win/host.blood ↗</a></div>

```blood sig
pub const std.sys.WIN_MENU_EVENT: u16
```

<div class="ref-item" id="std-sys-WIN_MOUSE_EVENT"><a class="ref-name" href="#std-sys-WIN_MOUSE_EVENT">std.sys.WIN_MOUSE_EVENT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/host.blood#L43" target="_blank" rel="noopener" title="std.sys.WIN_MOUSE_EVENT on GitHub">std/sys/pal/win/host.blood ↗</a></div>

```blood sig
pub const std.sys.WIN_MOUSE_EVENT: u16
```

<div class="ref-item" id="std-sys-WIN_NET_IO_MAX"><a class="ref-name" href="#std-sys-WIN_NET_IO_MAX">std.sys.WIN_NET_IO_MAX</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/net.blood#L57" target="_blank" rel="noopener" title="std.sys.WIN_NET_IO_MAX on GitHub">std/sys/pal/win/net.blood ↗</a></div>

```blood sig
pub const std.sys.WIN_NET_IO_MAX: u64
```

Maximum byte count accepted by Winsock `send`/`recv` (`INT_MAX = 0x7FFF_FFFF`).

<div class="ref-item" id="std-sys-WIN_POLL_QUEUE"><a class="ref-name" href="#std-sys-WIN_POLL_QUEUE">std.sys.WIN_POLL_QUEUE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/poll.blood#L31" target="_blank" rel="noopener" title="std.sys.WIN_POLL_QUEUE on GitHub">std/sys/pal/win/poll.blood ↗</a></div>

```blood sig
pub const std.sys.WIN_POLL_QUEUE: i32
```

`Poller.fd` sentinel for a live Windows `WSAPoll` queue (non-negative so shared system-queue
guards match POSIX without holding a POSIX kernel descriptor).

<div class="ref-item" id="std-sys-WIN_REPARSE_NAME_SURROGATE_BIT"><a class="ref-name" href="#std-sys-WIN_REPARSE_NAME_SURROGATE_BIT">std.sys.WIN_REPARSE_NAME_SURROGATE_BIT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/fs.blood#L89" target="_blank" rel="noopener" title="std.sys.WIN_REPARSE_NAME_SURROGATE_BIT on GitHub">std/sys/pal/win/fs.blood ↗</a></div>

```blood sig
pub const std.sys.WIN_REPARSE_NAME_SURROGATE_BIT: u32
```

Windows reparse-tag name-surrogate bit (`IsReparseTagNameSurrogate(tag)`): set on symlinks,
mount-point junctions, WSL symlinks, etc.; clear on `IO_REPARSE_TAG_APPEXECLINK` and cloud
placeholders.

<div class="ref-item" id="std-sys-WIN_REPARSE_TAG_APPEXECLINK"><a class="ref-name" href="#std-sys-WIN_REPARSE_TAG_APPEXECLINK">std.sys.WIN_REPARSE_TAG_APPEXECLINK</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/fs.blood#L92" target="_blank" rel="noopener" title="std.sys.WIN_REPARSE_TAG_APPEXECLINK on GitHub">std/sys/pal/win/fs.blood ↗</a></div>

```blood sig
pub const std.sys.WIN_REPARSE_TAG_APPEXECLINK: u32
```

<div class="ref-item" id="std-sys-WIN_REPARSE_TAG_MOUNT_POINT"><a class="ref-name" href="#std-sys-WIN_REPARSE_TAG_MOUNT_POINT">std.sys.WIN_REPARSE_TAG_MOUNT_POINT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/fs.blood#L90" target="_blank" rel="noopener" title="std.sys.WIN_REPARSE_TAG_MOUNT_POINT on GitHub">std/sys/pal/win/fs.blood ↗</a></div>

```blood sig
pub const std.sys.WIN_REPARSE_TAG_MOUNT_POINT: u32
```

<div class="ref-item" id="std-sys-WIN_REPARSE_TAG_SYMLINK"><a class="ref-name" href="#std-sys-WIN_REPARSE_TAG_SYMLINK">std.sys.WIN_REPARSE_TAG_SYMLINK</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/fs.blood#L91" target="_blank" rel="noopener" title="std.sys.WIN_REPARSE_TAG_SYMLINK on GitHub">std/sys/pal/win/fs.blood ↗</a></div>

```blood sig
pub const std.sys.WIN_REPARSE_TAG_SYMLINK: u32
```

<div class="ref-item" id="std-sys-WIN_SHARE_ALL"><a class="ref-name" href="#std-sys-WIN_SHARE_ALL">std.sys.WIN_SHARE_ALL</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/fs.blood#L24" target="_blank" rel="noopener" title="std.sys.WIN_SHARE_ALL on GitHub">std/sys/pal/win/fs.blood ↗</a></div>

```blood sig
pub const std.sys.WIN_SHARE_ALL: u32
```

`FILE_SHARE_READ | FILE_SHARE_WRITE | FILE_SHARE_DELETE`: passed to every `CreateFileW` and
`NtCreateFile` call so concurrent readers, atomic renames, and POSIX-semantics unlinks never
spuriously conflict.

<div class="ref-item" id="std-sys-WIN_SIO_UDP_CONNRESET"><a class="ref-name" href="#std-sys-WIN_SIO_UDP_CONNRESET">std.sys.WIN_SIO_UDP_CONNRESET</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/net.blood#L36" target="_blank" rel="noopener" title="std.sys.WIN_SIO_UDP_CONNRESET on GitHub">std/sys/pal/win/net.blood ↗</a></div>

```blood sig
pub const std.sys.WIN_SIO_UDP_CONNRESET: u32
```

Winsock `SIO_UDP_CONNRESET` (`_WSAIOW(IOC_VENDOR, 12)`): disables ICMP Port Unreachable
turning subsequent `recvfrom` calls on an unconnected UDP socket into `WSAECONNRESET`.

<div class="ref-item" id="std-sys-WIN_SOCKET_ERROR"><a class="ref-name" href="#std-sys-WIN_SOCKET_ERROR">std.sys.WIN_SOCKET_ERROR</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/net.blood#L51" target="_blank" rel="noopener" title="std.sys.WIN_SOCKET_ERROR on GitHub">std/sys/pal/win/net.blood ↗</a></div>

```blood sig
pub const std.sys.WIN_SOCKET_ERROR: i32
```

Winsock `SOCKET_ERROR` (`-1`).

<div class="ref-item" id="std-sys-WIN_WIDE_SCRATCH_CAP"><a class="ref-name" href="#std-sys-WIN_WIDE_SCRATCH_CAP">std.sys.WIN_WIDE_SCRATCH_CAP</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/paths.blood#L15" target="_blank" rel="noopener" title="std.sys.WIN_WIDE_SCRATCH_CAP on GitHub">std/sys/pal/win/paths.blood ↗</a></div>

```blood sig
pub const std.sys.WIN_WIDE_SCRATCH_CAP: u64
```

Capacity in UTF-16 code units of `WinWideScratch` (`544` bytes): fits up to `271` final code
units plus one trailing `0u16` NUL, including a 259-unit UNC path expanded with `\\?\UNC\`
(`265` units + NUL = `266 <= 272`).

<div class="ref-item" id="std-sys-WIN_WINDOW_BUFFER_SIZE_EVENT"><a class="ref-name" href="#std-sys-WIN_WINDOW_BUFFER_SIZE_EVENT">std.sys.WIN_WINDOW_BUFFER_SIZE_EVENT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/host.blood#L44" target="_blank" rel="noopener" title="std.sys.WIN_WINDOW_BUFFER_SIZE_EVENT on GitHub">std/sys/pal/win/host.blood ↗</a></div>

```blood sig
pub const std.sys.WIN_WINDOW_BUFFER_SIZE_EVENT: u16
```

<div class="ref-item" id="std-sys-WIN_WSA_SOCKET_FLAGS"><a class="ref-name" href="#std-sys-WIN_WSA_SOCKET_FLAGS">std.sys.WIN_WSA_SOCKET_FLAGS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/net.blood#L53" target="_blank" rel="noopener" title="std.sys.WIN_WSA_SOCKET_FLAGS on GitHub">std/sys/pal/win/net.blood ↗</a></div>

```blood sig
pub const std.sys.WIN_WSA_SOCKET_FLAGS: u32
```

`WSA_FLAG_OVERLAPPED (0x01) | WSA_FLAG_NO_HANDLE_INHERIT (0x80)`.

<div class="ref-item" id="std-sys-WNOHANG"><a class="ref-name" href="#std-sys-WNOHANG">std.sys.WNOHANG</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/process.blood#L222" target="_blank" rel="noopener" title="std.sys.WNOHANG on GitHub">std/sys/process.blood ↗</a></div>

```blood sig
pub const std.sys.WNOHANG: i32
```

`waitpid`'s flag for reporting a running child at once instead of waiting for it.

<div class="ref-item" id="std-sys-WNOWAIT"><a class="ref-name" href="#std-sys-WNOWAIT">std.sys.WNOWAIT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/process.blood#L234" target="_blank" rel="noopener" title="std.sys.WNOWAIT on GitHub">std/sys/process.blood ↗</a></div>

```blood sig
pub const std.sys.WNOWAIT: i32
```

`waitid`'s flag keeping a reported child waitable (unreaped) so its PID/PGID stays pinned
until a subsequent `waitpid` (`0x0100_0000` on Linux, `0x0000_0020` on Darwin).

<div class="ref-item" id="std-sys-WSA_POLLERR"><a class="ref-name" href="#std-sys-WSA_POLLERR">std.sys.WSA_POLLERR</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/net.blood#L62" target="_blank" rel="noopener" title="std.sys.WSA_POLLERR on GitHub">std/sys/pal/win/net.blood ↗</a></div>

```blood sig
pub const std.sys.WSA_POLLERR: i16
```

Winsock `WSAPoll` event and revent bit flags (`<winsock2.h>`).
Note that `WSA_POLLNVAL` is `0x0004` — the same numeric value as POSIX `POLLOUT` — so Windows
code must never pass `std.os.POLLOUT` to `WSAPoll`.

<div class="ref-item" id="std-sys-WSA_POLLHUP"><a class="ref-name" href="#std-sys-WSA_POLLHUP">std.sys.WSA_POLLHUP</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/net.blood#L63" target="_blank" rel="noopener" title="std.sys.WSA_POLLHUP on GitHub">std/sys/pal/win/net.blood ↗</a></div>

```blood sig
pub const std.sys.WSA_POLLHUP: i16
```

<div class="ref-item" id="std-sys-WSA_POLLIN"><a class="ref-name" href="#std-sys-WSA_POLLIN">std.sys.WSA_POLLIN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/net.blood#L68" target="_blank" rel="noopener" title="std.sys.WSA_POLLIN on GitHub">std/sys/pal/win/net.blood ↗</a></div>

```blood sig
pub const std.sys.WSA_POLLIN: i16
```

<div class="ref-item" id="std-sys-WSA_POLLNVAL"><a class="ref-name" href="#std-sys-WSA_POLLNVAL">std.sys.WSA_POLLNVAL</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/net.blood#L64" target="_blank" rel="noopener" title="std.sys.WSA_POLLNVAL on GitHub">std/sys/pal/win/net.blood ↗</a></div>

```blood sig
pub const std.sys.WSA_POLLNVAL: i16
```

<div class="ref-item" id="std-sys-WSA_POLLRDBAND"><a class="ref-name" href="#std-sys-WSA_POLLRDBAND">std.sys.WSA_POLLRDBAND</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/net.blood#L67" target="_blank" rel="noopener" title="std.sys.WSA_POLLRDBAND on GitHub">std/sys/pal/win/net.blood ↗</a></div>

```blood sig
pub const std.sys.WSA_POLLRDBAND: i16
```

<div class="ref-item" id="std-sys-WSA_POLLRDNORM"><a class="ref-name" href="#std-sys-WSA_POLLRDNORM">std.sys.WSA_POLLRDNORM</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/net.blood#L66" target="_blank" rel="noopener" title="std.sys.WSA_POLLRDNORM on GitHub">std/sys/pal/win/net.blood ↗</a></div>

```blood sig
pub const std.sys.WSA_POLLRDNORM: i16
```

<div class="ref-item" id="std-sys-WSA_POLLWRNORM"><a class="ref-name" href="#std-sys-WSA_POLLWRNORM">std.sys.WSA_POLLWRNORM</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/net.blood#L65" target="_blank" rel="noopener" title="std.sys.WSA_POLLWRNORM on GitHub">std/sys/pal/win/net.blood ↗</a></div>

```blood sig
pub const std.sys.WSA_POLLWRNORM: i16
```

<div class="ref-item" id="std-WIN_STAT_ID_HIGH"><a class="ref-name" href="#std-WIN_STAT_ID_HIGH">std.WIN_STAT_ID_HIGH</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/fs/convert.blood#L159" target="_blank" rel="noopener" title="std.WIN_STAT_ID_HIGH on GitHub">std/sys/pal/win/fs/convert.blood ↗</a></div>

```blood sig
const std.WIN_STAT_ID_HIGH: u64
```

<div class="ref-item" id="std-WIN_STAT_VOLUME"><a class="ref-name" href="#std-WIN_STAT_VOLUME">std.WIN_STAT_VOLUME</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/fs/convert.blood#L158" target="_blank" rel="noopener" title="std.WIN_STAT_VOLUME on GitHub">std/sys/pal/win/fs/convert.blood ↗</a></div>

```blood sig
const std.WIN_STAT_VOLUME: u64
```


## Trait implementations

<p class="ref-impls"><code id="std-Eq_for_DarwinEntry">std.Eq for std.DarwinEntry</code> <code id="std-Eq_for_DarwinResult">std.Eq for std.DarwinResult</code> <code id="std-Eq_for_DarwinScope">std.Eq for std.DarwinScope</code> <code id="std-Eq_for_DarwinVerdict">std.Eq for std.DarwinVerdict</code> <code id="std-Eq_for_EnvPatchOp">std.Eq for std.EnvPatchOp</code> <code id="std-Eq_for_NetIpMreq">std.Eq for std.NetIpMreq</code> <code id="std-Eq_for_ReadonlyStripScope">Eq for std.ReadonlyStripScope</code> <code id="std-Eq_for_RemovePathKind">Eq for std.RemovePathKind</code> <code id="std-Eq_for_RenameNoReplaceOutcome">Eq for std.RenameNoReplaceOutcome</code> <code id="std-Eq_for_SharedRwHandle">Eq for std.SharedRwHandle</code> <code id="std-Eq_for_ShMode">Eq for std.ShMode</code> <code id="std-Eq_for_StdioNosigpipeState">std.Eq for std.StdioNosigpipeState</code> <code id="std-Eq_for_sys_EnvEntryBytes">std.Eq for std.sys.EnvEntryBytes</code> <code id="std-Eq_for_sys_RootSource">std.Eq for std.sys.RootSource</code> <code id="std-Eq_for_WinConsoleSpill">std.Eq for std.WinConsoleSpill</code> <code id="std-Eq_for_WinConsoleWriteAction">std.Eq for std.WinConsoleWriteAction</code> <code id="std-Eq_for_WinFlockHold">Eq for std.WinFlockHold</code> <code id="std-Eq_for_WinFlockOutcome">Eq for std.WinFlockOutcome</code> <code id="std-Eq_for_WinFlockPlan">Eq for std.WinFlockPlan</code> <code id="std-Eq_for_WinFlockRequest">Eq for std.WinFlockRequest</code> <code id="std-Eq_for_WinOpenOutcome">Eq for std.WinOpenOutcome</code> <code id="std-Eq_for_WinOpenPostAction">Eq for std.WinOpenPostAction</code> <code id="std-Eq_for_WinPosixRenameOutcome">Eq for std.WinPosixRenameOutcome</code> <code id="std-Eq_for_WinRenameDecision">Eq for std.WinRenameDecision</code> <code id="std-Eq_for_WinRenameKind">Eq for std.WinRenameKind</code> <code id="std-Eq_for_WinRenameMeta">Eq for std.WinRenameMeta</code> <code id="std-Eq_for_WinRenameReplace">Eq for std.WinRenameReplace</code> <code id="std-Eq_for_WinSameFileLink">Eq for std.WinSameFileLink</code> <code id="std-Eq_for_WinTrailingSep">Eq for std.WinTrailingSep</code> <code id="std-Eq_for_WinTruncatePlan">Eq for std.WinTruncatePlan</code> <code id="std-Eq_for_WinTruncatePriorSize">Eq for std.WinTruncatePriorSize</code> <code id="std-Eq_for_WinUnlockMissing">Eq for std.WinUnlockMissing</code> <code id="std-rt-Eq_for_ClotmonConfig">Eq for std.rt.ClotmonConfig</code> <code id="std-rt-Eq_for_ClotmonEvent">Eq for std.rt.ClotmonEvent</code> <code id="std-rt-Eq_for_ClotmonObs">Eq for std.rt.ClotmonObs</code> <code id="std-rt-Eq_for_ClotmonSnapshot">Eq for std.rt.ClotmonSnapshot</code> <code id="std-rt-Eq_for_ClotmonState">Eq for std.rt.ClotmonState</code> <code id="std-rt-Eq_for_ClotmonTick">Eq for std.rt.ClotmonTick</code> <code id="std-rt-Eq_for_CtlConfig">Eq for std.rt.CtlConfig</code> <code id="std-rt-Eq_for_CtlDecision">Eq for std.rt.CtlDecision</code> <code id="std-rt-Eq_for_CtlMode">Eq for std.rt.CtlMode</code> <code id="std-rt-Eq_for_CtlObs">Eq for std.rt.CtlObs</code> <code id="std-rt-Eq_for_CtlPhase">Eq for std.rt.CtlPhase</code> <code id="std-rt-Eq_for_CtlReason">Eq for std.rt.CtlReason</code> <code id="std-rt-Eq_for_TasksStats">Eq for std.rt.TasksStats</code> <code id="std-rt-Eq_for_TasksStatsConfig">Eq for std.rt.TasksStatsConfig</code> <code id="std-rt-Eq_for_TasksStatsSink">Eq for std.rt.TasksStatsSink</code> <code id="std-rt-Eq_for_WidthController">Eq for std.rt.WidthController</code> <code id="std-Show_for_DarwinEntry">std.Show for std.DarwinEntry</code> <code id="std-Show_for_DarwinResult">std.Show for std.DarwinResult</code> <code id="std-Show_for_DarwinScope">std.Show for std.DarwinScope</code> <code id="std-Show_for_DarwinVerdict">std.Show for std.DarwinVerdict</code> <code id="std-Show_for_NetIpMreq">std.Show for std.NetIpMreq</code> <code id="std-Show_for_sys_Exit">std.Show for std.sys.Exit</code> <code id="std-Show_for_sys_FileKind">std.Show for std.sys.FileKind</code> <code id="std-Show_for_sys_IoError">std.Show for std.sys.IoError</code> <code id="std-Show_for_sys_IoKind">std.Show for std.sys.IoKind</code> <code id="std-Show_for_sys_IpAddr">std.Show for std.sys.IpAddr</code> <code id="std-Show_for_sys_Ipv4Addr">std.Show for std.sys.Ipv4Addr</code> <code id="std-Show_for_sys_Ipv6Addr">std.Show for std.sys.Ipv6Addr</code> <code id="std-Show_for_sys_SocketAddr">std.Show for std.sys.SocketAddr</code> <code id="std-Show_for_WinFlockHold">Show for std.WinFlockHold</code> <code id="std-Show_for_WinFlockPlan">Show for std.WinFlockPlan</code> <code id="std-Show_for_WinFlockRequest">Show for std.WinFlockRequest</code> <code id="std-sys_ToShArg_for_bool">std.sys.ToShArg for bool</code> <code id="std-sys_ToShArg_for_i16">std.sys.ToShArg for i16</code> <code id="std-sys_ToShArg_for_i32">std.sys.ToShArg for i32</code> <code id="std-sys_ToShArg_for_i64">std.sys.ToShArg for i64</code> <code id="std-sys_ToShArg_for_i8">std.sys.ToShArg for i8</code> <code id="std-sys_ToShArg_for_str">std.sys.ToShArg for str</code> <code id="std-sys_ToShArg_for_u16">std.sys.ToShArg for u16</code> <code id="std-sys_ToShArg_for_u32">std.sys.ToShArg for u32</code> <code id="std-sys_ToShArg_for_u64">std.sys.ToShArg for u64</code> <code id="std-sys_ToShArg_for_u8">std.sys.ToShArg for u8</code> <code id="std-sys-BitFlags_for_InterestFlag">std.BitFlags for std.sys.InterestFlag</code> <code id="std-sys-BitFlags_for_Ready">std.BitFlags for std.sys.Ready</code> <code id="std-sys-Eq_for_AddrInfoLayout">std.Eq for std.sys.AddrInfoLayout</code> <code id="std-sys-Eq_for_AtomicCommitError">std.Eq for std.sys.AtomicCommitError</code> <code id="std-sys-Eq_for_Cap">Eq for std.sys.Cap</code> <code id="std-sys-Eq_for_CapSnapshot">Eq for std.sys.CapSnapshot</code> <code id="std-sys-Eq_for_CapState">Eq for std.sys.CapState</code> <code id="std-sys-Eq_for_ChildEnv">std.Eq for std.sys.ChildEnv</code> <code id="std-sys-Eq_for_ColorMode">std.Eq for std.sys.ColorMode</code> <code id="std-sys-Eq_for_Command">std.Eq for std.sys.Command</code> <code id="std-sys-Eq_for_CopyMode">std.Eq for std.sys.CopyMode</code> <code id="std-sys-Eq_for_CopyOptions">std.Eq for std.sys.CopyOptions</code> <code id="std-sys-Eq_for_CopyOverwrite">std.Eq for std.sys.CopyOverwrite</code> <code id="std-sys-Eq_for_DarwinWatchRecord">std.Eq for std.sys.DarwinWatchRecord</code> <code id="std-sys-Eq_for_DatagramInfo">std.Eq for std.sys.DatagramInfo</code> <code id="std-sys-Eq_for_DirEntry">std.Eq for std.sys.DirEntry</code> <code id="std-sys-Eq_for_DnsError">std.Eq for std.sys.DnsError</code> <code id="std-sys-Eq_for_EnvCase">std.Eq for std.sys.EnvCase</code> <code id="std-sys-Eq_for_EnvMap">std.Eq for std.sys.EnvMap</code> <code id="std-sys-Eq_for_EnvPatch">std.Eq for std.sys.EnvPatch</code> <code id="std-sys-Eq_for_Exit">std.Eq for std.sys.Exit</code> <code id="std-sys-Eq_for_FileAdvice">Eq for std.sys.FileAdvice</code> <code id="std-sys-Eq_for_FileId">Eq for std.sys.FileId</code> <code id="std-sys-Eq_for_FileKind">std.Eq for std.sys.FileKind</code> <code id="std-sys-Eq_for_FileTime">std.Eq for std.sys.FileTime</code> <code id="std-sys-Eq_for_Interest">std.Eq for std.sys.Interest</code> <code id="std-sys-Eq_for_InterestFlag">std.Eq for std.sys.InterestFlag</code> <code id="std-sys-Eq_for_IoError">std.Eq for std.sys.IoError</code> <code id="std-sys-Eq_for_IoKind">std.Eq for std.sys.IoKind</code> <code id="std-sys-Eq_for_IpAddr">std.Eq for std.sys.IpAddr</code> <code id="std-sys-Eq_for_IpFamily">std.Eq for std.sys.IpFamily</code> <code id="std-sys-Eq_for_Ipv4Addr">std.Eq for std.sys.Ipv4Addr</code> <code id="std-sys-Eq_for_Ipv6Addr">std.Eq for std.sys.Ipv6Addr</code> <code id="std-sys-Eq_for_LinuxPinResult">std.Eq for std.sys.LinuxPinResult</code> <code id="std-sys-Eq_for_LinuxSyscallGate">Eq for std.sys.LinuxSyscallGate</code> <code id="std-sys-Eq_for_LinuxWaitMode">std.Eq for std.sys.LinuxWaitMode</code> <code id="std-sys-Eq_for_LinuxWatchAdd">std.Eq for std.sys.LinuxWatchAdd</code> <code id="std-sys-Eq_for_LinuxWatchAddKind">std.Eq for std.sys.LinuxWatchAddKind</code> <code id="std-sys-Eq_for_LinuxWatchGuard">std.Eq for std.sys.LinuxWatchGuard</code> <code id="std-sys-Eq_for_LinuxWatchHandles">std.Eq for std.sys.LinuxWatchHandles</code> <code id="std-sys-Eq_for_LinuxWatchHandoff">std.Eq for std.sys.LinuxWatchHandoff</code> <code id="std-sys-Eq_for_LinuxWatchHandoffKind">std.Eq for std.sys.LinuxWatchHandoffKind</code> <code id="std-sys-Eq_for_LinuxWatchLive">std.Eq for std.sys.LinuxWatchLive</code> <code id="std-sys-Eq_for_ListenOptions">std.Eq for std.sys.ListenOptions</code> <code id="std-sys-Eq_for_Nonzero">std.Eq for std.sys.Nonzero</code> <code id="std-sys-Eq_for_OpenHow">std.Eq for std.sys.OpenHow</code> <code id="std-sys-Eq_for_Output">std.Eq for std.sys.Output</code> <code id="std-sys-Eq_for_PathEscape">std.Eq for std.sys.PathEscape</code> <code id="std-sys-Eq_for_PollEvent">std.Eq for std.sys.PollEvent</code> <code id="std-sys-Eq_for_Ready">std.Eq for std.sys.Ready</code> <code id="std-sys-Eq_for_ReadySet">std.Eq for std.sys.ReadySet</code> <code id="std-sys-Eq_for_ShError">Eq for std.sys.ShError</code> <code id="std-sys-Eq_for_Signal">std.Eq for std.sys.Signal</code> <code id="std-sys-Eq_for_SocketAddr">std.Eq for std.sys.SocketAddr</code> <code id="std-sys-Eq_for_SockKind">std.Eq for std.sys.SockKind</code> <code id="std-sys-Eq_for_SpawnOptions">std.Eq for std.sys.SpawnOptions</code> <code id="std-sys-Eq_for_Stat">std.Eq for std.sys.Stat</code> <code id="std-sys-Eq_for_StdinMode">std.Eq for std.sys.StdinMode</code> <code id="std-sys-Eq_for_Stream">std.Eq for std.sys.Stream</code> <code id="std-sys-Eq_for_TelemetrySnapshot">Eq for std.sys.TelemetrySnapshot</code> <code id="std-sys-Eq_for_ThreadId">std.Eq for std.sys.ThreadId</code> <code id="std-sys-Eq_for_Token">std.Eq for std.sys.Token</code> <code id="std-sys-Eq_for_UringIoWait">Eq for std.sys.UringIoWait</code> <code id="std-sys-Eq_for_Utf16Invalid">std.Eq for std.sys.Utf16Invalid</code> <code id="std-sys-Eq_for_WaitIdInfo">std.Eq for std.sys.WaitIdInfo</code> <code id="std-sys-Eq_for_WhichMode">std.Eq for std.sys.WhichMode</code> <code id="std-sys-Eq_for_WinCertHeader">std.Eq for std.sys.WinCertHeader</code> <code id="std-sys-Eq_for_WinConsoleRead">std.Eq for std.sys.WinConsoleRead</code> <code id="std-sys-Eq_for_WinConsoleScreenBufferInfo">std.Eq for std.sys.WinConsoleScreenBufferInfo</code> <code id="std-sys-Eq_for_WinDisallowedHeaderState">std.Eq for std.sys.WinDisallowedHeaderState</code> <code id="std-sys-Eq_for_WinEkuHeader">std.Eq for std.sys.WinEkuHeader</code> <code id="std-sys-Eq_for_WinEkuProp">std.Eq for std.sys.WinEkuProp</code> <code id="std-sys-Eq_for_WinEkuQuery">std.Eq for std.sys.WinEkuQuery</code> <code id="std-sys-Eq_for_WinFindFallbackOutcome">std.Eq for std.sys.WinFindFallbackOutcome</code> <code id="std-sys-Eq_for_WinInputRecord">std.Eq for std.sys.WinInputRecord</code> <code id="std-sys-Eq_for_WinPathError">std.Eq for std.sys.WinPathError</code> <code id="std-sys-Eq_for_WinPollMeta">std.Eq for std.sys.WinPollMeta</code> <code id="std-sys-Eq_for_WinPropState">std.Eq for std.sys.WinPropState</code> <code id="std-sys-Eq_for_WinRootTrustState">std.Eq for std.sys.WinRootTrustState</code> <code id="std-sys-Eq_for_Winsize">std.Eq for std.sys.Winsize</code> <code id="std-sys-Eq_for_WinStatFollow">std.Eq for std.sys.WinStatFollow</code> <code id="std-sys-Eq_for_WinWatchArmResult">std.Eq for std.sys.WinWatchArmResult</code> <code id="std-sys-Eq_for_WinWatchCancelResult">std.Eq for std.sys.WinWatchCancelResult</code> <code id="std-sys-Eq_for_WinWatchCompletion">std.Eq for std.sys.WinWatchCompletion</code> <code id="std-sys-Eq_for_WinWatchInfoClass">std.Eq for std.sys.WinWatchInfoClass</code> <code id="std-sys-Eq_for_WinWatchOverlapped">std.Eq for std.sys.WinWatchOverlapped</code> <code id="std-sys-Eq_for_WinWatchPollResult">std.Eq for std.sys.WinWatchPollResult</code> <code id="std-sys-Eq_for_WinWideEncoded">std.Eq for std.sys.WinWideEncoded</code> <code id="std-sys-Eq_for_WinWideStorage">std.Eq for std.sys.WinWideStorage</code> <code id="std-sys-Eq_for_WsaPollFd">std.Eq for std.sys.WsaPollFd</code> <code id="std-sys-Fs-Lock-Eq_for_Kind">Eq for std.sys.Fs.Lock.Kind</code> <code id="std-sys-Fs-Lock-Show_for_Kind">Show for std.sys.Fs.Lock.Kind</code> <code id="std-sys-Hash_for_IpAddr">std.Hash for std.sys.IpAddr</code> <code id="std-sys-Hash_for_IpFamily">std.Hash for std.sys.IpFamily</code> <code id="std-sys-Hash_for_Ipv4Addr">std.Hash for std.sys.Ipv4Addr</code> <code id="std-sys-Hash_for_Ipv6Addr">std.Hash for std.sys.Ipv6Addr</code> <code id="std-sys-Hash_for_SocketAddr">std.Hash for std.sys.SocketAddr</code> <code id="std-sys-Hash_for_ThreadId">std.Hash for std.sys.ThreadId</code> <code id="std-sys-Ord_for_FileId">Ord for std.sys.FileId</code> <code id="std-sys-Ord_for_IpAddr">std.Ord for std.sys.IpAddr</code> <code id="std-sys-Ord_for_IpFamily">std.Ord for std.sys.IpFamily</code> <code id="std-sys-Ord_for_Ipv4Addr">std.Ord for std.sys.Ipv4Addr</code> <code id="std-sys-Ord_for_Ipv6Addr">std.Ord for std.sys.Ipv6Addr</code> <code id="std-sys-Ord_for_SocketAddr">std.Ord for std.sys.SocketAddr</code> <code id="std-sys-Ord_for_ThreadId">std.Ord for std.sys.ThreadId</code> <code id="std-sys-Show_for_AddrInfoLayout">std.Show for std.sys.AddrInfoLayout</code> <code id="std-sys-Show_for_AtomicCommitError">std.Show for std.sys.AtomicCommitError</code> <code id="std-sys-Show_for_Cap">Show for std.sys.Cap</code> <code id="std-sys-Show_for_CapState">Show for std.sys.CapState</code> <code id="std-sys-Show_for_ColorMode">std.Show for std.sys.ColorMode</code> <code id="std-sys-Show_for_DarwinWatchRecord">std.Show for std.sys.DarwinWatchRecord</code> <code id="std-sys-Show_for_DatagramInfo">std.Show for std.sys.DatagramInfo</code> <code id="std-sys-Show_for_DirEntry">std.Show for std.sys.DirEntry</code> <code id="std-sys-Show_for_DnsError">std.Show for std.sys.DnsError</code> <code id="std-sys-Show_for_FileAdvice">Show for std.sys.FileAdvice</code> <code id="std-sys-Show_for_FileTime">std.Show for std.sys.FileTime</code> <code id="std-sys-Show_for_Interest">std.Show for std.sys.Interest</code> <code id="std-sys-Show_for_InterestFlag">std.Show for std.sys.InterestFlag</code> <code id="std-sys-Show_for_IpFamily">std.Show for std.sys.IpFamily</code> <code id="std-sys-Show_for_LinuxPinResult">std.Show for std.sys.LinuxPinResult</code> <code id="std-sys-Show_for_LinuxWatchAdd">std.Show for std.sys.LinuxWatchAdd</code> <code id="std-sys-Show_for_LinuxWatchAddKind">std.Show for std.sys.LinuxWatchAddKind</code> <code id="std-sys-Show_for_LinuxWatchGuard">std.Show for std.sys.LinuxWatchGuard</code> <code id="std-sys-Show_for_LinuxWatchHandles">std.Show for std.sys.LinuxWatchHandles</code> <code id="std-sys-Show_for_LinuxWatchHandoff">std.Show for std.sys.LinuxWatchHandoff</code> <code id="std-sys-Show_for_LinuxWatchHandoffKind">std.Show for std.sys.LinuxWatchHandoffKind</code> <code id="std-sys-Show_for_LinuxWatchLive">std.Show for std.sys.LinuxWatchLive</code> <code id="std-sys-Show_for_ListenOptions">std.Show for std.sys.ListenOptions</code> <code id="std-sys-Show_for_Output">std.Show for std.sys.Output</code> <code id="std-sys-Show_for_PollEvent">std.Show for std.sys.PollEvent</code> <code id="std-sys-Show_for_Ready">std.Show for std.sys.Ready</code> <code id="std-sys-Show_for_ReadySet">std.Show for std.sys.ReadySet</code> <code id="std-sys-Show_for_ShError">Show for std.sys.ShError</code> <code id="std-sys-Show_for_Signal">std.Show for std.sys.Signal</code> <code id="std-sys-Show_for_Stat">std.Show for std.sys.Stat</code> <code id="std-sys-Show_for_ThreadId">std.Show for std.sys.ThreadId</code> <code id="std-sys-Show_for_Token">std.Show for std.sys.Token</code> <code id="std-sys-Show_for_WaitIdInfo">std.Show for std.sys.WaitIdInfo</code> <code id="std-sys-Show_for_WhichMode">std.Show for std.sys.WhichMode</code> <code id="std-sys-Show_for_WinCertHeader">std.Show for std.sys.WinCertHeader</code> <code id="std-sys-Show_for_WinConsoleScreenBufferInfo">std.Show for std.sys.WinConsoleScreenBufferInfo</code> <code id="std-sys-Show_for_WinDisallowedHeaderState">std.Show for std.sys.WinDisallowedHeaderState</code> <code id="std-sys-Show_for_WinEkuHeader">std.Show for std.sys.WinEkuHeader</code> <code id="std-sys-Show_for_WinEkuProp">std.Show for std.sys.WinEkuProp</code> <code id="std-sys-Show_for_WinEkuQuery">std.Show for std.sys.WinEkuQuery</code> <code id="std-sys-Show_for_WinInputRecord">std.Show for std.sys.WinInputRecord</code> <code id="std-sys-Show_for_WinPathError">std.Show for std.sys.WinPathError</code> <code id="std-sys-Show_for_WinPollMeta">std.Show for std.sys.WinPollMeta</code> <code id="std-sys-Show_for_WinPropState">std.Show for std.sys.WinPropState</code> <code id="std-sys-Show_for_WinRootTrustState">std.Show for std.sys.WinRootTrustState</code> <code id="std-sys-Show_for_Winsize">std.Show for std.sys.Winsize</code> <code id="std-sys-Show_for_WinWatchArmResult">std.Show for std.sys.WinWatchArmResult</code> <code id="std-sys-Show_for_WinWatchCancelResult">std.Show for std.sys.WinWatchCancelResult</code> <code id="std-sys-Show_for_WinWatchCompletion">std.Show for std.sys.WinWatchCompletion</code> <code id="std-sys-Show_for_WinWatchInfoClass">std.Show for std.sys.WinWatchInfoClass</code> <code id="std-sys-Show_for_WinWatchOverlapped">std.Show for std.sys.WinWatchOverlapped</code> <code id="std-sys-Show_for_WinWatchPollResult">std.Show for std.sys.WinWatchPollResult</code> <code id="std-sys-Show_for_WsaPollFd">std.Show for std.sys.WsaPollFd</code> <code id="std-sys-Thread-Eq_for_Options">std.Eq for std.sys.Thread.Options</code> <code id="std-sys-Thread-Show_for_Options">std.Show for std.sys.Thread.Options</code></p>


## Files

| File | Items |
|---|---|
| [std/sys.blood](https://github.com/anomalyco/blood/blob/v0.0.24/std/sys.blood) | 39 |
| [std/sys/advise.blood](https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/advise.blood) | 3 |
| [std/sys/caps.blood](https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/caps.blood) | 17 |
| [std/sys/clotmon.blood](https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/clotmon.blood) | 40 |
| [std/sys/color.blood](https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/color.blood) | 3 |
| [std/sys/darwin_tls_roots.blood](https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/darwin_tls_roots.blood) | 0 |
| [std/sys/dns.blood](https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/dns.blood) | 41 |
| [std/sys/env.blood](https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/env.blood) | 36 |
| [std/sys/fs.blood](https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs.blood) | 108 |
| [std/sys/fs/lock.blood](https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/lock.blood) | 6 |
| [std/sys/fs/os.blood](https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/os.blood) | 89 |
| [std/sys/fs/physical_path.blood](https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/physical_path.blood) | 1 |
| [std/sys/fs/stat.blood](https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/stat.blood) | 39 |
| [std/sys/fs/tree.blood](https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/fs/tree.blood) | 25 |
| [std/sys/host.blood](https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/host.blood) | 46 |
| [std/sys/host/dirs.blood](https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/host/dirs.blood) | 11 |
| [std/sys/ip.blood](https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/ip.blood) | 24 |
| [std/sys/net.blood](https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/net.blood) | 38 |
| [std/sys/pal/watch.blood](https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/watch.blood) | 24 |
| [std/sys/pal/watch/darwin.blood](https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/watch/darwin.blood) | 34 |
| [std/sys/pal/watch/linux_guard.blood](https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/watch/linux_guard.blood) | 12 |
| [std/sys/pal/watch/linux.blood](https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/watch/linux.blood) | 8 |
| [std/sys/pal/watch/windows.blood](https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/watch/windows.blood) | 14 |
| [std/sys/pal/win/fs.blood](https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/fs.blood) | 17 |
| [std/sys/pal/win/fs/convert.blood](https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/fs/convert.blood) | 17 |
| [std/sys/pal/win/fs/dir.blood](https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/fs/dir.blood) | 6 |
| [std/sys/pal/win/fs/io.blood](https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/fs/io.blood) | 9 |
| [std/sys/pal/win/fs/meta.blood](https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/fs/meta.blood) | 7 |
| [std/sys/pal/win/fs/mutate.blood](https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/fs/mutate.blood) | 6 |
| [std/sys/pal/win/fs/open.blood](https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/fs/open.blood) | 2 |
| [std/sys/pal/win/fs/paths.blood](https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/fs/paths.blood) | 7 |
| [std/sys/pal/win/fs/rename.blood](https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/fs/rename.blood) | 0 |
| [std/sys/pal/win/host.blood](https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/host.blood) | 28 |
| [std/sys/pal/win/host/console_read.blood](https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/host/console_read.blood) | 2 |
| [std/sys/pal/win/host/console_write.blood](https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/host/console_write.blood) | 0 |
| [std/sys/pal/win/kernel.blood](https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/kernel.blood) | 65 |
| [std/sys/pal/win/net.blood](https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/net.blood) | 35 |
| [std/sys/pal/win/net/connect_dns.blood](https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/net/connect_dns.blood) | 6 |
| [std/sys/pal/win/net/datagram.blood](https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/net/datagram.blood) | 6 |
| [std/sys/pal/win/net/waker.blood](https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/net/waker.blood) | 9 |
| [std/sys/pal/win/paths.blood](https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/paths.blood) | 18 |
| [std/sys/pal/win/poll.blood](https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/poll.blood) | 6 |
| [std/sys/pal/win/signals.blood](https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/signals.blood) | 10 |
| [std/sys/pal/win/tls_roots.blood](https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/pal/win/tls_roots.blood) | 1 |
| [std/sys/poll.blood](https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/poll.blood) | 56 |
| [std/sys/poll/backend.blood](https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/poll/backend.blood) | 14 |
| [std/sys/poll/test_layer.blood](https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/poll/test_layer.blood) | 12 |
| [std/sys/process.blood](https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/process.blood) | 93 |
| [std/sys/process/capture.blood](https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/process/capture.blood) | 26 |
| [std/sys/process/capture/drain.blood](https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/process/capture/drain.blood) | 4 |
| [std/sys/process/capture/pipe_io.blood](https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/process/capture/pipe_io.blood) | 6 |
| [std/sys/process/capture/read_pipe.blood](https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/process/capture/read_pipe.blood) | 6 |
| [std/sys/process/linux_chdir.blood](https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/process/linux_chdir.blood) | 1 |
| [std/sys/process/spawn.blood](https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/process/spawn.blood) | 4 |
| [std/sys/read_pipe.blood](https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/read_pipe.blood) | 3 |
| [std/sys/sh.blood](https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/sh.blood) | 9 |
| [std/sys/shared_map.blood](https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/shared_map.blood) | 10 |
| [std/sys/shared_rw_map.blood](https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/shared_rw_map.blood) | 25 |
| [std/sys/signals.blood](https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/signals.blood) | 19 |
| [std/sys/signals/sigpipe.blood](https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/signals/sigpipe.blood) | 3 |
| [std/sys/signals/test_layer.blood](https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/signals/test_layer.blood) | 8 |
| [std/sys/socket_addr.blood](https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/socket_addr.blood) | 21 |
| [std/sys/telemetry.blood](https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/telemetry.blood) | 39 |
| [std/sys/thread.blood](https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/thread.blood) | 11 |
| [std/sys/timer_heap.blood](https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/timer_heap.blood) | 16 |
| [std/sys/tls_roots.blood](https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/tls_roots.blood) | 4 |
| [std/sys/unix.blood](https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/unix.blood) | 9 |
| [std/sys/uring.blood](https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/uring.blood) | 37 |
| [std/sys/width_ctl.blood](https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/width_ctl.blood) | 44 |
| [std/sys/win_process/argv_env.blood](https://github.com/anomalyco/blood/blob/v0.0.24/std/sys/win_process/argv_env.blood) | 12 |
