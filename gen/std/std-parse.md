---
title: std/parse
description: Number and boolean parsing: parse_i64, parse_bool, radix parsing.
---

`std/parse` has 19 public items in blood 0.0.30. Parameters borrow unless the signature says `mut` or `move`. `blood show --docs NAME` prints the same text offline.

<div class="ref-start"></div>

## Functions

<div class="ref-item" id="std-f64_from_parts"><a class="ref-name" href="#std-f64_from_parts">std.f64_from_parts</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/parse/float.blood#L317" target="_blank" rel="noopener" title="std.f64_from_parts on GitHub">std/parse/float.blood ↗</a></div>

```blood sig
pub fn std.f64_from_parts(bytes: [u8], w: u64, exp: i64, sign_bit: u64) -> f64 fails { std.Malformed }
```

The value of scanned digits `w` scaled by `10^exp`: zero, then 128-bit Eisel-Lemire, handing
the literal to `parse_f64_general` when the rounding is inexact. `bytes` is the whole literal
(re-read only on that fallback). Internal to `std`: also called by `std.json.Doc`'s single-pass
number scanner.

<div class="ref-item" id="std-num-digit_value"><a class="ref-name" href="#std-num-digit_value">std.num.digit_value</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/parse.blood#L21" target="_blank" rel="noopener" title="std.num.digit_value on GitHub">std/parse.blood ↗</a></div>

```blood sig
pub fn std.num.digit_value(b: u8) -> u8
```

<div class="ref-item" id="std-num-parse_bool"><a class="ref-name" href="#std-num-parse_bool">std.num.parse_bool</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/parse.blood#L703" target="_blank" rel="noopener" title="std.num.parse_bool on GitHub">std/parse.blood ↗</a></div>

```blood sig
pub fn std.num.parse_bool(s: str) -> bool fails { std.Malformed }
```

`s` as a boolean: strictly `"true"` or `"false"`, case-sensitive. Any other text fails
`Malformed { at: 0 }`.

<div class="ref-item" id="std-num-parse_f32"><a class="ref-name" href="#std-num-parse_f32">std.num.parse_f32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/parse/float.blood#L786" target="_blank" rel="noopener" title="std.num.parse_f32 on GitHub">std/parse/float.blood ↗</a></div>

```blood sig
pub fn std.num.parse_f32(s: str) -> f32 fails { std.Malformed }
```

Parses an `f32` from `s`, delegating zero-copy to `std.num.parse_f32_bytes`.

<div class="ref-item" id="std-num-parse_f32_bytes"><a class="ref-name" href="#std-num-parse_f32_bytes">std.num.parse_f32_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/parse/float.blood#L774" target="_blank" rel="noopener" title="std.num.parse_f32_bytes on GitHub">std/parse/float.blood ↗</a></div>

```blood sig
pub fn std.num.parse_f32_bytes(bytes: [u8]) -> f32 fails { std.Malformed }
```

A decimal number with the same syntax and `Malformed { at }` offsets as `parse_f64_bytes`,
rounded once directly to the nearest `f32` (ties to even), yielding signed infinity or zero out
of range and signed quiet `NaN` for `nan`. Every binary32 midpoint is exact in `f64`, so double
rounding can occur only when the correctly rounded `f64` equals an exact `f32` midpoint; only
that case compares the original decimal against the midpoint via `f32_midpoint_cmp`.

<div class="ref-item" id="std-num-parse_f64"><a class="ref-name" href="#std-num-parse_f64">std.num.parse_f64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/parse/float.blood#L699" target="_blank" rel="noopener" title="std.num.parse_f64 on GitHub">std/parse/float.blood ↗</a></div>

```blood sig
pub fn std.num.parse_f64(s: str) -> f64 fails { std.Malformed }
```

Parses an `f64` from `s`, delegating zero-copy to `std.num.parse_f64_bytes`.

<div class="ref-item" id="std-num-parse_f64_bytes"><a class="ref-name" href="#std-num-parse_f64_bytes">std.num.parse_f64_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/parse/float.blood#L528" target="_blank" rel="noopener" title="std.num.parse_f64_bytes on GitHub">std/parse/float.blood ↗</a></div>

```blood sig
pub fn std.num.parse_f64_bytes(bytes: [u8]) -> f64 fails { std.Malformed }
```

