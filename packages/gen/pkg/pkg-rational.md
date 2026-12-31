---
title: rational
description: Early. Exact fractions. 64 public items.
---

```sh
blood pkg add rational
```

This page has the README from [pkg/rational](https://github.com/anomalyco/blood/tree/v0.0.29/pkg/rational) at v0.0.29, then [every public item](#api). The README's code samples are upstream's and weren't compiled for this site.

Pure-Blood, zero-FFI exact normalized signed fractions (`Rational`) with an inline 64-bit fast path
and arbitrary-precision `std.bigint.BigInt` spill. `caps: []`, zero dependencies beyond `std`, zero
`unsafe`.

## Representation & Invariants

`Rational` represents every rational number `q = num / den` in one unique canonical form:

- `den >= 1` (strictly positive; sign lives on `num`).
- `gcd(|num|, den) == 1`.
- `0` is always `0 / 1`.
- **Inline 64-bit fast path:** whenever `num` fits in `i64` and `den` fits in `u64`, `Rational`
  stores `(num: i64, den: u64)` inline with zero heap allocations. Intermediate `Small` operations
  use register-only 128-bit `U128` arithmetic (`std.u64.mul_wide`, `div_rem_wide`, `carrying_add`,
  `borrowing_sub`; 2-limb `u128_rem` uses 56 B of fixed stack arrays, still zero heap allocations)
  and Stein's binary GCD before spilling to `std.bigint.BigInt`.
- **Canonical demotion:** whenever an arbitrary-precision `Big` operation reduces to a fraction
  fitting in `(i64, u64)`, it demotes back to `Small`, keeping `Eq`, `Ord`, and `Hash` canonical.
- **Multi-limb GCD:** `BigInt` reduction uses register `gcd_u64` (`<= 64` bits), register
  `gcd_u128` (`<= 128` bits), and an in-place mutable 63-bit Lehmer 2×2 cofactor matrix GCD
  over stack `[u64; 65]` buffers (`> 128` bits, zero loop allocations up to 4,096 bits, `Vec<u64>`
  fallback above 4,096 bits) with in-place Knuth D Euclidean fallback on large quotients, plus
  Knuth's two-GCD formula for general addition/subtraction (power-of-two denominators skip GCD
  via shifts, falling back when a required left shift exceeds `std.bigint.MAX_LIMBS`, and equal
  `Big` denominators skip the denominator GCD) and cross-cancellation for multiplication/division.

## API Summary

- **Constructors:** `zero`, `one`, `from_i64`, `from_u64`, `from_ratio(i64, i64)`,
  `from_signed_u64(bool, u64, u64)`, `from_bigint`, `from_bigint_ratio`, `from_f64(f64) -> Option<Rational>`.
- **Predicates & accessors:** `is_zero`, `is_one`, `is_pos`, `is_neg`, `is_int`, `signum`, `num`,
  `den`, `to_ratio_i64() -> (i64, u64) fails { std.Overflow }`.
- **Traits & comparisons:** `std.Eq`, `std.Ord`, `std.Hash`, `std.Default`, `std.Show`, plus
  `cmp`, `lt`, `le`, `gt`, `ge`, `min`, `max`, `clamp`.
- **Arithmetic:** `neg`, `abs`, `recip`, `add`, `sub`, `mul`, `div`, `rem`, `div_rem`,
  `div_euclid`, `pow(i32)`, and scalar `add_i64`, `sub_i64`, `mul_i64`, `div_i64`.
- **Rounding:** `trunc`, `floor`, `ceil`, `round` (ties away from zero), `round_even` (ties to
  even), `fract`, and `*_bigint` variants returning `std.bigint.BigInt`.
- **IEEE-754 binary64:** `from_f64` (exact dyadic conversion for every finite `f64`, including
  subnormals; `.None` for NaN/±Inf) and `to_f64` / `to_f64_exact() -> (f64, bool)` (exact
  round-to-nearest-even matching Go `(*big.Rat).Float64()`).
- **Text codecs:**
  - `parse(str)` / `parse_bytes([u8])` (`fails { std.Malformed, std.DivByZero }`): integers
    (`[+-]?digits`), fractions (`[+-]?digits/digits`, unsigned denominator), decimals (`0.25`, `.5`,
    `5.`), and scientific notation (`1.25e-3`). Whitespace is rejected; both the written
    exponent and, for non-zero decimals, the shifted effective exponent `|exp - eff_frac_len|` (after
    trimming trailing fractional zeros) are capped at `MAX_PARSE_EXP` (`1_000_000`) to prevent
    unbounded allocation.
  - `to_str` (canonical `"num"` or `"num/den"`), `to_ratio_str` (always `"num/den"`),
    `to_decimal_str(scale)` (fixed-point rounded half-away-from-zero), `to_exact_decimal_str`
    (`.Some(str)` iff reduced `den = 2^a * 5^b`), `format_into`, `format_ratio_into`.

## Example

```blood show
let a = rational.Rational.from_ratio(1, 3)?
let b = rational.Rational.parse("0.25")?
let sum = a.add(b)                 // 7/12 (inline 64-bit, zero heap allocations)
assert sum.to_str() == "7/12"
assert sum.to_decimal_str(4u64) == "0.5833"
let (f, exact) = sum.to_f64_exact() // exact == false
```

