---
title: std/cell
description: Cell: a value you can change through a borrow, on one thread.
---

`std/cell` has 6 public items in blood 0.0.30. Parameters borrow unless the signature says `mut` or `move`. `blood show --docs NAME` prints the same text offline.

<div class="ref-start"></div>

## Structs

<div class="ref-item" id="std-cell-Cell"><a class="ref-name" href="#std-cell-Cell">std.cell.Cell</a><a class="ref-of" href="#of-std-cell-Cell">5 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/cell/lib.blood#L25" target="_blank" rel="noopener" title="std.cell.Cell on GitHub">std/cell/lib.blood ↗</a></div>

```blood sig
pub struct std.cell.Cell<T>
```

Inline, movable, single-threaded mutable memory location holding a `T: std.Copy + std.Storable`.

<div class="ref-members" id="of-std-cell-Cell">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-cell-Cell-get" data-of="std.cell.Cell"><a class="ref-name" href="#std-cell-Cell-get">std.cell.Cell.get</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/cell/lib.blood#L40" target="_blank" rel="noopener" title="std.cell.Cell.get on GitHub">std/cell/lib.blood ↗</a></div>

```blood sig
pub fn std.cell.Cell.get<T: std.Copy + std.Storable>(c: Cell<T>) -> T
```

Returns a copy of the contained value via a plain unsynchronized load.

<div class="ref-item" id="std-cell-Cell-into_inner" data-of="std.cell.Cell"><a class="ref-name" href="#std-cell-Cell-into_inner">std.cell.Cell.into_inner</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/cell/lib.blood#L60" target="_blank" rel="noopener" title="std.cell.Cell.into_inner on GitHub">std/cell/lib.blood ↗</a></div>

```blood sig
pub fn std.cell.Cell.into_inner<T: std.Copy + std.Storable>(move c: Cell<T>) -> T
```

Consumes `c` and returns the contained value.

<div class="ref-item" id="std-cell-Cell-new" data-of="std.cell.Cell"><a class="ref-name" href="#std-cell-Cell-new">std.cell.Cell.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/cell/lib.blood#L34" target="_blank" rel="noopener" title="std.cell.Cell.new on GitHub">std/cell/lib.blood ↗</a></div>

```blood sig
pub fn std.cell.Cell.new<T: std.Copy + std.Storable>(move value: T) -> Cell<T>
```

Creates a new `Cell` initialized with `value` (zero heap allocations).

<div class="ref-item" id="std-cell-Cell-replace" data-of="std.cell.Cell"><a class="ref-name" href="#std-cell-Cell-replace">std.cell.Cell.replace</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/cell/lib.blood#L52" target="_blank" rel="noopener" title="std.cell.Cell.replace on GitHub">std/cell/lib.blood ↗</a></div>

```blood sig
pub fn std.cell.Cell.replace<T: std.Copy + std.Storable>(c: Cell<T>, move value: T) -> T
```

Stores `value` into `c` and returns the previous value.

<div class="ref-item" id="std-cell-Cell-set" data-of="std.cell.Cell"><a class="ref-name" href="#std-cell-Cell-set">std.cell.Cell.set</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/cell/lib.blood#L46" target="_blank" rel="noopener" title="std.cell.Cell.set on GitHub">std/cell/lib.blood ↗</a></div>

```blood sig
pub fn std.cell.Cell.set<T: std.Copy + std.Storable>(c: Cell<T>, move value: T)
```

Replaces the contained value with `value` via a plain unsynchronized store.

</div>


## Files

| File | Items |
|---|---|
| [std/cell/lib.blood](https://github.com/anomalyco/blood/blob/v0.0.30/std/cell/lib.blood) | 6 |
