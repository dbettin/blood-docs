---
title: std/ord
description: Ordering.reverse, then, then_with and by_key. 4 public items, generated from blood's own signatures and doc comments.
---

Generated with `blood map --sig --docs` from blood 0.0.19. Parameters borrow unless the signature says `mut` or `move`. Look one up offline with `blood show --docs NAME`.

| File | Items |
|---|---|
| [std/ord.blood](#std-ord-blood) | 4 |

## std/ord.blood

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-num-by_key"><a class="ref-name" href="#std-num-by_key">std.num.by_key</a></div>

```blood sig
pub fn std.num.by_key<T, K: std.Ord>(a: T, b: T, key: |T| -> K) -> Ordering
```

A comparator over one key: `by_key(a, b, |p: Path| -> u64 { p.hits })` is `a.hits.cmp(b.hits)`, so a `sort_by` that reads a field names it once: `v.sort_by(|a: Path, b: Path| -> std.Ordering { std.num.by_key(a, b, |p: Path| -> u64 { p.hits }) })`.

<div class="ref-item" id="std-Ordering-reverse"><a class="ref-name" href="#std-Ordering-reverse">std.Ordering.reverse</a></div>

```blood sig
pub fn std.Ordering.reverse(o: Ordering) -> Ordering
```

`Less` and `Greater` swapped, so `a.hits.cmp(b.hits).reverse()` reads as "most hits first".

<div class="ref-item" id="std-Ordering-then"><a class="ref-name" href="#std-Ordering-then">std.Ordering.then</a></div>

```blood sig
pub fn std.Ordering.then(o: Ordering, other: Ordering) -> Ordering
```

<div class="ref-item" id="std-Ordering-then_with"><a class="ref-name" href="#std-Ordering-then_with">std.Ordering.then_with</a></div>

```blood sig
pub fn std.Ordering.then_with(o: Ordering, make: || -> Ordering fails E) -> Ordering fails E
```

`o`, or `make()` when `o` is `Equal`: `then` for a tie-break that is only worth computing when the first key ties.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code>std.Eq for Ordering</code> <code>std.Hash for Ordering</code> <code>std.Show for Ordering</code></p>