A decimal number: an optional sign, digits with an optional `.` (at least one digit on some
side), then an optional exponent (`e` or `E`, an optional sign, digits); or `inf`, `infinity`
or `nan` in any case. Gives the nearest `f64` (ties to even), an infinity or zero out of
range, and signed quiet `NaN` for `nan`, as in Rust. Uses 128-bit SIMD and SWAR scanning,
exact integer/short-decimal hardware conversion, and 128-bit Eisel-Lemire for `<= 19`
significant digits before falling back to `parse_f64_general`.

<div class="ref-item" id="std-num-parse_i16"><a class="ref-name" href="#std-num-parse_i16">std.num.parse_i16</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/parse.blood#L686" target="_blank" rel="noopener" title="std.num.parse_i16 on GitHub">std/parse.blood ↗</a></div>

```blood sig
pub fn std.num.parse_i16(s: str) -> i16 fails { std.Malformed, std.Overflow }
```

`s` in decimal as an `i16` (`-32768..=32767`), with an optional leading `+` or `-`.

<div class="ref-item" id="std-num-parse_i32"><a class="ref-name" href="#std-num-parse_i32">std.num.parse_i32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/parse.blood#L694" target="_blank" rel="noopener" title="std.num.parse_i32 on GitHub">std/parse.blood ↗</a></div>

```blood sig
pub fn std.num.parse_i32(s: str) -> i32 fails { std.Malformed, std.Overflow }
```

`s` in decimal as an `i32` (`-2147483648..=2147483647`), with an optional leading `+` or `-`.

<div class="ref-item" id="std-num-parse_i64"><a class="ref-name" href="#std-num-parse_i64">std.num.parse_i64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/parse.blood#L631" target="_blank" rel="noopener" title="std.num.parse_i64 on GitHub">std/parse.blood ↗</a></div>

```blood sig
pub fn std.num.parse_i64(s: str) -> i64 fails { std.Malformed, std.Overflow }
```

