---
title: std/option
description: Option: a value that may be missing.
---

`std/option` has 7 public items in blood 0.0.27. Parameters borrow unless the signature says `mut` or `move`. `blood show --docs NAME` prints the same text offline.

<div class="ref-start"></div>

## Enums

<div class="ref-item" id="std-Option"><a class="ref-name" href="#std-Option">std.Option</a><a class="ref-of" href="#of-std-Option">6 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/option.blood#L10" target="_blank" rel="noopener" title="std.Option on GitHub">std/option.blood ↗</a></div>

```blood sig
pub enum std.Option<T> { None, Some { value: T } }
```

`None` orders before `Some`. A held NaN makes the option unordered.

<div class="ref-members" id="of-std-Option">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-Option-get" data-of="std.Option"><a class="ref-name" href="#std-Option-get">std.Option.get</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/option.blood#L46" target="_blank" rel="noopener" title="std.Option.get on GitHub">std/option.blood ↗</a></div>

```blood sig
pub fn std.Option.get<T: ?Discard>(move o: Option<T>) -> T fails { NotFound }
```

<div class="ref-item" id="std-Option-is_none" data-of="std.Option"><a class="ref-name" href="#std-Option-is_none">std.Option.is_none</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/option.blood#L59" target="_blank" rel="noopener" title="std.Option.is_none on GitHub">std/option.blood ↗</a></div>

```blood sig
pub fn std.Option.is_none<T: ?Discard>(o: Option<T>) -> bool
```

Whether `o` holds nothing, the other half of `is_some`:
`if bad.is_none() { .. }` reads better than `if !bad.is_some() { .. }`.

<div class="ref-item" id="std-Option-is_some" data-of="std.Option"><a class="ref-name" href="#std-Option-is_some">std.Option.is_some</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/option.blood#L53" target="_blank" rel="noopener" title="std.Option.is_some on GitHub">std/option.blood ↗</a></div>

```blood sig
pub fn std.Option.is_some<T: ?Discard>(o: Option<T>) -> bool
```

<div class="ref-item" id="std-Option-take" data-of="std.Option"><a class="ref-name" href="#std-Option-take">std.Option.take</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/option.blood#L65" target="_blank" rel="noopener" title="std.Option.take on GitHub">std/option.blood ↗</a></div>

```blood sig
pub fn std.Option.take<T: std.Storable + ?Discard>(mut o: Option<T>) -> Option<T>
```

Replace `o` with `None` and return its previous value, leaving a linear slot empty.

<div class="ref-item" id="std-Option-unwrap_or" data-of="std.Option"><a class="ref-name" href="#std-Option-unwrap_or">std.Option.unwrap_or</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/option.blood#L30" target="_blank" rel="noopener" title="std.Option.unwrap_or on GitHub">std/option.blood ↗</a></div>

```blood sig
pub fn std.Option.unwrap_or<T>(move o: Option<T>, move fallback: T) -> T
```

The value in `o`, or `fallback` when it is `None`.

<div class="ref-item" id="std-Option-unwrap_or_else" data-of="std.Option"><a class="ref-name" href="#std-Option-unwrap_or_else">std.Option.unwrap_or_else</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/option.blood#L39" target="_blank" rel="noopener" title="std.Option.unwrap_or_else on GitHub">std/option.blood ↗</a></div>

```blood sig
pub fn std.Option.unwrap_or_else<T: ?Discard>(move o: Option<T>, f: || -> T) -> T
```

The value in `o`, or `f()` when it is `None` (`f` runs only when `o` is `None`).

</div>


## Trait implementations

<p class="ref-impls"><code id="std-Default_for_Option">impl&lt;T: ?Discard> std.Default for std.Option&lt;T></code> <code id="std-Eq_for_Option">impl&lt;T: std.Eq> std.Eq for std.Option&lt;T></code> <code id="std-Hash_for_Option">impl&lt;T> Hash for std.Option&lt;T></code> <code id="std-Ord_for_Option">impl&lt;T> Ord for std.Option&lt;T></code> <code id="std-Show_for_Option">impl&lt;T: std.Show + ?Discard> std.Show for std.Option&lt;T></code></p>


## Files

| File | Items |
|---|---|
| [std/option.blood](https://github.com/anomalyco/blood/blob/v0.0.27/std/option.blood) | 7 |
