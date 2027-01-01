---
title: std/bits
description: Bit tricks on integers: counts, rotations, masks.
---

`std/bits` has 64 public items in blood 0.0.30. Parameters borrow unless the signature says `mut` or `move`. `blood show --docs NAME` prints the same text offline.

<div class="ref-start"></div>

## Structs

<div class="ref-item" id="std-u16-Wide"><a class="ref-name" href="#std-u16-Wide">std.u16.Wide</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/bits.blood#L43" target="_blank" rel="noopener" title="std.u16.Wide on GitHub">std/bits.blood ↗</a></div>

```blood sig
pub struct std.u16.Wide { hi: u16, lo: u16 }
```

<div class="ref-item" id="std-u32-Wide"><a class="ref-name" href="#std-u32-Wide">std.u32.Wide</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/bits.blood#L49" target="_blank" rel="noopener" title="std.u32.Wide on GitHub">std/bits.blood ↗</a></div>

```blood sig
pub struct std.u32.Wide { hi: u32, lo: u32 }
```

<div class="ref-item" id="std-u64-Wide"><a class="ref-name" href="#std-u64-Wide">std.u64.Wide</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/bits.blood#L57" target="_blank" rel="noopener" title="std.u64.Wide on GitHub">std/bits.blood ↗</a></div>

```blood sig
pub struct std.u64.Wide { hi: u64, lo: u64 }
```

A `u64`×`u64` product split into its high and low halves: `hi * 2^64 + lo` is the exact
product, the closest the language has to a `u128`.

<div class="ref-item" id="std-u8-Wide"><a class="ref-name" href="#std-u8-Wide">std.u8.Wide</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/bits.blood#L37" target="_blank" rel="noopener" title="std.u8.Wide on GitHub">std/bits.blood ↗</a></div>

```blood sig
pub struct std.u8.Wide { hi: u8, lo: u8 }
```


## Methods

<p class="ref-owner" id="of-std-i16">std.i16</p>

<div class="ref-item" id="std-i16-reverse_bits"><a class="ref-name" href="#std-i16-reverse_bits">std.i16.reverse_bits</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/bits.blood#L224" target="_blank" rel="noopener" title="std.i16.reverse_bits on GitHub">std/bits.blood ↗</a></div>

```blood sig
pub fn std.i16.reverse_bits(x: i16) -> i16
```

<div class="ref-item" id="std-i16-rotate_left"><a class="ref-name" href="#std-i16-rotate_left">std.i16.rotate_left</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/bits.blood#L252" target="_blank" rel="noopener" title="std.i16.rotate_left on GitHub">std/bits.blood ↗</a></div>

```blood sig
pub fn std.i16.rotate_left(x: i16, n: i16) -> i16
```

<div class="ref-item" id="std-i16-rotate_right"><a class="ref-name" href="#std-i16-rotate_right">std.i16.rotate_right</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/bits.blood#L241" target="_blank" rel="noopener" title="std.i16.rotate_right on GitHub">std/bits.blood ↗</a></div>

```blood sig
pub fn std.i16.rotate_right(x: i16, n: i16) -> i16
```

<p class="ref-owner" id="of-std-i32">std.i32</p>

<div class="ref-item" id="std-i32-reverse_bits"><a class="ref-name" href="#std-i32-reverse_bits">std.i32.reverse_bits</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/bits.blood#L228" target="_blank" rel="noopener" title="std.i32.reverse_bits on GitHub">std/bits.blood ↗</a></div>

```blood sig
pub fn std.i32.reverse_bits(x: i32) -> i32
```

<div class="ref-item" id="std-i32-rotate_left"><a class="ref-name" href="#std-i32-rotate_left">std.i32.rotate_left</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/bits.blood#L253" target="_blank" rel="noopener" title="std.i32.rotate_left on GitHub">std/bits.blood ↗</a></div>

```blood sig
pub fn std.i32.rotate_left(x: i32, n: i32) -> i32
```

<div class="ref-item" id="std-i32-rotate_right"><a class="ref-name" href="#std-i32-rotate_right">std.i32.rotate_right</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/bits.blood#L242" target="_blank" rel="noopener" title="std.i32.rotate_right on GitHub">std/bits.blood ↗</a></div>