## Limitations

- `parse` / `parse_bytes` accepts base-10 integers, unsigned-denominator fractions, decimals, and
  base-10 scientific notation (`e`/`E`); non-decimal prefixes (`0x`/`0b`/`0o`) and hex floats (`p`)
  are not parsed (unlike Go `(*big.Rat).SetString`).
- `pow` fails `std.Overflow` when the exact numerator or denominator would exceed
  `std.bigint.MAX_LIMBS` (`8_388_608` limbs).
- Because `std.bigint.BigInt` keeps its limb storage private, multi-limb (`> 128`-bit) GCD
  unpacks operands once via SWAR hex decoding into mutable stack/scratch `[u64]` buffers and
  repacks results `> 128` bits back via hex; operations outside GCD (`BigInt.mul`, `div`, `add`)
  still allocate fresh `BigInt` buffers per call.

## API

Generated with `blood map` and `blood show` from blood 0.0.29. Parameters borrow unless the signature says `mut` or `move`.

<div class="ref-start"></div>

## Structs

<div class="ref-item" id="rational-Rational"><a class="ref-name" href="#rational-Rational">rational.Rational</a><a class="ref-of" href="#of-rational-Rational">62 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/rational/rational.blood#L21" target="_blank" rel="noopener" title="rational.Rational on GitHub">pkg/rational/rational.blood ↗</a></div>

```blood sig
pub struct rational.Rational
```

An exact, normalized signed fraction `num / den` with `den >= 1` and `gcd(|num|, den) == 1`.

<div class="ref-members" id="of-rational-Rational">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="rational-Rational-abs" data-of="rational.Rational"><a class="ref-name" href="#rational-Rational-abs">rational.Rational.abs</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/rational/rational.blood#L539" target="_blank" rel="noopener" title="rational.Rational.abs on GitHub">pkg/rational/rational.blood ↗</a></div>

```blood sig
pub fn rational.Rational.abs(x: Rational) -> Rational
```

<div class="ref-item" id="rational-Rational-add" data-of="rational.Rational"><a class="ref-name" href="#rational-Rational-add">rational.Rational.add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/rational/rational.blood#L980" target="_blank" rel="noopener" title="rational.Rational.add on GitHub">pkg/rational/rational.blood ↗</a></div>

```blood sig
pub fn rational.Rational.add(a: Rational, b: Rational) -> Rational
```

<div class="ref-item" id="rational-Rational-add_i64" data-of="rational.Rational"><a class="ref-name" href="#rational-Rational-add_i64">rational.Rational.add_i64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/rational/rational.blood#L1068" target="_blank" rel="noopener" title="rational.Rational.add_i64 on GitHub">pkg/rational/rational.blood ↗</a></div>

```blood sig
pub fn rational.Rational.add_i64(a: Rational, b: i64) -> Rational
```

Scalar addition `a + b`.

<div class="ref-item" id="rational-Rational-ceil" data-of="rational.Rational"><a class="ref-name" href="#rational-Rational-ceil">rational.Rational.ceil</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/rational/rational.blood#L1459" target="_blank" rel="noopener" title="rational.Rational.ceil on GitHub">pkg/rational/rational.blood ↗</a></div>

```blood sig
pub fn rational.Rational.ceil(x: Rational) -> Rational
```

Ceils toward positive infinity, returning an integer `Rational`.

<div class="ref-item" id="rational-Rational-ceil_bigint" data-of="rational.Rational"><a class="ref-name" href="#rational-Rational-ceil_bigint">rational.Rational.ceil_bigint</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/rational/rational.blood#L1355" target="_blank" rel="noopener" title="rational.Rational.ceil_bigint on GitHub">pkg/rational/rational.blood ↗</a></div>

```blood sig
pub fn rational.Rational.ceil_bigint(x: Rational) -> std.bigint.BigInt
```

Ceils toward positive infinity and returns the integer as a `BigInt`.

<div class="ref-item" id="rational-Rational-clamp" data-of="rational.Rational"><a class="ref-name" href="#rational-Rational-clamp">rational.Rational.clamp</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/rational/rational.blood#L508" target="_blank" rel="noopener" title="rational.Rational.clamp on GitHub">pkg/rational/rational.blood ↗</a></div>

```blood sig
pub fn rational.Rational.clamp(x: Rational, lo: Rational, hi: Rational) -> Rational
```

<div class="ref-item" id="rational-Rational-cmp" data-of="rational.Rational"><a class="ref-name" href="#rational-Rational-cmp">rational.Rational.cmp</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/rational/rational.blood#L476" target="_blank" rel="noopener" title="rational.Rational.cmp on GitHub">pkg/rational/rational.blood ↗</a></div>

```blood sig
pub fn rational.Rational.cmp(a: Rational, b: Rational) -> Ordering
```

<div class="ref-item" id="rational-Rational-den" data-of="rational.Rational"><a class="ref-name" href="#rational-Rational-den">rational.Rational.den</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/rational/rational.blood#L290" target="_blank" rel="noopener" title="rational.Rational.den on GitHub">pkg/rational/rational.blood ↗</a></div>

