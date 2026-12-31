---
title: std/perf
description: Clocks, allocation counters, benchmarks and statistics.
---

`std/perf` has 137 public items in blood 0.0.29. Parameters borrow unless the signature says `mut` or `move`. `blood show --docs NAME` prints the same text offline.

<div class="ref-start"></div>

## Structs

<div class="ref-item" id="std-perf-BenchConfig"><a class="ref-name" href="#std-perf-BenchConfig">std.perf.BenchConfig</a><a class="ref-of" href="#of-std-perf-BenchConfig">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/perf/bench.blood#L13" target="_blank" rel="noopener" title="std.perf.BenchConfig on GitHub">std/perf/bench.blood ↗</a></div>

```blood sig
pub struct std.perf.BenchConfig { target_batch_ns: u64, warmup_batches: u64, samples: u64, max_batch_iters: u64, fixed_batch_iters: std.Option<u64>, bytes_per_iter: std.Option<u64> }
```

Tuning parameters for `Bencher`'s calibration, warmup, and timed measurement batches.

- `target_batch_ns: u64`: Target wall-clock duration for each timed batch in nanoseconds (default: 5 ms).
- `warmup_batches: u64`: Number of warmup batches run after calibration and before recording (default: 3, clamped to `0..=BENCH_MAX_WARMUP_BATCHES`).
- `samples: u64`: Number of timed batches to record (default: 15).
- `max_batch_iters: u64`: Upper bound on iterations per batch during auto-calibration (default and ceiling: `BENCH_MAX_FIXED_BATCH_ITERS`).
- `fixed_batch_iters: std.Option<u64>`: When `Some`, skips auto-calibration and runs this many iterations per batch (clamped to `1..=BENCH_MAX_FIXED_BATCH_ITERS`).
- `bytes_per_iter: std.Option<u64>`: Optional bytes processed per iteration, enabling SI `mb_per_sec` in `BenchReport`.

<div class="ref-members" id="of-std-perf-BenchConfig">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-perf-BenchConfig-default" data-of="std.perf.BenchConfig"><a class="ref-name" href="#std-perf-BenchConfig-default">std.perf.BenchConfig.default</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/perf/bench.blood#L31" target="_blank" rel="noopener" title="std.perf.BenchConfig.default on GitHub">std/perf/bench.blood ↗</a></div>

```blood sig
pub fn std.perf.BenchConfig.default() -> std.perf.BenchConfig
```

</div>

<div class="ref-item" id="std-perf-Bencher"><a class="ref-name" href="#std-perf-Bencher">std.perf.Bencher</a><a class="ref-of" href="#of-std-perf-Bencher">6 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/perf/bench.blood#L305" target="_blank" rel="noopener" title="std.perf.Bencher on GitHub">std/perf/bench.blood ↗</a></div>

```blood sig
pub struct std.perf.Bencher
```

Closure-free micro-benchmark cursor driven by `while b.step() { ... }` (or `while b.step_hw(hw)`
to record hardware PMU counters using a caller-owned linear `HwCounters` handle).
Code before the first step call is untimed setup; views, `mut` borrows, and `fails` propagation
work directly in the loop body. Owns zero OS descriptors.

<div class="ref-members" id="of-std-perf-Bencher">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-perf-Bencher-finish" data-of="std.perf.Bencher"><a class="ref-name" href="#std-perf-Bencher-finish">std.perf.Bencher.finish</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/perf/bench.blood#L557" target="_blank" rel="noopener" title="std.perf.Bencher.finish on GitHub">std/perf/bench.blood ↗</a></div>

```blood sig
pub fn std.perf.Bencher.finish(b: std.perf.Bencher) -> std.perf.BenchReport
```

Computes the canonical `BenchReport` from the batches recorded by `b`.

<div class="ref-item" id="std-perf-Bencher-new" data-of="std.perf.Bencher"><a class="ref-name" href="#std-perf-Bencher-new">std.perf.Bencher.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/perf/bench.blood#L369" target="_blank" rel="noopener" title="std.perf.Bencher.new on GitHub">std/perf/bench.blood ↗</a></div>

```blood sig
pub fn std.perf.Bencher.new(name: str) -> std.perf.Bencher
```

Creates a `Bencher` with default config (`5 ms` target batch, `3` warmup, `15` timed samples).

<div class="ref-item" id="std-perf-Bencher-set_bytes_per_iter" data-of="std.perf.Bencher"><a class="ref-name" href="#std-perf-Bencher-set_bytes_per_iter">std.perf.Bencher.set_bytes_per_iter</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/perf/bench.blood#L393" target="_blank" rel="noopener" title="std.perf.Bencher.set_bytes_per_iter on GitHub">std/perf/bench.blood ↗</a></div>

```blood sig
pub fn std.perf.Bencher.set_bytes_per_iter(mut b: std.perf.Bencher, bytes: u64)
```

Sets bytes processed per iteration (e.g. after untimed fixture setup computes input size).

<div class="ref-item" id="std-perf-Bencher-step" data-of="std.perf.Bencher"><a class="ref-name" href="#std-perf-Bencher-step">std.perf.Bencher.step</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/perf/bench.blood#L521" target="_blank" rel="noopener" title="std.perf.Bencher.step on GitHub">std/perf/bench.blood ↗</a></div>

```blood sig
pub fn std.perf.Bencher.step(mut b: std.perf.Bencher) -> bool
```

Advances the benchmark by one iteration (clock + allocations only).
Hot path inside a batch is a single decrement and branch.

<div class="ref-item" id="std-perf-Bencher-step_hw" data-of="std.perf.Bencher"><a class="ref-name" href="#std-perf-Bencher-step_hw">std.perf.Bencher.step_hw</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/perf/bench.blood#L537" target="_blank" rel="noopener" title="std.perf.Bencher.step_hw on GitHub">std/perf/bench.blood ↗</a></div>

```blood sig
pub fn std.perf.Bencher.step_hw(mut b: std.perf.Bencher, hw: std.perf.HwCounters) -> bool
```

Advances the benchmark by one iteration, sampling caller-owned `hw` at each batch boundary.
Hot path inside a batch is a single decrement and branch.

<div class="ref-item" id="std-perf-Bencher-with_config" data-of="std.perf.Bencher"><a class="ref-name" href="#std-perf-Bencher-with_config">std.perf.Bencher.with_config</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/perf/bench.blood#L375" target="_blank" rel="noopener" title="std.perf.Bencher.with_config on GitHub">std/perf/bench.blood ↗</a></div>

```blood sig
pub fn std.perf.Bencher.with_config(name: str, cfg: std.perf.BenchConfig) -> std.perf.Bencher
```

Creates a `Bencher` with explicit `cfg`, pre-reserving sample vectors so batch recording does
not reallocate mid-benchmark.

</div>

<div class="ref-item" id="std-perf-BenchHwStats"><a class="ref-name" href="#std-perf-BenchHwStats">std.perf.BenchHwStats</a><a class="ref-of" href="#of-std-perf-BenchHwStats">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/perf/bench.blood#L55" target="_blank" rel="noopener" title="std.perf.BenchHwStats on GitHub">std/perf/bench.blood ↗</a></div>

```blood sig
pub struct std.perf.BenchHwStats { instr_per_iter: std.Option<f64>, cycles_per_iter: std.Option<f64>, branch_misses_per_iter: std.Option<f64>, cache_misses_per_iter: std.Option<f64> }
```

Median per-iteration hardware counter deltas across timed batches.
Counters unavailable on the host remain `Option.None` (`null` in JSON), never `0`.

<div class="ref-members" id="of-std-perf-BenchHwStats">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-perf-BenchHwStats-from_samples" data-of="std.perf.BenchHwStats"><a class="ref-name" href="#std-perf-BenchHwStats-from_samples">std.perf.BenchHwStats.from_samples</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/perf/bench.blood#L228" target="_blank" rel="noopener" title="std.perf.BenchHwStats.from_samples on GitHub">std/perf/bench.blood ↗</a></div>

```blood sig
pub fn std.perf.BenchHwStats.from_samples(samples: [std.perf.HwSample], iters_per_sample: u64) -> Option<std.perf.BenchHwStats>
```

Pure median per-iteration summary across batch `HwSample` deltas.
Returns `None` when no counter had any valid reading.

</div>

<div class="ref-item" id="std-perf-BenchReport"><a class="ref-name" href="#std-perf-BenchReport">std.perf.BenchReport</a><a class="ref-of" href="#of-std-perf-BenchReport">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/perf/bench.blood#L64" target="_blank" rel="noopener" title="std.perf.BenchReport on GitHub">std/perf/bench.blood ↗</a></div>

```blood sig
pub struct std.perf.BenchReport { name: str, stats: BenchStats, bytes_per_iter: std.Option<u64>, mb_per_sec: std.Option<f64>, hw: std.Option<BenchHwStats>, rss_bytes: std.Option<u64>, peak_rss_bytes: std.Option<u64>, checksum: u64, batch_ns: std.Vec<u64> }
```

Presentation-free benchmark report emitted by `Bencher.finish`.

<div class="ref-members" id="of-std-perf-BenchReport">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-perf-BenchReport-to_json" data-of="std.perf.BenchReport"><a class="ref-name" href="#std-perf-BenchReport-to_json">std.perf.BenchReport.to_json</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/perf/bench.blood#L77" target="_blank" rel="noopener" title="std.perf.BenchReport.to_json on GitHub">std/perf/bench.blood ↗</a></div>

```blood sig
pub fn std.perf.BenchReport.to_json(r: std.perf.BenchReport) -> str
```

Encodes `r` as canonical RFC 8259 JSON with zero ANSI or chart formatting.

</div>

<div class="ref-item" id="std-perf-BenchSample"><a class="ref-name" href="#std-perf-BenchSample">std.perf.BenchSample</a><a class="ref-of" href="#of-std-perf-BenchSample">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/perf/bench.blood#L83" target="_blank" rel="noopener" title="std.perf.BenchSample on GitHub">std/perf/bench.blood ↗</a></div>

```blood sig
pub struct std.perf.BenchSample { name: str, wall_ns: u64, round: std.Option<u64>, seq: std.Option<u64>, exit_code: std.Option<i32>, stdout_bytes: std.Option<u64>, digest: std.Option<str>, peak_rss_bytes: std.Option<u64>, instructions: std.Option<u64>, cycles: std.Option<u64>, branch_misses: std.Option<u64>, hw_time_enabled: std.Option<u64>, hw_time_running: std.Option<u64>, bytes: std.Option<u64>, coded_bytes: std.Option<u64> }
```

One benchmark sample record compatible with `bbench --ingest-jsonl`.

<div class="ref-members" id="of-std-perf-BenchSample">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-perf-BenchSample-to_json" data-of="std.perf.BenchSample"><a class="ref-name" href="#std-perf-BenchSample-to_json">std.perf.BenchSample.to_json</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/perf/bench.blood#L114" target="_blank" rel="noopener" title="std.perf.BenchSample.to_json on GitHub">std/perf/bench.blood ↗</a></div>

```blood sig
pub fn std.perf.BenchSample.to_json(s: std.perf.BenchSample) -> str
```

Encodes `s` as a single compact RFC 8259 JSON line for `bbench --ingest-jsonl`.

<div class="ref-item" id="std-perf-BenchSample-with_hw" data-of="std.perf.BenchSample"><a class="ref-name" href="#std-perf-BenchSample-with_hw">std.perf.BenchSample.with_hw</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/perf/bench.blood#L102" target="_blank" rel="noopener" title="std.perf.BenchSample.with_hw on GitHub">std/perf/bench.blood ↗</a></div>

```blood sig
pub fn std.perf.BenchSample.with_hw(move s: std.perf.BenchSample, hw: std.perf.HwSample) -> std.perf.BenchSample
```

Copies the hardware PMU counter fields and residency times from `hw` into `s`.

</div>

<div class="ref-item" id="std-perf-BenchStats"><a class="ref-name" href="#std-perf-BenchStats">std.perf.BenchStats</a><a class="ref-of" href="#of-std-perf-BenchStats">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/perf/bench.blood#L37" target="_blank" rel="noopener" title="std.perf.BenchStats on GitHub">std/perf/bench.blood ↗</a></div>

```blood sig
pub struct std.perf.BenchStats { samples: u64, iters_per_sample: u64, total_iters: u64, total_ns: u64, min_ns_per_iter: f64, median_ns_per_iter: f64, mean_ns_per_iter: f64, p95_ns_per_iter: f64, max_ns_per_iter: f64, allocs_per_iter: f64, heap_bytes_per_iter: f64, buffer_copies_per_iter: f64 }
```

Summary statistics over timed benchmark batches (all rates in nanoseconds per iteration).

<div class="ref-members" id="of-std-perf-BenchStats">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-perf-BenchStats-from_batches" data-of="std.perf.BenchStats"><a class="ref-name" href="#std-perf-BenchStats-from_batches">std.perf.BenchStats.from_batches</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/perf/bench.blood#L170" target="_blank" rel="noopener" title="std.perf.BenchStats.from_batches on GitHub">std/perf/bench.blood ↗</a></div>

