---
title: std/bigint
description: Arbitrary-precision integers.
---

`std/bigint` has 36 public items in blood 0.0.28. Parameters borrow unless the signature says `mut` or `move`. `blood show --docs NAME` prints the same text offline.

<div class="ref-start"></div>

## Structs

<div class="ref-item" id="std-bigint-BigInt"><a class="ref-name" href="#std-bigint-BigInt">std.bigint.BigInt</a><a class="ref-of" href="#of-std-bigint-BigInt">34 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/bigint.blood#L17" target="_blank" rel="noopener" title="std.bigint.BigInt on GitHub">std/bigint.blood ↗</a></div>

```blood sig
pub struct std.bigint.BigInt
```

A signed integer `(-1)^neg * sum(limbs[i] * 2^(64*i))`, always canonical.

<div class="ref-members" id="of-std-bigint-BigInt">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-bigint-BigInt-abs" data-of="std.bigint.BigInt"><a class="ref-name" href="#std-bigint-BigInt-abs">std.bigint.BigInt.abs</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/bigint.blood#L880" target="_blank" rel="noopener" title="std.bigint.BigInt.abs on GitHub">std/bigint.blood ↗</a></div>

```blood sig
pub fn std.bigint.BigInt.abs(x: BigInt) -> BigInt
```

<div class="ref-item" id="std-bigint-BigInt-add" data-of="std.bigint.BigInt"><a class="ref-name" href="#std-bigint-BigInt-add">std.bigint.BigInt.add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/bigint.blood#L884" target="_blank" rel="noopener" title="std.bigint.BigInt.add on GitHub">std/bigint.blood ↗</a></div>

```blood sig
pub fn std.bigint.BigInt.add(a: BigInt, b: BigInt) -> BigInt
```

<div class="ref-item" id="std-bigint-BigInt-bit_and" data-of="std.bigint.BigInt"><a class="ref-name" href="#std-bigint-BigInt-bit_and">std.bigint.BigInt.bit_and</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/bigint/arith.blood#L768" target="_blank" rel="noopener" title="std.bigint.BigInt.bit_and on GitHub">std/bigint/arith.blood ↗</a></div>

```blood sig
pub fn std.bigint.BigInt.bit_and(a: BigInt, b: BigInt) -> BigInt
```

<div class="ref-item" id="std-bigint-BigInt-bit_len" data-of="std.bigint.BigInt"><a class="ref-name" href="#std-bigint-BigInt-bit_len">std.bigint.BigInt.bit_len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/bigint.blood#L315" target="_blank" rel="noopener" title="std.bigint.BigInt.bit_len on GitHub">std/bigint.blood ↗</a></div>

```blood sig
pub fn std.bigint.BigInt.bit_len(x: BigInt) -> u64
```

The number of significant bits; `0` for zero.

<div class="ref-item" id="std-bigint-BigInt-bit_not" data-of="std.bigint.BigInt"><a class="ref-name" href="#std-bigint-BigInt-bit_not">std.bigint.BigInt.bit_not</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/bigint/arith.blood#L658" target="_blank" rel="noopener" title="std.bigint.BigInt.bit_not on GitHub">std/bigint/arith.blood ↗</a></div>

```blood sig
pub fn std.bigint.BigInt.bit_not(x: BigInt) -> BigInt
```

Two's-complement bitwise NOT (`~x == -(x + 1)`): clones limbs in one copy and ripples the
single carry/borrow in place, breaking at the first limb that does not wrap.

<div class="ref-item" id="std-bigint-BigInt-bit_or" data-of="std.bigint.BigInt"><a class="ref-name" href="#std-bigint-BigInt-bit_or">std.bigint.BigInt.bit_or</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/bigint/arith.blood#L772" target="_blank" rel="noopener" title="std.bigint.BigInt.bit_or on GitHub">std/bigint/arith.blood ↗</a></div>

```blood sig
pub fn std.bigint.BigInt.bit_or(a: BigInt, b: BigInt) -> BigInt
```

<div class="ref-item" id="std-bigint-BigInt-bit_xor" data-of="std.bigint.BigInt"><a class="ref-name" href="#std-bigint-BigInt-bit_xor">std.bigint.BigInt.bit_xor</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/bigint/arith.blood#L776" target="_blank" rel="noopener" title="std.bigint.BigInt.bit_xor on GitHub">std/bigint/arith.blood ↗</a></div>