```blood sig
pub fn rational.Rational.den(x: Rational) -> std.bigint.BigInt
```

Returns the canonical positive denominator as a `BigInt`.

<div class="ref-item" id="rational-Rational-div" data-of="rational.Rational"><a class="ref-name" href="#rational-Rational-div">rational.Rational.div</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/rational/rational.blood#L1019" target="_blank" rel="noopener" title="rational.Rational.div on GitHub">pkg/rational/rational.blood ↗</a></div>

```blood sig
pub fn rational.Rational.div(a: Rational, b: Rational) -> Rational fails { std.DivByZero }
```

<div class="ref-item" id="rational-Rational-div_euclid" data-of="rational.Rational"><a class="ref-name" href="#rational-Rational-div_euclid">rational.Rational.div_euclid</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/rational/rational.blood#L1180" target="_blank" rel="noopener" title="rational.Rational.div_euclid on GitHub">pkg/rational/rational.blood ↗</a></div>

```blood sig
pub fn rational.Rational.div_euclid(a: Rational, b: Rational) -> (std.bigint.BigInt, Rational) fails { std.DivByZero }
```

Euclidean division: returns `(q, r)` with `a = q * b + r` and `0 <= r < |b|`.

<div class="ref-item" id="rational-Rational-div_i64" data-of="rational.Rational"><a class="ref-name" href="#rational-Rational-div_i64">rational.Rational.div_i64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/rational/rational.blood#L1097" target="_blank" rel="noopener" title="rational.Rational.div_i64 on GitHub">pkg/rational/rational.blood ↗</a></div>

```blood sig
pub fn rational.Rational.div_i64(a: Rational, b: i64) -> Rational fails { std.DivByZero }
```

Scalar division `a / b`. Fails `std.DivByZero` if `b == 0`.

<div class="ref-item" id="rational-Rational-div_rem" data-of="rational.Rational"><a class="ref-name" href="#rational-Rational-div_rem">rational.Rational.div_rem</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/rational/rational.blood#L1106" target="_blank" rel="noopener" title="rational.Rational.div_rem on GitHub">pkg/rational/rational.blood ↗</a></div>

```blood sig
pub fn rational.Rational.div_rem(a: Rational, b: Rational) -> (std.bigint.BigInt, Rational) fails { std.DivByZero }
```

Truncated division: returns `(q, r)` with `q = trunc(a / b)` and `r = a - q * b`,
where `|r| < |b|` and `r` has the sign of `a` (or is zero).

<div class="ref-item" id="rational-Rational-floor" data-of="rational.Rational"><a class="ref-name" href="#rational-Rational-floor">rational.Rational.floor</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/rational/rational.blood#L1444" target="_blank" rel="noopener" title="rational.Rational.floor on GitHub">pkg/rational/rational.blood ↗</a></div>

```blood sig
pub fn rational.Rational.floor(x: Rational) -> Rational
```

Floors toward negative infinity, returning an integer `Rational`.

<div class="ref-item" id="rational-Rational-floor_bigint" data-of="rational.Rational"><a class="ref-name" href="#rational-Rational-floor_bigint">rational.Rational.floor_bigint</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/rational/rational.blood#L1333" target="_blank" rel="noopener" title="rational.Rational.floor_bigint on GitHub">pkg/rational/rational.blood ↗</a></div>

```blood sig
pub fn rational.Rational.floor_bigint(x: Rational) -> std.bigint.BigInt
```

Floors toward negative infinity and returns the integer as a `BigInt`.

<div class="ref-item" id="rational-Rational-format_into" data-of="rational.Rational"><a class="ref-name" href="#rational-Rational-format_into">rational.Rational.format_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/rational/codec.blood#L311" target="_blank" rel="noopener" title="rational.Rational.format_into on GitHub">pkg/rational/codec.blood ↗</a></div>

```blood sig
pub fn rational.Rational.format_into(x: Rational, mut buf: [u8]) -> u64 fails { std.Overflow }
```

Writes `x` into `buf` in canonical form (`"num"` if integer, else `"num/den"`).
Zero heap allocations when `x` fits in `(i64, u64)`. Fails `std.Overflow` if `buf` is too small.

<div class="ref-item" id="rational-Rational-format_ratio_into" data-of="rational.Rational"><a class="ref-name" href="#rational-Rational-format_ratio_into">rational.Rational.format_ratio_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/rational/codec.blood#L327" target="_blank" rel="noopener" title="rational.Rational.format_ratio_into on GitHub">pkg/rational/codec.blood ↗</a></div>

```blood sig
pub fn rational.Rational.format_ratio_into(x: Rational, mut buf: [u8]) -> u64 fails { std.Overflow }
```

Writes `x` into `buf` always as `"num/den"` (even when `den == 1`).
Zero heap allocations when `x` fits in `(i64, u64)`. Fails `std.Overflow` if `buf` is too small.

<div class="ref-item" id="rational-Rational-fract" data-of="rational.Rational"><a class="ref-name" href="#rational-Rational-fract">rational.Rational.fract</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/rational/rational.blood#L1505" target="_blank" rel="noopener" title="rational.Rational.fract on GitHub">pkg/rational/rational.blood ↗</a></div>

