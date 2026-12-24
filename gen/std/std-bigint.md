---
title: std/bigint
description: Arbitrary-precision integers. 34 public items, generated from blood's own signatures and doc comments.
---

Generated with `blood map` and `blood show` from blood 0.0.22. Parameters borrow unless the signature says `mut` or `move`. Look one up offline with `blood show --docs NAME`.

| File | Items |
|---|---|
| [std/bigint.blood](#std-bigint-blood) | 23 |
| [std/bigint/arith.blood](#std-bigint-arith-blood) | 11 |

## std/bigint.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="std-bigint-BigInt"><a class="ref-name" href="#std-bigint-BigInt">std.bigint.BigInt</a></div>

```blood sig
pub struct BigInt
```

A signed integer `(-1)^neg * sum(limbs[i] * 2^(64*i))`, always canonical.

<p class="ref-kind">Constants</p>

<div class="ref-item" id="std-bigint-MAX_LIMBS"><a class="ref-name" href="#std-bigint-MAX_LIMBS">std.bigint.MAX_LIMBS</a></div>

```blood sig
pub const MAX_LIMBS: u64
```

Maximum `u64` limb count permitted by `BigInt.shl` and `BigInt.pow` (8,388,608 limbs =
536,870,912 bits / 64 MiB), preventing runaway multi-exabyte allocation on unbounded shifts.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-bigint-BigInt-abs"><a class="ref-name" href="#std-bigint-BigInt-abs">std.bigint.BigInt.abs</a></div>

```blood sig
pub fn BigInt.abs(x: BigInt) -> BigInt
```

<div class="ref-item" id="std-bigint-BigInt-add"><a class="ref-name" href="#std-bigint-BigInt-add">std.bigint.BigInt.add</a></div>

```blood sig
pub fn BigInt.add(a: BigInt, b: BigInt) -> BigInt
```

<div class="ref-item" id="std-bigint-BigInt-bit_len"><a class="ref-name" href="#std-bigint-BigInt-bit_len">std.bigint.BigInt.bit_len</a></div>

```blood sig
pub fn BigInt.bit_len(x: BigInt) -> u64
```

The number of significant bits; `0` for zero.

<div class="ref-item" id="std-bigint-BigInt-from_i64"><a class="ref-name" href="#std-bigint-BigInt-from_i64">std.bigint.BigInt.from_i64</a></div>

```blood sig
pub fn BigInt.from_i64(n: i64) -> BigInt
```

Exact for every `i64`, including `i64.MIN`, whose magnitude is `1u64 << 63`.

<div class="ref-item" id="std-bigint-BigInt-from_u64"><a class="ref-name" href="#std-bigint-BigInt-from_u64">std.bigint.BigInt.from_u64</a></div>

```blood sig
pub fn BigInt.from_u64(n: u64) -> BigInt
```

<div class="ref-item" id="std-bigint-BigInt-is_neg"><a class="ref-name" href="#std-bigint-BigInt-is_neg">std.bigint.BigInt.is_neg</a></div>

```blood sig
pub fn BigInt.is_neg(x: BigInt) -> bool
```

<div class="ref-item" id="std-bigint-BigInt-is_pos"><a class="ref-name" href="#std-bigint-BigInt-is_pos">std.bigint.BigInt.is_pos</a></div>

```blood sig
pub fn BigInt.is_pos(x: BigInt) -> bool
```

<div class="ref-item" id="std-bigint-BigInt-is_zero"><a class="ref-name" href="#std-bigint-BigInt-is_zero">std.bigint.BigInt.is_zero</a></div>

```blood sig
pub fn BigInt.is_zero(x: BigInt) -> bool
```

<div class="ref-item" id="std-bigint-BigInt-neg"><a class="ref-name" href="#std-bigint-BigInt-neg">std.bigint.BigInt.neg</a></div>

```blood sig
pub fn BigInt.neg(x: BigInt) -> BigInt
```

<div class="ref-item" id="std-bigint-BigInt-one"><a class="ref-name" href="#std-bigint-BigInt-one">std.bigint.BigInt.one</a></div>

```blood sig
pub fn BigInt.one() -> BigInt
```

<div class="ref-item" id="std-bigint-BigInt-parse"><a class="ref-name" href="#std-bigint-BigInt-parse">std.bigint.BigInt.parse</a></div>

```blood sig
pub fn BigInt.parse(s: str) -> BigInt fails { std.Malformed }
```

Parses an optional sign, then `0x`/`0X` (16), `0b`/`0B` (2), `0o`/`0O` (8), else decimal.

<div class="ref-item" id="std-bigint-BigInt-parse_radix"><a class="ref-name" href="#std-bigint-BigInt-parse_radix">std.bigint.BigInt.parse_radix</a></div>

```blood sig
pub fn BigInt.parse_radix(s: str, radix: u32) -> BigInt fails { std.Malformed } requires radix >= 2 && radix <= 36
```

Parses `s` in `radix` (`2..=36`) with an optional leading `'+'` or `'-'`; `-0` canonicalizes to zero.

<div class="ref-item" id="std-bigint-BigInt-sub"><a class="ref-name" href="#std-bigint-BigInt-sub">std.bigint.BigInt.sub</a></div>

```blood sig
pub fn BigInt.sub(a: BigInt, b: BigInt) -> BigInt
```

<div class="ref-item" id="std-bigint-BigInt-to_f64"><a class="ref-name" href="#std-bigint-BigInt-to_f64">std.bigint.BigInt.to_f64</a></div>

```blood sig
pub fn BigInt.to_f64(x: BigInt) -> f64
```

IEEE-754 binary64, round to nearest, ties to even, saturating at infinity.

<div class="ref-item" id="std-bigint-BigInt-to_i64_checked"><a class="ref-name" href="#std-bigint-BigInt-to_i64_checked">std.bigint.BigInt.to_i64_checked</a></div>

```blood sig
pub fn BigInt.to_i64_checked(x: BigInt) -> i64 fails { std.Overflow }
```

Exact in `i64.MIN..=i64.MAX`.

<div class="ref-item" id="std-bigint-BigInt-to_i64_wrapping"><a class="ref-name" href="#std-bigint-BigInt-to_i64_wrapping">std.bigint.BigInt.to_i64_wrapping</a></div>

```blood sig
pub fn BigInt.to_i64_wrapping(x: BigInt) -> i64
```

The low 64 bits of the infinite two's-complement form.

<div class="ref-item" id="std-bigint-BigInt-to_str"><a class="ref-name" href="#std-bigint-BigInt-to_str">std.bigint.BigInt.to_str</a></div>

```blood sig
pub fn BigInt.to_str(x: BigInt) -> str
```

<div class="ref-item" id="std-bigint-BigInt-to_str_radix"><a class="ref-name" href="#std-bigint-BigInt-to_str_radix">std.bigint.BigInt.to_str_radix</a></div>

```blood sig
pub fn BigInt.to_str_radix(x: BigInt, radix: u32) -> str requires radix >= 2 && radix <= 36
```

Formats `x` in `radix` (`2..=36`) using lowercase digits `0-9a-z`, prefixed with `'-'` if negative.

<div class="ref-item" id="std-bigint-BigInt-to_u64_checked"><a class="ref-name" href="#std-bigint-BigInt-to_u64_checked">std.bigint.BigInt.to_u64_checked</a></div>

```blood sig
pub fn BigInt.to_u64_checked(x: BigInt) -> u64 fails { std.Overflow }
```

Rejects negatives, which have no unsigned value.

<div class="ref-item" id="std-bigint-BigInt-to_u64_wrapping"><a class="ref-name" href="#std-bigint-BigInt-to_u64_wrapping">std.bigint.BigInt.to_u64_wrapping</a></div>

```blood sig
pub fn BigInt.to_u64_wrapping(x: BigInt) -> u64
```

<div class="ref-item" id="std-bigint-BigInt-zero"><a class="ref-name" href="#std-bigint-BigInt-zero">std.bigint.BigInt.zero</a></div>

```blood sig
pub fn BigInt.zero() -> BigInt
```

`0`, the canonical empty magnitude.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="std-bigint-Default_for_BigInt">std.Default for std.bigint.BigInt</code> <code id="std-bigint-Eq_for_BigInt">std.Eq for std.bigint.BigInt</code> <code id="std-bigint-Hash_for_BigInt">std.Hash for std.bigint.BigInt</code> <code id="std-bigint-Ord_for_BigInt">std.Ord for std.bigint.BigInt</code> <code id="std-bigint-Show_for_BigInt">std.Show for std.bigint.BigInt</code></p>


## std/bigint/arith.blood

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-bigint-BigInt-bit_and"><a class="ref-name" href="#std-bigint-BigInt-bit_and">std.bigint.BigInt.bit_and</a></div>

```blood sig
pub fn BigInt.bit_and(a: BigInt, b: BigInt) -> BigInt
```

<div class="ref-item" id="std-bigint-BigInt-bit_not"><a class="ref-name" href="#std-bigint-BigInt-bit_not">std.bigint.BigInt.bit_not</a></div>

```blood sig
pub fn BigInt.bit_not(x: BigInt) -> BigInt
```

Two's-complement bitwise NOT (`~x == -(x + 1)`): clones limbs in one copy and ripples the
single carry/borrow in place, breaking at the first limb that does not wrap.

<div class="ref-item" id="std-bigint-BigInt-bit_or"><a class="ref-name" href="#std-bigint-BigInt-bit_or">std.bigint.BigInt.bit_or</a></div>

```blood sig
pub fn BigInt.bit_or(a: BigInt, b: BigInt) -> BigInt
```

<div class="ref-item" id="std-bigint-BigInt-bit_xor"><a class="ref-name" href="#std-bigint-BigInt-bit_xor">std.bigint.BigInt.bit_xor</a></div>

```blood sig
pub fn BigInt.bit_xor(a: BigInt, b: BigInt) -> BigInt
```

<div class="ref-item" id="std-bigint-BigInt-div"><a class="ref-name" href="#std-bigint-BigInt-div">std.bigint.BigInt.div</a></div>

```blood sig
pub fn BigInt.div(a: BigInt, b: BigInt) -> BigInt fails { std.DivByZero }
```

`a / b`, rounded toward zero. `BigInt.div_rem` returns the remainder too.

<div class="ref-item" id="std-bigint-BigInt-div_rem"><a class="ref-name" href="#std-bigint-BigInt-div_rem">std.bigint.BigInt.div_rem</a></div>

```blood sig
pub fn BigInt.div_rem(a: BigInt, b: BigInt) -> (BigInt, BigInt) fails { std.DivByZero }
```

Truncated division: `a == q * b + r`, `|r| < |b|`, `r` has `a`'s sign, `q` has `a.neg != b.neg`.

<div class="ref-item" id="std-bigint-BigInt-mul"><a class="ref-name" href="#std-bigint-BigInt-mul">std.bigint.BigInt.mul</a></div>

```blood sig
pub fn BigInt.mul(a: BigInt, b: BigInt) -> BigInt
```

Product using native 64-bit schoolbook, dedicated squaring, and Karatsuba above `KARATSUBA_MIN`.

<div class="ref-item" id="std-bigint-BigInt-pow"><a class="ref-name" href="#std-bigint-BigInt-pow">std.bigint.BigInt.pow</a></div>

```blood sig
pub fn BigInt.pow(base: BigInt, exp: u32) -> BigInt requires exp == 0 || base.bit_len() <= 1 || (base.bit_len() <= MAX_LIMBS * 64 && exp.to_u64() <= (MAX_LIMBS * 64) / base.bit_len())
```

Raises `base` to `exp` (`0^0 == 1`, `0^n == 0` for `n > 0`, `(-1)^exp` in O(1)).
Non-trivial powers (`|base| >= 2`, `exp > 0`) are bounded by `MAX_LIMBS` limbs.

<div class="ref-item" id="std-bigint-BigInt-rem"><a class="ref-name" href="#std-bigint-BigInt-rem">std.bigint.BigInt.rem</a></div>

```blood sig
pub fn BigInt.rem(a: BigInt, b: BigInt) -> BigInt fails { std.DivByZero }
```

The remainder of `a / b`, with the sign of `a`.

<div class="ref-item" id="std-bigint-BigInt-shl"><a class="ref-name" href="#std-bigint-BigInt-shl">std.bigint.BigInt.shl</a></div>

```blood sig
pub fn BigInt.shl(x: BigInt, bits: u64) -> BigInt requires x.is_zero() || bits == 0 || (bits <= MAX_LIMBS * 64 && x.bit_len() <= MAX_LIMBS * 64 - bits)
```

Shifts `x` left by `bits` (`x * 2^bits`), preserving sign. Non-zero shifts must stay within
`MAX_LIMBS` limbs so unbounded shift counts fail deterministically at the contract boundary.

<div class="ref-item" id="std-bigint-BigInt-shr"><a class="ref-name" href="#std-bigint-BigInt-shr">std.bigint.BigInt.shr</a></div>

```blood sig
pub fn BigInt.shr(x: BigInt, bits: u64) -> BigInt
```

Floor division by `2^bits`: a negative value rounds toward negative infinity.

