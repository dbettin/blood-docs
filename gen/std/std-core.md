---
title: std/core
description: The Show trait and min, max, clamp. 4 public items, generated from blood's own signatures and doc comments.
---

Generated with `blood map --sig --docs` from blood 0.0.19. Parameters borrow unless the signature says `mut` or `move`. Look one up offline with `blood show --docs NAME`.

| File | Items |
|---|---|
| [std/core.blood](#std-core-blood) | 4 |

## std/core.blood

<p class="ref-kind">Traits</p>

<div class="ref-item" id="std-Show"><a class="ref-name" href="#std-Show">std.Show</a></div>

```blood sig
pub trait std.Show
```

Text for people: `show` appends `x` to `s`.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-num-clamp"><a class="ref-name" href="#std-num-clamp">std.num.clamp</a></div>

```blood sig
pub fn std.num.clamp<T: std.Ord>(move x: T, move lo: T, move hi: T) -> T
```

`lo` when `x` orders before it, else `hi` when `x` orders after that, else `x`: `std.num.clamp<u64>(7, 1, 5)` is `5`.

<div class="ref-item" id="std-num-max"><a class="ref-name" href="#std-num-max">std.num.max</a></div>

```blood sig
pub fn std.num.max<T: std.Ord>(move a: T, move b: T) -> T
```

The larger of `a` and `b`; `a` when they are equal.

<div class="ref-item" id="std-num-min"><a class="ref-name" href="#std-num-min">std.num.min</a></div>

```blood sig
pub fn std.num.min<T: std.Ord>(move a: T, move b: T) -> T
```

The smaller of `a` and `b`; `a` when they are equal: `std.num.min<str>("b", "a")` is `"a"`.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code>std.Show for bool</code> <code>std.Show for f32</code> <code>std.Show for f64</code> <code>std.Show for i16</code> <code>std.Show for i32</code> <code>std.Show for i64</code> <code>std.Show for i8</code> <code>std.Show for str</code> <code>std.Show for u16</code> <code>std.Show for u32</code> <code>std.Show for u64</code> <code>std.Show for u8</code> <code>std.Show for ()</code></p>