```blood sig
pub fn std.perf.BenchStats.from_batches(batch_ns: [u64], batch_allocs: [u64], iters_per_sample: u64) -> std.perf.BenchStats
```

Pure summary of batch elapsed nanoseconds and allocation counts.

</div>

<div class="ref-item" id="std-perf-EpochLock"><a class="ref-name" href="#std-perf-EpochLock">std.perf.EpochLock</a><a class="ref-of" href="#of-std-perf-EpochLock">6 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/perf/epoch_lock.blood#L55" target="_blank" rel="noopener" title="std.perf.EpochLock on GitHub">std/perf/epoch_lock.blood ↗</a></div>

```blood sig
pub linear struct std.perf.EpochLock
```

One epoch of the lock in `dir`, held by `owner`. `release` gives it back.

<div class="ref-members" id="of-std-perf-EpochLock">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-perf-EpochLock-epoch" data-of="std.perf.EpochLock"><a class="ref-name" href="#std-perf-EpochLock-epoch">std.perf.EpochLock.epoch</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/perf/epoch_lock.blood#L374" target="_blank" rel="noopener" title="std.perf.EpochLock.epoch on GitHub">std/perf/epoch_lock.blood ↗</a></div>

```blood sig
pub fn std.perf.EpochLock.epoch(l: std.perf.EpochLock) -> u64
```

The epoch this handle holds.

<div class="ref-item" id="std-perf-EpochLock-peek" data-of="std.perf.EpochLock"><a class="ref-name" href="#std-perf-EpochLock-peek">std.perf.EpochLock.peek</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/perf/epoch_lock.blood#L363" target="_blank" rel="noopener" title="std.perf.EpochLock.peek on GitHub">std/perf/epoch_lock.blood ↗</a></div>

```blood sig
pub fn std.perf.EpochLock.peek(dir: str) -> Option<std.perf.EpochRecord> needs { std.sys.Fs } fails { std.sys.IoError }
```

The record of the lock's current epoch in `dir`, or `None` when it holds no readable one.

<div class="ref-item" id="std-perf-EpochLock-release" data-of="std.perf.EpochLock"><a class="ref-name" href="#std-perf-EpochLock-release">std.perf.EpochLock.release</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/perf/epoch_lock.blood#L418" target="_blank" rel="noopener" title="std.perf.EpochLock.release on GitHub">std/perf/epoch_lock.blood ↗</a></div>

```blood sig
pub fn std.perf.EpochLock.release(move l: std.perf.EpochLock) needs { std.sys.Fs, std.sys.Clock } fails { std.sys.IoError, std.perf.LockLost }
```

Gives the epoch back: its record stays as the directory's top, marked `Released`, so the
next owner takes the following epoch at once. A newer owner that reclaimed and pruned the
epoch while this call was rewriting it would see that file come back, so it is removed again
whenever the epoch is no longer the top.

<div class="ref-item" id="std-perf-EpochLock-release_quiet" data-of="std.perf.EpochLock"><a class="ref-name" href="#std-perf-EpochLock-release_quiet">std.perf.EpochLock.release_quiet</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/perf/epoch_lock.blood#L427" target="_blank" rel="noopener" title="std.perf.EpochLock.release_quiet on GitHub">std/perf/epoch_lock.blood ↗</a></div>

```blood sig
pub fn std.perf.EpochLock.release_quiet(move l: std.perf.EpochLock) needs { std.sys.Fs, std.sys.Clock }
```

Releases `l` and drops any failure, the cleanup a scope runs on its way out
(`errdefer std.perf.EpochLock.release_quiet(move l)`); a stale holder simply loses the lock.

<div class="ref-item" id="std-perf-EpochLock-renew" data-of="std.perf.EpochLock"><a class="ref-name" href="#std-perf-EpochLock-renew">std.perf.EpochLock.renew</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/perf/epoch_lock.blood#L400" target="_blank" rel="noopener" title="std.perf.EpochLock.renew on GitHub">std/perf/epoch_lock.blood ↗</a></div>

```blood sig
pub fn std.perf.EpochLock.renew(mut l: std.perf.EpochLock) needs { std.sys.Fs, std.sys.Clock } fails { std.sys.IoError, std.perf.LockLost }
```

Restarts the stale timeout for a run longer than `stale_after_ns` by taking the next epoch
over the one `l` holds. Renewing publishes the same name a contender reclaiming the held
epoch as stale would, so exactly one of them wins it: a holder that loses fails `LockLost`
and never believes it still holds the lock beside the new owner. Fails `Invalid` when the
held epoch is the last one a name can carry.

<div class="ref-item" id="std-perf-EpochLock-try_acquire" data-of="std.perf.EpochLock"><a class="ref-name" href="#std-perf-EpochLock-try_acquire">std.perf.EpochLock.try_acquire</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/perf/epoch_lock.blood#L347" target="_blank" rel="noopener" title="std.perf.EpochLock.try_acquire on GitHub">std/perf/epoch_lock.blood ↗</a></div>

```blood sig
pub fn std.perf.EpochLock.try_acquire(dir: str, owner: str, cfg: std.perf.EpochLockConfig) -> std.perf.EpochLock needs { std.sys.Fs, std.sys.Clock } fails { std.sys.IoError, std.perf.LockBusy }
```

Takes the lock in `dir` (created when missing) for `owner` without waiting: the next epoch
when the directory holds none, a released one, or a stale one; fails `LockBusy` naming the
live holder otherwise. Fails `TimedOut` if other contenders keep changing the directory
through every retry.

</div>

<div class="ref-item" id="std-perf-EpochLockConfig"><a class="ref-name" href="#std-perf-EpochLockConfig">std.perf.EpochLockConfig</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/perf/epoch_lock.blood#L49" target="_blank" rel="noopener" title="std.perf.EpochLockConfig on GitHub">std/perf/epoch_lock.blood ↗</a></div>

```blood sig
pub struct std.perf.EpochLockConfig { stale_after_ns: u64 }
```

Setup shared by every owner of one lock directory.

- `stale_after_ns: u64`: How long a held epoch may go without `renew` before another owner may reclaim it.

<div class="ref-item" id="std-perf-EpochRecord"><a class="ref-name" href="#std-perf-EpochRecord">std.perf.EpochRecord</a><a class="ref-of" href="#of-std-perf-EpochRecord">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/perf/epoch_lock.blood#L39" target="_blank" rel="noopener" title="std.perf.EpochRecord on GitHub">std/perf/epoch_lock.blood ↗</a></div>

```blood sig
pub struct std.perf.EpochRecord { epoch: u64, owner: str, since_ns: u64, state: EpochState }
```

What one epoch file holds.

- `since_ns: u64`: `std.sys.Clock` reading when the epoch was taken, last renewed, or released.

<div class="ref-members" id="of-std-perf-EpochRecord">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-perf-EpochRecord-is_live" data-of="std.perf.EpochRecord"><a class="ref-name" href="#std-perf-EpochRecord-is_live">std.perf.EpochRecord.is_live</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/perf/epoch_lock.blood#L76" target="_blank" rel="noopener" title="std.perf.EpochRecord.is_live on GitHub">std/perf/epoch_lock.blood ↗</a></div>

```blood sig
pub fn std.perf.EpochRecord.is_live(r: std.perf.EpochRecord, now_ns: u64, cfg: std.perf.EpochLockConfig) -> bool
```

Whether `r` still holds the lock at clock reading `now_ns`.

</div>

<div class="ref-item" id="std-perf-HwCounters"><a class="ref-name" href="#std-perf-HwCounters">std.perf.HwCounters</a><a class="ref-of" href="#of-std-perf-HwCounters">12 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/perf.blood#L1150" target="_blank" rel="noopener" title="std.perf.HwCounters on GitHub">std/perf.blood ↗</a></div>

```blood sig
pub linear struct std.perf.HwCounters
```

