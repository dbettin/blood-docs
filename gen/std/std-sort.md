---
title: std/sort
description: Stable sort_by_key for vectors and slices.
---

`std/sort` has 3 public items in blood 0.0.24. Parameters borrow unless the signature says `mut` or `move`. `blood show --docs NAME` prints the same text offline.

| File | Items |
|---|---|
| [std/sort.blood](#std-sort-blood) | 3 |

## std/sort.blood

[View this file on GitHub](https://github.com/anomalyco/blood/blob/v0.0.24/std/sort.blood)

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-slice-sort_by_key"><a class="ref-name" href="#std-slice-sort_by_key">std.slice.sort_by_key</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sort.blood#L861" target="_blank" rel="noopener" aria-label="std.slice.sort_by_key on GitHub">source ↗</a></div>

```blood sig
pub fn std.slice.sort_by_key<T, K: std.Ord>(mut xs: [T], key: |T| -> K from { key } fails E) fails E
```

Stably sorts `xs` in place by keys returned from `key`; see [`std.sort.sort_by_key`](std-sort.html#std-sort-sort_by_key).

<div class="ref-item" id="std-sort-sort_by_key"><a class="ref-name" href="#std-sort-sort_by_key">std.sort.sort_by_key</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sort.blood#L834" target="_blank" rel="noopener" aria-label="std.sort.sort_by_key on GitHub">source ↗</a></div>

```blood sig
pub fn std.sort.sort_by_key<T, K: std.Ord>(mut xs: [T], key: |T| -> K from { key } fails E) fails E
```

Stably sorts `xs` in place by keys returned from `key`, calling `key` once per item when
`xs.len() >= 2` (`O(n)` extractions instead of `O(n log n)`). Empty and single-element slices
return immediately without invoking `key` (so a fallible `key` does not run on a singleton).
Equal keys keep their original order, neither `T` nor `K` needs `Copy` or `Clone`, slices of
length `<= 2` allocate nothing, and already-sorted inputs skip sorting and permuting. If `key`
fails on any item, `xs` is left untouched.

<div class="ref-item" id="std-Vec-sort_by_key"><a class="ref-name" href="#std-Vec-sort_by_key">std.Vec.sort_by_key</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sort.blood#L868" target="_blank" rel="noopener" aria-label="std.Vec.sort_by_key on GitHub">source ↗</a></div>

```blood sig
pub fn std.Vec.sort_by_key<T, K: std.Ord>(mut v: Vec<T>, key: |T| -> K from { key } fails E) fails E
```

Stably sorts `v` in place by keys returned from `key`, calling `key` once per item when
`v.len() >= 2` (skipping it on empty and single-element vectors) and keeping equal keys in their
original order; see [`std.sort.sort_by_key`](std-sort.html#std-sort-sort_by_key).

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="std-Eq_for_KeyIdx32">impl&lt;K: std.Eq> std.Eq for std.KeyIdx32&lt;K></code> <code id="std-Eq_for_KeyIdx64">impl&lt;K: std.Eq> std.Eq for std.KeyIdx64&lt;K></code> <code id="std-Ord_for_KeyIdx32">impl&lt;K: std.Ord> std.Ord for std.KeyIdx32&lt;K></code> <code id="std-Ord_for_KeyIdx64">impl&lt;K: std.Ord> std.Ord for std.KeyIdx64&lt;K></code></p>