```blood sig
pub fn rational.Rational.fract(x: Rational) -> Rational
```

Fractional part `x - trunc(x)`, with the same sign as `x` and `|fract(x)| < 1`.

<div class="ref-item" id="rational-Rational-from_bigint" data-of="rational.Rational"><a class="ref-name" href="#rational-Rational-from_bigint">rational.Rational.from_bigint</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/rational/rational.blood#L171" target="_blank" rel="noopener" title="rational.Rational.from_bigint on GitHub">pkg/rational/rational.blood ↗</a></div>

```blood sig
pub fn rational.Rational.from_bigint(n: std.bigint.BigInt) -> Rational
```

Constructs exact integer `n / 1` from a `BigInt`, demoting to inline 64-bit without
allocating when `n` fits in `i64`.

<div class="ref-item" id="rational-Rational-from_bigint_ratio" data-of="rational.Rational"><a class="ref-name" href="#rational-Rational-from_bigint_ratio">rational.Rational.from_bigint_ratio</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/rational/rational.blood#L179" target="_blank" rel="noopener" title="rational.Rational.from_bigint_ratio on GitHub">pkg/rational/rational.blood ↗</a></div>

```blood sig
pub fn rational.Rational.from_bigint_ratio(num: std.bigint.BigInt, den: std.bigint.BigInt) -> Rational fails { std.DivByZero }
```

Constructs normalized `num / den` from `BigInt`s. Fails `std.DivByZero` if `den == 0`.

<div class="ref-item" id="rational-Rational-from_f64" data-of="rational.Rational"><a class="ref-name" href="#rational-Rational-from_f64">rational.Rational.from_f64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/rational/rational.blood#L191" target="_blank" rel="noopener" title="rational.Rational.from_f64 on GitHub">pkg/rational/rational.blood ↗</a></div>

```blood sig
pub fn rational.Rational.from_f64(x: f64) -> Option<Rational>
```

Converts a finite IEEE-754 `f64` to its exact dyadic rational value.
Returns `.None` for NaN and infinities; maps both `+0.0` and `-0.0` to `0`.

<div class="ref-item" id="rational-Rational-from_i64" data-of="rational.Rational"><a class="ref-name" href="#rational-Rational-from_i64">rational.Rational.from_i64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/rational/rational.blood#L138" target="_blank" rel="noopener" title="rational.Rational.from_i64 on GitHub">pkg/rational/rational.blood ↗</a></div>

```blood sig
pub fn rational.Rational.from_i64(n: i64) -> Rational
```

Constructs exact integer `n / 1`, allocation-free.

<div class="ref-item" id="rational-Rational-from_ratio" data-of="rational.Rational"><a class="ref-name" href="#rational-Rational-from_ratio">rational.Rational.from_ratio</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/rational/rational.blood#L154" target="_blank" rel="noopener" title="rational.Rational.from_ratio on GitHub">pkg/rational/rational.blood ↗</a></div>

```blood sig
pub fn rational.Rational.from_ratio(num: i64, den: i64) -> Rational fails { std.DivByZero }
```

Constructs normalized `num / den`. Fails `std.DivByZero` if `den == 0`.
Handles every `(i64, i64)` pair without overflow, including `i64.MIN`.

<div class="ref-item" id="rational-Rational-from_signed_u64" data-of="rational.Rational"><a class="ref-name" href="#rational-Rational-from_signed_u64">rational.Rational.from_signed_u64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/rational/rational.blood#L164" target="_blank" rel="noopener" title="rational.Rational.from_signed_u64 on GitHub">pkg/rational/rational.blood ↗</a></div>

```blood sig
pub fn rational.Rational.from_signed_u64(neg: bool, num: u64, den: u64) -> Rational fails { std.DivByZero }
```

Constructs normalized `(-1)^neg * num / den`. Fails `std.DivByZero` if `den == 0`.

<div class="ref-item" id="rational-Rational-from_u64" data-of="rational.Rational"><a class="ref-name" href="#rational-Rational-from_u64">rational.Rational.from_u64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/rational/rational.blood#L144" target="_blank" rel="noopener" title="rational.Rational.from_u64 on GitHub">pkg/rational/rational.blood ↗</a></div>

```blood sig
pub fn rational.Rational.from_u64(n: u64) -> Rational
```

Constructs exact non-negative integer `n / 1`, allocation-free when `n <= i64.MAX`.

<div class="ref-item" id="rational-Rational-ge" data-of="rational.Rational"><a class="ref-name" href="#rational-Rational-ge">rational.Rational.ge</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/rational/rational.blood#L496" target="_blank" rel="noopener" title="rational.Rational.ge on GitHub">pkg/rational/rational.blood ↗</a></div>

```blood sig
pub fn rational.Rational.ge(a: Rational, b: Rational) -> bool
```

<div class="ref-item" id="rational-Rational-gt" data-of="rational.Rational"><a class="ref-name" href="#rational-Rational-gt">rational.Rational.gt</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/rational/rational.blood#L491" target="_blank" rel="noopener" title="rational.Rational.gt on GitHub">pkg/rational/rational.blood ↗</a></div>

