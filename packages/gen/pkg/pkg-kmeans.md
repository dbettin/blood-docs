---
title: kmeans
description: K-means clustering. 112 public items.
---

```sh
blood pkg add kmeans
```

This page has the README from [pkg/kmeans](https://github.com/anomalyco/blood/tree/v0.0.21/pkg/kmeans) at v0.0.21, then [every public item](#api). Its code samples are upstream's and weren't compiled for this site.

k-means clustering over row-major `f32` or `f64` samples, in pure Blood: no FFI, no `unsafe`. The
work is spread over `std.tasks.Tasks`, so the package declares `caps: [.Scheduler]`. It covers what
the Rust [`kmeans`](https://docs.rs/kmeans/2.0.2/kmeans/) crate (v2.0.2) does — Lloyd and
mini-batch, k-means++ / random sample / random partition / given initial centroids, squared
Euclidean and histogram distance, the crate's two stop rules — with validated input and results
that do not depend on the thread count.

```blood show
let m = provide { std.tasks.PoolTasks } {
    kmeans.fit(values, dims, kmeans.Options { k: 8, seed: 42 })?
}
// m.centroids (k * dims), m.labels, m.counts, m.distances, m.inertia, m.iterations, m.history
let a = provide { std.tasks.PoolTasks } { kmeans.predict(m, more_values)? }
```

| Entry | Does |
|---|---|
| `fit` / `fit_f32` | `opts.init` picks the first centroids |
| `fit_from` / `fit_from_f32` | as `fit`, and `Init.Given` reads the `k * dims` centroids passed in |
| `fit_replay` / `fit_replay_f32` | mini-batch over a recorded shuffle and window starts (to replay another implementation's schedule) |
| `predict` / `predict_f32` | nearest centroid per row, lowest index on a tie |

`Options`: `k`, `algorithm` (`Lloyd`, `MiniBatch { batch }`), `init` (`PlusPlus`,
`RandomSample`, `RandomPartition`, `Given`), `metric` (`Euclidean`, `Histogram { pad_to }`),
`max_iter` (100), `stop` (`NoImprovement { threshold: 0.0005 }`, `NoImprovementFor { x,
threshold, abort_on_negative }`, `Never`), `seed`, `threads` (`0` = the whole pool). Defaults
follow the crate's `KMeansConfig::default()`.

## Contract

- **Validation.** `Error.Shape` (`dims == 0`, empty, or a length that is not `rows * dims`),
  `BadK` (`k == 0`, `k > rows`, `k >= 2^32`), `BadBatch` (`batch` outside `1..=rows`),
  `NonFinite { index }` (a NaN or infinity in the samples), `BadCentroids` (given centroids of the
  wrong length or not finite), `BadOption` (including `pad_to` outside 1..64, non-finite or
  negative threshold, zero patience or `max_iter == u64.MAX`), and `Overflow { iteration }` when a distance or
  centroid leaves the finite range (values near `1e154` for `f64`). Nothing is returned half-done.
- **Ties.** A sample equally close to two centroids takes the lower index.
- **Empty clusters (Lloyd).** After each assignment, each empty cluster, lowest first, takes the
  row farthest from its centroid among rows whose cluster keeps another row; equal distances go to
  the highest row index. The sums of the clusters involved are recomputed from their rows.
- **Lloyd's result** keeps the last assignment's labels; the centroids are those labels' means;
  `distances` are measured to the final centroids (the crate's semantics). With `max_iter: 0`,
  Blood assigns to the initial centers and reports their counts. Mini-batch reassigns
  every row to its final centroids.
- **Determinism.** Every random choice comes from `seed` (SplitMix64, separate streams for the
  init and the mini-batch schedule). Rows are cut into blocks whose bounds depend only on the
  shape, and partial sums reduce in block order, so one thread and the whole pool give the same
  bits.
- **Precision.** `f32` fits compute distances in `f32`. For 8+ features and up to 16 clusters,
  Lloyd sums tiles of at most 32 rows in `f32` before widening. All other accumulation,
  block reductions, means and stopping decisions use `f64`; centers round back to `f32`.
- **Exact pruning.** For wide rows, if the previous center is closer than a conservative
  fraction of its nearest neighbor gap, the triangle inequality rules out every other center.
  The dense path scores five samples against 16 centers at a time (8 for `f64`) using dot products.
  It only accepts a unique winner separated by a conservative bound on rounding error.
  Near ties, large offsets and extreme scales fall back to direct comparisons. Reported
  distances always come from the direct squared-difference kernel.

## Differences from the Rust crate

| Topic | Rust `kmeans` 2.0.2 | `pkg/kmeans` |
|---|---|---|
| Random source | `StdRng` (ChaCha12) through `rand` 0.8 | SplitMix64 (`std.rand`); same seed, different draws |
| k-means++ when every distance is 0 | panics (`WeightedIndex` error) | draws uniformly |
| Random sample order | reservoir (`choose_multiple`) | Floyd's algorithm, draw order |
| Empty-cluster tie | unspecified (`sort_unstable_by`) | highest row index |
| Empty-cluster sums | subtracts the moved row (cancels catastrophically next to an outlier) | recomputes the touched clusters' sums |
| `f32` accumulation | `f32` sums: the stop rule can stall when the sum's ulp exceeds the threshold | `f64` reductions: may run more iterations on the same `f32` data |
| Squared difference | `mul` then `add` | fused multiply-add (one rounding) |
| Mini-batch window start | `0..rows - batch` (never the last window; panics when `batch == rows`) | `0..=rows - batch` |
| Mini-batch distance sum | re-sums all `rows` distances each iteration | updates the running sum by the window's change, re-summing in block order on cancellation, overflow or drift |
| Histogram distance | pads rows to the SIMD lane count and counts the last cumulative difference once per padding slot | plain by default; `pad_to: LANES` reproduces the crate |
| NaN / infinite input, overflow | panic in `partial_cmp().unwrap()` or garbage | `Error.NonFinite` / `Error.Overflow` |
| Progress callbacks | `init_done`, `iteration_done` | `Model.history` (one distance sum per iteration) and `Stop.Never` |

`kmeans.oracle` is an independent double-double reference; `kmeans.oracle.run(seed, count)` runs the
seeded property cases the tests use.

## API

Generated with `blood map` and `blood show` from blood 0.0.21. Parameters borrow unless the signature says `mut` or `move`.

| File | Items |
|---|---|
| [pkg/kmeans/engine.blood](#pkg-kmeans-engine-blood) | 38 |
| [pkg/kmeans/f32.blood](#pkg-kmeans-f32-blood) | 14 |
| [pkg/kmeans/f64.blood](#pkg-kmeans-f64-blood) | 9 |
| [pkg/kmeans/kmeans.blood](#pkg-kmeans-kmeans-blood) | 23 |
| [pkg/kmeans/oracle.blood](#pkg-kmeans-oracle-blood) | 28 |

## pkg/kmeans/engine.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="kmeans-Block"><a class="ref-name" href="#kmeans-Block">kmeans.Block</a></div>

```blood sig
pub struct Block { lo: u64, hi: u64, labels: std.Vec<u32>, dists: std.Vec<f64>, sums: std.Vec<f64>, counts: std.Vec<u64>, const_val: std.Vec<f64>, const_left: std.Vec<u64>, inertia: f64 }
```

The rows `lo..hi` and what the last pass wrote for them. `sums`/`counts` are this block's
share of the centroid update, and `const_val`/`const_left` track per-(cluster, feature)
coordinates that stayed equal to one nonzero finite value across every assigned row (`NaN`
once values differ or are zero; empty when the pass did not accumulate).

<div class="ref-item" id="kmeans-Blocks"><a class="ref-name" href="#kmeans-Blocks">kmeans.Blocks</a></div>

```blood sig
pub struct Blocks { rows_per: u64, group: u64, serial: bool, items: std.Vec<Block> }
```

Every row, split into blocks whose bounds depend only on the shape: the per-block partial
sums reduce in block order, so a fit's bits do not depend on the thread count. `group` blocks
form one unit of parallel work (`1`: blocks are stolen one at a time).

<div class="ref-item" id="kmeans-Hit"><a class="ref-name" href="#kmeans-Hit">kmeans.Hit</a></div>

```blood sig
pub struct Hit { label: u32, dist: f64 }
```

One row's nearest centroid and its distance.

<div class="ref-item" id="kmeans-Move"><a class="ref-name" href="#kmeans-Move">kmeans.Move</a></div>

```blood sig
pub struct Move { row: u64, from: u32, to: u32 }
```

One row moved into an empty cluster by `recover_empty`.

<div class="ref-item" id="kmeans-RunningSum"><a class="ref-name" href="#kmeans-RunningSum">kmeans.RunningSum</a></div>

```blood sig
pub struct RunningSum { total: f64, dropped: f64, edits: u64 }
```

Cached distance sum for mini-batch iterations: tracks subtracted distance and updated rows so
cancellation, non-finite intermediates or drift trigger a fresh block-order sum.

<div class="ref-item" id="kmeans-Schedule"><a class="ref-name" href="#kmeans-Schedule">kmeans.Schedule</a></div>

```blood sig
pub struct Schedule { batch: u64, order: std.Vec<u32>, starts: Starts }
```

A mini-batch run's sampling: the shuffle and the window starts.

<div class="ref-item" id="kmeans-Start"><a class="ref-name" href="#kmeans-Start">kmeans.Start</a></div>

```blood sig
pub struct Start { rows: std.Vec<f64>, counts: std.Vec<u64> }
```

The centroids a fit starts from, as `f64` (exact `f32` values for an `f32` fit), with the
counts the init left (random partition) or empty.

<div class="ref-item" id="kmeans-StopState"><a class="ref-name" href="#kmeans-StopState">kmeans.StopState</a></div>

```blood sig
pub struct StopState { prev: f64, misses: u64 }
```

Where the stop rule stands: the last distance sum and the run of non-improving iterations.

<div class="ref-item" id="kmeans-Totals"><a class="ref-name" href="#kmeans-Totals">kmeans.Totals</a></div>

```blood sig
pub struct Totals { sums: std.Vec<f64>, counts: std.Vec<u64>, distsum: f64, const_val: std.Vec<f64> }
```

The centroid update one Lloyd step reduces to. `const_val` holds the shared value of each
`(cluster, feature)` coordinate when every assigned row agreed on one nonzero finite value,
and `NaN` otherwise (empty when a caller supplies raw sums without constant tracking).

<p class="ref-kind">Enums</p>

<div class="ref-item" id="kmeans-Starts"><a class="ref-name" href="#kmeans-Starts">kmeans.Starts</a></div>

```blood sig
pub enum Starts { Drawn { seed: u64 }, Replayed { at: std.Vec<u64> } }
```

Which mini-batch window comes next: drawn from a seeded stream or replayed from a record.

<p class="ref-kind">Constants</p>

<div class="ref-item" id="kmeans-WINDOW_PAR_WORK"><a class="ref-name" href="#kmeans-WINDOW_PAR_WORK">kmeans.WINDOW_PAR_WORK</a></div>

```blood sig
pub const WINDOW_PAR_WORK: u64
```

A mini-batch window is split across the pool once its distance work (rows * k * dims) reaches
this, in pieces of `WINDOW_ROWS` rows.

<div class="ref-item" id="kmeans-WINDOW_ROWS"><a class="ref-name" href="#kmeans-WINDOW_ROWS">kmeans.WINDOW_ROWS</a></div>

```blood sig
pub const WINDOW_ROWS: u64
```

<p class="ref-kind">Functions</p>

<div class="ref-item" id="kmeans-Blocks-dist"><a class="ref-name" href="#kmeans-Blocks-dist">kmeans.Blocks.dist</a></div>

```blood sig
pub fn Blocks.dist(b: Blocks, i: u64) -> f64
```

<div class="ref-item" id="kmeans-Blocks-dists"><a class="ref-name" href="#kmeans-Blocks-dists">kmeans.Blocks.dists</a></div>

```blood sig
pub fn Blocks.dists(b: Blocks) -> Vec<f64>
```

<div class="ref-item" id="kmeans-Blocks-inertia"><a class="ref-name" href="#kmeans-Blocks-inertia">kmeans.Blocks.inertia</a></div>

```blood sig
pub fn Blocks.inertia(b: Blocks) -> f64
```

The blocks' distance sum, in block order.

<div class="ref-item" id="kmeans-Blocks-label"><a class="ref-name" href="#kmeans-Blocks-label">kmeans.Blocks.label</a></div>

```blood sig
pub fn Blocks.label(b: Blocks, i: u64) -> u32
```

<div class="ref-item" id="kmeans-Blocks-labels"><a class="ref-name" href="#kmeans-Blocks-labels">kmeans.Blocks.labels</a></div>

```blood sig
pub fn Blocks.labels(b: Blocks) -> Vec<u32>
```

<div class="ref-item" id="kmeans-Blocks-plan"><a class="ref-name" href="#kmeans-Blocks-plan">kmeans.Blocks.plan</a></div>

```blood sig
pub fn Blocks.plan(n: u64, k: u64, d: u64, threads: u64) -> Blocks
```

Splits `n` rows for `k * d` partial sums under a `threads` budget (`0`: the whole pool).

<div class="ref-item" id="kmeans-Blocks-recompute_inertia"><a class="ref-name" href="#kmeans-Blocks-recompute_inertia">kmeans.Blocks.recompute_inertia</a></div>

```blood sig
pub fn Blocks.recompute_inertia(mut b: Blocks) -> f64
```

Recomputes each block's `inertia` from its stored distances and returns their sum in block order.

<div class="ref-item" id="kmeans-Blocks-reduce"><a class="ref-name" href="#kmeans-Blocks-reduce">kmeans.Blocks.reduce</a></div>

```blood sig
pub fn Blocks.reduce(b: Blocks, k: u64, d: u64) -> Totals
```

Adds every block's partial sums in block order.

<div class="ref-item" id="kmeans-Blocks-set"><a class="ref-name" href="#kmeans-Blocks-set">kmeans.Blocks.set</a></div>

```blood sig
pub fn Blocks.set(mut b: Blocks, i: u64, label: u32, dist: f64)
```

<div class="ref-item" id="kmeans-Blocks-to_assignment"><a class="ref-name" href="#kmeans-Blocks-to_assignment">kmeans.Blocks.to_assignment</a></div>

```blood sig
pub fn Blocks.to_assignment(b: Blocks) -> Assignment
```

<div class="ref-item" id="kmeans-count_labels"><a class="ref-name" href="#kmeans-count_labels">kmeans.count_labels</a></div>

```blood sig
pub fn count_labels(labels: [u32], k: u64) -> Vec<u64>
```

Labels per cluster.

<div class="ref-item" id="kmeans-finish"><a class="ref-name" href="#kmeans-finish">kmeans.finish</a></div>

```blood sig
pub fn finish(s: Shape, opts: Options, precision: Precision, move cent: Vec<f64>, move counts: Vec<u64>, bs: Blocks, move history: Vec<f64>, stopped: Stopped) -> Model fails { Error }
```

Assembles the model once the iteration is over: distances and inertia come from `bs`.

<div class="ref-item" id="kmeans-hist_pad"><a class="ref-name" href="#kmeans-hist_pad">kmeans.hist_pad</a></div>

```blood sig
pub fn hist_pad(metric: Metric, d: u64) -> u64
```

The padding slots a histogram distance adds for `d` features (`0` for `Euclidean` or `pad_to <= 1`).

<div class="ref-item" id="kmeans-means_into"><a class="ref-name" href="#kmeans-means_into">kmeans.means_into</a></div>

```blood sig
pub fn means_into(t: Totals, d: u64, narrow: bool, mut cent: Vec<f64>, iteration: u64) fails { Error }
```

`cent = sums / counts` row by row (a centroid with no rows keeps its value). Coordinates where
every assigned row agreed on one nonzero finite value keep that exact value instead of
drifting by rounding or overflowing the intermediate sum. `narrow` rounds each mean to `f32`.
Fails when a mean is not finite.

<div class="ref-item" id="kmeans-partition_labels"><a class="ref-name" href="#kmeans-partition_labels">kmeans.partition_labels</a></div>

```blood sig
pub fn partition_labels(n: u64, k: u64, mut rng: std.rand.Rng) -> Vec<u32>
```

One uniform label in `0..k` per row, drawn in row order.

<div class="ref-item" id="kmeans-recover_empty"><a class="ref-name" href="#kmeans-recover_empty">kmeans.recover_empty</a></div>

```blood sig
pub fn recover_empty(mut b: Blocks, mut t: Totals, n: u64) -> Vec<Move>
```

Gives each empty cluster, lowest first, the row farthest from its centroid among rows whose
cluster keeps at least one other row; equal distances go to the highest row index. The row's
distance becomes `0` and `t.distsum` (and each block's `inertia`) is re-reduced from the
surviving distances in block order. Returns the moves so the caller can move the row's values
between `t.sums` entries.

<div class="ref-item" id="kmeans-RunningSum-apply"><a class="ref-name" href="#kmeans-RunningSum-apply">kmeans.RunningSum.apply</a></div>

```blood sig
pub fn RunningSum.apply(mut s: RunningSum, mut bs: Blocks, w: u64, hits: [Hit], n: u64) -> f64
```

Applies `hits` over `w..w + hits.len()` and returns the updated distance sum, recomputing in
block order whenever subtractions risk cancellation, the sum leaves the finite range, or at
least `n` distance updates have accumulated since the last fresh sum.

<div class="ref-item" id="kmeans-sample_rows"><a class="ref-name" href="#kmeans-sample_rows">kmeans.sample_rows</a></div>

```blood sig
pub fn sample_rows(n: u64, k: u64, mut rng: std.rand.Rng) -> Vec<u64>
```

`k` distinct rows of `0..n`, each `k`-subset equally likely (Floyd's algorithm), in draw order.

<div class="ref-item" id="kmeans-Schedule-next_start"><a class="ref-name" href="#kmeans-Schedule-next_start">kmeans.Schedule.next_start</a></div>

```blood sig
pub fn Schedule.next_start(s: Schedule, n: u64, it: u64) -> Option<u64>
```

The first shuffled position of iteration `it` (1-based), or `.None` past a replayed record.
hand: derive each window from its iteration until enum payloads can be mutated in place.

<div class="ref-item" id="kmeans-Schedule-replay"><a class="ref-name" href="#kmeans-Schedule-replay">kmeans.Schedule.replay</a></div>

```blood sig
pub fn Schedule.replay(n: u64, order: [u32], starts: [u64], opts: Options) -> Schedule fails { Error }
```

A recorded schedule: `order` must permute `0..n` and every start must leave a full window.

<div class="ref-item" id="kmeans-Schedule-seeded"><a class="ref-name" href="#kmeans-Schedule-seeded">kmeans.Schedule.seeded</a></div>

```blood sig
pub fn Schedule.seeded(n: u64, batch: u64, opts: Options) -> Schedule
```

A Fisher-Yates shuffle of `0..n` and uniform window starts in `0..=n - batch`, from `opts.seed`.

<div class="ref-item" id="kmeans-StopState-next"><a class="ref-name" href="#kmeans-StopState-next">kmeans.StopState.next</a></div>

```blood sig
pub fn StopState.next(mut s: StopState, rule: Stop, err: f64) -> bool
```

Feeds one iteration's distance sum; `false` ends the iteration.

<div class="ref-item" id="kmeans-stream"><a class="ref-name" href="#kmeans-stream">kmeans.stream</a></div>

```blood sig
pub fn stream(seed: u64, tag: u64) -> std.rand.Rng
```

<div class="ref-item" id="kmeans-umax"><a class="ref-name" href="#kmeans-umax">kmeans.umax</a></div>

```blood sig
pub fn umax(a: u64, b: u64) -> u64
```

<div class="ref-item" id="kmeans-umin"><a class="ref-name" href="#kmeans-umin">kmeans.umin</a></div>

```blood sig
pub fn umin(a: u64, b: u64) -> u64
```

<div class="ref-item" id="kmeans-weighted_row"><a class="ref-name" href="#kmeans-weighted_row">kmeans.weighted_row</a></div>

```blood sig
pub fn weighted_row(bs: Blocks, n: u64, mut rng: std.rand.Rng) -> u64
```

A row drawn with probability proportional to its kept distance (uniform when all are zero).

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="kmeans-Eq_for_Move">Eq for kmeans.Move</code> <code id="kmeans-Show_for_Move">Show for kmeans.Move</code></p>


## pkg/kmeans/f32.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="kmeans-Cent32"><a class="ref-name" href="#kmeans-Cent32">kmeans.Cent32</a></div>

```blood sig
pub struct Cent32 { k: u64, d: u64, rows: std.Vec<f32>, cols: std.Vec<f32>, kp: u64, metric: Metric, pad: u64, screen: std.Vec<f32>, guard: f32, radii: std.Vec<f32> }
```

Centroids as the `f32` kernels read them, narrowed from the `f64` copy the fit keeps: `rows` row-major for wide rows, plus `cols`
(feature-major, `k` padded to `kp` with `+inf`) when narrow rows compare four centroids per
vector instead.

<p class="ref-kind">Constants</p>

<div class="ref-item" id="kmeans-NARROW_DIMS_F32"><a class="ref-name" href="#kmeans-NARROW_DIMS_F32">kmeans.NARROW_DIMS_F32</a></div>

```blood sig
pub const NARROW_DIMS_F32: u64
```

`f32` rows at most this wide use the feature-major (`cols`) kernel (measured on M4 Pro with
two-chain column groups: columns win to 32 features).

<div class="ref-item" id="kmeans-TILE_ROWS"><a class="ref-name" href="#kmeans-TILE_ROWS">kmeans.TILE_ROWS</a></div>

```blood sig
pub const TILE_ROWS: u64
```

Rows (of at least 8 features, at most 16 clusters; others widen as they go) summed in `f32` before their tile is widened into the block's `f64` sums: the `f32`
error stays that of a 32-term sum while most adds stay vector adds.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="kmeans-assign_all_f32"><a class="ref-name" href="#kmeans-assign_all_f32">kmeans.assign_all_f32</a></div>

```blood sig
pub fn assign_all_f32(x: [f32], s: Shape, c: Cent32, mut bs: Blocks, acc: bool) needs { std.tasks.Tasks }
```

Assigns every block, in parallel unless the plan is serial.

<div class="ref-item" id="kmeans-Cent32-from"><a class="ref-name" href="#kmeans-Cent32-from">kmeans.Cent32.from</a></div>

```blood sig
pub fn Cent32.from(rows: [f64], k: u64, d: u64, metric: Metric, iteration: u64) -> Cent32 fails { Error }
```

<div class="ref-item" id="kmeans-interiors"><a class="ref-name" href="#kmeans-interiors">kmeans.interiors</a></div>

```blood sig
pub fn interiors(c: Cent32, prev: f64, n: u64) -> Vec<f32>
```

A strict interior of each Voronoi cell. In exact arithmetic a squared radius of
separation² / 4 suffices by the triangle inequality. Use / 8, normal scales and
bounded widths to leave ample margin for f32 rounding; disable on overflow.
At d <= 4096 even a serial sum has relative error < 0.001 (gamma_4100),
plus at most 4100 subnormal roundoffs, negligible above the 1e-28 floor.
Thus the accepted distance is < 0.36 of the separation in norm, and any
rival is > 0.64 away. No boundary or tie can pass the strict test.

<div class="ref-item" id="kmeans-lloyd_f32"><a class="ref-name" href="#kmeans-lloyd_f32">kmeans.lloyd_f32</a></div>

```blood sig
pub fn lloyd_f32(x: [f32], s: Shape, move start: Start, opts: Options) -> Model needs { std.tasks.Tasks } fails { Error }
```

Fits Lloyd's algorithm from `start`.

<div class="ref-item" id="kmeans-magnitude"><a class="ref-name" href="#kmeans-magnitude">kmeans.magnitude</a></div>

```blood sig
pub fn magnitude(x: [f32]) -> f32
```

Upper bound on every absolute input coordinate, after finite validation.

<div class="ref-item" id="kmeans-minibatch_f32"><a class="ref-name" href="#kmeans-minibatch_f32">kmeans.minibatch_f32</a></div>

```blood sig
pub fn minibatch_f32(x: [f32], s: Shape, move start: Start, move sched: Schedule, opts: Options) -> Model needs { std.tasks.Tasks } fails { Error }
```

Fits mini-batch k-means from `start` over `sched`.

<div class="ref-item" id="kmeans-nearest_f32"><a class="ref-name" href="#kmeans-nearest_f32">kmeans.nearest_f32</a></div>

```blood sig
pub fn nearest_f32(xr: [f32], c: Cent32) -> (u32, f32)
```

The nearest centroid to `xr` and its distance; the lowest index wins a tie.

<div class="ref-item" id="kmeans-prepare_screen"><a class="ref-name" href="#kmeans-prepare_screen">kmeans.prepare_screen</a></div>

```blood sig
pub fn prepare_screen(mut c: Cent32, peak: f32, prev: f64, n: u64)
```

Screen with x·c − ||c||²/2 using 16-wide packed panels (two `f32x8` vectors per feature).

<div class="ref-item" id="kmeans-reassign"><a class="ref-name" href="#kmeans-reassign">kmeans.reassign</a></div>

```blood sig
pub fn reassign(xr: [f32], c: Cent32, old: u32) -> (u32, f32)
```

<div class="ref-item" id="kmeans-sq_f32"><a class="ref-name" href="#kmeans-sq_f32">kmeans.sq_f32</a></div>

```blood sig
pub fn sq_f32(xr: [f32], cr: [f32]) -> f32 requires cr.len() == xr.len()
```

Squared Euclidean distance, eight features per step in eight lanes, the lanes summed in order,
then one half-width step and the scalar tail: `four_distances`'s order for one centroid.

<div class="ref-item" id="kmeans-start_rows_f32"><a class="ref-name" href="#kmeans-start_rows_f32">kmeans.start_rows_f32</a></div>

```blood sig
pub fn start_rows_f32(x: [f32], given: [f32], s: Shape, opts: Options) -> Start needs { std.tasks.Tasks } fails { Error }
```

The centroids `opts.init` starts from.


## pkg/kmeans/f64.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="kmeans-Cent64"><a class="ref-name" href="#kmeans-Cent64">kmeans.Cent64</a></div>

```blood sig
pub struct Cent64 { k: u64, d: u64, rows: std.Vec<f64>, cols: std.Vec<f64>, kp: u64, metric: Metric, pad: u64, .. }
```

Centroids as the `f64` kernels read them: `rows` row-major for wide rows, plus `cols`
(feature-major, `k` padded to `kp` with `+inf`) when narrow rows compare four centroids per
vector instead.

<p class="ref-kind">Constants</p>

<div class="ref-item" id="kmeans-NARROW_DIMS_F64"><a class="ref-name" href="#kmeans-NARROW_DIMS_F64">kmeans.NARROW_DIMS_F64</a></div>

```blood sig
pub const NARROW_DIMS_F64: u64
```

`f64` rows at most this wide use the feature-major (`cols`) kernel (measured on M4 Pro with
two-chain column groups: columns win to 24 features, tie at 32).

<p class="ref-kind">Functions</p>

<div class="ref-item" id="kmeans-assign_all_f64"><a class="ref-name" href="#kmeans-assign_all_f64">kmeans.assign_all_f64</a></div>

```blood sig
pub fn assign_all_f64(x: [f64], s: Shape, c: Cent64, mut bs: Blocks, acc: bool) needs { std.tasks.Tasks }
```

Assigns every block, in parallel unless the plan is serial.

<div class="ref-item" id="kmeans-Cent64-from"><a class="ref-name" href="#kmeans-Cent64-from">kmeans.Cent64.from</a></div>

```blood sig
pub fn Cent64.from(rows: [f64], k: u64, d: u64, metric: Metric, iteration: u64) -> Cent64 fails { Error }
```

<div class="ref-item" id="kmeans-lloyd_f64"><a class="ref-name" href="#kmeans-lloyd_f64">kmeans.lloyd_f64</a></div>

```blood sig
pub fn lloyd_f64(x: [f64], s: Shape, move start: Start, opts: Options) -> Model needs { std.tasks.Tasks } fails { Error }
```

Fits Lloyd's algorithm from `start`.

<div class="ref-item" id="kmeans-minibatch_f64"><a class="ref-name" href="#kmeans-minibatch_f64">kmeans.minibatch_f64</a></div>

```blood sig
pub fn minibatch_f64(x: [f64], s: Shape, move start: Start, move sched: Schedule, opts: Options) -> Model needs { std.tasks.Tasks } fails { Error }
```

Fits mini-batch k-means from `start` over `sched`.

<div class="ref-item" id="kmeans-nearest_f64"><a class="ref-name" href="#kmeans-nearest_f64">kmeans.nearest_f64</a></div>

```blood sig
pub fn nearest_f64(xr: [f64], c: Cent64) -> (u32, f64)
```

The nearest centroid to `xr` and its distance; the lowest index wins a tie.

<div class="ref-item" id="kmeans-sq_f64"><a class="ref-name" href="#kmeans-sq_f64">kmeans.sq_f64</a></div>

```blood sig
pub fn sq_f64(xr: [f64], cr: [f64]) -> f64 requires cr.len() == xr.len()
```

Squared Euclidean distance, four features per step in four lanes, the lanes summed in order,
then one half-width step and the scalar tail: `sq4_f64`'s order for one centroid.

<div class="ref-item" id="kmeans-start_rows_f64"><a class="ref-name" href="#kmeans-start_rows_f64">kmeans.start_rows_f64</a></div>

```blood sig
pub fn start_rows_f64(x: [f64], given: [f64], s: Shape, opts: Options) -> Start needs { std.tasks.Tasks } fails { Error }
```

The centroids `opts.init` starts from.


## pkg/kmeans/kmeans.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="kmeans-Assignment"><a class="ref-name" href="#kmeans-Assignment">kmeans.Assignment</a></div>

```blood sig
pub struct Assignment { labels: std.Vec<u32>, distances: std.Vec<f64> }
```

Nearest-centroid labels for new samples (`predict`).

<div class="ref-item" id="kmeans-Model"><a class="ref-name" href="#kmeans-Model">kmeans.Model</a></div>

```blood sig
pub struct Model { k: u64, dims: u64, precision: Precision, metric: Metric, centroids: std.Vec<f64>, counts: std.Vec<u64>, labels: std.Vec<u32>, distances: std.Vec<f64>, inertia: f64, iterations: u64, history: std.Vec<f64>, stopped: Stopped }
```

A fitted clustering. `centroids` is row-major `k * dims`; an `f32` fit's values are exact
`f32` values widened to `f64`.

- `counts: std.Vec<u64>`: Samples per centroid at the end (Lloyd: after empty-cluster recovery).
- `labels: std.Vec<u32>`: Each sample's centroid. Lloyd keeps the last assignment step's labels (the centroids then moved to their means); mini-batch reassigns every sample to the final centroids.
- `distances: std.Vec<f64>`: Each sample's distance to its labelled centroid, measured against the final centroids.
- `inertia: f64`: The sum of `distances`.
- `history: std.Vec<f64>`: The distance sum each iteration reported to `Options.stop`, in order.

<div class="ref-item" id="kmeans-Options"><a class="ref-name" href="#kmeans-Options">kmeans.Options</a></div>

```blood sig
pub struct Options { k: u64, algorithm: Algorithm, init: Init, metric: Metric, max_iter: u64, stop: Stop, seed: u64, threads: u64 }
```

One fit's knobs. Defaults follow the Rust crate's `KMeansConfig::default()`.

- `threads: u64`: Worker budget: `0` uses every pool thread, `1` runs on the calling thread.

<div class="ref-item" id="kmeans-Shape"><a class="ref-name" href="#kmeans-Shape">kmeans.Shape</a></div>

```blood sig
pub struct Shape { n: u64, d: u64, k: u64 }
```

Rows, dims and clusters of one fit.

<p class="ref-kind">Enums</p>

<div class="ref-item" id="kmeans-Algorithm"><a class="ref-name" href="#kmeans-Algorithm">kmeans.Algorithm</a></div>

```blood sig
pub enum Algorithm { Lloyd, MiniBatch { batch: u64 } }
```

Which k-means variant runs.

- `Lloyd`: Full-batch Lloyd: every sample is reassigned and every centroid recomputed per iteration.
- `MiniBatch { batch: u64 }`: Mini-batch k-means (Sculley 2010) over contiguous `batch`-row windows of one seeded shuffle, with per-centroid learning rate `1 / count`. `1 <= batch <= rows`.

<div class="ref-item" id="kmeans-Error"><a class="ref-name" href="#kmeans-Error">kmeans.Error</a></div>

```blood sig
pub enum Error { Shape { len: u64, dims: u64 }, BadK { k: u64, rows: u64 }, BadBatch { batch: u64, rows: u64 }, NonFinite { index: u64 }, BadCentroids { len: u64, want: u64 }, BadOption, Overflow { iteration: u64 } }
```

Why a fit or prediction was refused. Nothing is computed for refused input.

- `Shape { len: u64, dims: u64 }`: `dims == 0`, or `len` is not a multiple of `dims`, or there are no rows.
- `BadK { k: u64, rows: u64 }`: `k == 0`, `k > rows` or `k >= 2^32`.
- `BadBatch { batch: u64, rows: u64 }`: Mini-batch `batch` outside `1..=rows`.
- `NonFinite { index: u64 }`: The value at flat `index` is NaN or infinite.
- `BadCentroids { len: u64, want: u64 }`: Given centroids hold `len` values, not `k * dims`, or `Init.Given` came without them.
- `BadOption`: Invalid options, model shape or replay. Histogram strides are 1..=64.
- `Overflow { iteration: u64 }`: A distance or centroid left the finite range during iteration `iteration`.

<div class="ref-item" id="kmeans-Init"><a class="ref-name" href="#kmeans-Init">kmeans.Init</a></div>

```blood sig
pub enum Init { PlusPlus, RandomSample, RandomPartition, Given }
```

Where the first centroids come from.

- `PlusPlus`: k-means++ (Arthur and Vassilvitskii 2007): each next centroid is a sample drawn with probability proportional to its distance to the nearest centroid so far.
- `RandomSample`: `k` distinct samples drawn uniformly (Forgy).
- `RandomPartition`: Every sample labelled uniformly in `0..k`; each centroid is its part's mean (zero when the part is empty, as the Rust crate leaves it).
- `Given`: The `k * dims` row-major centroids passed to `fit_from` / `fit_from_f32`.

<div class="ref-item" id="kmeans-Metric"><a class="ref-name" href="#kmeans-Metric">kmeans.Metric</a></div>

```blood sig
pub enum Metric { Euclidean, Histogram { pad_to: u64 } }
```

The distance a sample keeps to a centroid.

- `Euclidean`: Squared Euclidean distance.
- `Histogram { pad_to: u64 }`: L1 distance between the running sums (cumulative histograms) of the two rows. The Rust crate pads rows to a multiple of its SIMD lane count and so counts the last cumulative difference once more per padding slot; `pad_to: 8` reproduces `KMeans<_, 8, _>`, and the default `1` is the plain metric.

<div class="ref-item" id="kmeans-Precision"><a class="ref-name" href="#kmeans-Precision">kmeans.Precision</a></div>

```blood sig
pub enum Precision { F32, F64 }
```

The input element type a fit ran in.

<div class="ref-item" id="kmeans-Stop"><a class="ref-name" href="#kmeans-Stop">kmeans.Stop</a></div>

```blood sig
pub enum Stop { NoImprovement { threshold: f64 }, NoImprovementFor { x: u64, threshold: f64, abort_on_negative: bool }, Never }
```

When the iteration stops before `max_iter`. `improvement` is the previous iteration's
distance sum minus this one's (`+inf` before the first).

- `NoImprovement { threshold: f64 }`: Stop after the first iteration whose `improvement <= threshold`.
- `NoImprovementFor { x: u64, threshold: f64, abort_on_negative: bool }`: Stop after `x` consecutive iterations with `improvement <= threshold`, or at once on a negative improvement when `abort_on_negative`.
- `Never`: Run exactly `max_iter` iterations.

<div class="ref-item" id="kmeans-Stopped"><a class="ref-name" href="#kmeans-Stopped">kmeans.Stopped</a></div>

```blood sig
pub enum Stopped { Converged, MaxIter }
```

Why the iteration ended.

- `Converged`: `Options.stop` ended it after `iterations` iterations.
- `MaxIter`: Reached `max_iter` or exhausted the supplied replay.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="kmeans-check_finite_f32"><a class="ref-name" href="#kmeans-check_finite_f32">kmeans.check_finite_f32</a></div>

```blood sig
pub fn check_finite_f32(values: [f32], base: u64) fails { Error }
```

<div class="ref-item" id="kmeans-check_finite_f64"><a class="ref-name" href="#kmeans-check_finite_f64">kmeans.check_finite_f64</a></div>

```blood sig
pub fn check_finite_f64(values: [f64], base: u64) fails { Error }
```

<div class="ref-item" id="kmeans-check_input"><a class="ref-name" href="#kmeans-check_input">kmeans.check_input</a></div>

```blood sig
pub fn check_input(len: u64, dims: u64, opts: Options) -> Shape fails { Error }
```

<div class="ref-item" id="kmeans-check_rows"><a class="ref-name" href="#kmeans-check_rows">kmeans.check_rows</a></div>

```blood sig
pub fn check_rows(len: u64, dims: u64) -> Shape fails { Error }
```

<div class="ref-item" id="kmeans-fit"><a class="ref-name" href="#kmeans-fit">kmeans.fit</a></div>

```blood sig
pub fn fit(values: [f64], dims: u64, opts: Options) -> Model needs { std.tasks.Tasks } fails { Error }
```

Fits `opts.k` clusters to `values` (`rows * dims`, row-major) from `opts.init`.

<div class="ref-item" id="kmeans-fit_f32"><a class="ref-name" href="#kmeans-fit_f32">kmeans.fit_f32</a></div>

```blood sig
pub fn fit_f32(values: [f32], dims: u64, opts: Options) -> Model needs { std.tasks.Tasks } fails { Error }
```

`fit` in `f32`: distances run in `f32`, partial centroid sums reduce in `f64`.

<div class="ref-item" id="kmeans-fit_from"><a class="ref-name" href="#kmeans-fit_from">kmeans.fit_from</a></div>

```blood sig
pub fn fit_from(values: [f64], dims: u64, centroids: [f64], opts: Options) -> Model needs { std.tasks.Tasks } fails { Error }
```

`fit` starting from `centroids` (`k * dims`) when `opts.init` is `Init.Given`; other inits
ignore `centroids`.

<div class="ref-item" id="kmeans-fit_from_f32"><a class="ref-name" href="#kmeans-fit_from_f32">kmeans.fit_from_f32</a></div>

```blood sig
pub fn fit_from_f32(values: [f32], dims: u64, centroids: [f32], opts: Options) -> Model needs { std.tasks.Tasks } fails { Error }
```

`fit_from` in `f32`.

<div class="ref-item" id="kmeans-fit_replay"><a class="ref-name" href="#kmeans-fit_replay">kmeans.fit_replay</a></div>

```blood sig
pub fn fit_replay(values: [f64], dims: u64, centroids: [f64], order: [u32], starts: [u64], opts: Options) -> Model needs { std.tasks.Tasks } fails { Error }
```

Mini-batch `fit_from` that replays a recorded sampling schedule instead of drawing one:
`order` is the shuffle (`order[p]` is the sample at shuffled position `p`, a permutation of
`0..rows`) and `starts[t]` the first shuffled position of iteration `t + 1`'s window. Runs
`min(opts.max_iter, starts.len())` iterations at most. Used to compare against another
implementation step for step.

<div class="ref-item" id="kmeans-fit_replay_f32"><a class="ref-name" href="#kmeans-fit_replay_f32">kmeans.fit_replay_f32</a></div>

```blood sig
pub fn fit_replay_f32(values: [f32], dims: u64, centroids: [f32], order: [u32], starts: [u64], opts: Options) -> Model needs { std.tasks.Tasks } fails { Error }
```

`fit_replay` in `f32`.

<div class="ref-item" id="kmeans-predict"><a class="ref-name" href="#kmeans-predict">kmeans.predict</a></div>

```blood sig
pub fn predict(m: Model, values: [f64]) -> Assignment needs { std.tasks.Tasks } fails { Error }
```

Labels every row of `values` with its nearest centroid of `m` (lowest index on a tie).

<div class="ref-item" id="kmeans-predict_f32"><a class="ref-name" href="#kmeans-predict_f32">kmeans.predict_f32</a></div>

```blood sig
pub fn predict_f32(m: Model, values: [f32]) -> Assignment needs { std.tasks.Tasks } fails { Error }
```

`predict` in `f32`: `m`'s centroids narrow back to `f32` exactly when `m` is an `f32` fit.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="kmeans-Eq_for_Algorithm">Eq for kmeans.Algorithm</code> <code id="kmeans-Eq_for_Error">Eq for kmeans.Error</code> <code id="kmeans-Eq_for_Init">Eq for kmeans.Init</code> <code id="kmeans-Eq_for_Metric">Eq for kmeans.Metric</code> <code id="kmeans-Eq_for_Options">Eq for kmeans.Options</code> <code id="kmeans-Eq_for_Precision">Eq for kmeans.Precision</code> <code id="kmeans-Eq_for_Shape">Eq for kmeans.Shape</code> <code id="kmeans-Eq_for_Stop">Eq for kmeans.Stop</code> <code id="kmeans-Eq_for_Stopped">Eq for kmeans.Stopped</code> <code id="kmeans-Show_for_Algorithm">Show for kmeans.Algorithm</code> <code id="kmeans-Show_for_Error">Show for kmeans.Error</code> <code id="kmeans-Show_for_Init">Show for kmeans.Init</code> <code id="kmeans-Show_for_Metric">Show for kmeans.Metric</code> <code id="kmeans-Show_for_Options">Show for kmeans.Options</code> <code id="kmeans-Show_for_Precision">Show for kmeans.Precision</code> <code id="kmeans-Show_for_Shape">Show for kmeans.Shape</code> <code id="kmeans-Show_for_Stop">Show for kmeans.Stop</code> <code id="kmeans-Show_for_Stopped">Show for kmeans.Stopped</code></p>


## pkg/kmeans/oracle.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="kmeans-oracle-Case"><a class="ref-name" href="#kmeans-oracle-Case">kmeans.oracle.Case</a></div>

```blood sig
pub struct Case { seed: u64, n: u64, d: u64, family: Family, f32: bool, opts: kmeans.Options, x: std.Vec<f64>, given: std.Vec<f64> }
```

One seeded property case: its inputs and what was checked.

<div class="ref-item" id="kmeans-oracle-Dd"><a class="ref-name" href="#kmeans-oracle-Dd">kmeans.oracle.Dd</a></div>

```blood sig
pub struct Dd { hi: f64, lo: f64 }
```

`hi + lo`, `|lo| <= ulp(hi) / 2`.

<div class="ref-item" id="kmeans-oracle-Failure"><a class="ref-name" href="#kmeans-oracle-Failure">kmeans.oracle.Failure</a></div>

```blood sig
pub struct Failure { seed: u64, what: str }
```

A property that did not hold, with the seed that reproduces it.

<p class="ref-kind">Enums</p>

<div class="ref-item" id="kmeans-oracle-Family"><a class="ref-name" href="#kmeans-oracle-Family">kmeans.oracle.Family</a></div>

```blood sig
pub enum Family { Uniform, Blobs, Duplicates, Identical, Zero, Lattice, Collinear, Huge, Tiny, Outliers }
```

The families property cases draw from: each stresses a different edge.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="kmeans-oracle-broke"><a class="ref-name" href="#kmeans-oracle-broke">kmeans.oracle.broke</a></div>

```blood sig
pub fn broke(c: Case, what: str) -> Option<Failure>
```

<div class="ref-item" id="kmeans-oracle-Case-draw"><a class="ref-name" href="#kmeans-oracle-Case-draw">kmeans.oracle.Case.draw</a></div>

```blood sig
pub fn Case.draw(seed: u64) -> Case
```

<div class="ref-item" id="kmeans-oracle-Case-fit"><a class="ref-name" href="#kmeans-oracle-Case-fit">kmeans.oracle.Case.fit</a></div>

```blood sig
pub fn Case.fit(c: Case, threads: u64) -> kmeans.Model needs { std.tasks.Tasks } fails { kmeans.Error }
```

Fits the case in its precision, under `threads`.

<div class="ref-item" id="kmeans-oracle-check"><a class="ref-name" href="#kmeans-oracle-check">kmeans.oracle.check</a></div>

```blood sig
pub fn check(seed: u64) -> Option<Failure> needs { std.tasks.Tasks }
```

Runs every property on the case drawn from `seed`.

<div class="ref-item" id="kmeans-oracle-check_case"><a class="ref-name" href="#kmeans-oracle-check_case">kmeans.oracle.check_case</a></div>

```blood sig
pub fn check_case(c: Case) -> Option<Failure> needs { std.tasks.Tasks }
```

Runs every property on `c`.

<div class="ref-item" id="kmeans-oracle-check_distances"><a class="ref-name" href="#kmeans-oracle-check_distances">kmeans.oracle.check_distances</a></div>

```blood sig
pub fn check_distances(c: Case, m: kmeans.Model) -> Option<Failure>
```

<div class="ref-item" id="kmeans-oracle-check_means"><a class="ref-name" href="#kmeans-oracle-check_means">kmeans.oracle.check_means</a></div>

```blood sig
pub fn check_means(c: Case, m: kmeans.Model) -> Option<Failure>
```

Lloyd's centroids are the means of the rows labelled with them.

<div class="ref-item" id="kmeans-oracle-check_monotone"><a class="ref-name" href="#kmeans-oracle-check_monotone">kmeans.oracle.check_monotone</a></div>

```blood sig
pub fn check_monotone(c: Case, m: kmeans.Model) -> Option<Failure>
```

Lloyd under squared Euclidean distance never raises its distance sum.

<div class="ref-item" id="kmeans-oracle-check_nearest"><a class="ref-name" href="#kmeans-oracle-check_nearest">kmeans.oracle.check_nearest</a></div>

```blood sig
pub fn check_nearest(c: Case, m: kmeans.Model) -> Option<Failure> needs { std.tasks.Tasks }
```

[`kmeans.predict`](pkg-kmeans.html#kmeans-predict) and mini-batch's final labels pick a nearest centroid.

<div class="ref-item" id="kmeans-oracle-check_scaled"><a class="ref-name" href="#kmeans-oracle-check_scaled">kmeans.oracle.check_scaled</a></div>

```blood sig
pub fn check_scaled(c: Case, m: kmeans.Model) -> Option<Failure> needs { std.tasks.Tasks }
```

Scaling every value by 4 scales every step exactly: same labels, centroids times 4 and
distances times 16, bit for bit (squared Euclidean, `f64`, magnitudes far from the range ends,
no stop threshold to rescale).

<div class="ref-item" id="kmeans-oracle-check_shape"><a class="ref-name" href="#kmeans-oracle-check_shape">kmeans.oracle.check_shape</a></div>

```blood sig
pub fn check_shape(c: Case, m: kmeans.Model) -> Option<Failure>
```

<div class="ref-item" id="kmeans-oracle-Dd-add"><a class="ref-name" href="#kmeans-oracle-Dd-add">kmeans.oracle.Dd.add</a></div>

```blood sig
pub fn Dd.add(x: Dd, y: Dd) -> Dd
```

<div class="ref-item" id="kmeans-oracle-Dd-value"><a class="ref-name" href="#kmeans-oracle-Dd-value">kmeans.oracle.Dd.value</a></div>

```blood sig
pub fn Dd.value(x: Dd) -> f64
```

<div class="ref-item" id="kmeans-oracle-Dd-zero"><a class="ref-name" href="#kmeans-oracle-Dd-zero">kmeans.oracle.Dd.zero</a></div>

```blood sig
pub fn Dd.zero() -> Dd
```

<div class="ref-item" id="kmeans-oracle-dist"><a class="ref-name" href="#kmeans-oracle-dist">kmeans.oracle.dist</a></div>

```blood sig
pub fn dist(xr: [f64], cr: [f64], metric: kmeans.Metric) -> f64
```

The reference distance between two rows under `metric` (`NaN` for histogram `pad_to` outside `1..=64`).

<div class="ref-item" id="kmeans-oracle-eps"><a class="ref-name" href="#kmeans-oracle-eps">kmeans.oracle.eps</a></div>

```blood sig
pub fn eps(c: Case) -> f64
```

<div class="ref-item" id="kmeans-oracle-near_set"><a class="ref-name" href="#kmeans-oracle-near_set">kmeans.oracle.near_set</a></div>

```blood sig
pub fn near_set(xr: [f64], cents: [f64], k: u64, metric: kmeans.Metric, eps: f64) -> Vec<bool>
```

Every centroid within tolerance of the nearest one: the labels a correct fit may report.

<div class="ref-item" id="kmeans-oracle-run"><a class="ref-name" href="#kmeans-oracle-run">kmeans.oracle.run</a></div>

```blood sig
pub fn run(seed0: u64, count: u64) -> Vec<Failure> needs { std.tasks.Tasks }
```

Checks `count` cases from `seed0`; the failures, each with its seed.

<div class="ref-item" id="kmeans-oracle-same_bits"><a class="ref-name" href="#kmeans-oracle-same_bits">kmeans.oracle.same_bits</a></div>

```blood sig
pub fn same_bits(a: kmeans.Model, b: kmeans.Model) -> bool
```

<div class="ref-item" id="kmeans-oracle-sq_diff"><a class="ref-name" href="#kmeans-oracle-sq_diff">kmeans.oracle.sq_diff</a></div>

```blood sig
pub fn sq_diff(a: f64, b: f64) -> Dd
```

`(a - b)^2` to double-double precision.

<div class="ref-item" id="kmeans-oracle-tolerance"><a class="ref-name" href="#kmeans-oracle-tolerance">kmeans.oracle.tolerance</a></div>

```blood sig
pub fn tolerance(xr: [f64], cr: [f64], metric: kmeans.Metric, eps: f64) -> f64
```

How far a fit's distance may sit from `dist` for this row and centroid: the forward error
bound of the fit's own kernels in precision `eps`, padded fourfold.

<div class="ref-item" id="kmeans-oracle-two_prod"><a class="ref-name" href="#kmeans-oracle-two_prod">kmeans.oracle.two_prod</a></div>

```blood sig
pub fn two_prod(a: f64, b: f64) -> Dd
```

`a * b` exactly as `hi + lo`.

<div class="ref-item" id="kmeans-oracle-two_sum"><a class="ref-name" href="#kmeans-oracle-two_sum">kmeans.oracle.two_sum</a></div>

```blood sig
pub fn two_sum(a: f64, b: f64) -> Dd
```

<div class="ref-item" id="kmeans-oracle-values"><a class="ref-name" href="#kmeans-oracle-values">kmeans.oracle.values</a></div>

```blood sig
pub fn values(fam: Family, n: u64, d: u64, mut r: std.rand.Rng) -> Vec<f64>
```

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="kmeans-oracle-Eq_for_Dd">Eq for kmeans.oracle.Dd</code> <code id="kmeans-oracle-Eq_for_Family">Eq for kmeans.oracle.Family</code> <code id="kmeans-oracle-Show_for_Dd">Show for kmeans.oracle.Dd</code> <code id="kmeans-oracle-Show_for_Family">Show for kmeans.oracle.Family</code></p>