```blood sig
pub fn std.i32.rotate_right(x: i32, n: i32) -> i32
```

<p class="ref-owner" id="of-std-i64">std.i64</p>

<div class="ref-item" id="std-i64-reverse_bits"><a class="ref-name" href="#std-i64-reverse_bits">std.i64.reverse_bits</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/bits.blood#L232" target="_blank" rel="noopener" title="std.i64.reverse_bits on GitHub">std/bits.blood ↗</a></div>

```blood sig
pub fn std.i64.reverse_bits(x: i64) -> i64
```

<div class="ref-item" id="std-i64-rotate_left"><a class="ref-name" href="#std-i64-rotate_left">std.i64.rotate_left</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/bits.blood#L254" target="_blank" rel="noopener" title="std.i64.rotate_left on GitHub">std/bits.blood ↗</a></div>

```blood sig
pub fn std.i64.rotate_left(x: i64, n: i64) -> i64
```

<div class="ref-item" id="std-i64-rotate_right"><a class="ref-name" href="#std-i64-rotate_right">std.i64.rotate_right</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/bits.blood#L243" target="_blank" rel="noopener" title="std.i64.rotate_right on GitHub">std/bits.blood ↗</a></div>

```blood sig
pub fn std.i64.rotate_right(x: i64, n: i64) -> i64
```

<p class="ref-owner" id="of-std-i8">std.i8</p>

<div class="ref-item" id="std-i8-reverse_bits"><a class="ref-name" href="#std-i8-reverse_bits">std.i8.reverse_bits</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/bits.blood#L220" target="_blank" rel="noopener" title="std.i8.reverse_bits on GitHub">std/bits.blood ↗</a></div>

```blood sig
pub fn std.i8.reverse_bits(x: i8) -> i8
```

<div class="ref-item" id="std-i8-rotate_left"><a class="ref-name" href="#std-i8-rotate_left">std.i8.rotate_left</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/bits.blood#L251" target="_blank" rel="noopener" title="std.i8.rotate_left on GitHub">std/bits.blood ↗</a></div>

```blood sig
pub fn std.i8.rotate_left(x: i8, n: i8) -> i8
```

<div class="ref-item" id="std-i8-rotate_right"><a class="ref-name" href="#std-i8-rotate_right">std.i8.rotate_right</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/bits.blood#L240" target="_blank" rel="noopener" title="std.i8.rotate_right on GitHub">std/bits.blood ↗</a></div>

```blood sig
pub fn std.i8.rotate_right(x: i8, n: i8) -> i8
```

<p class="ref-owner" id="of-std-u16">std.u16</p>

<div class="ref-item" id="std-u16-leading_zeros"><a class="ref-name" href="#std-u16-leading_zeros">std.u16.leading_zeros</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/bits.blood#L166" target="_blank" rel="noopener" title="std.u16.leading_zeros on GitHub">std/bits.blood ↗</a></div>

```blood sig
pub fn std.u16.leading_zeros(x: u16) -> u16
```

<div class="ref-item" id="std-u16-mul_hi"><a class="ref-name" href="#std-u16-mul_hi">std.u16.mul_hi</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/bits.blood#L64" target="_blank" rel="noopener" title="std.u16.mul_hi on GitHub">std/bits.blood ↗</a></div>

```blood sig
pub fn std.u16.mul_hi(lhs: u16, rhs: u16) -> u16
```

<div class="ref-item" id="std-u16-mul_wide"><a class="ref-name" href="#std-u16-mul_wide">std.u16.mul_wide</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/bits.blood#L72" target="_blank" rel="noopener" title="std.u16.mul_wide on GitHub">std/bits.blood ↗</a></div>

```blood sig
pub fn std.u16.mul_wide(lhs: u16, rhs: u16) -> std.u16.Wide
```

<div class="ref-item" id="std-u16-popcount"><a class="ref-name" href="#std-u16-popcount">std.u16.popcount</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/bits.blood#L171" target="_blank" rel="noopener" title="std.u16.popcount on GitHub">std/bits.blood ↗</a></div>

