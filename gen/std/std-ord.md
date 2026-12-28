---
title: std/ord
description: Ordering.reverse, then, then_with and by_key.
---

`std/ord` has 4 public items in blood 0.0.26. Parameters borrow unless the signature says `mut` or `move`. `blood show --docs NAME` prints the same text offline.

<div class="ref-start"></div>

## Functions

<div class="ref-item" id="std-num-by_key"><a class="ref-name" href="#std-num-by_key">std.num.by_key</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/ord.blood#L36" target="_blank" rel="noopener" title="std.num.by_key on GitHub">std/ord.blood ↗</a></div>

```blood sig
pub fn std.num.by_key<T, K: std.Ord>(a: T, b: T, key: |T| -> K) -> Ordering
```

A comparator over one key: `by_key(a, b, |p: Path| -> u64 { p.hits })` is `a.hits.cmp(b.hits)`,
so a `sort_by` that reads a field names it once:
`v.sort_by(|a: Path, b: Path| -> std.Ordering { std.num.by_key(a, b, |p: Path| -> u64 { p.hits }) })`.
The comparator is a plain `fn` because a closure can't be returned to be called later.


## Methods

<p class="ref-owner" id="of-std-Ordering">std.Ordering</p>

<div class="ref-item" id="std-Ordering-reverse"><a class="ref-name" href="#std-Ordering-reverse">std.Ordering.reverse</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/ord.blood#L24" target="_blank" rel="noopener" title="std.Ordering.reverse on GitHub">std/ord.blood ↗</a></div>

```blood sig
pub fn std.Ordering.reverse(o: Ordering) -> Ordering
```

`Less` and `Greater` swapped, so `a.hits.cmp(b.hits).reverse()` reads as "most hits first".
Swap the arguments instead when one is already computed: `b.hits.cmp(a.hits)`.

<div class="ref-item" id="std-Ordering-then"><a class="ref-name" href="#std-Ordering-then">std.Ordering.then</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/ord.blood#L6" target="_blank" rel="noopener" title="std.Ordering.then on GitHub">std/ord.blood ↗</a></div>

```blood sig
pub fn std.Ordering.then(o: Ordering, other: Ordering) -> Ordering
```

<div class="ref-item" id="std-Ordering-then_with"><a class="ref-name" href="#std-Ordering-then_with">std.Ordering.then_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/ord.blood#L15" target="_blank" rel="noopener" title="std.Ordering.then_with on GitHub">std/ord.blood ↗</a></div>

```blood sig
pub fn std.Ordering.then_with(o: Ordering, make: || -> Ordering fails E) -> Ordering fails E
```

`o`, or `make()` when `o` is `Equal`: `then` for a tie-break that is only worth computing when
the first key ties.


## Trait implementations

<p class="ref-impls"><code id="std-Eq_for_Ordering">std.Eq for std.Ordering</code> <code id="std-Hash_for_Ordering">std.Hash for std.Ordering</code> <code id="std-Show_for_Ordering">std.Show for std.Ordering</code></p>


## Files

| File | Items |
|---|---|
| [std/ord.blood](https://github.com/anomalyco/blood/blob/v0.0.26/std/ord.blood) | 4 |