`s` in decimal, with an optional leading `+` or `-`, delegating zero-copy to
[`std.num.parse_i64_bytes`](std-parse.html#std-num-parse_i64_bytes).

<div class="ref-item" id="std-num-parse_i64_bytes"><a class="ref-name" href="#std-num-parse_i64_bytes">std.num.parse_i64_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/parse.blood#L600" target="_blank" rel="noopener" title="std.num.parse_i64_bytes on GitHub">std/parse.blood ↗</a></div>

```blood sig
pub fn std.num.parse_i64_bytes(bytes: [u8]) -> i64 fails { std.Malformed, std.Overflow }
```

`bytes` in decimal as a whole-slice `i64`, with an optional leading `+` or `-`. No spaces,
`_`, or trailing bytes: trim or slice first. Fails `Malformed { at }` at the first invalid
byte (`bytes.len` when empty or a lone sign) and `Overflow` outside `i64.MIN..=i64.MAX`. For
prefix parsing from a cursor in radix `2..=36`, use [`std.bytes.parse_i64`](std-bytes.html#std-bytes-parse_i64).

<div class="ref-item" id="std-num-parse_i64_radix"><a class="ref-name" href="#std-num-parse_i64_radix">std.num.parse_i64_radix</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/parse.blood#L638" target="_blank" rel="noopener" title="std.num.parse_i64_radix on GitHub">std/parse.blood ↗</a></div>

```blood sig
pub fn std.num.parse_i64_radix(s: str, radix: u8) -> i64 fails { std.Malformed, std.Overflow } requires radix >= 2 && radix <= 36
```

`s` in base `radix` (2 to 36), with an optional leading `+` or `-`:
`parse_i64_radix("-ff", 16)` is `-255`.

<div class="ref-item" id="std-num-parse_i8"><a class="ref-name" href="#std-num-parse_i8">std.num.parse_i8</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/parse.blood#L678" target="_blank" rel="noopener" title="std.num.parse_i8 on GitHub">std/parse.blood ↗</a></div>

```blood sig
pub fn std.num.parse_i8(s: str) -> i8 fails { std.Malformed, std.Overflow }
```

`s` in decimal as an `i8` (`-128..=127`), with an optional leading `+` or `-`.

<div class="ref-item" id="std-num-parse_u16"><a class="ref-name" href="#std-num-parse_u16">std.num.parse_u16</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/parse.blood#L662" target="_blank" rel="noopener" title="std.num.parse_u16 on GitHub">std/parse.blood ↗</a></div>

```blood sig
pub fn std.num.parse_u16(s: str) -> u16 fails { std.Malformed, std.Overflow }
```

`s` in decimal as a `u16` (`0..=65535`), with an optional leading `+`.

<div class="ref-item" id="std-num-parse_u32"><a class="ref-name" href="#std-num-parse_u32">std.num.parse_u32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/parse.blood#L670" target="_blank" rel="noopener" title="std.num.parse_u32 on GitHub">std/parse.blood ↗</a></div>

```blood sig
pub fn std.num.parse_u32(s: str) -> u32 fails { std.Malformed, std.Overflow }
```

`s` in decimal as a `u32` (`0..=4294967295`), with an optional leading `+`.

<div class="ref-item" id="std-num-parse_u64"><a class="ref-name" href="#std-num-parse_u64">std.num.parse_u64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/parse.blood#L504" target="_blank" rel="noopener" title="std.num.parse_u64 on GitHub">std/parse.blood ↗</a></div>

```blood sig
pub fn std.num.parse_u64(s: str) -> u64 fails { std.Malformed, std.Overflow }
```

`s` in decimal, with an optional leading `+`, delegating zero-copy to
[`std.num.parse_u64_bytes`](std-parse.html#std-num-parse_u64_bytes). No spaces or `_`: trim first.

<div class="ref-item" id="std-num-parse_u64_bytes"><a class="ref-name" href="#std-num-parse_u64_bytes">std.num.parse_u64_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/parse.blood#L464" target="_blank" rel="noopener" title="std.num.parse_u64_bytes on GitHub">std/parse.blood ↗</a></div>

```blood sig
pub fn std.num.parse_u64_bytes(bytes: [u8]) -> u64 fails { std.Malformed, std.Overflow }
```

`bytes` in decimal as a whole-slice `u64`, with an optional leading `+` and leading zeros. No
spaces, `_`, or trailing bytes: trim or slice first. Fails `Malformed { at }` at the first
invalid byte (`bytes.len()` when empty or a lone `+`) and `Overflow` above `std.u64.MAX`. When
an input both overflows `std.u64.MAX` and has later invalid bytes (for example after 20
digits), `Overflow` may be reported before `Malformed`. For prefix parsing from a cursor in
radix `2..=36`, use [`std.bytes.parse_u64`](std-bytes.html#std-bytes-parse_u64). Strict RFC 8259 callers should use
[`std.json.Cursor.as_u64`](std-json.html#std-json-Cursor-as_u64) or [`std.Json`](std-json.html#std-Json), since this accepts `+` and leading zeros.

<div class="ref-item" id="std-num-parse_u64_radix"><a class="ref-name" href="#std-num-parse_u64_radix">std.num.parse_u64_radix</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/parse.blood#L329" target="_blank" rel="noopener" title="std.num.parse_u64_radix on GitHub">std/parse.blood ↗</a></div>

```blood sig
pub fn std.num.parse_u64_radix(s: str, radix: u8) -> u64 fails { std.Malformed, std.Overflow } requires radix >= 2 && radix <= 36
```

`s` in base `radix` (2 to 36), with an optional leading `+`: `parse_u64_radix("ff", 16)` is 255.

<div class="ref-item" id="std-num-parse_u8"><a class="ref-name" href="#std-num-parse_u8">std.num.parse_u8</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/parse.blood#L654" target="_blank" rel="noopener" title="std.num.parse_u8 on GitHub">std/parse.blood ↗</a></div>

```blood sig
pub fn std.num.parse_u8(s: str) -> u8 fails { std.Malformed, std.Overflow }
```

`s` in decimal as a `u8` (`0..=255`), with an optional leading `+`.


## Files

| File | Items |
|---|---|
| [std/parse.blood](https://github.com/anomalyco/blood/blob/v0.0.30/std/parse.blood) | 14 |
| [std/parse/float.blood](https://github.com/anomalyco/blood/blob/v0.0.30/std/parse/float.blood) | 5 |
