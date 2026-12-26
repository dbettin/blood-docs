---
title: std/iter
description: Ranges and the Iter trait.
---

`std/iter` has 8 public items in blood 0.0.24. Parameters borrow unless the signature says `mut` or `move`. `blood show --docs NAME` prints the same text offline.

| File | Items |
|---|---|
| [std/iter.blood](#std-iter-blood) | 8 |

## std/iter.blood

[View this file on GitHub](https://github.com/anomalyco/blood/blob/v0.0.24/std/iter.blood)

<p class="ref-kind">Traits</p>

<div class="ref-item" id="std-Iter"><a class="ref-name" href="#std-Iter">std.Iter</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/iter.blood#L16" target="_blank" rel="noopener" aria-label="std.Iter on GitHub">source ↗</a></div>

```blood sig
pub trait std.Iter<T>
```

<p class="ref-kind">Structs</p>

<div class="ref-item" id="std-InclusiveRange"><a class="ref-name" href="#std-InclusiveRange">std.InclusiveRange</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/iter.blood#L52" target="_blank" rel="noopener" aria-label="std.InclusiveRange on GitHub">source ↗</a></div>

```blood sig
pub struct std.InclusiveRange { cur: u64, end: u64, done: bool }
```

Inclusive `u64` range cursor `cur..=end`, stopping at `end` instead of adding one past it.

<div class="ref-item" id="std-Range"><a class="ref-name" href="#std-Range">std.Range</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/iter.blood#L22" target="_blank" rel="noopener" aria-label="std.Range on GitHub">source ↗</a></div>

```blood sig
pub struct std.Range { cur: u64, end: u64 }
```

Half-open `u64` range cursor `cur..end`.

<p class="ref-kind">Trait methods</p>

<div class="ref-item" id="std-Iter-next"><a class="ref-name" href="#std-Iter-next">std.Iter.next</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/iter.blood#L17" target="_blank" rel="noopener" aria-label="std.Iter.next on GitHub">source ↗</a></div>

```blood sig
fn std.Iter.next(mut s: Self) -> Option<T> from {}
```

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-iter-filter_map_fold"><a class="ref-name" href="#std-iter-filter_map_fold">std.iter.filter_map_fold</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/iter.blood#L77" target="_blank" rel="noopener" aria-label="std.iter.filter_map_fold on GitHub">source ↗</a></div>

```blood sig
pub fn std.iter.filter_map_fold<T, U, Acc>(xs: [T], move init: Acc, keep: |T| -> bool, transform: |T| -> U from { transform }, step: |move Acc, move U| -> Acc from { init, transform, step }) -> Acc
```

Fused zero-allocation `filter` + `map` + `fold` over a slice `xs`: keeps items where
`keep(x)` holds, transforms each kept item with `transform(x)`, and folds it into `init` via
`step`. Avoids intermediate `Vec` allocations while capturing closures remain second-class.
Kept temporarily until `bench/bvr/suite_ext.blood:344` no longer needs it.

<div class="ref-item" id="std-iter-inclusive_bound"><a class="ref-name" href="#std-iter-inclusive_bound">std.iter.inclusive_bound</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/iter.blood#L48" target="_blank" rel="noopener" aria-label="std.iter.inclusive_bound on GitHub">source ↗</a></div>

```blood sig
pub fn std.iter.inclusive_bound<T>(move end: T) -> T
```

The inclusive bound of `a..=b` in a `for`, comprehension, or slice: the checker reads this call
as "the limit is included" and never evaluates it, so nothing adds one in `b`'s own width (loops
visit `T::MAX`, and slices widen to `u64` and trap `bounds_check` at `std.u64.MAX`). It takes its
bound by move, so the marker's own declaration moves rather than reading a borrow.

<div class="ref-item" id="std-iter-range"><a class="ref-name" href="#std-iter-range">std.iter.range</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/iter.blood#L27" target="_blank" rel="noopener" aria-label="std.iter.range on GitHub">source ↗</a></div>

```blood sig
pub fn std.iter.range(start: u64, end: u64) -> std.Range
```

<div class="ref-item" id="std-iter-range_inclusive"><a class="ref-name" href="#std-iter-range_inclusive">std.iter.range_inclusive</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/iter.blood#L58" target="_blank" rel="noopener" aria-label="std.iter.range_inclusive on GitHub">source ↗</a></div>

```blood sig
pub fn std.iter.range_inclusive(start: u64, end: u64) -> std.InclusiveRange
```

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="std-Iter_u64_for_InclusiveRange">std.Iter&lt;u64> for std.InclusiveRange</code> <code id="std-Iter_u64_for_Range">std.Iter&lt;u64> for std.Range</code></p>