```blood sig
pub fn rational.Rational.gt(a: Rational, b: Rational) -> bool
```

<div class="ref-item" id="rational-Rational-is_int" data-of="rational.Rational"><a class="ref-name" href="#rational-Rational-is_int">rational.Rational.is_int</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/rational/rational.blood#L265" target="_blank" rel="noopener" title="rational.Rational.is_int on GitHub">pkg/rational/rational.blood ↗</a></div>

```blood sig
pub fn rational.Rational.is_int(x: Rational) -> bool
```

<div class="ref-item" id="rational-Rational-is_neg" data-of="rational.Rational"><a class="ref-name" href="#rational-Rational-is_neg">rational.Rational.is_neg</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/rational/rational.blood#L257" target="_blank" rel="noopener" title="rational.Rational.is_neg on GitHub">pkg/rational/rational.blood ↗</a></div>

```blood sig
pub fn rational.Rational.is_neg(x: Rational) -> bool
```

<div class="ref-item" id="rational-Rational-is_one" data-of="rational.Rational"><a class="ref-name" href="#rational-Rational-is_one">rational.Rational.is_one</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/rational/rational.blood#L241" target="_blank" rel="noopener" title="rational.Rational.is_one on GitHub">pkg/rational/rational.blood ↗</a></div>

```blood sig
pub fn rational.Rational.is_one(x: Rational) -> bool
```

<div class="ref-item" id="rational-Rational-is_pos" data-of="rational.Rational"><a class="ref-name" href="#rational-Rational-is_pos">rational.Rational.is_pos</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/rational/rational.blood#L249" target="_blank" rel="noopener" title="rational.Rational.is_pos on GitHub">pkg/rational/rational.blood ↗</a></div>

```blood sig
pub fn rational.Rational.is_pos(x: Rational) -> bool
```

<div class="ref-item" id="rational-Rational-is_zero" data-of="rational.Rational"><a class="ref-name" href="#rational-Rational-is_zero">rational.Rational.is_zero</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/rational/rational.blood#L233" target="_blank" rel="noopener" title="rational.Rational.is_zero on GitHub">pkg/rational/rational.blood ↗</a></div>

```blood sig
pub fn rational.Rational.is_zero(x: Rational) -> bool
```

<div class="ref-item" id="rational-Rational-le" data-of="rational.Rational"><a class="ref-name" href="#rational-Rational-le">rational.Rational.le</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/rational/rational.blood#L486" target="_blank" rel="noopener" title="rational.Rational.le on GitHub">pkg/rational/rational.blood ↗</a></div>

```blood sig
pub fn rational.Rational.le(a: Rational, b: Rational) -> bool
```

<div class="ref-item" id="rational-Rational-lt" data-of="rational.Rational"><a class="ref-name" href="#rational-Rational-lt">rational.Rational.lt</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/rational/rational.blood#L481" target="_blank" rel="noopener" title="rational.Rational.lt on GitHub">pkg/rational/rational.blood ↗</a></div>

```blood sig
pub fn rational.Rational.lt(a: Rational, b: Rational) -> bool
```

<div class="ref-item" id="rational-Rational-max" data-of="rational.Rational"><a class="ref-name" href="#rational-Rational-max">rational.Rational.max</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/rational/rational.blood#L504" target="_blank" rel="noopener" title="rational.Rational.max on GitHub">pkg/rational/rational.blood ↗</a></div>

```blood sig
pub fn rational.Rational.max(a: Rational, b: Rational) -> Rational
```

<div class="ref-item" id="rational-Rational-min" data-of="rational.Rational"><a class="ref-name" href="#rational-Rational-min">rational.Rational.min</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/rational/rational.blood#L500" target="_blank" rel="noopener" title="rational.Rational.min on GitHub">pkg/rational/rational.blood ↗</a></div>

```blood sig
pub fn rational.Rational.min(a: Rational, b: Rational) -> Rational
```

<div class="ref-item" id="rational-Rational-mul" data-of="rational.Rational"><a class="ref-name" href="#rational-Rational-mul">rational.Rational.mul</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/rational/rational.blood#L1006" target="_blank" rel="noopener" title="rational.Rational.mul on GitHub">pkg/rational/rational.blood ↗</a></div>

```blood sig
pub fn rational.Rational.mul(a: Rational, b: Rational) -> Rational
```

<div class="ref-item" id="rational-Rational-mul_i64" data-of="rational.Rational"><a class="ref-name" href="#rational-Rational-mul_i64">rational.Rational.mul_i64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/rational/rational.blood#L1086" target="_blank" rel="noopener" title="rational.Rational.mul_i64 on GitHub">pkg/rational/rational.blood ↗</a></div>

```blood sig
pub fn rational.Rational.mul_i64(a: Rational, b: i64) -> Rational
```

Scalar multiplication `a * b`.

<div class="ref-item" id="rational-Rational-neg" data-of="rational.Rational"><a class="ref-name" href="#rational-Rational-neg">rational.Rational.neg</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/rational/rational.blood#L521" target="_blank" rel="noopener" title="rational.Rational.neg on GitHub">pkg/rational/rational.blood ↗</a></div>

```blood sig
pub fn rational.Rational.neg(x: Rational) -> Rational
```

