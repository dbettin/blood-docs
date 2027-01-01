---
title: noise
description: Seeded procedural noise. 51 public items.
---

```sh
blood pkg add noise
```

This page has the README from [pkg/noise](https://github.com/anomalyco/blood/tree/v0.0.29/pkg/noise) at v0.0.29, then [every public item](#api). The README's code samples are upstream's and weren't compiled for this site.

Deterministic seeded procedural noise in pure Blood: no capabilities (`caps: []`), no FFI,
no `unsafe`. All functions are allocation-free (verified with `@budget(max_heap_allocs: 0)`
test wrappers) and return analytic spatial derivatives alongside values, so fields can be
warped and chained without
finite differences.

```blood show
let n = noise.Noise { seed: 17 }
let p = n.perlin3(x, y, z)          // p.value, p.gradient (dx, dy, dz)
let c = n.worley2(x, y)             // c.f1, c.f2, c.f2_minus_f1 (each a Sample)
let f = n.fractal2(x, y, noise.Fractal { kind: .Turbulence, octaves: 5 })
let g = noise.LayerFractal { seed: 7 }.sample(px, py)   // AE-style fractal noise
let w = n.wiggle(2.0, 0.5, 3, 0.5, t_seconds)
```

| Entry | Does |
|---|---|
| `Noise.hash` / `.signed` | PCG RXS-M-XS counter hash and its `[-1, 1]` mapping |
| `Noise.value2/3/4` | rectilinear value noise |
| `Noise.perlin2/3/4` | improved Perlin gradient noise |
| `Noise.simplex2/3/4` | simplex noise on a skewed lattice |
| `Noise.worley2/3/4` | Euclidean cellular `f1`, `f2`, `f2_minus_f1` |
| `Noise.fractal2/3/4` | normalized fBm, turbulence and ridged sums |
| `Noise.warp2/3/4` + `Warp.pullback` | domain warp with chain-rule derivative pullback |
| `Noise.curl2/3` | divergence-free 2D and 3D curl (unnormalized) |
| `Noise.wiggle` / `.wiggle_sample` | AE-style multi-octave time wiggle, velocity in `gradient.x` |
| `LayerFractal.sample` / `.pixel` | After Effects fractal-noise parameter model (17 recipes, 4 interpolation modes) |
| `periodic_value2` / `periodic_perlin2` / `periodic_fbm2` | tileable 2D value, Perlin, and octave-doubling fBm wrapping strictly modulo `(px, py)` |
| `periodic_worley2` + `WorleyHit` + `cell_hash01` | tileable 2D Euclidean Worley (5x5 stencil) with deterministic per-cell `cell_id` and `[0, 1)` channel hash |
| `periodic_gabor2` | tileable 2D anisotropic sparse-convolution Gabor noise (3x3 C1-truncated stencil) |

## Contract

- **Determinism.** Every field is a pure function of `(seed, coordinates)`; there is no
  permutation table, mutable stream or clock. Non-finite coordinate components sanitize to
  `0`, magnitudes saturate at `+/-2^28`, and extreme fractal/wiggle controls clamp to
  finite ranges.
- **Derivatives.** `Sample.gradient` holds partials in lattice (or layer) units.
  Cusps such as `|v|`, clip and wrap folds use zero or the symmetric derivative.
- **Bounds.** Value/Perlin/Simplex fields stay within `[-1, 1]` (`Fractal` sums too);
  Worley distances satisfy `0 <= f1 <= f2 <= 2` with `f2_minus_f1 >= 0`. `curl2` and `curl3` are
  unnormalized (unused axes `0`): `curl2` keeps `|x|`, `|y|`, and Euclidean length below `7.12`
  (reaching `64/9` in length); `curl3` keeps `|x|`, `|y|`, and `|z|` below `8.5` and Euclidean
  length below `14.7` (reaching `6 * sqrt(2)` and `6 * sqrt(6)` at a lattice corner).
- **Cost.** All functions are allocation-free (checked by `@budget(max_heap_allocs: 0)`
  test wrappers) and keep every file under 750 lines. Tests live in
  `pkg/noise/noise_tests.blood` and `pkg/noise/periodic_tests.blood` (for `periodic.blood`).

## API

Generated with `blood map` and `blood show` from blood 0.0.29. Parameters borrow unless the signature says `mut` or `move`.

<div class="ref-start"></div>

## Structs

<div class="ref-item" id="noise-Cell"><a class="ref-name" href="#noise-Cell">noise.Cell</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/noise/cellular.blood#L8" target="_blank" rel="noopener" title="noise.Cell on GitHub">pkg/noise/cellular.blood ↗</a></div>

```blood sig
pub struct noise.Cell { f1: Sample, f2: Sample, f2_minus_f1: Sample }
```

<div class="ref-item" id="noise-Fractal"><a class="ref-name" href="#noise-Fractal">noise.Fractal</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/noise/fractal.blood#L21" target="_blank" rel="noopener" title="noise.Fractal on GitHub">pkg/noise/fractal.blood ↗</a></div>

```blood sig
pub struct noise.Fractal { basis: Basis, kind: Sum, octaves: u32, lacunarity: f32, gain: f32 }
```

Frequency starts at one. Bounds keep even the highest octave's derivative
finite: 0..24 octaves, 0..8 lacunarity, 0..2 gain. Zero octaves yields
zero for all three sums, including ridges.
After input sanitization (non-finite components become 0 and each axis is
clamped to `+/-2^28`), octave axes with `|p * freq| > 2^28` saturate in the
basis and contribute zero gradient.

<div class="ref-item" id="noise-LayerFractal"><a class="ref-name" href="#noise-LayerFractal">noise.LayerFractal</a><a class="ref-of" href="#of-noise-LayerFractal">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/noise/fractal_noise.blood#L41" target="_blank" rel="noopener" title="noise.LayerFractal on GitHub">pkg/noise/fractal_noise.blood ↗</a></div>

```blood sig
pub struct noise.LayerFractal { seed: u32, fractal_type: FractalType, noise_type: Type, invert: bool, contrast: f32, brightness: f32, overflow: Overflow, rotation: f32, scale_x: f32, scale_y: f32, offset_x: f32, offset_y: f32, complexity: f32, sub_influence: f32, sub_scaling: f32, sub_rotation: f32, sub_offset_x: f32, sub_offset_y: f32, evolution: f64, cycle_evolution: bool, cycle_revolutions: u32 }
```

<div class="ref-members" id="of-noise-LayerFractal">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="noise-LayerFractal-pixel" data-of="noise.LayerFractal"><a class="ref-name" href="#noise-LayerFractal-pixel">noise.LayerFractal.pixel</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/noise/fractal_noise.blood#L430" target="_blank" rel="noopener" title="noise.LayerFractal.pixel on GitHub">pkg/noise/fractal_noise.blood ↗</a></div>

```blood sig
pub fn noise.LayerFractal.pixel(s: LayerFractal, x: f32, y: f32) -> f32
```

<div class="ref-item" id="noise-LayerFractal-sample" data-of="noise.LayerFractal"><a class="ref-name" href="#noise-LayerFractal-sample">noise.LayerFractal.sample</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/noise/fractal_noise.blood#L390" target="_blank" rel="noopener" title="noise.LayerFractal.sample on GitHub">pkg/noise/fractal_noise.blood ↗</a></div>

```blood sig
pub fn noise.LayerFractal.sample(s: LayerFractal, x: f32, y: f32) -> Sample
```

A fractional last layer fades in with its fraction of the normal weight.
A zero-layer field is neutral grey. `Max` takes the brighter layer, with the
same fractional/influence control over the incoming difference.

</div>

<div class="ref-item" id="noise-Noise"><a class="ref-name" href="#noise-Noise">noise.Noise</a><a class="ref-of" href="#of-noise-Noise">24 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/noise/noise.blood#L32" target="_blank" rel="noopener" title="noise.Noise on GitHub">pkg/noise/noise.blood ↗</a></div>

```blood sig
pub struct noise.Noise { seed: u32 }
```

<div class="ref-members" id="of-noise-Noise">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="noise-Noise-curl2" data-of="noise.Noise"><a class="ref-name" href="#noise-Noise-curl2">noise.Noise.curl2</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/noise/fractal.blood#L196" target="_blank" rel="noopener" title="noise.Noise.curl2 on GitHub">pkg/noise/fractal.blood ↗</a></div>

```blood sig
pub fn noise.Noise.curl2(n: Noise, x: f32, y: f32) -> Point
```

Planar incompressible flow `(d_y psi, -d_x psi)` from `Noise.simplex2`, with `z = w = 0`.
Unnormalized (not in `[-1, 1]` or unit length): `|x|`, `|y|`, and the Euclidean length stay
below `7.12` (reaching `64/9`, about `7.11`, in length at a simplex edge midpoint before
`f32` rounding).

<div class="ref-item" id="noise-Noise-curl3" data-of="noise.Noise"><a class="ref-name" href="#noise-Noise-curl3">noise.Noise.curl3</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/noise/fractal.blood#L206" target="_blank" rel="noopener" title="noise.Noise.curl3 on GitHub">pkg/noise/fractal.blood ↗</a></div>

```blood sig
pub fn noise.Noise.curl3(n: Noise, x: f32, y: f32, z: f32) -> Point
```

Curl of three decorrelated `Noise.simplex3` scalar potentials, with `w = 0`.
Unnormalized (not in `[-1, 1]` or unit length): `|x|`, `|y|`, and `|z|` stay below `8.5` and
the Euclidean length stays below `14.7` (reaching `6 * sqrt(2)` per component and
`6 * sqrt(6)` in length at a lattice corner before `f32` rounding).

<div class="ref-item" id="noise-Noise-fractal2" data-of="noise.Noise"><a class="ref-name" href="#noise-Noise-fractal2">noise.Noise.fractal2</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/noise/fractal.blood#L92" target="_blank" rel="noopener" title="noise.Noise.fractal2 on GitHub">pkg/noise/fractal.blood ↗</a></div>

```blood sig
pub fn noise.Noise.fractal2(n: Noise, x: f32, y: f32, spec: Fractal) -> Sample
```

<div class="ref-item" id="noise-Noise-fractal3" data-of="noise.Noise"><a class="ref-name" href="#noise-Noise-fractal3">noise.Noise.fractal3</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/noise/fractal.blood#L97" target="_blank" rel="noopener" title="noise.Noise.fractal3 on GitHub">pkg/noise/fractal.blood ↗</a></div>

```blood sig
pub fn noise.Noise.fractal3(n: Noise, x: f32, y: f32, z: f32, spec: Fractal) -> Sample
```

<div class="ref-item" id="noise-Noise-fractal4" data-of="noise.Noise"><a class="ref-name" href="#noise-Noise-fractal4">noise.Noise.fractal4</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/noise/fractal.blood#L102" target="_blank" rel="noopener" title="noise.Noise.fractal4 on GitHub">pkg/noise/fractal.blood ↗</a></div>

```blood sig
pub fn noise.Noise.fractal4(n: Noise, x: f32, y: f32, z: f32, w: f32, spec: Fractal) -> Sample
```

<div class="ref-item" id="noise-Noise-hash" data-of="noise.Noise"><a class="ref-name" href="#noise-Noise-hash">noise.Noise.hash</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/noise/noise.blood#L66" target="_blank" rel="noopener" title="noise.Noise.hash on GitHub">pkg/noise/noise.blood ↗</a></div>

```blood sig
pub fn noise.Noise.hash(n: Noise, x: i32, y: i32, z: i32, w: i32) -> u32
```

<div class="ref-item" id="noise-Noise-perlin2" data-of="noise.Noise"><a class="ref-name" href="#noise-Noise-perlin2">noise.Noise.perlin2</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/noise/noise.blood#L279" target="_blank" rel="noopener" title="noise.Noise.perlin2 on GitHub">pkg/noise/noise.blood ↗</a></div>

```blood sig
pub fn noise.Noise.perlin2(n: Noise, x: f32, y: f32) -> Sample
```

<div class="ref-item" id="noise-Noise-perlin3" data-of="noise.Noise"><a class="ref-name" href="#noise-Noise-perlin3">noise.Noise.perlin3</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/noise/noise.blood#L282" target="_blank" rel="noopener" title="noise.Noise.perlin3 on GitHub">pkg/noise/noise.blood ↗</a></div>

```blood sig
pub fn noise.Noise.perlin3(n: Noise, x: f32, y: f32, z: f32) -> Sample
```

<div class="ref-item" id="noise-Noise-perlin4" data-of="noise.Noise"><a class="ref-name" href="#noise-Noise-perlin4">noise.Noise.perlin4</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/noise/noise.blood#L285" target="_blank" rel="noopener" title="noise.Noise.perlin4 on GitHub">pkg/noise/noise.blood ↗</a></div>

```blood sig
pub fn noise.Noise.perlin4(n: Noise, x: f32, y: f32, z: f32, w: f32) -> Sample
```

<div class="ref-item" id="noise-Noise-signed" data-of="noise.Noise"><a class="ref-name" href="#noise-Noise-signed">noise.Noise.signed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/noise/noise.blood#L71" target="_blank" rel="noopener" title="noise.Noise.signed on GitHub">pkg/noise/noise.blood ↗</a></div>

```blood sig
pub fn noise.Noise.signed(n: Noise, x: i32, y: i32, z: i32, w: i32) -> f32
```

<div class="ref-item" id="noise-Noise-simplex2" data-of="noise.Noise"><a class="ref-name" href="#noise-Noise-simplex2">noise.Noise.simplex2</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/noise/noise.blood#L458" target="_blank" rel="noopener" title="noise.Noise.simplex2 on GitHub">pkg/noise/noise.blood ↗</a></div>

```blood sig
pub fn noise.Noise.simplex2(n: Noise, x: f32, y: f32) -> Sample
```

<div class="ref-item" id="noise-Noise-simplex3" data-of="noise.Noise"><a class="ref-name" href="#noise-Noise-simplex3">noise.Noise.simplex3</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/noise/noise.blood#L461" target="_blank" rel="noopener" title="noise.Noise.simplex3 on GitHub">pkg/noise/noise.blood ↗</a></div>

```blood sig
pub fn noise.Noise.simplex3(n: Noise, x: f32, y: f32, z: f32) -> Sample
```

<div class="ref-item" id="noise-Noise-simplex4" data-of="noise.Noise"><a class="ref-name" href="#noise-Noise-simplex4">noise.Noise.simplex4</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/noise/noise.blood#L464" target="_blank" rel="noopener" title="noise.Noise.simplex4 on GitHub">pkg/noise/noise.blood ↗</a></div>

```blood sig
pub fn noise.Noise.simplex4(n: Noise, x: f32, y: f32, z: f32, w: f32) -> Sample
```

<div class="ref-item" id="noise-Noise-value2" data-of="noise.Noise"><a class="ref-name" href="#noise-Noise-value2">noise.Noise.value2</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/noise/noise.blood#L258" target="_blank" rel="noopener" title="noise.Noise.value2 on GitHub">pkg/noise/noise.blood ↗</a></div>

```blood sig
pub fn noise.Noise.value2(n: Noise, x: f32, y: f32) -> Sample
```

<div class="ref-item" id="noise-Noise-value3" data-of="noise.Noise"><a class="ref-name" href="#noise-Noise-value3">noise.Noise.value3</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/noise/noise.blood#L261" target="_blank" rel="noopener" title="noise.Noise.value3 on GitHub">pkg/noise/noise.blood ↗</a></div>

```blood sig
pub fn noise.Noise.value3(n: Noise, x: f32, y: f32, z: f32) -> Sample
```

<div class="ref-item" id="noise-Noise-value4" data-of="noise.Noise"><a class="ref-name" href="#noise-Noise-value4">noise.Noise.value4</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/noise/noise.blood#L264" target="_blank" rel="noopener" title="noise.Noise.value4 on GitHub">pkg/noise/noise.blood ↗</a></div>

```blood sig
pub fn noise.Noise.value4(n: Noise, x: f32, y: f32, z: f32, w: f32) -> Sample
```

<div class="ref-item" id="noise-Noise-warp2" data-of="noise.Noise"><a class="ref-name" href="#noise-Noise-warp2">noise.Noise.warp2</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/noise/fractal.blood#L137" target="_blank" rel="noopener" title="noise.Noise.warp2 on GitHub">pkg/noise/fractal.blood ↗</a></div>

```blood sig
pub fn noise.Noise.warp2(n: Noise, x: f32, y: f32, strength: f32, frequency: f32) -> Warp
```

<div class="ref-item" id="noise-Noise-warp3" data-of="noise.Noise"><a class="ref-name" href="#noise-Noise-warp3">noise.Noise.warp3</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/noise/fractal.blood#L153" target="_blank" rel="noopener" title="noise.Noise.warp3 on GitHub">pkg/noise/fractal.blood ↗</a></div>

```blood sig
pub fn noise.Noise.warp3(n: Noise, x: f32, y: f32, z: f32, strength: f32, frequency: f32) -> Warp
```

<div class="ref-item" id="noise-Noise-warp4" data-of="noise.Noise"><a class="ref-name" href="#noise-Noise-warp4">noise.Noise.warp4</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/noise/fractal.blood#L171" target="_blank" rel="noopener" title="noise.Noise.warp4 on GitHub">pkg/noise/fractal.blood ↗</a></div>

```blood sig
pub fn noise.Noise.warp4(n: Noise, x: f32, y: f32, z: f32, w: f32, strength: f32, frequency: f32) -> Warp
```

<div class="ref-item" id="noise-Noise-wiggle" data-of="noise.Noise"><a class="ref-name" href="#noise-Noise-wiggle">noise.Noise.wiggle</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/noise/wiggle.blood#L9" target="_blank" rel="noopener" title="noise.Noise.wiggle on GitHub">pkg/noise/wiggle.blood ↗</a></div>

```blood sig
pub fn noise.Noise.wiggle(n: Noise, freq: f32, amp: f32, octaves: u32, amp_mult: f32, t: f64) -> f32
```

<div class="ref-item" id="noise-Noise-wiggle_sample" data-of="noise.Noise"><a class="ref-name" href="#noise-Noise-wiggle_sample">noise.Noise.wiggle_sample</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/noise/wiggle.blood#L18" target="_blank" rel="noopener" title="noise.Noise.wiggle_sample on GitHub">pkg/noise/wiggle.blood ↗</a></div>

```blood sig
pub fn noise.Noise.wiggle_sample(n: Noise, freq: f32, amp: f32, octaves: u32, amp_mult: f32, t: f64) -> Sample
```

`gradient.x` is velocity in property units per second. Work in double until
splitting the time coordinate, and stagger each octave's knots so keyframes
at integer times don't unintentionally come to rest together. Zero frequency
holds a seeded offset. Outside the time lattice hold the nearest endpoint.

<div class="ref-item" id="noise-Noise-worley2" data-of="noise.Noise"><a class="ref-name" href="#noise-Noise-worley2">noise.Noise.worley2</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/noise/cellular.blood#L61" target="_blank" rel="noopener" title="noise.Noise.worley2 on GitHub">pkg/noise/cellular.blood ↗</a></div>

```blood sig
pub fn noise.Noise.worley2(n: Noise, x: f32, y: f32) -> Cell
```

The usual 3^d stencil can miss F2. Let m be the distance to the closest
wall. The current and across-wall sites are both within squared distance
(d-1)(1-m)^2 + (1+m)^2 <= 4 for d <= 4. Cells beyond +/-2 cannot improve it.

<div class="ref-item" id="noise-Noise-worley3" data-of="noise.Noise"><a class="ref-name" href="#noise-Noise-worley3">noise.Noise.worley3</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/noise/cellular.blood#L87" target="_blank" rel="noopener" title="noise.Noise.worley3 on GitHub">pkg/noise/cellular.blood ↗</a></div>

```blood sig
pub fn noise.Noise.worley3(n: Noise, x: f32, y: f32, z: f32) -> Cell
```

<div class="ref-item" id="noise-Noise-worley4" data-of="noise.Noise"><a class="ref-name" href="#noise-Noise-worley4">noise.Noise.worley4</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/noise/cellular.blood#L124" target="_blank" rel="noopener" title="noise.Noise.worley4 on GitHub">pkg/noise/cellular.blood ↗</a></div>

```blood sig
pub fn noise.Noise.worley4(n: Noise, x: f32, y: f32, z: f32, w: f32) -> Cell
```

</div>

<div class="ref-item" id="noise-Point"><a class="ref-name" href="#noise-Point">noise.Point</a><a class="ref-of" href="#of-noise-Point">3 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/noise/noise.blood#L35" target="_blank" rel="noopener" title="noise.Point on GitHub">pkg/noise/noise.blood ↗</a></div>

```blood sig
pub struct noise.Point { x: f32, y: f32, z: f32, w: f32 }
```

<div class="ref-members" id="of-noise-Point">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="noise-Point-add_scaled" data-of="noise.Point"><a class="ref-name" href="#noise-Point-add_scaled">noise.Point.add_scaled</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/noise/noise.blood#L46" target="_blank" rel="noopener" title="noise.Point.add_scaled on GitHub">pkg/noise/noise.blood ↗</a></div>

```blood sig
pub fn noise.Point.add_scaled(a: Point, b: Point, k: f32) -> Point
```

<div class="ref-item" id="noise-Point-dot" data-of="noise.Point"><a class="ref-name" href="#noise-Point-dot">noise.Point.dot</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/noise/noise.blood#L51" target="_blank" rel="noopener" title="noise.Point.dot on GitHub">pkg/noise/noise.blood ↗</a></div>

```blood sig
pub fn noise.Point.dot(a: Point, b: Point) -> f32
```

<div class="ref-item" id="noise-Point-scaled" data-of="noise.Point"><a class="ref-name" href="#noise-Point-scaled">noise.Point.scaled</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/noise/noise.blood#L41" target="_blank" rel="noopener" title="noise.Point.scaled on GitHub">pkg/noise/noise.blood ↗</a></div>

```blood sig
pub fn noise.Point.scaled(a: Point, k: f32) -> Point
```

</div>

<div class="ref-item" id="noise-Sample"><a class="ref-name" href="#noise-Sample">noise.Sample</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/noise/noise.blood#L38" target="_blank" rel="noopener" title="noise.Sample on GitHub">pkg/noise/noise.blood ↗</a></div>

```blood sig
pub struct noise.Sample { value: f32, gradient: Point }
```

<div class="ref-item" id="noise-Warp"><a class="ref-name" href="#noise-Warp">noise.Warp</a><a class="ref-of" href="#of-noise-Warp">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/noise/fractal.blood#L110" target="_blank" rel="noopener" title="noise.Warp on GitHub">pkg/noise/fractal.blood ↗</a></div>

```blood sig
pub struct noise.Warp { point: Point, dx: Point, dy: Point, dz: Point, dw: Point }
```

Rows of the displacement Jacobian. The identity part is implicit.
After input sanitization, axes with `|p * frequency| > 2^28` saturate in the
simplex field and contribute zero to their Jacobian column.

<div class="ref-members" id="of-noise-Warp">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="noise-Warp-pullback" data-of="noise.Warp"><a class="ref-name" href="#noise-Warp-pullback">noise.Warp.pullback</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/noise/fractal.blood#L120" target="_blank" rel="noopener" title="noise.Warp.pullback on GitHub">pkg/noise/fractal.blood ↗</a></div>

```blood sig
pub fn noise.Warp.pullback(warp: Warp, s: Sample) -> Sample
```

Chain rule: (I + J_displacement)^T times the field gradient.

</div>

<div class="ref-item" id="noise-WorleyHit"><a class="ref-name" href="#noise-WorleyHit">noise.WorleyHit</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/noise/periodic.blood#L19" target="_blank" rel="noopener" title="noise.WorleyHit on GitHub">pkg/noise/periodic.blood ↗</a></div>

```blood sig
pub struct noise.WorleyHit { f1: f32, f2: f32, edge: f32, cell_id: u32, dx: f32, dy: f32 }
```

Nearest-site hit returned by `periodic_worley2`.
Distances and `(dx, dy)` are in lattice-cell units; `(dx, dy)` points from the
sample coordinate to the nearest jittered site.


## Enums

<div class="ref-item" id="noise-Basis"><a class="ref-name" href="#noise-Basis">noise.Basis</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/noise/fractal.blood#L9" target="_blank" rel="noopener" title="noise.Basis on GitHub">pkg/noise/fractal.blood ↗</a></div>

```blood sig
pub enum noise.Basis { Value, Perlin, Simplex }
```

<div class="ref-item" id="noise-FractalType"><a class="ref-name" href="#noise-FractalType">noise.FractalType</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/noise/fractal_noise.blood#L14" target="_blank" rel="noopener" title="noise.FractalType on GitHub">pkg/noise/fractal_noise.blood ↗</a></div>

```blood sig
pub enum noise.FractalType { Basic, TurbulentSmooth, TurbulentBasic, TurbulentSharp, Dynamic, DynamicProgressive, DynamicTwist, Max, Smeary, Swirly, Rocky, Cloudy, Terrain, Subscale, SmallBumps, Strings, Threads }
```

<div class="ref-item" id="noise-Overflow"><a class="ref-name" href="#noise-Overflow">noise.Overflow</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/noise/fractal_noise.blood#L38" target="_blank" rel="noopener" title="noise.Overflow on GitHub">pkg/noise/fractal_noise.blood ↗</a></div>

```blood sig
pub enum noise.Overflow { Clip, SoftClamp, WrapBack, AllowHdr }
```

<div class="ref-item" id="noise-Sum"><a class="ref-name" href="#noise-Sum">noise.Sum</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/noise/fractal.blood#L12" target="_blank" rel="noopener" title="noise.Sum on GitHub">pkg/noise/fractal.blood ↗</a></div>

```blood sig
pub enum noise.Sum { Fbm, Turbulence, Ridged }
```

<div class="ref-item" id="noise-Type"><a class="ref-name" href="#noise-Type">noise.Type</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/noise/fractal_noise.blood#L35" target="_blank" rel="noopener" title="noise.Type on GitHub">pkg/noise/fractal_noise.blood ↗</a></div>

```blood sig
pub enum noise.Type { Block, Linear, SoftLinear, Spline }
```


## Functions

<div class="ref-item" id="noise-cell_hash01"><a class="ref-name" href="#noise-cell_hash01">noise.cell_hash01</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/noise/periodic.blood#L94" target="_blank" rel="noopener" title="noise.cell_hash01 on GitHub">pkg/noise/periodic.blood ↗</a></div>

```blood sig
pub fn noise.cell_hash01(id: u32, channel: u32) -> f32
```

Deterministic uniform float in `[0, 1)` derived from a Worley `cell_id` and
independent `channel` index.

<div class="ref-item" id="noise-noise_coord"><a class="ref-name" href="#noise-noise_coord">noise.noise_coord</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/noise/noise.blood#L78" target="_blank" rel="noopener" title="noise.noise_coord on GitHub">pkg/noise/noise.blood ↗</a></div>

```blood sig
pub fn noise.noise_coord(x: f32) -> f32
```

<div class="ref-item" id="noise-periodic_fbm2"><a class="ref-name" href="#noise-periodic_fbm2">noise.periodic_fbm2</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/noise/periodic.blood#L138" target="_blank" rel="noopener" title="noise.periodic_fbm2 on GitHub">pkg/noise/periodic.blood ↗</a></div>

```blood sig
pub fn noise.periodic_fbm2(x: f32, y: f32, px: i32, py: i32, octaves: u32, gain: f32, seed: u32) -> f32
```

Tileable 2D fractal Brownian motion normalized to `[-1, 1]`.
Clamps `(px, py)` each to `[1, PERIODIC_MAX_PERIOD]` (`[1, 67_108_864]`) and doubles
the integer period alongside frequency on every octave (stopping before either
period exceeds `PERIODIC_MAX_PERIOD`) so every band repeats seamlessly across
the clamped `(px, py)`. Returns `0.0` when `octaves == 0`.

<div class="ref-item" id="noise-periodic_gabor2"><a class="ref-name" href="#noise-periodic_gabor2">noise.periodic_gabor2</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/noise/periodic.blood#L231" target="_blank" rel="noopener" title="noise.periodic_gabor2 on GitHub">pkg/noise/periodic.blood ↗</a></div>

```blood sig
pub fn noise.periodic_gabor2(x: f32, y: f32, px: i32, py: i32, freq: f32, angle_rad: f32, bandwidth: f32, seed: u32) -> f32
```

Tileable 2D anisotropic sparse-convolution Gabor noise across a 3x3 periodic
cell stencil, with `(px, py)` each clamped to `[1, PERIODIC_MAX_PERIOD]` (`[1, 67_108_864]`).
Each kernel is truncated smoothly at radius 1.0 cell (`(1 - r^2)^2`)
so the 3x3 support is exact and C1-continuous across cell boundaries.
`freq` is cycles per cell (negative or non-finite becomes `0.0`, with no upper
clamp), `angle_rad` is carrier direction, and `bandwidth` controls the Gaussian
envelope width (`exp(-pi * bandwidth^2 * r^2)`): non-finite or `<= 0.0` defaults
to `1.0`, and positive values are clamped to `[0.05, 16.0]`.
Output is unnormalized (not clamped to `[-1, 1]`).

<div class="ref-item" id="noise-periodic_perlin2"><a class="ref-name" href="#noise-periodic_perlin2">noise.periodic_perlin2</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/noise/periodic.blood#L123" target="_blank" rel="noopener" title="noise.periodic_perlin2 on GitHub">pkg/noise/periodic.blood ↗</a></div>

```blood sig
pub fn noise.periodic_perlin2(x: f32, y: f32, px: i32, py: i32, seed: u32) -> f32
```

Tileable 2D improved Perlin gradient noise in `[-1, 1]` with C2 quintic fade.
Wraps strictly modulo `(px, py)` (each clamped to `[1, PERIODIC_MAX_PERIOD]`, i.e. `[1, 67_108_864]`);
non-finite coordinates evaluate at `0`.

<div class="ref-item" id="noise-periodic_value2"><a class="ref-name" href="#noise-periodic_value2">noise.periodic_value2</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/noise/periodic.blood#L102" target="_blank" rel="noopener" title="noise.periodic_value2 on GitHub">pkg/noise/periodic.blood ↗</a></div>

```blood sig
pub fn noise.periodic_value2(x: f32, y: f32, px: i32, py: i32, seed: u32) -> f32
```

Tileable 2D value noise in `[-1, 1]` with C2 quintic interpolation.
Wraps strictly modulo `(px, py)` (each clamped to `[1, PERIODIC_MAX_PERIOD]`, i.e. `[1, 67_108_864]`);
non-finite coordinates evaluate at `0`.

<div class="ref-item" id="noise-periodic_worley2"><a class="ref-name" href="#noise-periodic_worley2">noise.periodic_worley2</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/noise/periodic.blood#L183" target="_blank" rel="noopener" title="noise.periodic_worley2 on GitHub">pkg/noise/periodic.blood ↗</a></div>

```blood sig
pub fn noise.periodic_worley2(x: f32, y: f32, px: i32, py: i32, jitter: f32, seed: u32) -> WorleyHit
```

Tileable 2D Euclidean Worley (cellular) noise with a deterministic `cell_id`
per wrapped lattice cell. Clamps `(px, py)` each to `[1, PERIODIC_MAX_PERIOD]`
(`[1, 67_108_864]`) and searches a 5x5 neighbourhood in nearest-first slab
order with canonical `(oy, ox)` tie-breaking so `f2` and `edge` remain exact
at `jitter = 1.0`.


## Constants

<div class="ref-item" id="noise-PERIODIC_MAX_PERIOD"><a class="ref-name" href="#noise-PERIODIC_MAX_PERIOD">noise.PERIODIC_MAX_PERIOD</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/noise/periodic.blood#L11" target="_blank" rel="noopener" title="noise.PERIODIC_MAX_PERIOD on GitHub">pkg/noise/periodic.blood ↗</a></div>

```blood sig
pub const noise.PERIODIC_MAX_PERIOD: i32
```

Inclusive upper bound on periodic noise lattice periods (`px`, `py`), clamped to `[1, 67_108_864]`.


## Trait implementations

<p class="ref-impls"><code id="noise-Eq_for_Basis">Eq for noise.Basis</code> <code id="noise-Eq_for_Cell">Eq for noise.Cell</code> <code id="noise-Eq_for_FractalType">Eq for noise.FractalType</code> <code id="noise-Eq_for_Overflow">Eq for noise.Overflow</code> <code id="noise-Eq_for_Point">Eq for noise.Point</code> <code id="noise-Eq_for_Sample">Eq for noise.Sample</code> <code id="noise-Eq_for_Sum">Eq for noise.Sum</code> <code id="noise-Eq_for_Type">Eq for noise.Type</code> <code id="noise-Eq_for_WorleyHit">Eq for noise.WorleyHit</code></p>


## Files

| File | Items |
|---|---|
| [pkg/noise/cellular.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/noise/cellular.blood) | 4 |
| [pkg/noise/fractal_noise.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/noise/fractal_noise.blood) | 6 |
| [pkg/noise/fractal.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/noise/fractal.blood) | 13 |
| [pkg/noise/noise.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/noise/noise.blood) | 18 |
| [pkg/noise/periodic.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/noise/periodic.blood) | 8 |
| [pkg/noise/wiggle.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/noise/wiggle.blood) | 2 |
