---
title: std/sort
description: Stable sort_by_key for vectors and slices.
---

`std/sort` has 4 public items in blood 0.0.30. Parameters borrow unless the signature says `mut` or `move`. `blood show --docs NAME` prints the same text offline.

<div class="ref-start"></div>

## Functions

<div class="ref-item" id="std-slice-sort_by_key"><a class="ref-name" href="#std-slice-sort_by_key">std.slice.sort_by_key</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/sort.blood#L831" target="_blank" rel="noopener" title="std.slice.sort_by_key on GitHub">std/sort.blood ↗</a></div>

```blood sig
pub fn std.slice.sort_by_key<T, K: std.Ord>(mut xs: [T], key: |T| -> K from { key } fails E) fails E
```

Stably sorts `xs` in place by keys returned from `key`; see [`std.sort.sort_by_key`](std-sort.html#std-sort-sort_by_key).

<div class="ref-item" id="std-sort-sort_by_key"><a class="ref-name" href="#std-sort-sort_by_key">std.sort.sort_by_key</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/sort.blood#L804" target="_blank" rel="noopener" title="std.sort.sort_by_key on GitHub">std/sort.blood ↗</a></div>

```blood sig
pub fn std.sort.sort_by_key<T, K: std.Ord>(mut xs: [T], key: |T| -> K from { key } fails E) fails E
```

Stably sorts `xs` in place by keys returned from `key`, calling `key` once per item when
`xs.len() >= 2` (`O(n)` extractions instead of `O(n log n)`). Empty and single-element slices
return immediately without invoking `key` (so a fallible `key` does not run on a singleton).
Equal keys keep their original order, neither `T` nor `K` needs `Copy` or `Clone`, slices of
length `<= 2` allocate nothing, and already-sorted inputs skip sorting and permuting. If `key`
fails on any item, `xs` is left untouched.


## Methods

<p class="ref-owner" id="of-std-Vec">std.Vec</p>

<div class="ref-item" id="std-Vec-sort_by_key"><a class="ref-name" href="#std-Vec-sort_by_key">std.Vec.sort_by_key</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/sort.blood#L838" target="_blank" rel="noopener" title="std.Vec.sort_by_key on GitHub">std/sort.blood ↗</a></div>

```blood sig
pub fn std.Vec.sort_by_key<T, K: std.Ord>(mut v: Vec<T>, key: |T| -> K from { key } fails E) fails E
```

Stably sorts `v` in place by keys returned from `key`, calling `key` once per item when
`v.len() >= 2` (skipping it on empty and single-element vectors) and keeping equal keys in their
original order; see [`std.sort.sort_by_key`](std-sort.html#std-sort-sort_by_key).

<div class="ref-item" id="std-Vec-sorted_by_key"><a class="ref-name" href="#std-Vec-sorted_by_key">std.Vec.sorted_by_key</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/sort.blood#L848" target="_blank" rel="noopener" title="std.Vec.sorted_by_key on GitHub">std/sort.blood ↗</a></div>

```blood sig
pub fn std.Vec.sorted_by_key<T, K: std.Ord>(move v: Vec<T>, key: (T) -> K from { key } fails E) -> Vec<T> fails E
```

Consumes `v`, stably sorts it in place by keys returned from `key`, and returns it without
cloning items. Calls `key` once per item when `v.len() >= 2` (skipping it on empty and
single-element vectors) and keeps equal keys in their original order; see
[`std.Vec.sort_by_key`](std-sort.html#std-Vec-sort_by_key).


## Trait implementations

<p class="ref-impls"><code id="std-Eq_for_KeyIdx32">impl&lt;K: std.Eq> std.Eq for std.KeyIdx32&lt;K></code> <code id="std-Eq_for_KeyIdx64">impl&lt;K: std.Eq> std.Eq for std.KeyIdx64&lt;K></code> <code id="std-Ord_for_KeyIdx32">impl&lt;K: std.Ord> std.Ord for std.KeyIdx32&lt;K></code> <code id="std-Ord_for_KeyIdx64">impl&lt;K: std.Ord> std.Ord for std.KeyIdx64&lt;K></code></p>


## Files

| File | Items |
|---|---|
| [std/sort.blood](https://github.com/anomalyco/blood/blob/v0.0.30/std/sort.blood) | 4 |
