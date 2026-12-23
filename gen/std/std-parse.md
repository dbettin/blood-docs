---
title: std/parse
description: Number and boolean parsing: parse_i64, parse_bool, radix parsing. 18 public items, generated from blood's own signatures and doc comments.
---

Generated with `blood map --sig --docs` from blood 0.0.19. Parameters borrow unless the signature says `mut` or `move`. Look one up offline with `blood show --docs NAME`.

| File | Items |
|---|---|
| [std/parse.blood](#std-parse-blood) | 13 |
| [std/parse/float.blood](#std-parse-float-blood) | 5 |

## std/parse.blood

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-num-digit_value"><a class="ref-name" href="#std-num-digit_value">std.num.digit_value</a></div>

```blood sig
pub fn std.num.digit_value(b: u8) -> u8
```

<div class="ref-item" id="std-num-parse_bool"><a class="ref-name" href="#std-num-parse_bool">std.num.parse_bool</a></div>

```blood sig
pub fn std.num.parse_bool(s: str) -> bool fails { std.Malformed }
```

`s` as a boolean: strictly `"true"` or `"false"`, case-sensitive.

<div class="ref-item" id="std-num-parse_i16"><a class="ref-name" href="#std-num-parse_i16">std.num.parse_i16</a></div>

```blood sig
pub fn std.num.parse_i16(s: str) -> i16 fails { std.Malformed, std.Overflow }
```

`s` in decimal as an `i16` (`-32768..=32767`), with an optional leading `+` or `-`.

<div class="ref-item" id="std-num-parse_i32"><a class="ref-name" href="#std-num-parse_i32">std.num.parse_i32</a></div>

```blood sig
pub fn std.num.parse_i32(s: str) -> i32 fails { std.Malformed, std.Overflow }
```

`s` in decimal as an `i32` (`-2147483648..=2147483647`), with an optional leading `+` or `-`.

<div class="ref-item" id="std-num-parse_i64"><a class="ref-name" href="#std-num-parse_i64">std.num.parse_i64</a></div>

```blood sig
pub fn std.num.parse_i64(s: str) -> i64 fails { std.Malformed, std.Overflow }
```

`s` in decimal, with an optional leading `+` or `-`, delegating zero-copy to [`std.num.parse_i64_bytes`](std-parse.html#std-num-parse_i64_bytes).

<div class="ref-item" id="std-num-parse_i64_bytes"><a class="ref-name" href="#std-num-parse_i64_bytes">std.num.parse_i64_bytes</a></div>

```blood sig
pub fn std.num.parse_i64_bytes(bytes: [u8]) -> i64 fails { std.Malformed, std.Overflow }
```

`bytes` in decimal as a whole-slice `i64`, with an optional leading `+` or `-`.

<div class="ref-item" id="std-num-parse_i64_radix"><a class="ref-name" href="#std-num-parse_i64_radix">std.num.parse_i64_radix</a></div>

```blood sig
pub fn std.num.parse_i64_radix(s: str, radix: u8) -> i64 fails { std.Malformed, std.Overflow } requires radix >= 2 && radix <= 36
```

`s` in base `radix` (2 to 36), with an optional leading `+` or `-`: `parse_i64_radix("-ff", 16)` is `-255`.

<div class="ref-item" id="std-num-parse_i8"><a class="ref-name" href="#std-num-parse_i8">std.num.parse_i8</a></div>

```blood sig
pub fn std.num.parse_i8(s: str) -> i8 fails { std.Malformed, std.Overflow }
```

`s` in decimal as an `i8` (`-128..=127`), with an optional leading `+` or `-`.

<div class="ref-item" id="std-num-parse_u16"><a class="ref-name" href="#std-num-parse_u16">std.num.parse_u16</a></div>

```blood sig
pub fn std.num.parse_u16(s: str) -> u16 fails { std.Malformed, std.Overflow }
```

`s` in decimal as a `u16` (`0..=65535`), with an optional leading `+`.

<div class="ref-item" id="std-num-parse_u32"><a class="ref-name" href="#std-num-parse_u32">std.num.parse_u32</a></div>

```blood sig
pub fn std.num.parse_u32(s: str) -> u32 fails { std.Malformed, std.Overflow }
```

`s` in decimal as a `u32` (`0..=4294967295`), with an optional leading `+`.

<div class="ref-item" id="std-num-parse_u64"><a class="ref-name" href="#std-num-parse_u64">std.num.parse_u64</a></div>

```blood sig
pub fn std.num.parse_u64(s: str) -> u64 fails { std.Malformed, std.Overflow }
```

`s` in decimal, with an optional leading `+`.

<div class="ref-item" id="std-num-parse_u64_radix"><a class="ref-name" href="#std-num-parse_u64_radix">std.num.parse_u64_radix</a></div>

```blood sig
pub fn std.num.parse_u64_radix(s: str, radix: u8) -> u64 fails { std.Malformed, std.Overflow } requires radix >= 2 && radix <= 36
```

`s` in base `radix` (2 to 36), with an optional leading `+`: `parse_u64_radix("ff", 16)` is 255.

<div class="ref-item" id="std-num-parse_u8"><a class="ref-name" href="#std-num-parse_u8">std.num.parse_u8</a></div>

```blood sig
pub fn std.num.parse_u8(s: str) -> u8 fails { std.Malformed, std.Overflow }
```

`s` in decimal as a `u8` (`0..=255`), with an optional leading `+`.


## std/parse/float.blood

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-f64_from_parts"><a class="ref-name" href="#std-f64_from_parts">std.f64_from_parts</a></div>

```blood sig
fn std.f64_from_parts(bytes: [u8], w: u64, exp: i64, sign_bit: u64) -> f64 fails { std.Malformed }
```

The value of scanned digits `w` scaled by `10^exp`: zero, then 128-bit Eisel-Lemire, handing the literal to `parse_f64_general` when the rounding is inexact.

<div class="ref-item" id="std-num-parse_f32"><a class="ref-name" href="#std-num-parse_f32">std.num.parse_f32</a></div>

```blood sig
pub fn std.num.parse_f32(s: str) -> f32 fails { std.Malformed }
```

Parses an `f32` from `s`, delegating zero-copy to `std.num.parse_f32_bytes`.

<div class="ref-item" id="std-num-parse_f32_bytes"><a class="ref-name" href="#std-num-parse_f32_bytes">std.num.parse_f32_bytes</a></div>

```blood sig
pub fn std.num.parse_f32_bytes(bytes: [u8]) -> f32 fails { std.Malformed }
```

A decimal number with the same syntax and `Malformed { at }` offsets as `parse_f64_bytes`, rounded once directly to the nearest `f32` (ties to even), yielding signed infinity or zero out of range and quiet `NaN` for `nan`.

<div class="ref-item" id="std-num-parse_f64"><a class="ref-name" href="#std-num-parse_f64">std.num.parse_f64</a></div>

```blood sig
pub fn std.num.parse_f64(s: str) -> f64 fails { std.Malformed }
```

Parses an `f64` from `s`, delegating zero-copy to `std.num.parse_f64_bytes`.

<div class="ref-item" id="std-num-parse_f64_bytes"><a class="ref-name" href="#std-num-parse_f64_bytes">std.num.parse_f64_bytes</a></div>

```blood sig
pub fn std.num.parse_f64_bytes(bytes: [u8]) -> f64 fails { std.Malformed }
```

A decimal number: an optional sign, digits with an optional `.` (at least one digit on some side), then an optional exponent (`e` or `E`, an optional sign, digits); or `inf`, `infinity` or `nan` in any case.

