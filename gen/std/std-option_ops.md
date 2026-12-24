---
title: std/option_ops
description: Option.map, and_then, filter, map_or, ok_or. 6 public items, generated from blood's own signatures and doc comments.
---

Generated with `blood map` and `blood show` from blood 0.0.21. Parameters borrow unless the signature says `mut` or `move`. Look one up offline with `blood show --docs NAME`.

| File | Items |
|---|---|
| [std/option_ops.blood](#std-option-ops-blood) | 6 |

## std/option_ops.blood

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-Option-and_then"><a class="ref-name" href="#std-Option-and_then">std.Option.and_then</a></div>

```blood sig
pub fn std.Option.and_then<T: ?Discard, U: ?Discard>(move o: Option<T>, f: |move T| -> Option<U> fails E) -> Option<U> fails E
```

The option `f` returns for the value when there is one, otherwise `None`.

<div class="ref-item" id="std-Option-filter"><a class="ref-name" href="#std-Option-filter">std.Option.filter</a></div>

```blood sig
pub fn std.Option.filter<T>(move o: Option<T>, keep: |T| -> bool fails E) -> Option<T> fails E
```

<div class="ref-item" id="std-Option-map"><a class="ref-name" href="#std-Option-map">std.Option.map</a></div>

```blood sig
pub fn std.Option.map<T: ?Discard, U: ?Discard>(move o: Option<T>, f: |move T| -> U fails E) -> Option<U> fails E
```

`f` on the value when there is one, otherwise `None`.

<div class="ref-item" id="std-Option-map_or"><a class="ref-name" href="#std-Option-map_or">std.Option.map_or</a></div>

```blood sig
pub fn std.Option.map_or<T: ?Discard, U>(move o: Option<T>, move default: U, f: |move T| -> U fails E) -> U fails E
```

`f` on the value when there is one, otherwise `default`.

<div class="ref-item" id="std-Option-ok_or"><a class="ref-name" href="#std-Option-ok_or">std.Option.ok_or</a></div>

```blood sig
pub fn std.Option.ok_or<T: ?Discard, X>(move o: Option<T>, move error: X) -> Result<T, X>
```

`Ok` of the value, or `Err` of `error` when there is none. To fail with `NotFound` instead,
`o.get()?`.

<div class="ref-item" id="std-Result-is_err"><a class="ref-name" href="#std-Result-is_err">std.Result.is_err</a></div>

```blood sig
pub fn std.Result.is_err<T: ?Discard, X: ?Discard>(r: Result<T, X>) -> bool
```

Whether `r` is an `Err`.