Linear handle to user-space hardware performance counters.
Open once (`open`), sample cheaply (`read`), and release explicitly (`close(move hw)`).
Linux reads calling-thread counters atomically via a `PERF_FORMAT_GROUP` leader
(`perf_event_open` with `pid = 0`, binding the kernel's default PMU on hybrid hosts; see
[`std.perf.InstCounter`](std-perf.html#std-perf-InstCounter) for summed `cpu_core` + `cpu_atom` instructions); macOS reads
unprivileged **process-wide** instructions and
cycles via `proc_pid_rusage(getpid(), RUSAGE_INFO_V4)` (so sibling threads contribute when
multi-threaded). Unavailable counters return `Option.None`, never `0`.

<div class="ref-members" id="of-std-perf-HwCounters">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-perf-HwCounters-available" data-of="std.perf.HwCounters"><a class="ref-name" href="#std-perf-HwCounters-available">std.perf.HwCounters.available</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/perf.blood#L1414" target="_blank" rel="noopener" title="std.perf.HwCounters.available on GitHub">std/perf.blood ↗</a></div>

```blood sig
pub fn std.perf.HwCounters.available(hw: std.perf.HwCounters) -> bool
```

Whether this handle reports any counter: a `PERF_FORMAT_GROUP` leader, a Darwin rusage probe,
or any of the four descriptors `open` takes. `none`, and a host that refused every descriptor,
answer false; the `open_profile_*` handles are read by `snap_extended`, not `read`.

<div class="ref-item" id="std-perf-HwCounters-close" data-of="std.perf.HwCounters"><a class="ref-name" href="#std-perf-HwCounters-close">std.perf.HwCounters.close</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/perf.blood#L1475" target="_blank" rel="noopener" title="std.perf.HwCounters.close on GitHub">std/perf.blood ↗</a></div>

```blood sig
pub fn std.perf.HwCounters.close(move hw: std.perf.HwCounters)
```

Closes all open counter descriptors, consuming the linear handle.

<div class="ref-item" id="std-perf-HwCounters-none" data-of="std.perf.HwCounters"><a class="ref-name" href="#std-perf-HwCounters-none">std.perf.HwCounters.none</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/perf.blood#L1181" target="_blank" rel="noopener" title="std.perf.HwCounters.none on GitHub">std/perf.blood ↗</a></div>

```blood sig
pub fn std.perf.HwCounters.none() -> std.perf.HwCounters
```

An inactive `HwCounters` handle holding zero OS descriptors; every `read` returns all `None`.

<div class="ref-item" id="std-perf-HwCounters-open" data-of="std.perf.HwCounters"><a class="ref-name" href="#std-perf-HwCounters-open">std.perf.HwCounters.open</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/perf.blood#L1199" target="_blank" rel="noopener" title="std.perf.HwCounters.open on GitHub">std/perf.blood ↗</a></div>

```blood sig
pub fn std.perf.HwCounters.open() -> std.perf.HwCounters
```

Opens all supported user-space hardware counters (calling thread on Linux; process-wide via
`proc_pid_rusage(getpid())` on macOS).
Counters refused by the kernel or unsupported on the host stay `Option.None` on `read`.

<div class="ref-item" id="std-perf-HwCounters-open_inherited" data-of="std.perf.HwCounters"><a class="ref-name" href="#std-perf-HwCounters-open_inherited">std.perf.HwCounters.open_inherited</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/perf.blood#L1279" target="_blank" rel="noopener" title="std.perf.HwCounters.open_inherited on GitHub">std/perf.blood ↗</a></div>

```blood sig
pub fn std.perf.HwCounters.open_inherited() -> std.perf.HwCounters needs { std.sys.Process }
```

Opens inherited user-space hardware counters (+ optional x86-64 raw STLF stalls) for child runs.
Charges the five descriptors it may hold against the process-wide self-PMU budget, like
`open`, so a privileged profiler cannot exhaust the FD table; `close` releases what it charged.
Returns an inactive `HwCounters.none()` when the active `std.sys.Process` layer is not
[`std.sys.SystemProcess`](std-sys.html#std-sys-SystemProcess).

<div class="ref-item" id="std-perf-HwCounters-open_profile_aux" data-of="std.perf.HwCounters"><a class="ref-name" href="#std-perf-HwCounters-open_profile_aux">std.perf.HwCounters.open_profile_aux</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/perf.blood#L1376" target="_blank" rel="noopener" title="std.perf.HwCounters.open_profile_aux on GitHub">std/perf.blood ↗</a></div>

```blood sig
pub fn std.perf.HwCounters.open_profile_aux() -> std.perf.HwCounters needs { std.sys.Process }
```

Opens the <=3-active-fd auxiliary inherited bank: same-run `cycles`, AMD Zen 4 raw backend
stalls (`0x100001ea0`), and raw `STLF` (`0x0224`); probes `LLC` (`None` on KVM `ENOENT`).
Its fd ceiling is 3 (`cycles` + backend stall + one of `STLF`/`LLC`/`cache-misses`), so it
charges three descriptors against the process-wide self-PMU budget; `close` releases them.
Returns an inactive `HwCounters.none()` when the active `std.sys.Process` layer is not
[`std.sys.SystemProcess`](std-sys.html#std-sys-SystemProcess).

<div class="ref-item" id="std-perf-HwCounters-open_profile_core" data-of="std.perf.HwCounters"><a class="ref-name" href="#std-perf-HwCounters-open_profile_core">std.perf.HwCounters.open_profile_core</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/perf.blood#L1320" target="_blank" rel="noopener" title="std.perf.HwCounters.open_profile_core on GitHub">std/perf.blood ↗</a></div>

```blood sig
pub fn std.perf.HwCounters.open_profile_core() -> std.perf.HwCounters needs { std.sys.Process }
```

Opens the 3-counter core inherited bank (`instructions`, `cycles`, `branch_misses`) with
`time_enabled / time_running` scaling. Capping active inherited fds at 3 avoids a Linux 6.12
KVM Zen 4 vPMU bug where `inherit=1` PMC slot >= 3 silently reads 0 across child exec. Charges
its three descriptors against the process-wide self-PMU budget; `close` releases them.
Returns an inactive `HwCounters.none()` when the active `std.sys.Process` layer is not
[`std.sys.SystemProcess`](std-sys.html#std-sys-SystemProcess).

<div class="ref-item" id="std-perf-HwCounters-open_profile_mem" data-of="std.perf.HwCounters"><a class="ref-name" href="#std-perf-HwCounters-open_profile_mem">std.perf.HwCounters.open_profile_mem</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/perf.blood#L1349" target="_blank" rel="noopener" title="std.perf.HwCounters.open_profile_mem on GitHub">std/perf.blood ↗</a></div>

```blood sig
pub fn std.perf.HwCounters.open_profile_mem() -> std.perf.HwCounters needs { std.sys.Process }
```

Opens the 3-counter cache/frontend inherited bank (`L1d`, `dTLB`, `stalled-cycles-frontend`).
Charges its three descriptors against the process-wide self-PMU budget; `close` releases them.
Returns an inactive `HwCounters.none()` when the active `std.sys.Process` layer is not
[`std.sys.SystemProcess`](std-sys.html#std-sys-SystemProcess).

<div class="ref-item" id="std-perf-HwCounters-read" data-of="std.perf.HwCounters"><a class="ref-name" href="#std-perf-HwCounters-read">std.perf.HwCounters.read</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/perf.blood#L1427" target="_blank" rel="noopener" title="std.perf.HwCounters.read on GitHub">std/perf.blood ↗</a></div>

```blood sig
pub fn std.perf.HwCounters.read(hw: std.perf.HwCounters) -> std.perf.HwSample
```

Reads cumulative counter values; unavailable counters are `Option.None`.
Intentionally leaves `time_enabled` and `time_running` as `Option.None` on all platforms
(including `Span.end_with` and `Bencher.step_hw`); only `open_profile_{core,mem,aux}` +
`snap_extended` + `HwExtended.diff` populate them.

<div class="ref-item" id="std-perf-HwCounters-read_stlf" data-of="std.perf.HwCounters"><a class="ref-name" href="#std-perf-HwCounters-read_stlf">std.perf.HwCounters.read_stlf</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/perf.blood#L1311" target="_blank" rel="noopener" title="std.perf.HwCounters.read_stlf on GitHub">std/perf.blood ↗</a></div>

```blood sig
pub fn std.perf.HwCounters.read_stlf(hw: std.perf.HwCounters) -> Option<u64>
```

Optional raw STLF stall counter (`Option.None` when unavailable, never fake `0`).

<div class="ref-item" id="std-perf-HwCounters-snap_extended" data-of="std.perf.HwCounters"><a class="ref-name" href="#std-perf-HwCounters-snap_extended">std.perf.HwCounters.snap_extended</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/perf.blood#L1407" target="_blank" rel="noopener" title="std.perf.HwCounters.snap_extended on GitHub">std/perf.blood ↗</a></div>

```blood sig
pub fn std.perf.HwCounters.snap_extended(hw: std.perf.HwCounters) -> std.perf.HwExtSnap
```

Captures raw `(value, time_enabled, time_running)` readings from a profile counter handle.

<div class="ref-item" id="std-perf-HwCounters-span" data-of="std.perf.HwCounters"><a class="ref-name" href="#std-perf-HwCounters-span">std.perf.HwCounters.span</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/perf.blood#L1469" target="_blank" rel="noopener" title="std.perf.HwCounters.span on GitHub">std/perf.blood ↗</a></div>

```blood sig
pub fn std.perf.HwCounters.span(hw: std.perf.HwCounters) -> std.perf.Span
```

Starts a `Span` seeded with a reading from `hw`. Finish with `Span.end_with(move s, hw)`.

</div>

<div class="ref-item" id="std-perf-HwExtended"><a class="ref-name" href="#std-perf-HwExtended">std.perf.HwExtended</a><a class="ref-of" href="#of-std-perf-HwExtended">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/perf.blood#L1033" target="_blank" rel="noopener" title="std.perf.HwExtended on GitHub">std/perf.blood ↗</a></div>

```blood sig
pub struct std.perf.HwExtended { instructions: std.Option<u64>, cycles: std.Option<u64>, branch_misses: std.Option<u64>, cache_misses: std.Option<u64>, l1d_misses: std.Option<u64>, dtlb_misses: std.Option<u64>, llc_misses: std.Option<u64>, fe_stalls: std.Option<u64>, be_stall_slots: std.Option<u64>, stlf_stalls: std.Option<u64>, be_dispatch_width: u8, time_enabled: std.Option<u64>, time_running: std.Option<u64> }
```

Extended snapshot or scaled delta of inherited child PMU counters for `blood profile`.
Unavailable counters (e.g. `LLC` `ENOENT` on KVM, non-AMD `be_stall_slots`) stay `Option.None`.

<div class="ref-members" id="of-std-perf-HwExtended">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-perf-HwExtended-diff" data-of="std.perf.HwExtended"><a class="ref-name" href="#std-perf-HwExtended-diff">std.perf.HwExtended.diff</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/perf.blood#L1078" target="_blank" rel="noopener" title="std.perf.HwExtended.diff on GitHub">std/perf.blood ↗</a></div>

```blood sig
pub fn std.perf.HwExtended.diff(after: std.perf.HwExtSnap, before: std.perf.HwExtSnap) -> std.perf.HwExtended
```

Per-counter `time_enabled / time_running`-scaled delta `after - before`.
`time_enabled` and `time_running` report the lowest-residency (`dr / de`) non-regressing
counter delta with `de > 0` (including unscheduled counters with `dr == 0`), or `Option.None`
when no counter advanced `time_enabled`.
Each counter clamps `dr` to `de` (`dr <= de`) before comparing residency, matching
`scale_perf_delta` and `bbench --ingest-jsonl`. For residency helpers, `enabled == 0` yields
`mux_residency_pct = None` and `is_full_mux = false`, and `(None, None)` yields
`is_full_mux = false`.

<div class="ref-item" id="std-perf-HwExtended-empty" data-of="std.perf.HwExtended"><a class="ref-name" href="#std-perf-HwExtended-empty">std.perf.HwExtended.empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/perf.blood#L1065" target="_blank" rel="noopener" title="std.perf.HwExtended.empty on GitHub">std/perf.blood ↗</a></div>

```blood sig
pub fn std.perf.HwExtended.empty() -> std.perf.HwExtended
```

</div>

<div class="ref-item" id="std-perf-HwExtSnap"><a class="ref-name" href="#std-perf-HwExtSnap">std.perf.HwExtSnap</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/perf.blood#L1051" target="_blank" rel="noopener" title="std.perf.HwExtSnap on GitHub">std/perf.blood ↗</a></div>

```blood sig
pub struct std.perf.HwExtSnap
```

Raw scaled readings captured before/after a child run for `HwExtended.diff`.

<div class="ref-item" id="std-perf-HwSample"><a class="ref-name" href="#std-perf-HwSample">std.perf.HwSample</a><a class="ref-of" href="#of-std-perf-HwSample">3 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/perf.blood#L943" target="_blank" rel="noopener" title="std.perf.HwSample on GitHub">std/perf.blood ↗</a></div>

```blood sig
pub struct std.perf.HwSample { instructions: std.Option<u64>, cycles: std.Option<u64>, branch_misses: std.Option<u64>, cache_misses: std.Option<u64>, time_enabled: std.Option<u64>, time_running: std.Option<u64> }
```

Snapshot or delta of user-space hardware performance counters.
Every unavailable counter is `Option.None` — never a fake `0`.
`HwCounters.read` (including `Span.end_with` and `Bencher.step_hw`) intentionally leaves
`time_enabled` and `time_running` as `Option.None` on all platforms; only
`open_profile_{core,mem,aux}` + `snap_extended` + `HwExtended.diff` populate them.

<div class="ref-members" id="of-std-perf-HwSample">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-perf-HwSample-any" data-of="std.perf.HwSample"><a class="ref-name" href="#std-perf-HwSample-any">std.perf.HwSample.any</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/perf.blood#L963" target="_blank" rel="noopener" title="std.perf.HwSample.any on GitHub">std/perf.blood ↗</a></div>

```blood sig
pub fn std.perf.HwSample.any(s: std.perf.HwSample) -> bool
```

<div class="ref-item" id="std-perf-HwSample-diff" data-of="std.perf.HwSample"><a class="ref-name" href="#std-perf-HwSample-diff">std.perf.HwSample.diff</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/perf.blood#L977" target="_blank" rel="noopener" title="std.perf.HwSample.diff on GitHub">std/perf.blood ↗</a></div>

```blood sig
pub fn std.perf.HwSample.diff(after: std.perf.HwSample, before: std.perf.HwSample) -> std.perf.HwSample
```

Per-counter delta `after - before`; yields `None` if either reading is `None` or regressed.
When both `time_enabled` and `time_running` deltas are present, `time_running` is clamped to
`time_enabled` (`dr <= de`), matching `scale_perf_delta` and `bbench --ingest-jsonl`.
A one-sided regression or `None` still emits the other residency delta unchanged (e.g.
`(Some(de), None)`). For residency helpers, `enabled == 0` yields
`mux_residency_pct = None` and `is_full_mux = false`, and `(None, None)` yields
`is_full_mux = false`.

<div class="ref-item" id="std-perf-HwSample-empty" data-of="std.perf.HwSample"><a class="ref-name" href="#std-perf-HwSample-empty">std.perf.HwSample.empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/perf.blood#L952" target="_blank" rel="noopener" title="std.perf.HwSample.empty on GitHub">std/perf.blood ↗</a></div>

```blood sig
pub fn std.perf.HwSample.empty() -> std.perf.HwSample
```

</div>

<div class="ref-item" id="std-perf-InstCounter"><a class="ref-name" href="#std-perf-InstCounter">std.perf.InstCounter</a><a class="ref-of" href="#of-std-perf-InstCounter">4 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/perf.blood#L1642" target="_blank" rel="noopener" title="std.perf.InstCounter on GitHub">std/perf.blood ↗</a></div>

```blood sig
pub linear struct std.perf.InstCounter
```

Linear handle to the calling thread's user-space retired-instruction hardware counter.
Preserved for existing callers (`bench/bvr`); prefer `HwCounters` for multi-counter groups,
noting that `HwCounters` and `PerfSampler` currently bind only the default PMU on hybrid Linux
hosts whereas `InstCounter` sums `cpu_core` and `cpu_atom`.

<div class="ref-members" id="of-std-perf-InstCounter">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-perf-InstCounter-close" data-of="std.perf.InstCounter"><a class="ref-name" href="#std-perf-InstCounter-close">std.perf.InstCounter.close</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/perf.blood#L1691" target="_blank" rel="noopener" title="std.perf.InstCounter.close on GitHub">std/perf.blood ↗</a></div>

```blood sig
pub fn std.perf.InstCounter.close(move c: std.perf.InstCounter)
```

Closes the counter descriptor(s), consuming the linear handle.

<div class="ref-item" id="std-perf-InstCounter-open" data-of="std.perf.InstCounter"><a class="ref-name" href="#std-perf-InstCounter-open">std.perf.InstCounter.open</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/perf.blood#L1656" target="_blank" rel="noopener" title="std.perf.InstCounter.open on GitHub">std/perf.blood ↗</a></div>

```blood sig
pub fn std.perf.InstCounter.open() -> std.perf.InstCounter
```

Opens a user-space hardware instruction counter for the calling thread (capped at 16 concurrent
self-profiling descriptors per process so untrusted `needs {}` callers cannot exhaust FDs).
On hybrid x86-64 Linux hosts exposing `/sys/bus/event_source/devices/cpu_core` and `cpu_atom`,
skips a registered PMU whose `cpus` file is empty (for example P-core-only SKUs or E-cores
disabled in BIOS, hotplug, or a VM; read errors keep the PMU) and opens one extended-type
descriptor per remaining PMU, charging 2 of the 16 slots when both are active and returning an
inactive handle if either active PMU or the 2-slot budget is unavailable so execution on either
core type or across migrations is counted.

<div class="ref-item" id="std-perf-InstCounter-read" data-of="std.perf.InstCounter"><a class="ref-name" href="#std-perf-InstCounter-read">std.perf.InstCounter.read</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/perf.blood#L1685" target="_blank" rel="noopener" title="std.perf.InstCounter.read on GitHub">std/perf.blood ↗</a></div>

```blood sig
pub fn std.perf.InstCounter.read(c: std.perf.InstCounter) -> u64
```

Reads the cumulative retired user-space instruction count, or `0` when unavailable: the lossy
convenience for a suite that ranks counts and never needs the distinction.
[`std.perf.InstCounter.try_read`](std-perf.html#std-perf-InstCounter-try_read) keeps the unavailable state.

<div class="ref-item" id="std-perf-InstCounter-try_read" data-of="std.perf.InstCounter"><a class="ref-name" href="#std-perf-InstCounter-try_read">std.perf.InstCounter.try_read</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/perf.blood#L1676" target="_blank" rel="noopener" title="std.perf.InstCounter.try_read on GitHub">std/perf.blood ↗</a></div>

```blood sig
pub fn std.perf.InstCounter.try_read(c: std.perf.InstCounter) -> Option<u64>
```

Reads the cumulative retired user-space instruction count, or `None` when the counter could
not be opened (no PMU, another host, or an exhausted self-PMU budget), a read failed, or a
hybrid `cpu_core` + `cpu_atom` sum overflowed `u64`. A caller that must tell "no instructions
retired" from "the counter is unavailable" asks this.

</div>

<div class="ref-item" id="std-perf-LockBusy"><a class="ref-name" href="#std-perf-LockBusy">std.perf.LockBusy</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/perf/epoch_lock.blood#L63" target="_blank" rel="noopener" title="std.perf.LockBusy on GitHub">std/perf/epoch_lock.blood ↗</a></div>

```blood sig
pub struct std.perf.LockBusy { holder: EpochRecord }
```

`try_acquire` met a live holder.

<div class="ref-item" id="std-perf-LockLost"><a class="ref-name" href="#std-perf-LockLost">std.perf.LockLost</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/perf/epoch_lock.blood#L70" target="_blank" rel="noopener" title="std.perf.LockLost on GitHub">std/perf/epoch_lock.blood ↗</a></div>

```blood sig
pub struct std.perf.LockLost { epoch: u64, top: std.Option<u64> }
```

`renew` or `release` found the epoch is no longer this owner's: another owner reclaimed it
after it went stale. `top` is the highest epoch in the directory now.

<div class="ref-item" id="std-perf-PairedConfig"><a class="ref-name" href="#std-perf-PairedConfig">std.perf.PairedConfig</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/perf/paired.blood#L47" target="_blank" rel="noopener" title="std.perf.PairedConfig on GitHub">std/perf/paired.blood ↗</a></div>

```blood sig
pub struct std.perf.PairedConfig { pairs: u64, warmup_pairs: u64, checkpoint: std.Option<str> }
```

Setup for one paired run.

- `pairs: u64`: Timed pairs to collect.
- `warmup_pairs: u64`: Untimed pairs run before the timed ones, again after every resume, in the same alternating order.
- `checkpoint: std.Option<str>`: JSONL log holding one [`std.perf.PairedSample`](std-perf.html#std-perf-PairedSample) per line, appended as each timed pair lands. A run opened on an existing log resumes with the pairs it does not hold yet.

<div class="ref-item" id="std-perf-PairedReport"><a class="ref-name" href="#std-perf-PairedReport">std.perf.PairedReport</a><a class="ref-of" href="#of-std-perf-PairedReport">3 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/perf/paired.blood#L246" target="_blank" rel="noopener" title="std.perf.PairedReport on GitHub">std/perf/paired.blood ↗</a></div>

```blood sig
pub struct std.perf.PairedReport { pairs: u64, cand_faster_pairs: u64, base: BenchStats, cand: BenchStats, median_delta_ns: f64, p95_delta_ns: f64, ratio_ci: std.Option<RatioCi>, verdict: std.perf.stats.PerfVerdict }
```

Summary of a paired run. `median_delta_ns` and `p95_delta_ns` are candidate minus base, so a
negative delta means the candidate is faster. Two ratios answer in opposite orientations, as
their sources do: `ratio_ci` is the Hodges-Lehmann `cand / base` time ratio (`< 1.0` means
the candidate is faster), and `verdict` is the paired bootstrap's `base / cand` speedup
(`> 1.0` means the candidate is faster).

- `cand_faster_pairs: u64`: Pairs where the candidate took strictly less time than the base.

<div class="ref-members" id="of-std-perf-PairedReport">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-perf-PairedReport-from_samples" data-of="std.perf.PairedReport"><a class="ref-name" href="#std-perf-PairedReport-from_samples">std.perf.PairedReport.from_samples</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/perf/paired.blood#L259" target="_blank" rel="noopener" title="std.perf.PairedReport.from_samples on GitHub">std/perf/paired.blood ↗</a></div>

```blood sig
pub fn std.perf.PairedReport.from_samples(samples: [std.perf.PairedSample], verdict: std.perf.stats.VerdictConfig) -> std.perf.PairedReport
```

Summarizes `samples`; their order does not change the answer.

<div class="ref-item" id="std-perf-PairedReport-to_json" data-of="std.perf.PairedReport"><a class="ref-name" href="#std-perf-PairedReport-to_json">std.perf.PairedReport.to_json</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/perf/paired.blood#L286" target="_blank" rel="noopener" title="std.perf.PairedReport.to_json on GitHub">std/perf/paired.blood ↗</a></div>

```blood sig
pub fn std.perf.PairedReport.to_json(r: std.perf.PairedReport) -> str
```

`r` as canonical JSON.

<div class="ref-item" id="std-perf-PairedReport-to_table" data-of="std.perf.PairedReport"><a class="ref-name" href="#std-perf-PairedReport-to_table">std.perf.PairedReport.to_table</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/perf/paired.blood#L292" target="_blank" rel="noopener" title="std.perf.PairedReport.to_table on GitHub">std/perf/paired.blood ↗</a></div>

```blood sig
pub fn std.perf.PairedReport.to_table(r: std.perf.PairedReport) -> str
```

`r` as a plain-text table: base, candidate and delta rows of median and p95 nanoseconds, then
the win count, the time-ratio interval and the verdict.

</div>

<div class="ref-item" id="std-perf-PairedRun"><a class="ref-name" href="#std-perf-PairedRun">std.perf.PairedRun</a><a class="ref-of" href="#of-std-perf-PairedRun">5 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/perf/paired.blood#L113" target="_blank" rel="noopener" title="std.perf.PairedRun on GitHub">std/perf/paired.blood ↗</a></div>

```blood sig
pub struct std.perf.PairedRun
```

A paired run in progress. `next` names the pair to run and `record` takes its durations,
so the caller owns how each side is launched and timed.

<div class="ref-members" id="of-std-perf-PairedRun">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-perf-PairedRun-next" data-of="std.perf.PairedRun"><a class="ref-name" href="#std-perf-PairedRun-next">std.perf.PairedRun.next</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/perf/paired.blood#L151" target="_blank" rel="noopener" title="std.perf.PairedRun.next on GitHub">std/perf/paired.blood ↗</a></div>

```blood sig
pub fn std.perf.PairedRun.next(run: std.perf.PairedRun) -> Option<std.perf.PairSlot>
```

The pair to run next, or `None` once every timed pair holds a sample. Warmups come first and
only while a timed pair is still missing.

<div class="ref-item" id="std-perf-PairedRun-open" data-of="std.perf.PairedRun"><a class="ref-name" href="#std-perf-PairedRun-open">std.perf.PairedRun.open</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/perf/paired.blood#L130" target="_blank" rel="noopener" title="std.perf.PairedRun.open on GitHub">std/perf/paired.blood ↗</a></div>

```blood sig
pub fn std.perf.PairedRun.open(move cfg: std.perf.PairedConfig) -> std.perf.PairedRun needs { std.sys.Fs } fails { std.sys.IoError, std.Malformed }
```

Opens a run. With a checkpoint that already exists, its samples are loaded and the run
resumes with the first pair the log lacks; a torn last line is dropped from the file too, so
the next append starts on a fresh line.

<div class="ref-item" id="std-perf-PairedRun-record" data-of="std.perf.PairedRun"><a class="ref-name" href="#std-perf-PairedRun-record">std.perf.PairedRun.record</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/perf/paired.blood#L172" target="_blank" rel="noopener" title="std.perf.PairedRun.record on GitHub">std/perf/paired.blood ↗</a></div>

```blood sig
pub fn std.perf.PairedRun.record(mut run: std.perf.PairedRun, base_ns: u64, cand_ns: u64) -> Option<std.perf.PairedSample> needs { std.sys.Fs } fails { std.sys.IoError }
```

Records the durations of the pair `next` answered. A warmup's durations are discarded. A
timed pair is appended to the checkpoint before the cursor moves, so an interrupted run
neither loses nor repeats a pair; if writing or closing fails, the checkpoint is truncated back
to its prior length on a best-effort basis and the run stays on the same pair. Answers the timed
sample, or `None` for a warmup or a run that is already complete.

<div class="ref-item" id="std-perf-PairedRun-report" data-of="std.perf.PairedRun"><a class="ref-name" href="#std-perf-PairedRun-report">std.perf.PairedRun.report</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/perf/paired.blood#L236" target="_blank" rel="noopener" title="std.perf.PairedRun.report on GitHub">std/perf/paired.blood ↗</a></div>

```blood sig
pub fn std.perf.PairedRun.report(run: std.perf.PairedRun, verdict: std.perf.stats.VerdictConfig) -> std.perf.PairedReport
```

The summary of every timed sample collected so far.

<div class="ref-item" id="std-perf-PairedRun-samples" data-of="std.perf.PairedRun"><a class="ref-name" href="#std-perf-PairedRun-samples">std.perf.PairedRun.samples</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/perf/paired.blood#L231" target="_blank" rel="noopener" title="std.perf.PairedRun.samples on GitHub">std/perf/paired.blood ↗</a></div>

```blood sig
pub fn std.perf.PairedRun.samples(run: std.perf.PairedRun) -> Vec<std.perf.PairedSample>
```

The timed samples collected so far, loaded ones included, in the order they were recorded.

</div>

<div class="ref-item" id="std-perf-PairedSample"><a class="ref-name" href="#std-perf-PairedSample">std.perf.PairedSample</a><a class="ref-of" href="#of-std-perf-PairedSample">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/perf/paired.blood#L60" target="_blank" rel="noopener" title="std.perf.PairedSample on GitHub">std/perf/paired.blood ↗</a></div>

```blood sig
pub struct std.perf.PairedSample { pair_idx: u64, order: PairOrder, base_ns: u64, cand_ns: u64 }
```

One timed pair: base and candidate elapsed nanoseconds measured back to back in `order`.

<div class="ref-members" id="of-std-perf-PairedSample">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-perf-PairedSample-to_jsonl" data-of="std.perf.PairedSample"><a class="ref-name" href="#std-perf-PairedSample-to_jsonl">std.perf.PairedSample.to_jsonl</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/perf/paired.blood#L68" target="_blank" rel="noopener" title="std.perf.PairedSample.to_jsonl on GitHub">std/perf/paired.blood ↗</a></div>

```blood sig
pub fn std.perf.PairedSample.to_jsonl(s: std.perf.PairedSample) -> str
```

`s` as one JSONL line, newline included.

</div>

<div class="ref-item" id="std-perf-PairSlot"><a class="ref-name" href="#std-perf-PairSlot">std.perf.PairSlot</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/perf/paired.blood#L39" target="_blank" rel="noopener" title="std.perf.PairSlot on GitHub">std/perf/paired.blood ↗</a></div>

```blood sig
pub struct std.perf.PairSlot { phase: PairPhase, pair_idx: u64, order: PairOrder }
```

The pair [`std.perf.PairedRun.next`](std-perf.html#std-perf-PairedRun-next) asks the caller to run: time both sides in `order`, then
hand both durations to [`std.perf.PairedRun.record`](std-perf.html#std-perf-PairedRun-record).

<div class="ref-item" id="std-perf-PerfIpSample"><a class="ref-name" href="#std-perf-PerfIpSample">std.perf.PerfIpSample</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/perf.blood#L1801" target="_blank" rel="noopener" title="std.perf.PerfIpSample on GitHub">std/perf.blood ↗</a></div>

```blood sig
pub struct std.perf.PerfIpSample { ip: u64, callchain: std.Vec<u64> }
```

One `PERF_RECORD_SAMPLE` (`PERF_SAMPLE_IP | PERF_SAMPLE_CALLCHAIN`, user PCs only).

<div class="ref-item" id="std-perf-PerfMmap"><a class="ref-name" href="#std-perf-PerfMmap">std.perf.PerfMmap</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/perf.blood#L1797" target="_blank" rel="noopener" title="std.perf.PerfMmap on GitHub">std/perf.blood ↗</a></div>

```blood sig
pub struct std.perf.PerfMmap { addr: u64, len: u64, pgoff: u64, path: str }
```

Executable mapping captured from `PERF_RECORD_MMAP2` (or `PERF_RECORD_MMAP`).

<div class="ref-item" id="std-perf-PerfSampler"><a class="ref-name" href="#std-perf-PerfSampler">std.perf.PerfSampler</a><a class="ref-of" href="#of-std-perf-PerfSampler">4 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/perf.blood#L1811" target="_blank" rel="noopener" title="std.perf.PerfSampler on GitHub">std/perf.blood ↗</a></div>

```blood sig
pub linear struct std.perf.PerfSampler
```

Linear handle owning a Linux `perf_event_open(2)` fd and its `(1 + N)`-page mmap ring.

<div class="ref-members" id="of-std-perf-PerfSampler">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-perf-PerfSampler-close" data-of="std.perf.PerfSampler"><a class="ref-name" href="#std-perf-PerfSampler-close">std.perf.PerfSampler.close</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/perf.blood#L2045" target="_blank" rel="noopener" title="std.perf.PerfSampler.close on GitHub">std/perf.blood ↗</a></div>

```blood sig
pub fn std.perf.PerfSampler.close(move s: std.perf.PerfSampler)
```

Unmaps the sampling ring buffer and closes the `perf_event_open` descriptor.

<div class="ref-item" id="std-perf-PerfSampler-drain" data-of="std.perf.PerfSampler"><a class="ref-name" href="#std-perf-PerfSampler-drain">std.perf.PerfSampler.drain</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/perf.blood#L2028" target="_blank" rel="noopener" title="std.perf.PerfSampler.drain on GitHub">std/perf.blood ↗</a></div>

```blood sig
pub fn std.perf.PerfSampler.drain(s: std.perf.PerfSampler, mut out: std.perf.PerfTrace)
```

Drains unread ring records into `out` with acquire/release ordering on `data_head`/`data_tail`.
A ring that wrapped past unread records (`avail > data_size`) skips their bytes, advances the
tail to head, and counts one loss epoch, so an overflowing ring never reads as a clean drain.

<div class="ref-item" id="std-perf-PerfSampler-open" data-of="std.perf.PerfSampler"><a class="ref-name" href="#std-perf-PerfSampler-open">std.perf.PerfSampler.open</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/perf.blood#L2015" target="_blank" rel="noopener" title="std.perf.PerfSampler.open on GitHub">std/perf.blood ↗</a></div>

```blood sig
pub fn std.perf.PerfSampler.open(pid: i32, freq_hz: u64, ring_pages: u64) -> Option<std.perf.PerfSampler> needs { std.sys.Process }
```

Opens a Linux `cycles:u` (`PERF_SAMPLE_IP | PERF_SAMPLE_CALLCHAIN`, `mmap2`, `enable_on_exec`)
sampling ring buffer for `pid`. Returns `None` on macOS, when `perf_event_open` is refused, or
when the active `std.sys.Process` layer is not [`std.sys.SystemProcess`](std-sys.html#std-sys-SystemProcess).

<div class="ref-item" id="std-perf-PerfSampler-sample_exec" data-of="std.perf.PerfSampler"><a class="ref-name" href="#std-perf-PerfSampler-sample_exec">std.perf.PerfSampler.sample_exec</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/perf.blood#L2052" target="_blank" rel="noopener" title="std.perf.PerfSampler.sample_exec on GitHub">std/perf.blood ↗</a></div>

```blood sig
pub fn std.perf.PerfSampler.sample_exec(bin: str, args: Vec<str>, freq_hz: u64, ring_pages: u64) -> Option<std.perf.PerfTrace> needs { std.sys.Process }
```

Spawns `bin` with `args` under `cycles:u` sampling (`enable_on_exec=1`), drains records via
`poll(2)` until exit, and returns `None` on macOS, when `perf_event_open` is unavailable, when
the wait itself broke, when the child did not exit `0` (a failed `exec` exits `127`), or when
the active `std.sys.Process` layer is not [`std.sys.SystemProcess`](std-sys.html#std-sys-SystemProcess), so a profile is never
reported for a run that failed.

</div>

<div class="ref-item" id="std-perf-PerfTrace"><a class="ref-name" href="#std-perf-PerfTrace">std.perf.PerfTrace</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/perf.blood#L1808" target="_blank" rel="noopener" title="std.perf.PerfTrace on GitHub">std/perf.blood ↗</a></div>

```blood sig
pub struct std.perf.PerfTrace { freq_hz: u64, samples: std.Vec<PerfIpSample>, mmaps: std.Vec<PerfMmap>, lost: u64 }
```

Records drained from a Linux `perf_event_open(2)` `cycles:u` sampling ring buffer.
`lost` counts the records the kernel dropped (`PERF_RECORD_LOST` events) plus one per ring-wrap
overflow epoch whose unread bytes the drain had to skip, so a sampler that overran its ring
never reads as a clean drain. A clean run leaves it `0`.

<div class="ref-item" id="std-perf-RatioCi"><a class="ref-name" href="#std-perf-RatioCi">std.perf.RatioCi</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/perf/bench.blood#L592" target="_blank" rel="noopener" title="std.perf.RatioCi on GitHub">std/perf/bench.blood ↗</a></div>

```blood sig
pub struct std.perf.RatioCi { ci_lo: f64, median: f64, ci_hi: f64 }
```

Two-sided 95% nonparametric Hodges-Lehmann ratio confidence interval over pairwise
(`cur / prev`) timing combinations (quantile-downsampled to at most 128 positive samples per
side). This is an unpaired all-pairs estimator, not a paired
bootstrap, and its `cur / prev` time orientation means `> 1.0` is slower — the inverse of
`std.perf.stats` and `bbench`'s `baseline / candidate` speedup ratio.

<div class="ref-item" id="std-perf-RusageDelta"><a class="ref-name" href="#std-perf-RusageDelta">std.perf.RusageDelta</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/perf.blood#L640" target="_blank" rel="noopener" title="std.perf.RusageDelta on GitHub">std/perf.blood ↗</a></div>

```blood sig
pub struct std.perf.RusageDelta { peak_rss_bytes: std.Option<u64>, minor_faults: u64, major_faults: u64, voluntary_csw: u64, involuntary_csw: u64, user_ns: u64, sys_ns: u64 }
```

Child `rusage` counters collected from `wait4(2)`.

<div class="ref-item" id="std-perf-Span"><a class="ref-name" href="#std-perf-Span">std.perf.Span</a><a class="ref-of" href="#of-std-perf-Span">5 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/perf.blood#L1720" target="_blank" rel="noopener" title="std.perf.Span on GitHub">std/perf.blood ↗</a></div>

```blood sig
pub linear struct std.perf.Span
```

Linear timing and allocation span. `Span.begin` / `Span.end` perform zero FD syscalls;
use `Span.begin_with_rss` to include `rss_delta` or `hw.span()` / `Span.end_with` for PMU deltas.

<div class="ref-members" id="of-std-perf-Span">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-perf-Span-begin" data-of="std.perf.Span"><a class="ref-name" href="#std-perf-Span-begin">std.perf.Span.begin</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/perf.blood#L1765" target="_blank" rel="noopener" title="std.perf.Span.begin on GitHub">std/perf.blood ↗</a></div>

```blood sig
pub fn std.perf.Span.begin() -> std.perf.Span
```

Starts a zero-FD-syscall span recording `now_ns()`, `heap_allocs()`, `heap_bytes()`, and `buffer_copies()`.

<div class="ref-item" id="std-perf-Span-begin_with" data-of="std.perf.Span"><a class="ref-name" href="#std-perf-Span-begin_with">std.perf.Span.begin_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/perf.blood#L1770" target="_blank" rel="noopener" title="std.perf.Span.begin_with on GitHub">std/perf.blood ↗</a></div>

```blood sig
pub fn std.perf.Span.begin_with(hw: std.perf.HwCounters) -> std.perf.Span
```

Starts a span seeded with a reading from `hw`. Finish with `Span.end_with(move s, hw)`.

<div class="ref-item" id="std-perf-Span-begin_with_rss" data-of="std.perf.Span"><a class="ref-name" href="#std-perf-Span-begin_with_rss">std.perf.Span.begin_with_rss</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/perf.blood#L1777" target="_blank" rel="noopener" title="std.perf.Span.begin_with_rss on GitHub">std/perf.blood ↗</a></div>

```blood sig
pub fn std.perf.Span.begin_with_rss() -> std.perf.Span needs { std.sys.Process }
```

Starts a span that also snapshots `rss_bytes()` at begin and end. Starts without a begin RSS
reading (`rss_delta` stays `None`) when the active `std.sys.Process` layer is not
[`std.sys.SystemProcess`](std-sys.html#std-sys-SystemProcess).

<div class="ref-item" id="std-perf-Span-end" data-of="std.perf.Span"><a class="ref-name" href="#std-perf-Span-end">std.perf.Span.end</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/perf.blood#L1784" target="_blank" rel="noopener" title="std.perf.Span.end on GitHub">std/perf.blood ↗</a></div>

```blood sig
pub fn std.perf.Span.end(move s: std.perf.Span) -> std.perf.SpanDelta
```

Ends `s` and returns its deltas. Makes zero FD syscalls unless started via `begin_with_rss`.

<div class="ref-item" id="std-perf-Span-end_with" data-of="std.perf.Span"><a class="ref-name" href="#std-perf-Span-end_with">std.perf.Span.end_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/perf.blood#L1789" target="_blank" rel="noopener" title="std.perf.Span.end_with on GitHub">std/perf.blood ↗</a></div>

```blood sig
pub fn std.perf.Span.end_with(move s: std.perf.Span, hw: std.perf.HwCounters) -> std.perf.SpanDelta
```

Ends `s` started via `hw.span()`, reading `hw` for hardware counter deltas without opening FDs.

</div>

<div class="ref-item" id="std-perf-SpanDelta"><a class="ref-name" href="#std-perf-SpanDelta">std.perf.SpanDelta</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/perf.blood#L1709" target="_blank" rel="noopener" title="std.perf.SpanDelta on GitHub">std/perf.blood ↗</a></div>

```blood sig
pub struct std.perf.SpanDelta { elapsed_ns: u64, allocs: u64, rss_delta: std.Option<i64>, hw: HwSample, heap_bytes: u64, buffer_copies: u64 }
```

Measurements captured between `Span.begin` and `Span.end`.

<div class="ref-item" id="std-perf-stats-AbbaSlot"><a class="ref-name" href="#std-perf-stats-AbbaSlot">std.perf.stats.AbbaSlot</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/perf/stats.blood#L464" target="_blank" rel="noopener" title="std.perf.stats.AbbaSlot on GitHub">std/perf/stats.blood ↗</a></div>

```blood sig
pub struct std.perf.stats.AbbaSlot { round: u64, index: u64 }
```

One slot in a palindromic ABBA schedule (`blood profile --against` and `bbench`).

<div class="ref-item" id="std-perf-stats-Sample"><a class="ref-name" href="#std-perf-stats-Sample">std.perf.stats.Sample</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/perf/stats.blood#L28" target="_blank" rel="noopener" title="std.perf.stats.Sample on GitHub">std/perf/stats.blood ↗</a></div>

```blood sig
pub struct std.perf.stats.Sample { candidate_ns: u64, baseline_ns: u64 }
```

One paired timing observation from an interleaved ABBA (or ABBA/BAAB) run: the candidate and
baseline elapsed nanoseconds measured next to each other, so drift cancels inside the pair.

- `candidate_ns: u64`: Candidate (A) elapsed nanoseconds for this pair.
- `baseline_ns: u64`: Baseline (B) elapsed nanoseconds for the same pair.

<div class="ref-item" id="std-perf-stats-SpreadSummary"><a class="ref-name" href="#std-perf-stats-SpreadSummary">std.perf.stats.SpreadSummary</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/perf/stats.blood#L442" target="_blank" rel="noopener" title="std.perf.stats.SpreadSummary on GitHub">std/perf/stats.blood ↗</a></div>

```blood sig
pub struct std.perf.stats.SpreadSummary { count: u64, median: f64, relative_mad: f64, relative_iqr: f64 }
```

Robust spread summary for one series of measurements (shared by `blood profile` and callers).

<div class="ref-item" id="std-perf-stats-VerdictConfig"><a class="ref-name" href="#std-perf-stats-VerdictConfig">std.perf.stats.VerdictConfig</a><a class="ref-of" href="#of-std-perf-stats-VerdictConfig">3 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/perf/stats.blood#L68" target="_blank" rel="noopener" title="std.perf.stats.VerdictConfig on GitHub">std/perf/stats.blood ↗</a></div>

```blood sig
pub struct std.perf.stats.VerdictConfig { bootstrap_resamples: u64, confidence_permille: u32, min_effect_permille: u32, min_samples: u64, max_relative_iqr: f64, max_relative_mad: f64, max_relative_gap: f64 }
```

Tunables for `analyze`: at least 6 pairs, a 2% practical effect, and a quiet host
(`IQR <= 10%`, `MAD <= 8%`).

- `bootstrap_resamples: u64`: Percentile-bootstrap resamples. `2000` gives a stable 2.5/97.5 percentile pair; `0` names that default rather than a single degenerate draw.
- `confidence_permille: u32`: Two-sided confidence in thousandths (`950` = 95%); `0` names `950` and anything past `MAX_CONFIDENCE_PERMILLE` clamps to it.
- `min_effect_permille: u32`: Smallest relative speedup worth crowning, in thousandths (`20` = 2%).
- `min_samples: u64`: Fewest usable pairs before any verdict other than `InsufficientSamples`.
- `max_relative_iqr: f64`: Largest `IQR / median` a quiet measurement may show.
- `max_relative_mad: f64`: Largest `MAD / median` a quiet measurement may show.
- `max_relative_gap: f64`: Largest gap between neighbouring sorted ratios that still reads as one population.

<div class="ref-members" id="of-std-perf-stats-VerdictConfig">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-perf-stats-VerdictConfig-default" data-of="std.perf.stats.VerdictConfig"><a class="ref-name" href="#std-perf-stats-VerdictConfig-default">std.perf.stats.VerdictConfig.default</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/perf/stats.blood#L87" target="_blank" rel="noopener" title="std.perf.stats.VerdictConfig.default on GitHub">std/perf/stats.blood ↗</a></div>

```blood sig
pub fn std.perf.stats.VerdictConfig.default() -> VerdictConfig
```

<div class="ref-item" id="std-perf-stats-VerdictConfig-with_confidence" data-of="std.perf.stats.VerdictConfig"><a class="ref-name" href="#std-perf-stats-VerdictConfig-with_confidence">std.perf.stats.VerdictConfig.with_confidence</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/perf/stats.blood#L92" target="_blank" rel="noopener" title="std.perf.stats.VerdictConfig.with_confidence on GitHub">std/perf/stats.blood ↗</a></div>

```blood sig
pub fn std.perf.stats.VerdictConfig.with_confidence(cfg: VerdictConfig, confidence_permille: u32) -> VerdictConfig
```

The same tunables with a different two-sided confidence, in thousandths.

<div class="ref-item" id="std-perf-stats-VerdictConfig-with_min_effect" data-of="std.perf.stats.VerdictConfig"><a class="ref-name" href="#std-perf-stats-VerdictConfig-with_min_effect">std.perf.stats.VerdictConfig.with_min_effect</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/perf/stats.blood#L105" target="_blank" rel="noopener" title="std.perf.stats.VerdictConfig.with_min_effect on GitHub">std/perf/stats.blood ↗</a></div>

```blood sig
pub fn std.perf.stats.VerdictConfig.with_min_effect(cfg: VerdictConfig, min_effect_permille: u32) -> VerdictConfig
```

The same tunables with a different minimum practical effect, in thousandths.

</div>


## Enums

<div class="ref-item" id="std-perf-EpochState"><a class="ref-name" href="#std-perf-EpochState">std.perf.EpochState</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/perf/epoch_lock.blood#L32" target="_blank" rel="noopener" title="std.perf.EpochState on GitHub">std/perf/epoch_lock.blood ↗</a></div>

```blood sig
pub enum std.perf.EpochState { Held, Released }
```

Whether an epoch is still held or was given back.

<div class="ref-item" id="std-perf-PairOrder"><a class="ref-name" href="#std-perf-PairOrder">std.perf.PairOrder</a><a class="ref-of" href="#of-std-perf-PairOrder">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/perf/paired.blood#L19" target="_blank" rel="noopener" title="std.perf.PairOrder on GitHub">std/perf/paired.blood ↗</a></div>

```blood sig
pub enum std.perf.PairOrder { BaseFirst, CandFirst }
```

Which side runs first inside one pair. Even pairs run the base first and odd pairs the
candidate first, so cache warmth, turbo budget and thermal drift favour neither side.

<div class="ref-members" id="of-std-perf-PairOrder">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-perf-PairOrder-of" data-of="std.perf.PairOrder"><a class="ref-name" href="#std-perf-PairOrder-of">std.perf.PairOrder.of</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/perf/paired.blood#L25" target="_blank" rel="noopener" title="std.perf.PairOrder.of on GitHub">std/perf/paired.blood ↗</a></div>

```blood sig
pub fn std.perf.PairOrder.of(pair_idx: u64) -> std.perf.PairOrder
```

The order pair `pair_idx` runs in: the one schedule warmup and timed pairs share.

</div>

<div class="ref-item" id="std-perf-PairPhase"><a class="ref-name" href="#std-perf-PairPhase">std.perf.PairPhase</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/perf/paired.blood#L31" target="_blank" rel="noopener" title="std.perf.PairPhase on GitHub">std/perf/paired.blood ↗</a></div>

```blood sig
pub enum std.perf.PairPhase { Warmup, Timed }
```

Whether a pair only warms the host (its durations are discarded) or is measured.

<div class="ref-item" id="std-perf-stats-InconclusiveReason"><a class="ref-name" href="#std-perf-stats-InconclusiveReason">std.perf.stats.InconclusiveReason</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/perf/stats.blood#L38" target="_blank" rel="noopener" title="std.perf.stats.InconclusiveReason on GitHub">std/perf/stats.blood ↗</a></div>

```blood sig
pub enum std.perf.stats.InconclusiveReason { InsufficientSamples, InvalidSamples, OverlappingCi, BelowThreshold, Noisy, Bimodal }
```

Why a measurement earned no crown. Each reason names the next action: collect more pairs,
quiet the host, split the two populations, or accept that the effect is too small to matter.

- `InsufficientSamples`: Fewer usable pairs than `VerdictConfig.min_samples`.
- `InvalidSamples`: A pair had a zero duration, so no honest ratio exists.
- `OverlappingCi`: The confidence interval contains `1.0`: the two sides are indistinguishable.
- `BelowThreshold`: The interval is one-sided but inside the `min_effect_permille` indifference band.
- `Noisy`: Paired ratios are too dispersed for a quiet-host verdict (MAD/IQR gate) and their confidence interval does not decisively clear `1.0`.
- `Bimodal`: Sorted ratios split into two separated clusters, not one population, and their confidence interval does not decisively clear `1.0`.

<div class="ref-item" id="std-perf-stats-PerfVerdict"><a class="ref-name" href="#std-perf-stats-PerfVerdict">std.perf.stats.PerfVerdict</a><a class="ref-of" href="#of-std-perf-stats-PerfVerdict">3 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/perf/stats.blood#L59" target="_blank" rel="noopener" title="std.perf.stats.PerfVerdict on GitHub">std/perf/stats.blood ↗</a></div>

```blood sig
pub enum std.perf.stats.PerfVerdict { Faster { ratio: f64, ci_lo: f64, ci_hi: f64 }, Slower { ratio: f64, ci_lo: f64, ci_hi: f64 }, Inconclusive { ratio: f64, ci_lo: f64, ci_hi: f64, reason: InconclusiveReason } }
```

The verdict `blood` may print: `Faster`/`Slower` only when the whole confidence interval clears
the practical-effect band, otherwise `Inconclusive` carrying the exact reason.
`ratio` is `median(baseline / candidate)`, so `1.10` means the candidate is 10% faster.

<div class="ref-members" id="of-std-perf-stats-PerfVerdict">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-perf-stats-PerfVerdict-ci" data-of="std.perf.stats.PerfVerdict"><a class="ref-name" href="#std-perf-stats-PerfVerdict-ci">std.perf.stats.PerfVerdict.ci</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/perf/stats.blood#L296" target="_blank" rel="noopener" title="std.perf.stats.PerfVerdict.ci on GitHub">std/perf/stats.blood ↗</a></div>

```blood sig
pub fn std.perf.stats.PerfVerdict.ci(v: PerfVerdict) -> (f64, f64)
```

The verdict's confidence interval, low then high.

<div class="ref-item" id="std-perf-stats-PerfVerdict-ratio" data-of="std.perf.stats.PerfVerdict"><a class="ref-name" href="#std-perf-stats-PerfVerdict-ratio">std.perf.stats.PerfVerdict.ratio</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/perf/stats.blood#L287" target="_blank" rel="noopener" title="std.perf.stats.PerfVerdict.ratio on GitHub">std/perf/stats.blood ↗</a></div>

```blood sig
pub fn std.perf.stats.PerfVerdict.ratio(v: PerfVerdict) -> f64
```

The verdict's point ratio.

<div class="ref-item" id="std-perf-stats-PerfVerdict-reason" data-of="std.perf.stats.PerfVerdict"><a class="ref-name" href="#std-perf-stats-PerfVerdict-reason">std.perf.stats.PerfVerdict.reason</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/perf/stats.blood#L305" target="_blank" rel="noopener" title="std.perf.stats.PerfVerdict.reason on GitHub">std/perf/stats.blood ↗</a></div>

```blood sig
pub fn std.perf.stats.PerfVerdict.reason(v: PerfVerdict) -> Option<InconclusiveReason>
```

Why the measurement earned no crown; `None` when the verdict is a crown.

</div>


## Functions

<div class="ref-item" id="std-perf-buffer_copies"><a class="ref-name" href="#std-perf-buffer_copies">std.perf.buffer_copies</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/perf.blood#L16" target="_blank" rel="noopener" title="std.perf.buffer_copies on GitHub">std/perf.blood ↗</a></div>

```blood sig
pub fn std.perf.buffer_copies() -> u64
```

Buffer copy operations this thread has performed so far: the count `@budget(max_buffer_copies)` charges.

<div class="ref-item" id="std-perf-epoch_lock_name"><a class="ref-name" href="#std-perf-epoch_lock_name">std.perf.epoch_lock_name</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/perf/epoch_lock.blood#L81" target="_blank" rel="noopener" title="std.perf.epoch_lock_name on GitHub">std/perf/epoch_lock.blood ↗</a></div>

```blood sig
pub fn std.perf.epoch_lock_name(epoch: u64) -> str
```

The file name epoch `epoch` is published under.

<div class="ref-item" id="std-perf-heap_allocs"><a class="ref-name" href="#std-perf-heap_allocs">std.perf.heap_allocs</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/perf.blood#L10" target="_blank" rel="noopener" title="std.perf.heap_allocs on GitHub">std/perf.blood ↗</a></div>

```blood sig
pub fn std.perf.heap_allocs() -> u64
```

Heap allocations this thread has made so far: the count `@budget(max_heap_allocs)` charges.

<div class="ref-item" id="std-perf-heap_bytes"><a class="ref-name" href="#std-perf-heap_bytes">std.perf.heap_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/perf.blood#L13" target="_blank" rel="noopener" title="std.perf.heap_bytes on GitHub">std/perf.blood ↗</a></div>

```blood sig
pub fn std.perf.heap_bytes() -> u64
```

Cumulative heap bytes this thread has allocated so far (buffer, string, slab, and cell blocks).

<div class="ref-item" id="std-perf-host_loadavg_1m"><a class="ref-name" href="#std-perf-host_loadavg_1m">std.perf.host_loadavg_1m</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/perf.blood#L673" target="_blank" rel="noopener" title="std.perf.host_loadavg_1m on GitHub">std/perf.blood ↗</a></div>

```blood sig
pub fn std.perf.host_loadavg_1m() -> Option<f64> needs { std.os.Libc }
```

Returns the host 1-minute load average via POSIX `getloadavg(3)` on Linux and macOS,
or `None` on unsupported targets (Windows, WASM) or when unavailable.
Requires `std.os.Libc` so sandboxed packages cannot observe host load.

<div class="ref-item" id="std-perf-is_full_mux"><a class="ref-name" href="#std-perf-is_full_mux">std.perf.is_full_mux</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/perf.blood#L1015" target="_blank" rel="noopener" title="std.perf.is_full_mux on GitHub">std/perf.blood ↗</a></div>

```blood sig
pub fn std.perf.is_full_mux(enabled: Option<u64>, running: Option<u64>) -> bool
```

Returns `true` iff both `enabled` and `running` are present with `enabled > 0` and
`running >= enabled` (no PMU time-multiplexing).

<div class="ref-item" id="std-perf-mux_residency_pct"><a class="ref-name" href="#std-perf-mux_residency_pct">std.perf.mux_residency_pct</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/perf.blood#L997" target="_blank" rel="noopener" title="std.perf.mux_residency_pct on GitHub">std/perf.blood ↗</a></div>

```blood sig
pub fn std.perf.mux_residency_pct(enabled: Option<u64>, running: Option<u64>) -> Option<f64>
```

Returns PMU scheduling residency as a percentage in `0.0..=100.0`, or `Option.None` when
either counter is absent or `enabled == 0`. Values with `running >= enabled` clamp to `100.0`.

<div class="ref-item" id="std-perf-now_ns"><a class="ref-name" href="#std-perf-now_ns">std.perf.now_ns</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/perf.blood#L26" target="_blank" rel="noopener" title="std.perf.now_ns on GitHub">std/perf.blood ↗</a></div>

```blood sig
pub fn std.perf.now_ns() -> u64
```

Monotonic clock in nanoseconds since boot (`CLOCK_UPTIME_RAW` on macOS, `CLOCK_MONOTONIC` on
Linux, `QueryPerformanceCounter` on Windows), for timing spans; not wall-clock time
(`std.time.wall_ns` is). Pauses while the system is asleep on macOS and Linux. Always returns
`0` on Wasm so the runtime links without a clock; use [`std.sys.Clock.Live`](std-sys.html#std-sys-Clock-Live) on WASI (or a
custom [`std.sys.Clock`](std-sys.html#std-sys-Clock) layer on `wasm32-unknown-unknown`).

<div class="ref-item" id="std-perf-paired_decode_log"><a class="ref-name" href="#std-perf-paired_decode_log">std.perf.paired_decode_log</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/perf/paired.blood#L86" target="_blank" rel="noopener" title="std.perf.paired_decode_log on GitHub">std/perf/paired.blood ↗</a></div>

```blood sig
pub fn std.perf.paired_decode_log(text: str, pairs: u64) -> (Vec<std.perf.PairedSample>, bool) fails { std.Malformed }
```

Decodes a checkpoint log for a run of `pairs` timed pairs, answering its samples and whether
a torn last line was dropped. A last line without its newline is a write an interrupted run
never finished, so it is dropped rather than trusted. Every complete line must decode, name a
pair below `pairs` in that pair's scheduled order, and name it once; otherwise this fails
`Malformed` at that line's first byte. A line may end in `\r\n` as well as `\n`.

<div class="ref-item" id="std-perf-paired_encode_log"><a class="ref-name" href="#std-perf-paired_encode_log">std.perf.paired_encode_log</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/perf/paired.blood#L75" target="_blank" rel="noopener" title="std.perf.paired_encode_log on GitHub">std/perf/paired.blood ↗</a></div>

```blood sig
pub fn std.perf.paired_encode_log(samples: [std.perf.PairedSample]) -> str
```

The checkpoint log holding exactly `samples`, one line each.

<div class="ref-item" id="std-perf-peak_rss_bytes"><a class="ref-name" href="#std-perf-peak_rss_bytes">std.perf.peak_rss_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/perf.blood#L801" target="_blank" rel="noopener" title="std.perf.peak_rss_bytes on GitHub">std/perf.blood ↗</a></div>

```blood sig
pub fn std.perf.peak_rss_bytes() -> Option<u64>
```

Peak resident set size of this process in bytes, or `None` when unavailable.
On Linux, reads `/proc/self/status` `VmHWM` with zero heap allocations so child processes
spawned from a larger parent via `fork`/`posix_spawnp` + `execve` report their own
post-`execve` high-water RSS rather than inheriting the parent's `mm->hiwater_rss` through
`signal->maxrss`; falls back to `getrusage(RUSAGE_SELF)` when `/proc/self/status` is
unavailable. Uses `getrusage(RUSAGE_SELF)` on macOS and `K32GetProcessMemoryInfo`
(`PeakWorkingSetSize`) on Windows.

<div class="ref-item" id="std-perf-ratio_ci_95"><a class="ref-name" href="#std-perf-ratio_ci_95">std.perf.ratio_ci_95</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/perf/bench.blood#L621" target="_blank" rel="noopener" title="std.perf.ratio_ci_95 on GitHub">std/perf/bench.blood ↗</a></div>

```blood sig
pub fn std.perf.ratio_ci_95(cur_ns: [u64], cur_ips: u64, prev_ns: [u64], prev_ips: u64, scale: f64) -> Option<std.perf.RatioCi>
```

Unpaired 95% Hodges-Lehmann ratio CI over pairwise per-iteration timing combinations
(`cur / prev`, so `> 1.0` is slower), quantile-downsampled to at most 128 positive samples per
side. Hodges-Lehmann is not a paired bootstrap: each current sample is divided by each previous
sample, never index-paired. `scale` folds paired twin ratios without losing batch dispersion.
Returns `None` when either side has zero `iters_per_sample`, `!(scale > 0.0)` (including NaN),
`scale == +inf`, or no positive samples.

<div class="ref-item" id="std-perf-rss_bytes"><a class="ref-name" href="#std-perf-rss_bytes">std.perf.rss_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/perf.blood#L582" target="_blank" rel="noopener" title="std.perf.rss_bytes on GitHub">std/perf.blood ↗</a></div>

```blood sig
pub fn std.perf.rss_bytes() -> Option<u64>
```

Current resident set size of this process in bytes, or `None` if the host cannot report it.
Reads `/proc/self/statm` with zero heap allocations on Linux, `task_info`
(`TASK_VM_INFO.resident_size`) on macOS and other Darwin targets, and
`K32GetProcessMemoryInfo` (`WorkingSetSize`) on Windows.

<div class="ref-item" id="std-perf-stats-abba_order"><a class="ref-name" href="#std-perf-stats-abba_order">std.perf.stats.abba_order</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/perf/stats.blood#L470" target="_blank" rel="noopener" title="std.perf.stats.abba_order on GitHub">std/perf/stats.blood ↗</a></div>

```blood sig
pub fn std.perf.stats.abba_order(round: u64) -> (u64, u64)
```

Execution order for ABBA pair `round`: `(0, 1)` on even rounds, `(1, 0)` on odd rounds.

<div class="ref-item" id="std-perf-stats-analyze"><a class="ref-name" href="#std-perf-stats-analyze">std.perf.stats.analyze</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/perf/stats.blood#L396" target="_blank" rel="noopener" title="std.perf.stats.analyze on GitHub">std/perf/stats.blood ↗</a></div>

```blood sig
pub fn std.perf.stats.analyze(samples: [Sample], cfg: VerdictConfig) -> PerfVerdict
```

Judge paired samples. Order of reasons is deliberate: an invalid pair fails closed, too few
pairs ask for more data, a bimodal measurement (two separated populations) is checked before
dispersion, and either a bimodal or noisy measurement crowns only when its whole CI strictly
clears `1.0` past `decisive_noisy_margin` with median and mean agreeing on direction
(otherwise reporting `InconclusiveReason.Bimodal` or `InconclusiveReason.Noisy`). A quiet
measurement crowns once it clears the effect threshold.

<div class="ref-item" id="std-perf-stats-analyze_ns"><a class="ref-name" href="#std-perf-stats-analyze_ns">std.perf.stats.analyze_ns</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/perf/stats.blood#L417" target="_blank" rel="noopener" title="std.perf.stats.analyze_ns on GitHub">std/perf/stats.blood ↗</a></div>

```blood sig
pub fn std.perf.stats.analyze_ns(candidate_ns: [u64], baseline_ns: [u64], cfg: VerdictConfig) -> PerfVerdict
```

Judge one pair per index from two duration vectors; the shorter vector bounds the run.

<div class="ref-item" id="std-perf-stats-build_abba_schedule"><a class="ref-name" href="#std-perf-stats-build_abba_schedule">std.perf.stats.build_abba_schedule</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/perf/stats.blood#L477" target="_blank" rel="noopener" title="std.perf.stats.build_abba_schedule on GitHub">std/perf/stats.blood ↗</a></div>

```blood sig
pub fn std.perf.stats.build_abba_schedule(num_cmds: u64, rounds: u64) -> Vec<AbbaSlot>
```

Builds a palindromic ABBA schedule (`num_cmds * rounds` slots): even rounds run `0..num_cmds`,
odd rounds run `(num_cmds - 1)..=0`, cancelling linear drift across rounds. Returns an empty
vector when either count is zero or `num_cmds * rounds` exceeds `MAX_SCHEDULE_SLOTS`.

<div class="ref-item" id="std-perf-stats-is_bimodal"><a class="ref-name" href="#std-perf-stats-is_bimodal">std.perf.stats.is_bimodal</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/perf/stats.blood#L430" target="_blank" rel="noopener" title="std.perf.stats.is_bimodal on GitHub">std/perf/stats.blood ↗</a></div>

```blood sig
pub fn std.perf.stats.is_bimodal(samples: [Sample], config: VerdictConfig) -> bool
```

Whether paired samples split into two clusters separated by more than `config.max_relative_gap`
relative to their median. Matches the bimodality check in `analyze` so callers can report a
magnitude-uncertainty flag alongside a decisive `Faster` or `Slower` verdict. Returns `false`
if any pair has a zero duration or fewer than `config.min_samples` (or 6) pairs are supplied.

<div class="ref-item" id="std-perf-stats-median_sorted"><a class="ref-name" href="#std-perf-stats-median_sorted">std.perf.stats.median_sorted</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/perf/stats.blood#L145" target="_blank" rel="noopener" title="std.perf.stats.median_sorted on GitHub">std/perf/stats.blood ↗</a></div>

```blood sig
pub fn std.perf.stats.median_sorted(xs: [f64]) -> f64
```

Median of a non-empty sorted slice; `1.0` is the neutral ratio for an empty measurement.

<div class="ref-item" id="std-perf-stats-quantile_sorted"><a class="ref-name" href="#std-perf-stats-quantile_sorted">std.perf.stats.quantile_sorted</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/perf/stats.blood#L157" target="_blank" rel="noopener" title="std.perf.stats.quantile_sorted on GitHub">std/perf/stats.blood ↗</a></div>

```blood sig
pub fn std.perf.stats.quantile_sorted(xs: [f64], p: f64) -> f64 requires xs.len >= 1u64 && p >= 0.0 && p <= 1.0
```

Linear-interpolated quantile (`p` in `[0, 1]`, R type 7) over a non-empty sorted slice.

<div class="ref-item" id="std-perf-stats-relative_iqr"><a class="ref-name" href="#std-perf-stats-relative_iqr">std.perf.stats.relative_iqr</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/perf/stats.blood#L169" target="_blank" rel="noopener" title="std.perf.stats.relative_iqr on GitHub">std/perf/stats.blood ↗</a></div>

```blood sig
pub fn std.perf.stats.relative_iqr(sorted: [f64], med: f64) -> f64
```

`IQR / median`: how wide the middle half of the paired ratios is.

<div class="ref-item" id="std-perf-stats-relative_mad"><a class="ref-name" href="#std-perf-stats-relative_mad">std.perf.stats.relative_mad</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/perf/stats.blood#L177" target="_blank" rel="noopener" title="std.perf.stats.relative_mad on GitHub">std/perf/stats.blood ↗</a></div>

```blood sig
pub fn std.perf.stats.relative_mad(sorted: [f64], med: f64) -> f64
```

`MAD / median`: robust dispersion that one slow pair cannot inflate.

<div class="ref-item" id="std-perf-stats-resample_median"><a class="ref-name" href="#std-perf-stats-resample_median">std.perf.stats.resample_median</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/perf/stats.blood#L206" target="_blank" rel="noopener" title="std.perf.stats.resample_median on GitHub">std/perf/stats.blood ↗</a></div>

```blood sig
pub fn std.perf.stats.resample_median(sorted: [f64], mut counts: Vec<u64>, mut rng: std.rand.Rng) -> f64 requires sorted.len >= 1u64 && counts.len() >= sorted.len
```

One bootstrap resample's median via an O(n) cumulative-count rank scan over `sorted`,
reusing caller-supplied `counts` (at least `sorted.len` elements, overwritten in place) so
no inner sort or allocation happens per resample.

<div class="ref-item" id="std-perf-stats-sort_f64"><a class="ref-name" href="#std-perf-stats-sort_f64">std.perf.stats.sort_f64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/perf/stats.blood#L138" target="_blank" rel="noopener" title="std.perf.stats.sort_f64 on GitHub">std/perf/stats.blood ↗</a></div>

```blood sig
pub fn std.perf.stats.sort_f64(mut xs: Vec<f64>)
```

Sorts `xs` in ascending order in place. Comparisons involving `NaN` return `Ordering.Equal`
(treating `NaN` as equal to non-`NaN`), so callers must pass non-`NaN` values for a total order.

<div class="ref-item" id="std-perf-stats-summarize_spread_ns"><a class="ref-name" href="#std-perf-stats-summarize_spread_ns">std.perf.stats.summarize_spread_ns</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/perf/stats.blood#L450" target="_blank" rel="noopener" title="std.perf.stats.summarize_spread_ns on GitHub">std/perf/stats.blood ↗</a></div>

```blood sig
pub fn std.perf.stats.summarize_spread_ns(samples: [u64]) -> Option<SpreadSummary>
```

Summarizes median, `MAD / median`, and `IQR / median` of `samples`; `None` when empty.

<div class="ref-item" id="std-perf-steps"><a class="ref-name" href="#std-perf-steps">std.perf.steps</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/perf.blood#L19" target="_blank" rel="noopener" title="std.perf.steps on GitHub">std/perf.blood ↗</a></div>

```blood sig
pub fn std.perf.steps() -> u64
```

VM execution steps spent so far in the current run (`0` in native binaries).

<div class="ref-item" id="std-perf-thread_id"><a class="ref-name" href="#std-perf-thread_id">std.perf.thread_id</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/perf.blood#L7" target="_blank" rel="noopener" title="std.perf.thread_id on GitHub">std/perf.blood ↗</a></div>

```blood sig
pub fn std.perf.thread_id() -> u64
```

Opaque execution identity, unique among live threads (VM: fibers).

<div class="ref-item" id="std-perf-wait4_rusage"><a class="ref-name" href="#std-perf-wait4_rusage">std.perf.wait4_rusage</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/perf.blood#L646" target="_blank" rel="noopener" title="std.perf.wait4_rusage on GitHub">std/perf.blood ↗</a></div>

```blood sig
pub fn std.perf.wait4_rusage(pid: i32) -> (std.sys.Exit, std.perf.RusageDelta) needs { std.sys.Process } fails { std.os.Errno }
```

Reaps child `pid` with `wait4(2)` (retrying `EINTR`) and returns its exit status and `rusage`.
Fails `ENOSYS` on Windows and WASM where POSIX `wait4(2)` does not exist, and `EPERM` when the
active `std.sys.Process` layer is not [`std.sys.SystemProcess`](std-sys.html#std-sys-SystemProcess).


## Constants

<div class="ref-item" id="std-perf-BENCH_MAX_FIXED_BATCH_ITERS"><a class="ref-name" href="#std-perf-BENCH_MAX_FIXED_BATCH_ITERS">std.perf.BENCH_MAX_FIXED_BATCH_ITERS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/perf/bench.blood#L9" target="_blank" rel="noopener" title="std.perf.BENCH_MAX_FIXED_BATCH_ITERS on GitHub">std/perf/bench.blood ↗</a></div>

```blood sig
pub const std.perf.BENCH_MAX_FIXED_BATCH_ITERS: u64
```

The one iteration bound calibrated and fixed batches share: 16,777,216 iterations. It is
`BenchConfig.max_batch_iters`'s default, and `sanitize_config` clamps both fields to it, so
`std.u64.MAX` in either one cannot turn a benchmark into an endless loop.

<div class="ref-item" id="std-perf-BENCH_MAX_SAMPLES"><a class="ref-name" href="#std-perf-BENCH_MAX_SAMPLES">std.perf.BENCH_MAX_SAMPLES</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/perf/bench.blood#L320" target="_blank" rel="noopener" title="std.perf.BENCH_MAX_SAMPLES on GitHub">std/perf/bench.blood ↗</a></div>

```blood sig
pub const std.perf.BENCH_MAX_SAMPLES: u64
```

Upper bound on timed sample vectors pre-allocated by `Bencher.with_config`, preventing OOM
from bogus `BenchConfig.samples` values.

<div class="ref-item" id="std-perf-BENCH_MAX_WARMUP_BATCHES"><a class="ref-name" href="#std-perf-BENCH_MAX_WARMUP_BATCHES">std.perf.BENCH_MAX_WARMUP_BATCHES</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/perf/bench.blood#L324" target="_blank" rel="noopener" title="std.perf.BENCH_MAX_WARMUP_BATCHES on GitHub">std/perf/bench.blood ↗</a></div>

```blood sig
pub const std.perf.BENCH_MAX_WARMUP_BATCHES: u64
```

Upper bound on warmup batches accepted by `Bencher.with_config`, so `std.u64.MAX` cannot turn
warmup into an endless loop. Zero still disables warmup.

<div class="ref-item" id="std-perf-stats-MAX_BOOTSTRAP_RESAMPLES"><a class="ref-name" href="#std-perf-stats-MAX_BOOTSTRAP_RESAMPLES">std.perf.stats.MAX_BOOTSTRAP_RESAMPLES</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/perf/stats.blood#L15" target="_blank" rel="noopener" title="std.perf.stats.MAX_BOOTSTRAP_RESAMPLES on GitHub">std/perf/stats.blood ↗</a></div>

```blood sig
pub const std.perf.stats.MAX_BOOTSTRAP_RESAMPLES: u64
```

Most resamples one bootstrap interval draws: a config asking for more is clamped, so a bogus
count cannot allocate and sort without bound (100,000 resamples is 800 KB of `f64`).

<div class="ref-item" id="std-perf-stats-MAX_CONFIDENCE_PERMILLE"><a class="ref-name" href="#std-perf-stats-MAX_CONFIDENCE_PERMILLE">std.perf.stats.MAX_CONFIDENCE_PERMILLE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/perf/stats.blood#L19" target="_blank" rel="noopener" title="std.perf.stats.MAX_CONFIDENCE_PERMILLE on GitHub">std/perf/stats.blood ↗</a></div>

```blood sig
pub const std.perf.stats.MAX_CONFIDENCE_PERMILLE: u32
```

The highest two-sided confidence an interval may name, in thousandths: `1000` would leave both
tails empty, so the top permille is `999`.

<div class="ref-item" id="std-perf-stats-MAX_SCHEDULE_SLOTS"><a class="ref-name" href="#std-perf-stats-MAX_SCHEDULE_SLOTS">std.perf.stats.MAX_SCHEDULE_SLOTS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/perf/stats.blood#L23" target="_blank" rel="noopener" title="std.perf.stats.MAX_SCHEDULE_SLOTS on GitHub">std/perf/stats.blood ↗</a></div>

```blood sig
pub const std.perf.stats.MAX_SCHEDULE_SLOTS: u64
```

Most slots (`num_cmds * rounds`) `build_abba_schedule` allocates for one schedule
(1,000,000 `AbbaSlot` values is 16 MB); larger products return an empty vector.


## Trait implementations

<p class="ref-impls"><code id="std-perf-Eq_for_BenchConfig">std.Eq for std.perf.BenchConfig</code> <code id="std-perf-Eq_for_BenchHwStats">std.Eq for std.perf.BenchHwStats</code> <code id="std-perf-Eq_for_BenchReport">std.Eq for std.perf.BenchReport</code> <code id="std-perf-Eq_for_BenchSample">std.Eq for std.perf.BenchSample</code> <code id="std-perf-Eq_for_BenchStats">std.Eq for std.perf.BenchStats</code> <code id="std-perf-Eq_for_EpochLockConfig">std.Eq for std.perf.EpochLockConfig</code> <code id="std-perf-Eq_for_EpochRecord">std.Eq for std.perf.EpochRecord</code> <code id="std-perf-Eq_for_EpochState">std.Eq for std.perf.EpochState</code> <code id="std-perf-Eq_for_HwExtended">std.Eq for std.perf.HwExtended</code> <code id="std-perf-Eq_for_HwSample">std.Eq for std.perf.HwSample</code> <code id="std-perf-Eq_for_InstPmuPlan">Eq for std.perf.InstPmuPlan</code> <code id="std-perf-Eq_for_LockBusy">std.Eq for std.perf.LockBusy</code> <code id="std-perf-Eq_for_LockLost">std.Eq for std.perf.LockLost</code> <code id="std-perf-Eq_for_PairedConfig">std.Eq for std.perf.PairedConfig</code> <code id="std-perf-Eq_for_PairedReport">std.Eq for std.perf.PairedReport</code> <code id="std-perf-Eq_for_PairedSample">std.Eq for std.perf.PairedSample</code> <code id="std-perf-Eq_for_PairOrder">std.Eq for std.perf.PairOrder</code> <code id="std-perf-Eq_for_PairPhase">std.Eq for std.perf.PairPhase</code> <code id="std-perf-Eq_for_PairSlot">std.Eq for std.perf.PairSlot</code> <code id="std-perf-Eq_for_PerfIpSample">std.Eq for std.perf.PerfIpSample</code> <code id="std-perf-Eq_for_PerfMmap">std.Eq for std.perf.PerfMmap</code> <code id="std-perf-Eq_for_PerfTrace">std.Eq for std.perf.PerfTrace</code> <code id="std-perf-Eq_for_RatioCi">std.Eq for std.perf.RatioCi</code> <code id="std-perf-Eq_for_RusageDelta">std.Eq for std.perf.RusageDelta</code> <code id="std-perf-Eq_for_SpanDelta">std.Eq for std.perf.SpanDelta</code> <code id="std-perf-Json_for_BenchHwStats">std.Json for std.perf.BenchHwStats</code> <code id="std-perf-Json_for_BenchReport">std.Json for std.perf.BenchReport</code> <code id="std-perf-Json_for_BenchSample">std.Json for std.perf.BenchSample</code> <code id="std-perf-Json_for_BenchStats">std.Json for std.perf.BenchStats</code> <code id="std-perf-Json_for_EpochRecord">std.Json for std.perf.EpochRecord</code> <code id="std-perf-Json_for_EpochState">std.Json for std.perf.EpochState</code> <code id="std-perf-Json_for_HwExtended">std.Json for std.perf.HwExtended</code> <code id="std-perf-Json_for_HwSample">std.Json for std.perf.HwSample</code> <code id="std-perf-Json_for_PairedReport">std.Json for std.perf.PairedReport</code> <code id="std-perf-Json_for_PairedSample">std.Json for std.perf.PairedSample</code> <code id="std-perf-Json_for_PairOrder">std.Json for std.perf.PairOrder</code> <code id="std-perf-Json_for_PerfIpSample">std.Json for std.perf.PerfIpSample</code> <code id="std-perf-Json_for_PerfMmap">std.Json for std.perf.PerfMmap</code> <code id="std-perf-Json_for_PerfTrace">std.Json for std.perf.PerfTrace</code> <code id="std-perf-Json_for_RatioCi">std.Json for std.perf.RatioCi</code> <code id="std-perf-Json_for_RusageDelta">std.Json for std.perf.RusageDelta</code> <code id="std-perf-Show_for_BenchConfig">std.Show for std.perf.BenchConfig</code> <code id="std-perf-Show_for_BenchHwStats">std.Show for std.perf.BenchHwStats</code> <code id="std-perf-Show_for_BenchReport">std.Show for std.perf.BenchReport</code> <code id="std-perf-Show_for_BenchSample">std.Show for std.perf.BenchSample</code> <code id="std-perf-Show_for_BenchStats">std.Show for std.perf.BenchStats</code> <code id="std-perf-Show_for_EpochLockConfig">std.Show for std.perf.EpochLockConfig</code> <code id="std-perf-Show_for_EpochRecord">std.Show for std.perf.EpochRecord</code> <code id="std-perf-Show_for_EpochState">std.Show for std.perf.EpochState</code> <code id="std-perf-Show_for_HwExtended">std.Show for std.perf.HwExtended</code> <code id="std-perf-Show_for_HwSample">std.Show for std.perf.HwSample</code> <code id="std-perf-Show_for_LockBusy">std.Show for std.perf.LockBusy</code> <code id="std-perf-Show_for_LockLost">std.Show for std.perf.LockLost</code> <code id="std-perf-Show_for_PairedConfig">std.Show for std.perf.PairedConfig</code> <code id="std-perf-Show_for_PairedReport">std.Show for std.perf.PairedReport</code> <code id="std-perf-Show_for_PairedSample">std.Show for std.perf.PairedSample</code> <code id="std-perf-Show_for_PairOrder">std.Show for std.perf.PairOrder</code> <code id="std-perf-Show_for_PairPhase">std.Show for std.perf.PairPhase</code> <code id="std-perf-Show_for_PairSlot">std.Show for std.perf.PairSlot</code> <code id="std-perf-Show_for_PerfIpSample">std.Show for std.perf.PerfIpSample</code> <code id="std-perf-Show_for_PerfMmap">std.Show for std.perf.PerfMmap</code> <code id="std-perf-Show_for_PerfTrace">std.Show for std.perf.PerfTrace</code> <code id="std-perf-Show_for_RatioCi">std.Show for std.perf.RatioCi</code> <code id="std-perf-Show_for_RusageDelta">std.Show for std.perf.RusageDelta</code> <code id="std-perf-Show_for_SpanDelta">std.Show for std.perf.SpanDelta</code> <code id="std-perf-stats-Eq_for_AbbaSlot">std.Eq for std.perf.stats.AbbaSlot</code> <code id="std-perf-stats-Eq_for_InconclusiveReason">std.Eq for std.perf.stats.InconclusiveReason</code> <code id="std-perf-stats-Eq_for_PerfVerdict">std.Eq for std.perf.stats.PerfVerdict</code> <code id="std-perf-stats-Eq_for_Sample">std.Eq for std.perf.stats.Sample</code> <code id="std-perf-stats-Eq_for_SpreadSummary">std.Eq for std.perf.stats.SpreadSummary</code> <code id="std-perf-stats-Eq_for_VerdictConfig">std.Eq for std.perf.stats.VerdictConfig</code> <code id="std-perf-stats-Json_for_InconclusiveReason">std.Json for std.perf.stats.InconclusiveReason</code> <code id="std-perf-stats-Json_for_PerfVerdict">std.Json for std.perf.stats.PerfVerdict</code> <code id="std-perf-stats-Json_for_SpreadSummary">std.Json for std.perf.stats.SpreadSummary</code> <code id="std-perf-stats-Show_for_AbbaSlot">std.Show for std.perf.stats.AbbaSlot</code> <code id="std-perf-stats-Show_for_InconclusiveReason">std.Show for std.perf.stats.InconclusiveReason</code> <code id="std-perf-stats-Show_for_PerfVerdict">std.Show for std.perf.stats.PerfVerdict</code> <code id="std-perf-stats-Show_for_Sample">std.Show for std.perf.stats.Sample</code> <code id="std-perf-stats-Show_for_SpreadSummary">std.Show for std.perf.stats.SpreadSummary</code> <code id="std-perf-stats-Show_for_VerdictConfig">std.Show for std.perf.stats.VerdictConfig</code></p>


## Files

| File | Items |
|---|---|
| [std/perf.blood](https://github.com/anomalyco/blood/blob/v0.0.29/std/perf.blood) | 54 |
| [std/perf/bench.blood](https://github.com/anomalyco/blood/blob/v0.0.29/std/perf/bench.blood) | 23 |
| [std/perf/epoch_lock.blood](https://github.com/anomalyco/blood/blob/v0.0.29/std/perf/epoch_lock.blood) | 14 |
| [std/perf/paired.blood](https://github.com/anomalyco/blood/blob/v0.0.29/std/perf/paired.blood) | 19 |
| [std/perf/stats.blood](https://github.com/anomalyco/blood/blob/v0.0.29/std/perf/stats.blood) | 27 |