```blood sig
pub fn std.u16.popcount(x: u16) -> u16
```

<div class="ref-item" id="std-u16-reverse_bits"><a class="ref-name" href="#std-u16-reverse_bits">std.u16.reverse_bits</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/bits.blood#L193" target="_blank" rel="noopener" title="std.u16.reverse_bits on GitHub">std/bits.blood ↗</a></div>

```blood sig
pub fn std.u16.reverse_bits(x: u16) -> u16
```

<div class="ref-item" id="std-u16-rotate_left"><a class="ref-name" href="#std-u16-rotate_left">std.u16.rotate_left</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/bits.blood#L248" target="_blank" rel="noopener" title="std.u16.rotate_left on GitHub">std/bits.blood ↗</a></div>

```blood sig
pub fn std.u16.rotate_left(x: u16, n: u16) -> u16
```

<div class="ref-item" id="std-u16-rotate_right"><a class="ref-name" href="#std-u16-rotate_right">std.u16.rotate_right</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/bits.blood#L237" target="_blank" rel="noopener" title="std.u16.rotate_right on GitHub">std/bits.blood ↗</a></div>

```blood sig
pub fn std.u16.rotate_right(x: u16, n: u16) -> u16
```

<div class="ref-item" id="std-u16-swap_bytes"><a class="ref-name" href="#std-u16-swap_bytes">std.u16.swap_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/bits.blood#L176" target="_blank" rel="noopener" title="std.u16.swap_bytes on GitHub">std/bits.blood ↗</a></div>

```blood sig
pub fn std.u16.swap_bytes(x: u16) -> u16
```

<div class="ref-item" id="std-u16-trailing_zeros"><a class="ref-name" href="#std-u16-trailing_zeros">std.u16.trailing_zeros</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/bits.blood#L160" target="_blank" rel="noopener" title="std.u16.trailing_zeros on GitHub">std/bits.blood ↗</a></div>

```blood sig
pub fn std.u16.trailing_zeros(x: u16) -> u16
```

<p class="ref-owner" id="of-std-u32">std.u32</p>

<div class="ref-item" id="std-u32-compress_bits"><a class="ref-name" href="#std-u32-compress_bits">std.u32.compress_bits</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/bits.blood#L298" target="_blank" rel="noopener" title="std.u32.compress_bits on GitHub">std/bits.blood ↗</a></div>

```blood sig
pub fn std.u32.compress_bits(x: u32, mask: u32) -> u32
```

Parallel bit extract (`pext` / `bext`): packs the bits of `x` where `mask` is set into the
lowest `mask.popcount()` bits in order, zeroing the remaining high bits. Uses x86-64 `pext`
when `bmi2` is enabled, else a portable fallback.

<div class="ref-item" id="std-u32-expand_bits"><a class="ref-name" href="#std-u32-expand_bits">std.u32.expand_bits</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/bits.blood#L305" target="_blank" rel="noopener" title="std.u32.expand_bits on GitHub">std/bits.blood ↗</a></div>

```blood sig
pub fn std.u32.expand_bits(x: u32, mask: u32) -> u32
```

Parallel bit deposit (`pdep` / `bdep`): scatters the lowest `mask.popcount()` bits of `x` in
order into the positions where `mask` is set, zeroing all other bits. Uses x86-64 `pdep` when
`bmi2` is enabled, else a portable fallback.

<div class="ref-item" id="std-u32-leading_zeros"><a class="ref-name" href="#std-u32-leading_zeros">std.u32.leading_zeros</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/bits.blood#L167" target="_blank" rel="noopener" title="std.u32.leading_zeros on GitHub">std/bits.blood ↗</a></div>

```blood sig
pub fn std.u32.leading_zeros(x: u32) -> u32
```

<div class="ref-item" id="std-u32-mul_hi"><a class="ref-name" href="#std-u32-mul_hi">std.u32.mul_hi</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/bits.blood#L65" target="_blank" rel="noopener" title="std.u32.mul_hi on GitHub">std/bits.blood ↗</a></div>

