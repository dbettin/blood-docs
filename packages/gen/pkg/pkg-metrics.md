---
title: metrics
description: Early. Prometheus counters, gauges and histograms. 174 public items.
---

```sh
blood pkg add metrics
```

This page has the README from [pkg/metrics](https://github.com/anomalyco/blood/tree/v0.0.28/pkg/metrics) at v0.0.28, then [every public item](#api). The README's code samples are upstream's and weren't compiled for this site.

Thread-safe Prometheus-compatible counters, gauges, histograms, labeled metric families, registries, and Prometheus (`0.0.4`) / OpenMetrics (`1.0.0`) text exposition in pure Blood (`caps: []`, zero FFI, zero `unsafe`).

## Primitives

| Type | Kind | Semantics |
| --- | --- | --- |
| `Counter` | `counter` (`u64`) | Monotonic lock-free integer counter (`inc`, `add`, `get`). Standalone and hot labeled series use 32 inline cache-line-padded atomic stripes; high-cardinality `*Vec` series switch to compact 16-byte single-atomic storage. |
| `FloatCounter` | `counter` (`f64`) | Monotonic lock-free floating-point counter (`inc`, `add`, `get`). Rejects negative deltas (`Error.NegativeCounterDelta`) and `NaN` (`Error.InvalidCounterDelta`); `+Inf` and `0.0`/`-0.0` are accepted without flipping zero sign. |
| `Gauge` | `gauge` (`i64`) | Linearizable lock-free signed integer gauge (`set`, `inc`, `dec`, `add`, `sub`, `get`). |
| `FloatGauge` | `gauge` (`f64`) | Linearizable lock-free floating-point gauge supporting negative values, `-0.0`, `+Inf`, `-Inf`, and `NaN`. |
| `Histogram` | `histogram` (`f64`) | Lock-free histogram with finite strictly increasing upper bounds plus implicit `+Inf` (`observe`, `count`, `sum`, `bounds`, `snapshot`). Stores non-cumulative per-bucket counts and computes prefix sums at scrape time so cumulative buckets are always monotonically non-decreasing and `le="+Inf"` always equals `_count` (when emitted), even under concurrent observations. |
| `CounterVec`, `FloatCounterVec`, `GaugeVec`, `FloatGaugeVec`, `HistogramVec` | Labeled families | Dynamic label-value series (`inc`/`add`/`set`/`dec`/`sub`/`observe`, `get`, `get_or_create`, `remove`, `clear`, `len`, `label_names`). Flat open-addressed `[str]` lookup table over a contiguous label pool (zero per-series `Vec<str>` allocations), 16-byte flattened metric slots, adaptive 64-stripe per-thread reader caches activated automatically on mutex contention (`gen`-versioned for linearizable `remove`/`clear` invalidation), lazily cached Prometheus label strings, and dirty-tracked deterministic sorted export order. |
| `Registry` | Registry & exporter | Thread-safe collection with optional `<prefix>_` name prefix and constant labels (`new`, `with_prefix`, `with_const_labels`, `with_config`, `register_*`, `register_*_with_labels`, convenience constructors, `unregister`, `contains`, `len`, `gather`, `export_prometheus`, `export_prometheus_into`, `export_openmetrics`, `export_openmetrics_into`). |

## Validation & Exposition Compliance

- Metric names must match `[a-zA-Z_:][a-zA-Z0-9_:]*` (`is_valid_metric_name`, `validate_metric_name`).
- Label names must match `[a-zA-Z_][a-zA-Z0-9_]*`, must not start with `__`, must be unique across registry constant labels, per-metric constant labels, and dynamic label names, and histograms reject `"le"`.
- Registry registration rejects duplicate names, collisions with implicit histogram sample suffixes (`_bucket`, `_sum`, `_count`, `_created`), and collisions with counter OpenMetrics `_total` counterparts and `_created` names (`hits` and `hits_total` both reserve `hits`, `hits_total`, and `hits_created`, with `_total` stripped only when a non-empty base remains so literal `_total` reserves `_total_total` and `_total_created`) in both registration orders; `unregister` releases those reservations.
- Bucket helpers: `default_buckets`, `linear_buckets`, `exponential_buckets`, and `exponential_buckets_range`.
- Exposition (`CONTENT_TYPE_PROMETHEUS = "text/plain; version=0.0.4; charset=utf-8"`):
  - Emits families sorted by metric name and labeled series sorted lexicographically by label values.
  - Omits `# HELP` when empty and omits labeled families with zero recorded series.
  - Escapes `\` and `\n` in `# HELP`, and `\`, `"`, and `\n` in label values; formats IEEE specials as `+Inf`, `-Inf`, and `NaN`.
  - Streams directly into `std.text.Builder` (`export_prometheus_into` / `export_openmetrics_into`) without allocating an intermediate `MetricFamily` tree.
- OpenMetrics `1.0.0` (`CONTENT_TYPE_OPENMETRICS = "application/openmetrics-text; version=1.0.0; charset=utf-8"`): normalizes counter family/sample `_total` suffixes, escapes `"` in `# HELP`, omits `_sum` and `_count` on histograms with negative bounds or negative/NaN sum, and appends `# EOF\n`.

## Ownership & Concurrency

All metric handles and `Registry` are structurally linear (`Portable + Shareable`):

- Pass handles by read borrow directly into scoped parallel workers (`scope { fork { c.inc() } }`).
- Call `.share()` to create an additional reference-counted handle for unstructured sharing or registration, and `.close()` (typically via `defer`) to release each handle cleanly with zero leaks.

## Scope & Limitations

- Supports Prometheus text `0.0.4` and OpenMetrics `1.0.0` text exposition (no `_created` / exemplars, no protobuf exposition, no native/exponential histograms, no `Summary` quantile estimator).
- `Histogram.observe` updates the bucket count before publishing `sum` with `Release` ordering (`Acquire` on read); concurrent scrapes always observe monotonically non-decreasing cumulative buckets with `le="+Inf" == _count` (when emitted) and never observe `count == 0 && sum != 0`, while `sum` may transiently lag an in-flight bucket increment by +/-1 sample (quiescent scrapes are exact).
- `FloatCounter` and `Histogram` striped accumulators sum per-stripe `f64` totals on read; single-threaded addition order is deterministic, while concurrent floating-point sums may differ by normal IEEE-754 rounding order.

## Commands

```sh
blood check pkg/metrics/
blood lint pkg/metrics/
blood test pkg/metrics/
blood test --release pkg/metrics/
```

## API

Generated with `blood map` and `blood show` from blood 0.0.28. Parameters borrow unless the signature says `mut` or `move`.

<div class="ref-start"></div>

## Structs

<div class="ref-item" id="metrics-Counter"><a class="ref-name" href="#metrics-Counter">metrics.Counter</a><a class="ref-of" href="#of-metrics-Counter">6 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/counter.blood#L23" target="_blank" rel="noopener" title="metrics.Counter on GitHub">pkg/metrics/counter.blood ↗</a></div>

```blood sig
pub struct metrics.Counter
```

Thread-safe, lock-free monotonic `u64` counter.

Standalone counters use 32 inline cache-line-padded thread-ID-folded atomic stripes so
concurrent increments scale linearly across cores without cache-line bouncing, extra pointer
hops, or bounds checks. High-cardinality series inside `CounterVec` switch to compact
16-byte `Shared<CounterCompactBox>` storage past `VEC_HOT_STRIPED_LIMIT`.

<div class="ref-members" id="of-metrics-Counter">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="metrics-Counter-add" data-of="metrics.Counter"><a class="ref-name" href="#metrics-Counter-add">metrics.Counter.add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/counter.blood#L149" target="_blank" rel="noopener" title="metrics.Counter.add on GitHub">pkg/metrics/counter.blood ↗</a></div>

```blood sig
pub fn metrics.Counter.add(c: Counter, delta: u64)
```

Adds `delta` to the counter.

<div class="ref-item" id="metrics-Counter-close" data-of="metrics.Counter"><a class="ref-name" href="#metrics-Counter-close">metrics.Counter.close</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/counter.blood#L136" target="_blank" rel="noopener" title="metrics.Counter.close on GitHub">pkg/metrics/counter.blood ↗</a></div>

```blood sig
pub fn metrics.Counter.close(move c: Counter)
```

Releases this handle to the counter.

<div class="ref-item" id="metrics-Counter-get" data-of="metrics.Counter"><a class="ref-name" href="#metrics-Counter-get">metrics.Counter.get</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/counter.blood#L161" target="_blank" rel="noopener" title="metrics.Counter.get on GitHub">pkg/metrics/counter.blood ↗</a></div>

```blood sig
pub fn metrics.Counter.get(c: Counter) -> u64
```

Returns the current total value of the counter.

<div class="ref-item" id="metrics-Counter-inc" data-of="metrics.Counter"><a class="ref-name" href="#metrics-Counter-inc">metrics.Counter.inc</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/counter.blood#L143" target="_blank" rel="noopener" title="metrics.Counter.inc on GitHub">pkg/metrics/counter.blood ↗</a></div>

```blood sig
pub fn metrics.Counter.inc(c: Counter)
```

Increments the counter by `1`.

<div class="ref-item" id="metrics-Counter-new" data-of="metrics.Counter"><a class="ref-name" href="#metrics-Counter-new">metrics.Counter.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/counter.blood#L124" target="_blank" rel="noopener" title="metrics.Counter.new on GitHub">pkg/metrics/counter.blood ↗</a></div>

```blood sig
pub fn metrics.Counter.new() -> Counter
```

Creates a new `Counter` initialized to `0`.

<div class="ref-item" id="metrics-Counter-share" data-of="metrics.Counter"><a class="ref-name" href="#metrics-Counter-share">metrics.Counter.share</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/counter.blood#L130" target="_blank" rel="noopener" title="metrics.Counter.share on GitHub">pkg/metrics/counter.blood ↗</a></div>

```blood sig
pub fn metrics.Counter.share(c: Counter) -> Counter
```

Returns another handle sharing the same underlying counter state.

</div>

<div class="ref-item" id="metrics-CounterVec"><a class="ref-name" href="#metrics-CounterVec">metrics.CounterVec</a><a class="ref-of" href="#of-metrics-CounterVec">11 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/vec.blood#L774" target="_blank" rel="noopener" title="metrics.CounterVec on GitHub">pkg/metrics/vec.blood ↗</a></div>

```blood sig
pub struct metrics.CounterVec
```

Thread-safe labeled family of monotonic `u64` `Counter` metrics.

<div class="ref-members" id="of-metrics-CounterVec">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="metrics-CounterVec-add" data-of="metrics.CounterVec"><a class="ref-name" href="#metrics-CounterVec-add">metrics.CounterVec.add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/vec.blood#L825" target="_blank" rel="noopener" title="metrics.CounterVec.add on GitHub">pkg/metrics/vec.blood ↗</a></div>

```blood sig
pub fn metrics.CounterVec.add(v: CounterVec, label_values: [str], delta: u64) fails { Error }
```

Adds `delta` to the counter series for `label_values`.

<div class="ref-item" id="metrics-CounterVec-clear" data-of="metrics.CounterVec"><a class="ref-name" href="#metrics-CounterVec-clear">metrics.CounterVec.clear</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/vec.blood#L840" target="_blank" rel="noopener" title="metrics.CounterVec.clear on GitHub">pkg/metrics/vec.blood ↗</a></div>

```blood sig
pub fn metrics.CounterVec.clear(v: CounterVec)
```

Removes all series from `v`.

<div class="ref-item" id="metrics-CounterVec-close" data-of="metrics.CounterVec"><a class="ref-name" href="#metrics-CounterVec-close">metrics.CounterVec.close</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/vec.blood#L790" target="_blank" rel="noopener" title="metrics.CounterVec.close on GitHub">pkg/metrics/vec.blood ↗</a></div>

```blood sig
pub fn metrics.CounterVec.close(move v: CounterVec)
```

Releases this handle to the `CounterVec`.

<div class="ref-item" id="metrics-CounterVec-get" data-of="metrics.CounterVec"><a class="ref-name" href="#metrics-CounterVec-get">metrics.CounterVec.get</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/vec.blood#L830" target="_blank" rel="noopener" title="metrics.CounterVec.get on GitHub">pkg/metrics/vec.blood ↗</a></div>

```blood sig
pub fn metrics.CounterVec.get(v: CounterVec, label_values: [str]) -> Option<u64> fails { Error }
```

Returns the current value for `label_values`, or `.None` if that series does not exist.

<div class="ref-item" id="metrics-CounterVec-get_or_create" data-of="metrics.CounterVec"><a class="ref-name" href="#metrics-CounterVec-get_or_create">metrics.CounterVec.get_or_create</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/vec.blood#L807" target="_blank" rel="noopener" title="metrics.CounterVec.get_or_create on GitHub">pkg/metrics/vec.blood ↗</a></div>

```blood sig
pub fn metrics.CounterVec.get_or_create(v: CounterVec, label_values: [str]) -> Counter fails { Error }
```

Returns a `Counter` handle for `label_values`, creating the series if absent.
Pre-resolving a handle avoids map lookups on hot update loops.

<div class="ref-item" id="metrics-CounterVec-inc" data-of="metrics.CounterVec"><a class="ref-name" href="#metrics-CounterVec-inc">metrics.CounterVec.inc</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/vec.blood#L820" target="_blank" rel="noopener" title="metrics.CounterVec.inc on GitHub">pkg/metrics/vec.blood ↗</a></div>

```blood sig
pub fn metrics.CounterVec.inc(v: CounterVec, label_values: [str]) fails { Error }
```

Increments the counter series for `label_values` by `1`.

<div class="ref-item" id="metrics-CounterVec-label_names" data-of="metrics.CounterVec"><a class="ref-name" href="#metrics-CounterVec-label_names">metrics.CounterVec.label_names</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/vec.blood#L796" target="_blank" rel="noopener" title="metrics.CounterVec.label_names on GitHub">pkg/metrics/vec.blood ↗</a></div>

```blood sig
pub fn metrics.CounterVec.label_names(v: CounterVec) -> Vec<str>
```

Returns a copy of the declared label names.

<div class="ref-item" id="metrics-CounterVec-len" data-of="metrics.CounterVec"><a class="ref-name" href="#metrics-CounterVec-len">metrics.CounterVec.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/vec.blood#L801" target="_blank" rel="noopener" title="metrics.CounterVec.len on GitHub">pkg/metrics/vec.blood ↗</a></div>

```blood sig
pub fn metrics.CounterVec.len(v: CounterVec) -> u64
```

Returns the number of active label series in `v`.

<div class="ref-item" id="metrics-CounterVec-new" data-of="metrics.CounterVec"><a class="ref-name" href="#metrics-CounterVec-new">metrics.CounterVec.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/vec.blood#L779" target="_blank" rel="noopener" title="metrics.CounterVec.new on GitHub">pkg/metrics/vec.blood ↗</a></div>

```blood sig
pub fn metrics.CounterVec.new(label_names: [str]) -> CounterVec fails { Error }
```

Creates a new `CounterVec` with the declared `label_names`.

<div class="ref-item" id="metrics-CounterVec-remove" data-of="metrics.CounterVec"><a class="ref-name" href="#metrics-CounterVec-remove">metrics.CounterVec.remove</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/vec.blood#L835" target="_blank" rel="noopener" title="metrics.CounterVec.remove on GitHub">pkg/metrics/vec.blood ↗</a></div>

```blood sig
pub fn metrics.CounterVec.remove(v: CounterVec, label_values: [str]) -> bool fails { Error }
```

Removes the series for `label_values`, returning `true` if it existed.

<div class="ref-item" id="metrics-CounterVec-share" data-of="metrics.CounterVec"><a class="ref-name" href="#metrics-CounterVec-share">metrics.CounterVec.share</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/vec.blood#L785" target="_blank" rel="noopener" title="metrics.CounterVec.share on GitHub">pkg/metrics/vec.blood ↗</a></div>

```blood sig
pub fn metrics.CounterVec.share(v: CounterVec) -> CounterVec
```

Returns another handle sharing the same underlying `CounterVec`.

</div>

<div class="ref-item" id="metrics-FloatCounter"><a class="ref-name" href="#metrics-FloatCounter">metrics.FloatCounter</a><a class="ref-of" href="#of-metrics-FloatCounter">6 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/counter.blood#L177" target="_blank" rel="noopener" title="metrics.FloatCounter on GitHub">pkg/metrics/counter.blood ↗</a></div>

```blood sig
pub struct metrics.FloatCounter
```

Thread-safe, lock-free monotonic `f64` counter.

Rejects negative deltas (`Error.NegativeCounterDelta`) and `NaN`
(`Error.InvalidCounterDelta`). Uses 32 inline cache-line-padded thread-ID-folded IEEE-754
atomic slots on standalone and hot-series instances to avoid CAS retry storms under contention.

<div class="ref-members" id="of-metrics-FloatCounter">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="metrics-FloatCounter-add" data-of="metrics.FloatCounter"><a class="ref-name" href="#metrics-FloatCounter-add">metrics.FloatCounter.add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/counter.blood#L259" target="_blank" rel="noopener" title="metrics.FloatCounter.add on GitHub">pkg/metrics/counter.blood ↗</a></div>

```blood sig
pub fn metrics.FloatCounter.add(c: FloatCounter, delta: f64) fails { Error }
```

Adds non-negative `delta` to the counter.

Fails with `Error.InvalidCounterDelta` on `NaN` and `Error.NegativeCounterDelta` on `< 0.0`.

<div class="ref-item" id="metrics-FloatCounter-close" data-of="metrics.FloatCounter"><a class="ref-name" href="#metrics-FloatCounter-close">metrics.FloatCounter.close</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/counter.blood#L226" target="_blank" rel="noopener" title="metrics.FloatCounter.close on GitHub">pkg/metrics/counter.blood ↗</a></div>

```blood sig
pub fn metrics.FloatCounter.close(move c: FloatCounter)
```

Releases this handle to the float counter.

<div class="ref-item" id="metrics-FloatCounter-get" data-of="metrics.FloatCounter"><a class="ref-name" href="#metrics-FloatCounter-get">metrics.FloatCounter.get</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/counter.blood#L269" target="_blank" rel="noopener" title="metrics.FloatCounter.get on GitHub">pkg/metrics/counter.blood ↗</a></div>

```blood sig
pub fn metrics.FloatCounter.get(c: FloatCounter) -> f64
```

Returns the current total value of the float counter.

<div class="ref-item" id="metrics-FloatCounter-inc" data-of="metrics.FloatCounter"><a class="ref-name" href="#metrics-FloatCounter-inc">metrics.FloatCounter.inc</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/counter.blood#L251" target="_blank" rel="noopener" title="metrics.FloatCounter.inc on GitHub">pkg/metrics/counter.blood ↗</a></div>

```blood sig
pub fn metrics.FloatCounter.inc(c: FloatCounter)
```

Increments the counter by `1.0`.

<div class="ref-item" id="metrics-FloatCounter-new" data-of="metrics.FloatCounter"><a class="ref-name" href="#metrics-FloatCounter-new">metrics.FloatCounter.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/counter.blood#L214" target="_blank" rel="noopener" title="metrics.FloatCounter.new on GitHub">pkg/metrics/counter.blood ↗</a></div>

```blood sig
pub fn metrics.FloatCounter.new() -> FloatCounter
```

Creates a new `FloatCounter` initialized to `0.0`.

<div class="ref-item" id="metrics-FloatCounter-share" data-of="metrics.FloatCounter"><a class="ref-name" href="#metrics-FloatCounter-share">metrics.FloatCounter.share</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/counter.blood#L220" target="_blank" rel="noopener" title="metrics.FloatCounter.share on GitHub">pkg/metrics/counter.blood ↗</a></div>

```blood sig
pub fn metrics.FloatCounter.share(c: FloatCounter) -> FloatCounter
```

Returns another handle sharing the same underlying float counter state.

</div>

<div class="ref-item" id="metrics-FloatCounterVec"><a class="ref-name" href="#metrics-FloatCounterVec">metrics.FloatCounterVec</a><a class="ref-of" href="#of-metrics-FloatCounterVec">11 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/vec.blood#L849" target="_blank" rel="noopener" title="metrics.FloatCounterVec on GitHub">pkg/metrics/vec.blood ↗</a></div>

```blood sig
pub struct metrics.FloatCounterVec
```

Thread-safe labeled family of monotonic `f64` `FloatCounter` metrics.

<div class="ref-members" id="of-metrics-FloatCounterVec">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="metrics-FloatCounterVec-add" data-of="metrics.FloatCounterVec"><a class="ref-name" href="#metrics-FloatCounterVec-add">metrics.FloatCounterVec.add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/vec.blood#L900" target="_blank" rel="noopener" title="metrics.FloatCounterVec.add on GitHub">pkg/metrics/vec.blood ↗</a></div>

```blood sig
pub fn metrics.FloatCounterVec.add(v: FloatCounterVec, label_values: [str], delta: f64) fails { Error }
```

Adds non-negative `delta` to the float counter series for `label_values`.
Validates `delta` before creating a new series so invalid deltas never pollute cardinality.

<div class="ref-item" id="metrics-FloatCounterVec-clear" data-of="metrics.FloatCounterVec"><a class="ref-name" href="#metrics-FloatCounterVec-clear">metrics.FloatCounterVec.clear</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/vec.blood#L916" target="_blank" rel="noopener" title="metrics.FloatCounterVec.clear on GitHub">pkg/metrics/vec.blood ↗</a></div>

```blood sig
pub fn metrics.FloatCounterVec.clear(v: FloatCounterVec)
```

Removes all series from `v`.

<div class="ref-item" id="metrics-FloatCounterVec-close" data-of="metrics.FloatCounterVec"><a class="ref-name" href="#metrics-FloatCounterVec-close">metrics.FloatCounterVec.close</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/vec.blood#L865" target="_blank" rel="noopener" title="metrics.FloatCounterVec.close on GitHub">pkg/metrics/vec.blood ↗</a></div>

```blood sig
pub fn metrics.FloatCounterVec.close(move v: FloatCounterVec)
```

Releases this handle to the `FloatCounterVec`.

<div class="ref-item" id="metrics-FloatCounterVec-get" data-of="metrics.FloatCounterVec"><a class="ref-name" href="#metrics-FloatCounterVec-get">metrics.FloatCounterVec.get</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/vec.blood#L906" target="_blank" rel="noopener" title="metrics.FloatCounterVec.get on GitHub">pkg/metrics/vec.blood ↗</a></div>

```blood sig
pub fn metrics.FloatCounterVec.get(v: FloatCounterVec, label_values: [str]) -> Option<f64> fails { Error }
```

Returns the current value for `label_values`, or `.None` if absent.

<div class="ref-item" id="metrics-FloatCounterVec-get_or_create" data-of="metrics.FloatCounterVec"><a class="ref-name" href="#metrics-FloatCounterVec-get_or_create">metrics.FloatCounterVec.get_or_create</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/vec.blood#L881" target="_blank" rel="noopener" title="metrics.FloatCounterVec.get_or_create on GitHub">pkg/metrics/vec.blood ↗</a></div>

```blood sig
pub fn metrics.FloatCounterVec.get_or_create(v: FloatCounterVec, label_values: [str]) -> FloatCounter fails { Error }
```

Returns a `FloatCounter` handle for `label_values`, creating the series if absent.

<div class="ref-item" id="metrics-FloatCounterVec-inc" data-of="metrics.FloatCounterVec"><a class="ref-name" href="#metrics-FloatCounterVec-inc">metrics.FloatCounterVec.inc</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/vec.blood#L894" target="_blank" rel="noopener" title="metrics.FloatCounterVec.inc on GitHub">pkg/metrics/vec.blood ↗</a></div>

```blood sig
pub fn metrics.FloatCounterVec.inc(v: FloatCounterVec, label_values: [str]) fails { Error }
```

Increments the float counter series for `label_values` by `1.0`.

<div class="ref-item" id="metrics-FloatCounterVec-label_names" data-of="metrics.FloatCounterVec"><a class="ref-name" href="#metrics-FloatCounterVec-label_names">metrics.FloatCounterVec.label_names</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/vec.blood#L871" target="_blank" rel="noopener" title="metrics.FloatCounterVec.label_names on GitHub">pkg/metrics/vec.blood ↗</a></div>

```blood sig
pub fn metrics.FloatCounterVec.label_names(v: FloatCounterVec) -> Vec<str>
```

Returns a copy of the declared label names.

<div class="ref-item" id="metrics-FloatCounterVec-len" data-of="metrics.FloatCounterVec"><a class="ref-name" href="#metrics-FloatCounterVec-len">metrics.FloatCounterVec.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/vec.blood#L876" target="_blank" rel="noopener" title="metrics.FloatCounterVec.len on GitHub">pkg/metrics/vec.blood ↗</a></div>

```blood sig
pub fn metrics.FloatCounterVec.len(v: FloatCounterVec) -> u64
```

Returns the number of active label series in `v`.

<div class="ref-item" id="metrics-FloatCounterVec-new" data-of="metrics.FloatCounterVec"><a class="ref-name" href="#metrics-FloatCounterVec-new">metrics.FloatCounterVec.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/vec.blood#L854" target="_blank" rel="noopener" title="metrics.FloatCounterVec.new on GitHub">pkg/metrics/vec.blood ↗</a></div>

```blood sig
pub fn metrics.FloatCounterVec.new(label_names: [str]) -> FloatCounterVec fails { Error }
```

Creates a new `FloatCounterVec` with the declared `label_names`.

<div class="ref-item" id="metrics-FloatCounterVec-remove" data-of="metrics.FloatCounterVec"><a class="ref-name" href="#metrics-FloatCounterVec-remove">metrics.FloatCounterVec.remove</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/vec.blood#L911" target="_blank" rel="noopener" title="metrics.FloatCounterVec.remove on GitHub">pkg/metrics/vec.blood ↗</a></div>

```blood sig
pub fn metrics.FloatCounterVec.remove(v: FloatCounterVec, label_values: [str]) -> bool fails { Error }
```

Removes the series for `label_values`, returning `true` if it existed.

<div class="ref-item" id="metrics-FloatCounterVec-share" data-of="metrics.FloatCounterVec"><a class="ref-name" href="#metrics-FloatCounterVec-share">metrics.FloatCounterVec.share</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/vec.blood#L860" target="_blank" rel="noopener" title="metrics.FloatCounterVec.share on GitHub">pkg/metrics/vec.blood ↗</a></div>

```blood sig
pub fn metrics.FloatCounterVec.share(v: FloatCounterVec) -> FloatCounterVec
```

Returns another handle sharing the same underlying `FloatCounterVec`.

</div>

<div class="ref-item" id="metrics-FloatGauge"><a class="ref-name" href="#metrics-FloatGauge">metrics.FloatGauge</a><a class="ref-of" href="#of-metrics-FloatGauge">9 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/gauge.blood#L102" target="_blank" rel="noopener" title="metrics.FloatGauge on GitHub">pkg/metrics/gauge.blood ↗</a></div>

```blood sig
pub struct metrics.FloatGauge
```

Thread-safe, lock-free `f64` gauge supporting `set`, `inc`, `dec`, `add`, `sub`, negative
values, `-0.0`, `±Inf`, and `NaN` (16-byte heap box).

<div class="ref-members" id="of-metrics-FloatGauge">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="metrics-FloatGauge-add" data-of="metrics.FloatGauge"><a class="ref-name" href="#metrics-FloatGauge-add">metrics.FloatGauge.add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/gauge.blood#L168" target="_blank" rel="noopener" title="metrics.FloatGauge.add on GitHub">pkg/metrics/gauge.blood ↗</a></div>

```blood sig
pub fn metrics.FloatGauge.add(g: FloatGauge, delta: f64)
```

Adds `delta` to the float gauge.

<div class="ref-item" id="metrics-FloatGauge-close" data-of="metrics.FloatGauge"><a class="ref-name" href="#metrics-FloatGauge-close">metrics.FloatGauge.close</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/gauge.blood#L143" target="_blank" rel="noopener" title="metrics.FloatGauge.close on GitHub">pkg/metrics/gauge.blood ↗</a></div>

```blood sig
pub fn metrics.FloatGauge.close(move g: FloatGauge)
```

Releases this handle to the float gauge.

<div class="ref-item" id="metrics-FloatGauge-dec" data-of="metrics.FloatGauge"><a class="ref-name" href="#metrics-FloatGauge-dec">metrics.FloatGauge.dec</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/gauge.blood#L162" target="_blank" rel="noopener" title="metrics.FloatGauge.dec on GitHub">pkg/metrics/gauge.blood ↗</a></div>

```blood sig
pub fn metrics.FloatGauge.dec(g: FloatGauge)
```

Decrements the float gauge by `1.0`.

<div class="ref-item" id="metrics-FloatGauge-get" data-of="metrics.FloatGauge"><a class="ref-name" href="#metrics-FloatGauge-get">metrics.FloatGauge.get</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/gauge.blood#L180" target="_blank" rel="noopener" title="metrics.FloatGauge.get on GitHub">pkg/metrics/gauge.blood ↗</a></div>

```blood sig
pub fn metrics.FloatGauge.get(g: FloatGauge) -> f64
```

Returns the current value of the float gauge.

<div class="ref-item" id="metrics-FloatGauge-inc" data-of="metrics.FloatGauge"><a class="ref-name" href="#metrics-FloatGauge-inc">metrics.FloatGauge.inc</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/gauge.blood#L156" target="_blank" rel="noopener" title="metrics.FloatGauge.inc on GitHub">pkg/metrics/gauge.blood ↗</a></div>

```blood sig
pub fn metrics.FloatGauge.inc(g: FloatGauge)
```

Increments the float gauge by `1.0`.

<div class="ref-item" id="metrics-FloatGauge-new" data-of="metrics.FloatGauge"><a class="ref-name" href="#metrics-FloatGauge-new">metrics.FloatGauge.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/gauge.blood#L131" target="_blank" rel="noopener" title="metrics.FloatGauge.new on GitHub">pkg/metrics/gauge.blood ↗</a></div>

```blood sig
pub fn metrics.FloatGauge.new() -> FloatGauge
```

Creates a new `FloatGauge` initialized to `0.0`.

<div class="ref-item" id="metrics-FloatGauge-set" data-of="metrics.FloatGauge"><a class="ref-name" href="#metrics-FloatGauge-set">metrics.FloatGauge.set</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/gauge.blood#L150" target="_blank" rel="noopener" title="metrics.FloatGauge.set on GitHub">pkg/metrics/gauge.blood ↗</a></div>

```blood sig
pub fn metrics.FloatGauge.set(g: FloatGauge, value: f64)
```

Sets the float gauge to `value`.

<div class="ref-item" id="metrics-FloatGauge-share" data-of="metrics.FloatGauge"><a class="ref-name" href="#metrics-FloatGauge-share">metrics.FloatGauge.share</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/gauge.blood#L137" target="_blank" rel="noopener" title="metrics.FloatGauge.share on GitHub">pkg/metrics/gauge.blood ↗</a></div>

```blood sig
pub fn metrics.FloatGauge.share(g: FloatGauge) -> FloatGauge
```

Returns another handle sharing the same underlying float gauge state.

<div class="ref-item" id="metrics-FloatGauge-sub" data-of="metrics.FloatGauge"><a class="ref-name" href="#metrics-FloatGauge-sub">metrics.FloatGauge.sub</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/gauge.blood#L174" target="_blank" rel="noopener" title="metrics.FloatGauge.sub on GitHub">pkg/metrics/gauge.blood ↗</a></div>

```blood sig
pub fn metrics.FloatGauge.sub(g: FloatGauge, delta: f64)
```

Subtracts `delta` from the float gauge.

</div>

<div class="ref-item" id="metrics-FloatGaugeVec"><a class="ref-name" href="#metrics-FloatGaugeVec">metrics.FloatGaugeVec</a><a class="ref-of" href="#of-metrics-FloatGaugeVec">14 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/vec.blood#L1013" target="_blank" rel="noopener" title="metrics.FloatGaugeVec on GitHub">pkg/metrics/vec.blood ↗</a></div>

```blood sig
pub struct metrics.FloatGaugeVec
```

Thread-safe labeled family of `f64` `FloatGauge` metrics.

<div class="ref-members" id="of-metrics-FloatGaugeVec">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="metrics-FloatGaugeVec-add" data-of="metrics.FloatGaugeVec"><a class="ref-name" href="#metrics-FloatGaugeVec-add">metrics.FloatGaugeVec.add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/vec.blood#L1072" target="_blank" rel="noopener" title="metrics.FloatGaugeVec.add on GitHub">pkg/metrics/vec.blood ↗</a></div>

```blood sig
pub fn metrics.FloatGaugeVec.add(v: FloatGaugeVec, label_values: [str], delta: f64) fails { Error }
```

Adds `delta` to the float gauge series for `label_values`.

<div class="ref-item" id="metrics-FloatGaugeVec-clear" data-of="metrics.FloatGaugeVec"><a class="ref-name" href="#metrics-FloatGaugeVec-clear">metrics.FloatGaugeVec.clear</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/vec.blood#L1092" target="_blank" rel="noopener" title="metrics.FloatGaugeVec.clear on GitHub">pkg/metrics/vec.blood ↗</a></div>

```blood sig
pub fn metrics.FloatGaugeVec.clear(v: FloatGaugeVec)
```

Removes all series from `v`.

<div class="ref-item" id="metrics-FloatGaugeVec-close" data-of="metrics.FloatGaugeVec"><a class="ref-name" href="#metrics-FloatGaugeVec-close">metrics.FloatGaugeVec.close</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/vec.blood#L1029" target="_blank" rel="noopener" title="metrics.FloatGaugeVec.close on GitHub">pkg/metrics/vec.blood ↗</a></div>

```blood sig
pub fn metrics.FloatGaugeVec.close(move v: FloatGaugeVec)
```

Releases this handle to the `FloatGaugeVec`.

<div class="ref-item" id="metrics-FloatGaugeVec-dec" data-of="metrics.FloatGaugeVec"><a class="ref-name" href="#metrics-FloatGaugeVec-dec">metrics.FloatGaugeVec.dec</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/vec.blood#L1067" target="_blank" rel="noopener" title="metrics.FloatGaugeVec.dec on GitHub">pkg/metrics/vec.blood ↗</a></div>

```blood sig
pub fn metrics.FloatGaugeVec.dec(v: FloatGaugeVec, label_values: [str]) fails { Error }
```

Decrements the float gauge series for `label_values` by `1.0`.

<div class="ref-item" id="metrics-FloatGaugeVec-get" data-of="metrics.FloatGaugeVec"><a class="ref-name" href="#metrics-FloatGaugeVec-get">metrics.FloatGaugeVec.get</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/vec.blood#L1082" target="_blank" rel="noopener" title="metrics.FloatGaugeVec.get on GitHub">pkg/metrics/vec.blood ↗</a></div>

```blood sig
pub fn metrics.FloatGaugeVec.get(v: FloatGaugeVec, label_values: [str]) -> Option<f64> fails { Error }
```

Returns the current value for `label_values`, or `.None` if absent.

<div class="ref-item" id="metrics-FloatGaugeVec-get_or_create" data-of="metrics.FloatGaugeVec"><a class="ref-name" href="#metrics-FloatGaugeVec-get_or_create">metrics.FloatGaugeVec.get_or_create</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/vec.blood#L1045" target="_blank" rel="noopener" title="metrics.FloatGaugeVec.get_or_create on GitHub">pkg/metrics/vec.blood ↗</a></div>

```blood sig
pub fn metrics.FloatGaugeVec.get_or_create(v: FloatGaugeVec, label_values: [str]) -> FloatGauge fails { Error }
```

Returns a `FloatGauge` handle for `label_values`, creating the series if absent.

<div class="ref-item" id="metrics-FloatGaugeVec-inc" data-of="metrics.FloatGaugeVec"><a class="ref-name" href="#metrics-FloatGaugeVec-inc">metrics.FloatGaugeVec.inc</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/vec.blood#L1062" target="_blank" rel="noopener" title="metrics.FloatGaugeVec.inc on GitHub">pkg/metrics/vec.blood ↗</a></div>

```blood sig
pub fn metrics.FloatGaugeVec.inc(v: FloatGaugeVec, label_values: [str]) fails { Error }
```

Increments the float gauge series for `label_values` by `1.0`.

<div class="ref-item" id="metrics-FloatGaugeVec-label_names" data-of="metrics.FloatGaugeVec"><a class="ref-name" href="#metrics-FloatGaugeVec-label_names">metrics.FloatGaugeVec.label_names</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/vec.blood#L1035" target="_blank" rel="noopener" title="metrics.FloatGaugeVec.label_names on GitHub">pkg/metrics/vec.blood ↗</a></div>

```blood sig
pub fn metrics.FloatGaugeVec.label_names(v: FloatGaugeVec) -> Vec<str>
```

Returns a copy of the declared label names.

<div class="ref-item" id="metrics-FloatGaugeVec-len" data-of="metrics.FloatGaugeVec"><a class="ref-name" href="#metrics-FloatGaugeVec-len">metrics.FloatGaugeVec.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/vec.blood#L1040" target="_blank" rel="noopener" title="metrics.FloatGaugeVec.len on GitHub">pkg/metrics/vec.blood ↗</a></div>

```blood sig
pub fn metrics.FloatGaugeVec.len(v: FloatGaugeVec) -> u64
```

Returns the number of active label series in `v`.

<div class="ref-item" id="metrics-FloatGaugeVec-new" data-of="metrics.FloatGaugeVec"><a class="ref-name" href="#metrics-FloatGaugeVec-new">metrics.FloatGaugeVec.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/vec.blood#L1018" target="_blank" rel="noopener" title="metrics.FloatGaugeVec.new on GitHub">pkg/metrics/vec.blood ↗</a></div>

```blood sig
pub fn metrics.FloatGaugeVec.new(label_names: [str]) -> FloatGaugeVec fails { Error }
```

Creates a new `FloatGaugeVec` with the declared `label_names`.

<div class="ref-item" id="metrics-FloatGaugeVec-remove" data-of="metrics.FloatGaugeVec"><a class="ref-name" href="#metrics-FloatGaugeVec-remove">metrics.FloatGaugeVec.remove</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/vec.blood#L1087" target="_blank" rel="noopener" title="metrics.FloatGaugeVec.remove on GitHub">pkg/metrics/vec.blood ↗</a></div>

```blood sig
pub fn metrics.FloatGaugeVec.remove(v: FloatGaugeVec, label_values: [str]) -> bool fails { Error }
```

Removes the series for `label_values`, returning `true` if it existed.

<div class="ref-item" id="metrics-FloatGaugeVec-set" data-of="metrics.FloatGaugeVec"><a class="ref-name" href="#metrics-FloatGaugeVec-set">metrics.FloatGaugeVec.set</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/vec.blood#L1057" target="_blank" rel="noopener" title="metrics.FloatGaugeVec.set on GitHub">pkg/metrics/vec.blood ↗</a></div>

```blood sig
pub fn metrics.FloatGaugeVec.set(v: FloatGaugeVec, label_values: [str], value: f64) fails { Error }
```

Sets the float gauge series for `label_values` to `value`.

<div class="ref-item" id="metrics-FloatGaugeVec-share" data-of="metrics.FloatGaugeVec"><a class="ref-name" href="#metrics-FloatGaugeVec-share">metrics.FloatGaugeVec.share</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/vec.blood#L1024" target="_blank" rel="noopener" title="metrics.FloatGaugeVec.share on GitHub">pkg/metrics/vec.blood ↗</a></div>

```blood sig
pub fn metrics.FloatGaugeVec.share(v: FloatGaugeVec) -> FloatGaugeVec
```

Returns another handle sharing the same underlying `FloatGaugeVec`.

<div class="ref-item" id="metrics-FloatGaugeVec-sub" data-of="metrics.FloatGaugeVec"><a class="ref-name" href="#metrics-FloatGaugeVec-sub">metrics.FloatGaugeVec.sub</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/vec.blood#L1077" target="_blank" rel="noopener" title="metrics.FloatGaugeVec.sub on GitHub">pkg/metrics/vec.blood ↗</a></div>

```blood sig
pub fn metrics.FloatGaugeVec.sub(v: FloatGaugeVec, label_values: [str], delta: f64) fails { Error }
```

Subtracts `delta` from the float gauge series for `label_values`.

</div>

<div class="ref-item" id="metrics-Gauge"><a class="ref-name" href="#metrics-Gauge">metrics.Gauge</a><a class="ref-of" href="#of-metrics-Gauge">9 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/gauge.blood#L10" target="_blank" rel="noopener" title="metrics.Gauge on GitHub">pkg/metrics/gauge.blood ↗</a></div>

```blood sig
pub struct metrics.Gauge
```

Thread-safe, lock-free signed `i64` gauge supporting arbitrary `set`, `inc`, `dec`, `add`,
and `sub` operations with linearizable visibility (16-byte heap box).

<div class="ref-members" id="of-metrics-Gauge">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="metrics-Gauge-add" data-of="metrics.Gauge"><a class="ref-name" href="#metrics-Gauge-add">metrics.Gauge.add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/gauge.blood#L76" target="_blank" rel="noopener" title="metrics.Gauge.add on GitHub">pkg/metrics/gauge.blood ↗</a></div>

```blood sig
pub fn metrics.Gauge.add(g: Gauge, delta: i64)
```

Adds `delta` (positive or negative) to the gauge.

<div class="ref-item" id="metrics-Gauge-close" data-of="metrics.Gauge"><a class="ref-name" href="#metrics-Gauge-close">metrics.Gauge.close</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/gauge.blood#L51" target="_blank" rel="noopener" title="metrics.Gauge.close on GitHub">pkg/metrics/gauge.blood ↗</a></div>

```blood sig
pub fn metrics.Gauge.close(move g: Gauge)
```

Releases this handle to the gauge.

<div class="ref-item" id="metrics-Gauge-dec" data-of="metrics.Gauge"><a class="ref-name" href="#metrics-Gauge-dec">metrics.Gauge.dec</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/gauge.blood#L70" target="_blank" rel="noopener" title="metrics.Gauge.dec on GitHub">pkg/metrics/gauge.blood ↗</a></div>

```blood sig
pub fn metrics.Gauge.dec(g: Gauge)
```

Decrements the gauge by `1`.

<div class="ref-item" id="metrics-Gauge-get" data-of="metrics.Gauge"><a class="ref-name" href="#metrics-Gauge-get">metrics.Gauge.get</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/gauge.blood#L88" target="_blank" rel="noopener" title="metrics.Gauge.get on GitHub">pkg/metrics/gauge.blood ↗</a></div>

```blood sig
pub fn metrics.Gauge.get(g: Gauge) -> i64
```

Returns the current value of the gauge.

<div class="ref-item" id="metrics-Gauge-inc" data-of="metrics.Gauge"><a class="ref-name" href="#metrics-Gauge-inc">metrics.Gauge.inc</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/gauge.blood#L64" target="_blank" rel="noopener" title="metrics.Gauge.inc on GitHub">pkg/metrics/gauge.blood ↗</a></div>

```blood sig
pub fn metrics.Gauge.inc(g: Gauge)
```

Increments the gauge by `1`.

<div class="ref-item" id="metrics-Gauge-new" data-of="metrics.Gauge"><a class="ref-name" href="#metrics-Gauge-new">metrics.Gauge.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/gauge.blood#L39" target="_blank" rel="noopener" title="metrics.Gauge.new on GitHub">pkg/metrics/gauge.blood ↗</a></div>

```blood sig
pub fn metrics.Gauge.new() -> Gauge
```

Creates a new `Gauge` initialized to `0`.

<div class="ref-item" id="metrics-Gauge-set" data-of="metrics.Gauge"><a class="ref-name" href="#metrics-Gauge-set">metrics.Gauge.set</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/gauge.blood#L58" target="_blank" rel="noopener" title="metrics.Gauge.set on GitHub">pkg/metrics/gauge.blood ↗</a></div>

```blood sig
pub fn metrics.Gauge.set(g: Gauge, value: i64)
```

Sets the gauge to `value`.

<div class="ref-item" id="metrics-Gauge-share" data-of="metrics.Gauge"><a class="ref-name" href="#metrics-Gauge-share">metrics.Gauge.share</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/gauge.blood#L45" target="_blank" rel="noopener" title="metrics.Gauge.share on GitHub">pkg/metrics/gauge.blood ↗</a></div>

```blood sig
pub fn metrics.Gauge.share(g: Gauge) -> Gauge
```

Returns another handle sharing the same underlying gauge state.

<div class="ref-item" id="metrics-Gauge-sub" data-of="metrics.Gauge"><a class="ref-name" href="#metrics-Gauge-sub">metrics.Gauge.sub</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/gauge.blood#L82" target="_blank" rel="noopener" title="metrics.Gauge.sub on GitHub">pkg/metrics/gauge.blood ↗</a></div>

```blood sig
pub fn metrics.Gauge.sub(g: Gauge, delta: i64)
```

Subtracts `delta` from the gauge.

</div>

<div class="ref-item" id="metrics-GaugeVec"><a class="ref-name" href="#metrics-GaugeVec">metrics.GaugeVec</a><a class="ref-of" href="#of-metrics-GaugeVec">14 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/vec.blood#L925" target="_blank" rel="noopener" title="metrics.GaugeVec on GitHub">pkg/metrics/vec.blood ↗</a></div>

```blood sig
pub struct metrics.GaugeVec
```

Thread-safe labeled family of `i64` `Gauge` metrics.

<div class="ref-members" id="of-metrics-GaugeVec">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="metrics-GaugeVec-add" data-of="metrics.GaugeVec"><a class="ref-name" href="#metrics-GaugeVec-add">metrics.GaugeVec.add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/vec.blood#L984" target="_blank" rel="noopener" title="metrics.GaugeVec.add on GitHub">pkg/metrics/vec.blood ↗</a></div>

```blood sig
pub fn metrics.GaugeVec.add(v: GaugeVec, label_values: [str], delta: i64) fails { Error }
```

Adds `delta` to the gauge series for `label_values`.

<div class="ref-item" id="metrics-GaugeVec-clear" data-of="metrics.GaugeVec"><a class="ref-name" href="#metrics-GaugeVec-clear">metrics.GaugeVec.clear</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/vec.blood#L1004" target="_blank" rel="noopener" title="metrics.GaugeVec.clear on GitHub">pkg/metrics/vec.blood ↗</a></div>

```blood sig
pub fn metrics.GaugeVec.clear(v: GaugeVec)
```

Removes all series from `v`.

<div class="ref-item" id="metrics-GaugeVec-close" data-of="metrics.GaugeVec"><a class="ref-name" href="#metrics-GaugeVec-close">metrics.GaugeVec.close</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/vec.blood#L941" target="_blank" rel="noopener" title="metrics.GaugeVec.close on GitHub">pkg/metrics/vec.blood ↗</a></div>

```blood sig
pub fn metrics.GaugeVec.close(move v: GaugeVec)
```

Releases this handle to the `GaugeVec`.

<div class="ref-item" id="metrics-GaugeVec-dec" data-of="metrics.GaugeVec"><a class="ref-name" href="#metrics-GaugeVec-dec">metrics.GaugeVec.dec</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/vec.blood#L979" target="_blank" rel="noopener" title="metrics.GaugeVec.dec on GitHub">pkg/metrics/vec.blood ↗</a></div>

```blood sig
pub fn metrics.GaugeVec.dec(v: GaugeVec, label_values: [str]) fails { Error }
```

Decrements the gauge series for `label_values` by `1`.

<div class="ref-item" id="metrics-GaugeVec-get" data-of="metrics.GaugeVec"><a class="ref-name" href="#metrics-GaugeVec-get">metrics.GaugeVec.get</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/vec.blood#L994" target="_blank" rel="noopener" title="metrics.GaugeVec.get on GitHub">pkg/metrics/vec.blood ↗</a></div>

```blood sig
pub fn metrics.GaugeVec.get(v: GaugeVec, label_values: [str]) -> Option<i64> fails { Error }
```

Returns the current value for `label_values`, or `.None` if absent.

<div class="ref-item" id="metrics-GaugeVec-get_or_create" data-of="metrics.GaugeVec"><a class="ref-name" href="#metrics-GaugeVec-get_or_create">metrics.GaugeVec.get_or_create</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/vec.blood#L957" target="_blank" rel="noopener" title="metrics.GaugeVec.get_or_create on GitHub">pkg/metrics/vec.blood ↗</a></div>

```blood sig
pub fn metrics.GaugeVec.get_or_create(v: GaugeVec, label_values: [str]) -> Gauge fails { Error }
```

Returns a `Gauge` handle for `label_values`, creating the series if absent.

<div class="ref-item" id="metrics-GaugeVec-inc" data-of="metrics.GaugeVec"><a class="ref-name" href="#metrics-GaugeVec-inc">metrics.GaugeVec.inc</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/vec.blood#L974" target="_blank" rel="noopener" title="metrics.GaugeVec.inc on GitHub">pkg/metrics/vec.blood ↗</a></div>

```blood sig
pub fn metrics.GaugeVec.inc(v: GaugeVec, label_values: [str]) fails { Error }
```

Increments the gauge series for `label_values` by `1`.

<div class="ref-item" id="metrics-GaugeVec-label_names" data-of="metrics.GaugeVec"><a class="ref-name" href="#metrics-GaugeVec-label_names">metrics.GaugeVec.label_names</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/vec.blood#L947" target="_blank" rel="noopener" title="metrics.GaugeVec.label_names on GitHub">pkg/metrics/vec.blood ↗</a></div>

```blood sig
pub fn metrics.GaugeVec.label_names(v: GaugeVec) -> Vec<str>
```

Returns a copy of the declared label names.

<div class="ref-item" id="metrics-GaugeVec-len" data-of="metrics.GaugeVec"><a class="ref-name" href="#metrics-GaugeVec-len">metrics.GaugeVec.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/vec.blood#L952" target="_blank" rel="noopener" title="metrics.GaugeVec.len on GitHub">pkg/metrics/vec.blood ↗</a></div>

```blood sig
pub fn metrics.GaugeVec.len(v: GaugeVec) -> u64
```

Returns the number of active label series in `v`.

<div class="ref-item" id="metrics-GaugeVec-new" data-of="metrics.GaugeVec"><a class="ref-name" href="#metrics-GaugeVec-new">metrics.GaugeVec.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/vec.blood#L930" target="_blank" rel="noopener" title="metrics.GaugeVec.new on GitHub">pkg/metrics/vec.blood ↗</a></div>

```blood sig
pub fn metrics.GaugeVec.new(label_names: [str]) -> GaugeVec fails { Error }
```

Creates a new `GaugeVec` with the declared `label_names`.

<div class="ref-item" id="metrics-GaugeVec-remove" data-of="metrics.GaugeVec"><a class="ref-name" href="#metrics-GaugeVec-remove">metrics.GaugeVec.remove</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/vec.blood#L999" target="_blank" rel="noopener" title="metrics.GaugeVec.remove on GitHub">pkg/metrics/vec.blood ↗</a></div>

```blood sig
pub fn metrics.GaugeVec.remove(v: GaugeVec, label_values: [str]) -> bool fails { Error }
```

Removes the series for `label_values`, returning `true` if it existed.

<div class="ref-item" id="metrics-GaugeVec-set" data-of="metrics.GaugeVec"><a class="ref-name" href="#metrics-GaugeVec-set">metrics.GaugeVec.set</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/vec.blood#L969" target="_blank" rel="noopener" title="metrics.GaugeVec.set on GitHub">pkg/metrics/vec.blood ↗</a></div>

```blood sig
pub fn metrics.GaugeVec.set(v: GaugeVec, label_values: [str], value: i64) fails { Error }
```

Sets the gauge series for `label_values` to `value`.

<div class="ref-item" id="metrics-GaugeVec-share" data-of="metrics.GaugeVec"><a class="ref-name" href="#metrics-GaugeVec-share">metrics.GaugeVec.share</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/vec.blood#L936" target="_blank" rel="noopener" title="metrics.GaugeVec.share on GitHub">pkg/metrics/vec.blood ↗</a></div>

```blood sig
pub fn metrics.GaugeVec.share(v: GaugeVec) -> GaugeVec
```

Returns another handle sharing the same underlying `GaugeVec`.

<div class="ref-item" id="metrics-GaugeVec-sub" data-of="metrics.GaugeVec"><a class="ref-name" href="#metrics-GaugeVec-sub">metrics.GaugeVec.sub</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/vec.blood#L989" target="_blank" rel="noopener" title="metrics.GaugeVec.sub on GitHub">pkg/metrics/vec.blood ↗</a></div>

```blood sig
pub fn metrics.GaugeVec.sub(v: GaugeVec, label_values: [str], delta: i64) fails { Error }
```

Subtracts `delta` from the gauge series for `label_values`.

</div>

<div class="ref-item" id="metrics-Histogram"><a class="ref-name" href="#metrics-Histogram">metrics.Histogram</a><a class="ref-of" href="#of-metrics-Histogram">9 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/histogram.blood#L55" target="_blank" rel="noopener" title="metrics.Histogram on GitHub">pkg/metrics/histogram.blood ↗</a></div>

```blood sig
pub struct metrics.Histogram
```

Thread-safe, lock-free Prometheus histogram.

Each `Histogram.observe` updates only one bucket cell and the shard's `sum` without taking
any lock. Scraping computes prefix sums over non-cumulative bucket counts, guaranteeing that
exported cumulative buckets are always monotonically non-decreasing and `le="+Inf"` always
equals `_count` when `_count` is emitted, even under concurrent observations.

<div class="ref-members" id="of-metrics-Histogram">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="metrics-Histogram-bounds" data-of="metrics.Histogram"><a class="ref-name" href="#metrics-Histogram-bounds">metrics.Histogram.bounds</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/histogram.blood#L227" target="_blank" rel="noopener" title="metrics.Histogram.bounds on GitHub">pkg/metrics/histogram.blood ↗</a></div>

```blood sig
pub fn metrics.Histogram.bounds(h: Histogram) -> Vec<f64>
```

Returns a copy of the histogram's finite upper bounds.

<div class="ref-item" id="metrics-Histogram-close" data-of="metrics.Histogram"><a class="ref-name" href="#metrics-Histogram-close">metrics.Histogram.close</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/histogram.blood#L105" target="_blank" rel="noopener" title="metrics.Histogram.close on GitHub">pkg/metrics/histogram.blood ↗</a></div>

```blood sig
pub fn metrics.Histogram.close(move h: Histogram)
```

Releases this handle to the histogram.

<div class="ref-item" id="metrics-Histogram-count" data-of="metrics.Histogram"><a class="ref-name" href="#metrics-Histogram-count">metrics.Histogram.count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/histogram.blood#L185" target="_blank" rel="noopener" title="metrics.Histogram.count on GitHub">pkg/metrics/histogram.blood ↗</a></div>

```blood sig
pub fn metrics.Histogram.count(h: Histogram) -> u64
```

Returns the total observation count across all buckets.

<div class="ref-item" id="metrics-Histogram-new" data-of="metrics.Histogram"><a class="ref-name" href="#metrics-Histogram-new">metrics.Histogram.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/histogram.blood#L88" target="_blank" rel="noopener" title="metrics.Histogram.new on GitHub">pkg/metrics/histogram.blood ↗</a></div>

```blood sig
pub fn metrics.Histogram.new(buckets: [f64]) -> Histogram fails { Error }
```

Creates a new `Histogram` with the given finite, strictly increasing upper bounds.
An implicit `+Inf` bucket is always included. An empty slice is valid (only `+Inf`).

<div class="ref-item" id="metrics-Histogram-observe" data-of="metrics.Histogram"><a class="ref-name" href="#metrics-Histogram-observe">metrics.Histogram.observe</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/histogram.blood#L180" target="_blank" rel="noopener" title="metrics.Histogram.observe on GitHub">pkg/metrics/histogram.blood ↗</a></div>

```blood sig
pub fn metrics.Histogram.observe(h: Histogram, value: f64)
```

Records one observation `value` in the histogram.

<div class="ref-item" id="metrics-Histogram-share" data-of="metrics.Histogram"><a class="ref-name" href="#metrics-Histogram-share">metrics.Histogram.share</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/histogram.blood#L99" target="_blank" rel="noopener" title="metrics.Histogram.share on GitHub">pkg/metrics/histogram.blood ↗</a></div>

```blood sig
pub fn metrics.Histogram.share(h: Histogram) -> Histogram
```

Returns another handle sharing the same underlying histogram state.

<div class="ref-item" id="metrics-Histogram-snapshot" data-of="metrics.Histogram"><a class="ref-name" href="#metrics-Histogram-snapshot">metrics.Histogram.snapshot</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/histogram.blood#L279" target="_blank" rel="noopener" title="metrics.Histogram.snapshot on GitHub">pkg/metrics/histogram.blood ↗</a></div>

```blood sig
pub fn metrics.Histogram.snapshot(h: Histogram) -> HistogramSnapshot
```

Captures a consistent cumulative snapshot of `h`.

<div class="ref-item" id="metrics-Histogram-sum" data-of="metrics.Histogram"><a class="ref-name" href="#metrics-Histogram-sum">metrics.Histogram.sum</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/histogram.blood#L203" target="_blank" rel="noopener" title="metrics.Histogram.sum on GitHub">pkg/metrics/histogram.blood ↗</a></div>

```blood sig
pub fn metrics.Histogram.sum(h: Histogram) -> f64
```

Returns the sum of all observed values.

<div class="ref-item" id="metrics-Histogram-with_default_buckets" data-of="metrics.Histogram"><a class="ref-name" href="#metrics-Histogram-with_default_buckets">metrics.Histogram.with_default_buckets</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/histogram.blood#L93" target="_blank" rel="noopener" title="metrics.Histogram.with_default_buckets on GitHub">pkg/metrics/histogram.blood ↗</a></div>

```blood sig
pub fn metrics.Histogram.with_default_buckets() -> Histogram
```

Creates a new `Histogram` with Prometheus's default latency buckets (seconds).

</div>

<div class="ref-item" id="metrics-HistogramSample"><a class="ref-name" href="#metrics-HistogramSample">metrics.HistogramSample</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/types.blood#L119" target="_blank" rel="noopener" title="metrics.HistogramSample on GitHub">pkg/metrics/types.blood ↗</a></div>

```blood sig
pub struct metrics.HistogramSample { labels: std.Vec<Label>, snapshot: HistogramSnapshot }
```

A single histogram series sample produced by `Registry.gather`.

<div class="ref-item" id="metrics-HistogramSnapshot"><a class="ref-name" href="#metrics-HistogramSnapshot">metrics.HistogramSnapshot</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/types.blood#L103" target="_blank" rel="noopener" title="metrics.HistogramSnapshot on GitHub">pkg/metrics/types.blood ↗</a></div>

```blood sig
pub struct metrics.HistogramSnapshot { bounds: std.Vec<f64>, cumulative_counts: std.Vec<u64>, count: u64, sum: f64 }
```

Point-in-time snapshot of a `Histogram`'s cumulative buckets, observation count, and sum.

Invariant: `cumulative_counts.len() == bounds.len()`, `cumulative_counts` is monotonically
non-decreasing, and `cumulative_counts[last] <= count` (with `le="+Inf"` equal to `count`).

<div class="ref-item" id="metrics-HistogramVec"><a class="ref-name" href="#metrics-HistogramVec">metrics.HistogramVec</a><a class="ref-of" href="#of-metrics-HistogramVec">12 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/vec.blood#L1101" target="_blank" rel="noopener" title="metrics.HistogramVec on GitHub">pkg/metrics/vec.blood ↗</a></div>

```blood sig
pub struct metrics.HistogramVec
```

Thread-safe labeled family of `Histogram` metrics sharing validated upper bounds.

<div class="ref-members" id="of-metrics-HistogramVec">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="metrics-HistogramVec-bounds" data-of="metrics.HistogramVec"><a class="ref-name" href="#metrics-HistogramVec-bounds">metrics.HistogramVec.bounds</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/vec.blood#L1146" target="_blank" rel="noopener" title="metrics.HistogramVec.bounds on GitHub">pkg/metrics/vec.blood ↗</a></div>

```blood sig
pub fn metrics.HistogramVec.bounds(v: HistogramVec) -> Vec<f64>
```

Returns a copy of the configured finite upper bounds.

<div class="ref-item" id="metrics-HistogramVec-clear" data-of="metrics.HistogramVec"><a class="ref-name" href="#metrics-HistogramVec-clear">metrics.HistogramVec.clear</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/vec.blood#L1190" target="_blank" rel="noopener" title="metrics.HistogramVec.clear on GitHub">pkg/metrics/vec.blood ↗</a></div>

```blood sig
pub fn metrics.HistogramVec.clear(v: HistogramVec)
```

Removes all series from `v`.

<div class="ref-item" id="metrics-HistogramVec-close" data-of="metrics.HistogramVec"><a class="ref-name" href="#metrics-HistogramVec-close">metrics.HistogramVec.close</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/vec.blood#L1134" target="_blank" rel="noopener" title="metrics.HistogramVec.close on GitHub">pkg/metrics/vec.blood ↗</a></div>

```blood sig
pub fn metrics.HistogramVec.close(move v: HistogramVec)
```

Releases this handle to the `HistogramVec`.

<div class="ref-item" id="metrics-HistogramVec-get_or_create" data-of="metrics.HistogramVec"><a class="ref-name" href="#metrics-HistogramVec-get_or_create">metrics.HistogramVec.get_or_create</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/vec.blood#L1156" target="_blank" rel="noopener" title="metrics.HistogramVec.get_or_create on GitHub">pkg/metrics/vec.blood ↗</a></div>

```blood sig
pub fn metrics.HistogramVec.get_or_create(v: HistogramVec, label_values: [str]) -> Histogram fails { Error }
```

Returns a `Histogram` handle for `label_values`, creating the series if absent.

<div class="ref-item" id="metrics-HistogramVec-label_names" data-of="metrics.HistogramVec"><a class="ref-name" href="#metrics-HistogramVec-label_names">metrics.HistogramVec.label_names</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/vec.blood#L1141" target="_blank" rel="noopener" title="metrics.HistogramVec.label_names on GitHub">pkg/metrics/vec.blood ↗</a></div>

```blood sig
pub fn metrics.HistogramVec.label_names(v: HistogramVec) -> Vec<str>
```

Returns a copy of the declared label names.

<div class="ref-item" id="metrics-HistogramVec-len" data-of="metrics.HistogramVec"><a class="ref-name" href="#metrics-HistogramVec-len">metrics.HistogramVec.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/vec.blood#L1151" target="_blank" rel="noopener" title="metrics.HistogramVec.len on GitHub">pkg/metrics/vec.blood ↗</a></div>

```blood sig
pub fn metrics.HistogramVec.len(v: HistogramVec) -> u64
```

Returns the number of active label series in `v`.

<div class="ref-item" id="metrics-HistogramVec-new" data-of="metrics.HistogramVec"><a class="ref-name" href="#metrics-HistogramVec-new">metrics.HistogramVec.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/vec.blood#L1108" target="_blank" rel="noopener" title="metrics.HistogramVec.new on GitHub">pkg/metrics/vec.blood ↗</a></div>

```blood sig
pub fn metrics.HistogramVec.new(label_names: [str], buckets: [f64]) -> HistogramVec fails { Error }
```

Creates a new `HistogramVec` with `label_names` (rejecting `"le"`) and finite strictly
increasing `buckets`.

<div class="ref-item" id="metrics-HistogramVec-observe" data-of="metrics.HistogramVec"><a class="ref-name" href="#metrics-HistogramVec-observe">metrics.HistogramVec.observe</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/vec.blood#L1168" target="_blank" rel="noopener" title="metrics.HistogramVec.observe on GitHub">pkg/metrics/vec.blood ↗</a></div>

```blood sig
pub fn metrics.HistogramVec.observe(v: HistogramVec, label_values: [str], value: f64) fails { Error }
```

Records one observation `value` in the histogram series for `label_values`.

<div class="ref-item" id="metrics-HistogramVec-remove" data-of="metrics.HistogramVec"><a class="ref-name" href="#metrics-HistogramVec-remove">metrics.HistogramVec.remove</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/vec.blood#L1185" target="_blank" rel="noopener" title="metrics.HistogramVec.remove on GitHub">pkg/metrics/vec.blood ↗</a></div>

```blood sig
pub fn metrics.HistogramVec.remove(v: HistogramVec, label_values: [str]) -> bool fails { Error }
```

Removes the series for `label_values`, returning `true` if it existed.

<div class="ref-item" id="metrics-HistogramVec-share" data-of="metrics.HistogramVec"><a class="ref-name" href="#metrics-HistogramVec-share">metrics.HistogramVec.share</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/vec.blood#L1126" target="_blank" rel="noopener" title="metrics.HistogramVec.share on GitHub">pkg/metrics/vec.blood ↗</a></div>

```blood sig
pub fn metrics.HistogramVec.share(v: HistogramVec) -> HistogramVec
```

Returns another handle sharing the same underlying `HistogramVec`.

<div class="ref-item" id="metrics-HistogramVec-snapshot" data-of="metrics.HistogramVec"><a class="ref-name" href="#metrics-HistogramVec-snapshot">metrics.HistogramVec.snapshot</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/vec.blood#L1173" target="_blank" rel="noopener" title="metrics.HistogramVec.snapshot on GitHub">pkg/metrics/vec.blood ↗</a></div>

```blood sig
pub fn metrics.HistogramVec.snapshot(v: HistogramVec, label_values: [str]) -> Option<HistogramSnapshot> fails { Error }
```

Returns a cumulative snapshot for `label_values`, or `.None` if absent.

<div class="ref-item" id="metrics-HistogramVec-with_default_buckets" data-of="metrics.HistogramVec"><a class="ref-name" href="#metrics-HistogramVec-with_default_buckets">metrics.HistogramVec.with_default_buckets</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/vec.blood#L1120" target="_blank" rel="noopener" title="metrics.HistogramVec.with_default_buckets on GitHub">pkg/metrics/vec.blood ↗</a></div>

```blood sig
pub fn metrics.HistogramVec.with_default_buckets(label_names: [str]) -> HistogramVec fails { Error }
```

Creates a new `HistogramVec` with Prometheus's default latency buckets.

</div>

<div class="ref-item" id="metrics-Label"><a class="ref-name" href="#metrics-Label">metrics.Label</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/types.blood#L93" target="_blank" rel="noopener" title="metrics.Label on GitHub">pkg/metrics/types.blood ↗</a></div>

```blood sig
pub struct metrics.Label { name: str, value: str }
```

A name/value label pair attached to a metric series or registry.

<div class="ref-item" id="metrics-MetricFamily"><a class="ref-name" href="#metrics-MetricFamily">metrics.MetricFamily</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/types.blood#L126" target="_blank" rel="noopener" title="metrics.MetricFamily on GitHub">pkg/metrics/types.blood ↗</a></div>

```blood sig
pub struct metrics.MetricFamily { name: str, help: str, kind: MetricKind, samples: std.Vec<Sample>, histograms: std.Vec<HistogramSample> }
```

Structured snapshot of a metric family produced by `Registry.gather`.

<div class="ref-item" id="metrics-Registry"><a class="ref-name" href="#metrics-Registry">metrics.Registry</a><a class="ref-of" href="#of-metrics-Registry">44 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/registry.blood#L95" target="_blank" rel="noopener" title="metrics.Registry on GitHub">pkg/metrics/registry.blood ↗</a></div>

```blood sig
pub struct metrics.Registry
```

Thread-safe metric registry supporting optional metric-name prefix, constant labels, strict
Prometheus name/suffix collision checks, structured `Registry.gather`, and fast direct
Prometheus text exposition (`0.0.4`). Counters reserve their registered name, their OpenMetrics
`_total` counterpart, and `<base>_created`, and histograms also reserve `_created`, so
Prometheus and OpenMetrics families and samples never collide.

<div class="ref-members" id="of-metrics-Registry">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="metrics-Registry-close" data-of="metrics.Registry"><a class="ref-name" href="#metrics-Registry-close">metrics.Registry.close</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/registry.blood#L144" target="_blank" rel="noopener" title="metrics.Registry.close on GitHub">pkg/metrics/registry.blood ↗</a></div>

```blood sig
pub fn metrics.Registry.close(move r: Registry)
```

Releases this handle to the registry, closing all registered metric handles on the last
reference.

<div class="ref-item" id="metrics-Registry-contains" data-of="metrics.Registry"><a class="ref-name" href="#metrics-Registry-contains">metrics.Registry.contains</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/registry.blood#L163" target="_blank" rel="noopener" title="metrics.Registry.contains on GitHub">pkg/metrics/registry.blood ↗</a></div>

```blood sig
pub fn metrics.Registry.contains(r: Registry, name: str) -> bool
```

Returns `true` iff a metric family with full name `name` (after applying registry prefix) is
registered.

<div class="ref-item" id="metrics-Registry-counter" data-of="metrics.Registry"><a class="ref-name" href="#metrics-Registry-counter">metrics.Registry.counter</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/registry.blood#L532" target="_blank" rel="noopener" title="metrics.Registry.counter on GitHub">pkg/metrics/registry.blood ↗</a></div>

```blood sig
pub fn metrics.Registry.counter(r: Registry, name: str, help: str) -> Counter fails { Error }
```

Creates, registers, and returns a new `Counter`.

<div class="ref-item" id="metrics-Registry-counter_vec" data-of="metrics.Registry"><a class="ref-name" href="#metrics-Registry-counter_vec">metrics.Registry.counter_vec</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/registry.blood#L572" target="_blank" rel="noopener" title="metrics.Registry.counter_vec on GitHub">pkg/metrics/registry.blood ↗</a></div>

```blood sig
pub fn metrics.Registry.counter_vec(r: Registry, name: str, help: str, label_names: [str]) -> CounterVec fails { Error }
```

Creates, registers, and returns a new `CounterVec`.

<div class="ref-item" id="metrics-Registry-export_openmetrics" data-of="metrics.Registry"><a class="ref-name" href="#metrics-Registry-export_openmetrics">metrics.Registry.export_openmetrics</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/registry.blood#L846" target="_blank" rel="noopener" title="metrics.Registry.export_openmetrics on GitHub">pkg/metrics/registry.blood ↗</a></div>

```blood sig
pub fn metrics.Registry.export_openmetrics(r: Registry) -> str
```

Renders all registered metrics in OpenMetrics `1.0.0` text exposition format. Counters
reserve their base name, its `_total` counterpart, and `<base>_created` at registration
(`hits` and `hits_total` reserve each other and `hits_created`; a trailing `_total` is
stripped only when a non-empty base remains (`len > 6`), so literal `_total` reserves
`_total_total` and `_total_created`), and histograms reserve `_created` alongside
`_bucket`/`_sum`/`_count`, so Prometheus and OpenMetrics family and sample names never
collide.

<div class="ref-item" id="metrics-Registry-export_openmetrics_into" data-of="metrics.Registry"><a class="ref-name" href="#metrics-Registry-export_openmetrics_into">metrics.Registry.export_openmetrics_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/registry.blood#L835" target="_blank" rel="noopener" title="metrics.Registry.export_openmetrics_into on GitHub">pkg/metrics/registry.blood ↗</a></div>

```blood sig
pub fn metrics.Registry.export_openmetrics_into(r: Registry, mut out: std.text.Builder)
```

Appends OpenMetrics `1.0.0` text exposition for all registered metrics directly into `out`,
normalizing counter family/sample `_total` suffixes, escaping `"` in `# HELP`, and emitting
the required `# EOF\n` terminator.

<div class="ref-item" id="metrics-Registry-export_prometheus" data-of="metrics.Registry"><a class="ref-name" href="#metrics-Registry-export_prometheus">metrics.Registry.export_prometheus</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/registry.blood#L822" target="_blank" rel="noopener" title="metrics.Registry.export_prometheus on GitHub">pkg/metrics/registry.blood ↗</a></div>

```blood sig
pub fn metrics.Registry.export_prometheus(r: Registry) -> str
```

Renders all registered metrics in Prometheus text exposition format `0.0.4`.

<div class="ref-item" id="metrics-Registry-export_prometheus_into" data-of="metrics.Registry"><a class="ref-name" href="#metrics-Registry-export_prometheus_into">metrics.Registry.export_prometheus_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/registry.blood#L817" target="_blank" rel="noopener" title="metrics.Registry.export_prometheus_into on GitHub">pkg/metrics/registry.blood ↗</a></div>

```blood sig
pub fn metrics.Registry.export_prometheus_into(r: Registry, mut out: std.text.Builder)
```

Appends Prometheus text exposition format `0.0.4` for all registered metrics directly into
`out` without allocating an intermediate `MetricFamily` tree.

<div class="ref-item" id="metrics-Registry-float_counter" data-of="metrics.Registry"><a class="ref-name" href="#metrics-Registry-float_counter">metrics.Registry.float_counter</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/registry.blood#L540" target="_blank" rel="noopener" title="metrics.Registry.float_counter on GitHub">pkg/metrics/registry.blood ↗</a></div>

```blood sig
pub fn metrics.Registry.float_counter(r: Registry, name: str, help: str) -> FloatCounter fails { Error }
```

Creates, registers, and returns a new `FloatCounter`.

<div class="ref-item" id="metrics-Registry-float_counter_vec" data-of="metrics.Registry"><a class="ref-name" href="#metrics-Registry-float_counter_vec">metrics.Registry.float_counter_vec</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/registry.blood#L580" target="_blank" rel="noopener" title="metrics.Registry.float_counter_vec on GitHub">pkg/metrics/registry.blood ↗</a></div>

```blood sig
pub fn metrics.Registry.float_counter_vec(r: Registry, name: str, help: str, label_names: [str]) -> FloatCounterVec fails { Error }
```

Creates, registers, and returns a new `FloatCounterVec`.

<div class="ref-item" id="metrics-Registry-float_gauge" data-of="metrics.Registry"><a class="ref-name" href="#metrics-Registry-float_gauge">metrics.Registry.float_gauge</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/registry.blood#L556" target="_blank" rel="noopener" title="metrics.Registry.float_gauge on GitHub">pkg/metrics/registry.blood ↗</a></div>

```blood sig
pub fn metrics.Registry.float_gauge(r: Registry, name: str, help: str) -> FloatGauge fails { Error }
```

Creates, registers, and returns a new `FloatGauge`.

<div class="ref-item" id="metrics-Registry-float_gauge_vec" data-of="metrics.Registry"><a class="ref-name" href="#metrics-Registry-float_gauge_vec">metrics.Registry.float_gauge_vec</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/registry.blood#L596" target="_blank" rel="noopener" title="metrics.Registry.float_gauge_vec on GitHub">pkg/metrics/registry.blood ↗</a></div>

```blood sig
pub fn metrics.Registry.float_gauge_vec(r: Registry, name: str, help: str, label_names: [str]) -> FloatGaugeVec fails { Error }
```

Creates, registers, and returns a new `FloatGaugeVec`.

<div class="ref-item" id="metrics-Registry-gather" data-of="metrics.Registry"><a class="ref-name" href="#metrics-Registry-gather">metrics.Registry.gather</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/registry.blood#L940" target="_blank" rel="noopener" title="metrics.Registry.gather on GitHub">pkg/metrics/registry.blood ↗</a></div>

```blood sig
pub fn metrics.Registry.gather(r: Registry) -> Vec<MetricFamily>
```

Captures a deterministic, sorted snapshot of all non-empty registered metric families.

<div class="ref-item" id="metrics-Registry-gauge" data-of="metrics.Registry"><a class="ref-name" href="#metrics-Registry-gauge">metrics.Registry.gauge</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/registry.blood#L548" target="_blank" rel="noopener" title="metrics.Registry.gauge on GitHub">pkg/metrics/registry.blood ↗</a></div>

```blood sig
pub fn metrics.Registry.gauge(r: Registry, name: str, help: str) -> Gauge fails { Error }
```

Creates, registers, and returns a new `Gauge`.

<div class="ref-item" id="metrics-Registry-gauge_vec" data-of="metrics.Registry"><a class="ref-name" href="#metrics-Registry-gauge_vec">metrics.Registry.gauge_vec</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/registry.blood#L588" target="_blank" rel="noopener" title="metrics.Registry.gauge_vec on GitHub">pkg/metrics/registry.blood ↗</a></div>

```blood sig
pub fn metrics.Registry.gauge_vec(r: Registry, name: str, help: str, label_names: [str]) -> GaugeVec fails { Error }
```

Creates, registers, and returns a new `GaugeVec`.

<div class="ref-item" id="metrics-Registry-histogram" data-of="metrics.Registry"><a class="ref-name" href="#metrics-Registry-histogram">metrics.Registry.histogram</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/registry.blood#L564" target="_blank" rel="noopener" title="metrics.Registry.histogram on GitHub">pkg/metrics/registry.blood ↗</a></div>

```blood sig
pub fn metrics.Registry.histogram(r: Registry, name: str, help: str, buckets: [f64]) -> Histogram fails { Error }
```

Creates, registers, and returns a new `Histogram`.

<div class="ref-item" id="metrics-Registry-histogram_vec" data-of="metrics.Registry"><a class="ref-name" href="#metrics-Registry-histogram_vec">metrics.Registry.histogram_vec</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/registry.blood#L604" target="_blank" rel="noopener" title="metrics.Registry.histogram_vec on GitHub">pkg/metrics/registry.blood ↗</a></div>

```blood sig
pub fn metrics.Registry.histogram_vec(r: Registry, name: str, help: str, label_names: [str], buckets: [f64]) -> HistogramVec fails { Error }
```

Creates, registers, and returns a new `HistogramVec`.

<div class="ref-item" id="metrics-Registry-len" data-of="metrics.Registry"><a class="ref-name" href="#metrics-Registry-len">metrics.Registry.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/registry.blood#L155" target="_blank" rel="noopener" title="metrics.Registry.len on GitHub">pkg/metrics/registry.blood ↗</a></div>

```blood sig
pub fn metrics.Registry.len(r: Registry) -> u64
```

Returns the number of registered metric families.

<div class="ref-item" id="metrics-Registry-new" data-of="metrics.Registry"><a class="ref-name" href="#metrics-Registry-new">metrics.Registry.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/registry.blood#L111" target="_blank" rel="noopener" title="metrics.Registry.new on GitHub">pkg/metrics/registry.blood ↗</a></div>

```blood sig
pub fn metrics.Registry.new() -> Registry
```

Creates a new empty `Registry`.

<div class="ref-item" id="metrics-Registry-register_counter" data-of="metrics.Registry"><a class="ref-name" href="#metrics-Registry-register_counter">metrics.Registry.register_counter</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/registry.blood#L363" target="_blank" rel="noopener" title="metrics.Registry.register_counter on GitHub">pkg/metrics/registry.blood ↗</a></div>

```blood sig
pub fn metrics.Registry.register_counter(r: Registry, name: str, help: str, c: Counter) fails { Error }
```

Registers an existing `Counter` handle under `name` and `help`.

<div class="ref-item" id="metrics-Registry-register_counter_vec" data-of="metrics.Registry"><a class="ref-name" href="#metrics-Registry-register_counter_vec">metrics.Registry.register_counter_vec</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/registry.blood#L443" target="_blank" rel="noopener" title="metrics.Registry.register_counter_vec on GitHub">pkg/metrics/registry.blood ↗</a></div>

```blood sig
pub fn metrics.Registry.register_counter_vec(r: Registry, name: str, help: str, v: CounterVec) fails { Error }
```

Registers an existing `CounterVec` handle under `name` and `help`.

<div class="ref-item" id="metrics-Registry-register_counter_vec_with_labels" data-of="metrics.Registry"><a class="ref-name" href="#metrics-Registry-register_counter_vec_with_labels">metrics.Registry.register_counter_vec_with_labels</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/registry.blood#L448" target="_blank" rel="noopener" title="metrics.Registry.register_counter_vec_with_labels on GitHub">pkg/metrics/registry.blood ↗</a></div>

```blood sig
pub fn metrics.Registry.register_counter_vec_with_labels(r: Registry, name: str, help: str, const_labels: [Label], v: CounterVec) fails { Error }
```

Registers an existing `CounterVec` handle with per-metric constant labels.

<div class="ref-item" id="metrics-Registry-register_counter_with_labels" data-of="metrics.Registry"><a class="ref-name" href="#metrics-Registry-register_counter_with_labels">metrics.Registry.register_counter_with_labels</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/registry.blood#L368" target="_blank" rel="noopener" title="metrics.Registry.register_counter_with_labels on GitHub">pkg/metrics/registry.blood ↗</a></div>

```blood sig
pub fn metrics.Registry.register_counter_with_labels(r: Registry, name: str, help: str, const_labels: [Label], c: Counter) fails { Error }
```

Registers an existing `Counter` handle with per-metric constant labels.

<div class="ref-item" id="metrics-Registry-register_float_counter" data-of="metrics.Registry"><a class="ref-name" href="#metrics-Registry-register_float_counter">metrics.Registry.register_float_counter</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/registry.blood#L379" target="_blank" rel="noopener" title="metrics.Registry.register_float_counter on GitHub">pkg/metrics/registry.blood ↗</a></div>

```blood sig
pub fn metrics.Registry.register_float_counter(r: Registry, name: str, help: str, c: FloatCounter) fails { Error }
```

Registers an existing `FloatCounter` handle under `name` and `help`.

<div class="ref-item" id="metrics-Registry-register_float_counter_vec" data-of="metrics.Registry"><a class="ref-name" href="#metrics-Registry-register_float_counter_vec">metrics.Registry.register_float_counter_vec</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/registry.blood#L460" target="_blank" rel="noopener" title="metrics.Registry.register_float_counter_vec on GitHub">pkg/metrics/registry.blood ↗</a></div>

```blood sig
pub fn metrics.Registry.register_float_counter_vec(r: Registry, name: str, help: str, v: FloatCounterVec) fails { Error }
```

Registers an existing `FloatCounterVec` handle under `name` and `help`.

<div class="ref-item" id="metrics-Registry-register_float_counter_vec_with_labels" data-of="metrics.Registry"><a class="ref-name" href="#metrics-Registry-register_float_counter_vec_with_labels">metrics.Registry.register_float_counter_vec_with_labels</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/registry.blood#L465" target="_blank" rel="noopener" title="metrics.Registry.register_float_counter_vec_with_labels on GitHub">pkg/metrics/registry.blood ↗</a></div>

```blood sig
pub fn metrics.Registry.register_float_counter_vec_with_labels(r: Registry, name: str, help: str, const_labels: [Label], v: FloatCounterVec) fails { Error }
```

Registers an existing `FloatCounterVec` handle with per-metric constant labels.

<div class="ref-item" id="metrics-Registry-register_float_counter_with_labels" data-of="metrics.Registry"><a class="ref-name" href="#metrics-Registry-register_float_counter_with_labels">metrics.Registry.register_float_counter_with_labels</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/registry.blood#L384" target="_blank" rel="noopener" title="metrics.Registry.register_float_counter_with_labels on GitHub">pkg/metrics/registry.blood ↗</a></div>

```blood sig
pub fn metrics.Registry.register_float_counter_with_labels(r: Registry, name: str, help: str, const_labels: [Label], c: FloatCounter) fails { Error }
```

Registers an existing `FloatCounter` handle with per-metric constant labels.

<div class="ref-item" id="metrics-Registry-register_float_gauge" data-of="metrics.Registry"><a class="ref-name" href="#metrics-Registry-register_float_gauge">metrics.Registry.register_float_gauge</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/registry.blood#L411" target="_blank" rel="noopener" title="metrics.Registry.register_float_gauge on GitHub">pkg/metrics/registry.blood ↗</a></div>

```blood sig
pub fn metrics.Registry.register_float_gauge(r: Registry, name: str, help: str, g: FloatGauge) fails { Error }
```

Registers an existing `FloatGauge` handle under `name` and `help`.

<div class="ref-item" id="metrics-Registry-register_float_gauge_vec" data-of="metrics.Registry"><a class="ref-name" href="#metrics-Registry-register_float_gauge_vec">metrics.Registry.register_float_gauge_vec</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/registry.blood#L494" target="_blank" rel="noopener" title="metrics.Registry.register_float_gauge_vec on GitHub">pkg/metrics/registry.blood ↗</a></div>

```blood sig
pub fn metrics.Registry.register_float_gauge_vec(r: Registry, name: str, help: str, v: FloatGaugeVec) fails { Error }
```

Registers an existing `FloatGaugeVec` handle under `name` and `help`.

<div class="ref-item" id="metrics-Registry-register_float_gauge_vec_with_labels" data-of="metrics.Registry"><a class="ref-name" href="#metrics-Registry-register_float_gauge_vec_with_labels">metrics.Registry.register_float_gauge_vec_with_labels</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/registry.blood#L499" target="_blank" rel="noopener" title="metrics.Registry.register_float_gauge_vec_with_labels on GitHub">pkg/metrics/registry.blood ↗</a></div>

```blood sig
pub fn metrics.Registry.register_float_gauge_vec_with_labels(r: Registry, name: str, help: str, const_labels: [Label], v: FloatGaugeVec) fails { Error }
```

Registers an existing `FloatGaugeVec` handle with per-metric constant labels.

<div class="ref-item" id="metrics-Registry-register_float_gauge_with_labels" data-of="metrics.Registry"><a class="ref-name" href="#metrics-Registry-register_float_gauge_with_labels">metrics.Registry.register_float_gauge_with_labels</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/registry.blood#L416" target="_blank" rel="noopener" title="metrics.Registry.register_float_gauge_with_labels on GitHub">pkg/metrics/registry.blood ↗</a></div>

```blood sig
pub fn metrics.Registry.register_float_gauge_with_labels(r: Registry, name: str, help: str, const_labels: [Label], g: FloatGauge) fails { Error }
```

Registers an existing `FloatGauge` handle with per-metric constant labels.

<div class="ref-item" id="metrics-Registry-register_gauge" data-of="metrics.Registry"><a class="ref-name" href="#metrics-Registry-register_gauge">metrics.Registry.register_gauge</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/registry.blood#L395" target="_blank" rel="noopener" title="metrics.Registry.register_gauge on GitHub">pkg/metrics/registry.blood ↗</a></div>

```blood sig
pub fn metrics.Registry.register_gauge(r: Registry, name: str, help: str, g: Gauge) fails { Error }
```

Registers an existing `Gauge` handle under `name` and `help`.

<div class="ref-item" id="metrics-Registry-register_gauge_vec" data-of="metrics.Registry"><a class="ref-name" href="#metrics-Registry-register_gauge_vec">metrics.Registry.register_gauge_vec</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/registry.blood#L477" target="_blank" rel="noopener" title="metrics.Registry.register_gauge_vec on GitHub">pkg/metrics/registry.blood ↗</a></div>

```blood sig
pub fn metrics.Registry.register_gauge_vec(r: Registry, name: str, help: str, v: GaugeVec) fails { Error }
```

Registers an existing `GaugeVec` handle under `name` and `help`.

<div class="ref-item" id="metrics-Registry-register_gauge_vec_with_labels" data-of="metrics.Registry"><a class="ref-name" href="#metrics-Registry-register_gauge_vec_with_labels">metrics.Registry.register_gauge_vec_with_labels</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/registry.blood#L482" target="_blank" rel="noopener" title="metrics.Registry.register_gauge_vec_with_labels on GitHub">pkg/metrics/registry.blood ↗</a></div>

```blood sig
pub fn metrics.Registry.register_gauge_vec_with_labels(r: Registry, name: str, help: str, const_labels: [Label], v: GaugeVec) fails { Error }
```

Registers an existing `GaugeVec` handle with per-metric constant labels.

<div class="ref-item" id="metrics-Registry-register_gauge_with_labels" data-of="metrics.Registry"><a class="ref-name" href="#metrics-Registry-register_gauge_with_labels">metrics.Registry.register_gauge_with_labels</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/registry.blood#L400" target="_blank" rel="noopener" title="metrics.Registry.register_gauge_with_labels on GitHub">pkg/metrics/registry.blood ↗</a></div>

```blood sig
pub fn metrics.Registry.register_gauge_with_labels(r: Registry, name: str, help: str, const_labels: [Label], g: Gauge) fails { Error }
```

Registers an existing `Gauge` handle with per-metric constant labels.

<div class="ref-item" id="metrics-Registry-register_histogram" data-of="metrics.Registry"><a class="ref-name" href="#metrics-Registry-register_histogram">metrics.Registry.register_histogram</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/registry.blood#L427" target="_blank" rel="noopener" title="metrics.Registry.register_histogram on GitHub">pkg/metrics/registry.blood ↗</a></div>

```blood sig
pub fn metrics.Registry.register_histogram(r: Registry, name: str, help: str, h: Histogram) fails { Error }
```

Registers an existing `Histogram` handle under `name` and `help`.

<div class="ref-item" id="metrics-Registry-register_histogram_vec" data-of="metrics.Registry"><a class="ref-name" href="#metrics-Registry-register_histogram_vec">metrics.Registry.register_histogram_vec</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/registry.blood#L511" target="_blank" rel="noopener" title="metrics.Registry.register_histogram_vec on GitHub">pkg/metrics/registry.blood ↗</a></div>

```blood sig
pub fn metrics.Registry.register_histogram_vec(r: Registry, name: str, help: str, v: HistogramVec) fails { Error }
```

Registers an existing `HistogramVec` handle under `name` and `help`.

<div class="ref-item" id="metrics-Registry-register_histogram_vec_with_labels" data-of="metrics.Registry"><a class="ref-name" href="#metrics-Registry-register_histogram_vec_with_labels">metrics.Registry.register_histogram_vec_with_labels</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/registry.blood#L516" target="_blank" rel="noopener" title="metrics.Registry.register_histogram_vec_with_labels on GitHub">pkg/metrics/registry.blood ↗</a></div>

```blood sig
pub fn metrics.Registry.register_histogram_vec_with_labels(r: Registry, name: str, help: str, const_labels: [Label], v: HistogramVec) fails { Error }
```

Registers an existing `HistogramVec` handle with per-metric constant labels.

<div class="ref-item" id="metrics-Registry-register_histogram_with_labels" data-of="metrics.Registry"><a class="ref-name" href="#metrics-Registry-register_histogram_with_labels">metrics.Registry.register_histogram_with_labels</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/registry.blood#L432" target="_blank" rel="noopener" title="metrics.Registry.register_histogram_with_labels on GitHub">pkg/metrics/registry.blood ↗</a></div>

```blood sig
pub fn metrics.Registry.register_histogram_with_labels(r: Registry, name: str, help: str, const_labels: [Label], h: Histogram) fails { Error }
```

Registers an existing `Histogram` handle with per-metric constant labels.

<div class="ref-item" id="metrics-Registry-share" data-of="metrics.Registry"><a class="ref-name" href="#metrics-Registry-share">metrics.Registry.share</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/registry.blood#L138" target="_blank" rel="noopener" title="metrics.Registry.share on GitHub">pkg/metrics/registry.blood ↗</a></div>

```blood sig
pub fn metrics.Registry.share(r: Registry) -> Registry
```

Returns another handle sharing the same underlying registry.

<div class="ref-item" id="metrics-Registry-unregister" data-of="metrics.Registry"><a class="ref-name" href="#metrics-Registry-unregister">metrics.Registry.unregister</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/registry.blood#L172" target="_blank" rel="noopener" title="metrics.Registry.unregister on GitHub">pkg/metrics/registry.blood ↗</a></div>

```blood sig
pub fn metrics.Registry.unregister(r: Registry, name: str) -> bool
```

Unregisters the metric family with `name` (after applying registry prefix), returning `true`
if it was present. Frees its reserved name(s) so the name may be re-registered.

<div class="ref-item" id="metrics-Registry-with_config" data-of="metrics.Registry"><a class="ref-name" href="#metrics-Registry-with_config">metrics.Registry.with_config</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/registry.blood#L128" target="_blank" rel="noopener" title="metrics.Registry.with_config on GitHub">pkg/metrics/registry.blood ↗</a></div>

```blood sig
pub fn metrics.Registry.with_config(prefix: str, const_labels: [Label]) -> Registry fails { Error }
```

Creates a new `Registry` with both an optional `prefix` (empty string means no prefix) and
`const_labels`.

<div class="ref-item" id="metrics-Registry-with_const_labels" data-of="metrics.Registry"><a class="ref-name" href="#metrics-Registry-with_const_labels">metrics.Registry.with_const_labels</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/registry.blood#L122" target="_blank" rel="noopener" title="metrics.Registry.with_const_labels on GitHub">pkg/metrics/registry.blood ↗</a></div>

```blood sig
pub fn metrics.Registry.with_const_labels(const_labels: [Label]) -> Registry fails { Error }
```

Creates a new `Registry` that attaches `const_labels` to every registered metric.

<div class="ref-item" id="metrics-Registry-with_prefix" data-of="metrics.Registry"><a class="ref-name" href="#metrics-Registry-with_prefix">metrics.Registry.with_prefix</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/registry.blood#L116" target="_blank" rel="noopener" title="metrics.Registry.with_prefix on GitHub">pkg/metrics/registry.blood ↗</a></div>

```blood sig
pub fn metrics.Registry.with_prefix(prefix: str) -> Registry fails { Error }
```

Creates a new `Registry` that prepends `<prefix>_` to every registered metric name.

</div>

<div class="ref-item" id="metrics-Sample"><a class="ref-name" href="#metrics-Sample">metrics.Sample</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/types.blood#L112" target="_blank" rel="noopener" title="metrics.Sample on GitHub">pkg/metrics/types.blood ↗</a></div>

```blood sig
pub struct metrics.Sample { labels: std.Vec<Label>, value: f64 }
```

A single counter or gauge sample produced by `Registry.gather`.


## Enums

<div class="ref-item" id="metrics-Error"><a class="ref-name" href="#metrics-Error">metrics.Error</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/types.blood#L32" target="_blank" rel="noopener" title="metrics.Error on GitHub">pkg/metrics/types.blood ↗</a></div>

```blood sig
pub enum metrics.Error { InvalidMetricName, InvalidLabelName, ReservedLabelName, DuplicateLabelName, LabelCountMismatch, DuplicateMetric, MetricNotFound, InvalidBuckets, NegativeCounterDelta, InvalidCounterDelta }
```

Errors returned by metric construction, validation, registration, and updates.

- `InvalidMetricName`: Metric name is empty or does not match `[a-zA-Z_:][a-zA-Z0-9_:]*`.
- `InvalidLabelName`: Label name is empty or does not match `[a-zA-Z_][a-zA-Z0-9_]*`.
- `ReservedLabelName`: Label name uses a Prometheus-reserved name (`__*` or `le` on histograms).
- `DuplicateLabelName`: Same label name appears more than once on a metric or collides with constant labels.
- `LabelCountMismatch`: Provided label value count does not match the metric family's declared label names.
- `DuplicateMetric`: Metric name (or reserved histogram suffix `_bucket`/`_sum`/`_count`/`_created`, or counter OpenMetrics `_total` counterpart or `_created` suffix) is already registered.
- `MetricNotFound`: No metric with the requested name is registered.
- `InvalidBuckets`: Histogram bucket bounds are non-finite, non-increasing, or generator arguments are invalid.
- `NegativeCounterDelta`: Negative delta passed to a monotonic `FloatCounter`.
- `InvalidCounterDelta`: NaN delta passed to a monotonic `FloatCounter`.

<div class="ref-item" id="metrics-MetricKind"><a class="ref-name" href="#metrics-MetricKind">metrics.MetricKind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/types.blood#L75" target="_blank" rel="noopener" title="metrics.MetricKind on GitHub">pkg/metrics/types.blood ↗</a></div>

```blood sig
pub enum metrics.MetricKind { Counter, Gauge, Histogram }
```

Prometheus metric family type.


## Functions

<div class="ref-item" id="metrics-default_buckets"><a class="ref-name" href="#metrics-default_buckets">metrics.default_buckets</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/types.blood#L210" target="_blank" rel="noopener" title="metrics.default_buckets on GitHub">pkg/metrics/types.blood ↗</a></div>

```blood sig
pub fn metrics.default_buckets() -> Vec<f64>
```

Default Prometheus histogram bucket boundaries (seconds):
`[0.005, 0.01, 0.025, 0.05, 0.1, 0.25, 0.5, 1.0, 2.5, 5.0, 10.0]`.

<div class="ref-item" id="metrics-exponential_buckets"><a class="ref-name" href="#metrics-exponential_buckets">metrics.exponential_buckets</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/types.blood#L270" target="_blank" rel="noopener" title="metrics.exponential_buckets on GitHub">pkg/metrics/types.blood ↗</a></div>

```blood sig
pub fn metrics.exponential_buckets(start: f64, factor: f64, count: u64) -> Vec<f64> fails { Error }
```

Creates `count` exponentially spaced bucket bounds starting at `start` (`> 0`) multiplied by
`factor` (`> 1`) at each step. Rejects `count == 0`, `count > 65_536`, non-finite inputs,
non-positive `start`, `factor <= 1`, and overflowing or non-strictly-increasing steps with
`Error.InvalidBuckets` without allocating.

<div class="ref-item" id="metrics-exponential_buckets_range"><a class="ref-name" href="#metrics-exponential_buckets_range">metrics.exponential_buckets_range</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/types.blood#L282" target="_blank" rel="noopener" title="metrics.exponential_buckets_range on GitHub">pkg/metrics/types.blood ↗</a></div>

```blood sig
pub fn metrics.exponential_buckets_range(min: f64, max: f64, count: u64) -> Vec<f64> fails { Error }
```

Creates `count` exponentially spaced bucket bounds spanning `[min, max]` (`min > 0`).
When `count == 1`, returns `[min]` (requiring `max >= min`); when `count > 1`, requires
`max > min` and ensures `out[0] == min` and `out[count - 1] == max`.
Rejects `count == 0`, `count > 65_536`, non-finite inputs, non-positive `min`, and
overflowing or indistinguishable adjacent steps with `Error.InvalidBuckets` without allocating.

<div class="ref-item" id="metrics-is_valid_label_name"><a class="ref-name" href="#metrics-is_valid_label_name">metrics.is_valid_label_name</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/types.blood#L166" target="_blank" rel="noopener" title="metrics.is_valid_label_name on GitHub">pkg/metrics/types.blood ↗</a></div>

```blood sig
pub fn metrics.is_valid_label_name(name: str) -> bool
```

Returns `true` iff `name` is a valid non-reserved Prometheus label name
(`[a-zA-Z_][a-zA-Z0-9_]*` and not starting with `"__"`).

<div class="ref-item" id="metrics-is_valid_metric_name"><a class="ref-name" href="#metrics-is_valid_metric_name">metrics.is_valid_metric_name</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/types.blood#L160" target="_blank" rel="noopener" title="metrics.is_valid_metric_name on GitHub">pkg/metrics/types.blood ↗</a></div>

```blood sig
pub fn metrics.is_valid_metric_name(name: str) -> bool
```

Returns `true` iff `name` is a valid Prometheus metric name (`[a-zA-Z_:][a-zA-Z0-9_:]*`).

<div class="ref-item" id="metrics-linear_buckets"><a class="ref-name" href="#metrics-linear_buckets">metrics.linear_buckets</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/types.blood#L259" target="_blank" rel="noopener" title="metrics.linear_buckets on GitHub">pkg/metrics/types.blood ↗</a></div>

```blood sig
pub fn metrics.linear_buckets(start: f64, width: f64, count: u64) -> Vec<f64> fails { Error }
```

Creates `count` linearly spaced bucket bounds starting at `start` with step `width`.
Rejects `count == 0`, `count > 65_536`, non-finite inputs, non-positive `width`, and
overflowing or non-strictly-increasing steps with `Error.InvalidBuckets` without allocating.

<div class="ref-item" id="metrics-validate_label_name"><a class="ref-name" href="#metrics-validate_label_name">metrics.validate_label_name</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/types.blood#L178" target="_blank" rel="noopener" title="metrics.validate_label_name on GitHub">pkg/metrics/types.blood ↗</a></div>

```blood sig
pub fn metrics.validate_label_name(name: str) fails { Error }
```

Validates a Prometheus label name, rejecting syntax errors and the reserved `__` prefix.

<div class="ref-item" id="metrics-validate_label_names"><a class="ref-name" href="#metrics-validate_label_names">metrics.validate_label_names</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/types.blood#L189" target="_blank" rel="noopener" title="metrics.validate_label_names on GitHub">pkg/metrics/types.blood ↗</a></div>

```blood sig
pub fn metrics.validate_label_names(names: [str], allow_le: bool) fails { Error }
```

Validates a list of dynamic label names, rejecting invalid names, `__*` reserved names,
duplicates, and `"le"` when `allow_le` is `false` (histograms).

<div class="ref-item" id="metrics-validate_metric_name"><a class="ref-name" href="#metrics-validate_metric_name">metrics.validate_metric_name</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/types.blood#L171" target="_blank" rel="noopener" title="metrics.validate_metric_name on GitHub">pkg/metrics/types.blood ↗</a></div>

```blood sig
pub fn metrics.validate_metric_name(name: str) fails { Error }
```

Validates a Prometheus metric name (`[a-zA-Z_:][a-zA-Z0-9_:]*`).


## Constants

<div class="ref-item" id="metrics-CONTENT_TYPE_OPENMETRICS"><a class="ref-name" href="#metrics-CONTENT_TYPE_OPENMETRICS">metrics.CONTENT_TYPE_OPENMETRICS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/types.blood#L9" target="_blank" rel="noopener" title="metrics.CONTENT_TYPE_OPENMETRICS on GitHub">pkg/metrics/types.blood ↗</a></div>

```blood sig
pub const metrics.CONTENT_TYPE_OPENMETRICS: str
```

Official OpenMetrics text exposition format 1.0.0 content type header value.

<div class="ref-item" id="metrics-CONTENT_TYPE_PROMETHEUS"><a class="ref-name" href="#metrics-CONTENT_TYPE_PROMETHEUS">metrics.CONTENT_TYPE_PROMETHEUS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/types.blood#L6" target="_blank" rel="noopener" title="metrics.CONTENT_TYPE_PROMETHEUS on GitHub">pkg/metrics/types.blood ↗</a></div>

```blood sig
pub const metrics.CONTENT_TYPE_PROMETHEUS: str
```

Official Prometheus text exposition format 0.0.4 content type header value.


## Trait implementations

<p class="ref-impls"><code id="metrics-Eq_for_Error">std.Eq for metrics.Error</code> <code id="metrics-Eq_for_HistogramSample">std.Eq for metrics.HistogramSample</code> <code id="metrics-Eq_for_HistogramSnapshot">std.Eq for metrics.HistogramSnapshot</code> <code id="metrics-Eq_for_Label">std.Eq for metrics.Label</code> <code id="metrics-Eq_for_MetricFamily">std.Eq for metrics.MetricFamily</code> <code id="metrics-Eq_for_MetricKind">std.Eq for metrics.MetricKind</code> <code id="metrics-Eq_for_Sample">std.Eq for metrics.Sample</code> <code id="metrics-Hash_for_Label">std.Hash for metrics.Label</code> <code id="metrics-Ord_for_Label">std.Ord for metrics.Label</code> <code id="metrics-Show_for_Error">std.Show for metrics.Error</code> <code id="metrics-Show_for_MetricKind">std.Show for metrics.MetricKind</code></p>


## Files

| File | Items |
|---|---|
| [pkg/metrics/counter.blood](https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/counter.blood) | 14 |
| [pkg/metrics/gauge.blood](https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/gauge.blood) | 20 |
| [pkg/metrics/histogram.blood](https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/histogram.blood) | 10 |
| [pkg/metrics/registry.blood](https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/registry.blood) | 45 |
| [pkg/metrics/types.blood](https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/types.blood) | 18 |
| [pkg/metrics/vec.blood](https://github.com/anomalyco/blood/blob/v0.0.28/pkg/metrics/vec.blood) | 67 |