<div class="ref-item" id="rational-Rational-num" data-of="rational.Rational"><a class="ref-name" href="#rational-Rational-num">rational.Rational.num</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/rational/rational.blood#L282" target="_blank" rel="noopener" title="rational.Rational.num on GitHub">pkg/rational/rational.blood ↗</a></div>

```blood sig
pub fn rational.Rational.num(x: Rational) -> std.bigint.BigInt
```

Returns the canonical signed numerator as a `BigInt`.

<div class="ref-item" id="rational-Rational-one" data-of="rational.Rational"><a class="ref-name" href="#rational-Rational-one">rational.Rational.one</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/rational/rational.blood#L132" target="_blank" rel="noopener" title="rational.Rational.one on GitHub">pkg/rational/rational.blood ↗</a></div>

```blood sig
pub fn rational.Rational.one() -> Rational
```

Returns `1` (`1/1`), allocation-free.

<div class="ref-item" id="rational-Rational-parse" data-of="rational.Rational"><a class="ref-name" href="#rational-Rational-parse">rational.Rational.parse</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/rational/codec.blood#L302" target="_blank" rel="noopener" title="rational.Rational.parse on GitHub">pkg/rational/codec.blood ↗</a></div>

```blood sig
pub fn rational.Rational.parse(s: str) -> Rational fails { std.Malformed, std.DivByZero }
```

Parses an exact rational from a string (`"42"`, `"-3/4"`, `"0.25"`, `"1.5e-3"`).

<div class="ref-item" id="rational-Rational-parse_bytes" data-of="rational.Rational"><a class="ref-name" href="#rational-Rational-parse_bytes">rational.Rational.parse_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/rational/codec.blood#L139" target="_blank" rel="noopener" title="rational.Rational.parse_bytes on GitHub">pkg/rational/codec.blood ↗</a></div>

```blood sig
pub fn rational.Rational.parse_bytes(bytes: [u8]) -> Rational fails { std.Malformed, std.DivByZero }
```

Parses an exact rational from ASCII bytes.
Accepts integers, fractions (`a/b`), decimals (`1.25`, `.5`, `5.`), and scientific notation
(`1.5e-3`, `-2E+4`). Rejects whitespace and trailing garbage with `std.Malformed { at }`;
rejects zero denominators (`1/0`, `0/0`) with `std.DivByZero`. Written exponents and,
for non-zero decimals, shifted effective exponents `|exp - eff_frac_len|` (after trimming
trailing fractional zeros) exceeding `MAX_PARSE_EXP` fail `std.Malformed { at }` at the
exponent digits when present, or the first fractional digit otherwise.

<div class="ref-item" id="rational-Rational-pow" data-of="rational.Rational"><a class="ref-name" href="#rational-Rational-pow">rational.Rational.pow</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/rational/rational.blood#L1260" target="_blank" rel="noopener" title="rational.Rational.pow on GitHub">pkg/rational/rational.blood ↗</a></div>

```blood sig
pub fn rational.Rational.pow(x: Rational, exp: i32) -> Rational fails { std.DivByZero, std.Overflow }
```

Exact integer power `x^exp` (`0^0 == 1`).
Fails `std.DivByZero` for `0` raised to a negative exponent, and `std.Overflow` if the
exact numerator or denominator would exceed `std.bigint.MAX_LIMBS` limbs.

<div class="ref-item" id="rational-Rational-recip" data-of="rational.Rational"><a class="ref-name" href="#rational-Rational-recip">rational.Rational.recip</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/rational/rational.blood#L544" target="_blank" rel="noopener" title="rational.Rational.recip on GitHub">pkg/rational/rational.blood ↗</a></div>

```blood sig
pub fn rational.Rational.recip(x: Rational) -> Rational fails { std.DivByZero }
```

Returns `1 / x`. Fails `std.DivByZero` if `x == 0`.

<div class="ref-item" id="rational-Rational-rem" data-of="rational.Rational"><a class="ref-name" href="#rational-Rational-rem">rational.Rational.rem</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/rational/rational.blood#L1170" target="_blank" rel="noopener" title="rational.Rational.rem on GitHub">pkg/rational/rational.blood ↗</a></div>

```blood sig
pub fn rational.Rational.rem(a: Rational, b: Rational) -> Rational fails { std.DivByZero }
```

Truncated remainder `a - trunc(a / b) * b`.
Allocation-free when both inputs and the reduced remainder fit inline.

<div class="ref-item" id="rational-Rational-round" data-of="rational.Rational"><a class="ref-name" href="#rational-Rational-round">rational.Rational.round</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/rational/rational.blood#L1474" target="_blank" rel="noopener" title="rational.Rational.round on GitHub">pkg/rational/rational.blood ↗</a></div>

```blood sig
pub fn rational.Rational.round(x: Rational) -> Rational
```

Rounds to nearest integer (ties away from zero), returning an integer `Rational`.

<div class="ref-item" id="rational-Rational-round_bigint" data-of="rational.Rational"><a class="ref-name" href="#rational-Rational-round_bigint">rational.Rational.round_bigint</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/rational/rational.blood#L1377" target="_blank" rel="noopener" title="rational.Rational.round_bigint on GitHub">pkg/rational/rational.blood ↗</a></div>