```blood sig
pub fn std.u32.mul_hi(lhs: u32, rhs: u32) -> u32
```

<div class="ref-item" id="std-u32-mul_wide"><a class="ref-name" href="#std-u32-mul_wide">std.u32.mul_wide</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/bits.blood#L76" target="_blank" rel="noopener" title="std.u32.mul_wide on GitHub">std/bits.blood ↗</a></div>

```blood sig
pub fn std.u32.mul_wide(lhs: u32, rhs: u32) -> std.u32.Wide
```

<div class="ref-item" id="std-u32-popcount"><a class="ref-name" href="#std-u32-popcount">std.u32.popcount</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/bits.blood#L172" target="_blank" rel="noopener" title="std.u32.popcount on GitHub">std/bits.blood ↗</a></div>

```blood sig
pub fn std.u32.popcount(x: u32) -> u32
```

<div class="ref-item" id="std-u32-reverse_bits"><a class="ref-name" href="#std-u32-reverse_bits">std.u32.reverse_bits</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/bits.blood#L202" target="_blank" rel="noopener" title="std.u32.reverse_bits on GitHub">std/bits.blood ↗</a></div>

```blood sig
pub fn std.u32.reverse_bits(x: u32) -> u32
```

<div class="ref-item" id="std-u32-rotate_left"><a class="ref-name" href="#std-u32-rotate_left">std.u32.rotate_left</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/bits.blood#L249" target="_blank" rel="noopener" title="std.u32.rotate_left on GitHub">std/bits.blood ↗</a></div>

```blood sig
pub fn std.u32.rotate_left(x: u32, n: u32) -> u32
```

<div class="ref-item" id="std-u32-rotate_right"><a class="ref-name" href="#std-u32-rotate_right">std.u32.rotate_right</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/bits.blood#L238" target="_blank" rel="noopener" title="std.u32.rotate_right on GitHub">std/bits.blood ↗</a></div>

```blood sig
pub fn std.u32.rotate_right(x: u32, n: u32) -> u32
```

<div class="ref-item" id="std-u32-swap_bytes"><a class="ref-name" href="#std-u32-swap_bytes">std.u32.swap_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/bits.blood#L177" target="_blank" rel="noopener" title="std.u32.swap_bytes on GitHub">std/bits.blood ↗</a></div>

```blood sig
pub fn std.u32.swap_bytes(x: u32) -> u32
```

<div class="ref-item" id="std-u32-trailing_zeros"><a class="ref-name" href="#std-u32-trailing_zeros">std.u32.trailing_zeros</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/bits.blood#L161" target="_blank" rel="noopener" title="std.u32.trailing_zeros on GitHub">std/bits.blood ↗</a></div>

```blood sig
pub fn std.u32.trailing_zeros(x: u32) -> u32
```

<p class="ref-owner" id="of-std-u64">std.u64</p>

<div class="ref-item" id="std-u64-add_carry"><a class="ref-name" href="#std-u64-add_carry">std.u64.add_carry</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/bits.blood#L143" target="_blank" rel="noopener" title="std.u64.add_carry on GitHub">std/bits.blood ↗</a></div>

```blood sig
pub fn std.u64.add_carry(a: u64, b: u64, carry: u64) -> (u64, u64)
```

Adds `a`, `b`, and an incoming carry (`0` when `carry == 0`, else `1`), returning
`(low_sum, carry_out)` where `carry_out` is always `0` or `1`.

<div class="ref-item" id="std-u64-bit"><a class="ref-name" href="#std-u64-bit">std.u64.bit</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/bits.blood#L267" target="_blank" rel="noopener" title="std.u64.bit on GitHub">std/bits.blood ↗</a></div>

```blood sig
pub fn std.u64.bit(x: u64, i: u64) -> bool requires i < 64
```

Whether bit `i` (`0..64`, least significant 0) of `x` is set.

<div class="ref-item" id="std-u64-clear_lowest"><a class="ref-name" href="#std-u64-clear_lowest">std.u64.clear_lowest</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/bits.blood#L273" target="_blank" rel="noopener" title="std.u64.clear_lowest on GitHub">std/bits.blood ↗</a></div>