```blood sig
pub fn std.bigint.BigInt.bit_xor(a: BigInt, b: BigInt) -> BigInt
```

<div class="ref-item" id="std-bigint-BigInt-div" data-of="std.bigint.BigInt"><a class="ref-name" href="#std-bigint-BigInt-div">std.bigint.BigInt.div</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/bigint/arith.blood#L526" target="_blank" rel="noopener" title="std.bigint.BigInt.div on GitHub">std/bigint/arith.blood ↗</a></div>

```blood sig
pub fn std.bigint.BigInt.div(a: BigInt, b: BigInt) -> BigInt fails { std.DivByZero }
```

`a / b`, rounded toward zero. `BigInt.div_rem` returns the remainder too.

<div class="ref-item" id="std-bigint-BigInt-div_rem" data-of="std.bigint.BigInt"><a class="ref-name" href="#std-bigint-BigInt-div_rem">std.bigint.BigInt.div_rem</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/bigint/arith.blood#L521" target="_blank" rel="noopener" title="std.bigint.BigInt.div_rem on GitHub">std/bigint/arith.blood ↗</a></div>

```blood sig
pub fn std.bigint.BigInt.div_rem(a: BigInt, b: BigInt) -> (BigInt, BigInt) fails { std.DivByZero }
```

Truncated division: `a == q * b + r`, `|r| < |b|`, `r` has `a`'s sign, `q` has `a.neg != b.neg`.

<div class="ref-item" id="std-bigint-BigInt-from_i64" data-of="std.bigint.BigInt"><a class="ref-name" href="#std-bigint-BigInt-from_i64">std.bigint.BigInt.from_i64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/bigint.blood#L294" target="_blank" rel="noopener" title="std.bigint.BigInt.from_i64 on GitHub">std/bigint.blood ↗</a></div>

```blood sig
pub fn std.bigint.BigInt.from_i64(n: i64) -> BigInt
```

Exact for every `i64`, including `i64.MIN`, whose magnitude is `1u64 << 63`.

<div class="ref-item" id="std-bigint-BigInt-from_u64" data-of="std.bigint.BigInt"><a class="ref-name" href="#std-bigint-BigInt-from_u64">std.bigint.BigInt.from_u64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/bigint.blood#L289" target="_blank" rel="noopener" title="std.bigint.BigInt.from_u64 on GitHub">std/bigint.blood ↗</a></div>

```blood sig
pub fn std.bigint.BigInt.from_u64(n: u64) -> BigInt
```

<div class="ref-item" id="std-bigint-BigInt-is_neg" data-of="std.bigint.BigInt"><a class="ref-name" href="#std-bigint-BigInt-is_neg">std.bigint.BigInt.is_neg</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/bigint.blood#L306" target="_blank" rel="noopener" title="std.bigint.BigInt.is_neg on GitHub">std/bigint.blood ↗</a></div>

```blood sig
pub fn std.bigint.BigInt.is_neg(x: BigInt) -> bool
```

<div class="ref-item" id="std-bigint-BigInt-is_pos" data-of="std.bigint.BigInt"><a class="ref-name" href="#std-bigint-BigInt-is_pos">std.bigint.BigInt.is_pos</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/bigint.blood#L310" target="_blank" rel="noopener" title="std.bigint.BigInt.is_pos on GitHub">std/bigint.blood ↗</a></div>

```blood sig
pub fn std.bigint.BigInt.is_pos(x: BigInt) -> bool
```

<div class="ref-item" id="std-bigint-BigInt-is_power_of_two" data-of="std.bigint.BigInt"><a class="ref-name" href="#std-bigint-BigInt-is_power_of_two">std.bigint.BigInt.is_power_of_two</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/bigint.blood#L342" target="_blank" rel="noopener" title="std.bigint.BigInt.is_power_of_two on GitHub">std/bigint.blood ↗</a></div>

```blood sig
pub fn std.bigint.BigInt.is_power_of_two(x: BigInt) -> bool
```

Whether `x` equals `2^k` for some integer `k >= 0`; `false` for zero and negatives.

<div class="ref-item" id="std-bigint-BigInt-is_zero" data-of="std.bigint.BigInt"><a class="ref-name" href="#std-bigint-BigInt-is_zero">std.bigint.BigInt.is_zero</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/bigint.blood#L302" target="_blank" rel="noopener" title="std.bigint.BigInt.is_zero on GitHub">std/bigint.blood ↗</a></div>

