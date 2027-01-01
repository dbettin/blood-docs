---
title: std/option_ops
description: Option.map, and_then, filter, map_or, ok_or.
---

`std/option_ops` has 8 public items in blood 0.0.30. Parameters borrow unless the signature says `mut` or `move`. `blood show --docs NAME` prints the same text offline.

<div class="ref-start"></div>

## Methods

<p class="ref-owner" id="of-std-Option">std.Option</p>

<div class="ref-item" id="std-Option-and_then"><a class="ref-name" href="#std-Option-and_then">std.Option.and_then</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/option_ops.blood#L35" target="_blank" rel="noopener" title="std.Option.and_then on GitHub">std/option_ops.blood ↗</a></div>

```blood sig
pub fn std.Option.and_then<T: ?Discard, U: ?Discard>(move o: Option<T>, f: |move T| -> Option<U> fails E) -> Option<U> fails E
```

The option `f` returns for the value when there is one, otherwise `None`.

<div class="ref-item" id="std-Option-cloned"><a class="ref-name" href="#std-Option-cloned">std.Option.cloned</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/option_ops.blood#L64" target="_blank" rel="noopener" title="std.Option.cloned on GitHub">std/option_ops.blood ↗</a></div>

```blood sig
pub fn std.Option.cloned<T: std.Clone>(o: Option<view T>) -> Option<T>
```

Clones the viewed value into an owned `Option<T>`, or returns `None`.

<div class="ref-item" id="std-Option-filter"><a class="ref-name" href="#std-Option-filter">std.Option.filter</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/option_ops.blood#L8" target="_blank" rel="noopener" title="std.Option.filter on GitHub">std/option_ops.blood ↗</a></div>

```blood sig
pub fn std.Option.filter<T>(move o: Option<T>, keep: |T| -> bool fails E) -> Option<T> fails E
```

<div class="ref-item" id="std-Option-map"><a class="ref-name" href="#std-Option-map">std.Option.map</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/option_ops.blood#L17" target="_blank" rel="noopener" title="std.Option.map on GitHub">std/option_ops.blood ↗</a></div>

```blood sig
pub fn std.Option.map<T: ?Discard, U: ?Discard>(move o: Option<T>, f: |move T| -> U fails E) -> Option<U> fails E
```

`f` on the value when there is one, otherwise `None`.

<div class="ref-item" id="std-Option-map_or"><a class="ref-name" href="#std-Option-map_or">std.Option.map_or</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/option_ops.blood#L26" target="_blank" rel="noopener" title="std.Option.map_or on GitHub">std/option_ops.blood ↗</a></div>

```blood sig
pub fn std.Option.map_or<T: ?Discard, U>(move o: Option<T>, move default: U, f: |move T| -> U fails E) -> U fails E
```

`f` on the value when there is one, otherwise `default`.

<div class="ref-item" id="std-Option-ok_or"><a class="ref-name" href="#std-Option-ok_or">std.Option.ok_or</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/option_ops.blood#L44" target="_blank" rel="noopener" title="std.Option.ok_or on GitHub">std/option_ops.blood ↗</a></div>

```blood sig
pub fn std.Option.ok_or<T: ?Discard, X>(move o: Option<T>, move error: X) -> Result<T, X>
```

`Ok` of the value, or `Err` of `error` when there is none. To fail with `NotFound` instead,
`o.get()?`.

<div class="ref-item" id="std-Option-view_of"><a class="ref-name" href="#std-Option-view_of">std.Option.view_of</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/option_ops.blood#L55" target="_blank" rel="noopener" title="std.Option.view_of on GitHub">std/option_ops.blood ↗</a></div>

```blood sig
pub fn std.Option.view_of<T: ?Discard>(o: Option<T>) -> Option<view T> from { o }
```

Borrows the value inside `o` as `Option<view T>` without moving or cloning it, or returns
`None` when `o` is `None`. Combinators like `map`, `and_then`, and `map_or` take the view by
`move`, e.g. `o.view_of().map { move s => s.len() }`.

<p class="ref-owner" id="of-std-Result">std.Result</p>

<div class="ref-item" id="std-Result-is_err"><a class="ref-name" href="#std-Result-is_err">std.Result.is_err</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/option_ops.blood#L73" target="_blank" rel="noopener" title="std.Result.is_err on GitHub">std/option_ops.blood ↗</a></div>

```blood sig
pub fn std.Result.is_err<T: ?Discard, X: ?Discard>(r: Result<T, X>) -> bool
```

Whether `r` is an `Err`.


## Files

| File | Items |
|---|---|
| [std/option_ops.blood](https://github.com/anomalyco/blood/blob/v0.0.30/std/option_ops.blood) | 8 |
