---
title: kmeans
description: K-means clustering. 18 public items.
---

```sh
blood pkg add kmeans
```

This page has the README from [pkg/kmeans](https://github.com/anomalyco/blood/tree/v0.0.29/pkg/kmeans) at v0.0.29, then [every public item](#api). The README's code samples are upstream's and weren't compiled for this site.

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
  wrong length or not finite), `BadOption` (including `pad_to` outside 1..=64, non-finite or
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
- **Precision.** `f32` fits compute distances in `f32`. All accumulation, block reductions,
  means and stopping decisions use `f64`; centers round back to `f32`.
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
| Squared difference | `mul` then `add` | FMA in full-width SIMD; `mul` then `add` in tails |
| Mini-batch window start | `0..rows - batch` (never the last window; panics when `batch == rows`) | `0..=rows - batch` |
| Mini-batch distance sum | re-sums all `rows` distances each iteration | updates the running sum by the window's change, re-summing in block order on cancellation, overflow or drift |
| Histogram distance | pads rows to the SIMD lane count and counts the last cumulative difference once per padding slot | plain by default; `pad_to: LANES` reproduces the crate |
| NaN / infinite input, overflow | panic in `partial_cmp().unwrap()` or garbage | `Error.NonFinite` / `Error.Overflow` |
| Progress callbacks | `init_done`, `iteration_done` | `Model.history` (one distance sum per iteration) and `Stop.Never` |

`oracle_ref_tests.blood` (test-only, not part of the published `kmeans` API) checks seeded fits,
extreme scales, and SIMD/packing boundaries against an independent compensated-summation scalar
reference via `blood test pkg/kmeans/`.

## API

Generated with `blood map` and `blood show` from blood 0.0.29. Parameters borrow unless the signature says `mut` or `move`.

<div class="ref-start"></div>

## Structs

<div class="ref-item" id="kmeans-Assignment"><a class="ref-name" href="#kmeans-Assignment">kmeans.Assignment</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/kmeans/kmeans.blood#L110" target="_blank" rel="noopener" title="kmeans.Assignment on GitHub">pkg/kmeans/kmeans.blood ↗</a></div>

```blood sig
pub struct kmeans.Assignment { labels: std.Vec<u32>, distances: std.Vec<f64> }
```

Nearest-centroid labels for new samples (`predict`).

<div class="ref-item" id="kmeans-Model"><a class="ref-name" href="#kmeans-Model">kmeans.Model</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/kmeans/kmeans.blood#L88" target="_blank" rel="noopener" title="kmeans.Model on GitHub">pkg/kmeans/kmeans.blood ↗</a></div>

```blood sig
pub struct kmeans.Model { k: u64, dims: u64, precision: Precision, metric: Metric, centroids: std.Vec<f64>, counts: std.Vec<u64>, labels: std.Vec<u32>, distances: std.Vec<f64>, inertia: f64, iterations: u64, history: std.Vec<f64>, stopped: Stopped }
```

A fitted clustering. `centroids` is row-major `k * dims`; an `f32` fit's values are exact
`f32` values widened to `f64`.

- `counts: std.Vec<u64>`: Samples per centroid at the end (Lloyd: after empty-cluster recovery).
- `labels: std.Vec<u32>`: Each sample's centroid. Lloyd keeps the last assignment step's labels (the centroids then moved to their means); mini-batch reassigns every sample to the final centroids.
- `distances: std.Vec<f64>`: Each sample's distance to its labelled centroid, measured against the final centroids.
- `inertia: f64`: The sum of `distances`.
- `history: std.Vec<f64>`: The distance sum each iteration reported to `Options.stop`, in order.

<div class="ref-item" id="kmeans-Options"><a class="ref-name" href="#kmeans-Options">kmeans.Options</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/kmeans/kmeans.blood#L61" target="_blank" rel="noopener" title="kmeans.Options on GitHub">pkg/kmeans/kmeans.blood ↗</a></div>

```blood sig
pub struct kmeans.Options { k: u64, algorithm: Algorithm, init: Init, metric: Metric, max_iter: u64, stop: Stop, seed: u64, threads: u64 }
```

One fit's knobs. Defaults follow the Rust crate's `KMeansConfig::default()`.

- `threads: u64`: Worker budget: `0` uses every pool thread, `1` runs on the calling thread.


## Enums

<div class="ref-item" id="kmeans-Algorithm"><a class="ref-name" href="#kmeans-Algorithm">kmeans.Algorithm</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/kmeans/kmeans.blood#L11" target="_blank" rel="noopener" title="kmeans.Algorithm on GitHub">pkg/kmeans/kmeans.blood ↗</a></div>

```blood sig
pub enum kmeans.Algorithm { Lloyd, MiniBatch { batch: u64 } }
```

Which k-means variant runs.

- `Lloyd`: Full-batch Lloyd: every sample is reassigned and every centroid recomputed per iteration.
- `MiniBatch { batch: u64 }`: Mini-batch k-means (Sculley 2010) over contiguous `batch`-row windows of one seeded shuffle, with per-centroid learning rate `1 / count`. `1 <= batch <= rows`.

<div class="ref-item" id="kmeans-Error"><a class="ref-name" href="#kmeans-Error">kmeans.Error</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/kmeans/kmeans.blood#L117" target="_blank" rel="noopener" title="kmeans.Error on GitHub">pkg/kmeans/kmeans.blood ↗</a></div>

```blood sig
pub enum kmeans.Error { Shape { len: u64, dims: u64 }, BadK { k: u64, rows: u64 }, BadBatch { batch: u64, rows: u64 }, NonFinite { index: u64 }, BadCentroids { len: u64, want: u64 }, BadOption, Overflow { iteration: u64 } }
```

Why a fit or prediction was refused. Nothing is computed for refused input.

- `Shape { len: u64, dims: u64 }`: `dims == 0`, or `len` is not a multiple of `dims`, or there are no rows.
- `BadK { k: u64, rows: u64 }`: `k == 0`, `k > rows` or `k >= 2^32`.
- `BadBatch { batch: u64, rows: u64 }`: Mini-batch `batch` outside `1..=rows`.
- `NonFinite { index: u64 }`: The value at flat `index` is NaN or infinite.
- `BadCentroids { len: u64, want: u64 }`: Given centroids hold `len` values, not `k * dims`, contain a non-finite value, or `Init.Given` came without them.
- `BadOption`: Invalid options, model shape or replay. Histogram strides are 1..=64.
- `Overflow { iteration: u64 }`: A distance or centroid left the finite range during iteration `iteration`.

<div class="ref-item" id="kmeans-Init"><a class="ref-name" href="#kmeans-Init">kmeans.Init</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/kmeans/kmeans.blood#L21" target="_blank" rel="noopener" title="kmeans.Init on GitHub">pkg/kmeans/kmeans.blood ↗</a></div>

```blood sig
pub enum kmeans.Init { PlusPlus, RandomSample, RandomPartition, Given }
```

Where the first centroids come from.

- `PlusPlus`: k-means++ (Arthur and Vassilvitskii 2007): each next centroid is a sample drawn with probability proportional to its distance to the nearest centroid so far.
- `RandomSample`: `k` distinct samples drawn uniformly (Forgy).
- `RandomPartition`: Every sample labelled uniformly in `0..k`; each centroid is its part's mean (zero when the part is empty, as the Rust crate leaves it).
- `Given`: The `k * dims` row-major centroids passed to `fit_from` / `fit_from_f32`.

<div class="ref-item" id="kmeans-Metric"><a class="ref-name" href="#kmeans-Metric">kmeans.Metric</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/kmeans/kmeans.blood#L36" target="_blank" rel="noopener" title="kmeans.Metric on GitHub">pkg/kmeans/kmeans.blood ↗</a></div>

```blood sig
pub enum kmeans.Metric { Euclidean, Histogram { pad_to: u64 } }
```

The distance a sample keeps to a centroid.

- `Euclidean`: Squared Euclidean distance.
- `Histogram { pad_to: u64 }`: L1 distance between the running sums (cumulative histograms) of the two rows. The Rust crate pads rows to a multiple of its SIMD lane count and so counts the last cumulative difference once more per padding slot; `pad_to: 8` reproduces `KMeans<_, 8, _>`, and the default `1` is the plain metric.

<div class="ref-item" id="kmeans-Precision"><a class="ref-name" href="#kmeans-Precision">kmeans.Precision</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/kmeans/kmeans.blood#L84" target="_blank" rel="noopener" title="kmeans.Precision on GitHub">pkg/kmeans/kmeans.blood ↗</a></div>

```blood sig
pub enum kmeans.Precision { F32, F64 }
```

The input element type a fit ran in.

<div class="ref-item" id="kmeans-Stop"><a class="ref-name" href="#kmeans-Stop">kmeans.Stop</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/kmeans/kmeans.blood#L49" target="_blank" rel="noopener" title="kmeans.Stop on GitHub">pkg/kmeans/kmeans.blood ↗</a></div>

```blood sig
pub enum kmeans.Stop { NoImprovement { threshold: f64 }, NoImprovementFor { x: u64, threshold: f64, abort_on_negative: bool }, Never }
```

When the iteration stops before `max_iter`. `improvement` is the previous iteration's
distance sum minus this one's (`+inf` before the first).

- `NoImprovement { threshold: f64 }`: Stop after the first iteration whose `improvement <= threshold`.
- `NoImprovementFor { x: u64, threshold: f64, abort_on_negative: bool }`: Stop after `x` consecutive iterations with `improvement <= threshold`, or at once on a negative improvement when `abort_on_negative`.
- `Never`: Run exactly `max_iter` iterations.

<div class="ref-item" id="kmeans-Stopped"><a class="ref-name" href="#kmeans-Stopped">kmeans.Stopped</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/kmeans/kmeans.blood#L75" target="_blank" rel="noopener" title="kmeans.Stopped on GitHub">pkg/kmeans/kmeans.blood ↗</a></div>

```blood sig
pub enum kmeans.Stopped { Converged, MaxIter }
```

Why the iteration ended.

- `Converged`: `Options.stop` ended it after `iterations` iterations.
- `MaxIter`: Reached `max_iter` or exhausted the supplied replay.


## Functions

<div class="ref-item" id="kmeans-fit"><a class="ref-name" href="#kmeans-fit">kmeans.fit</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/kmeans/kmeans.blood#L136" target="_blank" rel="noopener" title="kmeans.fit on GitHub">pkg/kmeans/kmeans.blood ↗</a></div>

```blood sig
pub fn kmeans.fit(values: [f64], dims: u64, opts: Options) -> Model needs { std.tasks.Tasks } fails { Error }
```

Fits `opts.k` clusters to `values` (`rows * dims`, row-major) from `opts.init`.

<div class="ref-item" id="kmeans-fit_f32"><a class="ref-name" href="#kmeans-fit_f32">kmeans.fit_f32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/kmeans/kmeans.blood#L142" target="_blank" rel="noopener" title="kmeans.fit_f32 on GitHub">pkg/kmeans/kmeans.blood ↗</a></div>

```blood sig
pub fn kmeans.fit_f32(values: [f32], dims: u64, opts: Options) -> Model needs { std.tasks.Tasks } fails { Error }
```

`fit` in `f32`: distances run in `f32`, partial centroid sums reduce in `f64`.

<div class="ref-item" id="kmeans-fit_from"><a class="ref-name" href="#kmeans-fit_from">kmeans.fit_from</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/kmeans/kmeans.blood#L149" target="_blank" rel="noopener" title="kmeans.fit_from on GitHub">pkg/kmeans/kmeans.blood ↗</a></div>

```blood sig
pub fn kmeans.fit_from(values: [f64], dims: u64, centroids: [f64], opts: Options) -> Model needs { std.tasks.Tasks } fails { Error }
```

`fit` starting from `centroids` (`k * dims`) when `opts.init` is `Init.Given`; other inits
ignore `centroids`.

<div class="ref-item" id="kmeans-fit_from_f32"><a class="ref-name" href="#kmeans-fit_from_f32">kmeans.fit_from_f32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/kmeans/kmeans.blood#L164" target="_blank" rel="noopener" title="kmeans.fit_from_f32 on GitHub">pkg/kmeans/kmeans.blood ↗</a></div>

```blood sig
pub fn kmeans.fit_from_f32(values: [f32], dims: u64, centroids: [f32], opts: Options) -> Model needs { std.tasks.Tasks } fails { Error }
```

`fit_from` in `f32`.

<div class="ref-item" id="kmeans-fit_replay"><a class="ref-name" href="#kmeans-fit_replay">kmeans.fit_replay</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/kmeans/kmeans.blood#L183" target="_blank" rel="noopener" title="kmeans.fit_replay on GitHub">pkg/kmeans/kmeans.blood ↗</a></div>

```blood sig
pub fn kmeans.fit_replay(values: [f64], dims: u64, centroids: [f64], order: [u32], starts: [u64], opts: Options) -> Model needs { std.tasks.Tasks } fails { Error }
```

Mini-batch `fit_from` that replays a recorded sampling schedule instead of drawing one:
`order` is the shuffle (`order[p]` is the sample at shuffled position `p`, a permutation of
`0..rows`) and `starts[t]` the first shuffled position of iteration `t + 1`'s window. Runs
`min(opts.max_iter, starts.len())` iterations at most. Used to compare against another
implementation step for step.

<div class="ref-item" id="kmeans-fit_replay_f32"><a class="ref-name" href="#kmeans-fit_replay_f32">kmeans.fit_replay_f32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/kmeans/kmeans.blood#L193" target="_blank" rel="noopener" title="kmeans.fit_replay_f32 on GitHub">pkg/kmeans/kmeans.blood ↗</a></div>

```blood sig
pub fn kmeans.fit_replay_f32(values: [f32], dims: u64, centroids: [f32], order: [u32], starts: [u64], opts: Options) -> Model needs { std.tasks.Tasks } fails { Error }
```

`fit_replay` in `f32`.

<div class="ref-item" id="kmeans-predict"><a class="ref-name" href="#kmeans-predict">kmeans.predict</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/kmeans/kmeans.blood#L203" target="_blank" rel="noopener" title="kmeans.predict on GitHub">pkg/kmeans/kmeans.blood ↗</a></div>

```blood sig
pub fn kmeans.predict(m: Model, values: [f64]) -> Assignment needs { std.tasks.Tasks } fails { Error }
```

Labels every row of `values` with its nearest centroid of `m` (lowest index on a tie).

<div class="ref-item" id="kmeans-predict_f32"><a class="ref-name" href="#kmeans-predict_f32">kmeans.predict_f32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/kmeans/kmeans.blood#L218" target="_blank" rel="noopener" title="kmeans.predict_f32 on GitHub">pkg/kmeans/kmeans.blood ↗</a></div>

```blood sig
pub fn kmeans.predict_f32(m: Model, values: [f32]) -> Assignment needs { std.tasks.Tasks } fails { Error }
```

`predict` in `f32`: `m`'s centroids narrow back to `f32` exactly when `m` is an `f32` fit.


## Trait implementations

<p class="ref-impls"><code id="kmeans-Eq_for_Algorithm">Eq for kmeans.Algorithm</code> <code id="kmeans-Eq_for_Error">Eq for kmeans.Error</code> <code id="kmeans-Eq_for_Init">Eq for kmeans.Init</code> <code id="kmeans-Eq_for_Metric">Eq for kmeans.Metric</code> <code id="kmeans-Eq_for_Move">Eq for kmeans.Move</code> <code id="kmeans-Eq_for_Options">Eq for kmeans.Options</code> <code id="kmeans-Eq_for_Precision">Eq for kmeans.Precision</code> <code id="kmeans-Eq_for_Shape">Eq for kmeans.Shape</code> <code id="kmeans-Eq_for_Stop">Eq for kmeans.Stop</code> <code id="kmeans-Eq_for_Stopped">Eq for kmeans.Stopped</code> <code id="kmeans-Ord_for_RecoverCand">Ord for kmeans.RecoverCand</code> <code id="kmeans-Show_for_Algorithm">Show for kmeans.Algorithm</code> <code id="kmeans-Show_for_Error">Show for kmeans.Error</code> <code id="kmeans-Show_for_Init">Show for kmeans.Init</code> <code id="kmeans-Show_for_Metric">Show for kmeans.Metric</code> <code id="kmeans-Show_for_Move">Show for kmeans.Move</code> <code id="kmeans-Show_for_Options">Show for kmeans.Options</code> <code id="kmeans-Show_for_Precision">Show for kmeans.Precision</code> <code id="kmeans-Show_for_Shape">Show for kmeans.Shape</code> <code id="kmeans-Show_for_Stop">Show for kmeans.Stop</code> <code id="kmeans-Show_for_Stopped">Show for kmeans.Stopped</code></p>


## Files

| File | Items |
|---|---|
| [pkg/kmeans/engine.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/kmeans/engine.blood) | 0 |
| [pkg/kmeans/kmeans.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/kmeans/kmeans.blood) | 18 |