```blood sig
pub fn std.u64.clear_lowest(x: u64) -> u64
```

`x` with its lowest set bit cleared (`blsr`); 0 stays 0, and needs no `@overflow(wrap)`.

<div class="ref-item" id="std-u64-clmul"><a class="ref-name" href="#std-u64-clmul">std.u64.clmul</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/bits.blood#L286" target="_blank" rel="noopener" title="std.u64.clmul on GitHub">std/bits.blood ↗</a></div>

```blood sig
pub fn std.u64.clmul(lhs: u64, rhs: u64) -> u64
```

The low 64 bits of the carry-less (GF(2)) product of `lhs` and `rhs`: partial products
combine with XOR instead of add. One `pclmulqdq` or `pmull` where the target has it, a
portable loop otherwise; CRC, GHASH, and quote-parity masks build on it.

<div class="ref-item" id="std-u64-compress_bits"><a class="ref-name" href="#std-u64-compress_bits">std.u64.compress_bits</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/bits.blood#L300" target="_blank" rel="noopener" title="std.u64.compress_bits on GitHub">std/bits.blood ↗</a></div>

```blood sig
pub fn std.u64.compress_bits(x: u64, mask: u64) -> u64
```

64-bit parallel bit extract (`pext` / `bext`); see [`std.u32.compress_bits`](std-bits.html#std-u32-compress_bits).

<div class="ref-item" id="std-u64-div_rem_wide"><a class="ref-name" href="#std-u64-div_rem_wide">std.u64.div_rem_wide</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/bits.blood#L89" target="_blank" rel="noopener" title="std.u64.div_rem_wide on GitHub">std/bits.blood ↗</a></div>

```blood sig
pub fn std.u64.div_rem_wide(w: std.u64.Wide, d: u64) -> (u64, u64) fails { std.DivByZero, std.Overflow }
```

Exact `(quotient, remainder)` of `(w.hi * 2^64 + w.lo) / d`, failing `std.DivByZero` when
`d == 0` and `std.Overflow` when `w.hi >= d` (quotient would not fit in `u64`).
For a full 128-bit quotient when `w.hi >= d`, divide the high half first:
`let (q_hi, r_hi) = (w.hi / d, w.hi % d)` then `std.u64.div_rem_wide(std.u64.Wide { hi: r_hi, lo: w.lo }, d)?`.

<div class="ref-item" id="std-u64-expand_bits"><a class="ref-name" href="#std-u64-expand_bits">std.u64.expand_bits</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/bits.blood#L307" target="_blank" rel="noopener" title="std.u64.expand_bits on GitHub">std/bits.blood ↗</a></div>

```blood sig
pub fn std.u64.expand_bits(x: u64, mask: u64) -> u64
```

64-bit parallel bit deposit (`pdep` / `bdep`); see [`std.u32.expand_bits`](std-bits.html#std-u32-expand_bits).

<div class="ref-item" id="std-u64-leading_zeros"><a class="ref-name" href="#std-u64-leading_zeros">std.u64.leading_zeros</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/bits.blood#L168" target="_blank" rel="noopener" title="std.u64.leading_zeros on GitHub">std/bits.blood ↗</a></div>

```blood sig
pub fn std.u64.leading_zeros(x: u64) -> u64
```

<div class="ref-item" id="std-u64-mask_below"><a class="ref-name" href="#std-u64-mask_below">std.u64.mask_below</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/bits.blood#L279" target="_blank" rel="noopener" title="std.u64.mask_below on GitHub">std/bits.blood ↗</a></div>

```blood sig
pub fn std.u64.mask_below(n: u64) -> u64
```

A mask with bits `0..n` set, or all 64 bits when `n >= 64`.

<div class="ref-item" id="std-u64-mul_hi"><a class="ref-name" href="#std-u64-mul_hi">std.u64.mul_hi</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/bits.blood#L66" target="_blank" rel="noopener" title="std.u64.mul_hi on GitHub">std/bits.blood ↗</a></div>

```blood sig
pub fn std.u64.mul_hi(lhs: u64, rhs: u64) -> u64
```

<div class="ref-item" id="std-u64-mul_wide"><a class="ref-name" href="#std-u64-mul_wide">std.u64.mul_wide</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/bits.blood#L80" target="_blank" rel="noopener" title="std.u64.mul_wide on GitHub">std/bits.blood ↗</a></div>

```blood sig
pub fn std.u64.mul_wide(lhs: u64, rhs: u64) -> std.u64.Wide
```

<div class="ref-item" id="std-u64-popcount"><a class="ref-name" href="#std-u64-popcount">std.u64.popcount</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/bits.blood#L173" target="_blank" rel="noopener" title="std.u64.popcount on GitHub">std/bits.blood ↗</a></div>

```blood sig
pub fn std.u64.popcount(x: u64) -> u64
```

<div class="ref-item" id="std-u64-prefix_xor"><a class="ref-name" href="#std-u64-prefix_xor">std.u64.prefix_xor</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/bits.blood#L291" target="_blank" rel="noopener" title="std.u64.prefix_xor on GitHub">std/bits.blood ↗</a></div>

```blood sig
pub fn std.u64.prefix_xor(x: u64) -> u64
```

Cumulative XOR parity across bits `0..64`: bit `i` is the parity of bits `0..=i` in `x`,
turning paired delimiter bits (such as quote masks) into interior region masks.

<div class="ref-item" id="std-u64-reverse_bits"><a class="ref-name" href="#std-u64-reverse_bits">std.u64.reverse_bits</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/bits.blood#L211" target="_blank" rel="noopener" title="std.u64.reverse_bits on GitHub">std/bits.blood ↗</a></div>

```blood sig
pub fn std.u64.reverse_bits(x: u64) -> u64
```

<div class="ref-item" id="std-u64-rotate_left"><a class="ref-name" href="#std-u64-rotate_left">std.u64.rotate_left</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/bits.blood#L250" target="_blank" rel="noopener" title="std.u64.rotate_left on GitHub">std/bits.blood ↗</a></div>

```blood sig
pub fn std.u64.rotate_left(x: u64, n: u64) -> u64
```

<div class="ref-item" id="std-u64-rotate_right"><a class="ref-name" href="#std-u64-rotate_right">std.u64.rotate_right</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/bits.blood#L239" target="_blank" rel="noopener" title="std.u64.rotate_right on GitHub">std/bits.blood ↗</a></div>

```blood sig
pub fn std.u64.rotate_right(x: u64, n: u64) -> u64
```

<div class="ref-item" id="std-u64-sub_borrow"><a class="ref-name" href="#std-u64-sub_borrow">std.u64.sub_borrow</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/bits.blood#L152" target="_blank" rel="noopener" title="std.u64.sub_borrow on GitHub">std/bits.blood ↗</a></div>

```blood sig
pub fn std.u64.sub_borrow(a: u64, b: u64, borrow: u64) -> (u64, u64)
```

Subtracts `b` and an incoming borrow (`0` when `borrow == 0`, else `1`) from `a`, returning
`(low_diff, borrow_out)` where `borrow_out` is always `0` or `1`.

<div class="ref-item" id="std-u64-swap_bytes"><a class="ref-name" href="#std-u64-swap_bytes">std.u64.swap_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/bits.blood#L178" target="_blank" rel="noopener" title="std.u64.swap_bytes on GitHub">std/bits.blood ↗</a></div>

```blood sig
pub fn std.u64.swap_bytes(x: u64) -> u64
```

<div class="ref-item" id="std-u64-trailing_zeros"><a class="ref-name" href="#std-u64-trailing_zeros">std.u64.trailing_zeros</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/bits.blood#L162" target="_blank" rel="noopener" title="std.u64.trailing_zeros on GitHub">std/bits.blood ↗</a></div>

```blood sig
pub fn std.u64.trailing_zeros(x: u64) -> u64
```

<p class="ref-owner" id="of-std-u8">std.u8</p>

<div class="ref-item" id="std-u8-leading_zeros"><a class="ref-name" href="#std-u8-leading_zeros">std.u8.leading_zeros</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/bits.blood#L165" target="_blank" rel="noopener" title="std.u8.leading_zeros on GitHub">std/bits.blood ↗</a></div>

```blood sig
pub fn std.u8.leading_zeros(x: u8) -> u8
```

High zero bits in `x`; the width when `x` is 0.

<div class="ref-item" id="std-u8-mul_hi"><a class="ref-name" href="#std-u8-mul_hi">std.u8.mul_hi</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/bits.blood#L63" target="_blank" rel="noopener" title="std.u8.mul_hi on GitHub">std/bits.blood ↗</a></div>

```blood sig
pub fn std.u8.mul_hi(lhs: u8, rhs: u8) -> u8
```

The high half of the double-width product, `umulh` on arm64.

<div class="ref-item" id="std-u8-mul_wide"><a class="ref-name" href="#std-u8-mul_wide">std.u8.mul_wide</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/bits.blood#L68" target="_blank" rel="noopener" title="std.u8.mul_wide on GitHub">std/bits.blood ↗</a></div>

```blood sig
pub fn std.u8.mul_wide(lhs: u8, rhs: u8) -> std.u8.Wide
```

<div class="ref-item" id="std-u8-popcount"><a class="ref-name" href="#std-u8-popcount">std.u8.popcount</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/bits.blood#L170" target="_blank" rel="noopener" title="std.u8.popcount on GitHub">std/bits.blood ↗</a></div>

```blood sig
pub fn std.u8.popcount(x: u8) -> u8
```

<div class="ref-item" id="std-u8-reverse_bits"><a class="ref-name" href="#std-u8-reverse_bits">std.u8.reverse_bits</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/bits.blood#L185" target="_blank" rel="noopener" title="std.u8.reverse_bits on GitHub">std/bits.blood ↗</a></div>

```blood sig
pub fn std.u8.reverse_bits(x: u8) -> u8
```

The bits of `x` in reverse order (bit `0` swaps with bit `width - 1`). Uses branchless
parallel bit swaps within each byte (plus `swap_bytes` for widths above 8) and never traps;
signed widths reverse the raw two's-complement bit pattern.

<div class="ref-item" id="std-u8-rotate_left"><a class="ref-name" href="#std-u8-rotate_left">std.u8.rotate_left</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/bits.blood#L247" target="_blank" rel="noopener" title="std.u8.rotate_left on GitHub">std/bits.blood ↗</a></div>

```blood sig
pub fn std.u8.rotate_left(x: u8, n: u8) -> u8
```

The bits of `x` rotated left by `n` places, the amount taken modulo the width, as
`rotate_right` is.

<div class="ref-item" id="std-u8-rotate_right"><a class="ref-name" href="#std-u8-rotate_right">std.u8.rotate_right</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/bits.blood#L236" target="_blank" rel="noopener" title="std.u8.rotate_right on GitHub">std/bits.blood ↗</a></div>

```blood sig
pub fn std.u8.rotate_right(x: u8, n: u8) -> u8
```

The bits of `x` rotated right by `n` places, the amount taken modulo the width: 0 and the
width both give `x`, a signed negative `n` counts from the other end, and no amount traps.

<div class="ref-item" id="std-u8-swap_bytes"><a class="ref-name" href="#std-u8-swap_bytes">std.u8.swap_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/bits.blood#L175" target="_blank" rel="noopener" title="std.u8.swap_bytes on GitHub">std/bits.blood ↗</a></div>

```blood sig
pub fn std.u8.swap_bytes(x: u8) -> u8
```

<div class="ref-item" id="std-u8-trailing_zeros"><a class="ref-name" href="#std-u8-trailing_zeros">std.u8.trailing_zeros</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/bits.blood#L159" target="_blank" rel="noopener" title="std.u8.trailing_zeros on GitHub">std/bits.blood ↗</a></div>

```blood sig
pub fn std.u8.trailing_zeros(x: u8) -> u8
```

Low zero bits in `x`; the width when `x` is 0.


## Files

| File | Items |
|---|---|
| [std/bits.blood](https://github.com/anomalyco/blood/blob/v0.0.30/std/bits.blood) | 64 |
