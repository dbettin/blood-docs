---
title: uint
description: Early. 128, 256 and 512-bit unsigned integers. 358 public items.
---

```sh
blood pkg add uint
```

This page has the README from [pkg/uint](https://github.com/anomalyco/blood/tree/v0.0.21/pkg/uint) at v0.0.21, then [every public item](#api). Its code samples are upstream's and weren't compiled for this site.

Pure-Blood, allocation-free fixed-width unsigned integers: `U128`, `U256`, and `U512`.
`caps: []`, zero dependencies beyond `std`, zero FFI, zero `unsafe`, with zero heap allocations
verified across all widths via `@budget(max_heap_allocs: 0)` wrappers in `uint_tests.blood`.

Blood provides native unsigned scalars up to `u64` (plus the 2-word `std.u64.Wide` product/dividend
pair). `pkg/uint` builds the wider fixed-width unsigned integers cleanly on top of `std`'s
carrying/borrowing and wide-multiply intrinsics without duplicating any builtin scalar.

## Layout & Types

| Type | File | Limbs (`u64`, LE order) | Size (bytes) | Traits |
| --- | --- | --- | --- | --- |
| `U128` | `u128.blood` | `limbs: [u64; 2]` | 16 | `Copy`, `Eq`, `Ord`, `Hash`, `Default`, `Show` |
| `U256` | `u256.blood` | `limbs: [u64; 4]` | 32 | `Copy`, `Eq`, `Ord`, `Hash`, `Default`, `Show` |
| `U512` | `u512.blood` | `limbs: [u64; 8]` | 64 | `Copy`, `Eq`, `Ord`, `Hash`, `Default`, `Show` |

Every type is `@repr(C)` with little-endian limb ordering (`limbs[0]` holds bits `0..64`).
`std.Ord` compares most-significant limb first, matching numeric order.

## Conventions

- **Constants:** `BITS`, `BYTES`, `LIMBS`, `ZERO`, `ONE`, `MIN`, `MAX` on each companion.
- **Explicit overflow modes:**
  - `wrapping_add`, `wrapping_sub`, `wrapping_neg`, `wrapping_mul`, `wrapping_pow`, `wrapping_shl`, `wrapping_shr`: exact arithmetic modulo `2^BITS` (shifts modulo `BITS`).
  - `overflowing_*`: returns `(wrapped_value, overflowed: bool)`.
  - `carrying_add` / `borrowing_sub`: multi-word carry/borrow chaining, matching `std.u64.{carrying_add,borrowing_sub}`.
  - `checked_*`: fails `std.Overflow` when the exact result does not fit.
  - `saturating_add`, `saturating_sub`, `saturating_mul`: clamps to `MIN`/`MAX`.
- **Wide products & wide division:**
  - `U128.mul_wide(a, b) -> U256`, `U128.mul_add_wide(a, b, add) -> U256`, `U128.mul_hi(a, b) -> U128`, and exact inverse `U256.div_rem_u128(a, d) -> (U128, U128) fails { std.DivByZero, std.Overflow }`.
  - `U256.mul_wide(a, b) -> U512`, `U256.mul_add_wide(a, b, add) -> U512`, `U256.mul_hi(a, b) -> U256`, and exact inverse `U512.div_rem_u256(a, d) -> (U256, U256) fails { std.DivByZero, std.Overflow }`.
  - `U512.mul_hi(a, b) -> U512` computes the upper 512 bits of the exact 1024-bit product in stack scratch.
  - All three widths provide `carrying_mul_u64(a, b, carry) -> (Self, u64)` and `wrapping_mul_u64(a, b) -> Self`.
- **Division & square root:**
  - `div_rem`, `div`, `rem`, `div_rem_u64`, `div_ceil`: fail `std.DivByZero` on a zero divisor. Single-limb divisors use Granlund-Möller 2-by-1 normalized division; multi-limb divisors use stack-only Knuth Algorithm D.
  - `isqrt`: exact floor integer square root (`floor(sqrt(n))`).
- **Shifts & rotations:**
  - `shl` / `shr`: logical shifts; counts `>= BITS` yield `ZERO` without trapping.
  - `wrapping_shl` / `wrapping_shr`: mask count by `BITS - 1`.
  - `checked_shl` / `checked_shr`: fail `std.Overflow` when `shift >= BITS`.
  - `rotate_left` / `rotate_right`: rotate modulo `BITS`.
- **Byte & text codecs (allocation-free):**
  - Fixed-width arrays: `from_be_bytes`, `from_le_bytes`, `to_be_bytes`, `to_le_bytes`.
  - Slices: `from_be_slice` / `from_le_slice` (0..=BYTES, zero-extended, fails `std.Overflow` if longer), `from_be_slice_exact` / `from_le_slice_exact` (exact length, fails `std.Malformed { at: min(bytes.len(), BYTES) }`), `write_be_into` / `write_le_into` (fails `std.Overflow` if buffer is too small).
  - Text parsing: `parse` (optional `0x`/`0X`, `0b`/`0B`, or `0o`/`0O` prefix, else decimal), `parse_dec`, `parse_hex` (optional `0x`/`0X`), `parse_radix` (`2..=36`), `parse_bytes_radix`. Syntax errors always fail `std.Malformed { at }`; valid out-of-range values fail `std.Overflow`.
  - Formatting into caller buffers: `format_dec_into`, `format_hex_lower_into`, `format_hex_upper_into`, `to_hex_bytes_lower`, `to_hex_bytes_upper`. `std.Show` formats canonical decimal without intermediate heap allocation.

## Example

```blood show
let a = uint.U256.from_halves(uint.U128.MAX, uint.U128.ONE)
let b = uint.U256.parse("0x10000000000000000")?
let wide = a.mul_wide(b)              // exact U512 product
let (q, r) = wide.div_rem_u256(b)?    // q == a, r == uint.U256.ZERO
let buf: [u8; 78] = [0u8; 78]
let len = q.format_dec_into(mut buf)? // zero heap allocations
```

## API

Generated with `blood map` and `blood show` from blood 0.0.21. Parameters borrow unless the signature says `mut` or `move`.

| File | Items |
|---|---|
| [pkg/uint/u128.blood](#pkg-uint-u128-blood) | 116 |
| [pkg/uint/u256.blood](#pkg-uint-u256-blood) | 120 |
| [pkg/uint/u512.blood](#pkg-uint-u512-blood) | 122 |

## pkg/uint/u128.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="uint-U128"><a class="ref-name" href="#uint-U128">uint.U128</a></div>

```blood sig
pub struct U128 { limbs: [u64; 2] }
```

A 128-bit unsigned integer stored as two `u64` limbs, least-significant limb first.

<p class="ref-kind">Constants</p>

<div class="ref-item" id="uint-U128-BITS"><a class="ref-name" href="#uint-U128-BITS">uint.U128.BITS</a></div>

```blood sig
pub const U128.BITS: u64
```

<div class="ref-item" id="uint-U128-BYTES"><a class="ref-name" href="#uint-U128-BYTES">uint.U128.BYTES</a></div>

```blood sig
pub const U128.BYTES: u64
```

<div class="ref-item" id="uint-U128-LIMBS"><a class="ref-name" href="#uint-U128-LIMBS">uint.U128.LIMBS</a></div>

```blood sig
pub const U128.LIMBS: u64
```

<div class="ref-item" id="uint-U128-MAX"><a class="ref-name" href="#uint-U128-MAX">uint.U128.MAX</a></div>

```blood sig
pub const U128.MAX: U128
```

<div class="ref-item" id="uint-U128-MIN"><a class="ref-name" href="#uint-U128-MIN">uint.U128.MIN</a></div>

```blood sig
pub const U128.MIN: U128
```

<div class="ref-item" id="uint-U128-ONE"><a class="ref-name" href="#uint-U128-ONE">uint.U128.ONE</a></div>

```blood sig
pub const U128.ONE: U128
```

<div class="ref-item" id="uint-U128-ZERO"><a class="ref-name" href="#uint-U128-ZERO">uint.U128.ZERO</a></div>

```blood sig
pub const U128.ZERO: U128
```

<p class="ref-kind">Functions</p>

<div class="ref-item" id="uint-U128-abs_diff"><a class="ref-name" href="#uint-U128-abs_diff">uint.U128.abs_diff</a></div>

```blood sig
pub fn U128.abs_diff(a: U128, b: U128) -> U128
```

<div class="ref-item" id="uint-U128-bit"><a class="ref-name" href="#uint-U128-bit">uint.U128.bit</a></div>

```blood sig
pub fn U128.bit(x: U128, idx: u64) -> bool requires idx < 128u64
```

<div class="ref-item" id="uint-U128-bit_and"><a class="ref-name" href="#uint-U128-bit_and">uint.U128.bit_and</a></div>

```blood sig
pub fn U128.bit_and(a: U128, b: U128) -> U128
```

<div class="ref-item" id="uint-U128-bit_len"><a class="ref-name" href="#uint-U128-bit_len">uint.U128.bit_len</a></div>

```blood sig
pub fn U128.bit_len(x: U128) -> u64
```

<div class="ref-item" id="uint-U128-bit_not"><a class="ref-name" href="#uint-U128-bit_not">uint.U128.bit_not</a></div>

```blood sig
pub fn U128.bit_not(a: U128) -> U128
```

<div class="ref-item" id="uint-U128-bit_or"><a class="ref-name" href="#uint-U128-bit_or">uint.U128.bit_or</a></div>

```blood sig
pub fn U128.bit_or(a: U128, b: U128) -> U128
```

<div class="ref-item" id="uint-U128-bit_xor"><a class="ref-name" href="#uint-U128-bit_xor">uint.U128.bit_xor</a></div>

```blood sig
pub fn U128.bit_xor(a: U128, b: U128) -> U128
```

<div class="ref-item" id="uint-U128-borrowing_sub"><a class="ref-name" href="#uint-U128-borrowing_sub">uint.U128.borrowing_sub</a></div>

```blood sig
pub fn U128.borrowing_sub(a: U128, b: U128, borrow: bool) -> (U128, bool)
```

<div class="ref-item" id="uint-U128-byte_len"><a class="ref-name" href="#uint-U128-byte_len">uint.U128.byte_len</a></div>

```blood sig
pub fn U128.byte_len(x: U128) -> u64
```

<div class="ref-item" id="uint-U128-carrying_add"><a class="ref-name" href="#uint-U128-carrying_add">uint.U128.carrying_add</a></div>

```blood sig
pub fn U128.carrying_add(a: U128, b: U128, carry: bool) -> (U128, bool)
```

<div class="ref-item" id="uint-U128-carrying_mul_u64"><a class="ref-name" href="#uint-U128-carrying_mul_u64">uint.U128.carrying_mul_u64</a></div>

```blood sig
pub fn U128.carrying_mul_u64(a: U128, b: u64, carry: u64) -> (U128, u64)
```

Exact `a * b + carry` for scalar `b: u64`, returning `(low_128, carry_out_u64)`.

<div class="ref-item" id="uint-U128-checked_add"><a class="ref-name" href="#uint-U128-checked_add">uint.U128.checked_add</a></div>

```blood sig
pub fn U128.checked_add(a: U128, b: U128) -> U128 fails { std.Overflow }
```

<div class="ref-item" id="uint-U128-checked_mul"><a class="ref-name" href="#uint-U128-checked_mul">uint.U128.checked_mul</a></div>

```blood sig
pub fn U128.checked_mul(a: U128, b: U128) -> U128 fails { std.Overflow }
```

<div class="ref-item" id="uint-U128-checked_neg"><a class="ref-name" href="#uint-U128-checked_neg">uint.U128.checked_neg</a></div>

```blood sig
pub fn U128.checked_neg(a: U128) -> U128 fails { std.Overflow }
```

<div class="ref-item" id="uint-U128-checked_pow"><a class="ref-name" href="#uint-U128-checked_pow">uint.U128.checked_pow</a></div>

```blood sig
pub fn U128.checked_pow(base: U128, exp: u64) -> U128 fails { std.Overflow }
```

<div class="ref-item" id="uint-U128-checked_shl"><a class="ref-name" href="#uint-U128-checked_shl">uint.U128.checked_shl</a></div>

```blood sig
pub fn U128.checked_shl(x: U128, shift: u64) -> U128 fails { std.Overflow }
```

<div class="ref-item" id="uint-U128-checked_shr"><a class="ref-name" href="#uint-U128-checked_shr">uint.U128.checked_shr</a></div>

```blood sig
pub fn U128.checked_shr(x: U128, shift: u64) -> U128 fails { std.Overflow }
```

<div class="ref-item" id="uint-U128-checked_sub"><a class="ref-name" href="#uint-U128-checked_sub">uint.U128.checked_sub</a></div>

```blood sig
pub fn U128.checked_sub(a: U128, b: U128) -> U128 fails { std.Overflow }
```

<div class="ref-item" id="uint-U128-clamp"><a class="ref-name" href="#uint-U128-clamp">uint.U128.clamp</a></div>

```blood sig
pub fn U128.clamp(x: U128, lo: U128, hi: U128) -> U128 requires lo.le(hi)
```

<div class="ref-item" id="uint-U128-clear_bit"><a class="ref-name" href="#uint-U128-clear_bit">uint.U128.clear_bit</a></div>

```blood sig
pub fn U128.clear_bit(x: U128, idx: u64) -> U128 requires idx < 128u64
```

<div class="ref-item" id="uint-U128-cmp"><a class="ref-name" href="#uint-U128-cmp">uint.U128.cmp</a></div>

```blood sig
pub fn U128.cmp(a: U128, b: U128) -> Ordering
```

<div class="ref-item" id="uint-U128-div"><a class="ref-name" href="#uint-U128-div">uint.U128.div</a></div>

```blood sig
pub fn U128.div(a: U128, b: U128) -> U128 fails { std.DivByZero }
```

<div class="ref-item" id="uint-U128-div_ceil"><a class="ref-name" href="#uint-U128-div_ceil">uint.U128.div_ceil</a></div>

```blood sig
pub fn U128.div_ceil(a: U128, b: U128) -> U128 fails { std.DivByZero }
```

Ceiling quotient `ceil(a / b)`, failing `std.DivByZero` when `b == 0`.

<div class="ref-item" id="uint-U128-div_rem"><a class="ref-name" href="#uint-U128-div_rem">uint.U128.div_rem</a></div>

```blood sig
pub fn U128.div_rem(a: U128, b: U128) -> (U128, U128) fails { std.DivByZero }
```

Exact `(quotient, remainder)` of `a / b`, failing `std.DivByZero` when `b == 0`.

<div class="ref-item" id="uint-U128-div_rem_u64"><a class="ref-name" href="#uint-U128-div_rem_u64">uint.U128.div_rem_u64</a></div>

```blood sig
pub fn U128.div_rem_u64(a: U128, d: u64) -> (U128, u64) fails { std.DivByZero }
```

Fast single-limb division `a / d`, returning `(quotient, remainder)`.

<div class="ref-item" id="uint-U128-format_dec_into"><a class="ref-name" href="#uint-U128-format_dec_into">uint.U128.format_dec_into</a></div>

```blood sig
pub fn U128.format_dec_into(x: U128, mut out: [u8]) -> u64 fails { std.Overflow }
```

Formats `x` in canonical decimal into `out` (at most 39 bytes), returning the byte count written.

<div class="ref-item" id="uint-U128-format_hex_lower_into"><a class="ref-name" href="#uint-U128-format_hex_lower_into">uint.U128.format_hex_lower_into</a></div>

```blood sig
pub fn U128.format_hex_lower_into(x: U128, mut out: [u8]) -> u64 fails { std.Overflow }
```

Formats `x` in minimal lowercase hex (at most 32 bytes; `"0"` for zero) into `out`.

<div class="ref-item" id="uint-U128-format_hex_upper_into"><a class="ref-name" href="#uint-U128-format_hex_upper_into">uint.U128.format_hex_upper_into</a></div>

```blood sig
pub fn U128.format_hex_upper_into(x: U128, mut out: [u8]) -> u64 fails { std.Overflow }
```

Formats `x` in minimal uppercase hex (at most 32 bytes; `"0"` for zero) into `out`.

<div class="ref-item" id="uint-U128-from_be_bytes"><a class="ref-name" href="#uint-U128-from_be_bytes">uint.U128.from_be_bytes</a></div>

```blood sig
pub fn U128.from_be_bytes(bytes: [u8; 16]) -> U128
```

<div class="ref-item" id="uint-U128-from_be_slice"><a class="ref-name" href="#uint-U128-from_be_slice">uint.U128.from_be_slice</a></div>

```blood sig
pub fn U128.from_be_slice(bytes: [u8]) -> U128 fails { std.Overflow }
```

Decodes `0..=16` big-endian bytes (left-padded with zeros). Fails `std.Overflow` if `bytes.len() > 16`.

<div class="ref-item" id="uint-U128-from_be_slice_exact"><a class="ref-name" href="#uint-U128-from_be_slice_exact">uint.U128.from_be_slice_exact</a></div>

```blood sig
pub fn U128.from_be_slice_exact(bytes: [u8]) -> U128 fails { std.Malformed }
```

Decodes an exact 16-byte big-endian slice. Fails `std.Malformed` if `bytes.len() != 16`.

<div class="ref-item" id="uint-U128-from_halves"><a class="ref-name" href="#uint-U128-from_halves">uint.U128.from_halves</a></div>

```blood sig
pub fn U128.from_halves(hi: u64, lo: u64) -> U128
```

Constructs `hi * 2^64 + lo`.

<div class="ref-item" id="uint-U128-from_le_bytes"><a class="ref-name" href="#uint-U128-from_le_bytes">uint.U128.from_le_bytes</a></div>

```blood sig
pub fn U128.from_le_bytes(bytes: [u8; 16]) -> U128
```

<div class="ref-item" id="uint-U128-from_le_slice"><a class="ref-name" href="#uint-U128-from_le_slice">uint.U128.from_le_slice</a></div>

```blood sig
pub fn U128.from_le_slice(bytes: [u8]) -> U128 fails { std.Overflow }
```

Decodes `0..=16` little-endian bytes (high-padded with zeros). Fails `std.Overflow` if `bytes.len() > 16`.

<div class="ref-item" id="uint-U128-from_le_slice_exact"><a class="ref-name" href="#uint-U128-from_le_slice_exact">uint.U128.from_le_slice_exact</a></div>

```blood sig
pub fn U128.from_le_slice_exact(bytes: [u8]) -> U128 fails { std.Malformed }
```

Decodes an exact 16-byte little-endian slice. Fails `std.Malformed` if `bytes.len() != 16`.

<div class="ref-item" id="uint-U128-from_limbs"><a class="ref-name" href="#uint-U128-from_limbs">uint.U128.from_limbs</a></div>

```blood sig
pub fn U128.from_limbs(limbs: [u64; 2]) -> U128
```

Constructs a `U128` from little-endian `u64` limbs (`limbs[0]` is least significant).

<div class="ref-item" id="uint-U128-from_u16"><a class="ref-name" href="#uint-U128-from_u16">uint.U128.from_u16</a></div>

```blood sig
pub fn U128.from_u16(v: u16) -> U128
```

<div class="ref-item" id="uint-U128-from_u32"><a class="ref-name" href="#uint-U128-from_u32">uint.U128.from_u32</a></div>

```blood sig
pub fn U128.from_u32(v: u32) -> U128
```

<div class="ref-item" id="uint-U128-from_u64"><a class="ref-name" href="#uint-U128-from_u64">uint.U128.from_u64</a></div>

```blood sig
pub fn U128.from_u64(v: u64) -> U128
```

<div class="ref-item" id="uint-U128-from_u8"><a class="ref-name" href="#uint-U128-from_u8">uint.U128.from_u8</a></div>

```blood sig
pub fn U128.from_u8(v: u8) -> U128
```

<div class="ref-item" id="uint-U128-from_wide"><a class="ref-name" href="#uint-U128-from_wide">uint.U128.from_wide</a></div>

```blood sig
pub fn U128.from_wide(w: std.u64.Wide) -> U128
```

Constructs a `U128` from a `std.u64.Wide` (`w.hi * 2^64 + w.lo`).

<div class="ref-item" id="uint-U128-ge"><a class="ref-name" href="#uint-U128-ge">uint.U128.ge</a></div>

```blood sig
pub fn U128.ge(a: U128, b: U128) -> bool
```

<div class="ref-item" id="uint-U128-gt"><a class="ref-name" href="#uint-U128-gt">uint.U128.gt</a></div>

```blood sig
pub fn U128.gt(a: U128, b: U128) -> bool
```

<div class="ref-item" id="uint-U128-high_u64"><a class="ref-name" href="#uint-U128-high_u64">uint.U128.high_u64</a></div>

```blood sig
pub fn U128.high_u64(x: U128) -> u64
```

<div class="ref-item" id="uint-U128-is_even"><a class="ref-name" href="#uint-U128-is_even">uint.U128.is_even</a></div>

```blood sig
pub fn U128.is_even(x: U128) -> bool
```

<div class="ref-item" id="uint-U128-is_odd"><a class="ref-name" href="#uint-U128-is_odd">uint.U128.is_odd</a></div>

```blood sig
pub fn U128.is_odd(x: U128) -> bool
```

<div class="ref-item" id="uint-U128-is_one"><a class="ref-name" href="#uint-U128-is_one">uint.U128.is_one</a></div>

```blood sig
pub fn U128.is_one(x: U128) -> bool
```

<div class="ref-item" id="uint-U128-is_power_of_two"><a class="ref-name" href="#uint-U128-is_power_of_two">uint.U128.is_power_of_two</a></div>

```blood sig
pub fn U128.is_power_of_two(x: U128) -> bool
```

<div class="ref-item" id="uint-U128-is_zero"><a class="ref-name" href="#uint-U128-is_zero">uint.U128.is_zero</a></div>

```blood sig
pub fn U128.is_zero(x: U128) -> bool
```

<div class="ref-item" id="uint-U128-isqrt"><a class="ref-name" href="#uint-U128-isqrt">uint.U128.isqrt</a></div>

```blood sig
pub fn U128.isqrt(n: U128) -> U128
```

Exact floor integer square root `floor(sqrt(n))` via Zimmermann's loop-free Karatsuba
square root (one 64-bit `isqrt`, one 64-bit division, one wide multiply, at most one decrement).

<div class="ref-item" id="uint-U128-le"><a class="ref-name" href="#uint-U128-le">uint.U128.le</a></div>

```blood sig
pub fn U128.le(a: U128, b: U128) -> bool
```

<div class="ref-item" id="uint-U128-leading_zeros"><a class="ref-name" href="#uint-U128-leading_zeros">uint.U128.leading_zeros</a></div>

```blood sig
pub fn U128.leading_zeros(x: U128) -> u64
```

<div class="ref-item" id="uint-U128-limb"><a class="ref-name" href="#uint-U128-limb">uint.U128.limb</a></div>

```blood sig
pub fn U128.limb(x: U128, idx: u64) -> u64 requires idx < 2u64
```

<div class="ref-item" id="uint-U128-low_u64"><a class="ref-name" href="#uint-U128-low_u64">uint.U128.low_u64</a></div>

```blood sig
pub fn U128.low_u64(x: U128) -> u64
```

<div class="ref-item" id="uint-U128-lt"><a class="ref-name" href="#uint-U128-lt">uint.U128.lt</a></div>

```blood sig
pub fn U128.lt(a: U128, b: U128) -> bool
```

<div class="ref-item" id="uint-U128-max"><a class="ref-name" href="#uint-U128-max">uint.U128.max</a></div>

```blood sig
pub fn U128.max(a: U128, b: U128) -> U128
```

<div class="ref-item" id="uint-U128-min"><a class="ref-name" href="#uint-U128-min">uint.U128.min</a></div>

```blood sig
pub fn U128.min(a: U128, b: U128) -> U128
```

<div class="ref-item" id="uint-U128-mul_add_wide"><a class="ref-name" href="#uint-U128-mul_add_wide">uint.U128.mul_add_wide</a></div>

```blood sig
pub fn U128.mul_add_wide(a: U128, b: U128, add: U128) -> U256
```

Exact 256-bit fused multiply-add `a * b + add` (never overflows since
`(2^128 - 1)^2 + (2^128 - 1) = 2^256 - 2^128 < 2^256`).

<div class="ref-item" id="uint-U128-mul_hi"><a class="ref-name" href="#uint-U128-mul_hi">uint.U128.mul_hi</a></div>

```blood sig
pub fn U128.mul_hi(a: U128, b: U128) -> U128
```

The upper 128 bits of the exact 256-bit product `a * b`.

<div class="ref-item" id="uint-U128-mul_wide"><a class="ref-name" href="#uint-U128-mul_wide">uint.U128.mul_wide</a></div>

```blood sig
pub fn U128.mul_wide(a: U128, b: U128) -> U256
```

Exact double-width 256-bit product of `a` and `b`.

<div class="ref-item" id="uint-U128-one"><a class="ref-name" href="#uint-U128-one">uint.U128.one</a></div>

```blood sig
pub fn U128.one() -> U128
```

<div class="ref-item" id="uint-U128-overflowing_add"><a class="ref-name" href="#uint-U128-overflowing_add">uint.U128.overflowing_add</a></div>

```blood sig
pub fn U128.overflowing_add(a: U128, b: U128) -> (U128, bool)
```

<div class="ref-item" id="uint-U128-overflowing_mul"><a class="ref-name" href="#uint-U128-overflowing_mul">uint.U128.overflowing_mul</a></div>

```blood sig
pub fn U128.overflowing_mul(a: U128, b: U128) -> (U128, bool)
```

<div class="ref-item" id="uint-U128-overflowing_neg"><a class="ref-name" href="#uint-U128-overflowing_neg">uint.U128.overflowing_neg</a></div>

```blood sig
pub fn U128.overflowing_neg(a: U128) -> (U128, bool)
```

<div class="ref-item" id="uint-U128-overflowing_shl"><a class="ref-name" href="#uint-U128-overflowing_shl">uint.U128.overflowing_shl</a></div>

```blood sig
pub fn U128.overflowing_shl(x: U128, shift: u64) -> (U128, bool)
```

<div class="ref-item" id="uint-U128-overflowing_shr"><a class="ref-name" href="#uint-U128-overflowing_shr">uint.U128.overflowing_shr</a></div>

```blood sig
pub fn U128.overflowing_shr(x: U128, shift: u64) -> (U128, bool)
```

<div class="ref-item" id="uint-U128-overflowing_sub"><a class="ref-name" href="#uint-U128-overflowing_sub">uint.U128.overflowing_sub</a></div>

```blood sig
pub fn U128.overflowing_sub(a: U128, b: U128) -> (U128, bool)
```

<div class="ref-item" id="uint-U128-parse"><a class="ref-name" href="#uint-U128-parse">uint.U128.parse</a></div>

```blood sig
pub fn U128.parse(s: str) -> U128 fails { std.Malformed, std.Overflow }
```

Parses an unsigned integer with optional `0x`/`0X`, `0b`/`0B`, or `0o`/`0O` prefix, else decimal.

<div class="ref-item" id="uint-U128-parse_bytes_radix"><a class="ref-name" href="#uint-U128-parse_bytes_radix">uint.U128.parse_bytes_radix</a></div>

```blood sig
pub fn U128.parse_bytes_radix(src: [u8], radix: u32) -> U128 fails { std.Malformed, std.Overflow } requires radix >= 2u32 && radix <= 36u32
```

Parses unsigned ASCII bytes in `radix` (`2..=36`, no prefix).

<div class="ref-item" id="uint-U128-parse_dec"><a class="ref-name" href="#uint-U128-parse_dec">uint.U128.parse_dec</a></div>

```blood sig
pub fn U128.parse_dec(s: str) -> U128 fails { std.Malformed, std.Overflow }
```

Parses an unsigned decimal integer string.

<div class="ref-item" id="uint-U128-parse_hex"><a class="ref-name" href="#uint-U128-parse_hex">uint.U128.parse_hex</a></div>

```blood sig
pub fn U128.parse_hex(s: str) -> U128 fails { std.Malformed, std.Overflow }
```

Parses an unsigned hexadecimal string with an optional `0x`/`0X` prefix.

<div class="ref-item" id="uint-U128-parse_radix"><a class="ref-name" href="#uint-U128-parse_radix">uint.U128.parse_radix</a></div>

```blood sig
pub fn U128.parse_radix(s: str, radix: u32) -> U128 fails { std.Malformed, std.Overflow } requires radix >= 2u32 && radix <= 36u32
```

Parses an unsigned integer string in `radix` (`2..=36`, no prefix).

<div class="ref-item" id="uint-U128-popcount"><a class="ref-name" href="#uint-U128-popcount">uint.U128.popcount</a></div>

```blood sig
pub fn U128.popcount(x: U128) -> u64
```

<div class="ref-item" id="uint-U128-rem"><a class="ref-name" href="#uint-U128-rem">uint.U128.rem</a></div>

```blood sig
pub fn U128.rem(a: U128, b: U128) -> U128 fails { std.DivByZero }
```

<div class="ref-item" id="uint-U128-reverse_bits"><a class="ref-name" href="#uint-U128-reverse_bits">uint.U128.reverse_bits</a></div>

```blood sig
pub fn U128.reverse_bits(x: U128) -> U128
```

<div class="ref-item" id="uint-U128-rotate_left"><a class="ref-name" href="#uint-U128-rotate_left">uint.U128.rotate_left</a></div>

```blood sig
pub fn U128.rotate_left(x: U128, shift: u64) -> U128
```

<div class="ref-item" id="uint-U128-rotate_right"><a class="ref-name" href="#uint-U128-rotate_right">uint.U128.rotate_right</a></div>

```blood sig
pub fn U128.rotate_right(x: U128, shift: u64) -> U128
```

<div class="ref-item" id="uint-U128-saturating_add"><a class="ref-name" href="#uint-U128-saturating_add">uint.U128.saturating_add</a></div>

```blood sig
pub fn U128.saturating_add(a: U128, b: U128) -> U128
```

<div class="ref-item" id="uint-U128-saturating_mul"><a class="ref-name" href="#uint-U128-saturating_mul">uint.U128.saturating_mul</a></div>

```blood sig
pub fn U128.saturating_mul(a: U128, b: U128) -> U128
```

<div class="ref-item" id="uint-U128-saturating_sub"><a class="ref-name" href="#uint-U128-saturating_sub">uint.U128.saturating_sub</a></div>

```blood sig
pub fn U128.saturating_sub(a: U128, b: U128) -> U128
```

<div class="ref-item" id="uint-U128-set_bit"><a class="ref-name" href="#uint-U128-set_bit">uint.U128.set_bit</a></div>

```blood sig
pub fn U128.set_bit(x: U128, idx: u64) -> U128 requires idx < 128u64
```

<div class="ref-item" id="uint-U128-shl"><a class="ref-name" href="#uint-U128-shl">uint.U128.shl</a></div>

```blood sig
pub fn U128.shl(x: U128, shift: u64) -> U128
```

Logical left shift; shifts by `>= 128` return `U128.ZERO`.

<div class="ref-item" id="uint-U128-shr"><a class="ref-name" href="#uint-U128-shr">uint.U128.shr</a></div>

```blood sig
pub fn U128.shr(x: U128, shift: u64) -> U128
```

Logical right shift; shifts by `>= 128` return `U128.ZERO`.

<div class="ref-item" id="uint-U128-split"><a class="ref-name" href="#uint-U128-split">uint.U128.split</a></div>

```blood sig
pub fn U128.split(x: U128) -> (u64, u64)
```

Splits `x` into `(hi, lo)` such that `U128.from_halves(hi, lo) == x`.

<div class="ref-item" id="uint-U128-swap_bytes"><a class="ref-name" href="#uint-U128-swap_bytes">uint.U128.swap_bytes</a></div>

```blood sig
pub fn U128.swap_bytes(x: U128) -> U128
```

<div class="ref-item" id="uint-U128-to_be_bytes"><a class="ref-name" href="#uint-U128-to_be_bytes">uint.U128.to_be_bytes</a></div>

```blood sig
pub fn U128.to_be_bytes(x: U128) -> [u8; 16]
```

<div class="ref-item" id="uint-U128-to_hex_bytes_lower"><a class="ref-name" href="#uint-U128-to_hex_bytes_lower">uint.U128.to_hex_bytes_lower</a></div>

```blood sig
pub fn U128.to_hex_bytes_lower(x: U128) -> [u8; 32]
```

Returns the fixed 32-byte zero-padded lowercase ASCII hexadecimal representation of `x`.

<div class="ref-item" id="uint-U128-to_hex_bytes_upper"><a class="ref-name" href="#uint-U128-to_hex_bytes_upper">uint.U128.to_hex_bytes_upper</a></div>

```blood sig
pub fn U128.to_hex_bytes_upper(x: U128) -> [u8; 32]
```

Returns the fixed 32-byte zero-padded uppercase ASCII hexadecimal representation of `x`.

<div class="ref-item" id="uint-U128-to_le_bytes"><a class="ref-name" href="#uint-U128-to_le_bytes">uint.U128.to_le_bytes</a></div>

```blood sig
pub fn U128.to_le_bytes(x: U128) -> [u8; 16]
```

<div class="ref-item" id="uint-U128-to_limbs"><a class="ref-name" href="#uint-U128-to_limbs">uint.U128.to_limbs</a></div>

```blood sig
pub fn U128.to_limbs(x: U128) -> [u64; 2]
```

<div class="ref-item" id="uint-U128-to_u256"><a class="ref-name" href="#uint-U128-to_u256">uint.U128.to_u256</a></div>

```blood sig
pub fn U128.to_u256(x: U128) -> U256
```

Zero-extends `x` to `U256`.

<div class="ref-item" id="uint-U128-to_u512"><a class="ref-name" href="#uint-U128-to_u512">uint.U128.to_u512</a></div>

```blood sig
pub fn U128.to_u512(x: U128) -> U512
```

Zero-extends `x` to `U512`.

<div class="ref-item" id="uint-U128-to_u64_checked"><a class="ref-name" href="#uint-U128-to_u64_checked">uint.U128.to_u64_checked</a></div>

```blood sig
pub fn U128.to_u64_checked(x: U128) -> u64 fails { std.Overflow }
```

<div class="ref-item" id="uint-U128-to_u64_saturating"><a class="ref-name" href="#uint-U128-to_u64_saturating">uint.U128.to_u64_saturating</a></div>

```blood sig
pub fn U128.to_u64_saturating(x: U128) -> u64
```

<div class="ref-item" id="uint-U128-to_u64_wrapping"><a class="ref-name" href="#uint-U128-to_u64_wrapping">uint.U128.to_u64_wrapping</a></div>

```blood sig
pub fn U128.to_u64_wrapping(x: U128) -> u64
```

<div class="ref-item" id="uint-U128-to_wide"><a class="ref-name" href="#uint-U128-to_wide">uint.U128.to_wide</a></div>

```blood sig
pub fn U128.to_wide(x: U128) -> std.u64.Wide
```

Converts `x` into a `std.u64.Wide { hi, lo }`.

<div class="ref-item" id="uint-U128-trailing_zeros"><a class="ref-name" href="#uint-U128-trailing_zeros">uint.U128.trailing_zeros</a></div>

```blood sig
pub fn U128.trailing_zeros(x: U128) -> u64
```

<div class="ref-item" id="uint-U128-wrapping_add"><a class="ref-name" href="#uint-U128-wrapping_add">uint.U128.wrapping_add</a></div>

```blood sig
pub fn U128.wrapping_add(a: U128, b: U128) -> U128
```

<div class="ref-item" id="uint-U128-wrapping_mul"><a class="ref-name" href="#uint-U128-wrapping_mul">uint.U128.wrapping_mul</a></div>

```blood sig
pub fn U128.wrapping_mul(a: U128, b: U128) -> U128
```

<div class="ref-item" id="uint-U128-wrapping_mul_u64"><a class="ref-name" href="#uint-U128-wrapping_mul_u64">uint.U128.wrapping_mul_u64</a></div>

```blood sig
pub fn U128.wrapping_mul_u64(a: U128, b: u64) -> U128
```

<div class="ref-item" id="uint-U128-wrapping_neg"><a class="ref-name" href="#uint-U128-wrapping_neg">uint.U128.wrapping_neg</a></div>

```blood sig
pub fn U128.wrapping_neg(a: U128) -> U128
```

<div class="ref-item" id="uint-U128-wrapping_pow"><a class="ref-name" href="#uint-U128-wrapping_pow">uint.U128.wrapping_pow</a></div>

```blood sig
pub fn U128.wrapping_pow(base: U128, exp: u64) -> U128
```

<div class="ref-item" id="uint-U128-wrapping_shl"><a class="ref-name" href="#uint-U128-wrapping_shl">uint.U128.wrapping_shl</a></div>

```blood sig
pub fn U128.wrapping_shl(x: U128, shift: u64) -> U128
```

<div class="ref-item" id="uint-U128-wrapping_shr"><a class="ref-name" href="#uint-U128-wrapping_shr">uint.U128.wrapping_shr</a></div>

```blood sig
pub fn U128.wrapping_shr(x: U128, shift: u64) -> U128
```

<div class="ref-item" id="uint-U128-wrapping_sub"><a class="ref-name" href="#uint-U128-wrapping_sub">uint.U128.wrapping_sub</a></div>

```blood sig
pub fn U128.wrapping_sub(a: U128, b: U128) -> U128
```

<div class="ref-item" id="uint-U128-write_be_into"><a class="ref-name" href="#uint-U128-write_be_into">uint.U128.write_be_into</a></div>

```blood sig
pub fn U128.write_be_into(x: U128, mut out: [u8]) -> u64 fails { std.Overflow }
```

Writes 16 big-endian bytes into `out[0..16]`, returning `16`. Fails `std.Overflow` if `out.len() < 16`.

<div class="ref-item" id="uint-U128-write_le_into"><a class="ref-name" href="#uint-U128-write_le_into">uint.U128.write_le_into</a></div>

```blood sig
pub fn U128.write_le_into(x: U128, mut out: [u8]) -> u64 fails { std.Overflow }
```

Writes 16 little-endian bytes into `out[0..16]`, returning `16`. Fails `std.Overflow` if `out.len() < 16`.

<div class="ref-item" id="uint-U128-zero"><a class="ref-name" href="#uint-U128-zero">uint.U128.zero</a></div>

```blood sig
pub fn U128.zero() -> U128
```

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="uint-Default_for_U128">Default for uint.U128</code> <code id="uint-Eq_for_U128">std.Eq for uint.U128</code> <code id="uint-Hash_for_U128">Hash for uint.U128</code> <code id="uint-Ord_for_U128">std.Ord for uint.U128</code> <code id="uint-Show_for_U128">std.Show for uint.U128</code></p>


## pkg/uint/u256.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="uint-U256"><a class="ref-name" href="#uint-U256">uint.U256</a></div>

```blood sig
pub struct U256 { limbs: [u64; 4] }
```

A 256-bit unsigned integer stored as four `u64` limbs, least-significant limb first.

<p class="ref-kind">Constants</p>

<div class="ref-item" id="uint-U256-BITS"><a class="ref-name" href="#uint-U256-BITS">uint.U256.BITS</a></div>

```blood sig
pub const U256.BITS: u64
```

<div class="ref-item" id="uint-U256-BYTES"><a class="ref-name" href="#uint-U256-BYTES">uint.U256.BYTES</a></div>

```blood sig
pub const U256.BYTES: u64
```

<div class="ref-item" id="uint-U256-LIMBS"><a class="ref-name" href="#uint-U256-LIMBS">uint.U256.LIMBS</a></div>

```blood sig
pub const U256.LIMBS: u64
```

<div class="ref-item" id="uint-U256-MAX"><a class="ref-name" href="#uint-U256-MAX">uint.U256.MAX</a></div>

```blood sig
pub const U256.MAX: U256
```

<div class="ref-item" id="uint-U256-MIN"><a class="ref-name" href="#uint-U256-MIN">uint.U256.MIN</a></div>

```blood sig
pub const U256.MIN: U256
```

<div class="ref-item" id="uint-U256-ONE"><a class="ref-name" href="#uint-U256-ONE">uint.U256.ONE</a></div>

```blood sig
pub const U256.ONE: U256
```

<div class="ref-item" id="uint-U256-ZERO"><a class="ref-name" href="#uint-U256-ZERO">uint.U256.ZERO</a></div>

```blood sig
pub const U256.ZERO: U256
```

<p class="ref-kind">Functions</p>

<div class="ref-item" id="uint-U256-abs_diff"><a class="ref-name" href="#uint-U256-abs_diff">uint.U256.abs_diff</a></div>

```blood sig
pub fn U256.abs_diff(a: U256, b: U256) -> U256
```

<div class="ref-item" id="uint-U256-bit"><a class="ref-name" href="#uint-U256-bit">uint.U256.bit</a></div>

```blood sig
pub fn U256.bit(x: U256, idx: u64) -> bool requires idx < 256u64
```

<div class="ref-item" id="uint-U256-bit_and"><a class="ref-name" href="#uint-U256-bit_and">uint.U256.bit_and</a></div>

```blood sig
pub fn U256.bit_and(a: U256, b: U256) -> U256
```

<div class="ref-item" id="uint-U256-bit_len"><a class="ref-name" href="#uint-U256-bit_len">uint.U256.bit_len</a></div>

```blood sig
pub fn U256.bit_len(x: U256) -> u64
```

<div class="ref-item" id="uint-U256-bit_not"><a class="ref-name" href="#uint-U256-bit_not">uint.U256.bit_not</a></div>

```blood sig
pub fn U256.bit_not(a: U256) -> U256
```

<div class="ref-item" id="uint-U256-bit_or"><a class="ref-name" href="#uint-U256-bit_or">uint.U256.bit_or</a></div>

```blood sig
pub fn U256.bit_or(a: U256, b: U256) -> U256
```

<div class="ref-item" id="uint-U256-bit_xor"><a class="ref-name" href="#uint-U256-bit_xor">uint.U256.bit_xor</a></div>

```blood sig
pub fn U256.bit_xor(a: U256, b: U256) -> U256
```

<div class="ref-item" id="uint-U256-borrowing_sub"><a class="ref-name" href="#uint-U256-borrowing_sub">uint.U256.borrowing_sub</a></div>

```blood sig
pub fn U256.borrowing_sub(a: U256, b: U256, borrow: bool) -> (U256, bool)
```

<div class="ref-item" id="uint-U256-byte_len"><a class="ref-name" href="#uint-U256-byte_len">uint.U256.byte_len</a></div>

```blood sig
pub fn U256.byte_len(x: U256) -> u64
```

<div class="ref-item" id="uint-U256-carrying_add"><a class="ref-name" href="#uint-U256-carrying_add">uint.U256.carrying_add</a></div>

```blood sig
pub fn U256.carrying_add(a: U256, b: U256, carry: bool) -> (U256, bool)
```

<div class="ref-item" id="uint-U256-carrying_mul_u64"><a class="ref-name" href="#uint-U256-carrying_mul_u64">uint.U256.carrying_mul_u64</a></div>

```blood sig
pub fn U256.carrying_mul_u64(a: U256, b: u64, carry: u64) -> (U256, u64)
```

Exact `a * b + carry` for scalar `b: u64`, returning `(low_256, carry_out_u64)`.

<div class="ref-item" id="uint-U256-checked_add"><a class="ref-name" href="#uint-U256-checked_add">uint.U256.checked_add</a></div>

```blood sig
pub fn U256.checked_add(a: U256, b: U256) -> U256 fails { std.Overflow }
```

<div class="ref-item" id="uint-U256-checked_mul"><a class="ref-name" href="#uint-U256-checked_mul">uint.U256.checked_mul</a></div>

```blood sig
pub fn U256.checked_mul(a: U256, b: U256) -> U256 fails { std.Overflow }
```

<div class="ref-item" id="uint-U256-checked_neg"><a class="ref-name" href="#uint-U256-checked_neg">uint.U256.checked_neg</a></div>

```blood sig
pub fn U256.checked_neg(a: U256) -> U256 fails { std.Overflow }
```

<div class="ref-item" id="uint-U256-checked_pow"><a class="ref-name" href="#uint-U256-checked_pow">uint.U256.checked_pow</a></div>

```blood sig
pub fn U256.checked_pow(base: U256, exp: u64) -> U256 fails { std.Overflow }
```

<div class="ref-item" id="uint-U256-checked_shl"><a class="ref-name" href="#uint-U256-checked_shl">uint.U256.checked_shl</a></div>

```blood sig
pub fn U256.checked_shl(x: U256, shift: u64) -> U256 fails { std.Overflow }
```

<div class="ref-item" id="uint-U256-checked_shr"><a class="ref-name" href="#uint-U256-checked_shr">uint.U256.checked_shr</a></div>

```blood sig
pub fn U256.checked_shr(x: U256, shift: u64) -> U256 fails { std.Overflow }
```

<div class="ref-item" id="uint-U256-checked_sub"><a class="ref-name" href="#uint-U256-checked_sub">uint.U256.checked_sub</a></div>

```blood sig
pub fn U256.checked_sub(a: U256, b: U256) -> U256 fails { std.Overflow }
```

<div class="ref-item" id="uint-U256-clamp"><a class="ref-name" href="#uint-U256-clamp">uint.U256.clamp</a></div>

```blood sig
pub fn U256.clamp(x: U256, lo: U256, hi: U256) -> U256 requires lo.le(hi)
```

<div class="ref-item" id="uint-U256-clear_bit"><a class="ref-name" href="#uint-U256-clear_bit">uint.U256.clear_bit</a></div>

```blood sig
pub fn U256.clear_bit(x: U256, idx: u64) -> U256 requires idx < 256u64
```

<div class="ref-item" id="uint-U256-cmp"><a class="ref-name" href="#uint-U256-cmp">uint.U256.cmp</a></div>

```blood sig
pub fn U256.cmp(a: U256, b: U256) -> Ordering
```

<div class="ref-item" id="uint-U256-div"><a class="ref-name" href="#uint-U256-div">uint.U256.div</a></div>

```blood sig
pub fn U256.div(a: U256, b: U256) -> U256 fails { std.DivByZero }
```

<div class="ref-item" id="uint-U256-div_ceil"><a class="ref-name" href="#uint-U256-div_ceil">uint.U256.div_ceil</a></div>

```blood sig
pub fn U256.div_ceil(a: U256, b: U256) -> U256 fails { std.DivByZero }
```

Ceiling quotient `ceil(a / b)`, failing `std.DivByZero` when `b == 0`.

<div class="ref-item" id="uint-U256-div_rem"><a class="ref-name" href="#uint-U256-div_rem">uint.U256.div_rem</a></div>

```blood sig
pub fn U256.div_rem(a: U256, b: U256) -> (U256, U256) fails { std.DivByZero }
```

Exact `(quotient, remainder)` of `a / b`, failing `std.DivByZero` when `b == 0`.

<div class="ref-item" id="uint-U256-div_rem_u128"><a class="ref-name" href="#uint-U256-div_rem_u128">uint.U256.div_rem_u128</a></div>

```blood sig
pub fn U256.div_rem_u128(a: U256, d: U128) -> (U128, U128) fails { std.DivByZero, std.Overflow }
```

Exact inverse of `U128.mul_wide`: divides `a: U256` by `d: U128`, failing `std.DivByZero` when
`d == 0` and `std.Overflow` when `a.high_u128() >= d` (quotient does not fit in `U128`).

<div class="ref-item" id="uint-U256-div_rem_u64"><a class="ref-name" href="#uint-U256-div_rem_u64">uint.U256.div_rem_u64</a></div>

```blood sig
pub fn U256.div_rem_u64(a: U256, d: u64) -> (U256, u64) fails { std.DivByZero }
```

Fast single-limb division `a / d`, returning `(quotient, remainder)`.

<div class="ref-item" id="uint-U256-format_dec_into"><a class="ref-name" href="#uint-U256-format_dec_into">uint.U256.format_dec_into</a></div>

```blood sig
pub fn U256.format_dec_into(x: U256, mut out: [u8]) -> u64 fails { std.Overflow }
```

Formats `x` in canonical decimal into `out` (at most 78 bytes), returning the byte count written.

<div class="ref-item" id="uint-U256-format_hex_lower_into"><a class="ref-name" href="#uint-U256-format_hex_lower_into">uint.U256.format_hex_lower_into</a></div>

```blood sig
pub fn U256.format_hex_lower_into(x: U256, mut out: [u8]) -> u64 fails { std.Overflow }
```

Formats `x` in minimal lowercase hex (at most 64 bytes; `"0"` for zero) into `out`.

<div class="ref-item" id="uint-U256-format_hex_upper_into"><a class="ref-name" href="#uint-U256-format_hex_upper_into">uint.U256.format_hex_upper_into</a></div>

```blood sig
pub fn U256.format_hex_upper_into(x: U256, mut out: [u8]) -> u64 fails { std.Overflow }
```

Formats `x` in minimal uppercase hex (at most 64 bytes; `"0"` for zero) into `out`.

<div class="ref-item" id="uint-U256-from_be_bytes"><a class="ref-name" href="#uint-U256-from_be_bytes">uint.U256.from_be_bytes</a></div>

```blood sig
pub fn U256.from_be_bytes(bytes: [u8; 32]) -> U256
```

<div class="ref-item" id="uint-U256-from_be_slice"><a class="ref-name" href="#uint-U256-from_be_slice">uint.U256.from_be_slice</a></div>

```blood sig
pub fn U256.from_be_slice(bytes: [u8]) -> U256 fails { std.Overflow }
```

Decodes `0..=32` big-endian bytes (left-padded with zeros). Fails `std.Overflow` if `bytes.len() > 32`.

<div class="ref-item" id="uint-U256-from_be_slice_exact"><a class="ref-name" href="#uint-U256-from_be_slice_exact">uint.U256.from_be_slice_exact</a></div>

```blood sig
pub fn U256.from_be_slice_exact(bytes: [u8]) -> U256 fails { std.Malformed }
```

Decodes an exact 32-byte big-endian slice. Fails `std.Malformed` if `bytes.len() != 32`.

<div class="ref-item" id="uint-U256-from_halves"><a class="ref-name" href="#uint-U256-from_halves">uint.U256.from_halves</a></div>

```blood sig
pub fn U256.from_halves(hi: U128, lo: U128) -> U256
```

Constructs `hi * 2^128 + lo`.

<div class="ref-item" id="uint-U256-from_le_bytes"><a class="ref-name" href="#uint-U256-from_le_bytes">uint.U256.from_le_bytes</a></div>

```blood sig
pub fn U256.from_le_bytes(bytes: [u8; 32]) -> U256
```

<div class="ref-item" id="uint-U256-from_le_slice"><a class="ref-name" href="#uint-U256-from_le_slice">uint.U256.from_le_slice</a></div>

```blood sig
pub fn U256.from_le_slice(bytes: [u8]) -> U256 fails { std.Overflow }
```

Decodes `0..=32` little-endian bytes (high-padded with zeros). Fails `std.Overflow` if `bytes.len() > 32`.

<div class="ref-item" id="uint-U256-from_le_slice_exact"><a class="ref-name" href="#uint-U256-from_le_slice_exact">uint.U256.from_le_slice_exact</a></div>

```blood sig
pub fn U256.from_le_slice_exact(bytes: [u8]) -> U256 fails { std.Malformed }
```

Decodes an exact 32-byte little-endian slice. Fails `std.Malformed` if `bytes.len() != 32`.

<div class="ref-item" id="uint-U256-from_limbs"><a class="ref-name" href="#uint-U256-from_limbs">uint.U256.from_limbs</a></div>

```blood sig
pub fn U256.from_limbs(limbs: [u64; 4]) -> U256
```

Constructs a `U256` from little-endian `u64` limbs (`limbs[0]` is least significant).

<div class="ref-item" id="uint-U256-from_u128"><a class="ref-name" href="#uint-U256-from_u128">uint.U256.from_u128</a></div>

```blood sig
pub fn U256.from_u128(v: U128) -> U256
```

Zero-extends a `U128` to `U256`.

<div class="ref-item" id="uint-U256-from_u16"><a class="ref-name" href="#uint-U256-from_u16">uint.U256.from_u16</a></div>

```blood sig
pub fn U256.from_u16(v: u16) -> U256
```

<div class="ref-item" id="uint-U256-from_u32"><a class="ref-name" href="#uint-U256-from_u32">uint.U256.from_u32</a></div>

```blood sig
pub fn U256.from_u32(v: u32) -> U256
```

<div class="ref-item" id="uint-U256-from_u64"><a class="ref-name" href="#uint-U256-from_u64">uint.U256.from_u64</a></div>

```blood sig
pub fn U256.from_u64(v: u64) -> U256
```

<div class="ref-item" id="uint-U256-from_u8"><a class="ref-name" href="#uint-U256-from_u8">uint.U256.from_u8</a></div>

```blood sig
pub fn U256.from_u8(v: u8) -> U256
```

<div class="ref-item" id="uint-U256-from_wide"><a class="ref-name" href="#uint-U256-from_wide">uint.U256.from_wide</a></div>

```blood sig
pub fn U256.from_wide(w: std.u64.Wide) -> U256
```

Constructs a `U256` from a `std.u64.Wide` (`w.hi * 2^64 + w.lo`).

<div class="ref-item" id="uint-U256-ge"><a class="ref-name" href="#uint-U256-ge">uint.U256.ge</a></div>

```blood sig
pub fn U256.ge(a: U256, b: U256) -> bool
```

<div class="ref-item" id="uint-U256-gt"><a class="ref-name" href="#uint-U256-gt">uint.U256.gt</a></div>

```blood sig
pub fn U256.gt(a: U256, b: U256) -> bool
```

<div class="ref-item" id="uint-U256-high_u128"><a class="ref-name" href="#uint-U256-high_u128">uint.U256.high_u128</a></div>

```blood sig
pub fn U256.high_u128(x: U256) -> U128
```

<div class="ref-item" id="uint-U256-is_even"><a class="ref-name" href="#uint-U256-is_even">uint.U256.is_even</a></div>

```blood sig
pub fn U256.is_even(x: U256) -> bool
```

<div class="ref-item" id="uint-U256-is_odd"><a class="ref-name" href="#uint-U256-is_odd">uint.U256.is_odd</a></div>

```blood sig
pub fn U256.is_odd(x: U256) -> bool
```

<div class="ref-item" id="uint-U256-is_one"><a class="ref-name" href="#uint-U256-is_one">uint.U256.is_one</a></div>

```blood sig
pub fn U256.is_one(x: U256) -> bool
```

<div class="ref-item" id="uint-U256-is_power_of_two"><a class="ref-name" href="#uint-U256-is_power_of_two">uint.U256.is_power_of_two</a></div>

```blood sig
pub fn U256.is_power_of_two(x: U256) -> bool
```

<div class="ref-item" id="uint-U256-is_zero"><a class="ref-name" href="#uint-U256-is_zero">uint.U256.is_zero</a></div>

```blood sig
pub fn U256.is_zero(x: U256) -> bool
```

<div class="ref-item" id="uint-U256-isqrt"><a class="ref-name" href="#uint-U256-isqrt">uint.U256.isqrt</a></div>

```blood sig
pub fn U256.isqrt(n: U256) -> U256
```

Exact floor integer square root `floor(sqrt(n))` via Zimmermann's loop-free Karatsuba
square root (delegates `<= 128`-bit inputs directly to `U128.isqrt`).

<div class="ref-item" id="uint-U256-le"><a class="ref-name" href="#uint-U256-le">uint.U256.le</a></div>

```blood sig
pub fn U256.le(a: U256, b: U256) -> bool
```

<div class="ref-item" id="uint-U256-leading_zeros"><a class="ref-name" href="#uint-U256-leading_zeros">uint.U256.leading_zeros</a></div>

```blood sig
pub fn U256.leading_zeros(x: U256) -> u64
```

<div class="ref-item" id="uint-U256-limb"><a class="ref-name" href="#uint-U256-limb">uint.U256.limb</a></div>

```blood sig
pub fn U256.limb(x: U256, idx: u64) -> u64 requires idx < 4u64
```

<div class="ref-item" id="uint-U256-low_u128"><a class="ref-name" href="#uint-U256-low_u128">uint.U256.low_u128</a></div>

```blood sig
pub fn U256.low_u128(x: U256) -> U128
```

<div class="ref-item" id="uint-U256-low_u64"><a class="ref-name" href="#uint-U256-low_u64">uint.U256.low_u64</a></div>

```blood sig
pub fn U256.low_u64(x: U256) -> u64
```

<div class="ref-item" id="uint-U256-lt"><a class="ref-name" href="#uint-U256-lt">uint.U256.lt</a></div>

```blood sig
pub fn U256.lt(a: U256, b: U256) -> bool
```

<div class="ref-item" id="uint-U256-max"><a class="ref-name" href="#uint-U256-max">uint.U256.max</a></div>

```blood sig
pub fn U256.max(a: U256, b: U256) -> U256
```

<div class="ref-item" id="uint-U256-min"><a class="ref-name" href="#uint-U256-min">uint.U256.min</a></div>

```blood sig
pub fn U256.min(a: U256, b: U256) -> U256
```

<div class="ref-item" id="uint-U256-mul_add_wide"><a class="ref-name" href="#uint-U256-mul_add_wide">uint.U256.mul_add_wide</a></div>

```blood sig
pub fn U256.mul_add_wide(a: U256, b: U256, add: U256) -> U512
```

Exact 512-bit fused multiply-add `a * b + add` (never overflows since
`(2^256 - 1)^2 + (2^256 - 1) = 2^512 - 2^256 < 2^512`).

<div class="ref-item" id="uint-U256-mul_hi"><a class="ref-name" href="#uint-U256-mul_hi">uint.U256.mul_hi</a></div>

```blood sig
pub fn U256.mul_hi(a: U256, b: U256) -> U256
```

The upper 256 bits of the exact 512-bit product `a * b`.

<div class="ref-item" id="uint-U256-mul_wide"><a class="ref-name" href="#uint-U256-mul_wide">uint.U256.mul_wide</a></div>

```blood sig
pub fn U256.mul_wide(a: U256, b: U256) -> U512
```

Exact double-width 512-bit product of `a` and `b`.

<div class="ref-item" id="uint-U256-one"><a class="ref-name" href="#uint-U256-one">uint.U256.one</a></div>

```blood sig
pub fn U256.one() -> U256
```

<div class="ref-item" id="uint-U256-overflowing_add"><a class="ref-name" href="#uint-U256-overflowing_add">uint.U256.overflowing_add</a></div>

```blood sig
pub fn U256.overflowing_add(a: U256, b: U256) -> (U256, bool)
```

<div class="ref-item" id="uint-U256-overflowing_mul"><a class="ref-name" href="#uint-U256-overflowing_mul">uint.U256.overflowing_mul</a></div>

```blood sig
pub fn U256.overflowing_mul(a: U256, b: U256) -> (U256, bool)
```

<div class="ref-item" id="uint-U256-overflowing_neg"><a class="ref-name" href="#uint-U256-overflowing_neg">uint.U256.overflowing_neg</a></div>

```blood sig
pub fn U256.overflowing_neg(a: U256) -> (U256, bool)
```

<div class="ref-item" id="uint-U256-overflowing_shl"><a class="ref-name" href="#uint-U256-overflowing_shl">uint.U256.overflowing_shl</a></div>

```blood sig
pub fn U256.overflowing_shl(x: U256, shift: u64) -> (U256, bool)
```

<div class="ref-item" id="uint-U256-overflowing_shr"><a class="ref-name" href="#uint-U256-overflowing_shr">uint.U256.overflowing_shr</a></div>

```blood sig
pub fn U256.overflowing_shr(x: U256, shift: u64) -> (U256, bool)
```

<div class="ref-item" id="uint-U256-overflowing_sub"><a class="ref-name" href="#uint-U256-overflowing_sub">uint.U256.overflowing_sub</a></div>

```blood sig
pub fn U256.overflowing_sub(a: U256, b: U256) -> (U256, bool)
```

<div class="ref-item" id="uint-U256-parse"><a class="ref-name" href="#uint-U256-parse">uint.U256.parse</a></div>

```blood sig
pub fn U256.parse(s: str) -> U256 fails { std.Malformed, std.Overflow }
```

Parses an unsigned integer with optional `0x`/`0X`, `0b`/`0B`, or `0o`/`0O` prefix, else decimal.

<div class="ref-item" id="uint-U256-parse_bytes_radix"><a class="ref-name" href="#uint-U256-parse_bytes_radix">uint.U256.parse_bytes_radix</a></div>

```blood sig
pub fn U256.parse_bytes_radix(src: [u8], radix: u32) -> U256 fails { std.Malformed, std.Overflow } requires radix >= 2u32 && radix <= 36u32
```

Parses unsigned ASCII bytes in `radix` (`2..=36`, no prefix).

<div class="ref-item" id="uint-U256-parse_dec"><a class="ref-name" href="#uint-U256-parse_dec">uint.U256.parse_dec</a></div>

```blood sig
pub fn U256.parse_dec(s: str) -> U256 fails { std.Malformed, std.Overflow }
```

Parses an unsigned decimal integer string.

<div class="ref-item" id="uint-U256-parse_hex"><a class="ref-name" href="#uint-U256-parse_hex">uint.U256.parse_hex</a></div>

```blood sig
pub fn U256.parse_hex(s: str) -> U256 fails { std.Malformed, std.Overflow }
```

Parses an unsigned hexadecimal string with an optional `0x`/`0X` prefix.

<div class="ref-item" id="uint-U256-parse_radix"><a class="ref-name" href="#uint-U256-parse_radix">uint.U256.parse_radix</a></div>

```blood sig
pub fn U256.parse_radix(s: str, radix: u32) -> U256 fails { std.Malformed, std.Overflow } requires radix >= 2u32 && radix <= 36u32
```

Parses an unsigned integer string in `radix` (`2..=36`, no prefix).

<div class="ref-item" id="uint-U256-popcount"><a class="ref-name" href="#uint-U256-popcount">uint.U256.popcount</a></div>

```blood sig
pub fn U256.popcount(x: U256) -> u64
```

<div class="ref-item" id="uint-U256-rem"><a class="ref-name" href="#uint-U256-rem">uint.U256.rem</a></div>

```blood sig
pub fn U256.rem(a: U256, b: U256) -> U256 fails { std.DivByZero }
```

<div class="ref-item" id="uint-U256-reverse_bits"><a class="ref-name" href="#uint-U256-reverse_bits">uint.U256.reverse_bits</a></div>

```blood sig
pub fn U256.reverse_bits(x: U256) -> U256
```

<div class="ref-item" id="uint-U256-rotate_left"><a class="ref-name" href="#uint-U256-rotate_left">uint.U256.rotate_left</a></div>

```blood sig
pub fn U256.rotate_left(x: U256, shift: u64) -> U256
```

<div class="ref-item" id="uint-U256-rotate_right"><a class="ref-name" href="#uint-U256-rotate_right">uint.U256.rotate_right</a></div>

```blood sig
pub fn U256.rotate_right(x: U256, shift: u64) -> U256
```

<div class="ref-item" id="uint-U256-saturating_add"><a class="ref-name" href="#uint-U256-saturating_add">uint.U256.saturating_add</a></div>

```blood sig
pub fn U256.saturating_add(a: U256, b: U256) -> U256
```

<div class="ref-item" id="uint-U256-saturating_mul"><a class="ref-name" href="#uint-U256-saturating_mul">uint.U256.saturating_mul</a></div>

```blood sig
pub fn U256.saturating_mul(a: U256, b: U256) -> U256
```

<div class="ref-item" id="uint-U256-saturating_sub"><a class="ref-name" href="#uint-U256-saturating_sub">uint.U256.saturating_sub</a></div>

```blood sig
pub fn U256.saturating_sub(a: U256, b: U256) -> U256
```

<div class="ref-item" id="uint-U256-set_bit"><a class="ref-name" href="#uint-U256-set_bit">uint.U256.set_bit</a></div>

```blood sig
pub fn U256.set_bit(x: U256, idx: u64) -> U256 requires idx < 256u64
```

<div class="ref-item" id="uint-U256-shl"><a class="ref-name" href="#uint-U256-shl">uint.U256.shl</a></div>

```blood sig
pub fn U256.shl(x: U256, shift: u64) -> U256
```

Logical left shift; shifts by `>= 256` return `U256.ZERO`.

<div class="ref-item" id="uint-U256-shr"><a class="ref-name" href="#uint-U256-shr">uint.U256.shr</a></div>

```blood sig
pub fn U256.shr(x: U256, shift: u64) -> U256
```

Logical right shift; shifts by `>= 256` return `U256.ZERO`.

<div class="ref-item" id="uint-U256-split"><a class="ref-name" href="#uint-U256-split">uint.U256.split</a></div>

```blood sig
pub fn U256.split(x: U256) -> (U128, U128)
```

Splits `x` into `(hi, lo)` such that `U256.from_halves(hi, lo) == x`.

<div class="ref-item" id="uint-U256-swap_bytes"><a class="ref-name" href="#uint-U256-swap_bytes">uint.U256.swap_bytes</a></div>

```blood sig
pub fn U256.swap_bytes(x: U256) -> U256
```

<div class="ref-item" id="uint-U256-to_be_bytes"><a class="ref-name" href="#uint-U256-to_be_bytes">uint.U256.to_be_bytes</a></div>

```blood sig
pub fn U256.to_be_bytes(x: U256) -> [u8; 32]
```

<div class="ref-item" id="uint-U256-to_hex_bytes_lower"><a class="ref-name" href="#uint-U256-to_hex_bytes_lower">uint.U256.to_hex_bytes_lower</a></div>

```blood sig
pub fn U256.to_hex_bytes_lower(x: U256) -> [u8; 64]
```

Returns the fixed 64-byte zero-padded lowercase ASCII hexadecimal representation of `x`.

<div class="ref-item" id="uint-U256-to_hex_bytes_upper"><a class="ref-name" href="#uint-U256-to_hex_bytes_upper">uint.U256.to_hex_bytes_upper</a></div>

```blood sig
pub fn U256.to_hex_bytes_upper(x: U256) -> [u8; 64]
```

Returns the fixed 64-byte zero-padded uppercase ASCII hexadecimal representation of `x`.

<div class="ref-item" id="uint-U256-to_le_bytes"><a class="ref-name" href="#uint-U256-to_le_bytes">uint.U256.to_le_bytes</a></div>

```blood sig
pub fn U256.to_le_bytes(x: U256) -> [u8; 32]
```

<div class="ref-item" id="uint-U256-to_limbs"><a class="ref-name" href="#uint-U256-to_limbs">uint.U256.to_limbs</a></div>

```blood sig
pub fn U256.to_limbs(x: U256) -> [u64; 4]
```

<div class="ref-item" id="uint-U256-to_u128_checked"><a class="ref-name" href="#uint-U256-to_u128_checked">uint.U256.to_u128_checked</a></div>

```blood sig
pub fn U256.to_u128_checked(x: U256) -> U128 fails { std.Overflow }
```

<div class="ref-item" id="uint-U256-to_u128_saturating"><a class="ref-name" href="#uint-U256-to_u128_saturating">uint.U256.to_u128_saturating</a></div>

```blood sig
pub fn U256.to_u128_saturating(x: U256) -> U128
```

<div class="ref-item" id="uint-U256-to_u128_wrapping"><a class="ref-name" href="#uint-U256-to_u128_wrapping">uint.U256.to_u128_wrapping</a></div>

```blood sig
pub fn U256.to_u128_wrapping(x: U256) -> U128
```

<div class="ref-item" id="uint-U256-to_u512"><a class="ref-name" href="#uint-U256-to_u512">uint.U256.to_u512</a></div>

```blood sig
pub fn U256.to_u512(x: U256) -> U512
```

Zero-extends `x` to `U512`.

<div class="ref-item" id="uint-U256-to_u64_checked"><a class="ref-name" href="#uint-U256-to_u64_checked">uint.U256.to_u64_checked</a></div>

```blood sig
pub fn U256.to_u64_checked(x: U256) -> u64 fails { std.Overflow }
```

<div class="ref-item" id="uint-U256-to_u64_saturating"><a class="ref-name" href="#uint-U256-to_u64_saturating">uint.U256.to_u64_saturating</a></div>

```blood sig
pub fn U256.to_u64_saturating(x: U256) -> u64
```

<div class="ref-item" id="uint-U256-to_u64_wrapping"><a class="ref-name" href="#uint-U256-to_u64_wrapping">uint.U256.to_u64_wrapping</a></div>

```blood sig
pub fn U256.to_u64_wrapping(x: U256) -> u64
```

<div class="ref-item" id="uint-U256-trailing_zeros"><a class="ref-name" href="#uint-U256-trailing_zeros">uint.U256.trailing_zeros</a></div>

```blood sig
pub fn U256.trailing_zeros(x: U256) -> u64
```

<div class="ref-item" id="uint-U256-wrapping_add"><a class="ref-name" href="#uint-U256-wrapping_add">uint.U256.wrapping_add</a></div>

```blood sig
pub fn U256.wrapping_add(a: U256, b: U256) -> U256
```

<div class="ref-item" id="uint-U256-wrapping_mul"><a class="ref-name" href="#uint-U256-wrapping_mul">uint.U256.wrapping_mul</a></div>

```blood sig
pub fn U256.wrapping_mul(a: U256, b: U256) -> U256
```

Wrapping 256-bit product (`a * b mod 2^256`) using a 10-multiply half-schoolbook expansion.

<div class="ref-item" id="uint-U256-wrapping_mul_u64"><a class="ref-name" href="#uint-U256-wrapping_mul_u64">uint.U256.wrapping_mul_u64</a></div>

```blood sig
pub fn U256.wrapping_mul_u64(a: U256, b: u64) -> U256
```

<div class="ref-item" id="uint-U256-wrapping_neg"><a class="ref-name" href="#uint-U256-wrapping_neg">uint.U256.wrapping_neg</a></div>

```blood sig
pub fn U256.wrapping_neg(a: U256) -> U256
```

<div class="ref-item" id="uint-U256-wrapping_pow"><a class="ref-name" href="#uint-U256-wrapping_pow">uint.U256.wrapping_pow</a></div>

```blood sig
pub fn U256.wrapping_pow(base: U256, exp: u64) -> U256
```

<div class="ref-item" id="uint-U256-wrapping_shl"><a class="ref-name" href="#uint-U256-wrapping_shl">uint.U256.wrapping_shl</a></div>

```blood sig
pub fn U256.wrapping_shl(x: U256, shift: u64) -> U256
```

<div class="ref-item" id="uint-U256-wrapping_shr"><a class="ref-name" href="#uint-U256-wrapping_shr">uint.U256.wrapping_shr</a></div>

```blood sig
pub fn U256.wrapping_shr(x: U256, shift: u64) -> U256
```

<div class="ref-item" id="uint-U256-wrapping_sub"><a class="ref-name" href="#uint-U256-wrapping_sub">uint.U256.wrapping_sub</a></div>

```blood sig
pub fn U256.wrapping_sub(a: U256, b: U256) -> U256
```

<div class="ref-item" id="uint-U256-write_be_into"><a class="ref-name" href="#uint-U256-write_be_into">uint.U256.write_be_into</a></div>

```blood sig
pub fn U256.write_be_into(x: U256, mut out: [u8]) -> u64 fails { std.Overflow }
```

Writes 32 big-endian bytes into `out[0..32]`, returning `32`. Fails `std.Overflow` if `out.len() < 32`.

<div class="ref-item" id="uint-U256-write_le_into"><a class="ref-name" href="#uint-U256-write_le_into">uint.U256.write_le_into</a></div>

```blood sig
pub fn U256.write_le_into(x: U256, mut out: [u8]) -> u64 fails { std.Overflow }
```

Writes 32 little-endian bytes into `out[0..32]`, returning `32`. Fails `std.Overflow` if `out.len() < 32`.

<div class="ref-item" id="uint-U256-zero"><a class="ref-name" href="#uint-U256-zero">uint.U256.zero</a></div>

```blood sig
pub fn U256.zero() -> U256
```

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="uint-Default_for_U256">Default for uint.U256</code> <code id="uint-Eq_for_U256">std.Eq for uint.U256</code> <code id="uint-Hash_for_U256">Hash for uint.U256</code> <code id="uint-Ord_for_U256">std.Ord for uint.U256</code> <code id="uint-Show_for_U256">std.Show for uint.U256</code></p>


## pkg/uint/u512.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="uint-U512"><a class="ref-name" href="#uint-U512">uint.U512</a></div>

```blood sig
pub struct U512 { limbs: [u64; 8] }
```

A 512-bit unsigned integer stored as eight `u64` limbs, least-significant limb first.

<p class="ref-kind">Constants</p>

<div class="ref-item" id="uint-U512-BITS"><a class="ref-name" href="#uint-U512-BITS">uint.U512.BITS</a></div>

```blood sig
pub const U512.BITS: u64
```

<div class="ref-item" id="uint-U512-BYTES"><a class="ref-name" href="#uint-U512-BYTES">uint.U512.BYTES</a></div>

```blood sig
pub const U512.BYTES: u64
```

<div class="ref-item" id="uint-U512-LIMBS"><a class="ref-name" href="#uint-U512-LIMBS">uint.U512.LIMBS</a></div>

```blood sig
pub const U512.LIMBS: u64
```

<div class="ref-item" id="uint-U512-MAX"><a class="ref-name" href="#uint-U512-MAX">uint.U512.MAX</a></div>

```blood sig
pub const U512.MAX: U512
```

<div class="ref-item" id="uint-U512-MIN"><a class="ref-name" href="#uint-U512-MIN">uint.U512.MIN</a></div>

```blood sig
pub const U512.MIN: U512
```

<div class="ref-item" id="uint-U512-ONE"><a class="ref-name" href="#uint-U512-ONE">uint.U512.ONE</a></div>

```blood sig
pub const U512.ONE: U512
```

<div class="ref-item" id="uint-U512-ZERO"><a class="ref-name" href="#uint-U512-ZERO">uint.U512.ZERO</a></div>

```blood sig
pub const U512.ZERO: U512
```

<p class="ref-kind">Functions</p>

<div class="ref-item" id="uint-U512-abs_diff"><a class="ref-name" href="#uint-U512-abs_diff">uint.U512.abs_diff</a></div>

```blood sig
pub fn U512.abs_diff(a: U512, b: U512) -> U512
```

<div class="ref-item" id="uint-U512-bit"><a class="ref-name" href="#uint-U512-bit">uint.U512.bit</a></div>

```blood sig
pub fn U512.bit(x: U512, idx: u64) -> bool requires idx < 512u64
```

<div class="ref-item" id="uint-U512-bit_and"><a class="ref-name" href="#uint-U512-bit_and">uint.U512.bit_and</a></div>

```blood sig
pub fn U512.bit_and(a: U512, b: U512) -> U512
```

<div class="ref-item" id="uint-U512-bit_len"><a class="ref-name" href="#uint-U512-bit_len">uint.U512.bit_len</a></div>

```blood sig
pub fn U512.bit_len(x: U512) -> u64
```

<div class="ref-item" id="uint-U512-bit_not"><a class="ref-name" href="#uint-U512-bit_not">uint.U512.bit_not</a></div>

```blood sig
pub fn U512.bit_not(a: U512) -> U512
```

<div class="ref-item" id="uint-U512-bit_or"><a class="ref-name" href="#uint-U512-bit_or">uint.U512.bit_or</a></div>

```blood sig
pub fn U512.bit_or(a: U512, b: U512) -> U512
```

<div class="ref-item" id="uint-U512-bit_xor"><a class="ref-name" href="#uint-U512-bit_xor">uint.U512.bit_xor</a></div>

```blood sig
pub fn U512.bit_xor(a: U512, b: U512) -> U512
```

<div class="ref-item" id="uint-U512-borrowing_sub"><a class="ref-name" href="#uint-U512-borrowing_sub">uint.U512.borrowing_sub</a></div>

```blood sig
pub fn U512.borrowing_sub(a: U512, b: U512, borrow: bool) -> (U512, bool)
```

<div class="ref-item" id="uint-U512-byte_len"><a class="ref-name" href="#uint-U512-byte_len">uint.U512.byte_len</a></div>

```blood sig
pub fn U512.byte_len(x: U512) -> u64
```

<div class="ref-item" id="uint-U512-carrying_add"><a class="ref-name" href="#uint-U512-carrying_add">uint.U512.carrying_add</a></div>

```blood sig
pub fn U512.carrying_add(a: U512, b: U512, carry: bool) -> (U512, bool)
```

<div class="ref-item" id="uint-U512-carrying_mul_u64"><a class="ref-name" href="#uint-U512-carrying_mul_u64">uint.U512.carrying_mul_u64</a></div>

```blood sig
pub fn U512.carrying_mul_u64(a: U512, b: u64, carry: u64) -> (U512, u64)
```

Exact `a * b + carry` for scalar `b: u64`, returning `(low_512, carry_out_u64)`.

<div class="ref-item" id="uint-U512-checked_add"><a class="ref-name" href="#uint-U512-checked_add">uint.U512.checked_add</a></div>

```blood sig
pub fn U512.checked_add(a: U512, b: U512) -> U512 fails { std.Overflow }
```

<div class="ref-item" id="uint-U512-checked_mul"><a class="ref-name" href="#uint-U512-checked_mul">uint.U512.checked_mul</a></div>

```blood sig
pub fn U512.checked_mul(a: U512, b: U512) -> U512 fails { std.Overflow }
```

<div class="ref-item" id="uint-U512-checked_neg"><a class="ref-name" href="#uint-U512-checked_neg">uint.U512.checked_neg</a></div>

```blood sig
pub fn U512.checked_neg(a: U512) -> U512 fails { std.Overflow }
```

<div class="ref-item" id="uint-U512-checked_pow"><a class="ref-name" href="#uint-U512-checked_pow">uint.U512.checked_pow</a></div>

```blood sig
pub fn U512.checked_pow(base: U512, exp: u64) -> U512 fails { std.Overflow }
```

<div class="ref-item" id="uint-U512-checked_shl"><a class="ref-name" href="#uint-U512-checked_shl">uint.U512.checked_shl</a></div>

```blood sig
pub fn U512.checked_shl(x: U512, shift: u64) -> U512 fails { std.Overflow }
```

<div class="ref-item" id="uint-U512-checked_shr"><a class="ref-name" href="#uint-U512-checked_shr">uint.U512.checked_shr</a></div>

```blood sig
pub fn U512.checked_shr(x: U512, shift: u64) -> U512 fails { std.Overflow }
```

<div class="ref-item" id="uint-U512-checked_sub"><a class="ref-name" href="#uint-U512-checked_sub">uint.U512.checked_sub</a></div>

```blood sig
pub fn U512.checked_sub(a: U512, b: U512) -> U512 fails { std.Overflow }
```

<div class="ref-item" id="uint-U512-clamp"><a class="ref-name" href="#uint-U512-clamp">uint.U512.clamp</a></div>

```blood sig
pub fn U512.clamp(x: U512, lo: U512, hi: U512) -> U512 requires lo.le(hi)
```

<div class="ref-item" id="uint-U512-clear_bit"><a class="ref-name" href="#uint-U512-clear_bit">uint.U512.clear_bit</a></div>

```blood sig
pub fn U512.clear_bit(x: U512, idx: u64) -> U512 requires idx < 512u64
```

<div class="ref-item" id="uint-U512-cmp"><a class="ref-name" href="#uint-U512-cmp">uint.U512.cmp</a></div>

```blood sig
pub fn U512.cmp(a: U512, b: U512) -> Ordering
```

<div class="ref-item" id="uint-U512-div"><a class="ref-name" href="#uint-U512-div">uint.U512.div</a></div>

```blood sig
pub fn U512.div(a: U512, b: U512) -> U512 fails { std.DivByZero }
```

<div class="ref-item" id="uint-U512-div_ceil"><a class="ref-name" href="#uint-U512-div_ceil">uint.U512.div_ceil</a></div>

```blood sig
pub fn U512.div_ceil(a: U512, b: U512) -> U512 fails { std.DivByZero }
```

Ceiling quotient `ceil(a / b)`, failing `std.DivByZero` when `b == 0`.

<div class="ref-item" id="uint-U512-div_rem"><a class="ref-name" href="#uint-U512-div_rem">uint.U512.div_rem</a></div>

```blood sig
pub fn U512.div_rem(a: U512, b: U512) -> (U512, U512) fails { std.DivByZero }
```

Exact `(quotient, remainder)` of `a / b`, failing `std.DivByZero` when `b == 0`.

<div class="ref-item" id="uint-U512-div_rem_u256"><a class="ref-name" href="#uint-U512-div_rem_u256">uint.U512.div_rem_u256</a></div>

```blood sig
pub fn U512.div_rem_u256(a: U512, d: U256) -> (U256, U256) fails { std.DivByZero, std.Overflow }
```

Exact inverse of `U256.mul_wide`: divides `a: U512` by `d: U256`, failing `std.DivByZero` when
`d == 0` and `std.Overflow` when `a.high_u256() >= d` (quotient does not fit in `U256`).

<div class="ref-item" id="uint-U512-div_rem_u64"><a class="ref-name" href="#uint-U512-div_rem_u64">uint.U512.div_rem_u64</a></div>

```blood sig
pub fn U512.div_rem_u64(a: U512, d: u64) -> (U512, u64) fails { std.DivByZero }
```

Fast single-limb division `a / d`, returning `(quotient, remainder)`.

<div class="ref-item" id="uint-U512-format_dec_into"><a class="ref-name" href="#uint-U512-format_dec_into">uint.U512.format_dec_into</a></div>

```blood sig
pub fn U512.format_dec_into(x: U512, mut out: [u8]) -> u64 fails { std.Overflow }
```

Formats `x` in canonical decimal into `out` (at most 155 bytes), returning the byte count written.

<div class="ref-item" id="uint-U512-format_hex_lower_into"><a class="ref-name" href="#uint-U512-format_hex_lower_into">uint.U512.format_hex_lower_into</a></div>

```blood sig
pub fn U512.format_hex_lower_into(x: U512, mut out: [u8]) -> u64 fails { std.Overflow }
```

Formats `x` in minimal lowercase hex (at most 128 bytes; `"0"` for zero) into `out`.

<div class="ref-item" id="uint-U512-format_hex_upper_into"><a class="ref-name" href="#uint-U512-format_hex_upper_into">uint.U512.format_hex_upper_into</a></div>

```blood sig
pub fn U512.format_hex_upper_into(x: U512, mut out: [u8]) -> u64 fails { std.Overflow }
```

Formats `x` in minimal uppercase hex (at most 128 bytes; `"0"` for zero) into `out`.

<div class="ref-item" id="uint-U512-from_be_bytes"><a class="ref-name" href="#uint-U512-from_be_bytes">uint.U512.from_be_bytes</a></div>

```blood sig
pub fn U512.from_be_bytes(bytes: [u8; 64]) -> U512
```

<div class="ref-item" id="uint-U512-from_be_slice"><a class="ref-name" href="#uint-U512-from_be_slice">uint.U512.from_be_slice</a></div>

```blood sig
pub fn U512.from_be_slice(bytes: [u8]) -> U512 fails { std.Overflow }
```

Decodes `0..=64` big-endian bytes (left-padded with zeros). Fails `std.Overflow` if `bytes.len() > 64`.

<div class="ref-item" id="uint-U512-from_be_slice_exact"><a class="ref-name" href="#uint-U512-from_be_slice_exact">uint.U512.from_be_slice_exact</a></div>

```blood sig
pub fn U512.from_be_slice_exact(bytes: [u8]) -> U512 fails { std.Malformed }
```

Decodes an exact 64-byte big-endian slice. Fails `std.Malformed` if `bytes.len() != 64`.

<div class="ref-item" id="uint-U512-from_halves"><a class="ref-name" href="#uint-U512-from_halves">uint.U512.from_halves</a></div>

```blood sig
pub fn U512.from_halves(hi: U256, lo: U256) -> U512
```

Constructs `hi * 2^256 + lo`.

<div class="ref-item" id="uint-U512-from_le_bytes"><a class="ref-name" href="#uint-U512-from_le_bytes">uint.U512.from_le_bytes</a></div>

```blood sig
pub fn U512.from_le_bytes(bytes: [u8; 64]) -> U512
```

<div class="ref-item" id="uint-U512-from_le_slice"><a class="ref-name" href="#uint-U512-from_le_slice">uint.U512.from_le_slice</a></div>

```blood sig
pub fn U512.from_le_slice(bytes: [u8]) -> U512 fails { std.Overflow }
```

Decodes `0..=64` little-endian bytes (high-padded with zeros). Fails `std.Overflow` if `bytes.len() > 64`.

<div class="ref-item" id="uint-U512-from_le_slice_exact"><a class="ref-name" href="#uint-U512-from_le_slice_exact">uint.U512.from_le_slice_exact</a></div>

```blood sig
pub fn U512.from_le_slice_exact(bytes: [u8]) -> U512 fails { std.Malformed }
```

Decodes an exact 64-byte little-endian slice. Fails `std.Malformed` if `bytes.len() != 64`.

<div class="ref-item" id="uint-U512-from_limbs"><a class="ref-name" href="#uint-U512-from_limbs">uint.U512.from_limbs</a></div>

```blood sig
pub fn U512.from_limbs(limbs: [u64; 8]) -> U512
```

Constructs a `U512` from little-endian `u64` limbs (`limbs[0]` is least significant).

<div class="ref-item" id="uint-U512-from_u128"><a class="ref-name" href="#uint-U512-from_u128">uint.U512.from_u128</a></div>

```blood sig
pub fn U512.from_u128(v: U128) -> U512
```

<div class="ref-item" id="uint-U512-from_u16"><a class="ref-name" href="#uint-U512-from_u16">uint.U512.from_u16</a></div>

```blood sig
pub fn U512.from_u16(v: u16) -> U512
```

<div class="ref-item" id="uint-U512-from_u256"><a class="ref-name" href="#uint-U512-from_u256">uint.U512.from_u256</a></div>

```blood sig
pub fn U512.from_u256(v: U256) -> U512
```

<div class="ref-item" id="uint-U512-from_u32"><a class="ref-name" href="#uint-U512-from_u32">uint.U512.from_u32</a></div>

```blood sig
pub fn U512.from_u32(v: u32) -> U512
```

<div class="ref-item" id="uint-U512-from_u64"><a class="ref-name" href="#uint-U512-from_u64">uint.U512.from_u64</a></div>

```blood sig
pub fn U512.from_u64(v: u64) -> U512
```

<div class="ref-item" id="uint-U512-from_u8"><a class="ref-name" href="#uint-U512-from_u8">uint.U512.from_u8</a></div>

```blood sig
pub fn U512.from_u8(v: u8) -> U512
```

<div class="ref-item" id="uint-U512-from_wide"><a class="ref-name" href="#uint-U512-from_wide">uint.U512.from_wide</a></div>

```blood sig
pub fn U512.from_wide(w: std.u64.Wide) -> U512
```

Constructs a `U512` from a `std.u64.Wide` (`w.hi * 2^64 + w.lo`).

<div class="ref-item" id="uint-U512-ge"><a class="ref-name" href="#uint-U512-ge">uint.U512.ge</a></div>

```blood sig
pub fn U512.ge(a: U512, b: U512) -> bool
```

<div class="ref-item" id="uint-U512-gt"><a class="ref-name" href="#uint-U512-gt">uint.U512.gt</a></div>

```blood sig
pub fn U512.gt(a: U512, b: U512) -> bool
```

<div class="ref-item" id="uint-U512-high_u256"><a class="ref-name" href="#uint-U512-high_u256">uint.U512.high_u256</a></div>

```blood sig
pub fn U512.high_u256(x: U512) -> U256
```

<div class="ref-item" id="uint-U512-is_even"><a class="ref-name" href="#uint-U512-is_even">uint.U512.is_even</a></div>

```blood sig
pub fn U512.is_even(x: U512) -> bool
```

<div class="ref-item" id="uint-U512-is_odd"><a class="ref-name" href="#uint-U512-is_odd">uint.U512.is_odd</a></div>

```blood sig
pub fn U512.is_odd(x: U512) -> bool
```

<div class="ref-item" id="uint-U512-is_one"><a class="ref-name" href="#uint-U512-is_one">uint.U512.is_one</a></div>

```blood sig
pub fn U512.is_one(x: U512) -> bool
```

<div class="ref-item" id="uint-U512-is_power_of_two"><a class="ref-name" href="#uint-U512-is_power_of_two">uint.U512.is_power_of_two</a></div>

```blood sig
pub fn U512.is_power_of_two(x: U512) -> bool
```

<div class="ref-item" id="uint-U512-is_zero"><a class="ref-name" href="#uint-U512-is_zero">uint.U512.is_zero</a></div>

```blood sig
pub fn U512.is_zero(x: U512) -> bool
```

<div class="ref-item" id="uint-U512-isqrt"><a class="ref-name" href="#uint-U512-isqrt">uint.U512.isqrt</a></div>

```blood sig
pub fn U512.isqrt(n: U512) -> U512
```

Exact floor integer square root `floor(sqrt(n))` via Zimmermann's loop-free Karatsuba
square root (delegates `<= 256`-bit inputs directly to `U256.isqrt`).

<div class="ref-item" id="uint-U512-le"><a class="ref-name" href="#uint-U512-le">uint.U512.le</a></div>

```blood sig
pub fn U512.le(a: U512, b: U512) -> bool
```

<div class="ref-item" id="uint-U512-leading_zeros"><a class="ref-name" href="#uint-U512-leading_zeros">uint.U512.leading_zeros</a></div>

```blood sig
pub fn U512.leading_zeros(x: U512) -> u64
```

<div class="ref-item" id="uint-U512-limb"><a class="ref-name" href="#uint-U512-limb">uint.U512.limb</a></div>

```blood sig
pub fn U512.limb(x: U512, idx: u64) -> u64 requires idx < 8u64
```

<div class="ref-item" id="uint-U512-low_u128"><a class="ref-name" href="#uint-U512-low_u128">uint.U512.low_u128</a></div>

```blood sig
pub fn U512.low_u128(x: U512) -> U128
```

<div class="ref-item" id="uint-U512-low_u256"><a class="ref-name" href="#uint-U512-low_u256">uint.U512.low_u256</a></div>

```blood sig
pub fn U512.low_u256(x: U512) -> U256
```

<div class="ref-item" id="uint-U512-low_u64"><a class="ref-name" href="#uint-U512-low_u64">uint.U512.low_u64</a></div>

```blood sig
pub fn U512.low_u64(x: U512) -> u64
```

<div class="ref-item" id="uint-U512-lt"><a class="ref-name" href="#uint-U512-lt">uint.U512.lt</a></div>

```blood sig
pub fn U512.lt(a: U512, b: U512) -> bool
```

<div class="ref-item" id="uint-U512-max"><a class="ref-name" href="#uint-U512-max">uint.U512.max</a></div>

```blood sig
pub fn U512.max(a: U512, b: U512) -> U512
```

<div class="ref-item" id="uint-U512-min"><a class="ref-name" href="#uint-U512-min">uint.U512.min</a></div>

```blood sig
pub fn U512.min(a: U512, b: U512) -> U512
```

<div class="ref-item" id="uint-U512-mul_hi"><a class="ref-name" href="#uint-U512-mul_hi">uint.U512.mul_hi</a></div>

```blood sig
pub fn U512.mul_hi(a: U512, b: U512) -> U512
```

The upper 512 bits of the exact 1024-bit product `a * b`.

<div class="ref-item" id="uint-U512-one"><a class="ref-name" href="#uint-U512-one">uint.U512.one</a></div>

```blood sig
pub fn U512.one() -> U512
```

<div class="ref-item" id="uint-U512-overflowing_add"><a class="ref-name" href="#uint-U512-overflowing_add">uint.U512.overflowing_add</a></div>

```blood sig
pub fn U512.overflowing_add(a: U512, b: U512) -> (U512, bool)
```

<div class="ref-item" id="uint-U512-overflowing_mul"><a class="ref-name" href="#uint-U512-overflowing_mul">uint.U512.overflowing_mul</a></div>

```blood sig
pub fn U512.overflowing_mul(a: U512, b: U512) -> (U512, bool)
```

<div class="ref-item" id="uint-U512-overflowing_neg"><a class="ref-name" href="#uint-U512-overflowing_neg">uint.U512.overflowing_neg</a></div>

```blood sig
pub fn U512.overflowing_neg(a: U512) -> (U512, bool)
```

<div class="ref-item" id="uint-U512-overflowing_shl"><a class="ref-name" href="#uint-U512-overflowing_shl">uint.U512.overflowing_shl</a></div>

```blood sig
pub fn U512.overflowing_shl(x: U512, shift: u64) -> (U512, bool)
```

<div class="ref-item" id="uint-U512-overflowing_shr"><a class="ref-name" href="#uint-U512-overflowing_shr">uint.U512.overflowing_shr</a></div>

```blood sig
pub fn U512.overflowing_shr(x: U512, shift: u64) -> (U512, bool)
```

<div class="ref-item" id="uint-U512-overflowing_sub"><a class="ref-name" href="#uint-U512-overflowing_sub">uint.U512.overflowing_sub</a></div>

```blood sig
pub fn U512.overflowing_sub(a: U512, b: U512) -> (U512, bool)
```

<div class="ref-item" id="uint-U512-parse"><a class="ref-name" href="#uint-U512-parse">uint.U512.parse</a></div>

```blood sig
pub fn U512.parse(s: str) -> U512 fails { std.Malformed, std.Overflow }
```

Parses an unsigned integer with optional `0x`/`0X`, `0b`/`0B`, or `0o`/`0O` prefix, else decimal.

<div class="ref-item" id="uint-U512-parse_bytes_radix"><a class="ref-name" href="#uint-U512-parse_bytes_radix">uint.U512.parse_bytes_radix</a></div>

```blood sig
pub fn U512.parse_bytes_radix(src: [u8], radix: u32) -> U512 fails { std.Malformed, std.Overflow } requires radix >= 2u32 && radix <= 36u32
```

Parses unsigned ASCII bytes in `radix` (`2..=36`, no prefix).

<div class="ref-item" id="uint-U512-parse_dec"><a class="ref-name" href="#uint-U512-parse_dec">uint.U512.parse_dec</a></div>

```blood sig
pub fn U512.parse_dec(s: str) -> U512 fails { std.Malformed, std.Overflow }
```

Parses an unsigned decimal integer string.

<div class="ref-item" id="uint-U512-parse_hex"><a class="ref-name" href="#uint-U512-parse_hex">uint.U512.parse_hex</a></div>

```blood sig
pub fn U512.parse_hex(s: str) -> U512 fails { std.Malformed, std.Overflow }
```

Parses an unsigned hexadecimal string with an optional `0x`/`0X` prefix.

<div class="ref-item" id="uint-U512-parse_radix"><a class="ref-name" href="#uint-U512-parse_radix">uint.U512.parse_radix</a></div>

```blood sig
pub fn U512.parse_radix(s: str, radix: u32) -> U512 fails { std.Malformed, std.Overflow } requires radix >= 2u32 && radix <= 36u32
```

Parses an unsigned integer string in `radix` (`2..=36`, no prefix).

<div class="ref-item" id="uint-U512-popcount"><a class="ref-name" href="#uint-U512-popcount">uint.U512.popcount</a></div>

```blood sig
pub fn U512.popcount(x: U512) -> u64
```

<div class="ref-item" id="uint-U512-rem"><a class="ref-name" href="#uint-U512-rem">uint.U512.rem</a></div>

```blood sig
pub fn U512.rem(a: U512, b: U512) -> U512 fails { std.DivByZero }
```

<div class="ref-item" id="uint-U512-reverse_bits"><a class="ref-name" href="#uint-U512-reverse_bits">uint.U512.reverse_bits</a></div>

```blood sig
pub fn U512.reverse_bits(x: U512) -> U512
```

<div class="ref-item" id="uint-U512-rotate_left"><a class="ref-name" href="#uint-U512-rotate_left">uint.U512.rotate_left</a></div>

```blood sig
pub fn U512.rotate_left(x: U512, shift: u64) -> U512
```

<div class="ref-item" id="uint-U512-rotate_right"><a class="ref-name" href="#uint-U512-rotate_right">uint.U512.rotate_right</a></div>

```blood sig
pub fn U512.rotate_right(x: U512, shift: u64) -> U512
```

<div class="ref-item" id="uint-U512-saturating_add"><a class="ref-name" href="#uint-U512-saturating_add">uint.U512.saturating_add</a></div>

```blood sig
pub fn U512.saturating_add(a: U512, b: U512) -> U512
```

<div class="ref-item" id="uint-U512-saturating_mul"><a class="ref-name" href="#uint-U512-saturating_mul">uint.U512.saturating_mul</a></div>

```blood sig
pub fn U512.saturating_mul(a: U512, b: U512) -> U512
```

<div class="ref-item" id="uint-U512-saturating_sub"><a class="ref-name" href="#uint-U512-saturating_sub">uint.U512.saturating_sub</a></div>

```blood sig
pub fn U512.saturating_sub(a: U512, b: U512) -> U512
```

<div class="ref-item" id="uint-U512-set_bit"><a class="ref-name" href="#uint-U512-set_bit">uint.U512.set_bit</a></div>

```blood sig
pub fn U512.set_bit(x: U512, idx: u64) -> U512 requires idx < 512u64
```

<div class="ref-item" id="uint-U512-shl"><a class="ref-name" href="#uint-U512-shl">uint.U512.shl</a></div>

```blood sig
pub fn U512.shl(x: U512, shift: u64) -> U512
```

Logical left shift; shifts by `>= 512` return `U512.ZERO`.

<div class="ref-item" id="uint-U512-shr"><a class="ref-name" href="#uint-U512-shr">uint.U512.shr</a></div>

```blood sig
pub fn U512.shr(x: U512, shift: u64) -> U512
```

Logical right shift; shifts by `>= 512` return `U512.ZERO`.

<div class="ref-item" id="uint-U512-split"><a class="ref-name" href="#uint-U512-split">uint.U512.split</a></div>

```blood sig
pub fn U512.split(x: U512) -> (U256, U256)
```

Splits `x` into `(hi, lo)` such that `U512.from_halves(hi, lo) == x`.

<div class="ref-item" id="uint-U512-swap_bytes"><a class="ref-name" href="#uint-U512-swap_bytes">uint.U512.swap_bytes</a></div>

```blood sig
pub fn U512.swap_bytes(x: U512) -> U512
```

<div class="ref-item" id="uint-U512-to_be_bytes"><a class="ref-name" href="#uint-U512-to_be_bytes">uint.U512.to_be_bytes</a></div>

```blood sig
pub fn U512.to_be_bytes(x: U512) -> [u8; 64]
```

<div class="ref-item" id="uint-U512-to_hex_bytes_lower"><a class="ref-name" href="#uint-U512-to_hex_bytes_lower">uint.U512.to_hex_bytes_lower</a></div>

```blood sig
pub fn U512.to_hex_bytes_lower(x: U512) -> [u8; 128]
```

Returns the fixed 128-byte zero-padded lowercase ASCII hexadecimal representation of `x`.

<div class="ref-item" id="uint-U512-to_hex_bytes_upper"><a class="ref-name" href="#uint-U512-to_hex_bytes_upper">uint.U512.to_hex_bytes_upper</a></div>

```blood sig
pub fn U512.to_hex_bytes_upper(x: U512) -> [u8; 128]
```

Returns the fixed 128-byte zero-padded uppercase ASCII hexadecimal representation of `x`.

<div class="ref-item" id="uint-U512-to_le_bytes"><a class="ref-name" href="#uint-U512-to_le_bytes">uint.U512.to_le_bytes</a></div>

```blood sig
pub fn U512.to_le_bytes(x: U512) -> [u8; 64]
```

<div class="ref-item" id="uint-U512-to_limbs"><a class="ref-name" href="#uint-U512-to_limbs">uint.U512.to_limbs</a></div>

```blood sig
pub fn U512.to_limbs(x: U512) -> [u64; 8]
```

<div class="ref-item" id="uint-U512-to_u128_checked"><a class="ref-name" href="#uint-U512-to_u128_checked">uint.U512.to_u128_checked</a></div>

```blood sig
pub fn U512.to_u128_checked(x: U512) -> U128 fails { std.Overflow }
```

<div class="ref-item" id="uint-U512-to_u128_saturating"><a class="ref-name" href="#uint-U512-to_u128_saturating">uint.U512.to_u128_saturating</a></div>

```blood sig
pub fn U512.to_u128_saturating(x: U512) -> U128
```

<div class="ref-item" id="uint-U512-to_u128_wrapping"><a class="ref-name" href="#uint-U512-to_u128_wrapping">uint.U512.to_u128_wrapping</a></div>

```blood sig
pub fn U512.to_u128_wrapping(x: U512) -> U128
```

<div class="ref-item" id="uint-U512-to_u256_checked"><a class="ref-name" href="#uint-U512-to_u256_checked">uint.U512.to_u256_checked</a></div>

```blood sig
pub fn U512.to_u256_checked(x: U512) -> U256 fails { std.Overflow }
```

<div class="ref-item" id="uint-U512-to_u256_saturating"><a class="ref-name" href="#uint-U512-to_u256_saturating">uint.U512.to_u256_saturating</a></div>

```blood sig
pub fn U512.to_u256_saturating(x: U512) -> U256
```

<div class="ref-item" id="uint-U512-to_u256_wrapping"><a class="ref-name" href="#uint-U512-to_u256_wrapping">uint.U512.to_u256_wrapping</a></div>

```blood sig
pub fn U512.to_u256_wrapping(x: U512) -> U256
```

<div class="ref-item" id="uint-U512-to_u64_checked"><a class="ref-name" href="#uint-U512-to_u64_checked">uint.U512.to_u64_checked</a></div>

```blood sig
pub fn U512.to_u64_checked(x: U512) -> u64 fails { std.Overflow }
```

<div class="ref-item" id="uint-U512-to_u64_saturating"><a class="ref-name" href="#uint-U512-to_u64_saturating">uint.U512.to_u64_saturating</a></div>

```blood sig
pub fn U512.to_u64_saturating(x: U512) -> u64
```

<div class="ref-item" id="uint-U512-to_u64_wrapping"><a class="ref-name" href="#uint-U512-to_u64_wrapping">uint.U512.to_u64_wrapping</a></div>

```blood sig
pub fn U512.to_u64_wrapping(x: U512) -> u64
```

<div class="ref-item" id="uint-U512-trailing_zeros"><a class="ref-name" href="#uint-U512-trailing_zeros">uint.U512.trailing_zeros</a></div>

```blood sig
pub fn U512.trailing_zeros(x: U512) -> u64
```

<div class="ref-item" id="uint-U512-wrapping_add"><a class="ref-name" href="#uint-U512-wrapping_add">uint.U512.wrapping_add</a></div>

```blood sig
pub fn U512.wrapping_add(a: U512, b: U512) -> U512
```

<div class="ref-item" id="uint-U512-wrapping_mul"><a class="ref-name" href="#uint-U512-wrapping_mul">uint.U512.wrapping_mul</a></div>

```blood sig
pub fn U512.wrapping_mul(a: U512, b: U512) -> U512
```

Wrapping 512-bit product (`a * b mod 2^512`), computing only the low 8 limbs.

<div class="ref-item" id="uint-U512-wrapping_mul_u64"><a class="ref-name" href="#uint-U512-wrapping_mul_u64">uint.U512.wrapping_mul_u64</a></div>

```blood sig
pub fn U512.wrapping_mul_u64(a: U512, b: u64) -> U512
```

<div class="ref-item" id="uint-U512-wrapping_neg"><a class="ref-name" href="#uint-U512-wrapping_neg">uint.U512.wrapping_neg</a></div>

```blood sig
pub fn U512.wrapping_neg(a: U512) -> U512
```

<div class="ref-item" id="uint-U512-wrapping_pow"><a class="ref-name" href="#uint-U512-wrapping_pow">uint.U512.wrapping_pow</a></div>

```blood sig
pub fn U512.wrapping_pow(base: U512, exp: u64) -> U512
```

<div class="ref-item" id="uint-U512-wrapping_shl"><a class="ref-name" href="#uint-U512-wrapping_shl">uint.U512.wrapping_shl</a></div>

```blood sig
pub fn U512.wrapping_shl(x: U512, shift: u64) -> U512
```

<div class="ref-item" id="uint-U512-wrapping_shr"><a class="ref-name" href="#uint-U512-wrapping_shr">uint.U512.wrapping_shr</a></div>

```blood sig
pub fn U512.wrapping_shr(x: U512, shift: u64) -> U512
```

<div class="ref-item" id="uint-U512-wrapping_sub"><a class="ref-name" href="#uint-U512-wrapping_sub">uint.U512.wrapping_sub</a></div>

```blood sig
pub fn U512.wrapping_sub(a: U512, b: U512) -> U512
```

<div class="ref-item" id="uint-U512-write_be_into"><a class="ref-name" href="#uint-U512-write_be_into">uint.U512.write_be_into</a></div>

```blood sig
pub fn U512.write_be_into(x: U512, mut out: [u8]) -> u64 fails { std.Overflow }
```

Writes 64 big-endian bytes into `out[0..64]`, returning `64`. Fails `std.Overflow` if `out.len() < 64`.

<div class="ref-item" id="uint-U512-write_le_into"><a class="ref-name" href="#uint-U512-write_le_into">uint.U512.write_le_into</a></div>

```blood sig
pub fn U512.write_le_into(x: U512, mut out: [u8]) -> u64 fails { std.Overflow }
```

Writes 64 little-endian bytes into `out[0..64]`, returning `64`. Fails `std.Overflow` if `out.len() < 64`.

<div class="ref-item" id="uint-U512-zero"><a class="ref-name" href="#uint-U512-zero">uint.U512.zero</a></div>

```blood sig
pub fn U512.zero() -> U512
```

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="uint-Default_for_U512">Default for uint.U512</code> <code id="uint-Eq_for_U512">std.Eq for uint.U512</code> <code id="uint-Hash_for_U512">Hash for uint.U512</code> <code id="uint-Ord_for_U512">std.Ord for uint.U512</code> <code id="uint-Show_for_U512">std.Show for uint.U512</code></p>

