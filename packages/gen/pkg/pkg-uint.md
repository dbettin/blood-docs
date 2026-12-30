---
title: uint
description: Early. 128, 256 and 512-bit unsigned integers. 358 public items.
---

```sh
blood pkg add uint
```

This page has the README from [pkg/uint](https://github.com/anomalyco/blood/tree/v0.0.28/pkg/uint) at v0.0.28, then [every public item](#api). The README's code samples are upstream's and weren't compiled for this site.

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

Generated with `blood map` and `blood show` from blood 0.0.28. Parameters borrow unless the signature says `mut` or `move`.

<div class="ref-start"></div>

## Structs

<div class="ref-item" id="uint-U128"><a class="ref-name" href="#uint-U128">uint.U128</a><a class="ref-of" href="#of-uint-U128">108 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u128.blood#L11" target="_blank" rel="noopener" title="uint.U128 on GitHub">pkg/uint/u128.blood ↗</a></div>

```blood sig
pub struct uint.U128 { limbs: [u64; 2] }
```

A 128-bit unsigned integer stored as two `u64` limbs, least-significant limb first.

<div class="ref-members" id="of-uint-U128">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="uint-U128-abs_diff" data-of="uint.U128"><a class="ref-name" href="#uint-U128-abs_diff">uint.U128.abs_diff</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u128.blood#L675" target="_blank" rel="noopener" title="uint.U128.abs_diff on GitHub">pkg/uint/u128.blood ↗</a></div>

```blood sig
pub fn uint.U128.abs_diff(a: U128, b: U128) -> U128
```

<div class="ref-item" id="uint-U128-bit" data-of="uint.U128"><a class="ref-name" href="#uint-U128-bit">uint.U128.bit</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u128.blood#L458" target="_blank" rel="noopener" title="uint.U128.bit on GitHub">pkg/uint/u128.blood ↗</a></div>

```blood sig
pub fn uint.U128.bit(x: U128, idx: u64) -> bool requires idx < 128u64
```

<div class="ref-item" id="uint-U128-bit_and" data-of="uint.U128"><a class="ref-name" href="#uint-U128-bit_and">uint.U128.bit_and</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u128.blood#L438" target="_blank" rel="noopener" title="uint.U128.bit_and on GitHub">pkg/uint/u128.blood ↗</a></div>

```blood sig
pub fn uint.U128.bit_and(a: U128, b: U128) -> U128
```

<div class="ref-item" id="uint-U128-bit_len" data-of="uint.U128"><a class="ref-name" href="#uint-U128-bit_len">uint.U128.bit_len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u128.blood#L495" target="_blank" rel="noopener" title="uint.U128.bit_len on GitHub">pkg/uint/u128.blood ↗</a></div>

```blood sig
pub fn uint.U128.bit_len(x: U128) -> u64
```

<div class="ref-item" id="uint-U128-bit_not" data-of="uint.U128"><a class="ref-name" href="#uint-U128-bit_not">uint.U128.bit_not</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u128.blood#L453" target="_blank" rel="noopener" title="uint.U128.bit_not on GitHub">pkg/uint/u128.blood ↗</a></div>

```blood sig
pub fn uint.U128.bit_not(a: U128) -> U128
```

<div class="ref-item" id="uint-U128-bit_or" data-of="uint.U128"><a class="ref-name" href="#uint-U128-bit_or">uint.U128.bit_or</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u128.blood#L443" target="_blank" rel="noopener" title="uint.U128.bit_or on GitHub">pkg/uint/u128.blood ↗</a></div>

```blood sig
pub fn uint.U128.bit_or(a: U128, b: U128) -> U128
```

<div class="ref-item" id="uint-U128-bit_xor" data-of="uint.U128"><a class="ref-name" href="#uint-U128-bit_xor">uint.U128.bit_xor</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u128.blood#L448" target="_blank" rel="noopener" title="uint.U128.bit_xor on GitHub">pkg/uint/u128.blood ↗</a></div>

```blood sig
pub fn uint.U128.bit_xor(a: U128, b: U128) -> U128
```

<div class="ref-item" id="uint-U128-borrowing_sub" data-of="uint.U128"><a class="ref-name" href="#uint-U128-borrowing_sub">uint.U128.borrowing_sub</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u128.blood#L603" target="_blank" rel="noopener" title="uint.U128.borrowing_sub on GitHub">pkg/uint/u128.blood ↗</a></div>

```blood sig
pub fn uint.U128.borrowing_sub(a: U128, b: U128, borrow: bool) -> (U128, bool)
```

<div class="ref-item" id="uint-U128-byte_len" data-of="uint.U128"><a class="ref-name" href="#uint-U128-byte_len">uint.U128.byte_len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u128.blood#L498" target="_blank" rel="noopener" title="uint.U128.byte_len on GitHub">pkg/uint/u128.blood ↗</a></div>

```blood sig
pub fn uint.U128.byte_len(x: U128) -> u64
```

<div class="ref-item" id="uint-U128-carrying_add" data-of="uint.U128"><a class="ref-name" href="#uint-U128-carrying_add">uint.U128.carrying_add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u128.blood#L596" target="_blank" rel="noopener" title="uint.U128.carrying_add on GitHub">pkg/uint/u128.blood ↗</a></div>

```blood sig
pub fn uint.U128.carrying_add(a: U128, b: U128, carry: bool) -> (U128, bool)
```

<div class="ref-item" id="uint-U128-carrying_mul_u64" data-of="uint.U128"><a class="ref-name" href="#uint-U128-carrying_mul_u64">uint.U128.carrying_mul_u64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u128.blood#L722" target="_blank" rel="noopener" title="uint.U128.carrying_mul_u64 on GitHub">pkg/uint/u128.blood ↗</a></div>

```blood sig
pub fn uint.U128.carrying_mul_u64(a: U128, b: u64, carry: u64) -> (U128, u64)
```

Exact `a * b + carry` for scalar `b: u64`, returning `(low_128, carry_out_u64)`.

<div class="ref-item" id="uint-U128-checked_add" data-of="uint.U128"><a class="ref-name" href="#uint-U128-checked_add">uint.U128.checked_add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u128.blood#L643" target="_blank" rel="noopener" title="uint.U128.checked_add on GitHub">pkg/uint/u128.blood ↗</a></div>

```blood sig
pub fn uint.U128.checked_add(a: U128, b: U128) -> U128 fails { std.Overflow }
```

<div class="ref-item" id="uint-U128-checked_mul" data-of="uint.U128"><a class="ref-name" href="#uint-U128-checked_mul">uint.U128.checked_mul</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u128.blood#L742" target="_blank" rel="noopener" title="uint.U128.checked_mul on GitHub">pkg/uint/u128.blood ↗</a></div>

```blood sig
pub fn uint.U128.checked_mul(a: U128, b: U128) -> U128 fails { std.Overflow }
```

<div class="ref-item" id="uint-U128-checked_neg" data-of="uint.U128"><a class="ref-name" href="#uint-U128-checked_neg">uint.U128.checked_neg</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u128.blood#L657" target="_blank" rel="noopener" title="uint.U128.checked_neg on GitHub">pkg/uint/u128.blood ↗</a></div>

```blood sig
pub fn uint.U128.checked_neg(a: U128) -> U128 fails { std.Overflow }
```

<div class="ref-item" id="uint-U128-checked_pow" data-of="uint.U128"><a class="ref-name" href="#uint-U128-checked_pow">uint.U128.checked_pow</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u128.blood#L766" target="_blank" rel="noopener" title="uint.U128.checked_pow on GitHub">pkg/uint/u128.blood ↗</a></div>

```blood sig
pub fn uint.U128.checked_pow(base: U128, exp: u64) -> U128 fails { std.Overflow }
```

<div class="ref-item" id="uint-U128-checked_shl" data-of="uint.U128"><a class="ref-name" href="#uint-U128-checked_shl">uint.U128.checked_shl</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u128.blood#L560" target="_blank" rel="noopener" title="uint.U128.checked_shl on GitHub">pkg/uint/u128.blood ↗</a></div>

```blood sig
pub fn uint.U128.checked_shl(x: U128, shift: u64) -> U128 fails { std.Overflow }
```

<div class="ref-item" id="uint-U128-checked_shr" data-of="uint.U128"><a class="ref-name" href="#uint-U128-checked_shr">uint.U128.checked_shr</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u128.blood#L566" target="_blank" rel="noopener" title="uint.U128.checked_shr on GitHub">pkg/uint/u128.blood ↗</a></div>

```blood sig
pub fn uint.U128.checked_shr(x: U128, shift: u64) -> U128 fails { std.Overflow }
```

<div class="ref-item" id="uint-U128-checked_sub" data-of="uint.U128"><a class="ref-name" href="#uint-U128-checked_sub">uint.U128.checked_sub</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u128.blood#L650" target="_blank" rel="noopener" title="uint.U128.checked_sub on GitHub">pkg/uint/u128.blood ↗</a></div>

```blood sig
pub fn uint.U128.checked_sub(a: U128, b: U128) -> U128 fails { std.Overflow }
```

<div class="ref-item" id="uint-U128-clamp" data-of="uint.U128"><a class="ref-name" href="#uint-U128-clamp">uint.U128.clamp</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u128.blood#L416" target="_blank" rel="noopener" title="uint.U128.clamp on GitHub">pkg/uint/u128.blood ↗</a></div>

```blood sig
pub fn uint.U128.clamp(x: U128, lo: U128, hi: U128) -> U128 requires lo.le(hi)
```

<div class="ref-item" id="uint-U128-clear_bit" data-of="uint.U128"><a class="ref-name" href="#uint-U128-clear_bit">uint.U128.clear_bit</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u128.blood#L470" target="_blank" rel="noopener" title="uint.U128.clear_bit on GitHub">pkg/uint/u128.blood ↗</a></div>

```blood sig
pub fn uint.U128.clear_bit(x: U128, idx: u64) -> U128 requires idx < 128u64
```

<div class="ref-item" id="uint-U128-cmp" data-of="uint.U128"><a class="ref-name" href="#uint-U128-cmp">uint.U128.cmp</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u128.blood#L395" target="_blank" rel="noopener" title="uint.U128.cmp on GitHub">pkg/uint/u128.blood ↗</a></div>

```blood sig
pub fn uint.U128.cmp(a: U128, b: U128) -> Ordering
```

<div class="ref-item" id="uint-U128-div" data-of="uint.U128"><a class="ref-name" href="#uint-U128-div">uint.U128.div</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u128.blood#L865" target="_blank" rel="noopener" title="uint.U128.div on GitHub">pkg/uint/u128.blood ↗</a></div>

```blood sig
pub fn uint.U128.div(a: U128, b: U128) -> U128 fails { std.DivByZero }
```

<div class="ref-item" id="uint-U128-div_ceil" data-of="uint.U128"><a class="ref-name" href="#uint-U128-div_ceil">uint.U128.div_ceil</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u128.blood#L878" target="_blank" rel="noopener" title="uint.U128.div_ceil on GitHub">pkg/uint/u128.blood ↗</a></div>

```blood sig
pub fn uint.U128.div_ceil(a: U128, b: U128) -> U128 fails { std.DivByZero }
```

Ceiling quotient `ceil(a / b)`, failing `std.DivByZero` when `b == 0`.

<div class="ref-item" id="uint-U128-div_rem" data-of="uint.U128"><a class="ref-name" href="#uint-U128-div_rem">uint.U128.div_rem</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u128.blood#L859" target="_blank" rel="noopener" title="uint.U128.div_rem on GitHub">pkg/uint/u128.blood ↗</a></div>

```blood sig
pub fn uint.U128.div_rem(a: U128, b: U128) -> (U128, U128) fails { std.DivByZero }
```

Exact `(quotient, remainder)` of `a / b`, failing `std.DivByZero` when `b == 0`.

<div class="ref-item" id="uint-U128-div_rem_u64" data-of="uint.U128"><a class="ref-name" href="#uint-U128-div_rem_u64">uint.U128.div_rem_u64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u128.blood#L806" target="_blank" rel="noopener" title="uint.U128.div_rem_u64 on GitHub">pkg/uint/u128.blood ↗</a></div>

```blood sig
pub fn uint.U128.div_rem_u64(a: U128, d: u64) -> (U128, u64) fails { std.DivByZero }
```

Fast single-limb division `a / d`, returning `(quotient, remainder)`.

<div class="ref-item" id="uint-U128-format_dec_into" data-of="uint.U128"><a class="ref-name" href="#uint-U128-format_dec_into">uint.U128.format_dec_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u128.blood#L339" target="_blank" rel="noopener" title="uint.U128.format_dec_into on GitHub">pkg/uint/u128.blood ↗</a></div>

```blood sig
pub fn uint.U128.format_dec_into(x: U128, mut out: [u8]) -> u64 fails { std.Overflow }
```

Formats `x` in canonical decimal into `out` (at most 39 bytes), returning the byte count written.

<div class="ref-item" id="uint-U128-format_hex_lower_into" data-of="uint.U128"><a class="ref-name" href="#uint-U128-format_hex_lower_into">uint.U128.format_hex_lower_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u128.blood#L369" target="_blank" rel="noopener" title="uint.U128.format_hex_lower_into on GitHub">pkg/uint/u128.blood ↗</a></div>

```blood sig
pub fn uint.U128.format_hex_lower_into(x: U128, mut out: [u8]) -> u64 fails { std.Overflow }
```

Formats `x` in minimal lowercase hex (at most 32 bytes; `"0"` for zero) into `out`.

<div class="ref-item" id="uint-U128-format_hex_upper_into" data-of="uint.U128"><a class="ref-name" href="#uint-U128-format_hex_upper_into">uint.U128.format_hex_upper_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u128.blood#L374" target="_blank" rel="noopener" title="uint.U128.format_hex_upper_into on GitHub">pkg/uint/u128.blood ↗</a></div>

```blood sig
pub fn uint.U128.format_hex_upper_into(x: U128, mut out: [u8]) -> u64 fails { std.Overflow }
```

Formats `x` in minimal uppercase hex (at most 32 bytes; `"0"` for zero) into `out`.

<div class="ref-item" id="uint-U128-from_be_bytes" data-of="uint.U128"><a class="ref-name" href="#uint-U128-from_be_bytes">uint.U128.from_be_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u128.blood#L137" target="_blank" rel="noopener" title="uint.U128.from_be_bytes on GitHub">pkg/uint/u128.blood ↗</a></div>

```blood sig
pub fn uint.U128.from_be_bytes(bytes: [u8; 16]) -> U128
```

<div class="ref-item" id="uint-U128-from_be_slice" data-of="uint.U128"><a class="ref-name" href="#uint-U128-from_be_slice">uint.U128.from_be_slice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u128.blood#L171" target="_blank" rel="noopener" title="uint.U128.from_be_slice on GitHub">pkg/uint/u128.blood ↗</a></div>

```blood sig
pub fn uint.U128.from_be_slice(bytes: [u8]) -> U128 fails { std.Overflow }
```

Decodes `0..=16` big-endian bytes (left-padded with zeros). Fails `std.Overflow` if `bytes.len() > 16`.

<div class="ref-item" id="uint-U128-from_be_slice_exact" data-of="uint.U128"><a class="ref-name" href="#uint-U128-from_be_slice_exact">uint.U128.from_be_slice_exact</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u128.blood#L186" target="_blank" rel="noopener" title="uint.U128.from_be_slice_exact on GitHub">pkg/uint/u128.blood ↗</a></div>

```blood sig
pub fn uint.U128.from_be_slice_exact(bytes: [u8]) -> U128 fails { std.Malformed }
```

Decodes an exact 16-byte big-endian slice. Fails `std.Malformed` if `bytes.len() != 16`.

<div class="ref-item" id="uint-U128-from_halves" data-of="uint.U128"><a class="ref-name" href="#uint-U128-from_halves">uint.U128.from_halves</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u128.blood#L68" target="_blank" rel="noopener" title="uint.U128.from_halves on GitHub">pkg/uint/u128.blood ↗</a></div>

```blood sig
pub fn uint.U128.from_halves(hi: u64, lo: u64) -> U128
```

Constructs `hi * 2^64 + lo`.

<div class="ref-item" id="uint-U128-from_le_bytes" data-of="uint.U128"><a class="ref-name" href="#uint-U128-from_le_bytes">uint.U128.from_le_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u128.blood#L147" target="_blank" rel="noopener" title="uint.U128.from_le_bytes on GitHub">pkg/uint/u128.blood ↗</a></div>

```blood sig
pub fn uint.U128.from_le_bytes(bytes: [u8; 16]) -> U128
```

<div class="ref-item" id="uint-U128-from_le_slice" data-of="uint.U128"><a class="ref-name" href="#uint-U128-from_le_slice">uint.U128.from_le_slice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u128.blood#L178" target="_blank" rel="noopener" title="uint.U128.from_le_slice on GitHub">pkg/uint/u128.blood ↗</a></div>

```blood sig
pub fn uint.U128.from_le_slice(bytes: [u8]) -> U128 fails { std.Overflow }
```

Decodes `0..=16` little-endian bytes (high-padded with zeros). Fails `std.Overflow` if `bytes.len() > 16`.

<div class="ref-item" id="uint-U128-from_le_slice_exact" data-of="uint.U128"><a class="ref-name" href="#uint-U128-from_le_slice_exact">uint.U128.from_le_slice_exact</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u128.blood#L194" target="_blank" rel="noopener" title="uint.U128.from_le_slice_exact on GitHub">pkg/uint/u128.blood ↗</a></div>

```blood sig
pub fn uint.U128.from_le_slice_exact(bytes: [u8]) -> U128 fails { std.Malformed }
```

Decodes an exact 16-byte little-endian slice. Fails `std.Malformed` if `bytes.len() != 16`.

<div class="ref-item" id="uint-U128-from_limbs" data-of="uint.U128"><a class="ref-name" href="#uint-U128-from_limbs">uint.U128.from_limbs</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u128.blood#L64" target="_blank" rel="noopener" title="uint.U128.from_limbs on GitHub">pkg/uint/u128.blood ↗</a></div>

```blood sig
pub fn uint.U128.from_limbs(limbs: [u64; 2]) -> U128
```

Constructs a `U128` from little-endian `u64` limbs (`limbs[0]` is least significant).

<div class="ref-item" id="uint-U128-from_u16" data-of="uint.U128"><a class="ref-name" href="#uint-U128-from_u16">uint.U128.from_u16</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u128.blood#L84" target="_blank" rel="noopener" title="uint.U128.from_u16 on GitHub">pkg/uint/u128.blood ↗</a></div>

```blood sig
pub fn uint.U128.from_u16(v: u16) -> U128
```

<div class="ref-item" id="uint-U128-from_u32" data-of="uint.U128"><a class="ref-name" href="#uint-U128-from_u32">uint.U128.from_u32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u128.blood#L87" target="_blank" rel="noopener" title="uint.U128.from_u32 on GitHub">pkg/uint/u128.blood ↗</a></div>

```blood sig
pub fn uint.U128.from_u32(v: u32) -> U128
```

<div class="ref-item" id="uint-U128-from_u64" data-of="uint.U128"><a class="ref-name" href="#uint-U128-from_u64">uint.U128.from_u64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u128.blood#L90" target="_blank" rel="noopener" title="uint.U128.from_u64 on GitHub">pkg/uint/u128.blood ↗</a></div>

```blood sig
pub fn uint.U128.from_u64(v: u64) -> U128
```

<div class="ref-item" id="uint-U128-from_u8" data-of="uint.U128"><a class="ref-name" href="#uint-U128-from_u8">uint.U128.from_u8</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u128.blood#L81" target="_blank" rel="noopener" title="uint.U128.from_u8 on GitHub">pkg/uint/u128.blood ↗</a></div>

```blood sig
pub fn uint.U128.from_u8(v: u8) -> U128
```

<div class="ref-item" id="uint-U128-from_wide" data-of="uint.U128"><a class="ref-name" href="#uint-U128-from_wide">uint.U128.from_wide</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u128.blood#L72" target="_blank" rel="noopener" title="uint.U128.from_wide on GitHub">pkg/uint/u128.blood ↗</a></div>

```blood sig
pub fn uint.U128.from_wide(w: std.u64.Wide) -> U128
```

Constructs a `U128` from a `std.u64.Wide` (`w.hi * 2^64 + w.lo`).

<div class="ref-item" id="uint-U128-ge" data-of="uint.U128"><a class="ref-name" href="#uint-U128-ge">uint.U128.ge</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u128.blood#L407" target="_blank" rel="noopener" title="uint.U128.ge on GitHub">pkg/uint/u128.blood ↗</a></div>

```blood sig
pub fn uint.U128.ge(a: U128, b: U128) -> bool
```

<div class="ref-item" id="uint-U128-gt" data-of="uint.U128"><a class="ref-name" href="#uint-U128-gt">uint.U128.gt</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u128.blood#L404" target="_blank" rel="noopener" title="uint.U128.gt on GitHub">pkg/uint/u128.blood ↗</a></div>

```blood sig
pub fn uint.U128.gt(a: U128, b: U128) -> bool
```

<div class="ref-item" id="uint-U128-high_u64" data-of="uint.U128"><a class="ref-name" href="#uint-U128-high_u64">uint.U128.high_u64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u128.blood#L102" target="_blank" rel="noopener" title="uint.U128.high_u64 on GitHub">pkg/uint/u128.blood ↗</a></div>

```blood sig
pub fn uint.U128.high_u64(x: U128) -> u64
```

<div class="ref-item" id="uint-U128-is_even" data-of="uint.U128"><a class="ref-name" href="#uint-U128-is_even">uint.U128.is_even</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u128.blood#L427" target="_blank" rel="noopener" title="uint.U128.is_even on GitHub">pkg/uint/u128.blood ↗</a></div>

```blood sig
pub fn uint.U128.is_even(x: U128) -> bool
```

<div class="ref-item" id="uint-U128-is_odd" data-of="uint.U128"><a class="ref-name" href="#uint-U128-is_odd">uint.U128.is_odd</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u128.blood#L430" target="_blank" rel="noopener" title="uint.U128.is_odd on GitHub">pkg/uint/u128.blood ↗</a></div>

```blood sig
pub fn uint.U128.is_odd(x: U128) -> bool
```

<div class="ref-item" id="uint-U128-is_one" data-of="uint.U128"><a class="ref-name" href="#uint-U128-is_one">uint.U128.is_one</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u128.blood#L424" target="_blank" rel="noopener" title="uint.U128.is_one on GitHub">pkg/uint/u128.blood ↗</a></div>

```blood sig
pub fn uint.U128.is_one(x: U128) -> bool
```

<div class="ref-item" id="uint-U128-is_power_of_two" data-of="uint.U128"><a class="ref-name" href="#uint-U128-is_power_of_two">uint.U128.is_power_of_two</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u128.blood#L433" target="_blank" rel="noopener" title="uint.U128.is_power_of_two on GitHub">pkg/uint/u128.blood ↗</a></div>

```blood sig
pub fn uint.U128.is_power_of_two(x: U128) -> bool
```

<div class="ref-item" id="uint-U128-is_zero" data-of="uint.U128"><a class="ref-name" href="#uint-U128-is_zero">uint.U128.is_zero</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u128.blood#L421" target="_blank" rel="noopener" title="uint.U128.is_zero on GitHub">pkg/uint/u128.blood ↗</a></div>

```blood sig
pub fn uint.U128.is_zero(x: U128) -> bool
```

<div class="ref-item" id="uint-U128-isqrt" data-of="uint.U128"><a class="ref-name" href="#uint-U128-isqrt">uint.U128.isqrt</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u128.blood#L913" target="_blank" rel="noopener" title="uint.U128.isqrt on GitHub">pkg/uint/u128.blood ↗</a></div>

```blood sig
pub fn uint.U128.isqrt(n: U128) -> U128
```

Exact floor integer square root `floor(sqrt(n))` via Zimmermann's loop-free Karatsuba
square root (one 64-bit `isqrt`, one 64-bit division, one wide multiply, at most one decrement).

<div class="ref-item" id="uint-U128-le" data-of="uint.U128"><a class="ref-name" href="#uint-U128-le">uint.U128.le</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u128.blood#L401" target="_blank" rel="noopener" title="uint.U128.le on GitHub">pkg/uint/u128.blood ↗</a></div>

```blood sig
pub fn uint.U128.le(a: U128, b: U128) -> bool
```

<div class="ref-item" id="uint-U128-leading_zeros" data-of="uint.U128"><a class="ref-name" href="#uint-U128-leading_zeros">uint.U128.leading_zeros</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u128.blood#L477" target="_blank" rel="noopener" title="uint.U128.leading_zeros on GitHub">pkg/uint/u128.blood ↗</a></div>

```blood sig
pub fn uint.U128.leading_zeros(x: U128) -> u64
```

<div class="ref-item" id="uint-U128-limb" data-of="uint.U128"><a class="ref-name" href="#uint-U128-limb">uint.U128.limb</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u128.blood#L96" target="_blank" rel="noopener" title="uint.U128.limb on GitHub">pkg/uint/u128.blood ↗</a></div>

```blood sig
pub fn uint.U128.limb(x: U128, idx: u64) -> u64 requires idx < 2u64
```

<div class="ref-item" id="uint-U128-low_u64" data-of="uint.U128"><a class="ref-name" href="#uint-U128-low_u64">uint.U128.low_u64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u128.blood#L99" target="_blank" rel="noopener" title="uint.U128.low_u64 on GitHub">pkg/uint/u128.blood ↗</a></div>

```blood sig
pub fn uint.U128.low_u64(x: U128) -> u64
```

<div class="ref-item" id="uint-U128-lt" data-of="uint.U128"><a class="ref-name" href="#uint-U128-lt">uint.U128.lt</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u128.blood#L398" target="_blank" rel="noopener" title="uint.U128.lt on GitHub">pkg/uint/u128.blood ↗</a></div>

```blood sig
pub fn uint.U128.lt(a: U128, b: U128) -> bool
```

<div class="ref-item" id="uint-U128-max" data-of="uint.U128"><a class="ref-name" href="#uint-U128-max">uint.U128.max</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u128.blood#L413" target="_blank" rel="noopener" title="uint.U128.max on GitHub">pkg/uint/u128.blood ↗</a></div>

```blood sig
pub fn uint.U128.max(a: U128, b: U128) -> U128
```

<div class="ref-item" id="uint-U128-min" data-of="uint.U128"><a class="ref-name" href="#uint-U128-min">uint.U128.min</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u128.blood#L410" target="_blank" rel="noopener" title="uint.U128.min on GitHub">pkg/uint/u128.blood ↗</a></div>

```blood sig
pub fn uint.U128.min(a: U128, b: U128) -> U128
```

<div class="ref-item" id="uint-U128-mul_add_wide" data-of="uint.U128"><a class="ref-name" href="#uint-U128-mul_add_wide">uint.U128.mul_add_wide</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u128.blood#L708" target="_blank" rel="noopener" title="uint.U128.mul_add_wide on GitHub">pkg/uint/u128.blood ↗</a></div>

```blood sig
pub fn uint.U128.mul_add_wide(a: U128, b: U128, add: U128) -> U256
```

Exact 256-bit fused multiply-add `a * b + add` (never overflows since
`(2^128 - 1)^2 + (2^128 - 1) = 2^256 - 2^128 < 2^256`).

<div class="ref-item" id="uint-U128-mul_hi" data-of="uint.U128"><a class="ref-name" href="#uint-U128-mul_hi">uint.U128.mul_hi</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u128.blood#L714" target="_blank" rel="noopener" title="uint.U128.mul_hi on GitHub">pkg/uint/u128.blood ↗</a></div>

```blood sig
pub fn uint.U128.mul_hi(a: U128, b: U128) -> U128
```

The upper 128 bits of the exact 256-bit product `a * b`.

<div class="ref-item" id="uint-U128-mul_wide" data-of="uint.U128"><a class="ref-name" href="#uint-U128-mul_wide">uint.U128.mul_wide</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u128.blood#L692" target="_blank" rel="noopener" title="uint.U128.mul_wide on GitHub">pkg/uint/u128.blood ↗</a></div>

```blood sig
pub fn uint.U128.mul_wide(a: U128, b: U128) -> U256
```

Exact double-width 256-bit product of `a` and `b`.

<div class="ref-item" id="uint-U128-one" data-of="uint.U128"><a class="ref-name" href="#uint-U128-one">uint.U128.one</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u128.blood#L60" target="_blank" rel="noopener" title="uint.U128.one on GitHub">pkg/uint/u128.blood ↗</a></div>

```blood sig
pub fn uint.U128.one() -> U128
```

<div class="ref-item" id="uint-U128-overflowing_add" data-of="uint.U128"><a class="ref-name" href="#uint-U128-overflowing_add">uint.U128.overflowing_add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u128.blood#L610" target="_blank" rel="noopener" title="uint.U128.overflowing_add on GitHub">pkg/uint/u128.blood ↗</a></div>

```blood sig
pub fn uint.U128.overflowing_add(a: U128, b: U128) -> (U128, bool)
```

<div class="ref-item" id="uint-U128-overflowing_mul" data-of="uint.U128"><a class="ref-name" href="#uint-U128-overflowing_mul">uint.U128.overflowing_mul</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u128.blood#L735" target="_blank" rel="noopener" title="uint.U128.overflowing_mul on GitHub">pkg/uint/u128.blood ↗</a></div>

```blood sig
pub fn uint.U128.overflowing_mul(a: U128, b: U128) -> (U128, bool)
```

<div class="ref-item" id="uint-U128-overflowing_neg" data-of="uint.U128"><a class="ref-name" href="#uint-U128-overflowing_neg">uint.U128.overflowing_neg</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u128.blood#L620" target="_blank" rel="noopener" title="uint.U128.overflowing_neg on GitHub">pkg/uint/u128.blood ↗</a></div>

```blood sig
pub fn uint.U128.overflowing_neg(a: U128) -> (U128, bool)
```

<div class="ref-item" id="uint-U128-overflowing_shl" data-of="uint.U128"><a class="ref-name" href="#uint-U128-overflowing_shl">uint.U128.overflowing_shl</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u128.blood#L572" target="_blank" rel="noopener" title="uint.U128.overflowing_shl on GitHub">pkg/uint/u128.blood ↗</a></div>

```blood sig
pub fn uint.U128.overflowing_shl(x: U128, shift: u64) -> (U128, bool)
```

<div class="ref-item" id="uint-U128-overflowing_shr" data-of="uint.U128"><a class="ref-name" href="#uint-U128-overflowing_shr">uint.U128.overflowing_shr</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u128.blood#L577" target="_blank" rel="noopener" title="uint.U128.overflowing_shr on GitHub">pkg/uint/u128.blood ↗</a></div>

```blood sig
pub fn uint.U128.overflowing_shr(x: U128, shift: u64) -> (U128, bool)
```

<div class="ref-item" id="uint-U128-overflowing_sub" data-of="uint.U128"><a class="ref-name" href="#uint-U128-overflowing_sub">uint.U128.overflowing_sub</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u128.blood#L615" target="_blank" rel="noopener" title="uint.U128.overflowing_sub on GitHub">pkg/uint/u128.blood ↗</a></div>

```blood sig
pub fn uint.U128.overflowing_sub(a: U128, b: U128) -> (U128, bool)
```

<div class="ref-item" id="uint-U128-parse" data-of="uint.U128"><a class="ref-name" href="#uint-U128-parse">uint.U128.parse</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u128.blood#L329" target="_blank" rel="noopener" title="uint.U128.parse on GitHub">pkg/uint/u128.blood ↗</a></div>

```blood sig
pub fn uint.U128.parse(s: str) -> U128 fails { std.Malformed, std.Overflow }
```

Parses an unsigned integer with optional `0x`/`0X`, `0b`/`0B`, or `0o`/`0O` prefix, else decimal.

<div class="ref-item" id="uint-U128-parse_bytes_radix" data-of="uint.U128"><a class="ref-name" href="#uint-U128-parse_bytes_radix">uint.U128.parse_bytes_radix</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u128.blood#L299" target="_blank" rel="noopener" title="uint.U128.parse_bytes_radix on GitHub">pkg/uint/u128.blood ↗</a></div>

```blood sig
pub fn uint.U128.parse_bytes_radix(src: [u8], radix: u32) -> U128 fails { std.Malformed, std.Overflow } requires radix >= 2u32 && radix <= 36u32
```

Parses unsigned ASCII bytes in `radix` (`2..=36`, no prefix).

<div class="ref-item" id="uint-U128-parse_dec" data-of="uint.U128"><a class="ref-name" href="#uint-U128-parse_dec">uint.U128.parse_dec</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u128.blood#L316" target="_blank" rel="noopener" title="uint.U128.parse_dec on GitHub">pkg/uint/u128.blood ↗</a></div>

```blood sig
pub fn uint.U128.parse_dec(s: str) -> U128 fails { std.Malformed, std.Overflow }
```

Parses an unsigned decimal integer string.

<div class="ref-item" id="uint-U128-parse_hex" data-of="uint.U128"><a class="ref-name" href="#uint-U128-parse_hex">uint.U128.parse_hex</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u128.blood#L321" target="_blank" rel="noopener" title="uint.U128.parse_hex on GitHub">pkg/uint/u128.blood ↗</a></div>

```blood sig
pub fn uint.U128.parse_hex(s: str) -> U128 fails { std.Malformed, std.Overflow }
```

Parses an unsigned hexadecimal string with an optional `0x`/`0X` prefix.

<div class="ref-item" id="uint-U128-parse_radix" data-of="uint.U128"><a class="ref-name" href="#uint-U128-parse_radix">uint.U128.parse_radix</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u128.blood#L309" target="_blank" rel="noopener" title="uint.U128.parse_radix on GitHub">pkg/uint/u128.blood ↗</a></div>

```blood sig
pub fn uint.U128.parse_radix(s: str, radix: u32) -> U128 fails { std.Malformed, std.Overflow } requires radix >= 2u32 && radix <= 36u32
```

Parses an unsigned integer string in `radix` (`2..=36`, no prefix).

<div class="ref-item" id="uint-U128-popcount" data-of="uint.U128"><a class="ref-name" href="#uint-U128-popcount">uint.U128.popcount</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u128.blood#L501" target="_blank" rel="noopener" title="uint.U128.popcount on GitHub">pkg/uint/u128.blood ↗</a></div>

```blood sig
pub fn uint.U128.popcount(x: U128) -> u64
```

<div class="ref-item" id="uint-U128-rem" data-of="uint.U128"><a class="ref-name" href="#uint-U128-rem">uint.U128.rem</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u128.blood#L871" target="_blank" rel="noopener" title="uint.U128.rem on GitHub">pkg/uint/u128.blood ↗</a></div>

```blood sig
pub fn uint.U128.rem(a: U128, b: U128) -> U128 fails { std.DivByZero }
```

<div class="ref-item" id="uint-U128-reverse_bits" data-of="uint.U128"><a class="ref-name" href="#uint-U128-reverse_bits">uint.U128.reverse_bits</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u128.blood#L511" target="_blank" rel="noopener" title="uint.U128.reverse_bits on GitHub">pkg/uint/u128.blood ↗</a></div>

```blood sig
pub fn uint.U128.reverse_bits(x: U128) -> U128
```

<div class="ref-item" id="uint-U128-rotate_left" data-of="uint.U128"><a class="ref-name" href="#uint-U128-rotate_left">uint.U128.rotate_left</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u128.blood#L582" target="_blank" rel="noopener" title="uint.U128.rotate_left on GitHub">pkg/uint/u128.blood ↗</a></div>

```blood sig
pub fn uint.U128.rotate_left(x: U128, shift: u64) -> U128
```

<div class="ref-item" id="uint-U128-rotate_right" data-of="uint.U128"><a class="ref-name" href="#uint-U128-rotate_right">uint.U128.rotate_right</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u128.blood#L588" target="_blank" rel="noopener" title="uint.U128.rotate_right on GitHub">pkg/uint/u128.blood ↗</a></div>

```blood sig
pub fn uint.U128.rotate_right(x: U128, shift: u64) -> U128
```

<div class="ref-item" id="uint-U128-saturating_add" data-of="uint.U128"><a class="ref-name" href="#uint-U128-saturating_add">uint.U128.saturating_add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u128.blood#L663" target="_blank" rel="noopener" title="uint.U128.saturating_add on GitHub">pkg/uint/u128.blood ↗</a></div>

```blood sig
pub fn uint.U128.saturating_add(a: U128, b: U128) -> U128
```

<div class="ref-item" id="uint-U128-saturating_mul" data-of="uint.U128"><a class="ref-name" href="#uint-U128-saturating_mul">uint.U128.saturating_mul</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u128.blood#L749" target="_blank" rel="noopener" title="uint.U128.saturating_mul on GitHub">pkg/uint/u128.blood ↗</a></div>

```blood sig
pub fn uint.U128.saturating_mul(a: U128, b: U128) -> U128
```

<div class="ref-item" id="uint-U128-saturating_sub" data-of="uint.U128"><a class="ref-name" href="#uint-U128-saturating_sub">uint.U128.saturating_sub</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u128.blood#L669" target="_blank" rel="noopener" title="uint.U128.saturating_sub on GitHub">pkg/uint/u128.blood ↗</a></div>

```blood sig
pub fn uint.U128.saturating_sub(a: U128, b: U128) -> U128
```

<div class="ref-item" id="uint-U128-set_bit" data-of="uint.U128"><a class="ref-name" href="#uint-U128-set_bit">uint.U128.set_bit</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u128.blood#L463" target="_blank" rel="noopener" title="uint.U128.set_bit on GitHub">pkg/uint/u128.blood ↗</a></div>

```blood sig
pub fn uint.U128.set_bit(x: U128, idx: u64) -> U128 requires idx < 128u64
```

<div class="ref-item" id="uint-U128-shl" data-of="uint.U128"><a class="ref-name" href="#uint-U128-shl">uint.U128.shl</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u128.blood#L520" target="_blank" rel="noopener" title="uint.U128.shl on GitHub">pkg/uint/u128.blood ↗</a></div>

```blood sig
pub fn uint.U128.shl(x: U128, shift: u64) -> U128
```

Logical left shift; shifts by `>= 128` return `U128.ZERO`.

<div class="ref-item" id="uint-U128-shr" data-of="uint.U128"><a class="ref-name" href="#uint-U128-shr">uint.U128.shr</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u128.blood#L538" target="_blank" rel="noopener" title="uint.U128.shr on GitHub">pkg/uint/u128.blood ↗</a></div>

```blood sig
pub fn uint.U128.shr(x: U128, shift: u64) -> U128
```

Logical right shift; shifts by `>= 128` return `U128.ZERO`.

<div class="ref-item" id="uint-U128-split" data-of="uint.U128"><a class="ref-name" href="#uint-U128-split">uint.U128.split</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u128.blood#L106" target="_blank" rel="noopener" title="uint.U128.split on GitHub">pkg/uint/u128.blood ↗</a></div>

```blood sig
pub fn uint.U128.split(x: U128) -> (u64, u64)
```

Splits `x` into `(hi, lo)` such that `U128.from_halves(hi, lo) == x`.

<div class="ref-item" id="uint-U128-swap_bytes" data-of="uint.U128"><a class="ref-name" href="#uint-U128-swap_bytes">uint.U128.swap_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u128.blood#L506" target="_blank" rel="noopener" title="uint.U128.swap_bytes on GitHub">pkg/uint/u128.blood ↗</a></div>

```blood sig
pub fn uint.U128.swap_bytes(x: U128) -> U128
```

<div class="ref-item" id="uint-U128-to_be_bytes" data-of="uint.U128"><a class="ref-name" href="#uint-U128-to_be_bytes">uint.U128.to_be_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u128.blood#L157" target="_blank" rel="noopener" title="uint.U128.to_be_bytes on GitHub">pkg/uint/u128.blood ↗</a></div>

```blood sig
pub fn uint.U128.to_be_bytes(x: U128) -> [u8; 16]
```

<div class="ref-item" id="uint-U128-to_hex_bytes_lower" data-of="uint.U128"><a class="ref-name" href="#uint-U128-to_hex_bytes_lower">uint.U128.to_hex_bytes_lower</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u128.blood#L379" target="_blank" rel="noopener" title="uint.U128.to_hex_bytes_lower on GitHub">pkg/uint/u128.blood ↗</a></div>

```blood sig
pub fn uint.U128.to_hex_bytes_lower(x: U128) -> [u8; 32]
```

Returns the fixed 32-byte zero-padded lowercase ASCII hexadecimal representation of `x`.

<div class="ref-item" id="uint-U128-to_hex_bytes_upper" data-of="uint.U128"><a class="ref-name" href="#uint-U128-to_hex_bytes_upper">uint.U128.to_hex_bytes_upper</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u128.blood#L386" target="_blank" rel="noopener" title="uint.U128.to_hex_bytes_upper on GitHub">pkg/uint/u128.blood ↗</a></div>

```blood sig
pub fn uint.U128.to_hex_bytes_upper(x: U128) -> [u8; 32]
```

Returns the fixed 32-byte zero-padded uppercase ASCII hexadecimal representation of `x`.

<div class="ref-item" id="uint-U128-to_le_bytes" data-of="uint.U128"><a class="ref-name" href="#uint-U128-to_le_bytes">uint.U128.to_le_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u128.blood#L164" target="_blank" rel="noopener" title="uint.U128.to_le_bytes on GitHub">pkg/uint/u128.blood ↗</a></div>

```blood sig
pub fn uint.U128.to_le_bytes(x: U128) -> [u8; 16]
```

<div class="ref-item" id="uint-U128-to_limbs" data-of="uint.U128"><a class="ref-name" href="#uint-U128-to_limbs">uint.U128.to_limbs</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u128.blood#L93" target="_blank" rel="noopener" title="uint.U128.to_limbs on GitHub">pkg/uint/u128.blood ↗</a></div>

```blood sig
pub fn uint.U128.to_limbs(x: U128) -> [u64; 2]
```

<div class="ref-item" id="uint-U128-to_u256" data-of="uint.U128"><a class="ref-name" href="#uint-U128-to_u256">uint.U128.to_u256</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u128.blood#L124" target="_blank" rel="noopener" title="uint.U128.to_u256 on GitHub">pkg/uint/u128.blood ↗</a></div>

```blood sig
pub fn uint.U128.to_u256(x: U128) -> U256
```

Zero-extends `x` to `U256`.

<div class="ref-item" id="uint-U128-to_u512" data-of="uint.U128"><a class="ref-name" href="#uint-U128-to_u512">uint.U128.to_u512</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u128.blood#L130" target="_blank" rel="noopener" title="uint.U128.to_u512 on GitHub">pkg/uint/u128.blood ↗</a></div>

```blood sig
pub fn uint.U128.to_u512(x: U128) -> U512
```

Zero-extends `x` to `U512`.

<div class="ref-item" id="uint-U128-to_u64_checked" data-of="uint.U128"><a class="ref-name" href="#uint-U128-to_u64_checked">uint.U128.to_u64_checked</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u128.blood#L112" target="_blank" rel="noopener" title="uint.U128.to_u64_checked on GitHub">pkg/uint/u128.blood ↗</a></div>

```blood sig
pub fn uint.U128.to_u64_checked(x: U128) -> u64 fails { std.Overflow }
```

<div class="ref-item" id="uint-U128-to_u64_saturating" data-of="uint.U128"><a class="ref-name" href="#uint-U128-to_u64_saturating">uint.U128.to_u64_saturating</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u128.blood#L118" target="_blank" rel="noopener" title="uint.U128.to_u64_saturating on GitHub">pkg/uint/u128.blood ↗</a></div>

```blood sig
pub fn uint.U128.to_u64_saturating(x: U128) -> u64
```

<div class="ref-item" id="uint-U128-to_u64_wrapping" data-of="uint.U128"><a class="ref-name" href="#uint-U128-to_u64_wrapping">uint.U128.to_u64_wrapping</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u128.blood#L109" target="_blank" rel="noopener" title="uint.U128.to_u64_wrapping on GitHub">pkg/uint/u128.blood ↗</a></div>

```blood sig
pub fn uint.U128.to_u64_wrapping(x: U128) -> u64
```

<div class="ref-item" id="uint-U128-to_wide" data-of="uint.U128"><a class="ref-name" href="#uint-U128-to_wide">uint.U128.to_wide</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u128.blood#L76" target="_blank" rel="noopener" title="uint.U128.to_wide on GitHub">pkg/uint/u128.blood ↗</a></div>

```blood sig
pub fn uint.U128.to_wide(x: U128) -> std.u64.Wide
```

Converts `x` into a `std.u64.Wide { hi, lo }`.

<div class="ref-item" id="uint-U128-trailing_zeros" data-of="uint.U128"><a class="ref-name" href="#uint-U128-trailing_zeros">uint.U128.trailing_zeros</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u128.blood#L486" target="_blank" rel="noopener" title="uint.U128.trailing_zeros on GitHub">pkg/uint/u128.blood ↗</a></div>

```blood sig
pub fn uint.U128.trailing_zeros(x: U128) -> u64
```

<div class="ref-item" id="uint-U128-wrapping_add" data-of="uint.U128"><a class="ref-name" href="#uint-U128-wrapping_add">uint.U128.wrapping_add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u128.blood#L625" target="_blank" rel="noopener" title="uint.U128.wrapping_add on GitHub">pkg/uint/u128.blood ↗</a></div>

```blood sig
pub fn uint.U128.wrapping_add(a: U128, b: U128) -> U128
```

<div class="ref-item" id="uint-U128-wrapping_mul" data-of="uint.U128"><a class="ref-name" href="#uint-U128-wrapping_mul">uint.U128.wrapping_mul</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u128.blood#L683" target="_blank" rel="noopener" title="uint.U128.wrapping_mul on GitHub">pkg/uint/u128.blood ↗</a></div>

```blood sig
pub fn uint.U128.wrapping_mul(a: U128, b: U128) -> U128
```

<div class="ref-item" id="uint-U128-wrapping_mul_u64" data-of="uint.U128"><a class="ref-name" href="#uint-U128-wrapping_mul_u64">uint.U128.wrapping_mul_u64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u128.blood#L729" target="_blank" rel="noopener" title="uint.U128.wrapping_mul_u64 on GitHub">pkg/uint/u128.blood ↗</a></div>

```blood sig
pub fn uint.U128.wrapping_mul_u64(a: U128, b: u64) -> U128
```

<div class="ref-item" id="uint-U128-wrapping_neg" data-of="uint.U128"><a class="ref-name" href="#uint-U128-wrapping_neg">uint.U128.wrapping_neg</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u128.blood#L637" target="_blank" rel="noopener" title="uint.U128.wrapping_neg on GitHub">pkg/uint/u128.blood ↗</a></div>

```blood sig
pub fn uint.U128.wrapping_neg(a: U128) -> U128
```

<div class="ref-item" id="uint-U128-wrapping_pow" data-of="uint.U128"><a class="ref-name" href="#uint-U128-wrapping_pow">uint.U128.wrapping_pow</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u128.blood#L754" target="_blank" rel="noopener" title="uint.U128.wrapping_pow on GitHub">pkg/uint/u128.blood ↗</a></div>

```blood sig
pub fn uint.U128.wrapping_pow(base: U128, exp: u64) -> U128
```

<div class="ref-item" id="uint-U128-wrapping_shl" data-of="uint.U128"><a class="ref-name" href="#uint-U128-wrapping_shl">uint.U128.wrapping_shl</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u128.blood#L554" target="_blank" rel="noopener" title="uint.U128.wrapping_shl on GitHub">pkg/uint/u128.blood ↗</a></div>

```blood sig
pub fn uint.U128.wrapping_shl(x: U128, shift: u64) -> U128
```

<div class="ref-item" id="uint-U128-wrapping_shr" data-of="uint.U128"><a class="ref-name" href="#uint-U128-wrapping_shr">uint.U128.wrapping_shr</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u128.blood#L557" target="_blank" rel="noopener" title="uint.U128.wrapping_shr on GitHub">pkg/uint/u128.blood ↗</a></div>

```blood sig
pub fn uint.U128.wrapping_shr(x: U128, shift: u64) -> U128
```

<div class="ref-item" id="uint-U128-wrapping_sub" data-of="uint.U128"><a class="ref-name" href="#uint-U128-wrapping_sub">uint.U128.wrapping_sub</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u128.blood#L631" target="_blank" rel="noopener" title="uint.U128.wrapping_sub on GitHub">pkg/uint/u128.blood ↗</a></div>

```blood sig
pub fn uint.U128.wrapping_sub(a: U128, b: U128) -> U128
```

<div class="ref-item" id="uint-U128-write_be_into" data-of="uint.U128"><a class="ref-name" href="#uint-U128-write_be_into">uint.U128.write_be_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u128.blood#L202" target="_blank" rel="noopener" title="uint.U128.write_be_into on GitHub">pkg/uint/u128.blood ↗</a></div>

```blood sig
pub fn uint.U128.write_be_into(x: U128, mut out: [u8]) -> u64 fails { std.Overflow }
```

Writes 16 big-endian bytes into `out[0..16]`, returning `16`. Fails `std.Overflow` if `out.len() < 16`.

<div class="ref-item" id="uint-U128-write_le_into" data-of="uint.U128"><a class="ref-name" href="#uint-U128-write_le_into">uint.U128.write_le_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u128.blood#L208" target="_blank" rel="noopener" title="uint.U128.write_le_into on GitHub">pkg/uint/u128.blood ↗</a></div>

```blood sig
pub fn uint.U128.write_le_into(x: U128, mut out: [u8]) -> u64 fails { std.Overflow }
```

Writes 16 little-endian bytes into `out[0..16]`, returning `16`. Fails `std.Overflow` if `out.len() < 16`.

<div class="ref-item" id="uint-U128-zero" data-of="uint.U128"><a class="ref-name" href="#uint-U128-zero">uint.U128.zero</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u128.blood#L57" target="_blank" rel="noopener" title="uint.U128.zero on GitHub">pkg/uint/u128.blood ↗</a></div>

```blood sig
pub fn uint.U128.zero() -> U128
```

</div>

<div class="ref-item" id="uint-U256"><a class="ref-name" href="#uint-U256">uint.U256</a><a class="ref-of" href="#of-uint-U256">112 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u256.blood#L12" target="_blank" rel="noopener" title="uint.U256 on GitHub">pkg/uint/u256.blood ↗</a></div>

```blood sig
pub struct uint.U256 { limbs: [u64; 4] }
```

A 256-bit unsigned integer stored as four `u64` limbs, least-significant limb first.

<div class="ref-members" id="of-uint-U256">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="uint-U256-abs_diff" data-of="uint.U256"><a class="ref-name" href="#uint-U256-abs_diff">uint.U256.abs_diff</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u256.blood#L632" target="_blank" rel="noopener" title="uint.U256.abs_diff on GitHub">pkg/uint/u256.blood ↗</a></div>

```blood sig
pub fn uint.U256.abs_diff(a: U256, b: U256) -> U256
```

<div class="ref-item" id="uint-U256-bit" data-of="uint.U256"><a class="ref-name" href="#uint-U256-bit">uint.U256.bit</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u256.blood#L412" target="_blank" rel="noopener" title="uint.U256.bit on GitHub">pkg/uint/u256.blood ↗</a></div>

```blood sig
pub fn uint.U256.bit(x: U256, idx: u64) -> bool requires idx < 256u64
```

<div class="ref-item" id="uint-U256-bit_and" data-of="uint.U256"><a class="ref-name" href="#uint-U256-bit_and">uint.U256.bit_and</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u256.blood#L371" target="_blank" rel="noopener" title="uint.U256.bit_and on GitHub">pkg/uint/u256.blood ↗</a></div>

```blood sig
pub fn uint.U256.bit_and(a: U256, b: U256) -> U256
```

<div class="ref-item" id="uint-U256-bit_len" data-of="uint.U256"><a class="ref-name" href="#uint-U256-bit_len">uint.U256.bit_len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u256.blood#L447" target="_blank" rel="noopener" title="uint.U256.bit_len on GitHub">pkg/uint/u256.blood ↗</a></div>

```blood sig
pub fn uint.U256.bit_len(x: U256) -> u64
```

<div class="ref-item" id="uint-U256-bit_not" data-of="uint.U256"><a class="ref-name" href="#uint-U256-bit_not">uint.U256.bit_not</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u256.blood#L407" target="_blank" rel="noopener" title="uint.U256.bit_not on GitHub">pkg/uint/u256.blood ↗</a></div>

```blood sig
pub fn uint.U256.bit_not(a: U256) -> U256
```

<div class="ref-item" id="uint-U256-bit_or" data-of="uint.U256"><a class="ref-name" href="#uint-U256-bit_or">uint.U256.bit_or</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u256.blood#L383" target="_blank" rel="noopener" title="uint.U256.bit_or on GitHub">pkg/uint/u256.blood ↗</a></div>

```blood sig
pub fn uint.U256.bit_or(a: U256, b: U256) -> U256
```

<div class="ref-item" id="uint-U256-bit_xor" data-of="uint.U256"><a class="ref-name" href="#uint-U256-bit_xor">uint.U256.bit_xor</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u256.blood#L395" target="_blank" rel="noopener" title="uint.U256.bit_xor on GitHub">pkg/uint/u256.blood ↗</a></div>

```blood sig
pub fn uint.U256.bit_xor(a: U256, b: U256) -> U256
```

<div class="ref-item" id="uint-U256-borrowing_sub" data-of="uint.U256"><a class="ref-name" href="#uint-U256-borrowing_sub">uint.U256.borrowing_sub</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u256.blood#L558" target="_blank" rel="noopener" title="uint.U256.borrowing_sub on GitHub">pkg/uint/u256.blood ↗</a></div>

```blood sig
pub fn uint.U256.borrowing_sub(a: U256, b: U256, borrow: bool) -> (U256, bool)
```

<div class="ref-item" id="uint-U256-byte_len" data-of="uint.U256"><a class="ref-name" href="#uint-U256-byte_len">uint.U256.byte_len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u256.blood#L450" target="_blank" rel="noopener" title="uint.U256.byte_len on GitHub">pkg/uint/u256.blood ↗</a></div>

```blood sig
pub fn uint.U256.byte_len(x: U256) -> u64
```

<div class="ref-item" id="uint-U256-carrying_add" data-of="uint.U256"><a class="ref-name" href="#uint-U256-carrying_add">uint.U256.carrying_add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u256.blood#L549" target="_blank" rel="noopener" title="uint.U256.carrying_add on GitHub">pkg/uint/u256.blood ↗</a></div>

```blood sig
pub fn uint.U256.carrying_add(a: U256, b: U256, carry: bool) -> (U256, bool)
```

<div class="ref-item" id="uint-U256-carrying_mul_u64" data-of="uint.U256"><a class="ref-name" href="#uint-U256-carrying_mul_u64">uint.U256.carrying_mul_u64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u256.blood#L724" target="_blank" rel="noopener" title="uint.U256.carrying_mul_u64 on GitHub">pkg/uint/u256.blood ↗</a></div>

```blood sig
pub fn uint.U256.carrying_mul_u64(a: U256, b: u64, carry: u64) -> (U256, u64)
```

Exact `a * b + carry` for scalar `b: u64`, returning `(low_256, carry_out_u64)`.

<div class="ref-item" id="uint-U256-checked_add" data-of="uint.U256"><a class="ref-name" href="#uint-U256-checked_add">uint.U256.checked_add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u256.blood#L600" target="_blank" rel="noopener" title="uint.U256.checked_add on GitHub">pkg/uint/u256.blood ↗</a></div>

```blood sig
pub fn uint.U256.checked_add(a: U256, b: U256) -> U256 fails { std.Overflow }
```

<div class="ref-item" id="uint-U256-checked_mul" data-of="uint.U256"><a class="ref-name" href="#uint-U256-checked_mul">uint.U256.checked_mul</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u256.blood#L744" target="_blank" rel="noopener" title="uint.U256.checked_mul on GitHub">pkg/uint/u256.blood ↗</a></div>

```blood sig
pub fn uint.U256.checked_mul(a: U256, b: U256) -> U256 fails { std.Overflow }
```

<div class="ref-item" id="uint-U256-checked_neg" data-of="uint.U256"><a class="ref-name" href="#uint-U256-checked_neg">uint.U256.checked_neg</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u256.blood#L614" target="_blank" rel="noopener" title="uint.U256.checked_neg on GitHub">pkg/uint/u256.blood ↗</a></div>

```blood sig
pub fn uint.U256.checked_neg(a: U256) -> U256 fails { std.Overflow }
```

<div class="ref-item" id="uint-U256-checked_pow" data-of="uint.U256"><a class="ref-name" href="#uint-U256-checked_pow">uint.U256.checked_pow</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u256.blood#L768" target="_blank" rel="noopener" title="uint.U256.checked_pow on GitHub">pkg/uint/u256.blood ↗</a></div>

```blood sig
pub fn uint.U256.checked_pow(base: U256, exp: u64) -> U256 fails { std.Overflow }
```

<div class="ref-item" id="uint-U256-checked_shl" data-of="uint.U256"><a class="ref-name" href="#uint-U256-checked_shl">uint.U256.checked_shl</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u256.blood#L513" target="_blank" rel="noopener" title="uint.U256.checked_shl on GitHub">pkg/uint/u256.blood ↗</a></div>

```blood sig
pub fn uint.U256.checked_shl(x: U256, shift: u64) -> U256 fails { std.Overflow }
```

<div class="ref-item" id="uint-U256-checked_shr" data-of="uint.U256"><a class="ref-name" href="#uint-U256-checked_shr">uint.U256.checked_shr</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u256.blood#L519" target="_blank" rel="noopener" title="uint.U256.checked_shr on GitHub">pkg/uint/u256.blood ↗</a></div>

```blood sig
pub fn uint.U256.checked_shr(x: U256, shift: u64) -> U256 fails { std.Overflow }
```

<div class="ref-item" id="uint-U256-checked_sub" data-of="uint.U256"><a class="ref-name" href="#uint-U256-checked_sub">uint.U256.checked_sub</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u256.blood#L607" target="_blank" rel="noopener" title="uint.U256.checked_sub on GitHub">pkg/uint/u256.blood ↗</a></div>

```blood sig
pub fn uint.U256.checked_sub(a: U256, b: U256) -> U256 fails { std.Overflow }
```

<div class="ref-item" id="uint-U256-clamp" data-of="uint.U256"><a class="ref-name" href="#uint-U256-clamp">uint.U256.clamp</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u256.blood#L345" target="_blank" rel="noopener" title="uint.U256.clamp on GitHub">pkg/uint/u256.blood ↗</a></div>

```blood sig
pub fn uint.U256.clamp(x: U256, lo: U256, hi: U256) -> U256 requires lo.le(hi)
```

<div class="ref-item" id="uint-U256-clear_bit" data-of="uint.U256"><a class="ref-name" href="#uint-U256-clear_bit">uint.U256.clear_bit</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u256.blood#L424" target="_blank" rel="noopener" title="uint.U256.clear_bit on GitHub">pkg/uint/u256.blood ↗</a></div>

```blood sig
pub fn uint.U256.clear_bit(x: U256, idx: u64) -> U256 requires idx < 256u64
```

<div class="ref-item" id="uint-U256-cmp" data-of="uint.U256"><a class="ref-name" href="#uint-U256-cmp">uint.U256.cmp</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u256.blood#L324" target="_blank" rel="noopener" title="uint.U256.cmp on GitHub">pkg/uint/u256.blood ↗</a></div>

```blood sig
pub fn uint.U256.cmp(a: U256, b: U256) -> Ordering
```

<div class="ref-item" id="uint-U256-div" data-of="uint.U256"><a class="ref-name" href="#uint-U256-div">uint.U256.div</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u256.blood#L989" target="_blank" rel="noopener" title="uint.U256.div on GitHub">pkg/uint/u256.blood ↗</a></div>

```blood sig
pub fn uint.U256.div(a: U256, b: U256) -> U256 fails { std.DivByZero }
```

<div class="ref-item" id="uint-U256-div_ceil" data-of="uint.U256"><a class="ref-name" href="#uint-U256-div_ceil">uint.U256.div_ceil</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u256.blood#L1002" target="_blank" rel="noopener" title="uint.U256.div_ceil on GitHub">pkg/uint/u256.blood ↗</a></div>

```blood sig
pub fn uint.U256.div_ceil(a: U256, b: U256) -> U256 fails { std.DivByZero }
```

Ceiling quotient `ceil(a / b)`, failing `std.DivByZero` when `b == 0`.

<div class="ref-item" id="uint-U256-div_rem" data-of="uint.U256"><a class="ref-name" href="#uint-U256-div_rem">uint.U256.div_rem</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u256.blood#L924" target="_blank" rel="noopener" title="uint.U256.div_rem on GitHub">pkg/uint/u256.blood ↗</a></div>

```blood sig
pub fn uint.U256.div_rem(a: U256, b: U256) -> (U256, U256) fails { std.DivByZero }
```

Exact `(quotient, remainder)` of `a / b`, failing `std.DivByZero` when `b == 0`.

<div class="ref-item" id="uint-U256-div_rem_u128" data-of="uint.U256"><a class="ref-name" href="#uint-U256-div_rem_u128">uint.U256.div_rem_u128</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u256.blood#L982" target="_blank" rel="noopener" title="uint.U256.div_rem_u128 on GitHub">pkg/uint/u256.blood ↗</a></div>

```blood sig
pub fn uint.U256.div_rem_u128(a: U256, d: U128) -> (U128, U128) fails { std.DivByZero, std.Overflow }
```

Exact inverse of `U128.mul_wide`: divides `a: U256` by `d: U128`, failing `std.DivByZero` when
`d == 0` and `std.Overflow` when `a.high_u128() >= d` (quotient does not fit in `U128`).

<div class="ref-item" id="uint-U256-div_rem_u64" data-of="uint.U256"><a class="ref-name" href="#uint-U256-div_rem_u64">uint.U256.div_rem_u64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u256.blood#L815" target="_blank" rel="noopener" title="uint.U256.div_rem_u64 on GitHub">pkg/uint/u256.blood ↗</a></div>

```blood sig
pub fn uint.U256.div_rem_u64(a: U256, d: u64) -> (U256, u64) fails { std.DivByZero }
```

Fast single-limb division `a / d`, returning `(quotient, remainder)`.

<div class="ref-item" id="uint-U256-format_dec_into" data-of="uint.U256"><a class="ref-name" href="#uint-U256-format_dec_into">uint.U256.format_dec_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u256.blood#L288" target="_blank" rel="noopener" title="uint.U256.format_dec_into on GitHub">pkg/uint/u256.blood ↗</a></div>

```blood sig
pub fn uint.U256.format_dec_into(x: U256, mut out: [u8]) -> u64 fails { std.Overflow }
```

Formats `x` in canonical decimal into `out` (at most 78 bytes), returning the byte count written.

<div class="ref-item" id="uint-U256-format_hex_lower_into" data-of="uint.U256"><a class="ref-name" href="#uint-U256-format_hex_lower_into">uint.U256.format_hex_lower_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u256.blood#L298" target="_blank" rel="noopener" title="uint.U256.format_hex_lower_into on GitHub">pkg/uint/u256.blood ↗</a></div>

```blood sig
pub fn uint.U256.format_hex_lower_into(x: U256, mut out: [u8]) -> u64 fails { std.Overflow }
```

Formats `x` in minimal lowercase hex (at most 64 bytes; `"0"` for zero) into `out`.

<div class="ref-item" id="uint-U256-format_hex_upper_into" data-of="uint.U256"><a class="ref-name" href="#uint-U256-format_hex_upper_into">uint.U256.format_hex_upper_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u256.blood#L303" target="_blank" rel="noopener" title="uint.U256.format_hex_upper_into on GitHub">pkg/uint/u256.blood ↗</a></div>

```blood sig
pub fn uint.U256.format_hex_upper_into(x: U256, mut out: [u8]) -> u64 fails { std.Overflow }
```

Formats `x` in minimal uppercase hex (at most 64 bytes; `"0"` for zero) into `out`.

<div class="ref-item" id="uint-U256-from_be_bytes" data-of="uint.U256"><a class="ref-name" href="#uint-U256-from_be_bytes">uint.U256.from_be_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u256.blood#L168" target="_blank" rel="noopener" title="uint.U256.from_be_bytes on GitHub">pkg/uint/u256.blood ↗</a></div>

```blood sig
pub fn uint.U256.from_be_bytes(bytes: [u8; 32]) -> U256
```

<div class="ref-item" id="uint-U256-from_be_slice" data-of="uint.U256"><a class="ref-name" href="#uint-U256-from_be_slice">uint.U256.from_be_slice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u256.blood#L206" target="_blank" rel="noopener" title="uint.U256.from_be_slice on GitHub">pkg/uint/u256.blood ↗</a></div>

```blood sig
pub fn uint.U256.from_be_slice(bytes: [u8]) -> U256 fails { std.Overflow }
```

Decodes `0..=32` big-endian bytes (left-padded with zeros). Fails `std.Overflow` if `bytes.len() > 32`.

<div class="ref-item" id="uint-U256-from_be_slice_exact" data-of="uint.U256"><a class="ref-name" href="#uint-U256-from_be_slice_exact">uint.U256.from_be_slice_exact</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u256.blood#L221" target="_blank" rel="noopener" title="uint.U256.from_be_slice_exact on GitHub">pkg/uint/u256.blood ↗</a></div>

```blood sig
pub fn uint.U256.from_be_slice_exact(bytes: [u8]) -> U256 fails { std.Malformed }
```

Decodes an exact 32-byte big-endian slice. Fails `std.Malformed` if `bytes.len() != 32`.

<div class="ref-item" id="uint-U256-from_halves" data-of="uint.U256"><a class="ref-name" href="#uint-U256-from_halves">uint.U256.from_halves</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u256.blood#L103" target="_blank" rel="noopener" title="uint.U256.from_halves on GitHub">pkg/uint/u256.blood ↗</a></div>

```blood sig
pub fn uint.U256.from_halves(hi: U128, lo: U128) -> U256
```

Constructs `hi * 2^128 + lo`.

<div class="ref-item" id="uint-U256-from_le_bytes" data-of="uint.U256"><a class="ref-name" href="#uint-U256-from_le_bytes">uint.U256.from_le_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u256.blood#L180" target="_blank" rel="noopener" title="uint.U256.from_le_bytes on GitHub">pkg/uint/u256.blood ↗</a></div>

```blood sig
pub fn uint.U256.from_le_bytes(bytes: [u8; 32]) -> U256
```

<div class="ref-item" id="uint-U256-from_le_slice" data-of="uint.U256"><a class="ref-name" href="#uint-U256-from_le_slice">uint.U256.from_le_slice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u256.blood#L213" target="_blank" rel="noopener" title="uint.U256.from_le_slice on GitHub">pkg/uint/u256.blood ↗</a></div>

```blood sig
pub fn uint.U256.from_le_slice(bytes: [u8]) -> U256 fails { std.Overflow }
```

Decodes `0..=32` little-endian bytes (high-padded with zeros). Fails `std.Overflow` if `bytes.len() > 32`.

<div class="ref-item" id="uint-U256-from_le_slice_exact" data-of="uint.U256"><a class="ref-name" href="#uint-U256-from_le_slice_exact">uint.U256.from_le_slice_exact</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u256.blood#L229" target="_blank" rel="noopener" title="uint.U256.from_le_slice_exact on GitHub">pkg/uint/u256.blood ↗</a></div>

```blood sig
pub fn uint.U256.from_le_slice_exact(bytes: [u8]) -> U256 fails { std.Malformed }
```

Decodes an exact 32-byte little-endian slice. Fails `std.Malformed` if `bytes.len() != 32`.

<div class="ref-item" id="uint-U256-from_limbs" data-of="uint.U256"><a class="ref-name" href="#uint-U256-from_limbs">uint.U256.from_limbs</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u256.blood#L75" target="_blank" rel="noopener" title="uint.U256.from_limbs on GitHub">pkg/uint/u256.blood ↗</a></div>

```blood sig
pub fn uint.U256.from_limbs(limbs: [u64; 4]) -> U256
```

Constructs a `U256` from little-endian `u64` limbs (`limbs[0]` is least significant).

<div class="ref-item" id="uint-U256-from_u128" data-of="uint.U256"><a class="ref-name" href="#uint-U256-from_u128">uint.U256.from_u128</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u256.blood#L97" target="_blank" rel="noopener" title="uint.U256.from_u128 on GitHub">pkg/uint/u256.blood ↗</a></div>

```blood sig
pub fn uint.U256.from_u128(v: U128) -> U256
```

Zero-extends a `U128` to `U256`.

<div class="ref-item" id="uint-U256-from_u16" data-of="uint.U256"><a class="ref-name" href="#uint-U256-from_u16">uint.U256.from_u16</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u256.blood#L81" target="_blank" rel="noopener" title="uint.U256.from_u16 on GitHub">pkg/uint/u256.blood ↗</a></div>

```blood sig
pub fn uint.U256.from_u16(v: u16) -> U256
```

<div class="ref-item" id="uint-U256-from_u32" data-of="uint.U256"><a class="ref-name" href="#uint-U256-from_u32">uint.U256.from_u32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u256.blood#L84" target="_blank" rel="noopener" title="uint.U256.from_u32 on GitHub">pkg/uint/u256.blood ↗</a></div>

```blood sig
pub fn uint.U256.from_u32(v: u32) -> U256
```

<div class="ref-item" id="uint-U256-from_u64" data-of="uint.U256"><a class="ref-name" href="#uint-U256-from_u64">uint.U256.from_u64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u256.blood#L87" target="_blank" rel="noopener" title="uint.U256.from_u64 on GitHub">pkg/uint/u256.blood ↗</a></div>

```blood sig
pub fn uint.U256.from_u64(v: u64) -> U256
```

<div class="ref-item" id="uint-U256-from_u8" data-of="uint.U256"><a class="ref-name" href="#uint-U256-from_u8">uint.U256.from_u8</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u256.blood#L78" target="_blank" rel="noopener" title="uint.U256.from_u8 on GitHub">pkg/uint/u256.blood ↗</a></div>

```blood sig
pub fn uint.U256.from_u8(v: u8) -> U256
```

<div class="ref-item" id="uint-U256-from_wide" data-of="uint.U256"><a class="ref-name" href="#uint-U256-from_wide">uint.U256.from_wide</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u256.blood#L91" target="_blank" rel="noopener" title="uint.U256.from_wide on GitHub">pkg/uint/u256.blood ↗</a></div>

```blood sig
pub fn uint.U256.from_wide(w: std.u64.Wide) -> U256
```

Constructs a `U256` from a `std.u64.Wide` (`w.hi * 2^64 + w.lo`).

<div class="ref-item" id="uint-U256-ge" data-of="uint.U256"><a class="ref-name" href="#uint-U256-ge">uint.U256.ge</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u256.blood#L336" target="_blank" rel="noopener" title="uint.U256.ge on GitHub">pkg/uint/u256.blood ↗</a></div>

```blood sig
pub fn uint.U256.ge(a: U256, b: U256) -> bool
```

<div class="ref-item" id="uint-U256-gt" data-of="uint.U256"><a class="ref-name" href="#uint-U256-gt">uint.U256.gt</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u256.blood#L333" target="_blank" rel="noopener" title="uint.U256.gt on GitHub">pkg/uint/u256.blood ↗</a></div>

```blood sig
pub fn uint.U256.gt(a: U256, b: U256) -> bool
```

<div class="ref-item" id="uint-U256-high_u128" data-of="uint.U256"><a class="ref-name" href="#uint-U256-high_u128">uint.U256.high_u128</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u256.blood#L120" target="_blank" rel="noopener" title="uint.U256.high_u128 on GitHub">pkg/uint/u256.blood ↗</a></div>

```blood sig
pub fn uint.U256.high_u128(x: U256) -> U128
```

<div class="ref-item" id="uint-U256-is_even" data-of="uint.U256"><a class="ref-name" href="#uint-U256-is_even">uint.U256.is_even</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u256.blood#L360" target="_blank" rel="noopener" title="uint.U256.is_even on GitHub">pkg/uint/u256.blood ↗</a></div>

```blood sig
pub fn uint.U256.is_even(x: U256) -> bool
```

<div class="ref-item" id="uint-U256-is_odd" data-of="uint.U256"><a class="ref-name" href="#uint-U256-is_odd">uint.U256.is_odd</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u256.blood#L363" target="_blank" rel="noopener" title="uint.U256.is_odd on GitHub">pkg/uint/u256.blood ↗</a></div>

```blood sig
pub fn uint.U256.is_odd(x: U256) -> bool
```

<div class="ref-item" id="uint-U256-is_one" data-of="uint.U256"><a class="ref-name" href="#uint-U256-is_one">uint.U256.is_one</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u256.blood#L355" target="_blank" rel="noopener" title="uint.U256.is_one on GitHub">pkg/uint/u256.blood ↗</a></div>

```blood sig
pub fn uint.U256.is_one(x: U256) -> bool
```

<div class="ref-item" id="uint-U256-is_power_of_two" data-of="uint.U256"><a class="ref-name" href="#uint-U256-is_power_of_two">uint.U256.is_power_of_two</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u256.blood#L366" target="_blank" rel="noopener" title="uint.U256.is_power_of_two on GitHub">pkg/uint/u256.blood ↗</a></div>

```blood sig
pub fn uint.U256.is_power_of_two(x: U256) -> bool
```

<div class="ref-item" id="uint-U256-is_zero" data-of="uint.U256"><a class="ref-name" href="#uint-U256-is_zero">uint.U256.is_zero</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u256.blood#L350" target="_blank" rel="noopener" title="uint.U256.is_zero on GitHub">pkg/uint/u256.blood ↗</a></div>

```blood sig
pub fn uint.U256.is_zero(x: U256) -> bool
```

<div class="ref-item" id="uint-U256-isqrt" data-of="uint.U256"><a class="ref-name" href="#uint-U256-isqrt">uint.U256.isqrt</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u256.blood#L1039" target="_blank" rel="noopener" title="uint.U256.isqrt on GitHub">pkg/uint/u256.blood ↗</a></div>

```blood sig
pub fn uint.U256.isqrt(n: U256) -> U256
```

Exact floor integer square root `floor(sqrt(n))` via Zimmermann's loop-free Karatsuba
square root (delegates `<= 128`-bit inputs directly to `U128.isqrt`).

<div class="ref-item" id="uint-U256-le" data-of="uint.U256"><a class="ref-name" href="#uint-U256-le">uint.U256.le</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u256.blood#L330" target="_blank" rel="noopener" title="uint.U256.le on GitHub">pkg/uint/u256.blood ↗</a></div>

```blood sig
pub fn uint.U256.le(a: U256, b: U256) -> bool
```

<div class="ref-item" id="uint-U256-leading_zeros" data-of="uint.U256"><a class="ref-name" href="#uint-U256-leading_zeros">uint.U256.leading_zeros</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u256.blood#L431" target="_blank" rel="noopener" title="uint.U256.leading_zeros on GitHub">pkg/uint/u256.blood ↗</a></div>

```blood sig
pub fn uint.U256.leading_zeros(x: U256) -> u64
```

<div class="ref-item" id="uint-U256-limb" data-of="uint.U256"><a class="ref-name" href="#uint-U256-limb">uint.U256.limb</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u256.blood#L111" target="_blank" rel="noopener" title="uint.U256.limb on GitHub">pkg/uint/u256.blood ↗</a></div>

```blood sig
pub fn uint.U256.limb(x: U256, idx: u64) -> u64 requires idx < 4u64
```

<div class="ref-item" id="uint-U256-low_u128" data-of="uint.U256"><a class="ref-name" href="#uint-U256-low_u128">uint.U256.low_u128</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u256.blood#L117" target="_blank" rel="noopener" title="uint.U256.low_u128 on GitHub">pkg/uint/u256.blood ↗</a></div>

```blood sig
pub fn uint.U256.low_u128(x: U256) -> U128
```

<div class="ref-item" id="uint-U256-low_u64" data-of="uint.U256"><a class="ref-name" href="#uint-U256-low_u64">uint.U256.low_u64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u256.blood#L114" target="_blank" rel="noopener" title="uint.U256.low_u64 on GitHub">pkg/uint/u256.blood ↗</a></div>

```blood sig
pub fn uint.U256.low_u64(x: U256) -> u64
```

<div class="ref-item" id="uint-U256-lt" data-of="uint.U256"><a class="ref-name" href="#uint-U256-lt">uint.U256.lt</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u256.blood#L327" target="_blank" rel="noopener" title="uint.U256.lt on GitHub">pkg/uint/u256.blood ↗</a></div>

```blood sig
pub fn uint.U256.lt(a: U256, b: U256) -> bool
```

<div class="ref-item" id="uint-U256-max" data-of="uint.U256"><a class="ref-name" href="#uint-U256-max">uint.U256.max</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u256.blood#L342" target="_blank" rel="noopener" title="uint.U256.max on GitHub">pkg/uint/u256.blood ↗</a></div>

```blood sig
pub fn uint.U256.max(a: U256, b: U256) -> U256
```

<div class="ref-item" id="uint-U256-min" data-of="uint.U256"><a class="ref-name" href="#uint-U256-min">uint.U256.min</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u256.blood#L339" target="_blank" rel="noopener" title="uint.U256.min on GitHub">pkg/uint/u256.blood ↗</a></div>

```blood sig
pub fn uint.U256.min(a: U256, b: U256) -> U256
```

<div class="ref-item" id="uint-U256-mul_add_wide" data-of="uint.U256"><a class="ref-name" href="#uint-U256-mul_add_wide">uint.U256.mul_add_wide</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u256.blood#L713" target="_blank" rel="noopener" title="uint.U256.mul_add_wide on GitHub">pkg/uint/u256.blood ↗</a></div>

```blood sig
pub fn uint.U256.mul_add_wide(a: U256, b: U256, add: U256) -> U512
```

Exact 512-bit fused multiply-add `a * b + add` (never overflows since
`(2^256 - 1)^2 + (2^256 - 1) = 2^512 - 2^256 < 2^512`).

<div class="ref-item" id="uint-U256-mul_hi" data-of="uint.U256"><a class="ref-name" href="#uint-U256-mul_hi">uint.U256.mul_hi</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u256.blood#L719" target="_blank" rel="noopener" title="uint.U256.mul_hi on GitHub">pkg/uint/u256.blood ↗</a></div>

```blood sig
pub fn uint.U256.mul_hi(a: U256, b: U256) -> U256
```

The upper 256 bits of the exact 512-bit product `a * b`.

<div class="ref-item" id="uint-U256-mul_wide" data-of="uint.U256"><a class="ref-name" href="#uint-U256-mul_wide">uint.U256.mul_wide</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u256.blood#L673" target="_blank" rel="noopener" title="uint.U256.mul_wide on GitHub">pkg/uint/u256.blood ↗</a></div>

```blood sig
pub fn uint.U256.mul_wide(a: U256, b: U256) -> U512
```

Exact double-width 512-bit product of `a` and `b`.

<div class="ref-item" id="uint-U256-one" data-of="uint.U256"><a class="ref-name" href="#uint-U256-one">uint.U256.one</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u256.blood#L71" target="_blank" rel="noopener" title="uint.U256.one on GitHub">pkg/uint/u256.blood ↗</a></div>

```blood sig
pub fn uint.U256.one() -> U256
```

<div class="ref-item" id="uint-U256-overflowing_add" data-of="uint.U256"><a class="ref-name" href="#uint-U256-overflowing_add">uint.U256.overflowing_add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u256.blood#L567" target="_blank" rel="noopener" title="uint.U256.overflowing_add on GitHub">pkg/uint/u256.blood ↗</a></div>

```blood sig
pub fn uint.U256.overflowing_add(a: U256, b: U256) -> (U256, bool)
```

<div class="ref-item" id="uint-U256-overflowing_mul" data-of="uint.U256"><a class="ref-name" href="#uint-U256-overflowing_mul">uint.U256.overflowing_mul</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u256.blood#L737" target="_blank" rel="noopener" title="uint.U256.overflowing_mul on GitHub">pkg/uint/u256.blood ↗</a></div>

```blood sig
pub fn uint.U256.overflowing_mul(a: U256, b: U256) -> (U256, bool)
```

<div class="ref-item" id="uint-U256-overflowing_neg" data-of="uint.U256"><a class="ref-name" href="#uint-U256-overflowing_neg">uint.U256.overflowing_neg</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u256.blood#L577" target="_blank" rel="noopener" title="uint.U256.overflowing_neg on GitHub">pkg/uint/u256.blood ↗</a></div>

```blood sig
pub fn uint.U256.overflowing_neg(a: U256) -> (U256, bool)
```

<div class="ref-item" id="uint-U256-overflowing_shl" data-of="uint.U256"><a class="ref-name" href="#uint-U256-overflowing_shl">uint.U256.overflowing_shl</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u256.blood#L525" target="_blank" rel="noopener" title="uint.U256.overflowing_shl on GitHub">pkg/uint/u256.blood ↗</a></div>

```blood sig
pub fn uint.U256.overflowing_shl(x: U256, shift: u64) -> (U256, bool)
```

<div class="ref-item" id="uint-U256-overflowing_shr" data-of="uint.U256"><a class="ref-name" href="#uint-U256-overflowing_shr">uint.U256.overflowing_shr</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u256.blood#L530" target="_blank" rel="noopener" title="uint.U256.overflowing_shr on GitHub">pkg/uint/u256.blood ↗</a></div>

```blood sig
pub fn uint.U256.overflowing_shr(x: U256, shift: u64) -> (U256, bool)
```

<div class="ref-item" id="uint-U256-overflowing_sub" data-of="uint.U256"><a class="ref-name" href="#uint-U256-overflowing_sub">uint.U256.overflowing_sub</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u256.blood#L572" target="_blank" rel="noopener" title="uint.U256.overflowing_sub on GitHub">pkg/uint/u256.blood ↗</a></div>

```blood sig
pub fn uint.U256.overflowing_sub(a: U256, b: U256) -> (U256, bool)
```

<div class="ref-item" id="uint-U256-parse" data-of="uint.U256"><a class="ref-name" href="#uint-U256-parse">uint.U256.parse</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u256.blood#L279" target="_blank" rel="noopener" title="uint.U256.parse on GitHub">pkg/uint/u256.blood ↗</a></div>

```blood sig
pub fn uint.U256.parse(s: str) -> U256 fails { std.Malformed, std.Overflow }
```

Parses an unsigned integer with optional `0x`/`0X`, `0b`/`0B`, or `0o`/`0O` prefix, else decimal.

<div class="ref-item" id="uint-U256-parse_bytes_radix" data-of="uint.U256"><a class="ref-name" href="#uint-U256-parse_bytes_radix">uint.U256.parse_bytes_radix</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u256.blood#L250" target="_blank" rel="noopener" title="uint.U256.parse_bytes_radix on GitHub">pkg/uint/u256.blood ↗</a></div>

```blood sig
pub fn uint.U256.parse_bytes_radix(src: [u8], radix: u32) -> U256 fails { std.Malformed, std.Overflow } requires radix >= 2u32 && radix <= 36u32
```

Parses unsigned ASCII bytes in `radix` (`2..=36`, no prefix).

<div class="ref-item" id="uint-U256-parse_dec" data-of="uint.U256"><a class="ref-name" href="#uint-U256-parse_dec">uint.U256.parse_dec</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u256.blood#L266" target="_blank" rel="noopener" title="uint.U256.parse_dec on GitHub">pkg/uint/u256.blood ↗</a></div>

```blood sig
pub fn uint.U256.parse_dec(s: str) -> U256 fails { std.Malformed, std.Overflow }
```

Parses an unsigned decimal integer string.

<div class="ref-item" id="uint-U256-parse_hex" data-of="uint.U256"><a class="ref-name" href="#uint-U256-parse_hex">uint.U256.parse_hex</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u256.blood#L271" target="_blank" rel="noopener" title="uint.U256.parse_hex on GitHub">pkg/uint/u256.blood ↗</a></div>

```blood sig
pub fn uint.U256.parse_hex(s: str) -> U256 fails { std.Malformed, std.Overflow }
```

Parses an unsigned hexadecimal string with an optional `0x`/`0X` prefix.

<div class="ref-item" id="uint-U256-parse_radix" data-of="uint.U256"><a class="ref-name" href="#uint-U256-parse_radix">uint.U256.parse_radix</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u256.blood#L259" target="_blank" rel="noopener" title="uint.U256.parse_radix on GitHub">pkg/uint/u256.blood ↗</a></div>

```blood sig
pub fn uint.U256.parse_radix(s: str, radix: u32) -> U256 fails { std.Malformed, std.Overflow } requires radix >= 2u32 && radix <= 36u32
```

Parses an unsigned integer string in `radix` (`2..=36`, no prefix).

<div class="ref-item" id="uint-U256-popcount" data-of="uint.U256"><a class="ref-name" href="#uint-U256-popcount">uint.U256.popcount</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u256.blood#L453" target="_blank" rel="noopener" title="uint.U256.popcount on GitHub">pkg/uint/u256.blood ↗</a></div>

```blood sig
pub fn uint.U256.popcount(x: U256) -> u64
```

<div class="ref-item" id="uint-U256-rem" data-of="uint.U256"><a class="ref-name" href="#uint-U256-rem">uint.U256.rem</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u256.blood#L995" target="_blank" rel="noopener" title="uint.U256.rem on GitHub">pkg/uint/u256.blood ↗</a></div>

```blood sig
pub fn uint.U256.rem(a: U256, b: U256) -> U256 fails { std.DivByZero }
```

<div class="ref-item" id="uint-U256-reverse_bits" data-of="uint.U256"><a class="ref-name" href="#uint-U256-reverse_bits">uint.U256.reverse_bits</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u256.blood#L473" target="_blank" rel="noopener" title="uint.U256.reverse_bits on GitHub">pkg/uint/u256.blood ↗</a></div>

```blood sig
pub fn uint.U256.reverse_bits(x: U256) -> U256
```

<div class="ref-item" id="uint-U256-rotate_left" data-of="uint.U256"><a class="ref-name" href="#uint-U256-rotate_left">uint.U256.rotate_left</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u256.blood#L535" target="_blank" rel="noopener" title="uint.U256.rotate_left on GitHub">pkg/uint/u256.blood ↗</a></div>

```blood sig
pub fn uint.U256.rotate_left(x: U256, shift: u64) -> U256
```

<div class="ref-item" id="uint-U256-rotate_right" data-of="uint.U256"><a class="ref-name" href="#uint-U256-rotate_right">uint.U256.rotate_right</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u256.blood#L541" target="_blank" rel="noopener" title="uint.U256.rotate_right on GitHub">pkg/uint/u256.blood ↗</a></div>

```blood sig
pub fn uint.U256.rotate_right(x: U256, shift: u64) -> U256
```

<div class="ref-item" id="uint-U256-saturating_add" data-of="uint.U256"><a class="ref-name" href="#uint-U256-saturating_add">uint.U256.saturating_add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u256.blood#L620" target="_blank" rel="noopener" title="uint.U256.saturating_add on GitHub">pkg/uint/u256.blood ↗</a></div>

```blood sig
pub fn uint.U256.saturating_add(a: U256, b: U256) -> U256
```

<div class="ref-item" id="uint-U256-saturating_mul" data-of="uint.U256"><a class="ref-name" href="#uint-U256-saturating_mul">uint.U256.saturating_mul</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u256.blood#L751" target="_blank" rel="noopener" title="uint.U256.saturating_mul on GitHub">pkg/uint/u256.blood ↗</a></div>

```blood sig
pub fn uint.U256.saturating_mul(a: U256, b: U256) -> U256
```

<div class="ref-item" id="uint-U256-saturating_sub" data-of="uint.U256"><a class="ref-name" href="#uint-U256-saturating_sub">uint.U256.saturating_sub</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u256.blood#L626" target="_blank" rel="noopener" title="uint.U256.saturating_sub on GitHub">pkg/uint/u256.blood ↗</a></div>

```blood sig
pub fn uint.U256.saturating_sub(a: U256, b: U256) -> U256
```

<div class="ref-item" id="uint-U256-set_bit" data-of="uint.U256"><a class="ref-name" href="#uint-U256-set_bit">uint.U256.set_bit</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u256.blood#L417" target="_blank" rel="noopener" title="uint.U256.set_bit on GitHub">pkg/uint/u256.blood ↗</a></div>

```blood sig
pub fn uint.U256.set_bit(x: U256, idx: u64) -> U256 requires idx < 256u64
```

<div class="ref-item" id="uint-U256-shl" data-of="uint.U256"><a class="ref-name" href="#uint-U256-shl">uint.U256.shl</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u256.blood#L488" target="_blank" rel="noopener" title="uint.U256.shl on GitHub">pkg/uint/u256.blood ↗</a></div>

```blood sig
pub fn uint.U256.shl(x: U256, shift: u64) -> U256
```

Logical left shift; shifts by `>= 256` return `U256.ZERO`.

<div class="ref-item" id="uint-U256-shr" data-of="uint.U256"><a class="ref-name" href="#uint-U256-shr">uint.U256.shr</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u256.blood#L498" target="_blank" rel="noopener" title="uint.U256.shr on GitHub">pkg/uint/u256.blood ↗</a></div>

```blood sig
pub fn uint.U256.shr(x: U256, shift: u64) -> U256
```

Logical right shift; shifts by `>= 256` return `U256.ZERO`.

<div class="ref-item" id="uint-U256-split" data-of="uint.U256"><a class="ref-name" href="#uint-U256-split">uint.U256.split</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u256.blood#L124" target="_blank" rel="noopener" title="uint.U256.split on GitHub">pkg/uint/u256.blood ↗</a></div>

```blood sig
pub fn uint.U256.split(x: U256) -> (U128, U128)
```

Splits `x` into `(hi, lo)` such that `U256.from_halves(hi, lo) == x`.

<div class="ref-item" id="uint-U256-swap_bytes" data-of="uint.U256"><a class="ref-name" href="#uint-U256-swap_bytes">uint.U256.swap_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u256.blood#L461" target="_blank" rel="noopener" title="uint.U256.swap_bytes on GitHub">pkg/uint/u256.blood ↗</a></div>

```blood sig
pub fn uint.U256.swap_bytes(x: U256) -> U256
```

<div class="ref-item" id="uint-U256-to_be_bytes" data-of="uint.U256"><a class="ref-name" href="#uint-U256-to_be_bytes">uint.U256.to_be_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u256.blood#L192" target="_blank" rel="noopener" title="uint.U256.to_be_bytes on GitHub">pkg/uint/u256.blood ↗</a></div>

```blood sig
pub fn uint.U256.to_be_bytes(x: U256) -> [u8; 32]
```

<div class="ref-item" id="uint-U256-to_hex_bytes_lower" data-of="uint.U256"><a class="ref-name" href="#uint-U256-to_hex_bytes_lower">uint.U256.to_hex_bytes_lower</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u256.blood#L308" target="_blank" rel="noopener" title="uint.U256.to_hex_bytes_lower on GitHub">pkg/uint/u256.blood ↗</a></div>

```blood sig
pub fn uint.U256.to_hex_bytes_lower(x: U256) -> [u8; 64]
```

Returns the fixed 64-byte zero-padded lowercase ASCII hexadecimal representation of `x`.

<div class="ref-item" id="uint-U256-to_hex_bytes_upper" data-of="uint.U256"><a class="ref-name" href="#uint-U256-to_hex_bytes_upper">uint.U256.to_hex_bytes_upper</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u256.blood#L315" target="_blank" rel="noopener" title="uint.U256.to_hex_bytes_upper on GitHub">pkg/uint/u256.blood ↗</a></div>

```blood sig
pub fn uint.U256.to_hex_bytes_upper(x: U256) -> [u8; 64]
```

Returns the fixed 64-byte zero-padded uppercase ASCII hexadecimal representation of `x`.

<div class="ref-item" id="uint-U256-to_le_bytes" data-of="uint.U256"><a class="ref-name" href="#uint-U256-to_le_bytes">uint.U256.to_le_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u256.blood#L199" target="_blank" rel="noopener" title="uint.U256.to_le_bytes on GitHub">pkg/uint/u256.blood ↗</a></div>

```blood sig
pub fn uint.U256.to_le_bytes(x: U256) -> [u8; 32]
```

<div class="ref-item" id="uint-U256-to_limbs" data-of="uint.U256"><a class="ref-name" href="#uint-U256-to_limbs">uint.U256.to_limbs</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u256.blood#L108" target="_blank" rel="noopener" title="uint.U256.to_limbs on GitHub">pkg/uint/u256.blood ↗</a></div>

```blood sig
pub fn uint.U256.to_limbs(x: U256) -> [u64; 4]
```

<div class="ref-item" id="uint-U256-to_u128_checked" data-of="uint.U256"><a class="ref-name" href="#uint-U256-to_u128_checked">uint.U256.to_u128_checked</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u256.blood#L144" target="_blank" rel="noopener" title="uint.U256.to_u128_checked on GitHub">pkg/uint/u256.blood ↗</a></div>

```blood sig
pub fn uint.U256.to_u128_checked(x: U256) -> U128 fails { std.Overflow }
```

<div class="ref-item" id="uint-U256-to_u128_saturating" data-of="uint.U256"><a class="ref-name" href="#uint-U256-to_u128_saturating">uint.U256.to_u128_saturating</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u256.blood#L150" target="_blank" rel="noopener" title="uint.U256.to_u128_saturating on GitHub">pkg/uint/u256.blood ↗</a></div>

```blood sig
pub fn uint.U256.to_u128_saturating(x: U256) -> U128
```

<div class="ref-item" id="uint-U256-to_u128_wrapping" data-of="uint.U256"><a class="ref-name" href="#uint-U256-to_u128_wrapping">uint.U256.to_u128_wrapping</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u256.blood#L141" target="_blank" rel="noopener" title="uint.U256.to_u128_wrapping on GitHub">pkg/uint/u256.blood ↗</a></div>

```blood sig
pub fn uint.U256.to_u128_wrapping(x: U256) -> U128
```

<div class="ref-item" id="uint-U256-to_u512" data-of="uint.U256"><a class="ref-name" href="#uint-U256-to_u512">uint.U256.to_u512</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u256.blood#L156" target="_blank" rel="noopener" title="uint.U256.to_u512 on GitHub">pkg/uint/u256.blood ↗</a></div>

```blood sig
pub fn uint.U256.to_u512(x: U256) -> U512
```

Zero-extends `x` to `U512`.

<div class="ref-item" id="uint-U256-to_u64_checked" data-of="uint.U256"><a class="ref-name" href="#uint-U256-to_u64_checked">uint.U256.to_u64_checked</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u256.blood#L130" target="_blank" rel="noopener" title="uint.U256.to_u64_checked on GitHub">pkg/uint/u256.blood ↗</a></div>

```blood sig
pub fn uint.U256.to_u64_checked(x: U256) -> u64 fails { std.Overflow }
```

<div class="ref-item" id="uint-U256-to_u64_saturating" data-of="uint.U256"><a class="ref-name" href="#uint-U256-to_u64_saturating">uint.U256.to_u64_saturating</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u256.blood#L136" target="_blank" rel="noopener" title="uint.U256.to_u64_saturating on GitHub">pkg/uint/u256.blood ↗</a></div>

```blood sig
pub fn uint.U256.to_u64_saturating(x: U256) -> u64
```

<div class="ref-item" id="uint-U256-to_u64_wrapping" data-of="uint.U256"><a class="ref-name" href="#uint-U256-to_u64_wrapping">uint.U256.to_u64_wrapping</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u256.blood#L127" target="_blank" rel="noopener" title="uint.U256.to_u64_wrapping on GitHub">pkg/uint/u256.blood ↗</a></div>

```blood sig
pub fn uint.U256.to_u64_wrapping(x: U256) -> u64
```

<div class="ref-item" id="uint-U256-trailing_zeros" data-of="uint.U256"><a class="ref-name" href="#uint-U256-trailing_zeros">uint.U256.trailing_zeros</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u256.blood#L439" target="_blank" rel="noopener" title="uint.U256.trailing_zeros on GitHub">pkg/uint/u256.blood ↗</a></div>

```blood sig
pub fn uint.U256.trailing_zeros(x: U256) -> u64
```

<div class="ref-item" id="uint-U256-wrapping_add" data-of="uint.U256"><a class="ref-name" href="#uint-U256-wrapping_add">uint.U256.wrapping_add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u256.blood#L582" target="_blank" rel="noopener" title="uint.U256.wrapping_add on GitHub">pkg/uint/u256.blood ↗</a></div>

```blood sig
pub fn uint.U256.wrapping_add(a: U256, b: U256) -> U256
```

<div class="ref-item" id="uint-U256-wrapping_mul" data-of="uint.U256"><a class="ref-name" href="#uint-U256-wrapping_mul">uint.U256.wrapping_mul</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u256.blood#L640" target="_blank" rel="noopener" title="uint.U256.wrapping_mul on GitHub">pkg/uint/u256.blood ↗</a></div>

```blood sig
pub fn uint.U256.wrapping_mul(a: U256, b: U256) -> U256
```

Wrapping 256-bit product (`a * b mod 2^256`) using a 10-multiply half-schoolbook expansion.

<div class="ref-item" id="uint-U256-wrapping_mul_u64" data-of="uint.U256"><a class="ref-name" href="#uint-U256-wrapping_mul_u64">uint.U256.wrapping_mul_u64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u256.blood#L731" target="_blank" rel="noopener" title="uint.U256.wrapping_mul_u64 on GitHub">pkg/uint/u256.blood ↗</a></div>

```blood sig
pub fn uint.U256.wrapping_mul_u64(a: U256, b: u64) -> U256
```

<div class="ref-item" id="uint-U256-wrapping_neg" data-of="uint.U256"><a class="ref-name" href="#uint-U256-wrapping_neg">uint.U256.wrapping_neg</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u256.blood#L594" target="_blank" rel="noopener" title="uint.U256.wrapping_neg on GitHub">pkg/uint/u256.blood ↗</a></div>

```blood sig
pub fn uint.U256.wrapping_neg(a: U256) -> U256
```

<div class="ref-item" id="uint-U256-wrapping_pow" data-of="uint.U256"><a class="ref-name" href="#uint-U256-wrapping_pow">uint.U256.wrapping_pow</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u256.blood#L756" target="_blank" rel="noopener" title="uint.U256.wrapping_pow on GitHub">pkg/uint/u256.blood ↗</a></div>

```blood sig
pub fn uint.U256.wrapping_pow(base: U256, exp: u64) -> U256
```

<div class="ref-item" id="uint-U256-wrapping_shl" data-of="uint.U256"><a class="ref-name" href="#uint-U256-wrapping_shl">uint.U256.wrapping_shl</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u256.blood#L507" target="_blank" rel="noopener" title="uint.U256.wrapping_shl on GitHub">pkg/uint/u256.blood ↗</a></div>

```blood sig
pub fn uint.U256.wrapping_shl(x: U256, shift: u64) -> U256
```

<div class="ref-item" id="uint-U256-wrapping_shr" data-of="uint.U256"><a class="ref-name" href="#uint-U256-wrapping_shr">uint.U256.wrapping_shr</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u256.blood#L510" target="_blank" rel="noopener" title="uint.U256.wrapping_shr on GitHub">pkg/uint/u256.blood ↗</a></div>

```blood sig
pub fn uint.U256.wrapping_shr(x: U256, shift: u64) -> U256
```

<div class="ref-item" id="uint-U256-wrapping_sub" data-of="uint.U256"><a class="ref-name" href="#uint-U256-wrapping_sub">uint.U256.wrapping_sub</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u256.blood#L588" target="_blank" rel="noopener" title="uint.U256.wrapping_sub on GitHub">pkg/uint/u256.blood ↗</a></div>

```blood sig
pub fn uint.U256.wrapping_sub(a: U256, b: U256) -> U256
```

<div class="ref-item" id="uint-U256-write_be_into" data-of="uint.U256"><a class="ref-name" href="#uint-U256-write_be_into">uint.U256.write_be_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u256.blood#L237" target="_blank" rel="noopener" title="uint.U256.write_be_into on GitHub">pkg/uint/u256.blood ↗</a></div>

```blood sig
pub fn uint.U256.write_be_into(x: U256, mut out: [u8]) -> u64 fails { std.Overflow }
```

Writes 32 big-endian bytes into `out[0..32]`, returning `32`. Fails `std.Overflow` if `out.len() < 32`.

<div class="ref-item" id="uint-U256-write_le_into" data-of="uint.U256"><a class="ref-name" href="#uint-U256-write_le_into">uint.U256.write_le_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u256.blood#L243" target="_blank" rel="noopener" title="uint.U256.write_le_into on GitHub">pkg/uint/u256.blood ↗</a></div>

```blood sig
pub fn uint.U256.write_le_into(x: U256, mut out: [u8]) -> u64 fails { std.Overflow }
```

Writes 32 little-endian bytes into `out[0..32]`, returning `32`. Fails `std.Overflow` if `out.len() < 32`.

<div class="ref-item" id="uint-U256-zero" data-of="uint.U256"><a class="ref-name" href="#uint-U256-zero">uint.U256.zero</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u256.blood#L68" target="_blank" rel="noopener" title="uint.U256.zero on GitHub">pkg/uint/u256.blood ↗</a></div>

```blood sig
pub fn uint.U256.zero() -> U256
```

</div>

<div class="ref-item" id="uint-U512"><a class="ref-name" href="#uint-U512">uint.U512</a><a class="ref-of" href="#of-uint-U512">114 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u512.blood#L12" target="_blank" rel="noopener" title="uint.U512 on GitHub">pkg/uint/u512.blood ↗</a></div>

```blood sig
pub struct uint.U512 { limbs: [u64; 8] }
```

A 512-bit unsigned integer stored as eight `u64` limbs, least-significant limb first.

<div class="ref-members" id="of-uint-U512">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="uint-U512-abs_diff" data-of="uint.U512"><a class="ref-name" href="#uint-U512-abs_diff">uint.U512.abs_diff</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u512.blood#L660" target="_blank" rel="noopener" title="uint.U512.abs_diff on GitHub">pkg/uint/u512.blood ↗</a></div>

```blood sig
pub fn uint.U512.abs_diff(a: U512, b: U512) -> U512
```

<div class="ref-item" id="uint-U512-bit" data-of="uint.U512"><a class="ref-name" href="#uint-U512-bit">uint.U512.bit</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u512.blood#L448" target="_blank" rel="noopener" title="uint.U512.bit on GitHub">pkg/uint/u512.blood ↗</a></div>

```blood sig
pub fn uint.U512.bit(x: U512, idx: u64) -> bool requires idx < 512u64
```

<div class="ref-item" id="uint-U512-bit_and" data-of="uint.U512"><a class="ref-name" href="#uint-U512-bit_and">uint.U512.bit_and</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u512.blood#L423" target="_blank" rel="noopener" title="uint.U512.bit_and on GitHub">pkg/uint/u512.blood ↗</a></div>

```blood sig
pub fn uint.U512.bit_and(a: U512, b: U512) -> U512
```

<div class="ref-item" id="uint-U512-bit_len" data-of="uint.U512"><a class="ref-name" href="#uint-U512-bit_len">uint.U512.bit_len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u512.blood#L485" target="_blank" rel="noopener" title="uint.U512.bit_len on GitHub">pkg/uint/u512.blood ↗</a></div>

```blood sig
pub fn uint.U512.bit_len(x: U512) -> u64
```

<div class="ref-item" id="uint-U512-bit_not" data-of="uint.U512"><a class="ref-name" href="#uint-U512-bit_not">uint.U512.bit_not</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u512.blood#L441" target="_blank" rel="noopener" title="uint.U512.bit_not on GitHub">pkg/uint/u512.blood ↗</a></div>

```blood sig
pub fn uint.U512.bit_not(a: U512) -> U512
```

<div class="ref-item" id="uint-U512-bit_or" data-of="uint.U512"><a class="ref-name" href="#uint-U512-bit_or">uint.U512.bit_or</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u512.blood#L429" target="_blank" rel="noopener" title="uint.U512.bit_or on GitHub">pkg/uint/u512.blood ↗</a></div>

```blood sig
pub fn uint.U512.bit_or(a: U512, b: U512) -> U512
```

<div class="ref-item" id="uint-U512-bit_xor" data-of="uint.U512"><a class="ref-name" href="#uint-U512-bit_xor">uint.U512.bit_xor</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u512.blood#L435" target="_blank" rel="noopener" title="uint.U512.bit_xor on GitHub">pkg/uint/u512.blood ↗</a></div>

```blood sig
pub fn uint.U512.bit_xor(a: U512, b: U512) -> U512
```

<div class="ref-item" id="uint-U512-borrowing_sub" data-of="uint.U512"><a class="ref-name" href="#uint-U512-borrowing_sub">uint.U512.borrowing_sub</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u512.blood#L583" target="_blank" rel="noopener" title="uint.U512.borrowing_sub on GitHub">pkg/uint/u512.blood ↗</a></div>

```blood sig
pub fn uint.U512.borrowing_sub(a: U512, b: U512, borrow: bool) -> (U512, bool)
```

<div class="ref-item" id="uint-U512-byte_len" data-of="uint.U512"><a class="ref-name" href="#uint-U512-byte_len">uint.U512.byte_len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u512.blood#L488" target="_blank" rel="noopener" title="uint.U512.byte_len on GitHub">pkg/uint/u512.blood ↗</a></div>

```blood sig
pub fn uint.U512.byte_len(x: U512) -> u64
```

<div class="ref-item" id="uint-U512-carrying_add" data-of="uint.U512"><a class="ref-name" href="#uint-U512-carrying_add">uint.U512.carrying_add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u512.blood#L572" target="_blank" rel="noopener" title="uint.U512.carrying_add on GitHub">pkg/uint/u512.blood ↗</a></div>

```blood sig
pub fn uint.U512.carrying_add(a: U512, b: U512, carry: bool) -> (U512, bool)
```

<div class="ref-item" id="uint-U512-carrying_mul_u64" data-of="uint.U512"><a class="ref-name" href="#uint-U512-carrying_mul_u64">uint.U512.carrying_mul_u64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u512.blood#L718" target="_blank" rel="noopener" title="uint.U512.carrying_mul_u64 on GitHub">pkg/uint/u512.blood ↗</a></div>

```blood sig
pub fn uint.U512.carrying_mul_u64(a: U512, b: u64, carry: u64) -> (U512, u64)
```

Exact `a * b + carry` for scalar `b: u64`, returning `(low_512, carry_out_u64)`.

<div class="ref-item" id="uint-U512-checked_add" data-of="uint.U512"><a class="ref-name" href="#uint-U512-checked_add">uint.U512.checked_add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u512.blood#L628" target="_blank" rel="noopener" title="uint.U512.checked_add on GitHub">pkg/uint/u512.blood ↗</a></div>

```blood sig
pub fn uint.U512.checked_add(a: U512, b: U512) -> U512 fails { std.Overflow }
```

<div class="ref-item" id="uint-U512-checked_mul" data-of="uint.U512"><a class="ref-name" href="#uint-U512-checked_mul">uint.U512.checked_mul</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u512.blood#L745" target="_blank" rel="noopener" title="uint.U512.checked_mul on GitHub">pkg/uint/u512.blood ↗</a></div>

```blood sig
pub fn uint.U512.checked_mul(a: U512, b: U512) -> U512 fails { std.Overflow }
```

<div class="ref-item" id="uint-U512-checked_neg" data-of="uint.U512"><a class="ref-name" href="#uint-U512-checked_neg">uint.U512.checked_neg</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u512.blood#L642" target="_blank" rel="noopener" title="uint.U512.checked_neg on GitHub">pkg/uint/u512.blood ↗</a></div>

```blood sig
pub fn uint.U512.checked_neg(a: U512) -> U512 fails { std.Overflow }
```

<div class="ref-item" id="uint-U512-checked_pow" data-of="uint.U512"><a class="ref-name" href="#uint-U512-checked_pow">uint.U512.checked_pow</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u512.blood#L769" target="_blank" rel="noopener" title="uint.U512.checked_pow on GitHub">pkg/uint/u512.blood ↗</a></div>

```blood sig
pub fn uint.U512.checked_pow(base: U512, exp: u64) -> U512 fails { std.Overflow }
```

<div class="ref-item" id="uint-U512-checked_shl" data-of="uint.U512"><a class="ref-name" href="#uint-U512-checked_shl">uint.U512.checked_shl</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u512.blood#L537" target="_blank" rel="noopener" title="uint.U512.checked_shl on GitHub">pkg/uint/u512.blood ↗</a></div>

```blood sig
pub fn uint.U512.checked_shl(x: U512, shift: u64) -> U512 fails { std.Overflow }
```

<div class="ref-item" id="uint-U512-checked_shr" data-of="uint.U512"><a class="ref-name" href="#uint-U512-checked_shr">uint.U512.checked_shr</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u512.blood#L543" target="_blank" rel="noopener" title="uint.U512.checked_shr on GitHub">pkg/uint/u512.blood ↗</a></div>

```blood sig
pub fn uint.U512.checked_shr(x: U512, shift: u64) -> U512 fails { std.Overflow }
```

<div class="ref-item" id="uint-U512-checked_sub" data-of="uint.U512"><a class="ref-name" href="#uint-U512-checked_sub">uint.U512.checked_sub</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u512.blood#L635" target="_blank" rel="noopener" title="uint.U512.checked_sub on GitHub">pkg/uint/u512.blood ↗</a></div>

```blood sig
pub fn uint.U512.checked_sub(a: U512, b: U512) -> U512 fails { std.Overflow }
```

<div class="ref-item" id="uint-U512-clamp" data-of="uint.U512"><a class="ref-name" href="#uint-U512-clamp">uint.U512.clamp</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u512.blood#L394" target="_blank" rel="noopener" title="uint.U512.clamp on GitHub">pkg/uint/u512.blood ↗</a></div>

```blood sig
pub fn uint.U512.clamp(x: U512, lo: U512, hi: U512) -> U512 requires lo.le(hi)
```

<div class="ref-item" id="uint-U512-clear_bit" data-of="uint.U512"><a class="ref-name" href="#uint-U512-clear_bit">uint.U512.clear_bit</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u512.blood#L460" target="_blank" rel="noopener" title="uint.U512.clear_bit on GitHub">pkg/uint/u512.blood ↗</a></div>

```blood sig
pub fn uint.U512.clear_bit(x: U512, idx: u64) -> U512 requires idx < 512u64
```

<div class="ref-item" id="uint-U512-cmp" data-of="uint.U512"><a class="ref-name" href="#uint-U512-cmp">uint.U512.cmp</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u512.blood#L373" target="_blank" rel="noopener" title="uint.U512.cmp on GitHub">pkg/uint/u512.blood ↗</a></div>

```blood sig
pub fn uint.U512.cmp(a: U512, b: U512) -> Ordering
```

<div class="ref-item" id="uint-U512-div" data-of="uint.U512"><a class="ref-name" href="#uint-U512-div">uint.U512.div</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u512.blood#L849" target="_blank" rel="noopener" title="uint.U512.div on GitHub">pkg/uint/u512.blood ↗</a></div>

```blood sig
pub fn uint.U512.div(a: U512, b: U512) -> U512 fails { std.DivByZero }
```

<div class="ref-item" id="uint-U512-div_ceil" data-of="uint.U512"><a class="ref-name" href="#uint-U512-div_ceil">uint.U512.div_ceil</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u512.blood#L862" target="_blank" rel="noopener" title="uint.U512.div_ceil on GitHub">pkg/uint/u512.blood ↗</a></div>

```blood sig
pub fn uint.U512.div_ceil(a: U512, b: U512) -> U512 fails { std.DivByZero }
```

Ceiling quotient `ceil(a / b)`, failing `std.DivByZero` when `b == 0`.

<div class="ref-item" id="uint-U512-div_rem" data-of="uint.U512"><a class="ref-name" href="#uint-U512-div_rem">uint.U512.div_rem</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u512.blood#L809" target="_blank" rel="noopener" title="uint.U512.div_rem on GitHub">pkg/uint/u512.blood ↗</a></div>

```blood sig
pub fn uint.U512.div_rem(a: U512, b: U512) -> (U512, U512) fails { std.DivByZero }
```

Exact `(quotient, remainder)` of `a / b`, failing `std.DivByZero` when `b == 0`.

<div class="ref-item" id="uint-U512-div_rem_u256" data-of="uint.U512"><a class="ref-name" href="#uint-U512-div_rem_u256">uint.U512.div_rem_u256</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u512.blood#L816" target="_blank" rel="noopener" title="uint.U512.div_rem_u256 on GitHub">pkg/uint/u512.blood ↗</a></div>

```blood sig
pub fn uint.U512.div_rem_u256(a: U512, d: U256) -> (U256, U256) fails { std.DivByZero, std.Overflow }
```

Exact inverse of `U256.mul_wide`: divides `a: U512` by `d: U256`, failing `std.DivByZero` when
`d == 0` and `std.Overflow` when `a.high_u256() >= d` (quotient does not fit in `U256`).

<div class="ref-item" id="uint-U512-div_rem_u64" data-of="uint.U512"><a class="ref-name" href="#uint-U512-div_rem_u64">uint.U512.div_rem_u64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u512.blood#L784" target="_blank" rel="noopener" title="uint.U512.div_rem_u64 on GitHub">pkg/uint/u512.blood ↗</a></div>

```blood sig
pub fn uint.U512.div_rem_u64(a: U512, d: u64) -> (U512, u64) fails { std.DivByZero }
```

Fast single-limb division `a / d`, returning `(quotient, remainder)`.

<div class="ref-item" id="uint-U512-format_dec_into" data-of="uint.U512"><a class="ref-name" href="#uint-U512-format_dec_into">uint.U512.format_dec_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u512.blood#L337" target="_blank" rel="noopener" title="uint.U512.format_dec_into on GitHub">pkg/uint/u512.blood ↗</a></div>

```blood sig
pub fn uint.U512.format_dec_into(x: U512, mut out: [u8]) -> u64 fails { std.Overflow }
```

Formats `x` in canonical decimal into `out` (at most 155 bytes), returning the byte count written.

<div class="ref-item" id="uint-U512-format_hex_lower_into" data-of="uint.U512"><a class="ref-name" href="#uint-U512-format_hex_lower_into">uint.U512.format_hex_lower_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u512.blood#L347" target="_blank" rel="noopener" title="uint.U512.format_hex_lower_into on GitHub">pkg/uint/u512.blood ↗</a></div>

```blood sig
pub fn uint.U512.format_hex_lower_into(x: U512, mut out: [u8]) -> u64 fails { std.Overflow }
```

Formats `x` in minimal lowercase hex (at most 128 bytes; `"0"` for zero) into `out`.

<div class="ref-item" id="uint-U512-format_hex_upper_into" data-of="uint.U512"><a class="ref-name" href="#uint-U512-format_hex_upper_into">uint.U512.format_hex_upper_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u512.blood#L352" target="_blank" rel="noopener" title="uint.U512.format_hex_upper_into on GitHub">pkg/uint/u512.blood ↗</a></div>

```blood sig
pub fn uint.U512.format_hex_upper_into(x: U512, mut out: [u8]) -> u64 fails { std.Overflow }
```

Formats `x` in minimal uppercase hex (at most 128 bytes; `"0"` for zero) into `out`.

<div class="ref-item" id="uint-U512-from_be_bytes" data-of="uint.U512"><a class="ref-name" href="#uint-U512-from_be_bytes">uint.U512.from_be_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u512.blood#L215" target="_blank" rel="noopener" title="uint.U512.from_be_bytes on GitHub">pkg/uint/u512.blood ↗</a></div>

```blood sig
pub fn uint.U512.from_be_bytes(bytes: [u8; 64]) -> U512
```

<div class="ref-item" id="uint-U512-from_be_slice" data-of="uint.U512"><a class="ref-name" href="#uint-U512-from_be_slice">uint.U512.from_be_slice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u512.blood#L259" target="_blank" rel="noopener" title="uint.U512.from_be_slice on GitHub">pkg/uint/u512.blood ↗</a></div>

```blood sig
pub fn uint.U512.from_be_slice(bytes: [u8]) -> U512 fails { std.Overflow }
```

Decodes `0..=64` big-endian bytes (left-padded with zeros). Fails `std.Overflow` if `bytes.len() > 64`.

<div class="ref-item" id="uint-U512-from_be_slice_exact" data-of="uint.U512"><a class="ref-name" href="#uint-U512-from_be_slice_exact">uint.U512.from_be_slice_exact</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u512.blood#L273" target="_blank" rel="noopener" title="uint.U512.from_be_slice_exact on GitHub">pkg/uint/u512.blood ↗</a></div>

```blood sig
pub fn uint.U512.from_be_slice_exact(bytes: [u8]) -> U512 fails { std.Malformed }
```

Decodes an exact 64-byte big-endian slice. Fails `std.Malformed` if `bytes.len() != 64`.

<div class="ref-item" id="uint-U512-from_halves" data-of="uint.U512"><a class="ref-name" href="#uint-U512-from_halves">uint.U512.from_halves</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u512.blood#L125" target="_blank" rel="noopener" title="uint.U512.from_halves on GitHub">pkg/uint/u512.blood ↗</a></div>

```blood sig
pub fn uint.U512.from_halves(hi: U256, lo: U256) -> U512
```

Constructs `hi * 2^256 + lo`.

<div class="ref-item" id="uint-U512-from_le_bytes" data-of="uint.U512"><a class="ref-name" href="#uint-U512-from_le_bytes">uint.U512.from_le_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u512.blood#L231" target="_blank" rel="noopener" title="uint.U512.from_le_bytes on GitHub">pkg/uint/u512.blood ↗</a></div>

```blood sig
pub fn uint.U512.from_le_bytes(bytes: [u8; 64]) -> U512
```

<div class="ref-item" id="uint-U512-from_le_slice" data-of="uint.U512"><a class="ref-name" href="#uint-U512-from_le_slice">uint.U512.from_le_slice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u512.blood#L266" target="_blank" rel="noopener" title="uint.U512.from_le_slice on GitHub">pkg/uint/u512.blood ↗</a></div>

```blood sig
pub fn uint.U512.from_le_slice(bytes: [u8]) -> U512 fails { std.Overflow }
```

Decodes `0..=64` little-endian bytes (high-padded with zeros). Fails `std.Overflow` if `bytes.len() > 64`.

<div class="ref-item" id="uint-U512-from_le_slice_exact" data-of="uint.U512"><a class="ref-name" href="#uint-U512-from_le_slice_exact">uint.U512.from_le_slice_exact</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u512.blood#L280" target="_blank" rel="noopener" title="uint.U512.from_le_slice_exact on GitHub">pkg/uint/u512.blood ↗</a></div>

```blood sig
pub fn uint.U512.from_le_slice_exact(bytes: [u8]) -> U512 fails { std.Malformed }
```

Decodes an exact 64-byte little-endian slice. Fails `std.Malformed` if `bytes.len() != 64`.

<div class="ref-item" id="uint-U512-from_limbs" data-of="uint.U512"><a class="ref-name" href="#uint-U512-from_limbs">uint.U512.from_limbs</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u512.blood#L80" target="_blank" rel="noopener" title="uint.U512.from_limbs on GitHub">pkg/uint/u512.blood ↗</a></div>

```blood sig
pub fn uint.U512.from_limbs(limbs: [u64; 8]) -> U512
```

Constructs a `U512` from little-endian `u64` limbs (`limbs[0]` is least significant).

<div class="ref-item" id="uint-U512-from_u128" data-of="uint.U512"><a class="ref-name" href="#uint-U512-from_u128">uint.U512.from_u128</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u512.blood#L109" target="_blank" rel="noopener" title="uint.U512.from_u128 on GitHub">pkg/uint/u512.blood ↗</a></div>

```blood sig
pub fn uint.U512.from_u128(v: U128) -> U512
```

<div class="ref-item" id="uint-U512-from_u16" data-of="uint.U512"><a class="ref-name" href="#uint-U512-from_u16">uint.U512.from_u16</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u512.blood#L88" target="_blank" rel="noopener" title="uint.U512.from_u16 on GitHub">pkg/uint/u512.blood ↗</a></div>

```blood sig
pub fn uint.U512.from_u16(v: u16) -> U512
```

<div class="ref-item" id="uint-U512-from_u256" data-of="uint.U512"><a class="ref-name" href="#uint-U512-from_u256">uint.U512.from_u256</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u512.blood#L114" target="_blank" rel="noopener" title="uint.U512.from_u256 on GitHub">pkg/uint/u512.blood ↗</a></div>

```blood sig
pub fn uint.U512.from_u256(v: U256) -> U512
```

<div class="ref-item" id="uint-U512-from_u32" data-of="uint.U512"><a class="ref-name" href="#uint-U512-from_u32">uint.U512.from_u32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u512.blood#L93" target="_blank" rel="noopener" title="uint.U512.from_u32 on GitHub">pkg/uint/u512.blood ↗</a></div>

```blood sig
pub fn uint.U512.from_u32(v: u32) -> U512
```

<div class="ref-item" id="uint-U512-from_u64" data-of="uint.U512"><a class="ref-name" href="#uint-U512-from_u64">uint.U512.from_u64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u512.blood#L98" target="_blank" rel="noopener" title="uint.U512.from_u64 on GitHub">pkg/uint/u512.blood ↗</a></div>

```blood sig
pub fn uint.U512.from_u64(v: u64) -> U512
```

<div class="ref-item" id="uint-U512-from_u8" data-of="uint.U512"><a class="ref-name" href="#uint-U512-from_u8">uint.U512.from_u8</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u512.blood#L83" target="_blank" rel="noopener" title="uint.U512.from_u8 on GitHub">pkg/uint/u512.blood ↗</a></div>

```blood sig
pub fn uint.U512.from_u8(v: u8) -> U512
```

<div class="ref-item" id="uint-U512-from_wide" data-of="uint.U512"><a class="ref-name" href="#uint-U512-from_wide">uint.U512.from_wide</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u512.blood#L104" target="_blank" rel="noopener" title="uint.U512.from_wide on GitHub">pkg/uint/u512.blood ↗</a></div>

```blood sig
pub fn uint.U512.from_wide(w: std.u64.Wide) -> U512
```

Constructs a `U512` from a `std.u64.Wide` (`w.hi * 2^64 + w.lo`).

<div class="ref-item" id="uint-U512-ge" data-of="uint.U512"><a class="ref-name" href="#uint-U512-ge">uint.U512.ge</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u512.blood#L385" target="_blank" rel="noopener" title="uint.U512.ge on GitHub">pkg/uint/u512.blood ↗</a></div>

```blood sig
pub fn uint.U512.ge(a: U512, b: U512) -> bool
```

<div class="ref-item" id="uint-U512-gt" data-of="uint.U512"><a class="ref-name" href="#uint-U512-gt">uint.U512.gt</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u512.blood#L382" target="_blank" rel="noopener" title="uint.U512.gt on GitHub">pkg/uint/u512.blood ↗</a></div>

```blood sig
pub fn uint.U512.gt(a: U512, b: U512) -> bool
```

<div class="ref-item" id="uint-U512-high_u256" data-of="uint.U512"><a class="ref-name" href="#uint-U512-high_u256">uint.U512.high_u256</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u512.blood#L152" target="_blank" rel="noopener" title="uint.U512.high_u256 on GitHub">pkg/uint/u512.blood ↗</a></div>

```blood sig
pub fn uint.U512.high_u256(x: U512) -> U256
```

<div class="ref-item" id="uint-U512-is_even" data-of="uint.U512"><a class="ref-name" href="#uint-U512-is_even">uint.U512.is_even</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u512.blood#L413" target="_blank" rel="noopener" title="uint.U512.is_even on GitHub">pkg/uint/u512.blood ↗</a></div>

```blood sig
pub fn uint.U512.is_even(x: U512) -> bool
```

<div class="ref-item" id="uint-U512-is_odd" data-of="uint.U512"><a class="ref-name" href="#uint-U512-is_odd">uint.U512.is_odd</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u512.blood#L416" target="_blank" rel="noopener" title="uint.U512.is_odd on GitHub">pkg/uint/u512.blood ↗</a></div>

```blood sig
pub fn uint.U512.is_odd(x: U512) -> bool
```

<div class="ref-item" id="uint-U512-is_one" data-of="uint.U512"><a class="ref-name" href="#uint-U512-is_one">uint.U512.is_one</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u512.blood#L406" target="_blank" rel="noopener" title="uint.U512.is_one on GitHub">pkg/uint/u512.blood ↗</a></div>

```blood sig
pub fn uint.U512.is_one(x: U512) -> bool
```

<div class="ref-item" id="uint-U512-is_power_of_two" data-of="uint.U512"><a class="ref-name" href="#uint-U512-is_power_of_two">uint.U512.is_power_of_two</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u512.blood#L419" target="_blank" rel="noopener" title="uint.U512.is_power_of_two on GitHub">pkg/uint/u512.blood ↗</a></div>

```blood sig
pub fn uint.U512.is_power_of_two(x: U512) -> bool
```

<div class="ref-item" id="uint-U512-is_zero" data-of="uint.U512"><a class="ref-name" href="#uint-U512-is_zero">uint.U512.is_zero</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u512.blood#L399" target="_blank" rel="noopener" title="uint.U512.is_zero on GitHub">pkg/uint/u512.blood ↗</a></div>

```blood sig
pub fn uint.U512.is_zero(x: U512) -> bool
```

<div class="ref-item" id="uint-U512-isqrt" data-of="uint.U512"><a class="ref-name" href="#uint-U512-isqrt">uint.U512.isqrt</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u512.blood#L870" target="_blank" rel="noopener" title="uint.U512.isqrt on GitHub">pkg/uint/u512.blood ↗</a></div>

```blood sig
pub fn uint.U512.isqrt(n: U512) -> U512
```

Exact floor integer square root `floor(sqrt(n))` via Zimmermann's loop-free Karatsuba
square root (delegates `<= 256`-bit inputs directly to `U256.isqrt`).

<div class="ref-item" id="uint-U512-le" data-of="uint.U512"><a class="ref-name" href="#uint-U512-le">uint.U512.le</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u512.blood#L379" target="_blank" rel="noopener" title="uint.U512.le on GitHub">pkg/uint/u512.blood ↗</a></div>

```blood sig
pub fn uint.U512.le(a: U512, b: U512) -> bool
```

<div class="ref-item" id="uint-U512-leading_zeros" data-of="uint.U512"><a class="ref-name" href="#uint-U512-leading_zeros">uint.U512.leading_zeros</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u512.blood#L466" target="_blank" rel="noopener" title="uint.U512.leading_zeros on GitHub">pkg/uint/u512.blood ↗</a></div>

```blood sig
pub fn uint.U512.leading_zeros(x: U512) -> u64
```

<div class="ref-item" id="uint-U512-limb" data-of="uint.U512"><a class="ref-name" href="#uint-U512-limb">uint.U512.limb</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u512.blood#L138" target="_blank" rel="noopener" title="uint.U512.limb on GitHub">pkg/uint/u512.blood ↗</a></div>

```blood sig
pub fn uint.U512.limb(x: U512, idx: u64) -> u64 requires idx < 8u64
```

<div class="ref-item" id="uint-U512-low_u128" data-of="uint.U512"><a class="ref-name" href="#uint-U512-low_u128">uint.U512.low_u128</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u512.blood#L144" target="_blank" rel="noopener" title="uint.U512.low_u128 on GitHub">pkg/uint/u512.blood ↗</a></div>

```blood sig
pub fn uint.U512.low_u128(x: U512) -> U128
```

<div class="ref-item" id="uint-U512-low_u256" data-of="uint.U512"><a class="ref-name" href="#uint-U512-low_u256">uint.U512.low_u256</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u512.blood#L147" target="_blank" rel="noopener" title="uint.U512.low_u256 on GitHub">pkg/uint/u512.blood ↗</a></div>

```blood sig
pub fn uint.U512.low_u256(x: U512) -> U256
```

<div class="ref-item" id="uint-U512-low_u64" data-of="uint.U512"><a class="ref-name" href="#uint-U512-low_u64">uint.U512.low_u64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u512.blood#L141" target="_blank" rel="noopener" title="uint.U512.low_u64 on GitHub">pkg/uint/u512.blood ↗</a></div>

```blood sig
pub fn uint.U512.low_u64(x: U512) -> u64
```

<div class="ref-item" id="uint-U512-lt" data-of="uint.U512"><a class="ref-name" href="#uint-U512-lt">uint.U512.lt</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u512.blood#L376" target="_blank" rel="noopener" title="uint.U512.lt on GitHub">pkg/uint/u512.blood ↗</a></div>

```blood sig
pub fn uint.U512.lt(a: U512, b: U512) -> bool
```

<div class="ref-item" id="uint-U512-max" data-of="uint.U512"><a class="ref-name" href="#uint-U512-max">uint.U512.max</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u512.blood#L391" target="_blank" rel="noopener" title="uint.U512.max on GitHub">pkg/uint/u512.blood ↗</a></div>

```blood sig
pub fn uint.U512.max(a: U512, b: U512) -> U512
```

<div class="ref-item" id="uint-U512-min" data-of="uint.U512"><a class="ref-name" href="#uint-U512-min">uint.U512.min</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u512.blood#L388" target="_blank" rel="noopener" title="uint.U512.min on GitHub">pkg/uint/u512.blood ↗</a></div>

```blood sig
pub fn uint.U512.min(a: U512, b: U512) -> U512
```

<div class="ref-item" id="uint-U512-mul_hi" data-of="uint.U512"><a class="ref-name" href="#uint-U512-mul_hi">uint.U512.mul_hi</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u512.blood#L705" target="_blank" rel="noopener" title="uint.U512.mul_hi on GitHub">pkg/uint/u512.blood ↗</a></div>

```blood sig
pub fn uint.U512.mul_hi(a: U512, b: U512) -> U512
```

The upper 512 bits of the exact 1024-bit product `a * b`.

<div class="ref-item" id="uint-U512-one" data-of="uint.U512"><a class="ref-name" href="#uint-U512-one">uint.U512.one</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u512.blood#L76" target="_blank" rel="noopener" title="uint.U512.one on GitHub">pkg/uint/u512.blood ↗</a></div>

```blood sig
pub fn uint.U512.one() -> U512
```

<div class="ref-item" id="uint-U512-overflowing_add" data-of="uint.U512"><a class="ref-name" href="#uint-U512-overflowing_add">uint.U512.overflowing_add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u512.blood#L595" target="_blank" rel="noopener" title="uint.U512.overflowing_add on GitHub">pkg/uint/u512.blood ↗</a></div>

```blood sig
pub fn uint.U512.overflowing_add(a: U512, b: U512) -> (U512, bool)
```

<div class="ref-item" id="uint-U512-overflowing_mul" data-of="uint.U512"><a class="ref-name" href="#uint-U512-overflowing_mul">uint.U512.overflowing_mul</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u512.blood#L730" target="_blank" rel="noopener" title="uint.U512.overflowing_mul on GitHub">pkg/uint/u512.blood ↗</a></div>

```blood sig
pub fn uint.U512.overflowing_mul(a: U512, b: U512) -> (U512, bool)
```

<div class="ref-item" id="uint-U512-overflowing_neg" data-of="uint.U512"><a class="ref-name" href="#uint-U512-overflowing_neg">uint.U512.overflowing_neg</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u512.blood#L605" target="_blank" rel="noopener" title="uint.U512.overflowing_neg on GitHub">pkg/uint/u512.blood ↗</a></div>

```blood sig
pub fn uint.U512.overflowing_neg(a: U512) -> (U512, bool)
```

<div class="ref-item" id="uint-U512-overflowing_shl" data-of="uint.U512"><a class="ref-name" href="#uint-U512-overflowing_shl">uint.U512.overflowing_shl</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u512.blood#L549" target="_blank" rel="noopener" title="uint.U512.overflowing_shl on GitHub">pkg/uint/u512.blood ↗</a></div>

```blood sig
pub fn uint.U512.overflowing_shl(x: U512, shift: u64) -> (U512, bool)
```

<div class="ref-item" id="uint-U512-overflowing_shr" data-of="uint.U512"><a class="ref-name" href="#uint-U512-overflowing_shr">uint.U512.overflowing_shr</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u512.blood#L554" target="_blank" rel="noopener" title="uint.U512.overflowing_shr on GitHub">pkg/uint/u512.blood ↗</a></div>

```blood sig
pub fn uint.U512.overflowing_shr(x: U512, shift: u64) -> (U512, bool)
```

<div class="ref-item" id="uint-U512-overflowing_sub" data-of="uint.U512"><a class="ref-name" href="#uint-U512-overflowing_sub">uint.U512.overflowing_sub</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u512.blood#L600" target="_blank" rel="noopener" title="uint.U512.overflowing_sub on GitHub">pkg/uint/u512.blood ↗</a></div>

```blood sig
pub fn uint.U512.overflowing_sub(a: U512, b: U512) -> (U512, bool)
```

<div class="ref-item" id="uint-U512-parse" data-of="uint.U512"><a class="ref-name" href="#uint-U512-parse">uint.U512.parse</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u512.blood#L328" target="_blank" rel="noopener" title="uint.U512.parse on GitHub">pkg/uint/u512.blood ↗</a></div>

```blood sig
pub fn uint.U512.parse(s: str) -> U512 fails { std.Malformed, std.Overflow }
```

Parses an unsigned integer with optional `0x`/`0X`, `0b`/`0B`, or `0o`/`0O` prefix, else decimal.

<div class="ref-item" id="uint-U512-parse_bytes_radix" data-of="uint.U512"><a class="ref-name" href="#uint-U512-parse_bytes_radix">uint.U512.parse_bytes_radix</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u512.blood#L299" target="_blank" rel="noopener" title="uint.U512.parse_bytes_radix on GitHub">pkg/uint/u512.blood ↗</a></div>

```blood sig
pub fn uint.U512.parse_bytes_radix(src: [u8], radix: u32) -> U512 fails { std.Malformed, std.Overflow } requires radix >= 2u32 && radix <= 36u32
```

Parses unsigned ASCII bytes in `radix` (`2..=36`, no prefix).

<div class="ref-item" id="uint-U512-parse_dec" data-of="uint.U512"><a class="ref-name" href="#uint-U512-parse_dec">uint.U512.parse_dec</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u512.blood#L315" target="_blank" rel="noopener" title="uint.U512.parse_dec on GitHub">pkg/uint/u512.blood ↗</a></div>

```blood sig
pub fn uint.U512.parse_dec(s: str) -> U512 fails { std.Malformed, std.Overflow }
```

Parses an unsigned decimal integer string.

<div class="ref-item" id="uint-U512-parse_hex" data-of="uint.U512"><a class="ref-name" href="#uint-U512-parse_hex">uint.U512.parse_hex</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u512.blood#L320" target="_blank" rel="noopener" title="uint.U512.parse_hex on GitHub">pkg/uint/u512.blood ↗</a></div>

```blood sig
pub fn uint.U512.parse_hex(s: str) -> U512 fails { std.Malformed, std.Overflow }
```

Parses an unsigned hexadecimal string with an optional `0x`/`0X` prefix.

<div class="ref-item" id="uint-U512-parse_radix" data-of="uint.U512"><a class="ref-name" href="#uint-U512-parse_radix">uint.U512.parse_radix</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u512.blood#L308" target="_blank" rel="noopener" title="uint.U512.parse_radix on GitHub">pkg/uint/u512.blood ↗</a></div>

```blood sig
pub fn uint.U512.parse_radix(s: str, radix: u32) -> U512 fails { std.Malformed, std.Overflow } requires radix >= 2u32 && radix <= 36u32
```

Parses an unsigned integer string in `radix` (`2..=36`, no prefix).

<div class="ref-item" id="uint-U512-popcount" data-of="uint.U512"><a class="ref-name" href="#uint-U512-popcount">uint.U512.popcount</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u512.blood#L490" target="_blank" rel="noopener" title="uint.U512.popcount on GitHub">pkg/uint/u512.blood ↗</a></div>

```blood sig
pub fn uint.U512.popcount(x: U512) -> u64
```

<div class="ref-item" id="uint-U512-rem" data-of="uint.U512"><a class="ref-name" href="#uint-U512-rem">uint.U512.rem</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u512.blood#L855" target="_blank" rel="noopener" title="uint.U512.rem on GitHub">pkg/uint/u512.blood ↗</a></div>

```blood sig
pub fn uint.U512.rem(a: U512, b: U512) -> U512 fails { std.DivByZero }
```

<div class="ref-item" id="uint-U512-reverse_bits" data-of="uint.U512"><a class="ref-name" href="#uint-U512-reverse_bits">uint.U512.reverse_bits</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u512.blood#L502" target="_blank" rel="noopener" title="uint.U512.reverse_bits on GitHub">pkg/uint/u512.blood ↗</a></div>

```blood sig
pub fn uint.U512.reverse_bits(x: U512) -> U512
```

<div class="ref-item" id="uint-U512-rotate_left" data-of="uint.U512"><a class="ref-name" href="#uint-U512-rotate_left">uint.U512.rotate_left</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u512.blood#L559" target="_blank" rel="noopener" title="uint.U512.rotate_left on GitHub">pkg/uint/u512.blood ↗</a></div>

```blood sig
pub fn uint.U512.rotate_left(x: U512, shift: u64) -> U512
```

<div class="ref-item" id="uint-U512-rotate_right" data-of="uint.U512"><a class="ref-name" href="#uint-U512-rotate_right">uint.U512.rotate_right</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u512.blood#L565" target="_blank" rel="noopener" title="uint.U512.rotate_right on GitHub">pkg/uint/u512.blood ↗</a></div>

```blood sig
pub fn uint.U512.rotate_right(x: U512, shift: u64) -> U512
```

<div class="ref-item" id="uint-U512-saturating_add" data-of="uint.U512"><a class="ref-name" href="#uint-U512-saturating_add">uint.U512.saturating_add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u512.blood#L648" target="_blank" rel="noopener" title="uint.U512.saturating_add on GitHub">pkg/uint/u512.blood ↗</a></div>

```blood sig
pub fn uint.U512.saturating_add(a: U512, b: U512) -> U512
```

<div class="ref-item" id="uint-U512-saturating_mul" data-of="uint.U512"><a class="ref-name" href="#uint-U512-saturating_mul">uint.U512.saturating_mul</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u512.blood#L752" target="_blank" rel="noopener" title="uint.U512.saturating_mul on GitHub">pkg/uint/u512.blood ↗</a></div>

```blood sig
pub fn uint.U512.saturating_mul(a: U512, b: U512) -> U512
```

<div class="ref-item" id="uint-U512-saturating_sub" data-of="uint.U512"><a class="ref-name" href="#uint-U512-saturating_sub">uint.U512.saturating_sub</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u512.blood#L654" target="_blank" rel="noopener" title="uint.U512.saturating_sub on GitHub">pkg/uint/u512.blood ↗</a></div>

```blood sig
pub fn uint.U512.saturating_sub(a: U512, b: U512) -> U512
```

<div class="ref-item" id="uint-U512-set_bit" data-of="uint.U512"><a class="ref-name" href="#uint-U512-set_bit">uint.U512.set_bit</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u512.blood#L453" target="_blank" rel="noopener" title="uint.U512.set_bit on GitHub">pkg/uint/u512.blood ↗</a></div>

```blood sig
pub fn uint.U512.set_bit(x: U512, idx: u64) -> U512 requires idx < 512u64
```

<div class="ref-item" id="uint-U512-shl" data-of="uint.U512"><a class="ref-name" href="#uint-U512-shl">uint.U512.shl</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u512.blood#L512" target="_blank" rel="noopener" title="uint.U512.shl on GitHub">pkg/uint/u512.blood ↗</a></div>

```blood sig
pub fn uint.U512.shl(x: U512, shift: u64) -> U512
```

Logical left shift; shifts by `>= 512` return `U512.ZERO`.

<div class="ref-item" id="uint-U512-shr" data-of="uint.U512"><a class="ref-name" href="#uint-U512-shr">uint.U512.shr</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u512.blood#L522" target="_blank" rel="noopener" title="uint.U512.shr on GitHub">pkg/uint/u512.blood ↗</a></div>

```blood sig
pub fn uint.U512.shr(x: U512, shift: u64) -> U512
```

Logical right shift; shifts by `>= 512` return `U512.ZERO`.

<div class="ref-item" id="uint-U512-split" data-of="uint.U512"><a class="ref-name" href="#uint-U512-split">uint.U512.split</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u512.blood#L158" target="_blank" rel="noopener" title="uint.U512.split on GitHub">pkg/uint/u512.blood ↗</a></div>

```blood sig
pub fn uint.U512.split(x: U512) -> (U256, U256)
```

Splits `x` into `(hi, lo)` such that `U512.from_halves(hi, lo) == x`.

<div class="ref-item" id="uint-U512-swap_bytes" data-of="uint.U512"><a class="ref-name" href="#uint-U512-swap_bytes">uint.U512.swap_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u512.blood#L496" target="_blank" rel="noopener" title="uint.U512.swap_bytes on GitHub">pkg/uint/u512.blood ↗</a></div>

```blood sig
pub fn uint.U512.swap_bytes(x: U512) -> U512
```

<div class="ref-item" id="uint-U512-to_be_bytes" data-of="uint.U512"><a class="ref-name" href="#uint-U512-to_be_bytes">uint.U512.to_be_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u512.blood#L246" target="_blank" rel="noopener" title="uint.U512.to_be_bytes on GitHub">pkg/uint/u512.blood ↗</a></div>

```blood sig
pub fn uint.U512.to_be_bytes(x: U512) -> [u8; 64]
```

<div class="ref-item" id="uint-U512-to_hex_bytes_lower" data-of="uint.U512"><a class="ref-name" href="#uint-U512-to_hex_bytes_lower">uint.U512.to_hex_bytes_lower</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u512.blood#L357" target="_blank" rel="noopener" title="uint.U512.to_hex_bytes_lower on GitHub">pkg/uint/u512.blood ↗</a></div>

```blood sig
pub fn uint.U512.to_hex_bytes_lower(x: U512) -> [u8; 128]
```

Returns the fixed 128-byte zero-padded lowercase ASCII hexadecimal representation of `x`.

<div class="ref-item" id="uint-U512-to_hex_bytes_upper" data-of="uint.U512"><a class="ref-name" href="#uint-U512-to_hex_bytes_upper">uint.U512.to_hex_bytes_upper</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u512.blood#L364" target="_blank" rel="noopener" title="uint.U512.to_hex_bytes_upper on GitHub">pkg/uint/u512.blood ↗</a></div>

```blood sig
pub fn uint.U512.to_hex_bytes_upper(x: U512) -> [u8; 128]
```

Returns the fixed 128-byte zero-padded uppercase ASCII hexadecimal representation of `x`.

<div class="ref-item" id="uint-U512-to_le_bytes" data-of="uint.U512"><a class="ref-name" href="#uint-U512-to_le_bytes">uint.U512.to_le_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u512.blood#L252" target="_blank" rel="noopener" title="uint.U512.to_le_bytes on GitHub">pkg/uint/u512.blood ↗</a></div>

```blood sig
pub fn uint.U512.to_le_bytes(x: U512) -> [u8; 64]
```

<div class="ref-item" id="uint-U512-to_limbs" data-of="uint.U512"><a class="ref-name" href="#uint-U512-to_limbs">uint.U512.to_limbs</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u512.blood#L135" target="_blank" rel="noopener" title="uint.U512.to_limbs on GitHub">pkg/uint/u512.blood ↗</a></div>

```blood sig
pub fn uint.U512.to_limbs(x: U512) -> [u64; 8]
```

<div class="ref-item" id="uint-U512-to_u128_checked" data-of="uint.U512"><a class="ref-name" href="#uint-U512-to_u128_checked">uint.U512.to_u128_checked</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u512.blood#L182" target="_blank" rel="noopener" title="uint.U512.to_u128_checked on GitHub">pkg/uint/u512.blood ↗</a></div>

```blood sig
pub fn uint.U512.to_u128_checked(x: U512) -> U128 fails { std.Overflow }
```

<div class="ref-item" id="uint-U512-to_u128_saturating" data-of="uint.U512"><a class="ref-name" href="#uint-U512-to_u128_saturating">uint.U512.to_u128_saturating</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u512.blood#L190" target="_blank" rel="noopener" title="uint.U512.to_u128_saturating on GitHub">pkg/uint/u512.blood ↗</a></div>

```blood sig
pub fn uint.U512.to_u128_saturating(x: U512) -> U128
```

<div class="ref-item" id="uint-U512-to_u128_wrapping" data-of="uint.U512"><a class="ref-name" href="#uint-U512-to_u128_wrapping">uint.U512.to_u128_wrapping</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u512.blood#L179" target="_blank" rel="noopener" title="uint.U512.to_u128_wrapping on GitHub">pkg/uint/u512.blood ↗</a></div>

```blood sig
pub fn uint.U512.to_u128_wrapping(x: U512) -> U128
```

<div class="ref-item" id="uint-U512-to_u256_checked" data-of="uint.U512"><a class="ref-name" href="#uint-U512-to_u256_checked">uint.U512.to_u256_checked</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u512.blood#L200" target="_blank" rel="noopener" title="uint.U512.to_u256_checked on GitHub">pkg/uint/u512.blood ↗</a></div>

```blood sig
pub fn uint.U512.to_u256_checked(x: U512) -> U256 fails { std.Overflow }
```

<div class="ref-item" id="uint-U512-to_u256_saturating" data-of="uint.U512"><a class="ref-name" href="#uint-U512-to_u256_saturating">uint.U512.to_u256_saturating</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u512.blood#L207" target="_blank" rel="noopener" title="uint.U512.to_u256_saturating on GitHub">pkg/uint/u512.blood ↗</a></div>

```blood sig
pub fn uint.U512.to_u256_saturating(x: U512) -> U256
```

<div class="ref-item" id="uint-U512-to_u256_wrapping" data-of="uint.U512"><a class="ref-name" href="#uint-U512-to_u256_wrapping">uint.U512.to_u256_wrapping</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u512.blood#L197" target="_blank" rel="noopener" title="uint.U512.to_u256_wrapping on GitHub">pkg/uint/u512.blood ↗</a></div>

```blood sig
pub fn uint.U512.to_u256_wrapping(x: U512) -> U256
```

<div class="ref-item" id="uint-U512-to_u64_checked" data-of="uint.U512"><a class="ref-name" href="#uint-U512-to_u64_checked">uint.U512.to_u64_checked</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u512.blood#L164" target="_blank" rel="noopener" title="uint.U512.to_u64_checked on GitHub">pkg/uint/u512.blood ↗</a></div>

```blood sig
pub fn uint.U512.to_u64_checked(x: U512) -> u64 fails { std.Overflow }
```

<div class="ref-item" id="uint-U512-to_u64_saturating" data-of="uint.U512"><a class="ref-name" href="#uint-U512-to_u64_saturating">uint.U512.to_u64_saturating</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u512.blood#L172" target="_blank" rel="noopener" title="uint.U512.to_u64_saturating on GitHub">pkg/uint/u512.blood ↗</a></div>

```blood sig
pub fn uint.U512.to_u64_saturating(x: U512) -> u64
```

<div class="ref-item" id="uint-U512-to_u64_wrapping" data-of="uint.U512"><a class="ref-name" href="#uint-U512-to_u64_wrapping">uint.U512.to_u64_wrapping</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u512.blood#L161" target="_blank" rel="noopener" title="uint.U512.to_u64_wrapping on GitHub">pkg/uint/u512.blood ↗</a></div>

```blood sig
pub fn uint.U512.to_u64_wrapping(x: U512) -> u64
```

<div class="ref-item" id="uint-U512-trailing_zeros" data-of="uint.U512"><a class="ref-name" href="#uint-U512-trailing_zeros">uint.U512.trailing_zeros</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u512.blood#L476" target="_blank" rel="noopener" title="uint.U512.trailing_zeros on GitHub">pkg/uint/u512.blood ↗</a></div>

```blood sig
pub fn uint.U512.trailing_zeros(x: U512) -> u64
```

<div class="ref-item" id="uint-U512-wrapping_add" data-of="uint.U512"><a class="ref-name" href="#uint-U512-wrapping_add">uint.U512.wrapping_add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u512.blood#L610" target="_blank" rel="noopener" title="uint.U512.wrapping_add on GitHub">pkg/uint/u512.blood ↗</a></div>

```blood sig
pub fn uint.U512.wrapping_add(a: U512, b: U512) -> U512
```

<div class="ref-item" id="uint-U512-wrapping_mul" data-of="uint.U512"><a class="ref-name" href="#uint-U512-wrapping_mul">uint.U512.wrapping_mul</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u512.blood#L688" target="_blank" rel="noopener" title="uint.U512.wrapping_mul on GitHub">pkg/uint/u512.blood ↗</a></div>

```blood sig
pub fn uint.U512.wrapping_mul(a: U512, b: U512) -> U512
```

Wrapping 512-bit product (`a * b mod 2^512`), computing only the low 8 limbs.

<div class="ref-item" id="uint-U512-wrapping_mul_u64" data-of="uint.U512"><a class="ref-name" href="#uint-U512-wrapping_mul_u64">uint.U512.wrapping_mul_u64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u512.blood#L725" target="_blank" rel="noopener" title="uint.U512.wrapping_mul_u64 on GitHub">pkg/uint/u512.blood ↗</a></div>

```blood sig
pub fn uint.U512.wrapping_mul_u64(a: U512, b: u64) -> U512
```

<div class="ref-item" id="uint-U512-wrapping_neg" data-of="uint.U512"><a class="ref-name" href="#uint-U512-wrapping_neg">uint.U512.wrapping_neg</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u512.blood#L622" target="_blank" rel="noopener" title="uint.U512.wrapping_neg on GitHub">pkg/uint/u512.blood ↗</a></div>

```blood sig
pub fn uint.U512.wrapping_neg(a: U512) -> U512
```

<div class="ref-item" id="uint-U512-wrapping_pow" data-of="uint.U512"><a class="ref-name" href="#uint-U512-wrapping_pow">uint.U512.wrapping_pow</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u512.blood#L757" target="_blank" rel="noopener" title="uint.U512.wrapping_pow on GitHub">pkg/uint/u512.blood ↗</a></div>

```blood sig
pub fn uint.U512.wrapping_pow(base: U512, exp: u64) -> U512
```

<div class="ref-item" id="uint-U512-wrapping_shl" data-of="uint.U512"><a class="ref-name" href="#uint-U512-wrapping_shl">uint.U512.wrapping_shl</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u512.blood#L531" target="_blank" rel="noopener" title="uint.U512.wrapping_shl on GitHub">pkg/uint/u512.blood ↗</a></div>

```blood sig
pub fn uint.U512.wrapping_shl(x: U512, shift: u64) -> U512
```

<div class="ref-item" id="uint-U512-wrapping_shr" data-of="uint.U512"><a class="ref-name" href="#uint-U512-wrapping_shr">uint.U512.wrapping_shr</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u512.blood#L534" target="_blank" rel="noopener" title="uint.U512.wrapping_shr on GitHub">pkg/uint/u512.blood ↗</a></div>

```blood sig
pub fn uint.U512.wrapping_shr(x: U512, shift: u64) -> U512
```

<div class="ref-item" id="uint-U512-wrapping_sub" data-of="uint.U512"><a class="ref-name" href="#uint-U512-wrapping_sub">uint.U512.wrapping_sub</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u512.blood#L616" target="_blank" rel="noopener" title="uint.U512.wrapping_sub on GitHub">pkg/uint/u512.blood ↗</a></div>

```blood sig
pub fn uint.U512.wrapping_sub(a: U512, b: U512) -> U512
```

<div class="ref-item" id="uint-U512-write_be_into" data-of="uint.U512"><a class="ref-name" href="#uint-U512-write_be_into">uint.U512.write_be_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u512.blood#L287" target="_blank" rel="noopener" title="uint.U512.write_be_into on GitHub">pkg/uint/u512.blood ↗</a></div>

```blood sig
pub fn uint.U512.write_be_into(x: U512, mut out: [u8]) -> u64 fails { std.Overflow }
```

Writes 64 big-endian bytes into `out[0..64]`, returning `64`. Fails `std.Overflow` if `out.len() < 64`.

<div class="ref-item" id="uint-U512-write_le_into" data-of="uint.U512"><a class="ref-name" href="#uint-U512-write_le_into">uint.U512.write_le_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u512.blood#L292" target="_blank" rel="noopener" title="uint.U512.write_le_into on GitHub">pkg/uint/u512.blood ↗</a></div>

```blood sig
pub fn uint.U512.write_le_into(x: U512, mut out: [u8]) -> u64 fails { std.Overflow }
```

Writes 64 little-endian bytes into `out[0..64]`, returning `64`. Fails `std.Overflow` if `out.len() < 64`.

<div class="ref-item" id="uint-U512-zero" data-of="uint.U512"><a class="ref-name" href="#uint-U512-zero">uint.U512.zero</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u512.blood#L73" target="_blank" rel="noopener" title="uint.U512.zero on GitHub">pkg/uint/u512.blood ↗</a></div>

```blood sig
pub fn uint.U512.zero() -> U512
```

</div>


## Constants

<div class="ref-item" id="uint-U128-BITS"><a class="ref-name" href="#uint-U128-BITS">uint.U128.BITS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u128.blood#L15" target="_blank" rel="noopener" title="uint.U128.BITS on GitHub">pkg/uint/u128.blood ↗</a></div>

```blood sig
pub const uint.U128.BITS: u64
```

<div class="ref-item" id="uint-U128-BYTES"><a class="ref-name" href="#uint-U128-BYTES">uint.U128.BYTES</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u128.blood#L16" target="_blank" rel="noopener" title="uint.U128.BYTES on GitHub">pkg/uint/u128.blood ↗</a></div>

```blood sig
pub const uint.U128.BYTES: u64
```

<div class="ref-item" id="uint-U128-LIMBS"><a class="ref-name" href="#uint-U128-LIMBS">uint.U128.LIMBS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u128.blood#L17" target="_blank" rel="noopener" title="uint.U128.LIMBS on GitHub">pkg/uint/u128.blood ↗</a></div>

```blood sig
pub const uint.U128.LIMBS: u64
```

<div class="ref-item" id="uint-U128-MAX"><a class="ref-name" href="#uint-U128-MAX">uint.U128.MAX</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u128.blood#L21" target="_blank" rel="noopener" title="uint.U128.MAX on GitHub">pkg/uint/u128.blood ↗</a></div>

```blood sig
pub const uint.U128.MAX: U128
```

<div class="ref-item" id="uint-U128-MIN"><a class="ref-name" href="#uint-U128-MIN">uint.U128.MIN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u128.blood#L20" target="_blank" rel="noopener" title="uint.U128.MIN on GitHub">pkg/uint/u128.blood ↗</a></div>

```blood sig
pub const uint.U128.MIN: U128
```

<div class="ref-item" id="uint-U128-ONE"><a class="ref-name" href="#uint-U128-ONE">uint.U128.ONE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u128.blood#L19" target="_blank" rel="noopener" title="uint.U128.ONE on GitHub">pkg/uint/u128.blood ↗</a></div>

```blood sig
pub const uint.U128.ONE: U128
```

<div class="ref-item" id="uint-U128-ZERO"><a class="ref-name" href="#uint-U128-ZERO">uint.U128.ZERO</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u128.blood#L18" target="_blank" rel="noopener" title="uint.U128.ZERO on GitHub">pkg/uint/u128.blood ↗</a></div>

```blood sig
pub const uint.U128.ZERO: U128
```

<div class="ref-item" id="uint-U256-BITS"><a class="ref-name" href="#uint-U256-BITS">uint.U256.BITS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u256.blood#L16" target="_blank" rel="noopener" title="uint.U256.BITS on GitHub">pkg/uint/u256.blood ↗</a></div>

```blood sig
pub const uint.U256.BITS: u64
```

<div class="ref-item" id="uint-U256-BYTES"><a class="ref-name" href="#uint-U256-BYTES">uint.U256.BYTES</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u256.blood#L17" target="_blank" rel="noopener" title="uint.U256.BYTES on GitHub">pkg/uint/u256.blood ↗</a></div>

```blood sig
pub const uint.U256.BYTES: u64
```

<div class="ref-item" id="uint-U256-LIMBS"><a class="ref-name" href="#uint-U256-LIMBS">uint.U256.LIMBS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u256.blood#L18" target="_blank" rel="noopener" title="uint.U256.LIMBS on GitHub">pkg/uint/u256.blood ↗</a></div>

```blood sig
pub const uint.U256.LIMBS: u64
```

<div class="ref-item" id="uint-U256-MAX"><a class="ref-name" href="#uint-U256-MAX">uint.U256.MAX</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u256.blood#L22" target="_blank" rel="noopener" title="uint.U256.MAX on GitHub">pkg/uint/u256.blood ↗</a></div>

```blood sig
pub const uint.U256.MAX: U256
```

<div class="ref-item" id="uint-U256-MIN"><a class="ref-name" href="#uint-U256-MIN">uint.U256.MIN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u256.blood#L21" target="_blank" rel="noopener" title="uint.U256.MIN on GitHub">pkg/uint/u256.blood ↗</a></div>

```blood sig
pub const uint.U256.MIN: U256
```

<div class="ref-item" id="uint-U256-ONE"><a class="ref-name" href="#uint-U256-ONE">uint.U256.ONE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u256.blood#L20" target="_blank" rel="noopener" title="uint.U256.ONE on GitHub">pkg/uint/u256.blood ↗</a></div>

```blood sig
pub const uint.U256.ONE: U256
```

<div class="ref-item" id="uint-U256-ZERO"><a class="ref-name" href="#uint-U256-ZERO">uint.U256.ZERO</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u256.blood#L19" target="_blank" rel="noopener" title="uint.U256.ZERO on GitHub">pkg/uint/u256.blood ↗</a></div>

```blood sig
pub const uint.U256.ZERO: U256
```

<div class="ref-item" id="uint-U512-BITS"><a class="ref-name" href="#uint-U512-BITS">uint.U512.BITS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u512.blood#L16" target="_blank" rel="noopener" title="uint.U512.BITS on GitHub">pkg/uint/u512.blood ↗</a></div>

```blood sig
pub const uint.U512.BITS: u64
```

<div class="ref-item" id="uint-U512-BYTES"><a class="ref-name" href="#uint-U512-BYTES">uint.U512.BYTES</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u512.blood#L17" target="_blank" rel="noopener" title="uint.U512.BYTES on GitHub">pkg/uint/u512.blood ↗</a></div>

```blood sig
pub const uint.U512.BYTES: u64
```

<div class="ref-item" id="uint-U512-LIMBS"><a class="ref-name" href="#uint-U512-LIMBS">uint.U512.LIMBS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u512.blood#L18" target="_blank" rel="noopener" title="uint.U512.LIMBS on GitHub">pkg/uint/u512.blood ↗</a></div>

```blood sig
pub const uint.U512.LIMBS: u64
```

<div class="ref-item" id="uint-U512-MAX"><a class="ref-name" href="#uint-U512-MAX">uint.U512.MAX</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u512.blood#L22" target="_blank" rel="noopener" title="uint.U512.MAX on GitHub">pkg/uint/u512.blood ↗</a></div>

```blood sig
pub const uint.U512.MAX: U512
```

<div class="ref-item" id="uint-U512-MIN"><a class="ref-name" href="#uint-U512-MIN">uint.U512.MIN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u512.blood#L21" target="_blank" rel="noopener" title="uint.U512.MIN on GitHub">pkg/uint/u512.blood ↗</a></div>

```blood sig
pub const uint.U512.MIN: U512
```

<div class="ref-item" id="uint-U512-ONE"><a class="ref-name" href="#uint-U512-ONE">uint.U512.ONE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u512.blood#L20" target="_blank" rel="noopener" title="uint.U512.ONE on GitHub">pkg/uint/u512.blood ↗</a></div>

```blood sig
pub const uint.U512.ONE: U512
```

<div class="ref-item" id="uint-U512-ZERO"><a class="ref-name" href="#uint-U512-ZERO">uint.U512.ZERO</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u512.blood#L19" target="_blank" rel="noopener" title="uint.U512.ZERO on GitHub">pkg/uint/u512.blood ↗</a></div>

```blood sig
pub const uint.U512.ZERO: U512
```


## Trait implementations

<p class="ref-impls"><code id="uint-Default_for_U128">Default for uint.U128</code> <code id="uint-Default_for_U256">Default for uint.U256</code> <code id="uint-Default_for_U512">Default for uint.U512</code> <code id="uint-Eq_for_U128">std.Eq for uint.U128</code> <code id="uint-Eq_for_U256">std.Eq for uint.U256</code> <code id="uint-Eq_for_U512">std.Eq for uint.U512</code> <code id="uint-Hash_for_U128">Hash for uint.U128</code> <code id="uint-Hash_for_U256">Hash for uint.U256</code> <code id="uint-Hash_for_U512">Hash for uint.U512</code> <code id="uint-Ord_for_U128">std.Ord for uint.U128</code> <code id="uint-Ord_for_U256">std.Ord for uint.U256</code> <code id="uint-Ord_for_U512">std.Ord for uint.U512</code> <code id="uint-Show_for_U128">std.Show for uint.U128</code> <code id="uint-Show_for_U256">std.Show for uint.U256</code> <code id="uint-Show_for_U512">std.Show for uint.U512</code></p>


## Files

| File | Items |
|---|---|
| [pkg/uint/u128.blood](https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u128.blood) | 116 |
| [pkg/uint/u256.blood](https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u256.blood) | 120 |
| [pkg/uint/u512.blood](https://github.com/anomalyco/blood/blob/v0.0.28/pkg/uint/u512.blood) | 122 |