```blood sig
pub fn std.bigint.BigInt.is_zero(x: BigInt) -> bool
```

<div class="ref-item" id="std-bigint-BigInt-mul" data-of="std.bigint.BigInt"><a class="ref-name" href="#std-bigint-BigInt-mul">std.bigint.BigInt.mul</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/bigint/arith.blood#L274" target="_blank" rel="noopener" title="std.bigint.BigInt.mul on GitHub">std/bigint/arith.blood ↗</a></div>

```blood sig
pub fn std.bigint.BigInt.mul(a: BigInt, b: BigInt) -> BigInt
```

Product using native 64-bit schoolbook, dedicated squaring, and Karatsuba above `KARATSUBA_MIN`.

<div class="ref-item" id="std-bigint-BigInt-neg" data-of="std.bigint.BigInt"><a class="ref-name" href="#std-bigint-BigInt-neg">std.bigint.BigInt.neg</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/bigint.blood#L876" target="_blank" rel="noopener" title="std.bigint.BigInt.neg on GitHub">std/bigint.blood ↗</a></div>

```blood sig
pub fn std.bigint.BigInt.neg(x: BigInt) -> BigInt
```

<div class="ref-item" id="std-bigint-BigInt-one" data-of="std.bigint.BigInt"><a class="ref-name" href="#std-bigint-BigInt-one">std.bigint.BigInt.one</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/bigint.blood#L285" target="_blank" rel="noopener" title="std.bigint.BigInt.one on GitHub">std/bigint.blood ↗</a></div>

```blood sig
pub fn std.bigint.BigInt.one() -> BigInt
```

<div class="ref-item" id="std-bigint-BigInt-parse" data-of="std.bigint.BigInt"><a class="ref-name" href="#std-bigint-BigInt-parse">std.bigint.BigInt.parse</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/bigint.blood#L572" target="_blank" rel="noopener" title="std.bigint.BigInt.parse on GitHub">std/bigint.blood ↗</a></div>

```blood sig
pub fn std.bigint.BigInt.parse(s: str) -> BigInt fails { std.Malformed }
```

Parses an optional sign, then `0x`/`0X` (16), `0b`/`0B` (2), `0o`/`0O` (8), else decimal.

<div class="ref-item" id="std-bigint-BigInt-parse_radix" data-of="std.bigint.BigInt"><a class="ref-name" href="#std-bigint-BigInt-parse_radix">std.bigint.BigInt.parse_radix</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/bigint.blood#L556" target="_blank" rel="noopener" title="std.bigint.BigInt.parse_radix on GitHub">std/bigint.blood ↗</a></div>

```blood sig
pub fn std.bigint.BigInt.parse_radix(s: str, radix: u32) -> BigInt fails { std.Malformed } requires radix >= 2 && radix <= 36
```

Parses `s` in `radix` (`2..=36`) with an optional leading `'+'` or `'-'`; `-0` canonicalizes to zero.

<div class="ref-item" id="std-bigint-BigInt-pow" data-of="std.bigint.BigInt"><a class="ref-name" href="#std-bigint-BigInt-pow">std.bigint.BigInt.pow</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/bigint/arith.blood#L539" target="_blank" rel="noopener" title="std.bigint.BigInt.pow on GitHub">std/bigint/arith.blood ↗</a></div>

```blood sig
pub fn std.bigint.BigInt.pow(base: BigInt, exp: u32) -> BigInt requires exp == 0 || base.bit_len() <= 1 || (base.bit_len() <= MAX_LIMBS * 64 && exp.to_u64() <= (MAX_LIMBS * 64) / base.bit_len())
```

Raises `base` to `exp` (`0^0 == 1`, `0^n == 0` for `n > 0`, `(-1)^exp` in O(1)).
Non-trivial powers (`|base| >= 2`, `exp > 0`) are bounded by `MAX_LIMBS` limbs.

<div class="ref-item" id="std-bigint-BigInt-rem" data-of="std.bigint.BigInt"><a class="ref-name" href="#std-bigint-BigInt-rem">std.bigint.BigInt.rem</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/bigint/arith.blood#L532" target="_blank" rel="noopener" title="std.bigint.BigInt.rem on GitHub">std/bigint/arith.blood ↗</a></div>

