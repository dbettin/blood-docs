---
title: std/iter
description: Ranges and the Iter trait. 8 public items, generated from blood's own signatures and doc comments.
---

Generated with `blood map` and `blood show` from blood 0.0.21. Parameters borrow unless the signature says `mut` or `move`. Look one up offline with `blood show --docs NAME`.

| File | Items |
|---|---|
| [std/iter.blood](#std-iter-blood) | 8 |

## std/iter.blood

<p class="ref-kind">Traits</p>

<div class="ref-item" id="std-Iter"><a class="ref-name" href="#std-Iter">std.Iter</a></div>

```blood sig
pub trait std.Iter<T>
```

<p class="ref-kind">Structs</p>

<div class="ref-item" id="std-InclusiveRange"><a class="ref-name" href="#std-InclusiveRange">std.InclusiveRange</a></div>

```blood sig
pub struct std.InclusiveRange { cur: u64, end: u64, done: bool }
```

Inclusive `u64` range cursor `cur..=end`, stopping at `end` instead of adding one past it.

<div class="ref-item" id="std-Range"><a class="ref-name" href="#std-Range">std.Range</a></div>

```blood sig
pub struct std.Range { cur: u64, end: u64 }
```

Half-open `u64` range cursor `cur..end`.

<p class="ref-kind">Trait methods</p>

<div class="ref-item" id="std-Iter-next"><a class="ref-name" href="#std-Iter-next">std.Iter.next</a></div>

```blood sig
fn std.Iter.next(mut s: Self) -> Option<T> from {}
```

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-iter-filter_map_fold"><a class="ref-name" href="#std-iter-filter_map_fold">std.iter.filter_map_fold</a></div>

```blood sig
pub fn std.iter.filter_map_fold<T, U, Acc>(xs: [T], move init: Acc, keep: |T| -> bool, transform: |T| -> U from { transform }, step: |move Acc, move U| -> Acc from { init, transform, step }) -> Acc
```

Fused zero-allocation `filter` + `map` + `fold` over a slice `xs`: keeps items where
`keep(x)` holds, transforms each kept item with `transform(x)`, and folds it into `init` via
`step`. Avoids intermediate `Vec` allocations while capturing closures remain second-class.
Kept temporarily until `bench/bvr/suite_ext.blood:344` no longer needs it.

<div class="ref-item" id="std-iter-inclusive_bound"><a class="ref-name" href="#std-iter-inclusive_bound">std.iter.inclusive_bound</a></div>

```blood sig
pub fn std.iter.inclusive_bound<T>(move end: T) -> T
```

The inclusive bound of `a..=b` in a `for` or comprehension: `blood.check.for_range` reads this
call as "the limit is included" and never evaluates it, so nothing computes `b + 1` and a source
ending at `T::MAX` runs its last turn instead of overflowing. It takes its bound by move, so the
marker's own declaration moves rather than reading a borrow.

<div class="ref-item" id="std-iter-range"><a class="ref-name" href="#std-iter-range">std.iter.range</a></div>

```blood sig
pub fn std.iter.range(start: u64, end: u64) -> std.Range
```

<div class="ref-item" id="std-iter-range_inclusive"><a class="ref-name" href="#std-iter-range_inclusive">std.iter.range_inclusive</a></div>

```blood sig
pub fn std.iter.range_inclusive(start: u64, end: u64) -> std.InclusiveRange
```

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="std-Iter_u64_for_InclusiveRange">std.Iter&lt;u64> for std.InclusiveRange</code> <code id="std-Iter_u64_for_Range">std.Iter&lt;u64> for std.Range</code></p>

