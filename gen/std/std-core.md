---
title: std/core
description: The Show trait and min, max, clamp.
---

`std/core` has 5 public items in blood 0.0.26. Parameters borrow unless the signature says `mut` or `move`. `blood show --docs NAME` prints the same text offline.

<div class="ref-start"></div>

## Traits

<div class="ref-item" id="std-Show"><a class="ref-name" href="#std-Show">std.Show</a><a class="ref-of" href="#of-std-Show">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/core.blood#L11" target="_blank" rel="noopener" title="std.Show on GitHub">std/core.blood ↗</a></div>

```blood sig
pub trait std.Show
```

Text for people: `show` appends `x` to `s`. A format string literal is the short form and
lowers to these calls: `"tok: $path: $bad\n"` builds one `str` by showing each hole onto
one buffer, and a literal with no hole is just text (`std.text.show` makes a fresh one).
`@derive(std.Show)` writes `P { x: 1, y: 2 }` for a struct and `Shape.Circle { r: 1 }`
for an enum, each field through its own `Show`, or through the function a field names with
`@std.Show(show: f)` (`fn f(x: <field type>, mut s: str)`).

<div class="ref-members" id="of-std-Show">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-Show-show" data-of="std.Show"><a class="ref-name" href="#std-Show-show">std.Show.show</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/core.blood#L12" target="_blank" rel="noopener" title="std.Show.show on GitHub">std/core.blood ↗</a></div>

```blood sig
fn std.Show.show(x: Self, mut s: str)
```

</div>


## Functions

<div class="ref-item" id="std-num-clamp"><a class="ref-name" href="#std-num-clamp">std.num.clamp</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/core.blood#L107" target="_blank" rel="noopener" title="std.num.clamp on GitHub">std/core.blood ↗</a></div>

```blood sig
pub fn std.num.clamp<T: std.Ord>(move x: T, move lo: T, move hi: T) -> T
```

`lo` when `x` orders before it, else `hi` when `x` orders after that, else `x`:
`std.num.clamp<u64>(7, 1, 5)` is `5`. `lo` and `hi` must be ordered and `lo` must not order
after `hi`; a float NaN `x` stays.

<div class="ref-item" id="std-num-max"><a class="ref-name" href="#std-num-max">std.num.max</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/core.blood#L82" target="_blank" rel="noopener" title="std.num.max on GitHub">std/core.blood ↗</a></div>

```blood sig
pub fn std.num.max<T: std.Ord>(move a: T, move b: T) -> T
```

The larger of `a` and `b`; `a` when they are equal. A float NaN on either side gives the
other operand. For signed zeros, `std.Ord.cmp` treats `+0.0` and `-0.0` as equal so `a` is
returned (`std.num.max<f64>(-0.0, +0.0)` is `-0.0`); use `std.f32.max` / `std.f64.max`
for IEEE-754 `maximumNumber` (`+0.0`).

<div class="ref-item" id="std-num-min"><a class="ref-name" href="#std-num-min">std.num.min</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/core.blood#L64" target="_blank" rel="noopener" title="std.num.min on GitHub">std/core.blood ↗</a></div>

```blood sig
pub fn std.num.min<T: std.Ord>(move a: T, move b: T) -> T
```

The smaller of `a` and `b`; `a` when they are equal: `std.num.min<str>("b", "a")` is `"a"`.
A float NaN on either side gives the other operand. For signed zeros, `std.Ord.cmp` treats
`+0.0` and `-0.0` as equal so `a` is returned (`std.num.min<f64>(+0.0, -0.0)` is `+0.0`);
use `std.f32.min` / `std.f64.min` for IEEE-754 `minimumNumber` (`-0.0`).


## Trait implementations

<p class="ref-impls"><code id="std-Show_for_bool">std.Show for bool</code> <code id="std-Show_for_f32">std.Show for f32</code> <code id="std-Show_for_f64">std.Show for f64</code> <code id="std-Show_for_i16">std.Show for i16</code> <code id="std-Show_for_i32">std.Show for i32</code> <code id="std-Show_for_i64">std.Show for i64</code> <code id="std-Show_for_i8">std.Show for i8</code> <code id="std-Show_for_str">std.Show for str</code> <code id="std-Show_for_u16">std.Show for u16</code> <code id="std-Show_for_u32">std.Show for u32</code> <code id="std-Show_for_u64">std.Show for u64</code> <code id="std-Show_for_u8">std.Show for u8</code> <code id="std-Show_for_unit">std.Show for ()</code></p>


## Files

| File | Items |
|---|---|
| [std/core.blood](https://github.com/anomalyco/blood/blob/v0.0.26/std/core.blood) | 5 |
