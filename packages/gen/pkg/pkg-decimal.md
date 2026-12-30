---
title: decimal
description: Early. Exact decimal arithmetic for money. 98 public items.
---

```sh
blood pkg add decimal
```

This page has the README from [pkg/decimal](https://github.com/anomalyco/blood/tree/v0.0.28/pkg/decimal) at v0.0.28, then [every public item](#api). The README's code samples are upstream's and weren't compiled for this site.

Exact base-10 money-grade 96-bit `Decimal` arithmetic with explicit scale, rounding modes, overflow policies, and buffer-backed zero-allocation text, binary, and JSON codecs (`to_str` and `encode_json_number` return owned `str`). `caps: []`; no FFI, no `unsafe`.

```sh
blood test pkg/decimal/
```

## Representation

`Decimal` represents `(-1)^neg * mantissa * 10^(-scale)`, where `0 <= mantissa < 2^96` and `0 <= scale <= 28` (`MAX_SCALE`). In memory it is `@repr(C)`, `Copy`, 16 bytes: `lo: u64`, `hi: u32`, `flags: u32`; `flags` bits `0..7` store scale, bit `31` stores sign, and bits `8..30` are always `0`. The [binary wire format](#api) puts the scale in different bits. Traits: `Copy`, `Eq`, `Ord`, `Hash`, `Default`, `Show`, `std.Json`.

- Zero preserves scale (`0.00` has `scale() == 2`) but sign is canonicalized non-negative.
- `std.Eq`/`std.Ord` compare mathematical value (`1.2 == 1.20`, `0 == 0.00`); `std.Hash` normalizes so equal values hash equally. `Decimal.exact_eq(a, b)` compares mantissa, sign, and scale verbatim.

## API

Constants: `ZERO`, `ONE`, `TWO`, `TEN`, `ONE_HUNDRED`, `ONE_THOUSAND`, `NEG_ONE`, `MIN`, `MAX`, `MAX_SCALE` (28), `MAX_STR_LEN` (31), `BYTES` (16).

Errors are flat `fails`: `std.Overflow`, `std.DivByZero`, `std.Malformed`, `decimal.Inexact`, `decimal.InvalidScale { scale }`.

Rounding (`decimal.Rounding`): `HalfEven` (banker's), `HalfAwayFromZero`, `HalfTowardZero`, `TowardZero`, `AwayFromZero`, `Ceiling`, `Floor`.

Constructors/conversions: `from_i64`, `from_u64`, `from_i64_scale`, `from_u64_scale`, `from_parts`, `from_parts_u32`, `from_u128_scale`, `from_f64`, `to_parts`, `to_i64_trunc`, `to_u64_trunc`, `to_f64`.

Arithmetic:
- `checked_add`, `checked_sub`, `checked_mul`, `checked_div`, `checked_rem`: checked ops; intermediate scale/precision reduction uses `HalfEven`; `checked_rem` is exact at `max(a.scale(), b.scale())` and never overflows.
- `add_with`, `sub_with`, `mul_with`, `div_with`: explicit `Rounding`.
- `mul_rounded(a, b, scale, rounding)` and `div_rounded(a, b, scale, rounding)`: single-rounding exact 192-/283-bit product or quotient directly to `scale`, eliminating double rounding.
- `div_exact`: fails `Inexact` if the exact quotient does not terminate within 96 bits and `scale <= 28`.
- `saturating_add`, `saturating_sub`, `saturating_mul`: clamp to `Decimal.MIN`/`Decimal.MAX`.
- `neg`, `abs`: infallible sign-magnitude ops.

Scale/rounding: `round`, `round_dp`, `round_dp_with`, `trunc`, `trunc_dp`, `floor`, `ceil`, `fract`, `rescale`, `rescale_exact` (fails `Inexact` if any non-zero digit would be lost), `quantize`, `normalize`, `is_integer`.

Money helpers: `Decimal.sum(xs: [Decimal])` (fast homogeneous-scale accumulator); `Decimal.allocate(amount, weights, scale)` (largest-remainder penny-exact allocation whose shares sum exactly to `amount`).

Codecs:
- Text: `parse`, `parse_bytes`, `parse_with`, `parse_bytes_with`, `parse_exact`, `parse_bytes_exact` accept plain decimal and scientific `e`/`E` notation. `format_into`, `format_fixed_into`, `format_scientific_into`, `to_str` (inline SSO for lengths `<= 23`).
- 16-byte binary wire: `to_le_bytes`, `from_le_bytes`, `write_le_into`, `from_le_slice_exact`; big-endian `to_be_bytes`, `from_be_bytes`, `write_be_into`, `from_be_slice_exact`. Strict reserved-bit and `scale <= 28` validation. Little-endian layout is `[flags_le(4), lo_le(8), hi_le(4)]`, where `flags = (neg << 31) | (scale << 16)` holds the scale in bits `16..23` (matching `rust_decimal::Decimal::serialize()`; note `.NET Decimal.GetBits` orders `[lo, mid, hi, flags]`, so reorder words when interchanging with .NET).
- JSON (`impl std.Json for Decimal`): encodes as a quoted decimal string (`"123.45"`) to preserve precision and scale; decodes quoted strings and unquoted RFC 8259 numbers from raw bytes without `f64` loss; `absent()` fails `std.json.Bad { found: .Missing }`. `to_json_number` / `encode_json_number` emit unquoted JSON numbers.

## Example

```blood show
let price = decimal.Decimal.parse("19.99")?
let qty = decimal.Decimal.parse("3.500")?
let line_total = price.mul_rounded(qty, 2u8, .HalfEven)? // 69.96
let shares = decimal.Decimal.allocate(decimal.Decimal.parse("100.00")?, [1u64, 1u64, 1u64], 2u8)?
// shares == [33.34, 33.33, 33.33], sum == 100.00
```

## Tests

Hermetic unit, boundary, zero-allocation, and BigInt differential tests. Zero heap allocations across arithmetic, rounding, binary wire, and buffer-backed text codecs.

## Limitations

- Fixed 96-bit mantissa and `0..=28` scale; no arbitrary-precision `BigDecimal`.
- Zero is canonicalized non-negative (`-0.00` becomes `0.00`); IEEE-754 signed-zero semantics require tracking sign separately.
- No transcendental functions (`sqrt`, `powf`, `ln`, `exp`, trigonometric ops).
- `to_f64`/`from_f64` are bounded by IEEE-754 53-bit binary significand precision; `to_f64` rounds to nearest, ties to even, without allocating on the heap.
- JSON encodes as a quoted string by default; use the explicit number helpers when unquoted output is required.

## API

Generated with `blood map` and `blood show` from blood 0.0.28. Parameters borrow unless the signature says `mut` or `move`.

<div class="ref-start"></div>

## Structs

<div class="ref-item" id="decimal-Decimal"><a class="ref-name" href="#decimal-Decimal">decimal.Decimal</a><a class="ref-of" href="#of-decimal-Decimal">82 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/decimal/decimal.blood#L60" target="_blank" rel="noopener" title="decimal.Decimal on GitHub">pkg/decimal/decimal.blood ↗</a></div>

```blood sig
pub struct decimal.Decimal
```

A 16-byte exact base-10 decimal value: `(-1)^neg * (hi * 2^64 + lo) * 10^(-scale)`.

Invariants:
- `scale = flags & 0xff` satisfies `0 <= scale <= 28`.
- `(flags & ~SIGN_MASK) == scale` (all reserved bits `8..30` are zero).
- Zero is always non-negative: `(lo == 0 && hi == 0) => (flags & SIGN_MASK) == 0`.

<div class="ref-members" id="of-decimal-Decimal">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="decimal-Decimal-abs" data-of="decimal.Decimal"><a class="ref-name" href="#decimal-Decimal-abs">decimal.Decimal.abs</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/decimal/decimal.blood#L238" target="_blank" rel="noopener" title="decimal.Decimal.abs on GitHub">pkg/decimal/decimal.blood ↗</a></div>

```blood sig
pub fn decimal.Decimal.abs(x: Decimal) -> Decimal
```

Absolute value of `x`, preserving scale (never overflows).

<div class="ref-item" id="decimal-Decimal-add_with" data-of="decimal.Decimal"><a class="ref-name" href="#decimal-Decimal-add_with">decimal.Decimal.add_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/decimal/arith.blood#L763" target="_blank" rel="noopener" title="decimal.Decimal.add_with on GitHub">pkg/decimal/arith.blood ↗</a></div>

```blood sig
pub fn decimal.Decimal.add_with(a: Decimal, b: Decimal, rounding: Rounding) -> Decimal fails { std.Overflow }
```

Exact/checked addition with explicit rounding policy when scale reduction is needed.

<div class="ref-item" id="decimal-Decimal-allocate" data-of="decimal.Decimal"><a class="ref-name" href="#decimal-Decimal-allocate">decimal.Decimal.allocate</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/decimal/arith.blood#L1788" target="_blank" rel="noopener" title="decimal.Decimal.allocate on GitHub">pkg/decimal/arith.blood ↗</a></div>

```blood sig
pub fn decimal.Decimal.allocate(amount: Decimal, weights: [u64], scale: u8) -> Vec<Decimal> fails { InvalidScale, std.Malformed, Inexact, std.Overflow }
```

Penny-exact largest-remainder allocation (Hamilton method): splits `amount` across `weights`
at `scale` decimal places so every share has scale `scale` and `Decimal.sum(shares) == amount`
(after rescaling `amount` to `scale` via `rescale_exact`).
Fails `InvalidScale` if `scale > 28`, `std.Malformed` if `weights` is empty or total weight is 0,
`Inexact` if `amount` has non-zero digits beyond `scale`, and `std.Overflow` on arithmetic overflow.

<div class="ref-item" id="decimal-Decimal-ceil" data-of="decimal.Decimal"><a class="ref-name" href="#decimal-Decimal-ceil">decimal.Decimal.ceil</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/decimal/arith.blood#L1662" target="_blank" rel="noopener" title="decimal.Decimal.ceil on GitHub">pkg/decimal/arith.blood ↗</a></div>

```blood sig
pub fn decimal.Decimal.ceil(x: Decimal) -> Decimal fails { std.Overflow }
```

Smallest integer `>= x` (scale 0).

<div class="ref-item" id="decimal-Decimal-checked_add" data-of="decimal.Decimal"><a class="ref-name" href="#decimal-Decimal-checked_add">decimal.Decimal.checked_add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/decimal/arith.blood#L775" target="_blank" rel="noopener" title="decimal.Decimal.checked_add on GitHub">pkg/decimal/arith.blood ↗</a></div>

```blood sig
pub fn decimal.Decimal.checked_add(a: Decimal, b: Decimal) -> Decimal fails { std.Overflow }
```

Checked addition (banker's rounding `HalfEven` if intermediate scale reduction is needed).

<div class="ref-item" id="decimal-Decimal-checked_div" data-of="decimal.Decimal"><a class="ref-name" href="#decimal-Decimal-checked_div">decimal.Decimal.checked_div</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/decimal/arith.blood#L1491" target="_blank" rel="noopener" title="decimal.Decimal.checked_div on GitHub">pkg/decimal/arith.blood ↗</a></div>

```blood sig
pub fn decimal.Decimal.checked_div(a: Decimal, b: Decimal) -> Decimal fails { std.DivByZero, std.Overflow }
```

Checked division (banker's rounding `HalfEven` at maximum 96-bit / 28-dp precision).

<div class="ref-item" id="decimal-Decimal-checked_mul" data-of="decimal.Decimal"><a class="ref-name" href="#decimal-Decimal-checked_mul">decimal.Decimal.checked_mul</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/decimal/arith.blood#L832" target="_blank" rel="noopener" title="decimal.Decimal.checked_mul on GitHub">pkg/decimal/arith.blood ↗</a></div>

```blood sig
pub fn decimal.Decimal.checked_mul(a: Decimal, b: Decimal) -> Decimal fails { std.Overflow }
```

Checked multiplication (banker's rounding `HalfEven` when scale reduction is needed).

<div class="ref-item" id="decimal-Decimal-checked_rem" data-of="decimal.Decimal"><a class="ref-name" href="#decimal-Decimal-checked_rem">decimal.Decimal.checked_rem</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/decimal/arith.blood#L1591" target="_blank" rel="noopener" title="decimal.Decimal.checked_rem on GitHub">pkg/decimal/arith.blood ↗</a></div>

```blood sig
pub fn decimal.Decimal.checked_rem(a: Decimal, b: Decimal) -> Decimal fails { std.DivByZero }
```

Exact truncated remainder `a - trunc(a / b) * b` at scale `max(a.scale(), b.scale())`.
Never overflows: mathematically guaranteed `|a % b| < min(|a| + eps, |b|) < 2^96 * 10^(-max_scale)`.

<div class="ref-item" id="decimal-Decimal-checked_sub" data-of="decimal.Decimal"><a class="ref-name" href="#decimal-Decimal-checked_sub">decimal.Decimal.checked_sub</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/decimal/arith.blood#L781" target="_blank" rel="noopener" title="decimal.Decimal.checked_sub on GitHub">pkg/decimal/arith.blood ↗</a></div>

```blood sig
pub fn decimal.Decimal.checked_sub(a: Decimal, b: Decimal) -> Decimal fails { std.Overflow }
```

Checked subtraction (banker's rounding `HalfEven` if intermediate scale reduction is needed).

<div class="ref-item" id="decimal-Decimal-clamp" data-of="decimal.Decimal"><a class="ref-name" href="#decimal-Decimal-clamp">decimal.Decimal.clamp</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/decimal/decimal.blood#L515" target="_blank" rel="noopener" title="decimal.Decimal.clamp on GitHub">pkg/decimal/decimal.blood ↗</a></div>

```blood sig
pub fn decimal.Decimal.clamp(x: Decimal, lo: Decimal, hi: Decimal) -> Decimal requires lo.le(hi)
```

<div class="ref-item" id="decimal-Decimal-cmp" data-of="decimal.Decimal"><a class="ref-name" href="#decimal-Decimal-cmp">decimal.Decimal.cmp</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/decimal/decimal.blood#L432" target="_blank" rel="noopener" title="decimal.Decimal.cmp on GitHub">pkg/decimal/decimal.blood ↗</a></div>

```blood sig
pub fn decimal.Decimal.cmp(a: Decimal, b: Decimal) -> Ordering
```

Compares `a` and `b` by numerical value (`1.20 == 1.2`, `0.00 == 0`).

<div class="ref-item" id="decimal-Decimal-div_exact" data-of="decimal.Decimal"><a class="ref-name" href="#decimal-Decimal-div_exact">decimal.Decimal.div_exact</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/decimal/arith.blood#L1498" target="_blank" rel="noopener" title="decimal.Decimal.div_exact on GitHub">pkg/decimal/arith.blood ↗</a></div>

```blood sig
pub fn decimal.Decimal.div_exact(a: Decimal, b: Decimal) -> Decimal fails { std.DivByZero, std.Overflow, Inexact }
```

Exact division that fails `Inexact` if the exact quotient does not terminate within 96 bits
and `scale <= 28`.

<div class="ref-item" id="decimal-Decimal-div_rounded" data-of="decimal.Decimal"><a class="ref-name" href="#decimal-Decimal-div_rounded">decimal.Decimal.div_rounded</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/decimal/arith.blood#L1523" target="_blank" rel="noopener" title="decimal.Decimal.div_rounded on GitHub">pkg/decimal/arith.blood ↗</a></div>

```blood sig
pub fn decimal.Decimal.div_rounded(a: Decimal, b: Decimal, target_scale: u8, rounding: Rounding) -> Decimal fails { InvalidScale, std.DivByZero, std.Overflow }
```

Single-rounding division directly to `target_scale` (`0..=28`), avoiding double-rounding.

<div class="ref-item" id="decimal-Decimal-div_with" data-of="decimal.Decimal"><a class="ref-name" href="#decimal-Decimal-div_with">decimal.Decimal.div_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/decimal/arith.blood#L1471" target="_blank" rel="noopener" title="decimal.Decimal.div_with on GitHub">pkg/decimal/arith.blood ↗</a></div>

```blood sig
pub fn decimal.Decimal.div_with(a: Decimal, b: Decimal, rounding: Rounding) -> Decimal fails { std.DivByZero, std.Overflow }
```

Checked division with explicit rounding policy when the quotient has > 28 fractional digits
or exceeds 96-bit mantissa precision.

<div class="ref-item" id="decimal-Decimal-encode_json_number" data-of="decimal.Decimal"><a class="ref-name" href="#decimal-Decimal-encode_json_number">decimal.Decimal.encode_json_number</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/decimal/codec.blood#L609" target="_blank" rel="noopener" title="decimal.Decimal.encode_json_number on GitHub">pkg/decimal/codec.blood ↗</a></div>

```blood sig
pub fn decimal.Decimal.encode_json_number(x: Decimal) -> str
```

Encodes `x` as an unquoted RFC 8259 JSON number string (`"123.45"` -> `123.45`).

<div class="ref-item" id="decimal-Decimal-exact_eq" data-of="decimal.Decimal"><a class="ref-name" href="#decimal-Decimal-exact_eq">decimal.Decimal.exact_eq</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/decimal/decimal.blood#L225" target="_blank" rel="noopener" title="decimal.Decimal.exact_eq on GitHub">pkg/decimal/decimal.blood ↗</a></div>

```blood sig
pub fn decimal.Decimal.exact_eq(a: Decimal, b: Decimal) -> bool
```

Bit-exact equality: true iff `a` and `b` have identical mantissa, sign, and scale
(`1.20` and `1.2` are numerically `==`, but `exact_eq` returns `false`).

<div class="ref-item" id="decimal-Decimal-floor" data-of="decimal.Decimal"><a class="ref-name" href="#decimal-Decimal-floor">decimal.Decimal.floor</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/decimal/arith.blood#L1656" target="_blank" rel="noopener" title="decimal.Decimal.floor on GitHub">pkg/decimal/arith.blood ↗</a></div>

```blood sig
pub fn decimal.Decimal.floor(x: Decimal) -> Decimal fails { std.Overflow }
```

Largest integer `<= x` (scale 0).

<div class="ref-item" id="decimal-Decimal-format_fixed_into" data-of="decimal.Decimal"><a class="ref-name" href="#decimal-Decimal-format_fixed_into">decimal.Decimal.format_fixed_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/decimal/codec.blood#L145" target="_blank" rel="noopener" title="decimal.Decimal.format_fixed_into on GitHub">pkg/decimal/codec.blood ↗</a></div>

```blood sig
pub fn decimal.Decimal.format_fixed_into(x: Decimal, dp: u8, rounding: Rounding, mut out: [u8]) -> u64 fails { InvalidScale, std.Overflow }
```

Formats `x` rounded or zero-padded to exact `dp` fractional digits (`0..=28`) into `out`
(at most 59 bytes, e.g. `Decimal.MIN` at `dp == 28`). Fails `InvalidScale` if `dp > 28`, or
`std.Overflow` if `out` is too small without partially modifying `out`; zero-padding appends
`'0'` bytes directly without rescaling the 96-bit mantissa.

<div class="ref-item" id="decimal-Decimal-format_into" data-of="decimal.Decimal"><a class="ref-name" href="#decimal-Decimal-format_into">decimal.Decimal.format_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/decimal/codec.blood#L86" target="_blank" rel="noopener" title="decimal.Decimal.format_into on GitHub">pkg/decimal/codec.blood ↗</a></div>

```blood sig
pub fn decimal.Decimal.format_into(x: Decimal, mut out: [u8]) -> u64 fails { std.Overflow }
```

Formats `x` in canonical decimal notation into `out` (at most `Decimal.MAX_STR_LEN` = 31 bytes),
preserving `x.scale()`. Returns the number of bytes written. Fails `std.Overflow` if `out` is
too small without partially modifying `out`.

<div class="ref-item" id="decimal-Decimal-format_scientific_into" data-of="decimal.Decimal"><a class="ref-name" href="#decimal-Decimal-format_scientific_into">decimal.Decimal.format_scientific_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/decimal/codec.blood#L170" target="_blank" rel="noopener" title="decimal.Decimal.format_scientific_into on GitHub">pkg/decimal/codec.blood ↗</a></div>

```blood sig
pub fn decimal.Decimal.format_scientific_into(x: Decimal, mut out: [u8]) -> u64 fails { std.Overflow }
```

Formats `x` in normalized scientific notation (`"1.2345e2"`, `"-5e-3"`, `"0e0"`) into `out`.

<div class="ref-item" id="decimal-Decimal-fract" data-of="decimal.Decimal"><a class="ref-name" href="#decimal-Decimal-fract">decimal.Decimal.fract</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/decimal/decimal.blood#L394" target="_blank" rel="noopener" title="decimal.Decimal.fract on GitHub">pkg/decimal/decimal.blood ↗</a></div>

```blood sig
pub fn decimal.Decimal.fract(x: Decimal) -> Decimal
```

Fractional part of `x` (`x - x.trunc()`), keeping sign and scale (canonical zero if integer).

<div class="ref-item" id="decimal-Decimal-from_be_bytes" data-of="decimal.Decimal"><a class="ref-name" href="#decimal-Decimal-from_be_bytes">decimal.Decimal.from_be_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/decimal/codec.blood#L538" target="_blank" rel="noopener" title="decimal.Decimal.from_be_bytes on GitHub">pkg/decimal/codec.blood ↗</a></div>

```blood sig
pub fn decimal.Decimal.from_be_bytes(bytes: [u8; 16]) -> Decimal fails { std.Malformed }
```

Decodes a 16-byte big-endian binary `Decimal` with strict flag and scale validation.

<div class="ref-item" id="decimal-Decimal-from_be_slice_exact" data-of="decimal.Decimal"><a class="ref-name" href="#decimal-Decimal-from_be_slice_exact">decimal.Decimal.from_be_slice_exact</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/decimal/codec.blood#L560" target="_blank" rel="noopener" title="decimal.Decimal.from_be_slice_exact on GitHub">pkg/decimal/codec.blood ↗</a></div>

```blood sig
pub fn decimal.Decimal.from_be_slice_exact(bytes: [u8]) -> Decimal fails { std.Malformed }
```

Decodes an exact 16-byte big-endian slice. Fails `std.Malformed` if length != 16 or invalid.

<div class="ref-item" id="decimal-Decimal-from_f64" data-of="decimal.Decimal"><a class="ref-name" href="#decimal-Decimal-from_f64">decimal.Decimal.from_f64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/decimal/decimal.blood#L157" target="_blank" rel="noopener" title="decimal.Decimal.from_f64 on GitHub">pkg/decimal/decimal.blood ↗</a></div>

```blood sig
pub fn decimal.Decimal.from_f64(v: f64) -> Decimal fails { std.Malformed, std.Overflow }
```

Converts a finite `f64` via its shortest exact decimal representation (matching `std.json.put_f64`),
rounding excess fractional digits via `Decimal.parse_bytes` (`Rounding.HalfEven`, so finite values
with magnitude `<= 5e-29` round to zero (`.is_zero()`) instead of failing `std.Overflow`).
Fails `std.Malformed` for NaN/Infinity and `std.Overflow` when magnitude exceeds `Decimal` range.

<div class="ref-item" id="decimal-Decimal-from_i64" data-of="decimal.Decimal"><a class="ref-name" href="#decimal-Decimal-from_i64">decimal.Decimal.from_i64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/decimal/decimal.blood#L98" target="_blank" rel="noopener" title="decimal.Decimal.from_i64 on GitHub">pkg/decimal/decimal.blood ↗</a></div>

```blood sig
pub fn decimal.Decimal.from_i64(v: i64) -> Decimal
```

Constructs a scale-0 `Decimal` from a signed 64-bit integer.

<div class="ref-item" id="decimal-Decimal-from_i64_scale" data-of="decimal.Decimal"><a class="ref-name" href="#decimal-Decimal-from_i64_scale">decimal.Decimal.from_i64_scale</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/decimal/decimal.blood#L111" target="_blank" rel="noopener" title="decimal.Decimal.from_i64_scale on GitHub">pkg/decimal/decimal.blood ↗</a></div>

```blood sig
pub fn decimal.Decimal.from_i64_scale(mantissa: i64, scale: u8) -> Decimal fails { InvalidScale }
```

Constructs `mantissa * 10^(-scale)`. Fails `InvalidScale` if `scale > 28`.

<div class="ref-item" id="decimal-Decimal-from_le_bytes" data-of="decimal.Decimal"><a class="ref-name" href="#decimal-Decimal-from_le_bytes">decimal.Decimal.from_le_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/decimal/codec.blood#L523" target="_blank" rel="noopener" title="decimal.Decimal.from_le_bytes on GitHub">pkg/decimal/codec.blood ↗</a></div>

```blood sig
pub fn decimal.Decimal.from_le_bytes(bytes: [u8; 16]) -> Decimal fails { std.Malformed }
```

Decodes a 16-byte little-endian binary `Decimal`.
Strictly validates reserved flag bits (`bits 0..15` and `24..30` must be 0) and `scale <= 28`,
failing `std.Malformed` on invalid bytes. Canonicalizes `-0` to non-negative zero.

<div class="ref-item" id="decimal-Decimal-from_le_slice_exact" data-of="decimal.Decimal"><a class="ref-name" href="#decimal-Decimal-from_le_slice_exact">decimal.Decimal.from_le_slice_exact</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/decimal/codec.blood#L552" target="_blank" rel="noopener" title="decimal.Decimal.from_le_slice_exact on GitHub">pkg/decimal/codec.blood ↗</a></div>

```blood sig
pub fn decimal.Decimal.from_le_slice_exact(bytes: [u8]) -> Decimal fails { std.Malformed }
```

Decodes an exact 16-byte little-endian slice. Fails `std.Malformed` if length != 16 or invalid.

<div class="ref-item" id="decimal-Decimal-from_parts" data-of="decimal.Decimal"><a class="ref-name" href="#decimal-Decimal-from_parts">decimal.Decimal.from_parts</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/decimal/decimal.blood#L129" target="_blank" rel="noopener" title="decimal.Decimal.from_parts on GitHub">pkg/decimal/decimal.blood ↗</a></div>

```blood sig
pub fn decimal.Decimal.from_parts(lo: u64, hi: u32, negative: bool, scale: u8) -> Decimal fails { InvalidScale }
```

Constructs `(-1)^negative * (hi * 2^64 + lo) * 10^(-scale)`.
Canonicalizes zero to non-negative while keeping `scale`.

<div class="ref-item" id="decimal-Decimal-from_parts_u32" data-of="decimal.Decimal"><a class="ref-name" href="#decimal-Decimal-from_parts_u32">decimal.Decimal.from_parts_u32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/decimal/decimal.blood#L139" target="_blank" rel="noopener" title="decimal.Decimal.from_parts_u32 on GitHub">pkg/decimal/decimal.blood ↗</a></div>

```blood sig
pub fn decimal.Decimal.from_parts_u32(lo: u32, mid: u32, hi: u32, negative: bool, scale: u8) -> Decimal fails { InvalidScale }
```

Constructs `(-1)^negative * (hi * 2^64 + mid * 2^32 + lo) * 10^(-scale)` from three `u32` words
(matching .NET / `rust_decimal` part ordering).

<div class="ref-item" id="decimal-Decimal-from_u128_scale" data-of="decimal.Decimal"><a class="ref-name" href="#decimal-Decimal-from_u128_scale">decimal.Decimal.from_u128_scale</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/decimal/decimal.blood#L146" target="_blank" rel="noopener" title="decimal.Decimal.from_u128_scale on GitHub">pkg/decimal/decimal.blood ↗</a></div>

```blood sig
pub fn decimal.Decimal.from_u128_scale(mantissa_lo: u64, mantissa_hi: u64, negative: bool, scale: u8) -> Decimal fails { InvalidScale, std.Overflow }
```

Constructs from a 128-bit unsigned mantissa `(hi * 2^64 + lo)`, sign, and `scale`.
Fails `InvalidScale` if `scale > 28` and `std.Overflow` if `mantissa_hi > u32.MAX`.

<div class="ref-item" id="decimal-Decimal-from_u64" data-of="decimal.Decimal"><a class="ref-name" href="#decimal-Decimal-from_u64">decimal.Decimal.from_u64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/decimal/decimal.blood#L105" target="_blank" rel="noopener" title="decimal.Decimal.from_u64 on GitHub">pkg/decimal/decimal.blood ↗</a></div>

```blood sig
pub fn decimal.Decimal.from_u64(v: u64) -> Decimal
```

Constructs a scale-0 `Decimal` from an unsigned 64-bit integer.

<div class="ref-item" id="decimal-Decimal-from_u64_scale" data-of="decimal.Decimal"><a class="ref-name" href="#decimal-Decimal-from_u64_scale">decimal.Decimal.from_u64_scale</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/decimal/decimal.blood#L120" target="_blank" rel="noopener" title="decimal.Decimal.from_u64_scale on GitHub">pkg/decimal/decimal.blood ↗</a></div>

```blood sig
pub fn decimal.Decimal.from_u64_scale(mantissa: u64, scale: u8) -> Decimal fails { InvalidScale }
```

Constructs `mantissa * 10^(-scale)` from an unsigned 64-bit mantissa.

<div class="ref-item" id="decimal-Decimal-ge" data-of="decimal.Decimal"><a class="ref-name" href="#decimal-Decimal-ge">decimal.Decimal.ge</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/decimal/decimal.blood#L506" target="_blank" rel="noopener" title="decimal.Decimal.ge on GitHub">pkg/decimal/decimal.blood ↗</a></div>

```blood sig
pub fn decimal.Decimal.ge(a: Decimal, b: Decimal) -> bool
```

<div class="ref-item" id="decimal-Decimal-gt" data-of="decimal.Decimal"><a class="ref-name" href="#decimal-Decimal-gt">decimal.Decimal.gt</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/decimal/decimal.blood#L503" target="_blank" rel="noopener" title="decimal.Decimal.gt on GitHub">pkg/decimal/decimal.blood ↗</a></div>

```blood sig
pub fn decimal.Decimal.gt(a: Decimal, b: Decimal) -> bool
```

<div class="ref-item" id="decimal-Decimal-is_integer" data-of="decimal.Decimal"><a class="ref-name" href="#decimal-Decimal-is_integer">decimal.Decimal.is_integer</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/decimal/decimal.blood#L215" target="_blank" rel="noopener" title="decimal.Decimal.is_integer on GitHub">pkg/decimal/decimal.blood ↗</a></div>

```blood sig
pub fn decimal.Decimal.is_integer(x: Decimal) -> bool
```

True iff `x` has no non-zero fractional digits.

<div class="ref-item" id="decimal-Decimal-is_negative" data-of="decimal.Decimal"><a class="ref-name" href="#decimal-Decimal-is_negative">decimal.Decimal.is_negative</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/decimal/decimal.blood#L197" target="_blank" rel="noopener" title="decimal.Decimal.is_negative on GitHub">pkg/decimal/decimal.blood ↗</a></div>

```blood sig
pub fn decimal.Decimal.is_negative(x: Decimal) -> bool
```

True iff `x < 0` (strictly negative; zero is never negative).

<div class="ref-item" id="decimal-Decimal-is_positive" data-of="decimal.Decimal"><a class="ref-name" href="#decimal-Decimal-is_positive">decimal.Decimal.is_positive</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/decimal/decimal.blood#L203" target="_blank" rel="noopener" title="decimal.Decimal.is_positive on GitHub">pkg/decimal/decimal.blood ↗</a></div>

```blood sig
pub fn decimal.Decimal.is_positive(x: Decimal) -> bool
```

True iff `x > 0` (strictly positive).

<div class="ref-item" id="decimal-Decimal-is_zero" data-of="decimal.Decimal"><a class="ref-name" href="#decimal-Decimal-is_zero">decimal.Decimal.is_zero</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/decimal/decimal.blood#L191" target="_blank" rel="noopener" title="decimal.Decimal.is_zero on GitHub">pkg/decimal/decimal.blood ↗</a></div>

```blood sig
pub fn decimal.Decimal.is_zero(x: Decimal) -> bool
```

True iff `x == 0` (at any scale).

<div class="ref-item" id="decimal-Decimal-le" data-of="decimal.Decimal"><a class="ref-name" href="#decimal-Decimal-le">decimal.Decimal.le</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/decimal/decimal.blood#L500" target="_blank" rel="noopener" title="decimal.Decimal.le on GitHub">pkg/decimal/decimal.blood ↗</a></div>

```blood sig
pub fn decimal.Decimal.le(a: Decimal, b: Decimal) -> bool
```

<div class="ref-item" id="decimal-Decimal-lt" data-of="decimal.Decimal"><a class="ref-name" href="#decimal-Decimal-lt">decimal.Decimal.lt</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/decimal/decimal.blood#L497" target="_blank" rel="noopener" title="decimal.Decimal.lt on GitHub">pkg/decimal/decimal.blood ↗</a></div>

```blood sig
pub fn decimal.Decimal.lt(a: Decimal, b: Decimal) -> bool
```

<div class="ref-item" id="decimal-Decimal-mantissa_hi" data-of="decimal.Decimal"><a class="ref-name" href="#decimal-Decimal-mantissa_hi">decimal.Decimal.mantissa_hi</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/decimal/decimal.blood#L181" target="_blank" rel="noopener" title="decimal.Decimal.mantissa_hi on GitHub">pkg/decimal/decimal.blood ↗</a></div>

```blood sig
pub fn decimal.Decimal.mantissa_hi(x: Decimal) -> u32
```

High 32 bits (bits `64..96`) of the unsigned 96-bit mantissa.

<div class="ref-item" id="decimal-Decimal-mantissa_lo" data-of="decimal.Decimal"><a class="ref-name" href="#decimal-Decimal-mantissa_lo">decimal.Decimal.mantissa_lo</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/decimal/decimal.blood#L177" target="_blank" rel="noopener" title="decimal.Decimal.mantissa_lo on GitHub">pkg/decimal/decimal.blood ↗</a></div>

```blood sig
pub fn decimal.Decimal.mantissa_lo(x: Decimal) -> u64
```

Low 64 bits of the unsigned 96-bit mantissa.

<div class="ref-item" id="decimal-Decimal-max" data-of="decimal.Decimal"><a class="ref-name" href="#decimal-Decimal-max">decimal.Decimal.max</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/decimal/decimal.blood#L512" target="_blank" rel="noopener" title="decimal.Decimal.max on GitHub">pkg/decimal/decimal.blood ↗</a></div>

```blood sig
pub fn decimal.Decimal.max(a: Decimal, b: Decimal) -> Decimal
```

<div class="ref-item" id="decimal-Decimal-min" data-of="decimal.Decimal"><a class="ref-name" href="#decimal-Decimal-min">decimal.Decimal.min</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/decimal/decimal.blood#L509" target="_blank" rel="noopener" title="decimal.Decimal.min on GitHub">pkg/decimal/decimal.blood ↗</a></div>

```blood sig
pub fn decimal.Decimal.min(a: Decimal, b: Decimal) -> Decimal
```

<div class="ref-item" id="decimal-Decimal-mul_rounded" data-of="decimal.Decimal"><a class="ref-name" href="#decimal-Decimal-mul_rounded">decimal.Decimal.mul_rounded</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/decimal/arith.blood#L845" target="_blank" rel="noopener" title="decimal.Decimal.mul_rounded on GitHub">pkg/decimal/arith.blood ↗</a></div>

```blood sig
pub fn decimal.Decimal.mul_rounded(a: Decimal, b: Decimal, target_scale: u8, rounding: Rounding) -> Decimal fails { InvalidScale, std.Overflow }
```

Single-rounding multiplication directly to `target_scale` (`0..=28`), avoiding double-rounding.

<div class="ref-item" id="decimal-Decimal-mul_with" data-of="decimal.Decimal"><a class="ref-name" href="#decimal-Decimal-mul_with">decimal.Decimal.mul_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/decimal/arith.blood#L813" target="_blank" rel="noopener" title="decimal.Decimal.mul_with on GitHub">pkg/decimal/arith.blood ↗</a></div>

```blood sig
pub fn decimal.Decimal.mul_with(a: Decimal, b: Decimal, rounding: Rounding) -> Decimal fails { std.Overflow }
```

Checked multiplication with explicit rounding policy when scale > 28 or mantissa > 96 bits.

<div class="ref-item" id="decimal-Decimal-neg" data-of="decimal.Decimal"><a class="ref-name" href="#decimal-Decimal-neg">decimal.Decimal.neg</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/decimal/decimal.blood#L231" target="_blank" rel="noopener" title="decimal.Decimal.neg on GitHub">pkg/decimal/decimal.blood ↗</a></div>

```blood sig
pub fn decimal.Decimal.neg(x: Decimal) -> Decimal
```

Negates `x` while preserving scale (`neg(0.00) == 0.00`, never overflows).

<div class="ref-item" id="decimal-Decimal-normalize" data-of="decimal.Decimal"><a class="ref-name" href="#decimal-Decimal-normalize">decimal.Decimal.normalize</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/decimal/decimal.blood#L369" target="_blank" rel="noopener" title="decimal.Decimal.normalize on GitHub">pkg/decimal/decimal.blood ↗</a></div>

```blood sig
pub fn decimal.Decimal.normalize(x: Decimal) -> Decimal
```

Strips all trailing fractional zeros (`1.2500 -> 1.25`, `0.00 -> 0`).

<div class="ref-item" id="decimal-Decimal-one" data-of="decimal.Decimal"><a class="ref-name" href="#decimal-Decimal-one">decimal.Decimal.one</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/decimal/decimal.blood#L94" target="_blank" rel="noopener" title="decimal.Decimal.one on GitHub">pkg/decimal/decimal.blood ↗</a></div>

```blood sig
pub fn decimal.Decimal.one() -> Decimal
```

<div class="ref-item" id="decimal-Decimal-parse" data-of="decimal.Decimal"><a class="ref-name" href="#decimal-Decimal-parse">decimal.Decimal.parse</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/decimal/codec.blood#L480" target="_blank" rel="noopener" title="decimal.Decimal.parse on GitHub">pkg/decimal/codec.blood ↗</a></div>

```blood sig
pub fn decimal.Decimal.parse(s: str) -> Decimal fails { std.Malformed, std.Overflow }
```

Parses a `str` as a decimal (plain or scientific notation) using `HalfEven` for excess precision.

<div class="ref-item" id="decimal-Decimal-parse_bytes" data-of="decimal.Decimal"><a class="ref-name" href="#decimal-Decimal-parse_bytes">decimal.Decimal.parse_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/decimal/codec.blood#L474" target="_blank" rel="noopener" title="decimal.Decimal.parse_bytes on GitHub">pkg/decimal/codec.blood ↗</a></div>

```blood sig
pub fn decimal.Decimal.parse_bytes(src: [u8]) -> Decimal fails { std.Malformed, std.Overflow }
```

Parses ASCII bytes as a decimal (plain or scientific notation) using banker's rounding (`HalfEven`)
on excess fractional digits.

<div class="ref-item" id="decimal-Decimal-parse_bytes_exact" data-of="decimal.Decimal"><a class="ref-name" href="#decimal-Decimal-parse_bytes_exact">decimal.Decimal.parse_bytes_exact</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/decimal/codec.blood#L493" target="_blank" rel="noopener" title="decimal.Decimal.parse_bytes_exact on GitHub">pkg/decimal/codec.blood ↗</a></div>

```blood sig
pub fn decimal.Decimal.parse_bytes_exact(src: [u8]) -> Decimal fails { std.Malformed, std.Overflow, Inexact }
```

Parses ASCII bytes strictly without rounding: fails `Inexact` if any non-zero fractional digit
would be lost past 96 bits or scale 28.

<div class="ref-item" id="decimal-Decimal-parse_bytes_with" data-of="decimal.Decimal"><a class="ref-name" href="#decimal-Decimal-parse_bytes_with">decimal.Decimal.parse_bytes_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/decimal/codec.blood#L459" target="_blank" rel="noopener" title="decimal.Decimal.parse_bytes_with on GitHub">pkg/decimal/codec.blood ↗</a></div>

```blood sig
pub fn decimal.Decimal.parse_bytes_with(src: [u8], rounding: Rounding) -> Decimal fails { std.Malformed, std.Overflow }
```

Parses ASCII bytes as a decimal (plain or scientific notation), rounding excess fractional
digits beyond 96-bit / 28-dp precision using `rounding`.

<div class="ref-item" id="decimal-Decimal-parse_exact" data-of="decimal.Decimal"><a class="ref-name" href="#decimal-Decimal-parse_exact">decimal.Decimal.parse_exact</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/decimal/codec.blood#L502" target="_blank" rel="noopener" title="decimal.Decimal.parse_exact on GitHub">pkg/decimal/codec.blood ↗</a></div>

```blood sig
pub fn decimal.Decimal.parse_exact(s: str) -> Decimal fails { std.Malformed, std.Overflow, Inexact }
```

Parses a `str` strictly without rounding: fails `Inexact` on any precision loss.

<div class="ref-item" id="decimal-Decimal-parse_with" data-of="decimal.Decimal"><a class="ref-name" href="#decimal-Decimal-parse_with">decimal.Decimal.parse_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/decimal/codec.blood#L486" target="_blank" rel="noopener" title="decimal.Decimal.parse_with on GitHub">pkg/decimal/codec.blood ↗</a></div>

```blood sig
pub fn decimal.Decimal.parse_with(s: str, rounding: Rounding) -> Decimal fails { std.Malformed, std.Overflow }
```

Parses a `str` with explicit rounding mode for excess fractional digits.

<div class="ref-item" id="decimal-Decimal-quantize" data-of="decimal.Decimal"><a class="ref-name" href="#decimal-Decimal-quantize">decimal.Decimal.quantize</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/decimal/arith.blood#L1699" target="_blank" rel="noopener" title="decimal.Decimal.quantize on GitHub">pkg/decimal/arith.blood ↗</a></div>

```blood sig
pub fn decimal.Decimal.quantize(x: Decimal, template: Decimal, rounding: Rounding) -> Decimal fails { std.Overflow }
```

Rescales `x` to match `template.scale()` using `rounding` (e.g. `x.quantize(Decimal.parse("0.01")?, .HalfEven)`).

<div class="ref-item" id="decimal-Decimal-rescale" data-of="decimal.Decimal"><a class="ref-name" href="#decimal-Decimal-rescale">decimal.Decimal.rescale</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/decimal/arith.blood#L1669" target="_blank" rel="noopener" title="decimal.Decimal.rescale on GitHub">pkg/decimal/arith.blood ↗</a></div>

```blood sig
pub fn decimal.Decimal.rescale(x: Decimal, target_scale: u8, rounding: Rounding) -> Decimal fails { InvalidScale, std.Overflow }
```

Rescales `x` to have exact scale `target_scale` (`0..=28`).
Pads trailing zeros when `target_scale > x.scale()`, or rounds with `rounding` when smaller.

<div class="ref-item" id="decimal-Decimal-rescale_exact" data-of="decimal.Decimal"><a class="ref-name" href="#decimal-Decimal-rescale_exact">decimal.Decimal.rescale_exact</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/decimal/arith.blood#L1686" target="_blank" rel="noopener" title="decimal.Decimal.rescale_exact on GitHub">pkg/decimal/arith.blood ↗</a></div>

```blood sig
pub fn decimal.Decimal.rescale_exact(x: Decimal, target_scale: u8) -> Decimal fails { InvalidScale, std.Overflow, Inexact }
```

Exact rescale: sets `x`'s scale to `target_scale` without rounding.
Fails `Inexact` if reducing scale would discard any non-zero digit.

<div class="ref-item" id="decimal-Decimal-round" data-of="decimal.Decimal"><a class="ref-name" href="#decimal-Decimal-round">decimal.Decimal.round</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/decimal/arith.blood#L1650" target="_blank" rel="noopener" title="decimal.Decimal.round on GitHub">pkg/decimal/arith.blood ↗</a></div>

```blood sig
pub fn decimal.Decimal.round(x: Decimal) -> Decimal fails { std.Overflow }
```

Rounds `x` to an integer (0 decimal places) with banker's rounding (`HalfEven`).

<div class="ref-item" id="decimal-Decimal-round_dp" data-of="decimal.Decimal"><a class="ref-name" href="#decimal-Decimal-round_dp">decimal.Decimal.round_dp</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/decimal/arith.blood#L1644" target="_blank" rel="noopener" title="decimal.Decimal.round_dp on GitHub">pkg/decimal/arith.blood ↗</a></div>

```blood sig
pub fn decimal.Decimal.round_dp(x: Decimal, dp: u8) -> Decimal fails { std.Overflow }
```

Rounds `x` to `dp` decimal places with banker's rounding (`HalfEven`).

<div class="ref-item" id="decimal-Decimal-round_dp_with" data-of="decimal.Decimal"><a class="ref-name" href="#decimal-Decimal-round_dp_with">decimal.Decimal.round_dp_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/decimal/arith.blood#L1630" target="_blank" rel="noopener" title="decimal.Decimal.round_dp_with on GitHub">pkg/decimal/arith.blood ↗</a></div>

```blood sig
pub fn decimal.Decimal.round_dp_with(x: Decimal, dp: u8, rounding: Rounding) -> Decimal fails { std.Overflow }
```

Rounds `x` to at most `dp` fractional decimal places using `rounding`.
If `x.scale() <= dp`, returns `x` unchanged. `std.Overflow` is kept in the signature (and
forwarded by `round_dp`, `round`, `floor`, and `ceil`), though when `x.scale() > dp`
dividing by at least 10 guarantees `floor((2^96 - 1) / 10) + 1 < 2^96`, so overflow is
unreachable.

<div class="ref-item" id="decimal-Decimal-saturating_add" data-of="decimal.Decimal"><a class="ref-name" href="#decimal-Decimal-saturating_add">decimal.Decimal.saturating_add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/decimal/arith.blood#L786" target="_blank" rel="noopener" title="decimal.Decimal.saturating_add on GitHub">pkg/decimal/arith.blood ↗</a></div>

```blood sig
pub fn decimal.Decimal.saturating_add(a: Decimal, b: Decimal) -> Decimal
```

Saturating addition (clamps to `Decimal.MIN` / `Decimal.MAX` on overflow).

<div class="ref-item" id="decimal-Decimal-saturating_mul" data-of="decimal.Decimal"><a class="ref-name" href="#decimal-Decimal-saturating_mul">decimal.Decimal.saturating_mul</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/decimal/arith.blood#L837" target="_blank" rel="noopener" title="decimal.Decimal.saturating_mul on GitHub">pkg/decimal/arith.blood ↗</a></div>

```blood sig
pub fn decimal.Decimal.saturating_mul(a: Decimal, b: Decimal) -> Decimal
```

Saturating multiplication (clamps to `Decimal.MIN` / `Decimal.MAX` on overflow).

<div class="ref-item" id="decimal-Decimal-saturating_sub" data-of="decimal.Decimal"><a class="ref-name" href="#decimal-Decimal-saturating_sub">decimal.Decimal.saturating_sub</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/decimal/arith.blood#L793" target="_blank" rel="noopener" title="decimal.Decimal.saturating_sub on GitHub">pkg/decimal/arith.blood ↗</a></div>

```blood sig
pub fn decimal.Decimal.saturating_sub(a: Decimal, b: Decimal) -> Decimal
```

Saturating subtraction (clamps to `Decimal.MIN` / `Decimal.MAX` on overflow).

<div class="ref-item" id="decimal-Decimal-scale" data-of="decimal.Decimal"><a class="ref-name" href="#decimal-Decimal-scale">decimal.Decimal.scale</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/decimal/decimal.blood#L171" target="_blank" rel="noopener" title="decimal.Decimal.scale on GitHub">pkg/decimal/decimal.blood ↗</a></div>

```blood sig
pub fn decimal.Decimal.scale(x: Decimal) -> u8
```

Number of fractional decimal digits (`0..=28`).

<div class="ref-item" id="decimal-Decimal-signum" data-of="decimal.Decimal"><a class="ref-name" href="#decimal-Decimal-signum">decimal.Decimal.signum</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/decimal/decimal.blood#L209" target="_blank" rel="noopener" title="decimal.Decimal.signum on GitHub">pkg/decimal/decimal.blood ↗</a></div>

```blood sig
pub fn decimal.Decimal.signum(x: Decimal) -> i8
```

Returns `-1i8` for negative, `0i8` for zero, and `1i8` for positive.

<div class="ref-item" id="decimal-Decimal-sub_with" data-of="decimal.Decimal"><a class="ref-name" href="#decimal-Decimal-sub_with">decimal.Decimal.sub_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/decimal/arith.blood#L769" target="_blank" rel="noopener" title="decimal.Decimal.sub_with on GitHub">pkg/decimal/arith.blood ↗</a></div>

```blood sig
pub fn decimal.Decimal.sub_with(a: Decimal, b: Decimal, rounding: Rounding) -> Decimal fails { std.Overflow }
```

Exact/checked subtraction with explicit rounding policy when scale reduction is needed.

<div class="ref-item" id="decimal-Decimal-sum" data-of="decimal.Decimal"><a class="ref-name" href="#decimal-Decimal-sum">decimal.Decimal.sum</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/decimal/arith.blood#L1710" target="_blank" rel="noopener" title="decimal.Decimal.sum on GitHub">pkg/decimal/arith.blood ↗</a></div>

```blood sig
pub fn decimal.Decimal.sum(xs: [Decimal]) -> Decimal fails { std.Overflow }
```

Sums `xs` with a fast homogeneous-scale accumulator when all items share the same scale.

<div class="ref-item" id="decimal-Decimal-to_be_bytes" data-of="decimal.Decimal"><a class="ref-name" href="#decimal-Decimal-to_be_bytes">decimal.Decimal.to_be_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/decimal/codec.blood#L530" target="_blank" rel="noopener" title="decimal.Decimal.to_be_bytes on GitHub">pkg/decimal/codec.blood ↗</a></div>

```blood sig
pub fn decimal.Decimal.to_be_bytes(x: Decimal) -> [u8; 16]
```

Encodes `x` into a 16-byte big-endian binary representation:
`[flags_be(4), hi_be(4), lo_be(8)]` where `flags = (neg << 31) | (scale << 16)`.

<div class="ref-item" id="decimal-Decimal-to_f64" data-of="decimal.Decimal"><a class="ref-name" href="#decimal-Decimal-to_f64">decimal.Decimal.to_f64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/decimal/decimal.blood#L326" target="_blank" rel="noopener" title="decimal.Decimal.to_f64 on GitHub">pkg/decimal/decimal.blood ↗</a></div>

```blood sig
pub fn decimal.Decimal.to_f64(x: Decimal) -> f64
```

Converts `x` to the correctly rounded (0.5-ULP exact IEEE-754 ties-to-even) `f64` with zero
heap allocation.

<div class="ref-item" id="decimal-Decimal-to_i64_trunc" data-of="decimal.Decimal"><a class="ref-name" href="#decimal-Decimal-to_i64_trunc">decimal.Decimal.to_i64_trunc</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/decimal/decimal.blood#L253" target="_blank" rel="noopener" title="decimal.Decimal.to_i64_trunc on GitHub">pkg/decimal/decimal.blood ↗</a></div>

```blood sig
pub fn decimal.Decimal.to_i64_trunc(x: Decimal) -> i64 fails { std.Overflow }
```

Truncates `x` toward zero to an integer `i64`. Fails `std.Overflow` if outside `i64` range.

<div class="ref-item" id="decimal-Decimal-to_json_number" data-of="decimal.Decimal"><a class="ref-name" href="#decimal-Decimal-to_json_number">decimal.Decimal.to_json_number</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/decimal/codec.blood#L600" target="_blank" rel="noopener" title="decimal.Decimal.to_json_number on GitHub">pkg/decimal/codec.blood ↗</a></div>

```blood sig
pub fn decimal.Decimal.to_json_number(x: Decimal, mut out: [u8], mut at: u64)
```

Writes `x` as an unquoted RFC 8259 JSON number (`123.45`) into `out` at `at` following the
`std.Json.to_json` sizing contract (always advances `at`, saturating at `u64.MAX`).

<div class="ref-item" id="decimal-Decimal-to_le_bytes" data-of="decimal.Decimal"><a class="ref-name" href="#decimal-Decimal-to_le_bytes">decimal.Decimal.to_le_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/decimal/codec.blood#L513" target="_blank" rel="noopener" title="decimal.Decimal.to_le_bytes on GitHub">pkg/decimal/codec.blood ↗</a></div>

```blood sig
pub fn decimal.Decimal.to_le_bytes(x: Decimal) -> [u8; 16]
```

Encodes `x` into a 16-byte little-endian binary representation matching
`rust_decimal::Decimal::serialize()`:
`[flags_le(4), lo_le(8), hi_le(4)]` where `flags = (neg << 31) | (scale << 16)`.
Note: .NET `Decimal.GetBits` orders `[lo, mid, hi, flags]`; reorder words when interchanging with .NET.

<div class="ref-item" id="decimal-Decimal-to_parts" data-of="decimal.Decimal"><a class="ref-name" href="#decimal-Decimal-to_parts">decimal.Decimal.to_parts</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/decimal/decimal.blood#L185" target="_blank" rel="noopener" title="decimal.Decimal.to_parts on GitHub">pkg/decimal/decimal.blood ↗</a></div>

```blood sig
pub fn decimal.Decimal.to_parts(x: Decimal) -> (u64, u32, bool, u8)
```

Unpacks `(mantissa_lo, mantissa_hi, is_negative, scale)`.

<div class="ref-item" id="decimal-Decimal-to_str" data-of="decimal.Decimal"><a class="ref-name" href="#decimal-Decimal-to_str">decimal.Decimal.to_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/decimal/codec.blood#L211" target="_blank" rel="noopener" title="decimal.Decimal.to_str on GitHub">pkg/decimal/codec.blood ↗</a></div>

```blood sig
pub fn decimal.Decimal.to_str(x: Decimal) -> str
```

Formats `x` as an owned `str` (inline SSO with zero heap allocation for lengths `<= 23`).

<div class="ref-item" id="decimal-Decimal-to_u64_trunc" data-of="decimal.Decimal"><a class="ref-name" href="#decimal-Decimal-to_u64_trunc">decimal.Decimal.to_u64_trunc</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/decimal/decimal.blood#L266" target="_blank" rel="noopener" title="decimal.Decimal.to_u64_trunc on GitHub">pkg/decimal/decimal.blood ↗</a></div>

```blood sig
pub fn decimal.Decimal.to_u64_trunc(x: Decimal) -> u64 fails { std.Overflow }
```

Truncates `x` toward zero to an unsigned `u64`. Fails `std.Overflow` if `< 0` (after truncation)
or `> u64.MAX`.

<div class="ref-item" id="decimal-Decimal-trunc" data-of="decimal.Decimal"><a class="ref-name" href="#decimal-Decimal-trunc">decimal.Decimal.trunc</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/decimal/decimal.blood#L388" target="_blank" rel="noopener" title="decimal.Decimal.trunc on GitHub">pkg/decimal/decimal.blood ↗</a></div>

```blood sig
pub fn decimal.Decimal.trunc(x: Decimal) -> Decimal
```

Truncates `x` toward zero to an integer (scale 0).

<div class="ref-item" id="decimal-Decimal-trunc_dp" data-of="decimal.Decimal"><a class="ref-name" href="#decimal-Decimal-trunc_dp">decimal.Decimal.trunc_dp</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/decimal/decimal.blood#L377" target="_blank" rel="noopener" title="decimal.Decimal.trunc_dp on GitHub">pkg/decimal/decimal.blood ↗</a></div>

```blood sig
pub fn decimal.Decimal.trunc_dp(x: Decimal, dp: u8) -> Decimal
```

Truncates fractional digits beyond `dp` toward zero (scale becomes `min(x.scale(), dp)`).

<div class="ref-item" id="decimal-Decimal-write_be_into" data-of="decimal.Decimal"><a class="ref-name" href="#decimal-Decimal-write_be_into">decimal.Decimal.write_be_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/decimal/codec.blood#L581" target="_blank" rel="noopener" title="decimal.Decimal.write_be_into on GitHub">pkg/decimal/codec.blood ↗</a></div>

```blood sig
pub fn decimal.Decimal.write_be_into(x: Decimal, mut out: [u8]) -> u64 fails { std.Overflow }
```

Writes 16 big-endian bytes into `out[0..16]`, returning `16`. Fails `std.Overflow` if too small.

<div class="ref-item" id="decimal-Decimal-write_le_into" data-of="decimal.Decimal"><a class="ref-name" href="#decimal-Decimal-write_le_into">decimal.Decimal.write_le_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/decimal/codec.blood#L569" target="_blank" rel="noopener" title="decimal.Decimal.write_le_into on GitHub">pkg/decimal/codec.blood ↗</a></div>

```blood sig
pub fn decimal.Decimal.write_le_into(x: Decimal, mut out: [u8]) -> u64 fails { std.Overflow }
```

Writes 16 little-endian bytes into `out[0..16]`, returning `16`. Fails `std.Overflow` if too small.

<div class="ref-item" id="decimal-Decimal-zero" data-of="decimal.Decimal"><a class="ref-name" href="#decimal-Decimal-zero">decimal.Decimal.zero</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/decimal/decimal.blood#L91" target="_blank" rel="noopener" title="decimal.Decimal.zero on GitHub">pkg/decimal/decimal.blood ↗</a></div>

```blood sig
pub fn decimal.Decimal.zero() -> Decimal
```

</div>

<div class="ref-item" id="decimal-Inexact"><a class="ref-name" href="#decimal-Inexact">decimal.Inexact</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/decimal/decimal.blood#L24" target="_blank" rel="noopener" title="decimal.Inexact on GitHub">pkg/decimal/decimal.blood ↗</a></div>

```blood sig
pub struct decimal.Inexact
```

Raised when an exact-mode operation (`rescale_exact`, `div_exact`, `parse_exact`) would discard
a non-zero fractional digit.

<div class="ref-item" id="decimal-InvalidScale"><a class="ref-name" href="#decimal-InvalidScale">decimal.InvalidScale</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/decimal/decimal.blood#L28" target="_blank" rel="noopener" title="decimal.InvalidScale on GitHub">pkg/decimal/decimal.blood ↗</a></div>

```blood sig
pub struct decimal.InvalidScale { scale: u32 }
```

Raised when a caller supplies a scale greater than `Decimal.MAX_SCALE` (`28`).


## Enums

<div class="ref-item" id="decimal-Rounding"><a class="ref-name" href="#decimal-Rounding">decimal.Rounding</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/decimal/decimal.blood#L35" target="_blank" rel="noopener" title="decimal.Rounding on GitHub">pkg/decimal/decimal.blood ↗</a></div>

```blood sig
pub enum decimal.Rounding { HalfEven, HalfAwayFromZero, HalfTowardZero, TowardZero, AwayFromZero, Ceiling, Floor }
```

Explicit rounding policy for decimal scale reduction, division, and parsing.

- `HalfEven`: Round to nearest; exact midpoints round to an even last digit (banker's rounding).
- `HalfAwayFromZero`: Round to nearest; exact midpoints round away from zero (`2.5 -> 3`, `-2.5 -> -3`).
- `HalfTowardZero`: Round to nearest; exact midpoints round toward zero (`2.5 -> 2`, `-2.5 -> -2`).
- `TowardZero`: Always truncate toward zero (`2.9 -> 2`, `-2.9 -> -2`).
- `AwayFromZero`: Always round away from zero (`2.1 -> 3`, `-2.1 -> -3`).
- `Ceiling`: Always round toward positive infinity (`2.1 -> 3`, `-2.9 -> -2`).
- `Floor`: Always round toward negative infinity (`2.9 -> 2`, `-2.1 -> -3`).


## Constants

<div class="ref-item" id="decimal-Decimal-BYTES"><a class="ref-name" href="#decimal-Decimal-BYTES">decimal.Decimal.BYTES</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/decimal/decimal.blood#L19" target="_blank" rel="noopener" title="decimal.Decimal.BYTES on GitHub">pkg/decimal/decimal.blood ↗</a></div>

```blood sig
pub const decimal.Decimal.BYTES: u64
```

Fixed binary wire byte length (`16` bytes, LE and BE codecs).

<div class="ref-item" id="decimal-Decimal-MAX"><a class="ref-name" href="#decimal-Decimal-MAX">decimal.Decimal.MAX</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/decimal/decimal.blood#L74" target="_blank" rel="noopener" title="decimal.Decimal.MAX on GitHub">pkg/decimal/decimal.blood ↗</a></div>

```blood sig
pub const decimal.Decimal.MAX: Decimal
```

Maximum representable decimal: `+79_228_162_514_264_337_593_543_950_335` (`2^96 - 1`).

<div class="ref-item" id="decimal-Decimal-MAX_SCALE"><a class="ref-name" href="#decimal-Decimal-MAX_SCALE">decimal.Decimal.MAX_SCALE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/decimal/decimal.blood#L15" target="_blank" rel="noopener" title="decimal.Decimal.MAX_SCALE on GitHub">pkg/decimal/decimal.blood ↗</a></div>

```blood sig
pub const decimal.Decimal.MAX_SCALE: u8
```

Maximum supported decimal scale (`10^-28`).

<div class="ref-item" id="decimal-Decimal-MAX_STR_LEN"><a class="ref-name" href="#decimal-Decimal-MAX_STR_LEN">decimal.Decimal.MAX_STR_LEN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/decimal/decimal.blood#L17" target="_blank" rel="noopener" title="decimal.Decimal.MAX_STR_LEN on GitHub">pkg/decimal/decimal.blood ↗</a></div>

```blood sig
pub const decimal.Decimal.MAX_STR_LEN: u64
```

Maximum formatted byte length of a canonical decimal string (`"-0."` + 28 digits = 31 bytes).

<div class="ref-item" id="decimal-Decimal-MIN"><a class="ref-name" href="#decimal-Decimal-MIN">decimal.Decimal.MIN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/decimal/decimal.blood#L76" target="_blank" rel="noopener" title="decimal.Decimal.MIN on GitHub">pkg/decimal/decimal.blood ↗</a></div>

```blood sig
pub const decimal.Decimal.MIN: Decimal
```

Minimum representable decimal: `-79_228_162_514_264_337_593_543_950_335` (`-(2^96 - 1)`).

<div class="ref-item" id="decimal-Decimal-NEG_ONE"><a class="ref-name" href="#decimal-Decimal-NEG_ONE">decimal.Decimal.NEG_ONE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/decimal/decimal.blood#L72" target="_blank" rel="noopener" title="decimal.Decimal.NEG_ONE on GitHub">pkg/decimal/decimal.blood ↗</a></div>

```blood sig
pub const decimal.Decimal.NEG_ONE: Decimal
```

<div class="ref-item" id="decimal-Decimal-ONE"><a class="ref-name" href="#decimal-Decimal-ONE">decimal.Decimal.ONE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/decimal/decimal.blood#L67" target="_blank" rel="noopener" title="decimal.Decimal.ONE on GitHub">pkg/decimal/decimal.blood ↗</a></div>

```blood sig
pub const decimal.Decimal.ONE: Decimal
```

<div class="ref-item" id="decimal-Decimal-ONE_HUNDRED"><a class="ref-name" href="#decimal-Decimal-ONE_HUNDRED">decimal.Decimal.ONE_HUNDRED</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/decimal/decimal.blood#L70" target="_blank" rel="noopener" title="decimal.Decimal.ONE_HUNDRED on GitHub">pkg/decimal/decimal.blood ↗</a></div>

```blood sig
pub const decimal.Decimal.ONE_HUNDRED: Decimal
```

<div class="ref-item" id="decimal-Decimal-ONE_THOUSAND"><a class="ref-name" href="#decimal-Decimal-ONE_THOUSAND">decimal.Decimal.ONE_THOUSAND</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/decimal/decimal.blood#L71" target="_blank" rel="noopener" title="decimal.Decimal.ONE_THOUSAND on GitHub">pkg/decimal/decimal.blood ↗</a></div>

```blood sig
pub const decimal.Decimal.ONE_THOUSAND: Decimal
```

<div class="ref-item" id="decimal-Decimal-TEN"><a class="ref-name" href="#decimal-Decimal-TEN">decimal.Decimal.TEN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/decimal/decimal.blood#L69" target="_blank" rel="noopener" title="decimal.Decimal.TEN on GitHub">pkg/decimal/decimal.blood ↗</a></div>

```blood sig
pub const decimal.Decimal.TEN: Decimal
```

<div class="ref-item" id="decimal-Decimal-TWO"><a class="ref-name" href="#decimal-Decimal-TWO">decimal.Decimal.TWO</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/decimal/decimal.blood#L68" target="_blank" rel="noopener" title="decimal.Decimal.TWO on GitHub">pkg/decimal/decimal.blood ↗</a></div>

```blood sig
pub const decimal.Decimal.TWO: Decimal
```

<div class="ref-item" id="decimal-Decimal-ZERO"><a class="ref-name" href="#decimal-Decimal-ZERO">decimal.Decimal.ZERO</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/decimal/decimal.blood#L66" target="_blank" rel="noopener" title="decimal.Decimal.ZERO on GitHub">pkg/decimal/decimal.blood ↗</a></div>

```blood sig
pub const decimal.Decimal.ZERO: Decimal
```


## Trait implementations

<p class="ref-impls"><code id="decimal-Default_for_Decimal">std.Default for decimal.Decimal</code> <code id="decimal-Eq_for_Decimal">std.Eq for decimal.Decimal</code> <code id="decimal-Eq_for_Inexact">std.Eq for decimal.Inexact</code> <code id="decimal-Eq_for_InvalidScale">std.Eq for decimal.InvalidScale</code> <code id="decimal-Eq_for_Rounding">std.Eq for decimal.Rounding</code> <code id="decimal-Hash_for_Decimal">std.Hash for decimal.Decimal</code> <code id="decimal-Json_for_Decimal">std.Json for decimal.Decimal</code> <code id="decimal-Ord_for_Decimal">std.Ord for decimal.Decimal</code> <code id="decimal-Show_for_Decimal">std.Show for decimal.Decimal</code> <code id="decimal-Show_for_Inexact">std.Show for decimal.Inexact</code> <code id="decimal-Show_for_InvalidScale">std.Show for decimal.InvalidScale</code> <code id="decimal-Show_for_Rounding">std.Show for decimal.Rounding</code></p>


## Files

| File | Items |
|---|---|
| [pkg/decimal/arith.blood](https://github.com/anomalyco/blood/blob/v0.0.28/pkg/decimal/arith.blood) | 25 |
| [pkg/decimal/codec.blood](https://github.com/anomalyco/blood/blob/v0.0.28/pkg/decimal/codec.blood) | 20 |
| [pkg/decimal/decimal.blood](https://github.com/anomalyco/blood/blob/v0.0.28/pkg/decimal/decimal.blood) | 53 |
