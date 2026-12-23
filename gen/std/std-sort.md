---
title: std/sort
description: Stable sort_by_key for vectors and slices. 3 public items, generated from blood's own signatures and doc comments.
---

Generated with `blood map --sig --docs` from blood 0.0.19. Parameters borrow unless the signature says `mut` or `move`. Look one up offline with `blood show --docs NAME`.

| File | Items |
|---|---|
| [std/sort.blood](#std-sort-blood) | 3 |

## std/sort.blood

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-slice-sort_by_key"><a class="ref-name" href="#std-slice-sort_by_key">std.slice.sort_by_key</a></div>

```blood sig
pub fn std.slice.sort_by_key<T, K: std.Ord>(mut xs: [T], key: |T| -> K from { key } fails E) fails E
```

Stably sorts `xs` in place by keys returned from `key`; see [`std.sort.sort_by_key`](std-sort.html#std-sort-sort_by_key).

<div class="ref-item" id="std-sort-sort_by_key"><a class="ref-name" href="#std-sort-sort_by_key">std.sort.sort_by_key</a></div>

```blood sig
pub fn std.sort.sort_by_key<T, K: std.Ord>(mut xs: [T], key: |T| -> K from { key } fails E) fails E
```

Stably sorts `xs` in place by keys returned from `key`, calling `key` once per item when `xs.len() >= 2` (`O(n)` extractions instead of `O(n log n)`).

<div class="ref-item" id="std-Vec-sort_by_key"><a class="ref-name" href="#std-Vec-sort_by_key">std.Vec.sort_by_key</a></div>

```blood sig
pub fn std.Vec.sort_by_key<T, K: std.Ord>(mut v: Vec<T>, key: |T| -> K from { key } fails E) fails E
```

Stably sorts `v` in place by keys returned from `key`, calling `key` once per item when `v.len() >= 2` (skipping it on empty and single-element vectors) and keeping equal keys in their original order; see [`std.sort.sort_by_key`](std-sort.html#std-sort-sort_by_key).

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code>impl&lt;K: std.Eq> std.Eq for KeyIdx32&lt;K></code> <code>impl&lt;K: std.Eq> std.Eq for KeyIdx64&lt;K></code> <code>impl&lt;K: std.Ord> std.Ord for KeyIdx32&lt;K></code> <code>impl&lt;K: std.Ord> std.Ord for KeyIdx64&lt;K></code></p>