```blood sig
pub fn rational.Rational.round_bigint(x: Rational) -> std.bigint.BigInt
```

Rounds to the nearest integer, ties away from zero, returning a `BigInt`.

<div class="ref-item" id="rational-Rational-round_even" data-of="rational.Rational"><a class="ref-name" href="#rational-Rational-round_even">rational.Rational.round_even</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/rational/rational.blood#L1489" target="_blank" rel="noopener" title="rational.Rational.round_even on GitHub">pkg/rational/rational.blood ↗</a></div>

```blood sig
pub fn rational.Rational.round_even(x: Rational) -> Rational
```

Rounds to nearest integer (ties to even), returning an integer `Rational`.

<div class="ref-item" id="rational-Rational-round_even_bigint" data-of="rational.Rational"><a class="ref-name" href="#rational-Rational-round_even_bigint">rational.Rational.round_even_bigint</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/rational/rational.blood#L1403" target="_blank" rel="noopener" title="rational.Rational.round_even_bigint on GitHub">pkg/rational/rational.blood ↗</a></div>

```blood sig
pub fn rational.Rational.round_even_bigint(x: Rational) -> std.bigint.BigInt
```

Rounds to the nearest integer, ties to even (banker's rounding), returning a `BigInt`.

<div class="ref-item" id="rational-Rational-signum" data-of="rational.Rational"><a class="ref-name" href="#rational-Rational-signum">rational.Rational.signum</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/rational/rational.blood#L274" target="_blank" rel="noopener" title="rational.Rational.signum on GitHub">pkg/rational/rational.blood ↗</a></div>

```blood sig
pub fn rational.Rational.signum(x: Rational) -> i64
```

Returns `-1` for negative, `0` for zero, and `1` for positive values.

<div class="ref-item" id="rational-Rational-sub" data-of="rational.Rational"><a class="ref-name" href="#rational-Rational-sub">rational.Rational.sub</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/rational/rational.blood#L993" target="_blank" rel="noopener" title="rational.Rational.sub on GitHub">pkg/rational/rational.blood ↗</a></div>

```blood sig
pub fn rational.Rational.sub(a: Rational, b: Rational) -> Rational
```

<div class="ref-item" id="rational-Rational-sub_i64" data-of="rational.Rational"><a class="ref-name" href="#rational-Rational-sub_i64">rational.Rational.sub_i64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/rational/rational.blood#L1077" target="_blank" rel="noopener" title="rational.Rational.sub_i64 on GitHub">pkg/rational/rational.blood ↗</a></div>

```blood sig
pub fn rational.Rational.sub_i64(a: Rational, b: i64) -> Rational
```

Scalar subtraction `a - b`.

<div class="ref-item" id="rational-Rational-to_decimal_str" data-of="rational.Rational"><a class="ref-name" href="#rational-Rational-to_decimal_str">rational.Rational.to_decimal_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/rational/codec.blood#L517" target="_blank" rel="noopener" title="rational.Rational.to_decimal_str on GitHub">pkg/rational/codec.blood ↗</a></div>

```blood sig
pub fn rational.Rational.to_decimal_str(x: Rational, scale: u64) -> str requires scale <= std.bigint.MAX_LIMBS * 19u64
```

Formats `x` in fixed-point decimal notation with `scale` digits after the decimal point,
rounding to nearest with halves rounded away from zero (matching Go `(*big.Rat).FloatString`).
Requires `scale <= std.bigint.MAX_LIMBS * 19` so `10^scale` fits the BigInt power contract.

<div class="ref-item" id="rational-Rational-to_exact_decimal_str" data-of="rational.Rational"><a class="ref-name" href="#rational-Rational-to_exact_decimal_str">rational.Rational.to_exact_decimal_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/rational/codec.blood#L564" target="_blank" rel="noopener" title="rational.Rational.to_exact_decimal_str on GitHub">pkg/rational/codec.blood ↗</a></div>

```blood sig
pub fn rational.Rational.to_exact_decimal_str(x: Rational) -> Option<str>
```

Formats `x` as an exact terminating decimal string if and only if its reduced denominator
has no prime factors other than `2` and `5`; returns `.None` for repeating decimals (e.g. `1/3`)
and for terminating values whose required `5^k` scaling (`twos - fives > MAX_LIMBS * 27`) or
`2^k` scaling (`abs_num.bit_len() + (fives - twos) > MAX_LIMBS * 64`) exceeds the BigInt limb
contract.

<div class="ref-item" id="rational-Rational-to_f64" data-of="rational.Rational"><a class="ref-name" href="#rational-Rational-to_f64">rational.Rational.to_f64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/rational/rational.blood#L1551" target="_blank" rel="noopener" title="rational.Rational.to_f64 on GitHub">pkg/rational/rational.blood ↗</a></div>

```blood sig
pub fn rational.Rational.to_f64(x: Rational) -> f64
```

Converts `x` to the nearest IEEE-754 `f64` (ties to even).

<div class="ref-item" id="rational-Rational-to_f64_exact" data-of="rational.Rational"><a class="ref-name" href="#rational-Rational-to_f64_exact">rational.Rational.to_f64_exact</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/rational/rational.blood#L1528" target="_blank" rel="noopener" title="rational.Rational.to_f64_exact on GitHub">pkg/rational/rational.blood ↗</a></div>

```blood sig
pub fn rational.Rational.to_f64_exact(x: Rational) -> (f64, bool)
```

Exact IEEE-754 binary64 conversion (round to nearest, ties to even) returning `(value, exact)`.
Matches Go's `(*big.Rat).Float64()` including subnormals, tie-to-even, saturation to `+-Inf`,
and preserving `-0.0` when a negative fraction underflows to zero.
Zero heap allocations for every inline 64-bit `Rational`.

<div class="ref-item" id="rational-Rational-to_ratio_i64" data-of="rational.Rational"><a class="ref-name" href="#rational-Rational-to_ratio_i64">rational.Rational.to_ratio_i64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/rational/rational.blood#L300" target="_blank" rel="noopener" title="rational.Rational.to_ratio_i64 on GitHub">pkg/rational/rational.blood ↗</a></div>

```blood sig
pub fn rational.Rational.to_ratio_i64(x: Rational) -> (i64, u64) fails { std.Overflow }
```

Returns `(num, den)` without allocation if the canonical numerator fits in `i64`
and denominator fits in `u64`; fails `std.Overflow` otherwise.

<div class="ref-item" id="rational-Rational-to_ratio_str" data-of="rational.Rational"><a class="ref-name" href="#rational-Rational-to_ratio_str">rational.Rational.to_ratio_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/rational/codec.blood#L385" target="_blank" rel="noopener" title="rational.Rational.to_ratio_str on GitHub">pkg/rational/codec.blood ↗</a></div>

```blood sig
pub fn rational.Rational.to_ratio_str(x: Rational) -> str
```

Formats `x` always as `"num/den"` (`"0/1"`, `"-5/1"`, `"3/4"`).

<div class="ref-item" id="rational-Rational-to_str" data-of="rational.Rational"><a class="ref-name" href="#rational-Rational-to_str">rational.Rational.to_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/rational/codec.blood#L363" target="_blank" rel="noopener" title="rational.Rational.to_str on GitHub">pkg/rational/codec.blood ↗</a></div>

```blood sig
pub fn rational.Rational.to_str(x: Rational) -> str
```

Formats `x` canonically (`"0"`, `"-5"`, `"3/4"`).

<div class="ref-item" id="rational-Rational-trunc" data-of="rational.Rational"><a class="ref-name" href="#rational-Rational-trunc">rational.Rational.trunc</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/rational/rational.blood#L1432" target="_blank" rel="noopener" title="rational.Rational.trunc on GitHub">pkg/rational/rational.blood ↗</a></div>

```blood sig
pub fn rational.Rational.trunc(x: Rational) -> Rational
```

Truncates toward zero, returning an integer `Rational`.

<div class="ref-item" id="rational-Rational-trunc_bigint" data-of="rational.Rational"><a class="ref-name" href="#rational-Rational-trunc_bigint">rational.Rational.trunc_bigint</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/rational/rational.blood#L1317" target="_blank" rel="noopener" title="rational.Rational.trunc_bigint on GitHub">pkg/rational/rational.blood ↗</a></div>

```blood sig
pub fn rational.Rational.trunc_bigint(x: Rational) -> std.bigint.BigInt
```

Truncates toward zero and returns the integer quotient as a `BigInt`.

<div class="ref-item" id="rational-Rational-zero" data-of="rational.Rational"><a class="ref-name" href="#rational-Rational-zero">rational.Rational.zero</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/rational/rational.blood#L126" target="_blank" rel="noopener" title="rational.Rational.zero on GitHub">pkg/rational/rational.blood ↗</a></div>

```blood sig
pub fn rational.Rational.zero() -> Rational
```

Returns `0` (`0/1`), allocation-free.

</div>


## Constants

<div class="ref-item" id="rational-MAX_PARSE_EXP"><a class="ref-name" href="#rational-MAX_PARSE_EXP">rational.MAX_PARSE_EXP</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/rational/codec.blood#L17" target="_blank" rel="noopener" title="rational.MAX_PARSE_EXP on GitHub">pkg/rational/codec.blood ↗</a></div>

```blood sig
pub const rational.MAX_PARSE_EXP: u64
```

Maximum decimal exponent magnitude accepted by `Rational.parse` / `Rational.parse_bytes`
for both the written exponent and, for non-zero values, the shifted effective exponent
`|exp - eff_frac_len|` (after trimming trailing fractional zeros).


## Trait implementations

<p class="ref-impls"><code id="rational-Default_for_Rational">std.Default for rational.Rational</code> <code id="rational-Eq_for_Rational">std.Eq for rational.Rational</code> <code id="rational-Hash_for_Rational">std.Hash for rational.Rational</code> <code id="rational-Ord_for_Rational">std.Ord for rational.Rational</code> <code id="rational-Show_for_Rational">std.Show for rational.Rational</code></p>


## Files

| File | Items |
|---|---|
| [pkg/rational/codec.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/rational/codec.blood) | 9 |
| [pkg/rational/rational.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/rational/rational.blood) | 55 |