```blood sig
pub fn std.bigint.BigInt.rem(a: BigInt, b: BigInt) -> BigInt fails { std.DivByZero }
```

The remainder of `a / b`, with the sign of `a`.

<div class="ref-item" id="std-bigint-BigInt-shl" data-of="std.bigint.BigInt"><a class="ref-name" href="#std-bigint-BigInt-shl">std.bigint.BigInt.shl</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/bigint/arith.blood#L562" target="_blank" rel="noopener" title="std.bigint.BigInt.shl on GitHub">std/bigint/arith.blood ↗</a></div>

```blood sig
pub fn std.bigint.BigInt.shl(x: BigInt, bits: u64) -> BigInt requires x.is_zero() || bits == 0 || (bits <= MAX_LIMBS * 64 && x.bit_len() <= MAX_LIMBS * 64 - bits)
```

Shifts `x` left by `bits` (`x * 2^bits`), preserving sign. Non-zero shifts must stay within
`MAX_LIMBS` limbs so unbounded shift counts fail deterministically at the contract boundary.

<div class="ref-item" id="std-bigint-BigInt-shr" data-of="std.bigint.BigInt"><a class="ref-name" href="#std-bigint-BigInt-shr">std.bigint.BigInt.shr</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/bigint/arith.blood#L633" target="_blank" rel="noopener" title="std.bigint.BigInt.shr on GitHub">std/bigint/arith.blood ↗</a></div>

```blood sig
pub fn std.bigint.BigInt.shr(x: BigInt, bits: u64) -> BigInt
```

Floor division by `2^bits`: a negative value rounds toward negative infinity.

<div class="ref-item" id="std-bigint-BigInt-sub" data-of="std.bigint.BigInt"><a class="ref-name" href="#std-bigint-BigInt-sub">std.bigint.BigInt.sub</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/bigint.blood#L896" target="_blank" rel="noopener" title="std.bigint.BigInt.sub on GitHub">std/bigint.blood ↗</a></div>

```blood sig
pub fn std.bigint.BigInt.sub(a: BigInt, b: BigInt) -> BigInt
```

<div class="ref-item" id="std-bigint-BigInt-to_f64" data-of="std.bigint.BigInt"><a class="ref-name" href="#std-bigint-BigInt-to_f64">std.bigint.BigInt.to_f64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/bigint.blood#L620" target="_blank" rel="noopener" title="std.bigint.BigInt.to_f64 on GitHub">std/bigint.blood ↗</a></div>

```blood sig
pub fn std.bigint.BigInt.to_f64(x: BigInt) -> f64
```

IEEE-754 binary64, round to nearest, ties to even, saturating at infinity.

<div class="ref-item" id="std-bigint-BigInt-to_i64_checked" data-of="std.bigint.BigInt"><a class="ref-name" href="#std-bigint-BigInt-to_i64_checked">std.bigint.BigInt.to_i64_checked</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/bigint.blood#L590" target="_blank" rel="noopener" title="std.bigint.BigInt.to_i64_checked on GitHub">std/bigint.blood ↗</a></div>

```blood sig
pub fn std.bigint.BigInt.to_i64_checked(x: BigInt) -> i64 fails { std.Overflow }
```

Exact in `i64.MIN..=i64.MAX`.

<div class="ref-item" id="std-bigint-BigInt-to_i64_wrapping" data-of="std.bigint.BigInt"><a class="ref-name" href="#std-bigint-BigInt-to_i64_wrapping">std.bigint.BigInt.to_i64_wrapping</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/bigint.blood#L609" target="_blank" rel="noopener" title="std.bigint.BigInt.to_i64_wrapping on GitHub">std/bigint.blood ↗</a></div>

```blood sig
pub fn std.bigint.BigInt.to_i64_wrapping(x: BigInt) -> i64
```

The low 64 bits of the infinite two's-complement form.

<div class="ref-item" id="std-bigint-BigInt-to_str" data-of="std.bigint.BigInt"><a class="ref-name" href="#std-bigint-BigInt-to_str">std.bigint.BigInt.to_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/bigint.blood#L872" target="_blank" rel="noopener" title="std.bigint.BigInt.to_str on GitHub">std/bigint.blood ↗</a></div>

```blood sig
pub fn std.bigint.BigInt.to_str(x: BigInt) -> str
```

