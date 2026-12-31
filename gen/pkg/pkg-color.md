---
title: color
description: Color spaces, corrections and `.cube` LUTs. 62 public items.
---

```sh
blood pkg add color
```

This page has the README from [pkg/color](https://github.com/anomalyco/blood/tree/v0.0.29/pkg/color) at v0.0.29, then [every public item](#api). The README's code samples are upstream's and weren't compiled for this site.

Pure-Blood, zero-FFI color science (`caps: []`, no `unsafe`, no dependencies outside `std`). All
per-pixel operations allocate no heap memory (verified with `@budget(max_heap_allocs: 0)` in
`color_tests.blood`), evaluate curves and matrices in `f64`, preserve negative and HDR excursions,
and map non-finite input channels to `0.0`.

## Layout

| File | Provides |
|---|---|
| `color.blood` | `Rgb`, `Rgba` (`r`, `g`, `b`, `a` matching `ui.Color`), `Transfer` (`Linear`, `Srgb`, `Rec709`, `Gamma22`, `Gamma24`, `Pq`, `Hlg`), `from_srgb_u8`, `to_srgb_u8`, `from_rgba_u32`, `to_rgba_u32` (packed gamma-encoded sRGB `0xRRGGBBAA`, matching `shader.color_bits`), `Rgba.premultiply` / `unpremultiply`, `Rgb.relative_luminance`, `contrast_ratio` |
| `primaries.blood` | `Primaries` (`Rec709`, `Srgb`, `DisplayP3`, `Rec2020`, `AcesAP0`, `AcesAP1`), `ColorSpace` (`LinearRec709`, `LinearSrgb`, `LinearDisplayP3`, `LinearRec2020`, `Aces2065_1`, `AcesCg`), `ColorSpace.primaries`, `convert_space`, `ColorMatrix`, `ColorMatrix.to_linear_srgb`, `Primaries.to_xyz`, `Primaries.conversion` (Bradford D65 ↔ ACES adaptation), `white_balance` (linear Rec.709, Planckian fit anchored at 6500 K) |
| `correction.blood` | `exposure`, `LiftGammaGain`, `Levels`, and `Perceptual` (Oklab hue, saturation, lightness, vibrance on linear Rec.709) |
| `curve.blood` | `Knot`, `Curve`, `CurveError`, `CurveIssue` — shape-preserving Fritsch–Butland piecewise cubic Hermite curves with `O(log n)` zero-alloc sampling |
| `cube.blood` | `CubeLut`, `Interpolation` (`Trilinear`, `Tetrahedral`), `CubeError`, `CubeIssue` — strict 1D/3D Adobe `.cube` parsing (`parse`, bounded `parse_3d`) and `O(1)` zero-alloc sampling |
| `parse.blood` | `parse_hex`, `parse_rgb`, `parse_rgb_strict`, `parse_oklch`, `lookup_named` — zero-alloc `[u8]` CSS/SVG/OKLCH color parsing, plus `to_srgb_u8_f64` |
| `color_tests.blood` | Hermetic unit tests (`tests` batch, `marks: [.Leaf]`) |
| `parse_tests.blood` | Hermetic unit tests for `parse.blood` (including a `@budget(max_heap_allocs: 0)` check) |

## Quick example

```blood show
let lin = color.from_rgba_u32(0x735244ffu32).rgb()
let ap1 = color.convert_space(lin, color.ColorSpace.LinearSrgb, color.ColorSpace.AcesCg)
let lit = color.exposure(ap1, 0.5)
let back = color.convert_space(lit, color.ColorSpace.AcesCg, color.ColorSpace.LinearSrgb)
let packed = color.to_rgba_u32(back.with_alpha(1.0))
```

## Contract notes

- **Transfer independence:** Decode with `Transfer.decode` / `decode_rgb` before grading or
  converting primaries; encode back only for storage or display.
- **Extended range:** Transfer curves reflect through the origin (`copysign`), `ColorMatrix` and
  `exposure` do not clip gamuts or highlights above `1.0`, and `f64` intermediates saturate only at
  the finite `f32` boundary (`±3.4028235e38`).
- **Non-finite hygiene:** `NaN` and `±inf` input channels become `0.0`; `CubeLut.sample` clamps
  `NaN` to `domain_min`; invalid correction controls fall back to neutral; `Rgba.unpremultiply`
  returns `Rgba.clear()` when `a <= 0.0`.
- **`.cube` parsing:** Accepts LF/CRLF/CR, an optional UTF-8 BOM, full-line or trailing `#`
  comments, and matching DaVinci Resolve `LUT_1D_INPUT_RANGE` / `LUT_3D_INPUT_RANGE` headers as
  uniform domain bounds (one 1D or 3D table per file; combining with `DOMAIN_MIN` / `DOMAIN_MAX`
  is rejected as duplicate). `parse_3d` enforces `max_side` before reserving storage and returns
  the red-fastest `(side, domain_min, domain_max, data)` tuple without copying samples.

## API

Generated with `blood map` and `blood show` from blood 0.0.29. Parameters borrow unless the signature says `mut` or `move`.

<div class="ref-start"></div>

## Structs

<div class="ref-item" id="color-ColorMatrix"><a class="ref-name" href="#color-ColorMatrix">color.ColorMatrix</a><a class="ref-of" href="#of-color-ColorMatrix">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/color/primaries.blood#L45" target="_blank" rel="noopener" title="color.ColorMatrix on GitHub">pkg/color/primaries.blood ↗</a></div>

```blood sig
pub struct color.ColorMatrix { x: [f64; 3], y: [f64; 3], z: [f64; 3] }
```

Row-major `3x3` `f64` matrix acting on column vectors.

<div class="ref-members" id="of-color-ColorMatrix">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="color-ColorMatrix-apply" data-of="color.ColorMatrix"><a class="ref-name" href="#color-ColorMatrix-apply">color.ColorMatrix.apply</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/color/primaries.blood#L63" target="_blank" rel="noopener" title="color.ColorMatrix.apply on GitHub">pkg/color/primaries.blood ↗</a></div>

```blood sig
pub fn color.ColorMatrix.apply(m: ColorMatrix, rgb: Rgb) -> Rgb
```

Multiply `m` by cleaned `rgb`, saturating outputs to the finite `f32` range.

<div class="ref-item" id="color-ColorMatrix-to_linear_srgb" data-of="color.ColorMatrix"><a class="ref-name" href="#color-ColorMatrix-to_linear_srgb">color.ColorMatrix.to_linear_srgb</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/color/primaries.blood#L169" target="_blank" rel="noopener" title="color.ColorMatrix.to_linear_srgb on GitHub">pkg/color/primaries.blood ↗</a></div>

```blood sig
pub fn color.ColorMatrix.to_linear_srgb(to_xyz: ColorMatrix, white: [f64; 3]) -> Option<ColorMatrix>
```

Builds a matrix converting linear source RGB to linear D65 sRGB using Bradford chromatic
adaptation to D65 (skipped when `white` equals D65). `to_xyz` maps linear source RGB to XYZ,
and `white` is the source reference white XYZ tristimulus (`Y = 1`). Returns `.None` if any
entry of `to_xyz`, `white`, or the result matrix is non-finite, `white[1] <= 0.0`, or any
source Bradford cone response is non-finite or `<= 1.0e-6`.

</div>

<div class="ref-item" id="color-CubeError"><a class="ref-name" href="#color-CubeError">color.CubeError</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/color/cube.blood#L29" target="_blank" rel="noopener" title="color.CubeError on GitHub">pkg/color/cube.blood ↗</a></div>

```blood sig
pub struct color.CubeError { line: u64, kind: CubeIssue }
```

Physical line, one-based. A truncated file reports the first missing line.

<div class="ref-item" id="color-CubeLut"><a class="ref-name" href="#color-CubeLut">color.CubeLut</a><a class="ref-of" href="#of-color-CubeLut">3 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/color/cube.blood#L32" target="_blank" rel="noopener" title="color.CubeLut on GitHub">pkg/color/cube.blood ↗</a></div>

```blood sig
pub struct color.CubeLut
```

Validated 1D or 3D Adobe `.cube` lookup table stored in red-fastest order.

<div class="ref-members" id="of-color-CubeLut">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="color-CubeLut-parse" data-of="color.CubeLut"><a class="ref-name" href="#color-CubeLut-parse">color.CubeLut.parse</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/color/cube.blood#L246" target="_blank" rel="noopener" title="color.CubeLut.parse on GitHub">pkg/color/cube.blood ↗</a></div>

```blood sig
pub fn color.CubeLut.parse(source: str) -> CubeLut fails { CubeError }
```

Parse a single-table 1D or 3D `.cube` string. Accepts LF, CRLF and CR, an optional UTF-8 BOM,
full-line or trailing `#` comments, and Resolve `LUT_1D_INPUT_RANGE` / `LUT_3D_INPUT_RANGE`
headers as uniform domain bounds (mismatched dimension fails `InvalidDomain`; combining with
`DOMAIN_MIN` or `DOMAIN_MAX` fails `DuplicateHeader`).

<div class="ref-item" id="color-CubeLut-parse_3d" data-of="color.CubeLut"><a class="ref-name" href="#color-CubeLut-parse_3d">color.CubeLut.parse_3d</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/color/cube.blood#L252" target="_blank" rel="noopener" title="color.CubeLut.parse_3d on GitHub">pkg/color/cube.blood ↗</a></div>

```blood sig
pub fn color.CubeLut.parse_3d(source: str, max_side: u64) -> (u64, Rgb, Rgb, Vec<Rgb>) fails { CubeError }
```

Bound the side before reserving any rows. Hand off the validated 3D grid in file order
(red fastest), without copying its samples or exposing mutable `CubeLut` internals.

<div class="ref-item" id="color-CubeLut-sample" data-of="color.CubeLut"><a class="ref-name" href="#color-CubeLut-sample">color.CubeLut.sample</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/color/cube.blood#L364" target="_blank" rel="noopener" title="color.CubeLut.sample on GitHub">pkg/color/cube.blood ↗</a></div>

```blood sig
pub fn color.CubeLut.sample(lut: CubeLut, c: Rgb, mode: Interpolation) -> Rgb
```

Sample `lut` at `c` in `O(1)` without allocating. Inputs clamp to the LUT domain (`NaN`
picks `domain_min`). A 1D table ignores `mode` and interpolates each channel independently.

</div>

<div class="ref-item" id="color-Curve"><a class="ref-name" href="#color-Curve">color.Curve</a><a class="ref-of" href="#of-color-Curve">3 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/color/curve.blood#L22" target="_blank" rel="noopener" title="color.Curve on GitHub">pkg/color/curve.blood ↗</a></div>

```blood sig
pub struct color.Curve
```

Compiled monotone piecewise cubic Hermite curve (Fritsch–Butland tangents).

<div class="ref-members" id="of-color-Curve">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="color-Curve-apply" data-of="color.Curve"><a class="ref-name" href="#color-Curve-apply">color.Curve.apply</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/color/curve.blood#L208" target="_blank" rel="noopener" title="color.Curve.apply on GitHub">pkg/color/curve.blood ↗</a></div>

```blood sig
pub fn color.Curve.apply(curve: Curve, c: Rgb) -> Rgb
```

Apply `curve` independently to all three channels of `c`.

<div class="ref-item" id="color-Curve-new" data-of="color.Curve"><a class="ref-name" href="#color-Curve-new">color.Curve.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/color/curve.blood#L53" target="_blank" rel="noopener" title="color.Curve.new on GitHub">pkg/color/curve.blood ↗</a></div>

```blood sig
pub fn color.Curve.new(points: [Knot]) -> Curve fails { CurveError }
```

Compile at least two finite knots with strictly increasing `x`. Errors use zero-based indices.

<div class="ref-item" id="color-Curve-sample" data-of="color.Curve"><a class="ref-name" href="#color-Curve-sample">color.Curve.sample</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/color/curve.blood#L151" target="_blank" rel="noopener" title="color.Curve.sample on GitHub">pkg/color/curve.blood ↗</a></div>

```blood sig
pub fn color.Curve.sample(curve: Curve, value: f32) -> f32
```

Evaluate `curve` at `value` in `O(log n)` without allocating. Non-finite inputs sample `0.0`.

</div>

<div class="ref-item" id="color-CurveError"><a class="ref-name" href="#color-CurveError">color.CurveError</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/color/curve.blood#L16" target="_blank" rel="noopener" title="color.CurveError on GitHub">pkg/color/curve.blood ↗</a></div>

```blood sig
pub struct color.CurveError { kind: CurveIssue, index: u64 }
```

Validation failure returned by `Curve.new`, with a zero-based knot index.

<div class="ref-item" id="color-Knot"><a class="ref-name" href="#color-Knot">color.Knot</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/color/curve.blood#L8" target="_blank" rel="noopener" title="color.Knot on GitHub">pkg/color/curve.blood ↗</a></div>

```blood sig
pub struct color.Knot { x: f32, y: f32 }
```

One `(x, y)` control point of a `Curve`.

<div class="ref-item" id="color-Levels"><a class="ref-name" href="#color-Levels">color.Levels</a><a class="ref-of" href="#of-color-Levels">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/color/correction.blood#L69" target="_blank" rel="noopener" title="color.Levels on GitHub">pkg/color/correction.blood ↗</a></div>

```blood sig
pub struct color.Levels { input_black: f32, input_white: f32, gamma: f32, output_black: f32, output_white: f32 }
```

Map the input range to the output range with a signed `1/gamma` power between them.
Continues outside both endpoints. A collapsed, reversed or non-finite input range bypasses
the adjustment; a reversed output range makes a negative.

<div class="ref-members" id="of-color-Levels">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="color-Levels-apply" data-of="color.Levels"><a class="ref-name" href="#color-Levels-apply">color.Levels.apply</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/color/correction.blood#L94" target="_blank" rel="noopener" title="color.Levels.apply on GitHub">pkg/color/correction.blood ↗</a></div>

```blood sig
pub fn color.Levels.apply(l: Levels, rgb: Rgb) -> Rgb
```

Apply the levels mapping to `rgb`.

</div>

<div class="ref-item" id="color-LiftGammaGain"><a class="ref-name" href="#color-LiftGammaGain">color.LiftGammaGain</a><a class="ref-of" href="#of-color-LiftGammaGain">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/color/correction.blood#L42" target="_blank" rel="noopener" title="color.LiftGammaGain on GitHub">pkg/color/correction.blood ↗</a></div>

```blood sig
pub struct color.LiftGammaGain { lift: Rgb, gamma: Rgb, gain: Rgb }
```

Independent shadow and highlight wheels, followed by a midtone power. Before gamma,
input zero lands on `lift` and input one on `gain`, even when the two wheels differ.

<div class="ref-members" id="of-color-LiftGammaGain">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="color-LiftGammaGain-apply" data-of="color.LiftGammaGain"><a class="ref-name" href="#color-LiftGammaGain-apply">color.LiftGammaGain.apply</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/color/correction.blood#L58" target="_blank" rel="noopener" title="color.LiftGammaGain.apply on GitHub">pkg/color/correction.blood ↗</a></div>

```blood sig
pub fn color.LiftGammaGain.apply(w: LiftGammaGain, rgb: Rgb) -> Rgb
```

Apply lift, gain and midtone gamma to `rgb`.

</div>

<div class="ref-item" id="color-Perceptual"><a class="ref-name" href="#color-Perceptual">color.Perceptual</a><a class="ref-of" href="#of-color-Perceptual">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/color/correction.blood#L189" target="_blank" rel="noopener" title="color.Perceptual on GitHub">pkg/color/correction.blood ↗</a></div>

```blood sig
pub struct color.Perceptual { hue_deg: f32, saturation: f32, lightness: f32, vibrance: f32 }
```

Hue rotation in degrees, chroma multiplier (`0..4`), additive Oklab lightness (`-1..1`),
then vibrance (`-1..1`). Set just one or combine all four in one Oklab round trip.

<div class="ref-members" id="of-color-Perceptual">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="color-Perceptual-apply" data-of="color.Perceptual"><a class="ref-name" href="#color-Perceptual-apply">color.Perceptual.apply</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/color/correction.blood#L198" target="_blank" rel="noopener" title="color.Perceptual.apply on GitHub">pkg/color/correction.blood ↗</a></div>

```blood sig
pub fn color.Perceptual.apply(p: Perceptual, rgb: Rgb) -> Rgb
```

Apply the perceptual adjustment to linear Rec.709 `rgb`.

</div>

<div class="ref-item" id="color-Rgb"><a class="ref-name" href="#color-Rgb">color.Rgb</a><a class="ref-of" href="#of-color-Rgb">6 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/color/color.blood#L10" target="_blank" rel="noopener" title="color.Rgb on GitHub">pkg/color/color.blood ↗</a></div>

```blood sig
pub struct color.Rgb { r: f32, g: f32, b: f32 }
```

Straight linear RGB (three `f32` channels, no alpha).

<div class="ref-members" id="of-color-Rgb">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="color-Rgb-clean" data-of="color.Rgb"><a class="ref-name" href="#color-Rgb-clean">color.Rgb.clean</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/color/color.blood#L36" target="_blank" rel="noopener" title="color.Rgb.clean on GitHub">pkg/color/color.blood ↗</a></div>

```blood sig
pub fn color.Rgb.clean(c: Rgb) -> Rgb
```

Replace any non-finite (`NaN`, `±inf`) channel with `0.0`.

<div class="ref-item" id="color-Rgb-from_srgb_u8" data-of="color.Rgb"><a class="ref-name" href="#color-Rgb-from_srgb_u8">color.Rgb.from_srgb_u8</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/color/color.blood#L46" target="_blank" rel="noopener" title="color.Rgb.from_srgb_u8 on GitHub">pkg/color/color.blood ↗</a></div>

```blood sig
pub fn color.Rgb.from_srgb_u8(r: u8, g: u8, b: u8) -> Rgb
```

Decode three sRGB `0..=255` bytes into linear sRGB `Rgb`.

<div class="ref-item" id="color-Rgb-new" data-of="color.Rgb"><a class="ref-name" href="#color-Rgb-new">color.Rgb.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/color/color.blood#L32" target="_blank" rel="noopener" title="color.Rgb.new on GitHub">pkg/color/color.blood ↗</a></div>

```blood sig
pub fn color.Rgb.new(r: f32, g: f32, b: f32) -> Rgb
```

Construct an `Rgb` from linear `f32` channels.

<div class="ref-item" id="color-Rgb-relative_luminance" data-of="color.Rgb"><a class="ref-name" href="#color-Rgb-relative_luminance">color.Rgb.relative_luminance</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/color/color.blood#L67" target="_blank" rel="noopener" title="color.Rgb.relative_luminance on GitHub">pkg/color/color.blood ↗</a></div>

```blood sig
pub fn color.Rgb.relative_luminance(c: Rgb) -> f64
```

WCAG 2.1 relative luminance of linear sRGB `c` in `[0.0, 1.0]`, using the normative
`0.2126 / 0.7152 / 0.0722` weights (distinct from `Primaries.to_xyz`'s full-precision Y row).
Non-finite channels (`NaN`, `+/-Inf`) become `0.0` via `Rgb.clean`, and finite channels clamp
to `[0.0, 1.0]`.

<div class="ref-item" id="color-Rgb-to_srgb_u8" data-of="color.Rgb"><a class="ref-name" href="#color-Rgb-to_srgb_u8">color.Rgb.to_srgb_u8</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/color/color.blood#L53" target="_blank" rel="noopener" title="color.Rgb.to_srgb_u8 on GitHub">pkg/color/color.blood ↗</a></div>

```blood sig
pub fn color.Rgb.to_srgb_u8(c: Rgb) -> [u8; 3]
```

Encode linear sRGB `Rgb` into three sRGB `0..=255` bytes, clamping outside `[0.0, 1.0]`
and mapping non-finite channels to `0`.

<div class="ref-item" id="color-Rgb-with_alpha" data-of="color.Rgb"><a class="ref-name" href="#color-Rgb-with_alpha">color.Rgb.with_alpha</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/color/color.blood#L42" target="_blank" rel="noopener" title="color.Rgb.with_alpha on GitHub">pkg/color/color.blood ↗</a></div>

```blood sig
pub fn color.Rgb.with_alpha(c: Rgb, a: f32) -> Rgba
```

Attach a linear alpha channel to `c`.

</div>

<div class="ref-item" id="color-Rgba"><a class="ref-name" href="#color-Rgba">color.Rgba</a><a class="ref-of" href="#of-color-Rgba">6 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/color/color.blood#L15" target="_blank" rel="noopener" title="color.Rgba on GitHub">pkg/color/color.blood ↗</a></div>

```blood sig
pub struct color.Rgba { r: f32, g: f32, b: f32, a: f32 }
```

Linear RGBA (four `f32` channels). Straight alpha unless converted with `Rgba.premultiply`.
Matches `ui.Color`'s field layout and names.

<div class="ref-members" id="of-color-Rgba">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="color-Rgba-clean" data-of="color.Rgba"><a class="ref-name" href="#color-Rgba-clean">color.Rgba.clean</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/color/color.blood#L100" target="_blank" rel="noopener" title="color.Rgba.clean on GitHub">pkg/color/color.blood ↗</a></div>

```blood sig
pub fn color.Rgba.clean(c: Rgba) -> Rgba
```

Replace any non-finite (`NaN`, `±inf`) channel with `0.0`.

<div class="ref-item" id="color-Rgba-clear" data-of="color.Rgba"><a class="ref-name" href="#color-Rgba-clear">color.Rgba.clear</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/color/color.blood#L92" target="_blank" rel="noopener" title="color.Rgba.clear on GitHub">pkg/color/color.blood ↗</a></div>

```blood sig
pub fn color.Rgba.clear() -> Rgba
```

Transparent black (`0, 0, 0, 0`).

<div class="ref-item" id="color-Rgba-new" data-of="color.Rgba"><a class="ref-name" href="#color-Rgba-new">color.Rgba.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/color/color.blood#L88" target="_blank" rel="noopener" title="color.Rgba.new on GitHub">pkg/color/color.blood ↗</a></div>

```blood sig
pub fn color.Rgba.new(r: f32, g: f32, b: f32, a: f32) -> Rgba
```

Construct an `Rgba` from linear `f32` channels.

<div class="ref-item" id="color-Rgba-premultiply" data-of="color.Rgba"><a class="ref-name" href="#color-Rgba-premultiply">color.Rgba.premultiply</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/color/color.blood#L107" target="_blank" rel="noopener" title="color.Rgba.premultiply on GitHub">pkg/color/color.blood ↗</a></div>

```blood sig
pub fn color.Rgba.premultiply(c: Rgba) -> Rgba
```

Premultiply straight linear `Rgba` by its alpha. Non-finite channels become zero first
(avoiding `inf * 0 = NaN`); products saturate to the finite `f32` range.

<div class="ref-item" id="color-Rgba-rgb" data-of="color.Rgba"><a class="ref-name" href="#color-Rgba-rgb">color.Rgba.rgb</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/color/color.blood#L96" target="_blank" rel="noopener" title="color.Rgba.rgb on GitHub">pkg/color/color.blood ↗</a></div>

```blood sig
pub fn color.Rgba.rgb(c: Rgba) -> Rgb
```

Drop the alpha channel, returning the `Rgb` triplet unchanged.

<div class="ref-item" id="color-Rgba-unpremultiply" data-of="color.Rgba"><a class="ref-name" href="#color-Rgba-unpremultiply">color.Rgba.unpremultiply</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/color/color.blood#L116" target="_blank" rel="noopener" title="color.Rgba.unpremultiply on GitHub">pkg/color/color.blood ↗</a></div>

```blood sig
pub fn color.Rgba.unpremultiply(c: Rgba) -> Rgba
```

Convert premultiplied linear `Rgba` back to straight alpha. Non-finite channels become zero;
zero or negative alpha returns `Rgba.clear()`; quotients saturate to the finite `f32` range.

</div>


## Enums

<div class="ref-item" id="color-ColorSpace"><a class="ref-name" href="#color-ColorSpace">color.ColorSpace</a><a class="ref-of" href="#of-color-ColorSpace">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/color/primaries.blood#L12" target="_blank" rel="noopener" title="color.ColorSpace on GitHub">pkg/color/primaries.blood ↗</a></div>

```blood sig
pub enum color.ColorSpace { LinearRec709, LinearSrgb, LinearDisplayP3, LinearRec2020, Aces2065_1, AcesCg }
```

Explicit linear RGB working color space, aligned one-to-one with `Primaries`.

<div class="ref-members" id="of-color-ColorSpace">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="color-ColorSpace-primaries" data-of="color.ColorSpace"><a class="ref-name" href="#color-ColorSpace-primaries">color.ColorSpace.primaries</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/color/primaries.blood#L23" target="_blank" rel="noopener" title="color.ColorSpace.primaries on GitHub">pkg/color/primaries.blood ↗</a></div>

```blood sig
pub fn color.ColorSpace.primaries(space: ColorSpace) -> Primaries
```

Return the primary chromaticity set and reference white of `space`.

</div>

<div class="ref-item" id="color-CubeIssue"><a class="ref-name" href="#color-CubeIssue">color.CubeIssue</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/color/cube.blood#L13" target="_blank" rel="noopener" title="color.CubeIssue on GitHub">pkg/color/cube.blood ↗</a></div>

```blood sig
pub enum color.CubeIssue { MissingSize, InvalidSize, DuplicateHeader, LateHeader, UnknownHeader, InvalidTitle, ColumnCount, InvalidNumber, InvalidDomain, TooFewRows, TooManyRows }
```

Why `CubeLut.parse` or `CubeLut.parse_3d` rejected a `.cube` payload.

<div class="ref-item" id="color-CurveIssue"><a class="ref-name" href="#color-CurveIssue">color.CurveIssue</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/color/curve.blood#L12" target="_blank" rel="noopener" title="color.CurveIssue on GitHub">pkg/color/curve.blood ↗</a></div>

```blood sig
pub enum color.CurveIssue { TooFewKnots, NonFinite, Unordered }
```

Why `Curve.new` rejected its knot slice.

<div class="ref-item" id="color-Interpolation"><a class="ref-name" href="#color-Interpolation">color.Interpolation</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/color/cube.blood#L9" target="_blank" rel="noopener" title="color.Interpolation on GitHub">pkg/color/cube.blood ↗</a></div>

```blood sig
pub enum color.Interpolation { Trilinear, Tetrahedral }
```

3D lookup interpolation kernel used by `CubeLut.sample`.

<div class="ref-item" id="color-Primaries"><a class="ref-name" href="#color-Primaries">color.Primaries</a><a class="ref-of" href="#of-color-Primaries">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/color/primaries.blood#L8" target="_blank" rel="noopener" title="color.Primaries on GitHub">pkg/color/primaries.blood ↗</a></div>

```blood sig
pub enum color.Primaries { Rec709, Srgb, DisplayP3, Rec2020, AcesAP0, AcesAP1 }
```

RGB primary chromaticities paired with their native reference white (D65 or ACES D60).

<div class="ref-members" id="of-color-Primaries">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="color-Primaries-conversion" data-of="color.Primaries"><a class="ref-name" href="#color-Primaries-conversion">color.Primaries.conversion</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/color/primaries.blood#L151" target="_blank" rel="noopener" title="color.Primaries.conversion on GitHub">pkg/color/primaries.blood ↗</a></div>

```blood sig
pub fn color.Primaries.conversion(src: Primaries, dst: Primaries) -> ColorMatrix
```

Linear source RGB to linear destination RGB, including D65 ↔ ACES white adaptation.

<div class="ref-item" id="color-Primaries-to_xyz" data-of="color.Primaries"><a class="ref-name" href="#color-Primaries-to_xyz">color.Primaries.to_xyz</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/color/primaries.blood#L145" target="_blank" rel="noopener" title="color.Primaries.to_xyz on GitHub">pkg/color/primaries.blood ↗</a></div>

```blood sig
pub fn color.Primaries.to_xyz(p: Primaries) -> ColorMatrix
```

Solve `P s = white` for the three scales. `P diag(s)` takes RGB to native-white XYZ.

</div>

<div class="ref-item" id="color-Transfer"><a class="ref-name" href="#color-Transfer">color.Transfer</a><a class="ref-of" href="#of-color-Transfer">4 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/color/color.blood#L125" target="_blank" rel="noopener" title="color.Transfer on GitHub">pkg/color/color.blood ↗</a></div>

```blood sig
pub enum color.Transfer { Linear, Srgb, Rec709, Gamma22, Gamma24, Pq, Hlg }
```

Electro-optical / opto-electronic transfer function, independent of primaries.

- `Pq`: ST 2084: 1 linear = 10,000 cd/m², 0.01 linear = 100 cd/m².
- `Hlg`: BT.2100 scene OETF, not the display OOTF. 1/12 linear encodes to 0.5.

<div class="ref-members" id="of-color-Transfer">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="color-Transfer-decode" data-of="color.Transfer"><a class="ref-name" href="#color-Transfer-decode">color.Transfer.decode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/color/color.blood#L184" target="_blank" rel="noopener" title="color.Transfer.decode on GitHub">pkg/color/color.blood ↗</a></div>

```blood sig
pub fn color.Transfer.decode(t: Transfer, signal: f64) -> f64
```

Signal to linear light. PQ codes below black decode to zero. Saturate only at `f32` range.

<div class="ref-item" id="color-Transfer-decode_rgb" data-of="color.Transfer"><a class="ref-name" href="#color-Transfer-decode_rgb">color.Transfer.decode_rgb</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/color/color.blood#L212" target="_blank" rel="noopener" title="color.Transfer.decode_rgb on GitHub">pkg/color/color.blood ↗</a></div>

```blood sig
pub fn color.Transfer.decode_rgb(t: Transfer, c: Rgb) -> Rgb
```

Decode all three channels of `c` from signal to linear light.

<div class="ref-item" id="color-Transfer-encode" data-of="color.Transfer"><a class="ref-name" href="#color-Transfer-encode">color.Transfer.encode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/color/color.blood#L163" target="_blank" rel="noopener" title="color.Transfer.encode on GitHub">pkg/color/color.blood ↗</a></div>

```blood sig
pub fn color.Transfer.encode(t: Transfer, linear: f64) -> f64
```

Linear light to signal. PQ black is `c1^m2`, not an arbitrary black offset.

<div class="ref-item" id="color-Transfer-encode_rgb" data-of="color.Transfer"><a class="ref-name" href="#color-Transfer-encode_rgb">color.Transfer.encode_rgb</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/color/color.blood#L206" target="_blank" rel="noopener" title="color.Transfer.encode_rgb on GitHub">pkg/color/color.blood ↗</a></div>

```blood sig
pub fn color.Transfer.encode_rgb(t: Transfer, c: Rgb) -> Rgb
```

Encode all three channels of `c` from linear light to signal.

</div>


## Functions

<div class="ref-item" id="color-contrast_ratio"><a class="ref-name" href="#color-contrast_ratio">color.contrast_ratio</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/color/color.blood#L78" target="_blank" rel="noopener" title="color.contrast_ratio on GitHub">pkg/color/color.blood ↗</a></div>

```blood sig
pub fn color.contrast_ratio(a: Rgb, b: Rgb) -> f64
```

WCAG 2.1 contrast ratio `(L1 + 0.05) / (L2 + 0.05)` between two linear sRGB colors,
symmetric in `[1.0, 21.0]`. Uses `Rgb.relative_luminance`, so non-finite channels become
`0.0` and finite channels clamp to `[0.0, 1.0]`.

<div class="ref-item" id="color-convert_space"><a class="ref-name" href="#color-convert_space">color.convert_space</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/color/primaries.blood#L38" target="_blank" rel="noopener" title="color.convert_space on GitHub">pkg/color/primaries.blood ↗</a></div>

```blood sig
pub fn color.convert_space(rgb: Rgb, from: ColorSpace, to: ColorSpace) -> Rgb
```

Convert straight linear `rgb` from `from` to `to` without gamut clipping, including Bradford
chromatic adaptation when reference whites differ. Non-finite channels become zero.
For large pixel buffers, reuse `from.primaries().conversion(to.primaries())` directly.

<div class="ref-item" id="color-exposure"><a class="ref-name" href="#color-exposure">color.exposure</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/color/correction.blood#L17" target="_blank" rel="noopener" title="color.exposure on GitHub">pkg/color/correction.blood ↗</a></div>

```blood sig
pub fn color.exposure(rgb: Rgb, stops: f32) -> Rgb
```

Multiply light by `2^stops`, bounded to `±32` stops.

<div class="ref-item" id="color-from_rgba_u32"><a class="ref-name" href="#color-from_rgba_u32">color.from_rgba_u32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/color/color.blood#L298" target="_blank" rel="noopener" title="color.from_rgba_u32 on GitHub">pkg/color/color.blood ↗</a></div>

```blood sig
pub fn color.from_rgba_u32(bits: u32) -> Rgba
```

Unpack a gamma-encoded sRGB `0xRRGGBBAA` word into straight linear sRGB `Rgba`.
Matches the `0xRRGGBBAA` encoding used by `shader.color_bits`.

<div class="ref-item" id="color-from_srgb_u8"><a class="ref-name" href="#color-from_srgb_u8">color.from_srgb_u8</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/color/color.blood#L254" target="_blank" rel="noopener" title="color.from_srgb_u8 on GitHub">pkg/color/color.blood ↗</a></div>

```blood sig
pub fn color.from_srgb_u8(v: u8) -> f32
```

Decode one sRGB `0..=255` byte to a linear `f32` in `[0.0, 1.0]`.

<div class="ref-item" id="color-lookup_named"><a class="ref-name" href="#color-lookup_named">color.lookup_named</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/color/parse.blood#L377" target="_blank" rel="noopener" title="color.lookup_named on GitHub">pkg/color/parse.blood ↗</a></div>

```blood sig
pub fn color.lookup_named(bytes: [u8]) -> Option<u32>
```

Look up one of the 148 standard SVG 1.1 / CSS Color 4 named colors (ASCII case-insensitive,
excluding `transparent`) and return packed opaque `0xRRGGBBFF`. Does not trim whitespace.

<div class="ref-item" id="color-parse_hex"><a class="ref-name" href="#color-parse_hex">color.parse_hex</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/color/parse.blood#L190" target="_blank" rel="noopener" title="color.parse_hex on GitHub">pkg/color/parse.blood ↗</a></div>

```blood sig
pub fn color.parse_hex(bytes: [u8]) -> Option<u32>
```

Parse a CSS/SVG hex color (`#rgb`, `#rgba`, `#rrggbb`, or `#rrggbbaa`) into packed
gamma-encoded sRGB `0xRRGGBBAA`. Rejects surrounding whitespace and any other length.

<div class="ref-item" id="color-parse_oklch"><a class="ref-name" href="#color-parse_oklch">color.parse_oklch</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/color/parse.blood#L338" target="_blank" rel="noopener" title="color.parse_oklch on GitHub">pkg/color/parse.blood ↗</a></div>

```blood sig
pub fn color.parse_oklch(bytes: [u8]) -> Option<u32>
```

Parse CSS `oklch(L C H [/ A])` (ASCII case-insensitive) into packed gamma-encoded sRGB
`0xRRGGBBAA`. Accepts `L` in `0..1` or `%` (clamped to `0..1`),
`C` as a number or `%` of `0.4` (negative chroma
clamped to `0`), `H` in finite degrees with optional `deg` suffix, and optional `/ A` in
`0..1` or `%` (clamped to `0..1`), with `L`, `C`, and `H` separated by ASCII whitespace
(` `, `\t`, `\n`, `\r`) or a single optional comma. Without commas, missing `none` components
(ASCII case-insensitive) resolve to `0`; comma-separated input rejects `none`. Intermediate
Oklab-to-linear channels stay in `f64` and encode via
`to_srgb_u8_f64` to preserve rounding precision; out-of-gamut finite channels clamp to
`[0, 255]` and non-finite intermediate channels map to `0`. Rejects surrounding whitespace.

<div class="ref-item" id="color-parse_rgb"><a class="ref-name" href="#color-parse_rgb">color.parse_rgb</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/color/parse.blood#L233" target="_blank" rel="noopener" title="color.parse_rgb on GitHub">pkg/color/parse.blood ↗</a></div>

```blood sig
pub fn color.parse_rgb(bytes: [u8]) -> Option<u32>
```

Parse a CSS `rgb(...)` or `rgba(...)` function (ASCII case-insensitive) into packed
gamma-encoded sRGB `0xRRGGBBAA`. Accepts either legacy comma-separated channels (with an
optional fourth alpha channel after `,`) or modern ASCII-whitespace-separated (` `, `\t`,
`\n`, `\r`) channels (with an optional fourth alpha channel after `/`), rejecting mixed
separators. RGB channels are finite numbers or percentages (clamped to `0..=255`); alpha is
a finite number or percentage (clamped to `0..=1`), rounding each non-negative channel in
`f64` (`+ 0.5`). Modern syntax also resolves missing `none` components (ASCII case-insensitive)
to `0`; legacy comma syntax rejects `none`. Rejects surrounding whitespace.

<div class="ref-item" id="color-parse_rgb_strict"><a class="ref-name" href="#color-parse_rgb_strict">color.parse_rgb_strict</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/color/parse.blood#L287" target="_blank" rel="noopener" title="color.parse_rgb_strict on GitHub">pkg/color/parse.blood ↗</a></div>

```blood sig
pub fn color.parse_rgb_strict(bytes: [u8]) -> Option<Rgba>
```

Parse strict legacy `rgb(r, g, b)` or `rgba(r, g, b, a)` (ASCII case-insensitive) into
straight linear sRGB `Rgba`, preserving unquantized `f32` alpha. Requires exactly three
comma-separated unsigned decimal integers in `0..=255` (1–3 digits, no signs or percentages),
plus a fourth comma-separated plain decimal alpha (clamped to `0.0..=1.0`, no exponents or
percentages) when and only when written `rgba(...)`. Rejects surrounding whitespace.

<div class="ref-item" id="color-to_rgba_u32"><a class="ref-name" href="#color-to_rgba_u32">color.to_rgba_u32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/color/color.blood#L309" target="_blank" rel="noopener" title="color.to_rgba_u32 on GitHub">pkg/color/color.blood ↗</a></div>

```blood sig
pub fn color.to_rgba_u32(c: Rgba) -> u32
```

Pack straight linear sRGB `Rgba` into gamma-encoded sRGB `0xRRGGBBAA`, clamping each
channel to `[0.0, 1.0]` and mapping non-finite channels to `0`.

<div class="ref-item" id="color-to_srgb_u8"><a class="ref-name" href="#color-to_srgb_u8">color.to_srgb_u8</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/color/color.blood#L281" target="_blank" rel="noopener" title="color.to_srgb_u8 on GitHub">pkg/color/color.blood ↗</a></div>

```blood sig
pub fn color.to_srgb_u8(linear: f32) -> u8
```

Encode a linear `f32` to an sRGB `0..=255` byte, clamping outside `[0.0, 1.0]`
and mapping non-finite inputs to `0`.

<div class="ref-item" id="color-to_srgb_u8_f64"><a class="ref-name" href="#color-to_srgb_u8_f64">color.to_srgb_u8_f64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/color/parse.blood#L319" target="_blank" rel="noopener" title="color.to_srgb_u8_f64 on GitHub">pkg/color/parse.blood ↗</a></div>

```blood sig
pub fn color.to_srgb_u8_f64(linear: f64) -> u8
```

Encode a linear `f64` channel to an sRGB `0..=255` byte via `Transfer.Srgb`, clamping
finite values to `[0.0, 1.0]` and mapping non-finite values (`NaN`, `±inf`) to `0`.

Kept beside `to_srgb_u8` (`f32`) to preserve `f64` rounding precision for OKLCH and
shader output instead of narrowing linear channels to `f32` before encoding.

<div class="ref-item" id="color-white_balance"><a class="ref-name" href="#color-white_balance">color.white_balance</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/color/primaries.blood#L207" target="_blank" rel="noopener" title="color.white_balance on GitHub">pkg/color/primaries.blood ↗</a></div>

```blood sig
pub fn color.white_balance(kelvin: f32, tint: f32) -> ColorMatrix
```

Linear Rec.709 camera balance. Anchor the Planckian offsets at D65 (`6500 K`, tint `0`).
Higher `kelvin` warms the result; `tint` `-1..1` shifts green to magenta (`±0.03` illuminant `y`).


## Constants

<div class="ref-item" id="color-NAMED_NAMES"><a class="ref-name" href="#color-NAMED_NAMES">color.NAMED_NAMES</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/color/parse.blood#L411" target="_blank" rel="noopener" title="color.NAMED_NAMES on GitHub">pkg/color/parse.blood ↗</a></div>

```blood sig
pub const color.NAMED_NAMES: [str; 148]
```

All 148 standard SVG 1.1 / CSS Color 4 named colors in strictly ascending ASCII lowercase
order (excluding `transparent`).


## Trait implementations

<p class="ref-impls"><code id="color-Eq_for_ColorSpace">Eq for color.ColorSpace</code> <code id="color-Eq_for_CubeError">Eq for color.CubeError</code> <code id="color-Eq_for_CubeIssue">Eq for color.CubeIssue</code> <code id="color-Eq_for_CurveError">Eq for color.CurveError</code> <code id="color-Eq_for_CurveIssue">Eq for color.CurveIssue</code> <code id="color-Eq_for_Interpolation">Eq for color.Interpolation</code> <code id="color-Eq_for_Knot">Eq for color.Knot</code> <code id="color-Eq_for_Levels">Eq for color.Levels</code> <code id="color-Eq_for_LiftGammaGain">Eq for color.LiftGammaGain</code> <code id="color-Eq_for_Perceptual">Eq for color.Perceptual</code> <code id="color-Eq_for_Primaries">Eq for color.Primaries</code> <code id="color-Eq_for_Rgb">Eq for color.Rgb</code> <code id="color-Eq_for_Rgba">Eq for color.Rgba</code> <code id="color-Eq_for_Transfer">Eq for color.Transfer</code> <code id="color-Hash_for_Rgb">Hash for color.Rgb</code> <code id="color-Hash_for_Rgba">Hash for color.Rgba</code> <code id="color-Show_for_ColorSpace">Show for color.ColorSpace</code> <code id="color-Show_for_CubeError">Show for color.CubeError</code> <code id="color-Show_for_CubeIssue">Show for color.CubeIssue</code> <code id="color-Show_for_CurveError">Show for color.CurveError</code> <code id="color-Show_for_CurveIssue">Show for color.CurveIssue</code> <code id="color-Show_for_Interpolation">Show for color.Interpolation</code> <code id="color-Show_for_Primaries">Show for color.Primaries</code> <code id="color-Show_for_Transfer">Show for color.Transfer</code></p>


## Files

| File | Items |
|---|---|
| [pkg/color/color.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/color/color.blood) | 24 |
| [pkg/color/correction.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/color/correction.blood) | 7 |
| [pkg/color/cube.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/color/cube.blood) | 7 |
| [pkg/color/curve.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/color/curve.blood) | 7 |
| [pkg/color/parse.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/color/parse.blood) | 7 |
| [pkg/color/primaries.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/color/primaries.blood) | 10 |
