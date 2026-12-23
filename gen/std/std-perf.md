---
title: std/perf
description: Clocks, allocation counters, benchmarks and statistics. 139 public items, generated from blood's own signatures and doc comments.
---

Generated with `blood map --sig --docs` from blood 0.0.19. Parameters borrow unless the signature says `mut` or `move`. Look one up offline with `blood show --docs NAME`.

| File | Items |
|---|---|
| [std/perf.blood](#std-perf-blood) | 56 |
| [std/perf/bench.blood](#std-perf-bench-blood) | 23 |
| [std/perf/epoch_lock.blood](#std-perf-epoch-lock-blood) | 14 |
| [std/perf/paired.blood](#std-perf-paired-blood) | 19 |
| [std/perf/stats.blood](#std-perf-stats-blood) | 27 |

## std/perf.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="std-perf-HwCounters"><a class="ref-name" href="#std-perf-HwCounters">std.perf.HwCounters</a></div>

```blood sig
pub linear struct std.perf.HwCounters
```

Linear handle to user-space hardware performance counters.

<div class="ref-item" id="std-perf-HwExtended"><a class="ref-name" href="#std-perf-HwExtended">std.perf.HwExtended</a></div>

```blood sig
pub struct std.perf.HwExtended
```

Extended snapshot or scaled delta of inherited child PMU counters for `blood profile`.

<div class="ref-item" id="std-perf-HwExtSnap"><a class="ref-name" href="#std-perf-HwExtSnap">std.perf.HwExtSnap</a></div>

```blood sig
pub struct std.perf.HwExtSnap
```

Raw scaled readings captured before/after a child run for `HwExtended.diff`.

<div class="ref-item" id="std-perf-HwSample"><a class="ref-name" href="#std-perf-HwSample">std.perf.HwSample</a></div>

```blood sig
pub struct std.perf.HwSample
```

Snapshot or delta of user-space hardware performance counters.

<div class="ref-item" id="std-perf-InstCounter"><a class="ref-name" href="#std-perf-InstCounter">std.perf.InstCounter</a></div>

```blood sig
pub linear struct std.perf.InstCounter
```

Linear handle to the calling thread's user-space retired-instruction hardware counter.

<div class="ref-item" id="std-perf-PerfIpSample"><a class="ref-name" href="#std-perf-PerfIpSample">std.perf.PerfIpSample</a></div>

```blood sig
pub struct std.perf.PerfIpSample
```

One `PERF_RECORD_SAMPLE` (`PERF_SAMPLE_IP | PERF_SAMPLE_CALLCHAIN`, user PCs only).

<div class="ref-item" id="std-perf-PerfMmap"><a class="ref-name" href="#std-perf-PerfMmap">std.perf.PerfMmap</a></div>

```blood sig
pub struct std.perf.PerfMmap
```

Executable mapping captured from `PERF_RECORD_MMAP2` (or `PERF_RECORD_MMAP`).

<div class="ref-item" id="std-perf-PerfSampler"><a class="ref-name" href="#std-perf-PerfSampler">std.perf.PerfSampler</a></div>

```blood sig
pub linear struct std.perf.PerfSampler
```

Linear handle owning a Linux `perf_event_open(2)` fd and its `(1 + N)`-page mmap ring.

<div class="ref-item" id="std-perf-PerfTrace"><a class="ref-name" href="#std-perf-PerfTrace">std.perf.PerfTrace</a></div>

```blood sig
pub struct std.perf.PerfTrace
```

Records drained from a Linux `perf_event_open(2)` `cycles:u` sampling ring buffer.

<div class="ref-item" id="std-perf-RusageDelta"><a class="ref-name" href="#std-perf-RusageDelta">std.perf.RusageDelta</a></div>

```blood sig
pub struct std.perf.RusageDelta
```

Child `rusage` counters collected from `wait4(2)`.

<div class="ref-item" id="std-perf-Span"><a class="ref-name" href="#std-perf-Span">std.perf.Span</a></div>

```blood sig
pub linear struct std.perf.Span
```

Linear timing and allocation span.

<div class="ref-item" id="std-perf-SpanDelta"><a class="ref-name" href="#std-perf-SpanDelta">std.perf.SpanDelta</a></div>

```blood sig
pub struct std.perf.SpanDelta
```

Measurements captured between `Span.begin` and `Span.end`.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-perf-buffer_copies"><a class="ref-name" href="#std-perf-buffer_copies">std.perf.buffer_copies</a></div>

```blood sig
pub fn std.perf.buffer_copies() -> u64 = @intrinsic("buffer_copies")
```

Buffer copy operations this thread has performed so far: the count `@budget(max_buffer_copies)` charges.

<div class="ref-item" id="std-perf-heap_allocs"><a class="ref-name" href="#std-perf-heap_allocs">std.perf.heap_allocs</a></div>

```blood sig
pub fn std.perf.heap_allocs() -> u64 = @intrinsic("heap_allocs")
```

Heap allocations this thread has made so far: the count `@budget(max_heap_allocs)` charges.

<div class="ref-item" id="std-perf-heap_bytes"><a class="ref-name" href="#std-perf-heap_bytes">std.perf.heap_bytes</a></div>

```blood sig
pub fn std.perf.heap_bytes() -> u64 = @intrinsic("heap_bytes")
```

Cumulative heap bytes this thread has allocated so far (buffer, string, slab, and cell blocks).

<div class="ref-item" id="std-perf-host_loadavg_1m"><a class="ref-name" href="#std-perf-host_loadavg_1m">std.perf.host_loadavg_1m</a></div>

```blood sig
pub fn std.perf.host_loadavg_1m() -> Option<f64> needs { std.os.Libc }
```

Returns the host 1-minute load average via POSIX `getloadavg(3)` on Linux and macOS, or `None` on unsupported targets (Windows, WASM) or when unavailable.

<div class="ref-item" id="std-perf-HwCounters-available"><a class="ref-name" href="#std-perf-HwCounters-available">std.perf.HwCounters.available</a></div>

```blood sig
pub fn std.perf.HwCounters.available(hw: std.perf.HwCounters) -> bool
```

Whether this handle reports any counter: a `PERF_FORMAT_GROUP` leader, a Darwin rusage probe, or any of the four descriptors `open` takes.

<div class="ref-item" id="std-perf-HwCounters-close"><a class="ref-name" href="#std-perf-HwCounters-close">std.perf.HwCounters.close</a></div>

```blood sig
pub fn std.perf.HwCounters.close(move hw: std.perf.HwCounters)
```

Closes all open counter descriptors, consuming the linear handle.

<div class="ref-item" id="std-perf-HwCounters-none"><a class="ref-name" href="#std-perf-HwCounters-none">std.perf.HwCounters.none</a></div>

```blood sig
pub fn std.perf.HwCounters.none() -> std.perf.HwCounters
```

An inactive `HwCounters` handle holding zero OS descriptors; every `read` returns all `None`.

<div class="ref-item" id="std-perf-HwCounters-open"><a class="ref-name" href="#std-perf-HwCounters-open">std.perf.HwCounters.open</a></div>

```blood sig
pub fn std.perf.HwCounters.open() -> std.perf.HwCounters
```

Opens all supported user-space hardware counters (calling thread on Linux; process-wide via `proc_pid_rusage(getpid())` on macOS).

<div class="ref-item" id="std-perf-HwCounters-open_inherited"><a class="ref-name" href="#std-perf-HwCounters-open_inherited">std.perf.HwCounters.open_inherited</a></div>

```blood sig
pub fn std.perf.HwCounters.open_inherited() -> std.perf.HwCounters needs { std.sys.Process }
```

Opens inherited user-space hardware counters (+ optional x86-64 raw STLF stalls) for child runs.

<div class="ref-item" id="std-perf-HwCounters-open_profile_aux"><a class="ref-name" href="#std-perf-HwCounters-open_profile_aux">std.perf.HwCounters.open_profile_aux</a></div>

```blood sig
pub fn std.perf.HwCounters.open_profile_aux() -> std.perf.HwCounters needs { std.sys.Process }
```

Opens the <=3-active-fd auxiliary inherited bank: same-run `cycles`, AMD Zen 4 raw backend stalls (`0x100001ea0`), and raw `STLF` (`0x0224`); probes `LLC` (`None` on KVM `ENOENT`).

<div class="ref-item" id="std-perf-HwCounters-open_profile_core"><a class="ref-name" href="#std-perf-HwCounters-open_profile_core">std.perf.HwCounters.open_profile_core</a></div>

```blood sig
pub fn std.perf.HwCounters.open_profile_core() -> std.perf.HwCounters needs { std.sys.Process }
```

Opens the 3-counter core inherited bank (`instructions`, `cycles`, `branch_misses`) with `time_enabled / time_running` scaling.

<div class="ref-item" id="std-perf-HwCounters-open_profile_mem"><a class="ref-name" href="#std-perf-HwCounters-open_profile_mem">std.perf.HwCounters.open_profile_mem</a></div>

```blood sig
pub fn std.perf.HwCounters.open_profile_mem() -> std.perf.HwCounters needs { std.sys.Process }
```

Opens the 3-counter cache/frontend inherited bank (`L1d`, `dTLB`, `stalled-cycles-frontend`).

<div class="ref-item" id="std-perf-HwCounters-read"><a class="ref-name" href="#std-perf-HwCounters-read">std.perf.HwCounters.read</a></div>

```blood sig
pub fn std.perf.HwCounters.read(hw: std.perf.HwCounters) -> std.perf.HwSample
```

Reads cumulative counter values; unavailable counters are `Option.None`.

<div class="ref-item" id="std-perf-HwCounters-read_stlf"><a class="ref-name" href="#std-perf-HwCounters-read_stlf">std.perf.HwCounters.read_stlf</a></div>

```blood sig
pub fn std.perf.HwCounters.read_stlf(hw: std.perf.HwCounters) -> Option<u64>
```

Optional raw STLF stall counter (`Option.None` when unavailable, never fake `0`).

<div class="ref-item" id="std-perf-HwCounters-snap_extended"><a class="ref-name" href="#std-perf-HwCounters-snap_extended">std.perf.HwCounters.snap_extended</a></div>

```blood sig
pub fn std.perf.HwCounters.snap_extended(hw: std.perf.HwCounters) -> std.perf.HwExtSnap
```

Captures raw `(value, time_enabled, time_running)` readings from a profile counter handle.

<div class="ref-item" id="std-perf-HwCounters-span"><a class="ref-name" href="#std-perf-HwCounters-span">std.perf.HwCounters.span</a></div>

```blood sig
pub fn std.perf.HwCounters.span(hw: std.perf.HwCounters) -> std.perf.Span
```

Starts a `Span` seeded with a reading from `hw`.

<div class="ref-item" id="std-perf-HwExtended-diff"><a class="ref-name" href="#std-perf-HwExtended-diff">std.perf.HwExtended.diff</a></div>

```blood sig
pub fn std.perf.HwExtended.diff(after: std.perf.HwExtSnap, before: std.perf.HwExtSnap) -> std.perf.HwExtended
```

Per-counter `time_enabled / time_running`-scaled delta `after - before`.

<div class="ref-item" id="std-perf-HwExtended-empty"><a class="ref-name" href="#std-perf-HwExtended-empty">std.perf.HwExtended.empty</a></div>

```blood sig
pub fn std.perf.HwExtended.empty() -> std.perf.HwExtended
```

<div class="ref-item" id="std-perf-HwSample-any"><a class="ref-name" href="#std-perf-HwSample-any">std.perf.HwSample.any</a></div>

```blood sig
pub fn std.perf.HwSample.any(s: std.perf.HwSample) -> bool
```

<div class="ref-item" id="std-perf-HwSample-diff"><a class="ref-name" href="#std-perf-HwSample-diff">std.perf.HwSample.diff</a></div>

```blood sig
pub fn std.perf.HwSample.diff(after: std.perf.HwSample, before: std.perf.HwSample) -> std.perf.HwSample
```

Per-counter delta `after - before`; yields `None` if either reading is `None` or regressed.

<div class="ref-item" id="std-perf-HwSample-empty"><a class="ref-name" href="#std-perf-HwSample-empty">std.perf.HwSample.empty</a></div>

```blood sig
pub fn std.perf.HwSample.empty() -> std.perf.HwSample
```

<div class="ref-item" id="std-perf-InstCounter-close"><a class="ref-name" href="#std-perf-InstCounter-close">std.perf.InstCounter.close</a></div>

```blood sig
pub fn std.perf.InstCounter.close(move c: std.perf.InstCounter)
```

Closes the counter descriptor, consuming the linear handle.

<div class="ref-item" id="std-perf-InstCounter-open"><a class="ref-name" href="#std-perf-InstCounter-open">std.perf.InstCounter.open</a></div>

```blood sig
pub fn std.perf.InstCounter.open() -> std.perf.InstCounter
```

Opens a user-space hardware instruction counter for the calling thread (capped at 16 concurrent self-profiling descriptors per process so untrusted `needs {}` callers cannot exhaust FDs).

<div class="ref-item" id="std-perf-InstCounter-read"><a class="ref-name" href="#std-perf-InstCounter-read">std.perf.InstCounter.read</a></div>

```blood sig
pub fn std.perf.InstCounter.read(c: std.perf.InstCounter) -> u64
```

Reads the cumulative retired user-space instruction count, or `0` when unavailable: the lossy convenience for a suite that ranks counts and never needs the distinction.

<div class="ref-item" id="std-perf-InstCounter-try_read"><a class="ref-name" href="#std-perf-InstCounter-try_read">std.perf.InstCounter.try_read</a></div>

```blood sig
pub fn std.perf.InstCounter.try_read(c: std.perf.InstCounter) -> Option<u64>
```

Reads the cumulative retired user-space instruction count, or `None` when the counter could not be opened (no PMU, another host, or an exhausted self-PMU budget).

<div class="ref-item" id="std-perf-is_full_mux"><a class="ref-name" href="#std-perf-is_full_mux">std.perf.is_full_mux</a></div>

```blood sig
pub fn std.perf.is_full_mux(enabled: Option<u64>, running: Option<u64>) -> bool
```

Returns `true` iff both `enabled` and `running` are present with `enabled > 0` and `running >= enabled` (no PMU time-multiplexing).

<div class="ref-item" id="std-perf-mux_residency_pct"><a class="ref-name" href="#std-perf-mux_residency_pct">std.perf.mux_residency_pct</a></div>

```blood sig
pub fn std.perf.mux_residency_pct(enabled: Option<u64>, running: Option<u64>) -> Option<f64>
```

Returns PMU scheduling residency as a percentage in `0.0..=100.0`, or `Option.None` when either counter is absent or `enabled == 0`.

<div class="ref-item" id="std-perf-now_ns"><a class="ref-name" href="#std-perf-now_ns">std.perf.now_ns</a></div>

```blood sig
pub fn std.perf.now_ns() -> u64 = @intrinsic("now_ns")
```

Monotonic clock in nanoseconds since boot (`CLOCK_UPTIME_RAW` on macOS, `CLOCK_MONOTONIC` on Linux, `QueryPerformanceCounter` on Windows), for timing spans; not wall-clock time (`std.time.wall_ns` is).

<div class="ref-item" id="std-perf-peak_rss_bytes"><a class="ref-name" href="#std-perf-peak_rss_bytes">std.perf.peak_rss_bytes</a></div>

```blood sig
pub fn std.perf.peak_rss_bytes() -> Option<u64>
```

Peak resident set size of this process in bytes via `getrusage(RUSAGE_SELF)` on Linux/macOS or `K32GetProcessMemoryInfo` (`PeakWorkingSetSize`) on Windows, or `None` when unavailable.

<div class="ref-item" id="std-perf-PerfSampler-close"><a class="ref-name" href="#std-perf-PerfSampler-close">std.perf.PerfSampler.close</a></div>

```blood sig
pub fn std.perf.PerfSampler.close(move s: std.perf.PerfSampler)
```

Unmaps the sampling ring buffer and closes the `perf_event_open` descriptor.

<div class="ref-item" id="std-perf-PerfSampler-drain"><a class="ref-name" href="#std-perf-PerfSampler-drain">std.perf.PerfSampler.drain</a></div>

```blood sig
pub fn std.perf.PerfSampler.drain(s: std.perf.PerfSampler, mut out: std.perf.PerfTrace)
```

Drains unread ring records into `out` with acquire/release ordering on `data_head`/`data_tail`.

<div class="ref-item" id="std-perf-PerfSampler-open"><a class="ref-name" href="#std-perf-PerfSampler-open">std.perf.PerfSampler.open</a></div>

```blood sig
pub fn std.perf.PerfSampler.open(pid: i32, freq_hz: u64, ring_pages: u64) -> Option<std.perf.PerfSampler> needs { std.sys.Process }
```

Opens a Linux `cycles:u` (`PERF_SAMPLE_IP | PERF_SAMPLE_CALLCHAIN`, `mmap2`, `enable_on_exec`) sampling ring buffer for `pid`.

<div class="ref-item" id="std-perf-PerfSampler-sample_exec"><a class="ref-name" href="#std-perf-PerfSampler-sample_exec">std.perf.PerfSampler.sample_exec</a></div>

```blood sig
pub fn std.perf.PerfSampler.sample_exec(bin: str, args: Vec<str>, freq_hz: u64, ring_pages: u64) -> Option<std.perf.PerfTrace> needs { std.sys.Process }
```

Spawns `bin` with `args` under `cycles:u` sampling (`enable_on_exec=1`), drains records via `poll(2)` until exit, and returns `None` on macOS, when `perf_event_open` is unavailable, when the wait itself broke, when the child did not exit `0` (a failed `exec` exits `127`), or when the active `std.sys.Process` layer is not [`std.sys.SystemProcess`](std-sys.html#std-sys-SystemProcess), so a profile is never reported for a run that failed.

<div class="ref-item" id="std-perf-rss_bytes"><a class="ref-name" href="#std-perf-rss_bytes">std.perf.rss_bytes</a></div>

```blood sig
pub fn std.perf.rss_bytes() -> Option<u64>
```

Current resident set size of this process in bytes, or `None` if the host cannot report it.

<div class="ref-item" id="std-perf-Span-begin"><a class="ref-name" href="#std-perf-Span-begin">std.perf.Span.begin</a></div>

```blood sig
pub fn std.perf.Span.begin() -> std.perf.Span
```

Starts a zero-FD-syscall span recording `now_ns()`, `heap_allocs()`, `heap_bytes()`, and `buffer_copies()`.

<div class="ref-item" id="std-perf-Span-begin_with"><a class="ref-name" href="#std-perf-Span-begin_with">std.perf.Span.begin_with</a></div>

```blood sig
pub fn std.perf.Span.begin_with(hw: std.perf.HwCounters) -> std.perf.Span
```

Starts a span seeded with a reading from `hw`.

<div class="ref-item" id="std-perf-Span-begin_with_rss"><a class="ref-name" href="#std-perf-Span-begin_with_rss">std.perf.Span.begin_with_rss</a></div>

```blood sig
pub fn std.perf.Span.begin_with_rss() -> std.perf.Span needs { std.sys.Process }
```

Starts a span that also snapshots `rss_bytes()` at begin and end.

<div class="ref-item" id="std-perf-Span-end"><a class="ref-name" href="#std-perf-Span-end">std.perf.Span.end</a></div>

```blood sig
pub fn std.perf.Span.end(move s: std.perf.Span) -> std.perf.SpanDelta
```

Ends `s` and returns its deltas.

<div class="ref-item" id="std-perf-Span-end_with"><a class="ref-name" href="#std-perf-Span-end_with">std.perf.Span.end_with</a></div>

```blood sig
pub fn std.perf.Span.end_with(move s: std.perf.Span, hw: std.perf.HwCounters) -> std.perf.SpanDelta
```

Ends `s` started via `hw.span()`, reading `hw` for hardware counter deltas without opening FDs.

<div class="ref-item" id="std-perf-steps"><a class="ref-name" href="#std-perf-steps">std.perf.steps</a></div>

```blood sig
pub fn std.perf.steps() -> u64 = @intrinsic("steps")
```

VM execution steps spent so far in the current run (`0` in native binaries).

<div class="ref-item" id="std-perf-thread_id"><a class="ref-name" href="#std-perf-thread_id">std.perf.thread_id</a></div>

```blood sig
pub fn thread_id() -> u64 = @intrinsic("current_tid")
```

Opaque execution identity, unique among live threads (VM: fibers).

<div class="ref-item" id="std-perf-wait4_rusage"><a class="ref-name" href="#std-perf-wait4_rusage">std.perf.wait4_rusage</a></div>

```blood sig
pub fn std.perf.wait4_rusage(pid: i32) -> (std.sys.Exit, std.perf.RusageDelta) needs { std.sys.Process } fails { std.os.Errno }
```

Reaps child `pid` with `wait4(2)` (retrying `EINTR`) and returns its exit status and `rusage`.

<div class="ref-item" id="std-rt-perf_self_fd_release"><a class="ref-name" href="#std-rt-perf_self_fd_release">std.rt.perf_self_fd_release</a></div>

```blood sig
pub fn perf_self_fd_release(count: u32)
```

<div class="ref-item" id="std-rt-perf_self_fd_try_acquire"><a class="ref-name" href="#std-rt-perf_self_fd_try_acquire">std.rt.perf_self_fd_try_acquire</a></div>

```blood sig
pub fn perf_self_fd_try_acquire(want: u32) -> bool
```

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code>std.Eq for std.perf.HwExtended</code> <code>std.Eq for std.perf.HwSample</code> <code>std.Eq for std.perf.PerfIpSample</code> <code>std.Eq for std.perf.PerfMmap</code> <code>std.Eq for std.perf.PerfTrace</code> <code>std.Eq for std.perf.RusageDelta</code> <code>std.Eq for std.perf.SpanDelta</code> <code>std.Json for std.perf.HwExtended</code> <code>std.Json for std.perf.HwSample</code> <code>std.Json for std.perf.PerfIpSample</code> <code>std.Json for std.perf.PerfMmap</code> <code>std.Json for std.perf.PerfTrace</code> <code>std.Json for std.perf.RusageDelta</code> <code>std.Show for std.perf.HwExtended</code> <code>std.Show for std.perf.HwSample</code> <code>std.Show for std.perf.PerfIpSample</code> <code>std.Show for std.perf.PerfMmap</code> <code>std.Show for std.perf.PerfTrace</code> <code>std.Show for std.perf.RusageDelta</code> <code>std.Show for std.perf.SpanDelta</code></p>


## std/perf/bench.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="std-perf-BenchConfig"><a class="ref-name" href="#std-perf-BenchConfig">std.perf.BenchConfig</a></div>

```blood sig
pub struct std.perf.BenchConfig
```

Tuning parameters for `Bencher`'s calibration, warmup, and timed measurement batches.

<div class="ref-item" id="std-perf-Bencher"><a class="ref-name" href="#std-perf-Bencher">std.perf.Bencher</a></div>

```blood sig
pub struct std.perf.Bencher
```

Closure-free micro-benchmark cursor driven by `while b.step() { ...

<div class="ref-item" id="std-perf-BenchHwStats"><a class="ref-name" href="#std-perf-BenchHwStats">std.perf.BenchHwStats</a></div>

```blood sig
pub struct std.perf.BenchHwStats
```

Median per-iteration hardware counter deltas across timed batches.

<div class="ref-item" id="std-perf-BenchReport"><a class="ref-name" href="#std-perf-BenchReport">std.perf.BenchReport</a></div>

```blood sig
pub struct std.perf.BenchReport
```

Presentation-free benchmark report emitted by `Bencher.finish`.

<div class="ref-item" id="std-perf-BenchSample"><a class="ref-name" href="#std-perf-BenchSample">std.perf.BenchSample</a></div>

```blood sig
pub struct std.perf.BenchSample
```

One benchmark sample record compatible with `bbench --ingest-jsonl`.

<div class="ref-item" id="std-perf-BenchStats"><a class="ref-name" href="#std-perf-BenchStats">std.perf.BenchStats</a></div>

```blood sig
pub struct std.perf.BenchStats
```

Summary statistics over timed benchmark batches (all rates in nanoseconds per iteration).

<div class="ref-item" id="std-perf-RatioCi"><a class="ref-name" href="#std-perf-RatioCi">std.perf.RatioCi</a></div>

```blood sig
pub struct std.perf.RatioCi
```

Two-sided 95% nonparametric Hodges-Lehmann ratio confidence interval over pairwise (`cur / prev`) timing combinations (strided-downsampled to at most 128 positive samples per side).

<p class="ref-kind">Constants</p>

<div class="ref-item" id="std-perf-BENCH_MAX_FIXED_BATCH_ITERS"><a class="ref-name" href="#std-perf-BENCH_MAX_FIXED_BATCH_ITERS">std.perf.BENCH_MAX_FIXED_BATCH_ITERS</a></div>

```blood sig
pub const BENCH_MAX_FIXED_BATCH_ITERS: u64
```

The one iteration bound calibrated and fixed batches share: 16,777,216 iterations.

<div class="ref-item" id="std-perf-BENCH_MAX_SAMPLES"><a class="ref-name" href="#std-perf-BENCH_MAX_SAMPLES">std.perf.BENCH_MAX_SAMPLES</a></div>

```blood sig
pub const BENCH_MAX_SAMPLES: u64
```

Upper bound on timed sample vectors pre-allocated by `Bencher.with_config`, preventing OOM from bogus `BenchConfig.samples` values.

<div class="ref-item" id="std-perf-BENCH_MAX_WARMUP_BATCHES"><a class="ref-name" href="#std-perf-BENCH_MAX_WARMUP_BATCHES">std.perf.BENCH_MAX_WARMUP_BATCHES</a></div>

```blood sig
pub const BENCH_MAX_WARMUP_BATCHES: u64
```

Upper bound on warmup batches accepted by `Bencher.with_config`, so `std.u64.MAX` cannot turn warmup into an endless loop.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-perf-BenchConfig-default"><a class="ref-name" href="#std-perf-BenchConfig-default">std.perf.BenchConfig.default</a></div>

```blood sig
pub fn std.perf.BenchConfig.default() -> std.perf.BenchConfig
```

<div class="ref-item" id="std-perf-Bencher-finish"><a class="ref-name" href="#std-perf-Bencher-finish">std.perf.Bencher.finish</a></div>

```blood sig
pub fn std.perf.Bencher.finish(b: std.perf.Bencher) -> std.perf.BenchReport
```

Computes the canonical `BenchReport` from the batches recorded by `b`.

<div class="ref-item" id="std-perf-Bencher-new"><a class="ref-name" href="#std-perf-Bencher-new">std.perf.Bencher.new</a></div>

```blood sig
pub fn std.perf.Bencher.new(name: str) -> std.perf.Bencher
```

Creates a `Bencher` with default config (`5 ms` target batch, `3` warmup, `15` timed samples).

<div class="ref-item" id="std-perf-Bencher-set_bytes_per_iter"><a class="ref-name" href="#std-perf-Bencher-set_bytes_per_iter">std.perf.Bencher.set_bytes_per_iter</a></div>

```blood sig
pub fn std.perf.Bencher.set_bytes_per_iter(mut b: std.perf.Bencher, bytes: u64)
```

Sets bytes processed per iteration (e.g.

<div class="ref-item" id="std-perf-Bencher-step"><a class="ref-name" href="#std-perf-Bencher-step">std.perf.Bencher.step</a></div>

```blood sig
pub fn std.perf.Bencher.step(mut b: std.perf.Bencher) -> bool
```

Advances the benchmark by one iteration (clock + allocations only).

<div class="ref-item" id="std-perf-Bencher-step_hw"><a class="ref-name" href="#std-perf-Bencher-step_hw">std.perf.Bencher.step_hw</a></div>

```blood sig
pub fn std.perf.Bencher.step_hw(mut b: std.perf.Bencher, hw: std.perf.HwCounters) -> bool
```

Advances the benchmark by one iteration, sampling caller-owned `hw` at each batch boundary.

<div class="ref-item" id="std-perf-Bencher-with_config"><a class="ref-name" href="#std-perf-Bencher-with_config">std.perf.Bencher.with_config</a></div>

```blood sig
pub fn std.perf.Bencher.with_config(name: str, cfg: std.perf.BenchConfig) -> std.perf.Bencher
```

Creates a `Bencher` with explicit `cfg`, pre-reserving sample vectors so batch recording does not reallocate mid-benchmark.

<div class="ref-item" id="std-perf-BenchHwStats-from_samples"><a class="ref-name" href="#std-perf-BenchHwStats-from_samples">std.perf.BenchHwStats.from_samples</a></div>

```blood sig
pub fn std.perf.BenchHwStats.from_samples(samples: [std.perf.HwSample], iters_per_sample: u64) -> Option<std.perf.BenchHwStats>
```

Pure median per-iteration summary across batch `HwSample` deltas.

<div class="ref-item" id="std-perf-BenchReport-to_json"><a class="ref-name" href="#std-perf-BenchReport-to_json">std.perf.BenchReport.to_json</a></div>

```blood sig
pub fn std.perf.BenchReport.to_json(r: std.perf.BenchReport) -> str
```

Encodes `r` as canonical RFC 8259 JSON with zero ANSI or chart formatting.

<div class="ref-item" id="std-perf-BenchSample-to_json"><a class="ref-name" href="#std-perf-BenchSample-to_json">std.perf.BenchSample.to_json</a></div>

```blood sig
pub fn std.perf.BenchSample.to_json(s: std.perf.BenchSample) -> str
```

Encodes `s` as a single compact RFC 8259 JSON line for `bbench --ingest-jsonl`.

<div class="ref-item" id="std-perf-BenchSample-with_hw"><a class="ref-name" href="#std-perf-BenchSample-with_hw">std.perf.BenchSample.with_hw</a></div>

```blood sig
pub fn std.perf.BenchSample.with_hw(move s: std.perf.BenchSample, hw: std.perf.HwSample) -> std.perf.BenchSample
```

Copies the hardware PMU counter fields and residency times from `hw` into `s`.

<div class="ref-item" id="std-perf-BenchStats-from_batches"><a class="ref-name" href="#std-perf-BenchStats-from_batches">std.perf.BenchStats.from_batches</a></div>

```blood sig
pub fn std.perf.BenchStats.from_batches(batch_ns: [u64], batch_allocs: [u64], iters_per_sample: u64) -> std.perf.BenchStats
```

Pure summary of batch elapsed nanoseconds and allocation counts.

<div class="ref-item" id="std-perf-ratio_ci_95"><a class="ref-name" href="#std-perf-ratio_ci_95">std.perf.ratio_ci_95</a></div>

```blood sig
pub fn std.perf.ratio_ci_95(cur_ns: [u64], cur_ips: u64, prev_ns: [u64], prev_ips: u64, scale: f64) -> Option<std.perf.RatioCi>
```

Unpaired 95% Hodges-Lehmann ratio CI over pairwise per-iteration timing combinations (`cur / prev`, so `> 1.0` is slower), strided-downsampled to at most 128 positive samples per side.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code>std.Eq for std.perf.BenchConfig</code> <code>std.Eq for std.perf.BenchHwStats</code> <code>std.Eq for std.perf.BenchReport</code> <code>std.Eq for std.perf.BenchSample</code> <code>std.Eq for std.perf.BenchStats</code> <code>std.Eq for std.perf.RatioCi</code> <code>std.Json for std.perf.BenchHwStats</code> <code>std.Json for std.perf.BenchReport</code> <code>std.Json for std.perf.BenchSample</code> <code>std.Json for std.perf.BenchStats</code> <code>std.Json for std.perf.RatioCi</code> <code>std.Show for std.perf.BenchConfig</code> <code>std.Show for std.perf.BenchHwStats</code> <code>std.Show for std.perf.BenchReport</code> <code>std.Show for std.perf.BenchSample</code> <code>std.Show for std.perf.BenchStats</code> <code>std.Show for std.perf.RatioCi</code></p>


## std/perf/epoch_lock.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="std-perf-EpochLock"><a class="ref-name" href="#std-perf-EpochLock">std.perf.EpochLock</a></div>

```blood sig
pub linear struct std.perf.EpochLock
```

One epoch of the lock in `dir`, held by `owner`.

<div class="ref-item" id="std-perf-EpochLockConfig"><a class="ref-name" href="#std-perf-EpochLockConfig">std.perf.EpochLockConfig</a></div>

```blood sig
pub struct std.perf.EpochLockConfig
```

Setup shared by every owner of one lock directory.

<div class="ref-item" id="std-perf-EpochRecord"><a class="ref-name" href="#std-perf-EpochRecord">std.perf.EpochRecord</a></div>

```blood sig
pub struct std.perf.EpochRecord
```

What one epoch file holds.

<div class="ref-item" id="std-perf-LockBusy"><a class="ref-name" href="#std-perf-LockBusy">std.perf.LockBusy</a></div>

```blood sig
pub struct std.perf.LockBusy
```

`try_acquire` met a live holder.

<div class="ref-item" id="std-perf-LockLost"><a class="ref-name" href="#std-perf-LockLost">std.perf.LockLost</a></div>

```blood sig
pub struct std.perf.LockLost
```

`renew` or `release` found the epoch is no longer this owner's: another owner reclaimed it after it went stale.

<p class="ref-kind">Enums</p>

<div class="ref-item" id="std-perf-EpochState"><a class="ref-name" href="#std-perf-EpochState">std.perf.EpochState</a></div>

```blood sig
pub enum std.perf.EpochState
```

Whether an epoch is still held or was given back.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-perf-epoch_lock_name"><a class="ref-name" href="#std-perf-epoch_lock_name">std.perf.epoch_lock_name</a></div>

```blood sig
pub fn std.perf.epoch_lock_name(epoch: u64) -> str
```

The file name epoch `epoch` is published under.

<div class="ref-item" id="std-perf-EpochLock-epoch"><a class="ref-name" href="#std-perf-EpochLock-epoch">std.perf.EpochLock.epoch</a></div>

```blood sig
pub fn std.perf.EpochLock.epoch(l: std.perf.EpochLock) -> u64
```

The epoch this handle holds.

<div class="ref-item" id="std-perf-EpochLock-peek"><a class="ref-name" href="#std-perf-EpochLock-peek">std.perf.EpochLock.peek</a></div>

```blood sig
pub fn std.perf.EpochLock.peek(dir: str) -> Option<std.perf.EpochRecord> needs { std.sys.Fs } fails { std.sys.IoError }
```

The record of the lock's current epoch in `dir`, or `None` when it holds no readable one.

<div class="ref-item" id="std-perf-EpochLock-release"><a class="ref-name" href="#std-perf-EpochLock-release">std.perf.EpochLock.release</a></div>

```blood sig
pub fn std.perf.EpochLock.release(move l: std.perf.EpochLock) needs { std.sys.Fs, std.sys.Clock } fails { std.sys.IoError, std.perf.LockLost }
```

Gives the epoch back: its record stays as the directory's top, marked `Released`, so the next owner takes the following epoch at once.

<div class="ref-item" id="std-perf-EpochLock-release_quiet"><a class="ref-name" href="#std-perf-EpochLock-release_quiet">std.perf.EpochLock.release_quiet</a></div>

```blood sig
pub fn std.perf.EpochLock.release_quiet(move l: std.perf.EpochLock) needs { std.sys.Fs, std.sys.Clock }
```

Releases `l` and drops any failure, the cleanup a scope runs on its way out (`errdefer std.perf.EpochLock.release_quiet(move l)`); a stale holder simply loses the lock.

<div class="ref-item" id="std-perf-EpochLock-renew"><a class="ref-name" href="#std-perf-EpochLock-renew">std.perf.EpochLock.renew</a></div>

```blood sig
pub fn std.perf.EpochLock.renew(mut l: std.perf.EpochLock) needs { std.sys.Fs, std.sys.Clock } fails { std.sys.IoError, std.perf.LockLost }
```

Restarts the stale timeout for a run longer than `stale_after_ns` by taking the next epoch over the one `l` holds.

<div class="ref-item" id="std-perf-EpochLock-try_acquire"><a class="ref-name" href="#std-perf-EpochLock-try_acquire">std.perf.EpochLock.try_acquire</a></div>

```blood sig
pub fn std.perf.EpochLock.try_acquire(dir: str, owner: str, cfg: std.perf.EpochLockConfig) -> std.perf.EpochLock needs { std.sys.Fs, std.sys.Clock } fails { std.sys.IoError, std.perf.LockBusy }
```

Takes the lock in `dir` (created when missing) for `owner` without waiting: the next epoch when the directory holds none, a released one, or a stale one; fails `LockBusy` naming the live holder otherwise.

<div class="ref-item" id="std-perf-EpochRecord-is_live"><a class="ref-name" href="#std-perf-EpochRecord-is_live">std.perf.EpochRecord.is_live</a></div>

```blood sig
pub fn std.perf.EpochRecord.is_live(r: std.perf.EpochRecord, now_ns: u64, cfg: std.perf.EpochLockConfig) -> bool
```

Whether `r` still holds the lock at clock reading `now_ns`.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code>std.Eq for std.perf.EpochLockConfig</code> <code>std.Eq for std.perf.EpochRecord</code> <code>std.Eq for std.perf.EpochState</code> <code>std.Eq for std.perf.LockBusy</code> <code>std.Eq for std.perf.LockLost</code> <code>std.Json for std.perf.EpochRecord</code> <code>std.Json for std.perf.EpochState</code> <code>std.Show for std.perf.EpochLockConfig</code> <code>std.Show for std.perf.EpochRecord</code> <code>std.Show for std.perf.EpochState</code> <code>std.Show for std.perf.LockBusy</code> <code>std.Show for std.perf.LockLost</code></p>


## std/perf/paired.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="std-perf-PairedConfig"><a class="ref-name" href="#std-perf-PairedConfig">std.perf.PairedConfig</a></div>

```blood sig
pub struct std.perf.PairedConfig
```

Setup for one paired run.

<div class="ref-item" id="std-perf-PairedReport"><a class="ref-name" href="#std-perf-PairedReport">std.perf.PairedReport</a></div>

```blood sig
pub struct std.perf.PairedReport
```

Summary of a paired run.

<div class="ref-item" id="std-perf-PairedRun"><a class="ref-name" href="#std-perf-PairedRun">std.perf.PairedRun</a></div>

```blood sig
pub struct std.perf.PairedRun
```

A paired run in progress.

<div class="ref-item" id="std-perf-PairedSample"><a class="ref-name" href="#std-perf-PairedSample">std.perf.PairedSample</a></div>

```blood sig
pub struct std.perf.PairedSample
```

One timed pair: base and candidate elapsed nanoseconds measured back to back in `order`.

<div class="ref-item" id="std-perf-PairSlot"><a class="ref-name" href="#std-perf-PairSlot">std.perf.PairSlot</a></div>

```blood sig
pub struct std.perf.PairSlot
```

The pair [`std.perf.PairedRun.next`](std-perf.html#std-perf-PairedRun-next) asks the caller to run: time both sides in `order`, then hand both durations to [`std.perf.PairedRun.record`](std-perf.html#std-perf-PairedRun-record).

<p class="ref-kind">Enums</p>

<div class="ref-item" id="std-perf-PairOrder"><a class="ref-name" href="#std-perf-PairOrder">std.perf.PairOrder</a></div>

```blood sig
pub enum std.perf.PairOrder
```

Which side runs first inside one pair.

<div class="ref-item" id="std-perf-PairPhase"><a class="ref-name" href="#std-perf-PairPhase">std.perf.PairPhase</a></div>

```blood sig
pub enum std.perf.PairPhase
```

Whether a pair only warms the host (its durations are discarded) or is measured.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-perf-paired_decode_log"><a class="ref-name" href="#std-perf-paired_decode_log">std.perf.paired_decode_log</a></div>

```blood sig
pub fn std.perf.paired_decode_log(text: str, pairs: u64) -> (Vec<std.perf.PairedSample>, bool) fails { std.Malformed }
```

Decodes a checkpoint log for a run of `pairs` timed pairs, answering its samples and whether a torn last line was dropped.

<div class="ref-item" id="std-perf-paired_encode_log"><a class="ref-name" href="#std-perf-paired_encode_log">std.perf.paired_encode_log</a></div>

```blood sig
pub fn std.perf.paired_encode_log(samples: [std.perf.PairedSample]) -> str
```

The checkpoint log holding exactly `samples`, one line each.

<div class="ref-item" id="std-perf-PairedReport-from_samples"><a class="ref-name" href="#std-perf-PairedReport-from_samples">std.perf.PairedReport.from_samples</a></div>

```blood sig
pub fn std.perf.PairedReport.from_samples(samples: [std.perf.PairedSample], verdict: std.perf.stats.VerdictConfig) -> std.perf.PairedReport
```

Summarizes `samples`; their order does not change the answer.

<div class="ref-item" id="std-perf-PairedReport-to_json"><a class="ref-name" href="#std-perf-PairedReport-to_json">std.perf.PairedReport.to_json</a></div>

```blood sig
pub fn std.perf.PairedReport.to_json(r: std.perf.PairedReport) -> str
```

`r` as canonical JSON.

<div class="ref-item" id="std-perf-PairedReport-to_table"><a class="ref-name" href="#std-perf-PairedReport-to_table">std.perf.PairedReport.to_table</a></div>

```blood sig
pub fn std.perf.PairedReport.to_table(r: std.perf.PairedReport) -> str
```

`r` as a plain-text table: base, candidate and delta rows of median and p95 nanoseconds, then the win count, the time-ratio interval and the verdict.

<div class="ref-item" id="std-perf-PairedRun-next"><a class="ref-name" href="#std-perf-PairedRun-next">std.perf.PairedRun.next</a></div>

```blood sig
pub fn std.perf.PairedRun.next(run: std.perf.PairedRun) -> Option<std.perf.PairSlot>
```

The pair to run next, or `None` once every timed pair holds a sample.

<div class="ref-item" id="std-perf-PairedRun-open"><a class="ref-name" href="#std-perf-PairedRun-open">std.perf.PairedRun.open</a></div>

```blood sig
pub fn std.perf.PairedRun.open(move cfg: std.perf.PairedConfig) -> std.perf.PairedRun needs { std.sys.Fs } fails { std.sys.IoError, std.Malformed }
```

Opens a run.

<div class="ref-item" id="std-perf-PairedRun-record"><a class="ref-name" href="#std-perf-PairedRun-record">std.perf.PairedRun.record</a></div>

```blood sig
pub fn std.perf.PairedRun.record(mut run: std.perf.PairedRun, base_ns: u64, cand_ns: u64) -> Option<std.perf.PairedSample> needs { std.sys.Fs } fails { std.sys.IoError }
```

Records the durations of the pair `next` answered.

<div class="ref-item" id="std-perf-PairedRun-report"><a class="ref-name" href="#std-perf-PairedRun-report">std.perf.PairedRun.report</a></div>

```blood sig
pub fn std.perf.PairedRun.report(run: std.perf.PairedRun, verdict: std.perf.stats.VerdictConfig) -> std.perf.PairedReport
```

The summary of every timed sample collected so far.

<div class="ref-item" id="std-perf-PairedRun-samples"><a class="ref-name" href="#std-perf-PairedRun-samples">std.perf.PairedRun.samples</a></div>

```blood sig
pub fn std.perf.PairedRun.samples(run: std.perf.PairedRun) -> Vec<std.perf.PairedSample>
```

The timed samples collected so far, loaded ones included, in the order they were recorded.

<div class="ref-item" id="std-perf-PairedSample-to_jsonl"><a class="ref-name" href="#std-perf-PairedSample-to_jsonl">std.perf.PairedSample.to_jsonl</a></div>

```blood sig
pub fn std.perf.PairedSample.to_jsonl(s: std.perf.PairedSample) -> str
```

`s` as one JSONL line, newline included.

<div class="ref-item" id="std-perf-PairOrder-of"><a class="ref-name" href="#std-perf-PairOrder-of">std.perf.PairOrder.of</a></div>

```blood sig
pub fn std.perf.PairOrder.of(pair_idx: u64) -> std.perf.PairOrder
```

The order pair `pair_idx` runs in: the one schedule warmup and timed pairs share.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code>std.Eq for std.perf.PairedConfig</code> <code>std.Eq for std.perf.PairedReport</code> <code>std.Eq for std.perf.PairedSample</code> <code>std.Eq for std.perf.PairOrder</code> <code>std.Eq for std.perf.PairPhase</code> <code>std.Eq for std.perf.PairSlot</code> <code>std.Json for std.perf.PairedReport</code> <code>std.Json for std.perf.PairedSample</code> <code>std.Json for std.perf.PairOrder</code> <code>std.Show for std.perf.PairedConfig</code> <code>std.Show for std.perf.PairedReport</code> <code>std.Show for std.perf.PairedSample</code> <code>std.Show for std.perf.PairOrder</code> <code>std.Show for std.perf.PairPhase</code> <code>std.Show for std.perf.PairSlot</code></p>


## std/perf/stats.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="std-perf-stats-AbbaSlot"><a class="ref-name" href="#std-perf-stats-AbbaSlot">std.perf.stats.AbbaSlot</a></div>

```blood sig
pub struct AbbaSlot
```

One slot in a palindromic ABBA schedule (`blood profile --against` and `bbench`).

<div class="ref-item" id="std-perf-stats-Sample"><a class="ref-name" href="#std-perf-stats-Sample">std.perf.stats.Sample</a></div>

```blood sig
pub struct Sample
```

One paired timing observation from an interleaved ABBA (or ABBA/BAAB) run: the candidate and baseline elapsed nanoseconds measured next to each other, so drift cancels inside the pair.

<div class="ref-item" id="std-perf-stats-SpreadSummary"><a class="ref-name" href="#std-perf-stats-SpreadSummary">std.perf.stats.SpreadSummary</a></div>

```blood sig
pub struct SpreadSummary
```

Robust spread summary for one series of measurements (shared by `blood profile` and callers).

<div class="ref-item" id="std-perf-stats-VerdictConfig"><a class="ref-name" href="#std-perf-stats-VerdictConfig">std.perf.stats.VerdictConfig</a></div>

```blood sig
pub struct VerdictConfig
```

Tunables for `analyze`: at least 6 pairs, a 2% practical effect, and a quiet host (`IQR <= 10%`, `MAD <= 8%`).

<p class="ref-kind">Enums</p>

<div class="ref-item" id="std-perf-stats-InconclusiveReason"><a class="ref-name" href="#std-perf-stats-InconclusiveReason">std.perf.stats.InconclusiveReason</a></div>

```blood sig
pub enum InconclusiveReason
```

Why a measurement earned no crown.

<div class="ref-item" id="std-perf-stats-PerfVerdict"><a class="ref-name" href="#std-perf-stats-PerfVerdict">std.perf.stats.PerfVerdict</a></div>

```blood sig
pub enum PerfVerdict
```

The verdict `blood` may print: `Faster`/`Slower` only when the whole confidence interval clears the practical-effect band, otherwise `Inconclusive` carrying the exact reason.

<p class="ref-kind">Constants</p>

<div class="ref-item" id="std-perf-stats-MAX_BOOTSTRAP_RESAMPLES"><a class="ref-name" href="#std-perf-stats-MAX_BOOTSTRAP_RESAMPLES">std.perf.stats.MAX_BOOTSTRAP_RESAMPLES</a></div>

```blood sig
pub const MAX_BOOTSTRAP_RESAMPLES: u64
```

Most resamples one bootstrap interval draws: a config asking for more is clamped, so a bogus count cannot allocate and sort without bound (100,000 resamples is 800 KB of `f64`).

<div class="ref-item" id="std-perf-stats-MAX_CONFIDENCE_PERMILLE"><a class="ref-name" href="#std-perf-stats-MAX_CONFIDENCE_PERMILLE">std.perf.stats.MAX_CONFIDENCE_PERMILLE</a></div>

```blood sig
pub const MAX_CONFIDENCE_PERMILLE: u32
```

The highest two-sided confidence an interval may name, in thousandths: `1000` would leave both tails empty, so the top permille is `999`.

<div class="ref-item" id="std-perf-stats-MAX_SCHEDULE_SLOTS"><a class="ref-name" href="#std-perf-stats-MAX_SCHEDULE_SLOTS">std.perf.stats.MAX_SCHEDULE_SLOTS</a></div>

```blood sig
pub const MAX_SCHEDULE_SLOTS: u64
```

Most slots (`num_cmds * rounds`) `build_abba_schedule` allocates for one schedule (1,000,000 `AbbaSlot` values is 16 MB); larger products return an empty vector.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-perf-stats-abba_order"><a class="ref-name" href="#std-perf-stats-abba_order">std.perf.stats.abba_order</a></div>

```blood sig
pub fn abba_order(round: u64) -> (u64, u64)
```

Execution order for ABBA pair `round`: `(0, 1)` on even rounds, `(1, 0)` on odd rounds.

<div class="ref-item" id="std-perf-stats-analyze"><a class="ref-name" href="#std-perf-stats-analyze">std.perf.stats.analyze</a></div>

```blood sig
pub fn analyze(samples: [Sample], cfg: VerdictConfig) -> PerfVerdict
```

Judge paired samples.

<div class="ref-item" id="std-perf-stats-analyze_ns"><a class="ref-name" href="#std-perf-stats-analyze_ns">std.perf.stats.analyze_ns</a></div>

```blood sig
pub fn analyze_ns(candidate_ns: [u64], baseline_ns: [u64], cfg: VerdictConfig) -> PerfVerdict
```

Judge one pair per index from two duration vectors; the shorter vector bounds the run.

<div class="ref-item" id="std-perf-stats-build_abba_schedule"><a class="ref-name" href="#std-perf-stats-build_abba_schedule">std.perf.stats.build_abba_schedule</a></div>

```blood sig
pub fn build_abba_schedule(num_cmds: u64, rounds: u64) -> Vec<AbbaSlot>
```

Builds a palindromic ABBA schedule (`num_cmds * rounds` slots): even rounds run `0..num_cmds`, odd rounds run `(num_cmds - 1)..=0`, cancelling linear drift across rounds.

<div class="ref-item" id="std-perf-stats-is_bimodal"><a class="ref-name" href="#std-perf-stats-is_bimodal">std.perf.stats.is_bimodal</a></div>

```blood sig
pub fn is_bimodal(samples: [Sample], config: VerdictConfig) -> bool
```

Whether paired samples split into two clusters separated by more than `config.max_relative_gap` relative to their median.

<div class="ref-item" id="std-perf-stats-median_sorted"><a class="ref-name" href="#std-perf-stats-median_sorted">std.perf.stats.median_sorted</a></div>

```blood sig
pub fn median_sorted(xs: [f64]) -> f64
```

Median of a non-empty sorted slice; `1.0` is the neutral ratio for an empty measurement.

<div class="ref-item" id="std-perf-stats-PerfVerdict-ci"><a class="ref-name" href="#std-perf-stats-PerfVerdict-ci">std.perf.stats.PerfVerdict.ci</a></div>

```blood sig
pub fn PerfVerdict.ci(v: PerfVerdict) -> (f64, f64)
```

The verdict's confidence interval, low then high.

<div class="ref-item" id="std-perf-stats-PerfVerdict-ratio"><a class="ref-name" href="#std-perf-stats-PerfVerdict-ratio">std.perf.stats.PerfVerdict.ratio</a></div>

```blood sig
pub fn PerfVerdict.ratio(v: PerfVerdict) -> f64
```

The verdict's point ratio.

<div class="ref-item" id="std-perf-stats-PerfVerdict-reason"><a class="ref-name" href="#std-perf-stats-PerfVerdict-reason">std.perf.stats.PerfVerdict.reason</a></div>

```blood sig
pub fn PerfVerdict.reason(v: PerfVerdict) -> Option<InconclusiveReason>
```

Why the measurement earned no crown; `None` when the verdict is a crown.

<div class="ref-item" id="std-perf-stats-quantile_sorted"><a class="ref-name" href="#std-perf-stats-quantile_sorted">std.perf.stats.quantile_sorted</a></div>

```blood sig
pub fn quantile_sorted(xs: [f64], p: f64) -> f64 requires xs.len >= 1u64 && p >= 0.0 && p <= 1.0
```

Linear-interpolated quantile (`p` in `[0, 1]`, R type 7) over a non-empty sorted slice.

<div class="ref-item" id="std-perf-stats-relative_iqr"><a class="ref-name" href="#std-perf-stats-relative_iqr">std.perf.stats.relative_iqr</a></div>

```blood sig
pub fn relative_iqr(sorted: [f64], med: f64) -> f64
```

`IQR / median`: how wide the middle half of the paired ratios is.

<div class="ref-item" id="std-perf-stats-relative_mad"><a class="ref-name" href="#std-perf-stats-relative_mad">std.perf.stats.relative_mad</a></div>

```blood sig
pub fn relative_mad(sorted: [f64], med: f64) -> f64
```

`MAD / median`: robust dispersion that one slow pair cannot inflate.

<div class="ref-item" id="std-perf-stats-resample_median"><a class="ref-name" href="#std-perf-stats-resample_median">std.perf.stats.resample_median</a></div>

```blood sig
pub fn resample_median(sorted: [f64], mut counts: Vec<u64>, mut rng: std.rand.Rng) -> f64 requires sorted.len >= 1u64 && counts.len() >= sorted.len
```

One bootstrap resample's median via an O(n) cumulative-count rank scan over `sorted`, reusing caller-supplied `counts` (at least `sorted.len` elements, overwritten in place) so no inner sort or allocation happens per resample.

<div class="ref-item" id="std-perf-stats-sort_f64"><a class="ref-name" href="#std-perf-stats-sort_f64">std.perf.stats.sort_f64</a></div>

```blood sig
pub fn sort_f64(mut xs: Vec<f64>)
```

Sorts `xs` in ascending order in place.

<div class="ref-item" id="std-perf-stats-summarize_spread_ns"><a class="ref-name" href="#std-perf-stats-summarize_spread_ns">std.perf.stats.summarize_spread_ns</a></div>

```blood sig
pub fn summarize_spread_ns(samples: [u64]) -> Option<SpreadSummary>
```

Summarizes median, `MAD / median`, and `IQR / median` of `samples`; `None` when empty.

<div class="ref-item" id="std-perf-stats-VerdictConfig-default"><a class="ref-name" href="#std-perf-stats-VerdictConfig-default">std.perf.stats.VerdictConfig.default</a></div>

```blood sig
pub fn VerdictConfig.default() -> VerdictConfig
```

<div class="ref-item" id="std-perf-stats-VerdictConfig-with_confidence"><a class="ref-name" href="#std-perf-stats-VerdictConfig-with_confidence">std.perf.stats.VerdictConfig.with_confidence</a></div>

```blood sig
pub fn VerdictConfig.with_confidence(cfg: VerdictConfig, confidence_permille: u32) -> VerdictConfig
```

The same tunables with a different two-sided confidence, in thousandths.

<div class="ref-item" id="std-perf-stats-VerdictConfig-with_min_effect"><a class="ref-name" href="#std-perf-stats-VerdictConfig-with_min_effect">std.perf.stats.VerdictConfig.with_min_effect</a></div>

```blood sig
pub fn VerdictConfig.with_min_effect(cfg: VerdictConfig, min_effect_permille: u32) -> VerdictConfig
```

The same tunables with a different minimum practical effect, in thousandths.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code>std.Eq for AbbaSlot</code> <code>std.Eq for InconclusiveReason</code> <code>std.Eq for PerfVerdict</code> <code>std.Eq for Sample</code> <code>std.Eq for SpreadSummary</code> <code>std.Eq for VerdictConfig</code> <code>std.Json for InconclusiveReason</code> <code>std.Json for PerfVerdict</code> <code>std.Json for SpreadSummary</code> <code>std.Show for AbbaSlot</code> <code>std.Show for InconclusiveReason</code> <code>std.Show for PerfVerdict</code> <code>std.Show for Sample</code> <code>std.Show for SpreadSummary</code> <code>std.Show for VerdictConfig</code></p>