<div class="ref-item" id="std-bigint-BigInt-to_str_radix" data-of="std.bigint.BigInt"><a class="ref-name" href="#std-bigint-BigInt-to_str_radix">std.bigint.BigInt.to_str_radix</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/bigint.blood#L866" target="_blank" rel="noopener" title="std.bigint.BigInt.to_str_radix on GitHub">std/bigint.blood ↗</a></div>

```blood sig
pub fn std.bigint.BigInt.to_str_radix(x: BigInt, radix: u32) -> str requires radix >= 2 && radix <= 36
```

Formats `x` in `radix` (`2..=36`) using lowercase digits `0-9a-z`, prefixed with `'-'` if negative.

<div class="ref-item" id="std-bigint-BigInt-to_u64_checked" data-of="std.bigint.BigInt"><a class="ref-name" href="#std-bigint-BigInt-to_u64_checked">std.bigint.BigInt.to_u64_checked</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/bigint.blood#L603" target="_blank" rel="noopener" title="std.bigint.BigInt.to_u64_checked on GitHub">std/bigint.blood ↗</a></div>

```blood sig
pub fn std.bigint.BigInt.to_u64_checked(x: BigInt) -> u64 fails { std.Overflow }
```

Rejects negatives, which have no unsigned value.

<div class="ref-item" id="std-bigint-BigInt-to_u64_wrapping" data-of="std.bigint.BigInt"><a class="ref-name" href="#std-bigint-BigInt-to_u64_wrapping">std.bigint.BigInt.to_u64_wrapping</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/bigint.blood#L614" target="_blank" rel="noopener" title="std.bigint.BigInt.to_u64_wrapping on GitHub">std/bigint.blood ↗</a></div>

```blood sig
pub fn std.bigint.BigInt.to_u64_wrapping(x: BigInt) -> u64
```

<div class="ref-item" id="std-bigint-BigInt-trailing_zeros" data-of="std.bigint.BigInt"><a class="ref-name" href="#std-bigint-BigInt-trailing_zeros">std.bigint.BigInt.trailing_zeros</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/bigint.blood#L327" target="_blank" rel="noopener" title="std.bigint.BigInt.trailing_zeros on GitHub">std/bigint.blood ↗</a></div>

```blood sig
pub fn std.bigint.BigInt.trailing_zeros(x: BigInt) -> std.Option<u64>
```

Low zero bits in `|x|` (same as infinite two's complement for negatives), or `.None` when `x` is zero.

<div class="ref-item" id="std-bigint-BigInt-zero" data-of="std.bigint.BigInt"><a class="ref-name" href="#std-bigint-BigInt-zero">std.bigint.BigInt.zero</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/bigint.blood#L281" target="_blank" rel="noopener" title="std.bigint.BigInt.zero on GitHub">std/bigint.blood ↗</a></div>

```blood sig
pub fn std.bigint.BigInt.zero() -> BigInt
```

`0`, the canonical empty magnitude.

</div>


## Constants

<div class="ref-item" id="std-bigint-MAX_LIMBS"><a class="ref-name" href="#std-bigint-MAX_LIMBS">std.bigint.MAX_LIMBS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/bigint.blood#L24" target="_blank" rel="noopener" title="std.bigint.MAX_LIMBS on GitHub">std/bigint.blood ↗</a></div>

```blood sig
pub const std.bigint.MAX_LIMBS: u64
```

Maximum `u64` limb count permitted by `BigInt.shl` and `BigInt.pow` (8,388,608 limbs =
536,870,912 bits / 64 MiB), preventing runaway multi-exabyte allocation on unbounded shifts.


## Trait implementations

<p class="ref-impls"><code id="std-bigint-Default_for_BigInt">std.Default for std.bigint.BigInt</code> <code id="std-bigint-Eq_for_BigInt">std.Eq for std.bigint.BigInt</code> <code id="std-bigint-Hash_for_BigInt">std.Hash for std.bigint.BigInt</code> <code id="std-bigint-Ord_for_BigInt">std.Ord for std.bigint.BigInt</code> <code id="std-bigint-Show_for_BigInt">std.Show for std.bigint.BigInt</code></p>


## Files

| File | Items |
|---|---|
| [std/bigint.blood](https://github.com/anomalyco/blood/blob/v0.0.28/std/bigint.blood) | 25 |
| [std/bigint/arith.blood](https://github.com/anomalyco/blood/blob/v0.0.28/std/bigint/arith.blood) | 11 |
