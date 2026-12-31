---
title: std/math
description: Floating-point and integer math.
---

`std/math` has 114 public items in blood 0.0.29. Parameters borrow unless the signature says `mut` or `move`. `blood show --docs NAME` prints the same text offline.

<div class="ref-start"></div>

## Methods

<p class="ref-owner" id="of-std-f32">std.f32</p>

<div class="ref-item" id="std-f32-acos"><a class="ref-name" href="#std-f32-acos">std.f32.acos</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/math/atan.blood#L311" target="_blank" rel="noopener" title="std.f32.acos on GitHub">std/math/atan.blood ↗</a></div>

```blood sig
pub fn std.f32.acos(x: f32) -> f32
```

`acos x` at `f32` width: [`std.f64.acos`](std-math.html#std-f64-acos) in `f64`, rounded once.

<div class="ref-item" id="std-f32-asin"><a class="ref-name" href="#std-f32-asin">std.f32.asin</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/math/atan.blood#L305" target="_blank" rel="noopener" title="std.f32.asin on GitHub">std/math/atan.blood ↗</a></div>

```blood sig
pub fn std.f32.asin(x: f32) -> f32
```

`asin x` at `f32` width: [`std.f64.asin`](std-math.html#std-f64-asin) in `f64`, rounded once.

<div class="ref-item" id="std-f32-atan"><a class="ref-name" href="#std-f32-atan">std.f32.atan</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/math/atan.blood#L299" target="_blank" rel="noopener" title="std.f32.atan on GitHub">std/math/atan.blood ↗</a></div>

```blood sig
pub fn std.f32.atan(x: f32) -> f32
```

`atan x` at `f32` width: [`std.f64.atan`](std-math.html#std-f64-atan) in `f64`, rounded once.

<div class="ref-item" id="std-f32-atan2"><a class="ref-name" href="#std-f32-atan2">std.f32.atan2</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/math/atan.blood#L358" target="_blank" rel="noopener" title="std.f32.atan2 on GitHub">std/math/atan.blood ↗</a></div>

```blood sig
pub fn std.f32.atan2(y: f32, x: f32) -> f32
```

`atan2(y, x)` at `f32` width: [`std.f64.atan2`](std-math.html#std-f64-atan2) in `f64`, rounded once.

<div class="ref-item" id="std-f32-cbrt"><a class="ref-name" href="#std-f32-cbrt">std.f32.cbrt</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/math/exp.blood#L1326" target="_blank" rel="noopener" title="std.f32.cbrt on GitHub">std/math/exp.blood ↗</a></div>

```blood sig
pub fn std.f32.cbrt(x: f32) -> f32
```

The cube root at `f32` width: [`std.f64.cbrt`](std-math.html#std-f64-cbrt) in `f64`, rounded once.

<div class="ref-item" id="std-f32-ceil"><a class="ref-name" href="#std-f32-ceil">std.f32.ceil</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/math/round.blood#L18" target="_blank" rel="noopener" title="std.f32.ceil on GitHub">std/math/round.blood ↗</a></div>

```blood sig
pub fn std.f32.ceil(x: f32) -> f32
```

The least whole number at or above `x`: NaN, both infinities, both zeros and every
`|x| >= 2^23` pass through; a whole `x` returns unchanged, and a positive fraction moves
away from zero (`1.5` is `2.0`). `-0.0` keeps its sign.

<div class="ref-item" id="std-f32-clamp"><a class="ref-name" href="#std-f32-clamp">std.f32.clamp</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/math.blood#L325" target="_blank" rel="noopener" title="std.f32.clamp on GitHub">std/math.blood ↗</a></div>

```blood sig
pub fn std.f32.clamp(x: f32, lo: f32, hi: f32) -> f32 requires lo <= hi
```

`lo` when `x < lo`, `hi` when `x > hi`, else `x`. Matches [`std.num.clamp`](std-core.html#std-num-clamp) for `f32`:
requires ordered bounds with `lo <= hi` (trapping when `lo > hi` or either bound is NaN),
and returns `x` unchanged when `x` is NaN or compares equal to a bound (including `-0.0`).

<div class="ref-item" id="std-f32-copysign"><a class="ref-name" href="#std-f32-copysign">std.f32.copysign</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/math.blood#L119" target="_blank" rel="noopener" title="std.f32.copysign on GitHub">std/math.blood ↗</a></div>

```blood sig
pub fn std.f32.copysign(x: f32, y: f32) -> f32
```

`x` with the sign bit of `y` (IEEE-754 `copySign`): pure bit operation, so `-0.0` and NaN
payloads keep their bits and sNaN never signals.

<div class="ref-item" id="std-f32-cos"><a class="ref-name" href="#std-f32-cos">std.f32.cos</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/math/trig.blood#L36" target="_blank" rel="noopener" title="std.f32.cos on GitHub">std/math/trig.blood ↗</a></div>

```blood sig
pub fn std.f32.cos(x: f32) -> f32
```

`cos x` in radians: within 1 ulp, and within 0.51 real ulp of the exact value across
sampled `f32` (MPFR 256-bit measured); below 2^-12 returns `1.0` (subnormals and `±0.0`
included); NaN and infinities give NaN.

<div class="ref-item" id="std-f32-cosh"><a class="ref-name" href="#std-f32-cosh">std.f32.cosh</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/math/exp.blood#L1314" target="_blank" rel="noopener" title="std.f32.cosh on GitHub">std/math/exp.blood ↗</a></div>

```blood sig
pub fn std.f32.cosh(x: f32) -> f32
```

Hyperbolic cosine `cosh x` at `f32` width: `1 + t^2 / (2 * (1 + t))` with `t = expm1(|x|)` in
plain `f64` via `expm1_f64_fast`, rounded once. Strictly even, returns `1.0` for
`|x| < 2^-13` (including `±0.0` and subnormals), stays finite up to `|x| = 89.4159851`
(`0x42b2_d4fc`), overflows to `+infinity` beyond, and leaves NaN as NaN (0 ulp vs MPFR across
all `2^32` `f32` bit patterns).

<div class="ref-item" id="std-f32-erf"><a class="ref-name" href="#std-f32-erf">std.f32.erf</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/math/special.blood#L395" target="_blank" rel="noopener" title="std.f32.erf on GitHub">std/math/special.blood ↗</a></div>

```blood sig
pub fn std.f32.erf(x: f32) -> f32
```

Gauss error function `erf x` at `f32` width: single-piece `(9, 9)` rational Remez kernel in
plain `f64` (no [`std.f64.erf`](std-math.html#std-f64-erf) call, no FMA), rounded once. Strictly odd, preserves `±0.0` and
subnormals (`|x| < 2^-26` scales `x` by `2 / sqrt(pi)` in `f64` with no intermediate
underflow), saturates to `±1.0` at and above `0x407a_d445` (`3.919206`, including `±infinity`),
and returns a quiet NaN for NaN (0 ulp vs exact round-to-nearest-even `erf` and bit-identical to
[`std.f64.erf`](std-math.html#std-f64-erf) rounded to `f32` across all finite, infinite, and `±0.0` `f32` inputs,
verified exhaustively over all `2^32` bit patterns).

<div class="ref-item" id="std-f32-erfc"><a class="ref-name" href="#std-f32-erfc">std.f32.erfc</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/math/special.blood#L480" target="_blank" rel="noopener" title="std.f32.erfc on GitHub">std/math/special.blood ↗</a></div>

```blood sig
pub fn std.f32.erfc(x: f32) -> f32
```

Complementary error function `erfc x = 1 - erf x` at `f32` width: plain-`f64` fast path (no
FMA, no double-double), rounded once. Returns `1.0` for `|x| < 2^-26` (including `±0.0` and
subnormals), `2.0` at and below `0xc075_47cb` (`-3.8325069`, including `-infinity`), `0.0` at
and above `0x4120_ddfc` (`10.054195`, including `+infinity`), and a quiet NaN for NaN. Uses
`1 - x * P(x^2) / Q(x^2)` from [`std.f32.erf`](std-math.html#std-f32-erf) on `(-3.8325069, 1.0)` and
`exp(-x^2) * erfcx(x)` with a `(7, 8)` rational Remez kernel on `[1.0, 10.054195)` (0 ulp vs
[`std.f64.erfc`](std-math.html#std-f64-erfc) rounded to `f32` across all finite, infinite, and `±0.0` `f32` inputs; double
rounding via `f64` differs by 1 `f32` ulp from 24-bit round-to-nearest-even MPFR on
`0xb76c_9f62`).

<div class="ref-item" id="std-f32-exp"><a class="ref-name" href="#std-f32-exp">std.f32.exp</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/math/exp.blood#L41" target="_blank" rel="noopener" title="std.f32.exp on GitHub">std/math/exp.blood ↗</a></div>

```blood sig
pub fn std.f32.exp(x: f32) -> f32
```

`e^x`, within 1 ulp for every finite `x` (measured): underflows gradually through `f32`
subnormals down to `2^-149` (`0xc2cf_f1b4`), returns `0.0` at or below `0xc2cf_f1b5`
(`-103.972084`, below `ln(2^-150)`), and returns infinity at or above `0x42b1_7218`
(`88.72284`). NaN stays NaN, and a zero or subnormal argument (`|x| < 2^-126`) returns `1.0`.

At `let z`: `x = kf * ln2 + r` with `|r| <= ln2 / 2` (round-to-nearest-even via `1.5 * 2^23`,
exact in both VM and LLVM); the split of ln2 keeps `kf * ln2` exact to 33 bits.
`exp_kernel32` evaluates `e^r` via degree-7 Estrin Taylor (truncation `5e-9`). Inputs at or
below `-87.336_545` (`0xc2ae_ac50`) delegate to `exp32_subnormal` ([`std.f64.exp`](std-math.html#std-f64-exp) rounded
once to `f32`, 0 ulp across all subnormal outputs); the normal path keeps `k >= -126` and
scales by `2^k` through the exponent bits.

<div class="ref-item" id="std-f32-exp2"><a class="ref-name" href="#std-f32-exp2">std.f32.exp2</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/math/exp.blood#L74" target="_blank" rel="noopener" title="std.f32.exp2 on GitHub">std/math/exp.blood ↗</a></div>

```blood sig
pub fn std.f32.exp2(x: f32) -> f32
```

`2^x`, within 1 ulp for **every** `f32` (measured exhaustively over all 2^32 bit patterns,
against `exp2l`: four in ten answer the same bits and none is 2 ulp away): exact for every integer in
`[-149, 127]`, the subnormals included; at or below `-150` it is `0.0` and at or above `128` it is
infinity. NaN stays NaN, and a zero or denormal argument (`|x| < 2^-126`) returns `1.0` directly without calling `flush32`.

At `let z`: `x = kf + r` with `|r| <= 1/2` (round-to-nearest-even via `1.5 * 2^23`, exact in
both VM and LLVM). `2^r = e^t` through degree-7 Estrin Taylor, and `2^k` scales in two steps
below `2^-126` so a subnormal result rounds once.

<div class="ref-item" id="std-f32-expm1"><a class="ref-name" href="#std-f32-expm1">std.f32.expm1</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/math/exp.blood#L1247" target="_blank" rel="noopener" title="std.f32.expm1 on GitHub">std/math/exp.blood ↗</a></div>

```blood sig
pub fn std.f32.expm1(x: f32) -> f32
```

`e^x - 1` at `f32` width: plain-`f64` range reduction and `expm1_kernel64` (no double-double)
via `expm1_f64_fast`, rounded once, keeping the same IEEE-754 special cases and subnormal
inputs (`|x| < 2^-24` returns `x`, saturates to `-1.0` at and below `-17.32868` and to
`+infinity` above `88.72283`; 0 ulp vs [`std.f64.expm1`](std-math.html#std-f64-expm1) rounded to `f32` across all finite,
infinite, and `±0.0` `f32` inputs, with NaN preserved).

<div class="ref-item" id="std-f32-floor"><a class="ref-name" href="#std-f32-floor">std.f32.floor</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/math/round.blood#L13" target="_blank" rel="noopener" title="std.f32.floor on GitHub">std/math/round.blood ↗</a></div>

```blood sig
pub fn std.f32.floor(x: f32) -> f32
```

<div class="ref-item" id="std-f32-fma"><a class="ref-name" href="#std-f32-fma">std.f32.fma</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/math.blood#L345" target="_blank" rel="noopener" title="std.f32.fma on GitHub">std/math.blood ↗</a></div>

```blood sig
pub fn std.f32.fma(a: f32, b: f32, c: f32) -> f32
```

Explicit opt-in fused multiply-add `(a * b) + c` with a single IEEE-754 rounding.

Plain `a * b + c` stays two roundings (`-ffp-contract=off`); call `fma` when you want
single-rounding accuracy or a hardware FMA instruction. Delegates to `std.simd.f32x2.fma`
so the VM, native dev backend, LLVM (folding to scalar `vfmadd*ss` / `fmadd` when the target
supports FMA, or a single scalar `fmaf` call otherwise), and Wasm32 all share the exact same
single-rounding semantics.

<div class="ref-item" id="std-f32-fract"><a class="ref-name" href="#std-f32-fract">std.f32.fract</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/math/round.blood#L58" target="_blank" rel="noopener" title="std.f32.fract on GitHub">std/math/round.blood ↗</a></div>

```blood sig
pub fn std.f32.fract(x: f32) -> f32
```

The fractional part `x - x.trunc()` at `f32` width (`-2.75.fract()` is `-0.75`);
NaN and both infinities give NaN.

<div class="ref-item" id="std-f32-hypot"><a class="ref-name" href="#std-f32-hypot">std.f32.hypot</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/math/atan.blood#L336" target="_blank" rel="noopener" title="std.f32.hypot on GitHub">std/math/atan.blood ↗</a></div>

```blood sig
pub fn std.f32.hypot(x: f32, y: f32) -> f32
```

`hypot(x, y)` at `f32` width: exact `f64` squares with exact midpoint tie-breaking, rounded
once (0.5 `f32` ulp, no overflow/underflow).

<div class="ref-item" id="std-f32-is_finite"><a class="ref-name" href="#std-f32-is_finite">std.f32.is_finite</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/math.blood#L146" target="_blank" rel="noopener" title="std.f32.is_finite on GitHub">std/math.blood ↗</a></div>

```blood sig
pub fn std.f32.is_finite(x: f32) -> bool
```

`true` when `x` is neither infinite nor NaN (both zeros, all subnormals and all normals up to
`±f32.MAX`): exponent not all ones.

<div class="ref-item" id="std-f32-is_infinite"><a class="ref-name" href="#std-f32-is_infinite">std.f32.is_infinite</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/math.blood#L139" target="_blank" rel="noopener" title="std.f32.is_infinite on GitHub">std/math.blood ↗</a></div>

```blood sig
pub fn std.f32.is_infinite(x: f32) -> bool
```

`true` when `x` is `+infinity` or `-infinity`: exponent all ones and zero mantissa.

<div class="ref-item" id="std-f32-is_nan"><a class="ref-name" href="#std-f32-is_nan">std.f32.is_nan</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/math.blood#L133" target="_blank" rel="noopener" title="std.f32.is_nan on GitHub">std/math.blood ↗</a></div>

```blood sig
pub fn std.f32.is_nan(x: f32) -> bool
```

`true` when `x` is any IEEE-754 NaN (quiet or signaling, either sign): exponent all ones and
nonzero mantissa. Inspects raw bits so fast-math cannot fold it away and sNaN never signals.

<div class="ref-item" id="std-f32-lerp"><a class="ref-name" href="#std-f32-lerp">std.f32.lerp</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/math.blood#L379" target="_blank" rel="noopener" title="std.f32.lerp on GitHub">std/math.blood ↗</a></div>

```blood sig
pub fn std.f32.lerp(a: f32, b: f32, t: f32) -> f32
```

Linear interpolation between `a` (at `t = 0`) and `b` (at `t = 1`), extrapolating outside
`[0, 1]`. Follows [`std.f64.lerp`](std-math.html#std-f64-lerp) for NaN, signed-zero, and infinite inputs, is monotonic on
`[0, 1]` for finite endpoints, and rounds the `f32` overflow boundary exactly so finite inputs
return infinity if and only if the exact rounded result overflows. Not single-rounded: `f64`
intermediate rounding can double-round ties and lose relative accuracy under severe
cancellation (for example, `a = 1`, `b = -2^60`, `t = 2^-60` returns `0` because `1 - t`
rounds to `1`, instead of the exact `-2^-60`).

<div class="ref-item" id="std-f32-ln"><a class="ref-name" href="#std-f32-ln">std.f32.ln</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/math/exp.blood#L1193" target="_blank" rel="noopener" title="std.f32.ln on GitHub">std/math/exp.blood ↗</a></div>

```blood sig
pub fn std.f32.ln(x: f32) -> f32
```

`ln x` at `f32` width: [`std.f64.ln`](std-math.html#std-f64-ln) in `f64`, rounded once, so a subnormal argument keeps
its value instead of reading as `-infinity`.

<div class="ref-item" id="std-f32-log10"><a class="ref-name" href="#std-f32-log10">std.f32.log10</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/math/exp.blood#L1207" target="_blank" rel="noopener" title="std.f32.log10 on GitHub">std/math/exp.blood ↗</a></div>

```blood sig
pub fn std.f32.log10(x: f32) -> f32
```

`log10 x` at `f32` width: [`std.f64.log10`](std-math.html#std-f64-log10) in `f64`, rounded once, exact for every exact `f32`
power of 10 (`10^0` through `10^10`) and keeping subnormal arguments finite.

<div class="ref-item" id="std-f32-log1p"><a class="ref-name" href="#std-f32-log1p">std.f32.log1p</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/math/exp.blood#L1287" target="_blank" rel="noopener" title="std.f32.log1p on GitHub">std/math/exp.blood ↗</a></div>

```blood sig
pub fn std.f32.log1p(x: f32) -> f32
```

`ln(1 + x)` at `f32` width: [`std.f64.log1p`](std-math.html#std-f64-log1p) evaluated in `f64` and cast to `f32`,
preserving `±0.0`, subnormals, `-infinity` at `-1.0`, quiet NaN for `x < -1.0`, `+infinity`,
and NaN (0 ulp vs [`std.f64.log1p`](std-math.html#std-f64-log1p) rounded to `f32` across all finite, infinite, and `±0.0`
`f32` inputs, with NaN preserved; double rounding via `f64` differs by 1 `f32` ulp from
24-bit round-to-nearest-even MPFR on 9 verified midpoint inputs).

<div class="ref-item" id="std-f32-log2"><a class="ref-name" href="#std-f32-log2">std.f32.log2</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/math/exp.blood#L1200" target="_blank" rel="noopener" title="std.f32.log2 on GitHub">std/math/exp.blood ↗</a></div>

```blood sig
pub fn std.f32.log2(x: f32) -> f32
```

`log2 x` at `f32` width: [`std.f64.log2`](std-math.html#std-f64-log2) in `f64`, rounded once, exact for every `f32` power
of 2 including subnormals (`2^-149` through `2^127`).

<div class="ref-item" id="std-f32-max"><a class="ref-name" href="#std-f32-max">std.f32.max</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/math.blood#L252" target="_blank" rel="noopener" title="std.f32.max on GitHub">std/math.blood ↗</a></div>

```blood sig
pub fn std.f32.max(a: f32, b: f32) -> f32
```

The larger of `a` and `b` (IEEE-754-2019 `maximumNumber`): a NaN operand loses to the
number, two NaNs stay NaN, and `max(+0.0, -0.0)` is `+0.0` because the equal case reads the
sign bits instead of comparing, so the interpreter and LLVM answer with the same bits.

<div class="ref-item" id="std-f32-maximum"><a class="ref-name" href="#std-f32-maximum">std.f32.maximum</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/math.blood#L296" target="_blank" rel="noopener" title="std.f32.maximum on GitHub">std/math.blood ↗</a></div>

```blood sig
pub fn std.f32.maximum(a: f32, b: f32) -> f32
```

The larger of `a` and `b` (IEEE-754-2019 `maximum`, matching WebAssembly `f32.max`): unlike
[`std.f32.max`](std-math.html#std-f32-max) (`maximumNumber`), a NaN operand (quiet or signaling) propagates as the
canonical quiet NaN [`std.f32.NAN`](std-math.html#std-f32-NAN), and `maximum(+0.0, -0.0)` is `+0.0` because the equal case
reads the raw bits instead of comparing, so the interpreter and LLVM answer with the same bits.

<div class="ref-item" id="std-f32-min"><a class="ref-name" href="#std-f32-min">std.f32.min</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/math.blood#L238" target="_blank" rel="noopener" title="std.f32.min on GitHub">std/math.blood ↗</a></div>

```blood sig
pub fn std.f32.min(a: f32, b: f32) -> f32
```

The smaller of `a` and `b` (IEEE-754-2019 `minimumNumber`): a NaN operand loses to the
number, two NaNs stay NaN, and `min(+0.0, -0.0)` is `-0.0` because the equal case reads the
sign bits instead of comparing, so the interpreter and LLVM answer with the same bits.

<div class="ref-item" id="std-f32-minimum"><a class="ref-name" href="#std-f32-minimum">std.f32.minimum</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/math.blood#L286" target="_blank" rel="noopener" title="std.f32.minimum on GitHub">std/math.blood ↗</a></div>

```blood sig
pub fn std.f32.minimum(a: f32, b: f32) -> f32
```

The smaller of `a` and `b` (IEEE-754-2019 `minimum`, matching WebAssembly `f32.min`): unlike
[`std.f32.min`](std-math.html#std-f32-min) (`minimumNumber`), a NaN operand (quiet or signaling) propagates as the
canonical quiet NaN [`std.f32.NAN`](std-math.html#std-f32-NAN), and `minimum(+0.0, -0.0)` is `-0.0` because the equal case
reads the raw bits instead of comparing, so the interpreter and LLVM answer with the same bits.

<div class="ref-item" id="std-f32-next_down"><a class="ref-name" href="#std-f32-next_down">std.f32.next_down</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/math.blood#L193" target="_blank" rel="noopener" title="std.f32.next_down on GitHub">std/math.blood ↗</a></div>

```blood sig
pub fn std.f32.next_down(x: f32) -> f32
```

The greatest `f32` strictly less than `x` (IEEE 754-2008 `nextDown`).

Maps `+0.0` and `-0.0` to the negative subnormal of least magnitude (bits `0x8000_0001`),
the smallest positive subnormal to `+0.0`, `+inf` to [`std.f32.MAX`](std-math.html#std-f32-MAX), and [`std.f32.MIN`](std-math.html#std-f32-MIN) to
`-inf`. Returns `-inf` and any NaN (quiet or signaling) unchanged, inspecting only raw bits
so signaling NaN never signals.

<div class="ref-item" id="std-f32-next_up"><a class="ref-name" href="#std-f32-next_up">std.f32.next_up</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/math.blood#L177" target="_blank" rel="noopener" title="std.f32.next_up on GitHub">std/math.blood ↗</a></div>

```blood sig
pub fn std.f32.next_up(x: f32) -> f32
```

The least `f32` strictly greater than `x` (IEEE 754-2008 `nextUp`).

Maps `-0.0` and `+0.0` to the smallest positive subnormal (bits `1`), the negative subnormal
of least magnitude to `-0.0`, `-inf` to [`std.f32.MIN`](std-math.html#std-f32-MIN), and [`std.f32.MAX`](std-math.html#std-f32-MAX) to `+inf`.
Returns `+inf` and any NaN (quiet or signaling) unchanged, inspecting only raw bits so
signaling NaN never signals.

<div class="ref-item" id="std-f32-pow"><a class="ref-name" href="#std-f32-pow">std.f32.pow</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/math/exp.blood#L1180" target="_blank" rel="noopener" title="std.f32.pow on GitHub">std/math/exp.blood ↗</a></div>

```blood sig
pub fn std.f32.pow(x: f32, y: f32) -> f32
```

`x^y` at `f32` width: plain-`f64` table-driven `2^(y * log2(|x|))` via `pow_pos32_norm` with
a midpoint-guarded fallback to [`std.f64.pow`](std-math.html#std-f64-pow), bit-identical to `std.f64.pow` rounded once on
all finite, infinite, and `±0.0` outputs and keeping the same C99/IEEE-754 special cases.

<div class="ref-item" id="std-f32-rem_euclid"><a class="ref-name" href="#std-f32-rem_euclid">std.f32.rem_euclid</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/math.blood#L700" target="_blank" rel="noopener" title="std.f32.rem_euclid on GitHub">std/math.blood ↗</a></div>

```blood sig
pub fn std.f32.rem_euclid(x: f32, rhs: f32) -> f32
```

Least nonnegative Euclidean remainder of `x` divided by `rhs`: `x % rhs`, shifted by
`rhs.abs()` when negative (`(-7.0f32).rem_euclid(4.0)` is `1.0`), and wrapped to `0.0` if that
shift rounds up to a finite `rhs.abs()`. Returns NaN when either operand is NaN, `x` is
infinite, or `rhs` is zero.

<div class="ref-item" id="std-f32-round"><a class="ref-name" href="#std-f32-round">std.f32.round</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/math/round.blood#L25" target="_blank" rel="noopener" title="std.f32.round on GitHub">std/math/round.blood ↗</a></div>

```blood sig
pub fn std.f32.round(x: f32) -> f32
```

The nearest whole number, a tie going away from zero (`2.5` is `3.0`, `-2.5` is `-3.0`),
the way `roundf` reads. NaN, both infinities and every `|x| >= 2^23` pass through, and a
fraction under a half keeps its sign in the zero it rounds to: `0.49999997` (whose
`x + 0.5` trick reads `1.0` in floating point) is `0.0`, not `1.0`.

<div class="ref-item" id="std-f32-round_ties_even"><a class="ref-name" href="#std-f32-round_ties_even">std.f32.round_ties_even</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/math/round.blood#L36" target="_blank" rel="noopener" title="std.f32.round_ties_even on GitHub">std/math/round.blood ↗</a></div>

```blood sig
pub fn std.f32.round_ties_even(x: f32) -> f32
```

The nearest whole number, a tie going to the even integer (`0.5` is `0.0`, `-0.5` is `-0.0`,
`1.5` is `2.0`, `2.5` is `2.0`), matching IEEE-754 `roundTiesToEven`. NaN, both infinities,
and every `|x| >= 2^23` pass through unchanged; `|x| <= 0.5` rounds to zero with `x`'s sign
kept, and `0.49999997` is `0.0`, not `1.0`.

<div class="ref-item" id="std-f32-signum"><a class="ref-name" href="#std-f32-signum">std.f32.signum</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/math.blood#L683" target="_blank" rel="noopener" title="std.f32.signum on GitHub">std/math.blood ↗</a></div>

```blood sig
pub fn std.f32.signum(x: f32) -> f32
```

The sign of `x` as `1.0` (positive values, `+0.0`, and `+inf`) or `-1.0` (negative values,
`-0.0`, and `-inf`). Any NaN returns [`std.f32.NAN`](std-math.html#std-f32-NAN).

<div class="ref-item" id="std-f32-sin"><a class="ref-name" href="#std-f32-sin">std.f32.sin</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/math/trig.blood#L18" target="_blank" rel="noopener" title="std.f32.sin on GitHub">std/math/trig.blood ↗</a></div>

```blood sig
pub fn std.f32.sin(x: f32) -> f32
```

`sin x` in radians: within 1 ulp, and within 0.51 real ulp of the exact value across
sampled `f32` (MPFR 256-bit measured); NaN and infinities give NaN.

At `x`: Below 2^-12, x^3 / 6 is under half an ulp of x; returns `x` unchanged, preserving
subnormals and `-0.0`.
Above `10^4` it takes `sin_large32`'s Payne-Hanek reduction, so no finite angle is
a zero.

<div class="ref-item" id="std-f32-sin_cos"><a class="ref-name" href="#std-f32-sin_cos">std.f32.sin_cos</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/math/trig.blood#L54" target="_blank" rel="noopener" title="std.f32.sin_cos on GitHub">std/math/trig.blood ↗</a></div>

```blood sig
pub fn std.f32.sin_cos(x: f32) -> (f32, f32)
```

`(sin x, cos x)` in radians: [`std.f32.sin`](std-math.html#std-f32-sin)'s accuracy and domain, sharing a single range
reduction and bit-identical to `([`std.f32.sin`](std-math.html#std-f32-sin)(x), [`std.f32.cos`](std-math.html#std-f32-cos)(x))`. NaN and infinities
give `(NaN, NaN)`.

<div class="ref-item" id="std-f32-sinh"><a class="ref-name" href="#std-f32-sinh">std.f32.sinh</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/math/exp.blood#L1299" target="_blank" rel="noopener" title="std.f32.sinh on GitHub">std/math/exp.blood ↗</a></div>

```blood sig
pub fn std.f32.sinh(x: f32) -> f32
```

Hyperbolic sine `sinh x` at `f32` width: `0.5 * t * (t + 2) / (t + 1)` with
`t = expm1(|x|)` in plain `f64` via `expm1_f64_fast`, evaluated in `f64` and cast to `f32`.
Strictly odd, preserves `±0.0` and subnormals (`|x| < 2^-12` returns `x`), stays finite up to
`|x| = 89.4159851` (`0x42b2_d4fc`), overflows to `±infinity` beyond, and leaves NaN as NaN
(0 ulp vs [`std.f64.sinh`](std-math.html#std-f64-sinh) rounded to `f32` across all finite, infinite, and `±0.0` `f32`
inputs, with NaN preserved; double rounding via `f64` differs by 1 `f32` ulp from 24-bit
round-to-nearest-even MPFR on `0x3a12_85ff` and `0xba12_85ff`).

<div class="ref-item" id="std-f32-smoothstep"><a class="ref-name" href="#std-f32-smoothstep">std.f32.smoothstep</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/math.blood#L605" target="_blank" rel="noopener" title="std.f32.smoothstep on GitHub">std/math.blood ↗</a></div>

```blood sig
pub fn std.f32.smoothstep(edge0: f32, edge1: f32, x: f32) -> f32
```

Smooth Hermite interpolation `3t^2 - 2t^3` between `0.0` at `edge0` and `1.0` at `edge1`,
clamped outside the interval (supporting reversed edges `edge0 > edge1`). When
`edge0 == edge1`, acts as a step (`0.0` for `x < edge0`, else `1.0`). Scales finite spans
whose difference overflows by `0.5`, returns NaN if any argument is NaN, and returns NaN
when both edges are opposite infinities with finite `x`.

<div class="ref-item" id="std-f32-tan"><a class="ref-name" href="#std-f32-tan">std.f32.tan</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/math/trig.blood#L648" target="_blank" rel="noopener" title="std.f32.tan on GitHub">std/math/trig.blood ↗</a></div>

```blood sig
pub fn std.f32.tan(x: f32) -> f32
```

`tan x` at `f32` width: [`std.f64.tan`](std-math.html#std-f64-tan) in `f64`, rounded once (within 0.5 `f32` ulp up to `f32.MAX`).

<div class="ref-item" id="std-f32-tanh"><a class="ref-name" href="#std-f32-tanh">std.f32.tanh</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/math/exp.blood#L1264" target="_blank" rel="noopener" title="std.f32.tanh on GitHub">std/math/exp.blood ↗</a></div>

```blood sig
pub fn std.f32.tanh(x: f32) -> f32
```

Hyperbolic tangent `tanh x` at `f32` width: `e / (e + 2)` with `e = expm1(2 |x|)` in plain
`f64` (no double-double) via `expm1_f64_fast`, rounded once, odd in `x` and keeping the
same IEEE-754 special cases and subnormal inputs (`|x| < 2^-12` returns `x`, saturates to
`±1.0` at and above `9.010914`; 0 ulp vs [`std.f64.tanh`](std-math.html#std-f64-tanh) rounded to `f32` across all finite,
infinite, and `±0.0` `f32` inputs, with NaN preserved).

<div class="ref-item" id="std-f32-trunc"><a class="ref-name" href="#std-f32-trunc">std.f32.trunc</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/math/round.blood#L53" target="_blank" rel="noopener" title="std.f32.trunc on GitHub">std/math/round.blood ↗</a></div>

```blood sig
pub fn std.f32.trunc(x: f32) -> f32
```

`x` with its fraction dropped toward zero (`-1.5` is `-1.0`), keeping the sign in the zero
it leaves (`-0.4` is `-0.0`); every `|x| >= 2^23` and every special passes through unchanged.

<p class="ref-owner" id="of-std-f64">std.f64</p>

<div class="ref-item" id="std-f64-acos"><a class="ref-name" href="#std-f64-acos">std.f64.acos</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/math/atan.blood#L116" target="_blank" rel="noopener" title="std.f64.acos on GitHub">std/math/atan.blood ↗</a></div>

```blood sig
pub fn std.f64.acos(x: f64) -> f64
```

`acos x` in radians in `[0, pi]`, within 1 ulp on `[-1, 1]`: avoids `pi/2` cancellation near
`x = 1` via `2 * asin(sqrt((1 - x) / 2))` (`acos(1.0)` is `+0.0`). `|x| > 1` and NaN give NaN.

<div class="ref-item" id="std-f64-asin"><a class="ref-name" href="#std-f64-asin">std.f64.asin</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/math/atan.blood#L89" target="_blank" rel="noopener" title="std.f64.asin on GitHub">std/math/atan.blood ↗</a></div>

```blood sig
pub fn std.f64.asin(x: f64) -> f64
```

`asin x` in radians in `[-pi/2, pi/2]`, within 1 ulp on `[-1, 1]`: direct rational series below
`0.5` and exact `t = (1 - |x|) / 2` half-angle reduction with 106-bit `sqrt(t)` split above.
Preserves `-0.0`; `|x| > 1` and NaN give NaN.

<div class="ref-item" id="std-f64-atan"><a class="ref-name" href="#std-f64-atan">std.f64.atan</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/math/atan.blood#L47" target="_blank" rel="noopener" title="std.f64.atan on GitHub">std/math/atan.blood ↗</a></div>

```blood sig
pub fn std.f64.atan(x: f64) -> f64
```

`atan x` in radians in `[-pi/2, pi/2]`, within 1 ulp across all `f64` (fdlibm 4-interval
rational reduction onto `|z| <= 7/16` with `(hi, lo)` anchor splits). Preserves `-0.0`;
`atan(±inf)` is `±pi/2`, and NaN stays NaN.

<div class="ref-item" id="std-f64-atan2"><a class="ref-name" href="#std-f64-atan2">std.f64.atan2</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/math/atan.blood#L269" target="_blank" rel="noopener" title="std.f64.atan2 on GitHub">std/math/atan.blood ↗</a></div>

```blood sig
pub fn std.f64.atan2(y: f64, x: f64) -> f64
```

`atan2(y, x)`, the angle of `(x, y)` in `[-pi, pi]`, within 1 ulp (measured) for finite
inputs: every quadrant and both zeros answer as C's `atan2` does (`atan2(±0, -0.0)` is `±pi`),
and the infinities get their limits, not `inf / inf`.

<div class="ref-item" id="std-f64-cbrt"><a class="ref-name" href="#std-f64-cbrt">std.f64.cbrt</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/math/exp.blood#L1044" target="_blank" rel="noopener" title="std.f64.cbrt on GitHub">std/math/exp.blood ↗</a></div>

```blood sig
pub fn std.f64.cbrt(x: f64) -> f64
```

The cube root, `cbrt` in C: `cbrt(-8.0)` is `-2.0` and `cbrt(27.0)` is `3.0` exactly, because
Newton's step corrects its own rounding; within 1 ulp (measured over 20,000 arguments from
`1e-300` to `1e300`). The seed thirds the exponent bits (`u / 3 + 0x2aa0…`, within 6%), four
steps follow, and an `|x|` under `1e-290` is scaled by `2^54` first so a subnormal keeps its bits.

<div class="ref-item" id="std-f64-ceil"><a class="ref-name" href="#std-f64-ceil">std.f64.ceil</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/math/round.blood#L78" target="_blank" rel="noopener" title="std.f64.ceil on GitHub">std/math/round.blood ↗</a></div>

```blood sig
pub fn std.f64.ceil(x: f64) -> f64
```

The least whole number at or above `x` (`1.5` is `2.0`): [`std.f64.floor`](std-math.html#std-f64-floor)'s mirror.

<div class="ref-item" id="std-f64-clamp"><a class="ref-name" href="#std-f64-clamp">std.f64.clamp</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/math.blood#L333" target="_blank" rel="noopener" title="std.f64.clamp on GitHub">std/math.blood ↗</a></div>

```blood sig
pub fn std.f64.clamp(x: f64, lo: f64, hi: f64) -> f64 requires lo <= hi
```

`lo` when `x < lo`, `hi` when `x > hi`, else `x`. Matches [`std.num.clamp`](std-core.html#std-num-clamp) for `f64`:
requires ordered bounds with `lo <= hi` (trapping when `lo > hi` or either bound is NaN),
and returns `x` unchanged when `x` is NaN or compares equal to a bound (including `-0.0`).

<div class="ref-item" id="std-f64-copysign"><a class="ref-name" href="#std-f64-copysign">std.f64.copysign</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/math.blood#L126" target="_blank" rel="noopener" title="std.f64.copysign on GitHub">std/math.blood ↗</a></div>

```blood sig
pub fn std.f64.copysign(x: f64, y: f64) -> f64
```

`x` with the sign bit of `y` (IEEE-754 `copySign`): pure bit operation, so `-0.0` and NaN
payloads keep their bits and sNaN never signals.

<div class="ref-item" id="std-f64-cos"><a class="ref-name" href="#std-f64-cos">std.f64.cos</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/math/trig.blood#L430" target="_blank" rel="noopener" title="std.f64.cos on GitHub">std/math/trig.blood ↗</a></div>

```blood sig
pub fn std.f64.cos(x: f64) -> f64
```

`cos x` in radians for every finite `f64`: [`std.f64.sin`](std-math.html#std-f64-sin)'s accuracy and domain, even in `x`.

<div class="ref-item" id="std-f64-cosh"><a class="ref-name" href="#std-f64-cosh">std.f64.cosh</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/math/exp.blood#L475" target="_blank" rel="noopener" title="std.f64.cosh on GitHub">std/math/exp.blood ↗</a></div>

```blood sig
pub fn std.f64.cosh(x: f64) -> f64
```

Hyperbolic cosine `cosh x`, within 1 integer ulp of the nearest `f64` for every finite `x`:
strictly even, returns `1.0` for `|x| < 2^-27` (including `±0.0` and subnormals), stays finite
up to `|x| = 710.47586007394386` (`0x4086_33ce_8fb9_f87d`), overflows to `+infinity` beyond
(and at `±infinity`), and leaves NaN as NaN. Uses division-free `exp64_pair_half` below
`22.0` and `half_exp64` above.

<div class="ref-item" id="std-f64-erf"><a class="ref-name" href="#std-f64-erf">std.f64.erf</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/math/special.blood#L288" target="_blank" rel="noopener" title="std.f64.erf on GitHub">std/math/special.blood ↗</a></div>

```blood sig
pub fn std.f64.erf(x: f64) -> f64
```

Gauss error function `erf x = (2 / sqrt(pi)) * integral_0^x e^(-t^2) dt`, within 1 integer ulp
of the nearest `f64` for every finite `x` (in signed unrounded real error
`(got - exact) / ulp(exact)`, measured within 1 real ulp: `-0.8430` over 2,057,372 points,
`+0.8959` across 4,200,000 dense `2^-k` cliff/edge points in `[2^-28, 0.25)`, and `+0.9020`
across 1,100,000 points in `[0.25, 0.84375)`, a measured bound rather than a formal proof;
`+0.9369` at `0x3fea_c6b5_47b2_65dd`): strictly odd, preserves `±0.0` and subnormals
(`|x| < 2^-28` scales `x * 2 / sqrt(pi)` via `0.125 * (8x + EFX8 * x)` without underflow),
saturates to `±1.0` at `|x| >= 6.0` (and at `±infinity`), and leaves NaN as NaN.

<div class="ref-item" id="std-f64-erfc"><a class="ref-name" href="#std-f64-erfc">std.f64.erfc</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/math/special.blood#L316" target="_blank" rel="noopener" title="std.f64.erfc on GitHub">std/math/special.blood ↗</a></div>

```blood sig
pub fn std.f64.erfc(x: f64) -> f64
```

Complementary error function `erfc x = 1 - erf x`, within 2 integer ulp of the nearest `f64`
for every finite `x` (and within 1 integer ulp across `[26.5, 27.3]`, true subnormals from
`x ≈ 26.5433`; in signed unrounded real error `(got - exact) / ulp(exact)`, `erfc_tail64` reaches
`+2.383` real ulp near the `2^-4` cliff at `0x3ff5_133e_4a0e_7630`, `+2` integer ulp): returns
`1.0` for `|x| < 2^-56` (including `±0.0`), `0.0` for `x >= 28.0` and `+infinity`, `2.0` for
`x <= -6.0` and `-infinity`, and leaves NaN as NaN.

<div class="ref-item" id="std-f64-exp"><a class="ref-name" href="#std-f64-exp">std.f64.exp</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/math/exp.blood#L203" target="_blank" rel="noopener" title="std.f64.exp on GitHub">std/math/exp.blood ↗</a></div>

```blood sig
pub fn std.f64.exp(x: f64) -> f64
```

`e^x`, within 1 ulp for every finite `x` (over 99% nearest `f64`, measured against 80-bit
`expl`): `1.0` for `|x| < 2^-54` (including `+-0.0` and subnormals), `0.0` at or below
`-745.1332191019412` (`0xc087_4910_d52d_3052`, under half the smallest subnormal), `+infinity`
above `709.782712893384` (`0x4086_2e42_fefa_39ef`, past `f64.MAX`), and a quiet NaN for NaN.

The fast path (`2^-54 <= |x| < 708.0`) calls `exp64_reduce` using the shared 64-entry
`POW_EXP2_HI` / `POW_EXP2_LO` table and a degree-5 Estrin minimax polynomial, then scales
by `2^k` in one multiplication (the low 51 bits of `EXP2_SHIFT_BITS` are zero, so
`(zb >> 6) << 52` drops the bias). Everything outside that range goes to `exp64_slow`.

<div class="ref-item" id="std-f64-exp2"><a class="ref-name" href="#std-f64-exp2">std.f64.exp2</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/math/exp.blood#L221" target="_blank" rel="noopener" title="std.f64.exp2 on GitHub">std/math/exp.blood ↗</a></div>

```blood sig
pub fn std.f64.exp2(x: f64) -> f64
```

`2^x`, within 1 ulp for every finite `x` (measured): exact for every integer in
`[-1074, 1023]`, the subnormals included; at or below `-1075` (half the smallest subnormal)
it is `0.0` and at or above `1024` it is infinity. NaN stays NaN.

At `let z`: `x = kf + r` with `|r| <= 1/2` (round-to-nearest-even via `ROUND_MAGIC64`).
`2^r = e^(r ln 2)` through `exp_kernel64` (one rounded product feeds the degree-12
polynomial), and `2^k` is scaled in two steps below `2^-1022` so a subnormal rounds once.

<div class="ref-item" id="std-f64-expm1"><a class="ref-name" href="#std-f64-expm1">std.f64.expm1</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/math/exp.blood#L362" target="_blank" rel="noopener" title="std.f64.expm1 on GitHub">std/math/exp.blood ↗</a></div>

```blood sig
pub fn std.f64.expm1(x: f64) -> f64
```

`e^x - 1`, within 1 ulp for every finite `x` (avoiding cancellation near zero): preserves
`±0.0` and subnormals (`|x| < 2^-54` returns `x`), saturates to `-1.0` at and below
`-54 * ln 2` (`-37.43`) including `-infinity`, overflows to `+infinity` above
`709.782712893384` (and at `+infinity`), and leaves NaN as NaN. Uses `expm1_kernel64` on
`|x| <= 0.25` and `exp64_split` plus `two_sum64` on `0.25 < |x| < 708.0` (both `2^k` and
`2^-k` stay normal for `k in [-1022, 1021]`), with no FMA, division, or libm calls.

<div class="ref-item" id="std-f64-floor"><a class="ref-name" href="#std-f64-floor">std.f64.floor</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/math/round.blood#L75" target="_blank" rel="noopener" title="std.f64.floor on GitHub">std/math/round.blood ↗</a></div>

```blood sig
pub fn std.f64.floor(x: f64) -> f64
```

The greatest whole number at or below `x` (`-1.5` is `-2.0`): NaN yields NaN, both infinities,
both zeros, and every `|x| >= 2^52` pass through, and `-0.0` keeps its sign.

<div class="ref-item" id="std-f64-fma"><a class="ref-name" href="#std-f64-fma">std.f64.fma</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/math.blood#L362" target="_blank" rel="noopener" title="std.f64.fma on GitHub">std/math.blood ↗</a></div>

```blood sig
pub fn std.f64.fma(a: f64, b: f64, c: f64) -> f64
```

Explicit opt-in fused multiply-add `(a * b) + c` with a single IEEE-754 rounding.

Plain `a * b + c` stays two roundings (`-ffp-contract=off`); call `fma` when you want
single-rounding accuracy or a hardware FMA instruction. Delegates to `std.simd.f64x2.fma`
so the VM, native dev backend, LLVM (folding to scalar `vfmadd*sd` / `fmadd` when the target
supports FMA, or a single scalar `fma` call otherwise), and Wasm32 all share the exact same
single-rounding semantics.

<div class="ref-item" id="std-f64-fract"><a class="ref-name" href="#std-f64-fract">std.f64.fract</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/math/round.blood#L69" target="_blank" rel="noopener" title="std.f64.fract on GitHub">std/math/round.blood ↗</a></div>

```blood sig
pub fn std.f64.fract(x: f64) -> f64
```

The fractional part `x - x.trunc()` (`-2.75.fract()` is `-0.75`, `2.0.fract()` is `0.0`);
NaN and both infinities give NaN.

<div class="ref-item" id="std-f64-hypot"><a class="ref-name" href="#std-f64-hypot">std.f64.hypot</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/math/atan.blood#L162" target="_blank" rel="noopener" title="std.f64.hypot on GitHub">std/math/atan.blood ↗</a></div>

```blood sig
pub fn std.f64.hypot(x: f64, y: f64) -> f64
```

Euclidean distance `sqrt(x^2 + y^2)` within 1 ulp across all `f64`, scaling by `2^±600` to
prevent intermediate overflow (`1e308`) or subnormal underflow (`5e-324`). Per IEEE-754,
`hypot(±inf, NaN)` and `hypot(NaN, ±inf)` return `+infinity`.

<div class="ref-item" id="std-f64-is_finite"><a class="ref-name" href="#std-f64-is_finite">std.f64.is_finite</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/math.blood#L166" target="_blank" rel="noopener" title="std.f64.is_finite on GitHub">std/math.blood ↗</a></div>

```blood sig
pub fn std.f64.is_finite(x: f64) -> bool
```

`true` when `x` is neither infinite nor NaN (both zeros, all subnormals and all normals up to
`±f64.MAX`): exponent not all ones.

<div class="ref-item" id="std-f64-is_infinite"><a class="ref-name" href="#std-f64-is_infinite">std.f64.is_infinite</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/math.blood#L159" target="_blank" rel="noopener" title="std.f64.is_infinite on GitHub">std/math.blood ↗</a></div>

```blood sig
pub fn std.f64.is_infinite(x: f64) -> bool
```

`true` when `x` is `+infinity` or `-infinity`: exponent all ones and zero mantissa.

<div class="ref-item" id="std-f64-is_nan"><a class="ref-name" href="#std-f64-is_nan">std.f64.is_nan</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/math.blood#L153" target="_blank" rel="noopener" title="std.f64.is_nan on GitHub">std/math.blood ↗</a></div>

```blood sig
pub fn std.f64.is_nan(x: f64) -> bool
```

`true` when `x` is any IEEE-754 NaN (quiet or signaling, either sign): exponent all ones and
nonzero mantissa. Inspects raw bits so fast-math cannot fold it away and sNaN never signals.

<div class="ref-item" id="std-f64-lerp"><a class="ref-name" href="#std-f64-lerp">std.f64.lerp</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/math.blood#L400" target="_blank" rel="noopener" title="std.f64.lerp on GitHub">std/math.blood ↗</a></div>

```blood sig
pub fn std.f64.lerp(a: f64, b: f64, t: f64) -> f64
```

Linear interpolation between `a` (at `t = 0`) and `b` (at `t = 1`), extrapolating outside
`[0, 1]`. Returns canonical `NAN` if any argument is NaN; returns `a` at `t == 0` and `b` at
`t == 1` bit-for-bit (preserving `-0.0`) for all non-NaN arguments; preserves equal finite bit
patterns for finite `t`; is monotonic on `[0, 1]`; and avoids spurious overflow to infinity
whenever the rounded result is finite. Other non-finite inputs follow the symmetric
extended-real limit of `(1 - t) * a + t * b`, yielding canonical `NAN` when equal endpoints
meet infinite `t` or opposite infinities cancel for finite `t`.

<div class="ref-item" id="std-f64-ln"><a class="ref-name" href="#std-f64-ln">std.f64.ln</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/math/exp.blood#L569" target="_blank" rel="noopener" title="std.f64.ln on GitHub">std/math/exp.blood ↗</a></div>

```blood sig
pub fn std.f64.ln(x: f64) -> f64
```

`ln x`, the natural logarithm: within 1 ulp (measured against libm over 1,000,000 arguments).
`ln(±0)` is `-infinity`, a negative `x` is NaN and `+infinity` is `+infinity`.

<div class="ref-item" id="std-f64-log10"><a class="ref-name" href="#std-f64-log10">std.f64.log10</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/math/exp.blood#L645" target="_blank" rel="noopener" title="std.f64.log10 on GitHub">std/math/exp.blood ↗</a></div>

```blood sig
pub fn std.f64.log10(x: f64) -> f64
```

`log10 x`, the base-10 logarithm: exact for every exact power of 10 in `f64` (`10^0` through
`10^22`), 0 ulp across `10^-323..10^308`, and within 1 ulp elsewhere (measured over 1,000,000
arguments). `log10(±0)` is `-infinity`, a negative `x` is NaN and `+infinity` is `+infinity`.

<div class="ref-item" id="std-f64-log1p"><a class="ref-name" href="#std-f64-log1p">std.f64.log1p</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/math/exp.blood#L593" target="_blank" rel="noopener" title="std.f64.log1p on GitHub">std/math/exp.blood ↗</a></div>

```blood sig
pub fn std.f64.log1p(x: f64) -> f64
```

`ln(1 + x)`, accurate near zero without `1 + x` cancellation (within 1 ulp for every finite
`x > -1.0`): preserves `±0.0` and subnormals (`|x| < 2^-54` returns `x`), returns `-infinity`
at `-1.0`, quiet NaN for `x < -1.0` (including `-infinity`), `+infinity` at `+infinity`, and
leaves NaN as NaN. Outside `[sqrt(1/2) - 1, sqrt(2) - 1]`, splits `1 + x = sum + corr` via
`two_sum64`, reduces `sum` branchlessly into `[sqrt(1/2), sqrt(2)]`, evaluates
`log_tail64`, and folds back `corr / sum`.

<div class="ref-item" id="std-f64-log2"><a class="ref-name" href="#std-f64-log2">std.f64.log2</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/math/exp.blood#L626" target="_blank" rel="noopener" title="std.f64.log2 on GitHub">std/math/exp.blood ↗</a></div>

```blood sig
pub fn std.f64.log2(x: f64) -> f64
```

`log2 x`, the base-2 logarithm: exact for every power of 2 in `f64` (`2^-1074` through
`2^1023`, including subnormals) and within 1 ulp elsewhere (measured over 1,000,000 arguments).
`log2(±0)` is `-infinity`, a negative `x` is NaN and `+infinity` is `+infinity`.

<div class="ref-item" id="std-f64-max"><a class="ref-name" href="#std-f64-max">std.f64.max</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/math.blood#L274" target="_blank" rel="noopener" title="std.f64.max on GitHub">std/math.blood ↗</a></div>

```blood sig
pub fn std.f64.max(a: f64, b: f64) -> f64
```

The larger of `a` and `b` (IEEE-754-2019 `maximumNumber`): a NaN operand loses to the
number, two NaNs stay NaN, and `max(+0.0, -0.0)` is `+0.0` because the equal case reads the
sign bits instead of comparing, so the interpreter and LLVM answer with the same bits.

<div class="ref-item" id="std-f64-maximum"><a class="ref-name" href="#std-f64-maximum">std.f64.maximum</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/math.blood#L316" target="_blank" rel="noopener" title="std.f64.maximum on GitHub">std/math.blood ↗</a></div>

```blood sig
pub fn std.f64.maximum(a: f64, b: f64) -> f64
```

The larger of `a` and `b` (IEEE-754-2019 `maximum`, matching WebAssembly `f64.max`): unlike
[`std.f64.max`](std-math.html#std-f64-max) (`maximumNumber`), a NaN operand (quiet or signaling) propagates as the
canonical quiet NaN [`std.f64.NAN`](std-math.html#std-f64-NAN), and `maximum(+0.0, -0.0)` is `+0.0` because the equal case
reads the raw bits instead of comparing, so the interpreter and LLVM answer with the same bits.

<div class="ref-item" id="std-f64-min"><a class="ref-name" href="#std-f64-min">std.f64.min</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/math.blood#L263" target="_blank" rel="noopener" title="std.f64.min on GitHub">std/math.blood ↗</a></div>

```blood sig
pub fn std.f64.min(a: f64, b: f64) -> f64
```

The smaller of `a` and `b` (IEEE-754-2019 `minimumNumber`): a NaN operand loses to the
number, two NaNs stay NaN, and `min(+0.0, -0.0)` is `-0.0` because the equal case reads the
sign bits instead of comparing, so the interpreter and LLVM answer with the same bits.

<div class="ref-item" id="std-f64-minimum"><a class="ref-name" href="#std-f64-minimum">std.f64.minimum</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/math.blood#L306" target="_blank" rel="noopener" title="std.f64.minimum on GitHub">std/math.blood ↗</a></div>

```blood sig
pub fn std.f64.minimum(a: f64, b: f64) -> f64
```

The smaller of `a` and `b` (IEEE-754-2019 `minimum`, matching WebAssembly `f64.min`): unlike
[`std.f64.min`](std-math.html#std-f64-min) (`minimumNumber`), a NaN operand (quiet or signaling) propagates as the
canonical quiet NaN [`std.f64.NAN`](std-math.html#std-f64-NAN), and `minimum(+0.0, -0.0)` is `-0.0` because the equal case
reads the raw bits instead of comparing, so the interpreter and LLVM answer with the same bits.

<div class="ref-item" id="std-f64-next_down"><a class="ref-name" href="#std-f64-next_down">std.f64.next_down</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/math.blood#L225" target="_blank" rel="noopener" title="std.f64.next_down on GitHub">std/math.blood ↗</a></div>

```blood sig
pub fn std.f64.next_down(x: f64) -> f64
```

The greatest `f64` strictly less than `x` (IEEE 754-2008 `nextDown`).

Maps `+0.0` and `-0.0` to the negative subnormal of least magnitude
(bits `0x8000_0000_0000_0001`), the smallest positive subnormal to `+0.0`, `+inf` to
[`std.f64.MAX`](std-math.html#std-f64-MAX), and [`std.f64.MIN`](std-math.html#std-f64-MIN) to `-inf`. Returns `-inf` and any NaN (quiet or
signaling) unchanged, inspecting only raw bits so signaling NaN never signals.

<div class="ref-item" id="std-f64-next_up"><a class="ref-name" href="#std-f64-next_up">std.f64.next_up</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/math.blood#L209" target="_blank" rel="noopener" title="std.f64.next_up on GitHub">std/math.blood ↗</a></div>

```blood sig
pub fn std.f64.next_up(x: f64) -> f64
```

The least `f64` strictly greater than `x` (IEEE 754-2008 `nextUp`).

Maps `-0.0` and `+0.0` to the smallest positive subnormal (bits `1`), the negative subnormal
of least magnitude to `-0.0`, `-inf` to [`std.f64.MIN`](std-math.html#std-f64-MIN), and [`std.f64.MAX`](std-math.html#std-f64-MAX) to `+inf`.
Returns `+inf` and any NaN (quiet or signaling) unchanged, inspecting only raw bits so
signaling NaN never signals.

<div class="ref-item" id="std-f64-pow"><a class="ref-name" href="#std-f64-pow">std.f64.pow</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/math/exp.blood#L991" target="_blank" rel="noopener" title="std.f64.pow on GitHub">std/math/exp.blood ↗</a></div>

```blood sig
pub fn std.f64.pow(x: f64, y: f64) -> f64
```

`x^y`, `pow` in C: `pow(0, 0)`, `pow(1, y)`, `pow(x, 0)` and `pow(-1, ±inf)` are `1.0`,
`pow(±0, y < 0)` is `±inf` (negative only for odd integer `y` on `-0.0`), and a negative `x`
needs a whole `y` to lend its parity for the sign (all finite `|y| >= 2^53` are even; non-integer
is NaN). Evaluated via table-driven `2^(y * log2(|x|))`, exact on all powers of 2 and within
1 ulp across `f64`.

<div class="ref-item" id="std-f64-rem_euclid"><a class="ref-name" href="#std-f64-rem_euclid">std.f64.rem_euclid</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/math.blood#L716" target="_blank" rel="noopener" title="std.f64.rem_euclid on GitHub">std/math.blood ↗</a></div>

```blood sig
pub fn std.f64.rem_euclid(x: f64, rhs: f64) -> f64
```

Least nonnegative Euclidean remainder of `x` divided by `rhs`: `x % rhs`, shifted by
`rhs.abs()` when negative (`(-7.0f64).rem_euclid(4.0)` is `1.0`), and wrapped to `0.0` if that
shift rounds up to a finite `rhs.abs()`. Returns NaN when either operand is NaN, `x` is
infinite, or `rhs` is zero.

<div class="ref-item" id="std-f64-round"><a class="ref-name" href="#std-f64-round">std.f64.round</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/math/round.blood#L84" target="_blank" rel="noopener" title="std.f64.round on GitHub">std/math/round.blood ↗</a></div>

```blood sig
pub fn std.f64.round(x: f64) -> f64
```

The nearest whole number, a tie going away from zero (`2.5` is `3.0`, `-2.5` is `-3.0`):
[`std.f64.trunc`](std-math.html#std-f64-trunc)'s fraction answered exactly, so `0.49999999999999994` is `0.0`, not the `1.0`
an `x + 0.5` would give.

<div class="ref-item" id="std-f64-round_ties_even"><a class="ref-name" href="#std-f64-round_ties_even">std.f64.round_ties_even</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/math/round.blood#L95" target="_blank" rel="noopener" title="std.f64.round_ties_even on GitHub">std/math/round.blood ↗</a></div>

```blood sig
pub fn std.f64.round_ties_even(x: f64) -> f64
```

The nearest whole number, a tie going to the even integer (`0.5` is `0.0`, `-0.5` is `-0.0`,
`1.5` is `2.0`, `2.5` is `2.0`), matching IEEE-754 `roundTiesToEven`. NaN, both infinities,
and every `|x| >= 2^52` pass through unchanged; `|x| <= 0.5` rounds to zero with `x`'s sign
kept, and `0.49999999999999994` is `0.0`, not `1.0`.

<div class="ref-item" id="std-f64-signum"><a class="ref-name" href="#std-f64-signum">std.f64.signum</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/math.blood#L691" target="_blank" rel="noopener" title="std.f64.signum on GitHub">std/math.blood ↗</a></div>

```blood sig
pub fn std.f64.signum(x: f64) -> f64
```

The sign of `x` as `1.0` (positive values, `+0.0`, and `+inf`) or `-1.0` (negative values,
`-0.0`, and `-inf`). Any NaN returns [`std.f64.NAN`](std-math.html#std-f64-NAN).

<div class="ref-item" id="std-f64-sin"><a class="ref-name" href="#std-f64-sin">std.f64.sin</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/math/trig.blood#L412" target="_blank" rel="noopener" title="std.f64.sin on GitHub">std/math/trig.blood ↗</a></div>

```blood sig
pub fn std.f64.sin(x: f64) -> f64
```

`sin x` in radians for every finite `f64`: compensated Cody-Waite below `2^26`, 1216-bit
integer Payne-Hanek beyond (within 1 ulp of exact up to `f64.MAX`; not correctly rounded to
0.5 ulp). Preserves `-0.0`; NaN and infinities give NaN.

<div class="ref-item" id="std-f64-sin_cos"><a class="ref-name" href="#std-f64-sin_cos">std.f64.sin_cos</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/math/trig.blood#L448" target="_blank" rel="noopener" title="std.f64.sin_cos on GitHub">std/math/trig.blood ↗</a></div>

```blood sig
pub fn std.f64.sin_cos(x: f64) -> (f64, f64)
```

`(sin x, cos x)` in radians for every finite `f64`, sharing a single range reduction and
bit-identical to `([`std.f64.sin`](std-math.html#std-f64-sin)(x), [`std.f64.cos`](std-math.html#std-f64-cos)(x))`. NaN and infinities give `(NaN, NaN)`.

<div class="ref-item" id="std-f64-sinh"><a class="ref-name" href="#std-f64-sinh">std.f64.sinh</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/math/exp.blood#L446" target="_blank" rel="noopener" title="std.f64.sinh on GitHub">std/math/exp.blood ↗</a></div>

```blood sig
pub fn std.f64.sinh(x: f64) -> f64
```

Hyperbolic sine `sinh x`, within 1 integer ulp of the nearest `f64` for every finite `x`
(avoiding cancellation near zero): strictly odd, preserves `±0.0` and subnormals
(`|x| < 2^-28` returns `x`), stays finite up to `|x| = 710.47586007394386`
(`0x4086_33ce_8fb9_f87d`), overflows to `±infinity` beyond (and at `±infinity`), and leaves
NaN as NaN. Uses a degree-11 Estrin Taylor polynomial on `|x| <= 0.25`, division-free
`exp64_pair_half` on `0.25 < |x| < 22.0`, and `half_exp64` above.

<div class="ref-item" id="std-f64-smoothstep"><a class="ref-name" href="#std-f64-smoothstep">std.f64.smoothstep</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/math.blood#L640" target="_blank" rel="noopener" title="std.f64.smoothstep on GitHub">std/math.blood ↗</a></div>

```blood sig
pub fn std.f64.smoothstep(edge0: f64, edge1: f64, x: f64) -> f64
```

Smooth Hermite interpolation `3t^2 - 2t^3` between `0.0` at `edge0` and `1.0` at `edge1`,
clamped outside the interval (supporting reversed edges `edge0 > edge1`). When
`edge0 == edge1`, acts as a step (`0.0` for `x < edge0`, else `1.0`). Scales finite spans
whose difference overflows by `0.5`, returns NaN if any argument is NaN, and returns NaN
when both edges are opposite infinities with finite `x`.

<div class="ref-item" id="std-f64-tan"><a class="ref-name" href="#std-f64-tan">std.f64.tan</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/math/trig.blood#L558" target="_blank" rel="noopener" title="std.f64.tan on GitHub">std/math/trig.blood ↗</a></div>

```blood sig
pub fn std.f64.tan(x: f64) -> f64
```

`tan x` in radians for every finite `f64`: within 1 ulp across `(-f64.MAX, f64.MAX)`, reusing
Cody-Waite below `2^26` and 1216-bit integer Payne-Hanek beyond. Preserves `-0.0`; NaN and
infinities give NaN.

<div class="ref-item" id="std-f64-tanh"><a class="ref-name" href="#std-f64-tanh">std.f64.tanh</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/math/exp.blood#L386" target="_blank" rel="noopener" title="std.f64.tanh on GitHub">std/math/exp.blood ↗</a></div>

```blood sig
pub fn std.f64.tanh(x: f64) -> f64
```

Hyperbolic tangent `tanh x`, within 1 ulp for every finite `x` (avoiding cancellation near
zero): strictly odd in `x`, preserves `±0.0` and subnormals (`|x| < 2^-28` returns `x`),
saturates to `±1.0` at and above `55 * ln 2 / 2` (`19.0615`) including `±infinity`, and
leaves NaN as NaN. Uses a degree-17 Estrin polynomial on `|x| <= 0.25` and a single-division
compensated `1 - 2 / (e^(2 |x|) + 1)` via `exp64_split` and `two_prod64` on
`0.25 < |x| < 20.0`, with no FMA or libm calls.

<div class="ref-item" id="std-f64-trunc"><a class="ref-name" href="#std-f64-trunc">std.f64.trunc</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/math/round.blood#L64" target="_blank" rel="noopener" title="std.f64.trunc on GitHub">std/math/round.blood ↗</a></div>

```blood sig
pub fn std.f64.trunc(x: f64) -> f64
```

`x` with its fraction dropped toward zero (`-1.5` is `-1.0`), keeping the sign in the zero it
leaves (`-0.4` is `-0.0`); every `|x| >= 2^52` and every special passes through unchanged.


## Constants

<div class="ref-item" id="std-f32-E"><a class="ref-name" href="#std-f32-E">std.f32.E</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/math.blood#L92" target="_blank" rel="noopener" title="std.f32.E on GitHub">std/math.blood ↗</a></div>

```blood sig
pub const std.f32.E: f32
```

Euler's number `e` at `f32` width (`2.7182817`).

<div class="ref-item" id="std-f32-EPSILON"><a class="ref-name" href="#std-f32-EPSILON">std.f32.EPSILON</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/math.blood#L104" target="_blank" rel="noopener" title="std.f32.EPSILON on GitHub">std/math.blood ↗</a></div>

```blood sig
pub const std.f32.EPSILON: f32
```

Machine epsilon `2^-23` (`1.1920929e-7`), the step above `1.0f32`.

<div class="ref-item" id="std-f32-HALF_PI"><a class="ref-name" href="#std-f32-HALF_PI">std.f32.HALF_PI</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/math.blood#L86" target="_blank" rel="noopener" title="std.f32.HALF_PI on GitHub">std/math.blood ↗</a></div>

```blood sig
pub const std.f32.HALF_PI: f32
```

Half of `pi`, i.e. `pi / 2`, at `f32` width (`1.5707964`).

<div class="ref-item" id="std-f32-INFINITY"><a class="ref-name" href="#std-f32-INFINITY">std.f32.INFINITY</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/math.blood#L98" target="_blank" rel="noopener" title="std.f32.INFINITY on GitHub">std/math.blood ↗</a></div>

```blood sig
pub const std.f32.INFINITY: f32
```

Positive infinity (`+inf`) at `f32` width.

<div class="ref-item" id="std-f32-INV_PI"><a class="ref-name" href="#std-f32-INV_PI">std.f32.INV_PI</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/math.blood#L89" target="_blank" rel="noopener" title="std.f32.INV_PI on GitHub">std/math.blood ↗</a></div>

```blood sig
pub const std.f32.INV_PI: f32
```

Reciprocal of `pi`, i.e. `1 / pi`, at `f32` width (`0.31830987`).

<div class="ref-item" id="std-f32-MAX"><a class="ref-name" href="#std-f32-MAX">std.f32.MAX</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/math.blood#L107" target="_blank" rel="noopener" title="std.f32.MAX on GitHub">std/math.blood ↗</a></div>

```blood sig
pub const std.f32.MAX: f32
```

Largest finite `f32` value (`3.4028235e38`).

<div class="ref-item" id="std-f32-MIN"><a class="ref-name" href="#std-f32-MIN">std.f32.MIN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/math.blood#L111" target="_blank" rel="noopener" title="std.f32.MIN on GitHub">std/math.blood ↗</a></div>

```blood sig
pub const std.f32.MIN: f32
```

Smallest (most negative) finite `f32` value (`-3.4028235e38`, i.e. `-std.f32.MAX`).
Use `std.f32.MIN_POSITIVE` for the smallest positive normal value.

<div class="ref-item" id="std-f32-MIN_POSITIVE"><a class="ref-name" href="#std-f32-MIN_POSITIVE">std.f32.MIN_POSITIVE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/math.blood#L114" target="_blank" rel="noopener" title="std.f32.MIN_POSITIVE on GitHub">std/math.blood ↗</a></div>

```blood sig
pub const std.f32.MIN_POSITIVE: f32
```

Smallest positive normal `f32` value (`2^-126`, `1.1754944e-38`).

<div class="ref-item" id="std-f32-NAN"><a class="ref-name" href="#std-f32-NAN">std.f32.NAN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/math.blood#L95" target="_blank" rel="noopener" title="std.f32.NAN on GitHub">std/math.blood ↗</a></div>

```blood sig
pub const std.f32.NAN: f32
```

Canonical quiet NaN at `f32` width (`0x7fc0_0000`).

<div class="ref-item" id="std-f32-NEG_INFINITY"><a class="ref-name" href="#std-f32-NEG_INFINITY">std.f32.NEG_INFINITY</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/math.blood#L101" target="_blank" rel="noopener" title="std.f32.NEG_INFINITY on GitHub">std/math.blood ↗</a></div>

```blood sig
pub const std.f32.NEG_INFINITY: f32
```

Negative infinity (`-inf`) at `f32` width.

<div class="ref-item" id="std-f32-PI"><a class="ref-name" href="#std-f32-PI">std.f32.PI</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/math.blood#L80" target="_blank" rel="noopener" title="std.f32.PI on GitHub">std/math.blood ↗</a></div>

```blood sig
pub const std.f32.PI: f32
```

Archimedes' constant `pi` at `f32` width (`3.1415927`).

<div class="ref-item" id="std-f32-TAU"><a class="ref-name" href="#std-f32-TAU">std.f32.TAU</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/math.blood#L83" target="_blank" rel="noopener" title="std.f32.TAU on GitHub">std/math.blood ↗</a></div>

```blood sig
pub const std.f32.TAU: f32
```

A full circle turn `2 * pi` at `f32` width (`6.2831855`).

<div class="ref-item" id="std-f64-E"><a class="ref-name" href="#std-f64-E">std.f64.E</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/math.blood#L55" target="_blank" rel="noopener" title="std.f64.E on GitHub">std/math.blood ↗</a></div>

```blood sig
pub const std.f64.E: f64
```

Euler's number `e` (`2.71828182845904523536...`).

<div class="ref-item" id="std-f64-EPSILON"><a class="ref-name" href="#std-f64-EPSILON">std.f64.EPSILON</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/math.blood#L67" target="_blank" rel="noopener" title="std.f64.EPSILON on GitHub">std/math.blood ↗</a></div>

```blood sig
pub const std.f64.EPSILON: f64
```

Machine epsilon `2^-52` (`2.220446049250313e-16`), the step above `1.0`.

<div class="ref-item" id="std-f64-HALF_PI"><a class="ref-name" href="#std-f64-HALF_PI">std.f64.HALF_PI</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/math.blood#L49" target="_blank" rel="noopener" title="std.f64.HALF_PI on GitHub">std/math.blood ↗</a></div>

```blood sig
pub const std.f64.HALF_PI: f64
```

Half of `pi`, i.e. `pi / 2` (`1.57079632679489661923...`).

<div class="ref-item" id="std-f64-INFINITY"><a class="ref-name" href="#std-f64-INFINITY">std.f64.INFINITY</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/math.blood#L61" target="_blank" rel="noopener" title="std.f64.INFINITY on GitHub">std/math.blood ↗</a></div>

```blood sig
pub const std.f64.INFINITY: f64
```

Positive infinity (`+inf`).

<div class="ref-item" id="std-f64-INV_PI"><a class="ref-name" href="#std-f64-INV_PI">std.f64.INV_PI</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/math.blood#L52" target="_blank" rel="noopener" title="std.f64.INV_PI on GitHub">std/math.blood ↗</a></div>

```blood sig
pub const std.f64.INV_PI: f64
```

Reciprocal of `pi`, i.e. `1 / pi` (`0.31830988618379067153...`).

<div class="ref-item" id="std-f64-MAX"><a class="ref-name" href="#std-f64-MAX">std.f64.MAX</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/math.blood#L70" target="_blank" rel="noopener" title="std.f64.MAX on GitHub">std/math.blood ↗</a></div>

```blood sig
pub const std.f64.MAX: f64
```

Largest finite `f64` value (`1.7976931348623157e308`).

<div class="ref-item" id="std-f64-MIN"><a class="ref-name" href="#std-f64-MIN">std.f64.MIN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/math.blood#L74" target="_blank" rel="noopener" title="std.f64.MIN on GitHub">std/math.blood ↗</a></div>

```blood sig
pub const std.f64.MIN: f64
```

Smallest (most negative) finite `f64` value (`-1.7976931348623157e308`, i.e. `-std.f64.MAX`).
Use `std.f64.MIN_POSITIVE` for the smallest positive normal value.

<div class="ref-item" id="std-f64-MIN_POSITIVE"><a class="ref-name" href="#std-f64-MIN_POSITIVE">std.f64.MIN_POSITIVE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/math.blood#L77" target="_blank" rel="noopener" title="std.f64.MIN_POSITIVE on GitHub">std/math.blood ↗</a></div>

```blood sig
pub const std.f64.MIN_POSITIVE: f64
```

Smallest positive normal `f64` value (`2^-1022`, `2.2250738585072014e-308`).

<div class="ref-item" id="std-f64-NAN"><a class="ref-name" href="#std-f64-NAN">std.f64.NAN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/math.blood#L58" target="_blank" rel="noopener" title="std.f64.NAN on GitHub">std/math.blood ↗</a></div>

```blood sig
pub const std.f64.NAN: f64
```

Canonical quiet NaN (`0x7ff8_0000_0000_0000`).

<div class="ref-item" id="std-f64-NEG_INFINITY"><a class="ref-name" href="#std-f64-NEG_INFINITY">std.f64.NEG_INFINITY</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/math.blood#L64" target="_blank" rel="noopener" title="std.f64.NEG_INFINITY on GitHub">std/math.blood ↗</a></div>

```blood sig
pub const std.f64.NEG_INFINITY: f64
```

Negative infinity (`-inf`).

<div class="ref-item" id="std-f64-PI"><a class="ref-name" href="#std-f64-PI">std.f64.PI</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/math.blood#L43" target="_blank" rel="noopener" title="std.f64.PI on GitHub">std/math.blood ↗</a></div>

```blood sig
pub const std.f64.PI: f64
```

Archimedes' constant `pi` (`3.14159265358979323846...`).

<div class="ref-item" id="std-f64-TAU"><a class="ref-name" href="#std-f64-TAU">std.f64.TAU</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/math.blood#L46" target="_blank" rel="noopener" title="std.f64.TAU on GitHub">std/math.blood ↗</a></div>

```blood sig
pub const std.f64.TAU: f64
```

A full circle turn `2 * pi` (`6.28318530717958647692...`).


## Files

| File | Items |
|---|---|
| [std/math.blood](https://github.com/anomalyco/blood/blob/v0.0.29/std/math.blood) | 56 |
| [std/math/atan.blood](https://github.com/anomalyco/blood/blob/v0.0.29/std/math/atan.blood) | 10 |
| [std/math/exp.blood](https://github.com/anomalyco/blood/blob/v0.0.29/std/math/exp.blood) | 24 |
| [std/math/round.blood](https://github.com/anomalyco/blood/blob/v0.0.29/std/math/round.blood) | 12 |
| [std/math/special.blood](https://github.com/anomalyco/blood/blob/v0.0.29/std/math/special.blood) | 4 |
| [std/math/trig.blood](https://github.com/anomalyco/blood/blob/v0.0.29/std/math/trig.blood) | 8 |
