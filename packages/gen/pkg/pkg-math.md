---
title: math
description: 2D and 3D vectors, matrices and quaternions. 328 public items.
---

```sh
blood pkg add math
```

This page has the README from [pkg/math](https://github.com/anomalyco/blood/tree/v0.0.21/pkg/math) at v0.0.21, then [every public item](#api). Its code samples are upstream's and weren't compiled for this site.

| Package | What it does |
|---|---|
| `math` | 2D and 3D vectors, matrices and quaternions. |
| `math.tex` | Parses and lays out LaTeX math. |

Pure-Blood 2D/3D vectors, column-major matrices, Hamilton quaternions, affine transforms, and 3D geometry primitives.
`caps: []`, zero dependencies beyond `std`, zero FFI, zero `unsafe`, and every function carries
`@budget(max_heap_allocs: 0)`.

## Conventions

- **Coordinate system:** Right-handed (`+X` right, `+Y` up, `-Z` forward). `Vec3.X.cross(Vec3.Y) == Vec3.Z`.
- **Matrices:** Column-major storage (`x_axis`, `y_axis`, `z_axis`, `w_axis`). Matrices act on
  column vectors on the right, so `a.mul(b)` applies `b` first and then `a`.
- **Angles:** Radians everywhere, following the right-hand rule (`+X` rotates `+Y -> +Z`,
  `+Y` rotates `+Z -> +X`, `+Z` rotates `+X -> +Y`).
- **Quaternions:** Hamilton `(x, y, z, w)` with identity `(0, 0, 0, 1)`. `Quat.integrate` uses the
  exponential map with world-space angular velocity (radians/sec); `Quat.canon` picks a single
  double-cover sign without normalizing.
- **Bounding boxes & rays:** `Aabb` stores closed `[min, max]` bounds, defaulting to `Aabb.EMPTY`
  (`+inf` / `-inf`), with `extents()` returning the full side lengths `max - min` (`Vec3.ZERO` when
  empty or non-finite). `Ray` evaluates `origin + dir * t` (`t >= 0`, `dir` need not be unit length),
  and `Ray.intersect_aabb` / `closest_seg_seg` run intermediate math in `f64` (53-bit significand) to
  avoid overflow/underflow and reduce cancellation (not exact arithmetic; `Ray.intersect_aabb` returns
  `t` rounded to the nearest `f32`).
- **Arithmetic:** Method-based (no operator overloading): `scale(s)` for scalar multiply and
  `mul(rhs)` for component-wise vector, matrix, quaternion or transform multiply.
- **Layout:** Every struct is tightly packed `@repr(C)` (`Vec3` is 12 bytes) and `@derive(Eq, Copy)`.
- **Normalization stability:** `try_normalize` and `normalize_or_zero` (plus `Quat.normalize_or_identity`
  and quaternion rotation/matrix conversions) use max-component scaling and full-component finiteness
  checks so extreme finite magnitudes (down to subnormals and up to float max) normalize without
  overflow or underflow, while zero and non-finite inputs (including mixed NaN and finite lanes)
  return `.None` / zero / identity cleanly.
- **Clip-space projections:** Always named explicitly:
  - `perspective_rh_zo`, `orthographic_rh_zo`: depth `[0, 1]` (Metal, Vulkan, WebGPU, DX12).
  - `perspective_rh_no`, `orthographic_rh_no`: depth `[-1, 1]` (OpenGL).
  - `perspective_infinite_reverse_rh`: depth `[1, 0]` (reverse-Z, infinite far plane).

## Files & Types

| File | Types | Precision | Sizes (bytes) |
| --- | --- | --- | --- |
| `vec.blood` | `Vec2`, `Vec3`, `Vec4` | `f32` | 8, 12, 16 |
| `mat.blood` | `Mat3`, `Mat4` | `f32` | 36, 64 |
| `quat.blood` | `EulerRot`, `Quat` | `f32` | —, 16 |
| `transform.blood` | `Transform` | `f32` | 48 |
| `geom.blood` | `Aabb`, `Ray`, `ClosestPoints`, `closest_seg_seg` | `f32` | 24, 24, 32, — |

## Example

```blood show
let view = math.Mat4.look_at_rh(math.Vec3.new(0.0, 2.0, 5.0), math.Vec3.ZERO, math.Vec3.Y)
let proj = math.Mat4.perspective_rh_zo(std.f32.PI * 0.25, 16.0 / 9.0, 0.1, 100.0)
let rot = math.Quat.from_rotation_y(std.f32.PI * 0.5)
let model = math.Transform.from_scale_rotation_translation(
    math.Vec3.splat(2.0),
    rot,
    math.Vec3.new(1.0, 0.0, -3.0),
)
let clip = proj.mul(view).mul_vec4(model.transform_point3(math.Vec3.X).extend(1.0))
```

## math.tex

Pure-Blood, zero-`unsafe` LaTeX/TeX math parser, OpenType `MATH` v1.0 metric reader, and TeXbook
Appendix G box-and-glue layout engine. Carries `caps: []`, zero package dependencies, zero FFI, and
zero bundled font bytes.

| Module | Entry | Does |
|---|---|---|
| `math_tex.blood` | `typeset`, `typeset_with`, `typeset_font`, `layout_default` | parse-and-layout convenience entry points |
| `types.blood` | `MathDoc`, `Node`, `NodeId`, `MathBox`, `PlacedItem`, `LayoutOptions`, `StyleState` | flat-arena AST, display primitives, style transitions, typed errors, hard caps |
| `metrics.blood` | `MathMetrics`, `MathConstants`, `MathFont`, `FallbackMetrics`, `GlyphMetrics` | OpenType `MATH` metric trait, font storage, deterministic normalized fallback |
| `sfnt.blood` | `parse_font` | bounds-checked SFNT reader (`head`, `hhea`, `maxp`, `hmtx`, `cmap` 4/12, `MATH` v1.0) |
| `symbols.blood` | `lookup_symbol`, `lookup_operator`, `lookup_delimiter_*`, `map_math_alnum`, `tex_space_mu` | Greek, operators, delimiters, Unicode Math Alphanumerics, 8x8 TeX spacing |
| `lexer.blood` | `lex_next`, `lex_text_group`, `decode_utf8_at` | bounded streaming LaTeX tokenizer, `%` comments, strict UTF-8 decoder |
| `parser.blood` | `parse`, `parse_bytes` | bounded recursive-descent parser into flat `MathDoc` |
| `layout.blood` | `layout` | Appendix G / OpenType `MATH` layouter emitting `MathBox` |

```blood show
let box = math.tex.typeset("x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}", math.tex.LayoutOptions.display(16.0))?
```

### Contract

- **Coordinates (baseline-relative, y-up, points).** `y = 0.0` is the main baseline, `height >= 0.0`
  is ascent upward (`+y`), and `depth >= 0.0` is descent downward (`-y`). For `PlacedItem.Glyph` and
  `PlacedItem.Text`, `(x, y)` is the pen baseline origin. For `PlacedItem.Rule`, `(x, y)` is the
  bottom-left corner spanning `[x, x + width] x [y, y + height]`.
- **Zero bundled font bytes.** `pkg/math/tex` embeds no `.otf` or `.ttf` data. Callers pass an
  external OpenType `MATH` font file (for example macOS's preinstalled `STIXTwoMath.otf` or a
  packaged sidecar) to `parse_font`, or implement `MathMetrics` directly to supply host-queried
  tight glyph bounding boxes for CFF fonts (which omit `glyf` `yMin`/`yMax` headers).
  `FallbackMetrics` provides deterministic normalized proportions matching STIX Two Math when no
  font file is loaded.
- **Unicode mapping.** ASCII math identifiers map to Unicode Mathematical Alphanumeric Symbols
  (for example `x` -> `U+1D465`, `h` -> `U+210E` Planck constant); `\mathbb` honors the seven BMP
  holes (`C`, `H`, `N`, `P`, `Q`, `R`, `Z`). ASCII `-` maps to `U+2212` (minus sign) and `'` maps
  to `U+2032` (prime, parsed as a standalone `Ord` atom rather than `^{\prime}`). Greek commands emit standard Unicode Greek code points (`\alpha` -> `U+03B1`,
  `\pi` -> `U+03C0`).
- **Supported MVP scope.** Grouping `{...}`, inline and display styles (`\displaystyle`,
  `\textstyle`, `\scriptstyle`, `\scriptscriptstyle`), superscripts and subscripts (`x_i^2`,
  `x^2_i`), `\frac`, `\dfrac`, `\tfrac`, `\sqrt`, `\sqrt[n]`, big operators (`\sum`, `\prod`,
  `\int`, `\oint`, `\bigcup`, `\bigcap`, ...) with `\limits`/`\nolimits`, stretchy delimiters
  (`\left...\right` with `()`, `[]`, `\{`, `\}`, `|`, `\|`, `\langle`, `\rangle`, `\lfloor`,
  `\rfloor`, `\lceil`, `\rceil`, `/`, `\backslash`, `.`), spacing (`\,`, `\:`, `\;`, `\!`, `\ `,
  `\quad`, `\qquad`), `\text{...}`, `\mathrm`, `\mathbf`, `\mathit`, `\mathbb`, accents (`\hat`,
  `\bar`, `\vec`, `\tilde`, `\overline`; wide `\widehat`/`\widetilde` are deferred pending horizontal
  `MathVariants`), and environments (`matrix`,
  `pmatrix`, `bmatrix`, `cases`, `aligned`; optional `\\[dim]` row-spacing brackets are not
  parsed).
- **Hard bounds and zero traps.** All inputs are rejected with typed `ParseError`, `FontError`,
  `LayoutError`, or `Error` values carrying byte offsets where applicable:
  `MAX_INPUT_BYTES = 16_384`, `MAX_TOKENS = 8_192`, `MAX_NODES = 8_192`, `MAX_DEPTH = 64`, `LAYOUT_MAX_DEPTH = 264`,
  `MAX_ITEMS = 4_096`, `MAX_MATRIX_CELLS = 1_024`, `MAX_SFNT_TABLES = 256`, `MAX_LOGICAL_DIM = 4096.0`,
  `MAX_FONT_SIZE = 256.0`. All SFNT reads and offsets are checked against overflow and table bounds.
  All emitted `f32` coordinates are verified finite; layout output is deterministic.

### Rendering in `pkg/ui`

`pkg/ui` currently declares native `ffi` bindings (alongside `caps: []`, plus `allow_ffi: true` on `abi`) and `ui.engine.TextRun` accepts
UTF-8 byte runs without a raw `u16` glyph-ID mode yet, while `ui.engine.GlyphInst` is indexed in
physical atlas pixels. To preserve `pkg/math/tex`'s strict `caps: []` and zero-dependency boundary,
this package does not depend on `pkg/ui`.

Callers embedding a `MathBox` at top-left `(origin_x, origin_y)` in `pkg/ui`'s y-down point space
convert coordinates by placing the baseline at `baseline_y = origin_y + math_box.height` and emitting
each item.

**Important font-mode contract:** when a `MathBox` is laid out with `parse_font` / `MathFont`,
discrete size variants and `GlyphAssembly` parts share the base `codepoint` and differ only by
`glyph_id`. Drawing them by UTF-8 `codepoint` would draw the base glyph (or repeated base
parentheses). Therefore:
- A **codepoint-only** renderer (such as current UTF-8 `ui.engine.TextRun`) MUST lay out with
  `FallbackMetrics` (or a `MathMetrics` implementation that reports zero variants and assemblies).
- A **`MathFont`** renderer MUST draw `glyph_id` directly from the exact loaded font face once
  `pkg/ui` exposes a glyph-ID `TextRun` mode.

```blood show
// Codepoint-only callers lay out with FallbackMetrics (glyph_id == 0, scaled sizes).
// Glyph-ID callers lay out with MathFont and render glyph_id from that exact face.
let baseline_y = origin_y + math_box.height
for i in 0..math_box.items.len() {
    match math_box.items[i] {
        .Rule { x, y, width, height } => {
            // Convert bottom-left y-up corner to top-left y-down rect.
            let top_y = baseline_y - (y + height)
            emit_quad_rect(origin_x + x, top_y, width, height, ink)
        }
        .Glyph { x, y, size, codepoint, glyph_id } => {
            let pen_y = baseline_y - y
            if glyph_id != 0 {
                emit_glyph_id(origin_x + x, pen_y, size, glyph_id, ink)
            } else {
                emit_utf8_scalar(origin_x + x, pen_y, size, codepoint, ink)
            }
        }
        .Text { x, y, size, byte_off, byte_len } => {
            if math_box.text_at(byte_off, byte_len) is .Some(run) {
                emit_utf8_text(origin_x + x, baseline_y - y, size, run, ink)
            }
        }
    }
}
```

## API

Generated with `blood map` and `blood show` from blood 0.0.21. Parameters borrow unless the signature says `mut` or `move`.

| File | Items |
|---|---|
| [pkg/math/geom.blood](#pkg-math-geom-blood) | 17 |
| [pkg/math/mat.blood](#pkg-math-mat-blood) | 47 |
| [pkg/math/quat.blood](#pkg-math-quat-blood) | 29 |
| [pkg/math/tex/layout.blood](#pkg-math-tex-layout-blood) | 1 |
| [pkg/math/tex/lexer.blood](#pkg-math-tex-lexer-blood) | 9 |
| [pkg/math/tex/math_tex.blood](#pkg-math-tex-math-tex-blood) | 4 |
| [pkg/math/tex/metrics.blood](#pkg-math-tex-metrics-blood) | 29 |
| [pkg/math/tex/parser.blood](#pkg-math-tex-parser-blood) | 2 |
| [pkg/math/tex/sfnt.blood](#pkg-math-tex-sfnt-blood) | 1 |
| [pkg/math/tex/symbols.blood](#pkg-math-tex-symbols-blood) | 12 |
| [pkg/math/tex/types.blood](#pkg-math-tex-types-blood) | 49 |
| [pkg/math/transform.blood](#pkg-math-transform-blood) | 21 |
| [pkg/math/vec.blood](#pkg-math-vec-blood) | 107 |

## pkg/math/geom.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="math-Aabb"><a class="ref-name" href="#math-Aabb">math.Aabb</a></div>

```blood sig
pub struct Aabb { min: Vec3, max: Vec3 }
```

A 32-bit axis-aligned 3D bounding box (24 bytes, `@repr(C)`).

Bounds are closed (`[min, max]`) on each axis. Defaults to `Aabb.EMPTY`
(`min = +inf`, `max = -inf`), so `Aabb {}.expand(p)` yields the single-point box `[p, p]`.

<div class="ref-item" id="math-ClosestPoints"><a class="ref-name" href="#math-ClosestPoints">math.ClosestPoints</a></div>

```blood sig
pub struct ClosestPoints { point_a: Vec3, point_b: Vec3, s: f32, t: f32 }
```

Closest points returned by `closest_seg_seg` (32 bytes, `@repr(C)`).

`point_a` lies on `[a0, a1]` at parameter `s` in `[0, 1]`, and `point_b` lies on
`[b0, b1]` at parameter `t` in `[0, 1]`.

<div class="ref-item" id="math-Ray"><a class="ref-name" href="#math-Ray">math.Ray</a></div>

```blood sig
pub struct Ray { origin: Vec3, dir: Vec3 }
```

A 32-bit 3D ray `origin + dir * t` for `t >= 0` (24 bytes, `@repr(C)`).

`dir` need not be unit length; `t` is measured in multiples of `dir`. Defaults to the
origin pointing along `-Z` (`Vec3.NEG_Z`, the package's right-handed forward axis).

<p class="ref-kind">Constants</p>

<div class="ref-item" id="math-Aabb-EMPTY"><a class="ref-name" href="#math-Aabb-EMPTY">math.Aabb.EMPTY</a></div>

```blood sig
pub const Aabb.EMPTY: Aabb
```

<p class="ref-kind">Functions</p>

<div class="ref-item" id="math-Aabb-center"><a class="ref-name" href="#math-Aabb-center">math.Aabb.center</a></div>

```blood sig
pub fn Aabb.center(b: Aabb) -> Vec3
```

Midpoint of `b`, computed in `f64` without overflow or subnormal underflow.
Returns `Vec3.ZERO` when `b` is empty or non-finite.

<div class="ref-item" id="math-Aabb-contains"><a class="ref-name" href="#math-Aabb-contains">math.Aabb.contains</a></div>

```blood sig
pub fn Aabb.contains(b: Aabb, p: Vec3) -> bool
```

Whether point `p` lies inside the closed box `[b.min, b.max]`.
Returns `false` when `b` is empty or any compared coordinate is `NaN`.

<div class="ref-item" id="math-Aabb-expand"><a class="ref-name" href="#math-Aabb-expand">math.Aabb.expand</a></div>

```blood sig
pub fn Aabb.expand(b: Aabb, p: Vec3) -> Aabb
```

Returns the smallest `Aabb` containing `b` and point `p`.
Expanding any empty box (`Aabb.EMPTY`, inverted, or `NaN` bounds) by a finite `p`
yields the single-point box `[p, p]`. Non-finite points (including mixed NaNs) leave
`b` unchanged.

<div class="ref-item" id="math-Aabb-extents"><a class="ref-name" href="#math-Aabb-extents">math.Aabb.extents</a></div>

```blood sig
pub fn Aabb.extents(b: Aabb) -> Vec3
```

Full side lengths `b.max - b.min` (not half-extents) along each axis.
Axes whose span exceeds `f32` range overflow to `+inf` even for finite boxes.
Returns `Vec3.ZERO` when `b` is empty or non-finite.

<div class="ref-item" id="math-Aabb-intersects"><a class="ref-name" href="#math-Aabb-intersects">math.Aabb.intersects</a></div>

```blood sig
pub fn Aabb.intersects(a: Aabb, b: Aabb) -> bool
```

Whether closed boxes `a` and `b` share at least one point (touching faces/edges count).
Returns `false` when either box is empty, inverted, or contains `NaN`.

<div class="ref-item" id="math-Aabb-is_empty"><a class="ref-name" href="#math-Aabb-is_empty">math.Aabb.is_empty</a></div>

```blood sig
pub fn Aabb.is_empty(b: Aabb) -> bool
```

Whether `b` contains no points (empty, inverted on any axis, or containing `NaN`).
A finite single-point box `[p, p]` is closed and therefore non-empty.

<div class="ref-item" id="math-Aabb-is_finite"><a class="ref-name" href="#math-Aabb-is_finite">math.Aabb.is_finite</a></div>

```blood sig
pub fn Aabb.is_finite(b: Aabb) -> bool
```

<div class="ref-item" id="math-Aabb-new"><a class="ref-name" href="#math-Aabb-new">math.Aabb.new</a></div>

```blood sig
pub fn Aabb.new(min: Vec3, max: Vec3) -> Aabb
```

<div class="ref-item" id="math-closest_seg_seg"><a class="ref-name" href="#math-closest_seg_seg">math.closest_seg_seg</a></div>

```blood sig
pub fn closest_seg_seg(a0: Vec3, a1: Vec3, b0: Vec3, b1: Vec3) -> ClosestPoints
```

Computes the closest pair of points between closed, finite `f32` 3D segments
`[a0, a1]` and `[b0, b1]`.

Evaluates the linear system in `f64` (53-bit significand precision) using the
cross-product form (`|d1 x d2|^2`, `(n x d2) . r`) to avoid intermediate overflow and
underflow across finite `f32` scales and reduce cancellation relative to `f32`.
Arithmetic is not exact: when coordinate dynamic ranges exceed `2^53` relative to offset
separation (or when `d1 x d2` cancels beyond 53 bits), lower-order bits are lost in `f64`
subtraction and crossing or skew segments can collapse to a zero cross product and fall
back to endpoint clamping (starting from `s = 0.0`). If any input endpoint is non-finite,
returns `a0` and `b0` with `s = 0.0` and `t = 0.0`.

<div class="ref-item" id="math-Ray-at"><a class="ref-name" href="#math-Ray-at">math.Ray.at</a></div>

```blood sig
pub fn Ray.at(r: Ray, t: f32) -> Vec3
```

Evaluates `r.origin + r.dir * t` in `f64` before narrowing to `f32`, avoiding
spurious overflow when `dir * t` exceeds `f32` range but the sum is representable.

<div class="ref-item" id="math-Ray-intersect_aabb"><a class="ref-name" href="#math-Ray-intersect_aabb">math.Ray.intersect_aabb</a></div>

```blood sig
pub fn Ray.intersect_aabb(r: Ray, b: Aabb) -> Option<f32>
```

Intersects `r` (`t >= 0`) with closed box `b` using the slab method in `f64`.

Returns `.Some(t)` with the `f64` entry parameter `t_min >= 0.0` rounded to the nearest
`f32` (`0.0` when `r.origin` is already inside or on `b`). Because `t` uses nearest-`f32`
rounding (and `r.at(t)` narrows to `f32`), `r.at(t)` is not guaranteed to satisfy
`b.contains(r.at(t))` and may lie slightly outside `b` (by `t`'s rounding error—up to
0.5 ULP of `t`—scaled by `r.dir`, plus `f32` rounding in `r.at(t)`).

Returns `.None` on miss, empty box, non-finite ray/box inputs, overflow above `f32`, or
when a positive `t_min` rounds to `0.0` in `f32` and the smallest positive `f32`
subnormal already exceeds `t_max` (otherwise that subnormal is returned).

<div class="ref-item" id="math-Ray-is_finite"><a class="ref-name" href="#math-Ray-is_finite">math.Ray.is_finite</a></div>

```blood sig
pub fn Ray.is_finite(r: Ray) -> bool
```

<div class="ref-item" id="math-Ray-new"><a class="ref-name" href="#math-Ray-new">math.Ray.new</a></div>

```blood sig
pub fn Ray.new(origin: Vec3, dir: Vec3) -> Ray
```

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="math-Eq_for_Aabb">Eq for math.Aabb</code> <code id="math-Eq_for_ClosestPoints">Eq for math.ClosestPoints</code> <code id="math-Eq_for_Ray">Eq for math.Ray</code></p>


## pkg/math/mat.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="math-Mat3"><a class="ref-name" href="#math-Mat3">math.Mat3</a></div>

```blood sig
pub struct Mat3 { x_axis: Vec3, y_axis: Vec3, z_axis: Vec3 }
```

A 32-bit column-major 3x3 matrix (36 bytes, `@repr(C)`). Defaults to identity.

<div class="ref-item" id="math-Mat4"><a class="ref-name" href="#math-Mat4">math.Mat4</a></div>

```blood sig
pub struct Mat4 { x_axis: Vec4, y_axis: Vec4, z_axis: Vec4, w_axis: Vec4 }
```

A 32-bit column-major 4x4 matrix (64 bytes, `@repr(C)`). Defaults to identity.

<p class="ref-kind">Constants</p>

<div class="ref-item" id="math-Mat3-IDENTITY"><a class="ref-name" href="#math-Mat3-IDENTITY">math.Mat3.IDENTITY</a></div>

```blood sig
pub const Mat3.IDENTITY: Mat3
```

<div class="ref-item" id="math-Mat3-ZERO"><a class="ref-name" href="#math-Mat3-ZERO">math.Mat3.ZERO</a></div>

```blood sig
pub const Mat3.ZERO: Mat3
```

<div class="ref-item" id="math-Mat4-IDENTITY"><a class="ref-name" href="#math-Mat4-IDENTITY">math.Mat4.IDENTITY</a></div>

```blood sig
pub const Mat4.IDENTITY: Mat4
```

<div class="ref-item" id="math-Mat4-ZERO"><a class="ref-name" href="#math-Mat4-ZERO">math.Mat4.ZERO</a></div>

```blood sig
pub const Mat4.ZERO: Mat4
```

<p class="ref-kind">Functions</p>

<div class="ref-item" id="math-Mat3-determinant"><a class="ref-name" href="#math-Mat3-determinant">math.Mat3.determinant</a></div>

```blood sig
pub fn Mat3.determinant(m: Mat3) -> f32
```

<div class="ref-item" id="math-Mat3-from_axis_angle"><a class="ref-name" href="#math-Mat3-from_axis_angle">math.Mat3.from_axis_angle</a></div>

```blood sig
pub fn Mat3.from_axis_angle(axis: Vec3, angle: f32) -> Mat3
```

Right-handed rotation of `angle` radians about `axis`. Zero/non-finite axis or
non-finite angle gives `Mat3.IDENTITY`.

<div class="ref-item" id="math-Mat3-from_cols"><a class="ref-name" href="#math-Mat3-from_cols">math.Mat3.from_cols</a></div>

```blood sig
pub fn Mat3.from_cols(x_axis: Vec3, y_axis: Vec3, z_axis: Vec3) -> Mat3
```

<div class="ref-item" id="math-Mat3-from_diagonal"><a class="ref-name" href="#math-Mat3-from_diagonal">math.Mat3.from_diagonal</a></div>

```blood sig
pub fn Mat3.from_diagonal(diag: Vec3) -> Mat3
```

<div class="ref-item" id="math-Mat3-from_mat4"><a class="ref-name" href="#math-Mat3-from_mat4">math.Mat3.from_mat4</a></div>

```blood sig
pub fn Mat3.from_mat4(m: Mat4) -> Mat3
```

<div class="ref-item" id="math-Mat3-from_quat"><a class="ref-name" href="#math-Mat3-from_quat">math.Mat3.from_quat</a></div>

```blood sig
pub fn Mat3.from_quat(rotation: Quat) -> Mat3
```

<div class="ref-item" id="math-Mat3-from_rotation_x"><a class="ref-name" href="#math-Mat3-from_rotation_x">math.Mat3.from_rotation_x</a></div>

```blood sig
pub fn Mat3.from_rotation_x(angle: f32) -> Mat3
```

<div class="ref-item" id="math-Mat3-from_rotation_y"><a class="ref-name" href="#math-Mat3-from_rotation_y">math.Mat3.from_rotation_y</a></div>

```blood sig
pub fn Mat3.from_rotation_y(angle: f32) -> Mat3
```

<div class="ref-item" id="math-Mat3-from_rotation_z"><a class="ref-name" href="#math-Mat3-from_rotation_z">math.Mat3.from_rotation_z</a></div>

```blood sig
pub fn Mat3.from_rotation_z(angle: f32) -> Mat3
```

<div class="ref-item" id="math-Mat3-is_finite"><a class="ref-name" href="#math-Mat3-is_finite">math.Mat3.is_finite</a></div>

```blood sig
pub fn Mat3.is_finite(m: Mat3) -> bool
```

<div class="ref-item" id="math-Mat3-mul"><a class="ref-name" href="#math-Mat3-mul">math.Mat3.mul</a></div>

```blood sig
pub fn Mat3.mul(a: Mat3, b: Mat3) -> Mat3
```

Matrix product `a * b` (applies `b` first, then `a`).

<div class="ref-item" id="math-Mat3-mul_vec3"><a class="ref-name" href="#math-Mat3-mul_vec3">math.Mat3.mul_vec3</a></div>

```blood sig
pub fn Mat3.mul_vec3(m: Mat3, v: Vec3) -> Vec3
```

<div class="ref-item" id="math-Mat3-transpose"><a class="ref-name" href="#math-Mat3-transpose">math.Mat3.transpose</a></div>

```blood sig
pub fn Mat3.transpose(m: Mat3) -> Mat3
```

<div class="ref-item" id="math-Mat3-try_inverse"><a class="ref-name" href="#math-Mat3-try_inverse">math.Mat3.try_inverse</a></div>

```blood sig
pub fn Mat3.try_inverse(m: Mat3) -> Option<Mat3>
```

Returns the inverse of `m`, or `.None` if `m` is singular, non-finite, or its inverse overflows.

<div class="ref-item" id="math-Mat4-determinant"><a class="ref-name" href="#math-Mat4-determinant">math.Mat4.determinant</a></div>

```blood sig
pub fn Mat4.determinant(m: Mat4) -> f32
```

<div class="ref-item" id="math-Mat4-from_axis_angle"><a class="ref-name" href="#math-Mat4-from_axis_angle">math.Mat4.from_axis_angle</a></div>

```blood sig
pub fn Mat4.from_axis_angle(axis: Vec3, angle: f32) -> Mat4
```

<div class="ref-item" id="math-Mat4-from_cols"><a class="ref-name" href="#math-Mat4-from_cols">math.Mat4.from_cols</a></div>

```blood sig
pub fn Mat4.from_cols(x_axis: Vec4, y_axis: Vec4, z_axis: Vec4, w_axis: Vec4) -> Mat4
```

<div class="ref-item" id="math-Mat4-from_mat3"><a class="ref-name" href="#math-Mat4-from_mat3">math.Mat4.from_mat3</a></div>

```blood sig
pub fn Mat4.from_mat3(m: Mat3) -> Mat4
```

<div class="ref-item" id="math-Mat4-from_mat3_translation"><a class="ref-name" href="#math-Mat4-from_mat3_translation">math.Mat4.from_mat3_translation</a></div>

```blood sig
pub fn Mat4.from_mat3_translation(m: Mat3, translation: Vec3) -> Mat4
```

<div class="ref-item" id="math-Mat4-from_quat"><a class="ref-name" href="#math-Mat4-from_quat">math.Mat4.from_quat</a></div>

```blood sig
pub fn Mat4.from_quat(rotation: Quat) -> Mat4
```

<div class="ref-item" id="math-Mat4-from_rotation_translation"><a class="ref-name" href="#math-Mat4-from_rotation_translation">math.Mat4.from_rotation_translation</a></div>

```blood sig
pub fn Mat4.from_rotation_translation(rotation: Quat, translation: Vec3) -> Mat4
```

<div class="ref-item" id="math-Mat4-from_rotation_x"><a class="ref-name" href="#math-Mat4-from_rotation_x">math.Mat4.from_rotation_x</a></div>

```blood sig
pub fn Mat4.from_rotation_x(angle: f32) -> Mat4
```

<div class="ref-item" id="math-Mat4-from_rotation_y"><a class="ref-name" href="#math-Mat4-from_rotation_y">math.Mat4.from_rotation_y</a></div>

```blood sig
pub fn Mat4.from_rotation_y(angle: f32) -> Mat4
```

<div class="ref-item" id="math-Mat4-from_rotation_z"><a class="ref-name" href="#math-Mat4-from_rotation_z">math.Mat4.from_rotation_z</a></div>

```blood sig
pub fn Mat4.from_rotation_z(angle: f32) -> Mat4
```

<div class="ref-item" id="math-Mat4-from_scale"><a class="ref-name" href="#math-Mat4-from_scale">math.Mat4.from_scale</a></div>

```blood sig
pub fn Mat4.from_scale(scale: Vec3) -> Mat4
```

<div class="ref-item" id="math-Mat4-from_scale_rotation_translation"><a class="ref-name" href="#math-Mat4-from_scale_rotation_translation">math.Mat4.from_scale_rotation_translation</a></div>

```blood sig
pub fn Mat4.from_scale_rotation_translation(scale: Vec3, rotation: Quat, translation: Vec3) -> Mat4
```

Builds an affine TRS matrix applying `scale` first, then `rotation`, then `translation`.

<div class="ref-item" id="math-Mat4-from_translation"><a class="ref-name" href="#math-Mat4-from_translation">math.Mat4.from_translation</a></div>

```blood sig
pub fn Mat4.from_translation(translation: Vec3) -> Mat4
```

<div class="ref-item" id="math-Mat4-is_finite"><a class="ref-name" href="#math-Mat4-is_finite">math.Mat4.is_finite</a></div>

```blood sig
pub fn Mat4.is_finite(m: Mat4) -> bool
```

<div class="ref-item" id="math-Mat4-look_at_rh"><a class="ref-name" href="#math-Mat4-look_at_rh">math.Mat4.look_at_rh</a></div>

```blood sig
pub fn Mat4.look_at_rh(eye: Vec3, center: Vec3, up: Vec3) -> Mat4
```

Right-handed view matrix looking from `eye` toward `center`.

<div class="ref-item" id="math-Mat4-look_to_rh"><a class="ref-name" href="#math-Mat4-look_to_rh">math.Mat4.look_to_rh</a></div>

```blood sig
pub fn Mat4.look_to_rh(eye: Vec3, dir: Vec3, up: Vec3) -> Mat4
```

Right-handed view matrix looking from `eye` along `dir` (`dir` maps to `-Z`).
Degenerate, non-finite, or overflowing inputs return `Mat4.IDENTITY`; `up` zero or
parallel to `dir` falls back to an orthonormal right-handed basis without roll blow-up.

<div class="ref-item" id="math-Mat4-mul"><a class="ref-name" href="#math-Mat4-mul">math.Mat4.mul</a></div>

```blood sig
pub fn Mat4.mul(a: Mat4, b: Mat4) -> Mat4
```

Matrix product `a * b` (applies `b` first, then `a`).

<div class="ref-item" id="math-Mat4-mul_vec4"><a class="ref-name" href="#math-Mat4-mul_vec4">math.Mat4.mul_vec4</a></div>

```blood sig
pub fn Mat4.mul_vec4(m: Mat4, v: Vec4) -> Vec4
```

<div class="ref-item" id="math-Mat4-orthographic_rh_no"><a class="ref-name" href="#math-Mat4-orthographic_rh_no">math.Mat4.orthographic_rh_no</a></div>

```blood sig
pub fn Mat4.orthographic_rh_no(left: f32, right: f32, bottom: f32, top: f32, z_near: f32, z_far: f32) -> Mat4
```

Right-handed orthographic projection mapping depth `[-z_near, -z_far]` to `[-1, 1]`.
Returns `Mat4.IDENTITY` for degenerate or non-finite bounds.

<div class="ref-item" id="math-Mat4-orthographic_rh_zo"><a class="ref-name" href="#math-Mat4-orthographic_rh_zo">math.Mat4.orthographic_rh_zo</a></div>

```blood sig
pub fn Mat4.orthographic_rh_zo(left: f32, right: f32, bottom: f32, top: f32, z_near: f32, z_far: f32) -> Mat4
```

Right-handed orthographic projection mapping depth `[-z_near, -z_far]` to `[0, 1]`.
Returns `Mat4.IDENTITY` for degenerate or non-finite bounds.

<div class="ref-item" id="math-Mat4-perspective_infinite_reverse_rh"><a class="ref-name" href="#math-Mat4-perspective_infinite_reverse_rh">math.Mat4.perspective_infinite_reverse_rh</a></div>

```blood sig
pub fn Mat4.perspective_infinite_reverse_rh(fov_y_rad: f32, aspect: f32, z_near: f32) -> Mat4
```

Right-handed infinite reverse-Z perspective projection mapping `-z_near` to `1` and `-inf` to `0`.
Returns `Mat4.IDENTITY` for degenerate or non-finite parameters.

<div class="ref-item" id="math-Mat4-perspective_rh_no"><a class="ref-name" href="#math-Mat4-perspective_rh_no">math.Mat4.perspective_rh_no</a></div>

```blood sig
pub fn Mat4.perspective_rh_no(fov_y_rad: f32, aspect: f32, z_near: f32, z_far: f32) -> Mat4
```

Right-handed perspective projection mapping depth `[-z_near, -z_far]` to `[-1, 1]` (OpenGL).
Returns `Mat4.IDENTITY` for degenerate or non-finite parameters.

<div class="ref-item" id="math-Mat4-perspective_rh_zo"><a class="ref-name" href="#math-Mat4-perspective_rh_zo">math.Mat4.perspective_rh_zo</a></div>

```blood sig
pub fn Mat4.perspective_rh_zo(fov_y_rad: f32, aspect: f32, z_near: f32, z_far: f32) -> Mat4
```

Right-handed perspective projection mapping depth `[-z_near, -z_far]` to `[0, 1]`
(Metal, Vulkan, WebGPU, DX12). Swap `z_near` and `z_far` for finite reverse-Z.
Returns `Mat4.IDENTITY` for degenerate or non-finite parameters.

<div class="ref-item" id="math-Mat4-transform_point3"><a class="ref-name" href="#math-Mat4-transform_point3">math.Mat4.transform_point3</a></div>

```blood sig
pub fn Mat4.transform_point3(m: Mat4, p: Vec3) -> Vec3
```

Transforms a 3D point assuming an affine matrix (no perspective divide; use `mul_vec4` for projective matrices).

<div class="ref-item" id="math-Mat4-transform_vector3"><a class="ref-name" href="#math-Mat4-transform_vector3">math.Mat4.transform_vector3</a></div>

```blood sig
pub fn Mat4.transform_vector3(m: Mat4, v: Vec3) -> Vec3
```

Transforms a 3D direction vector using the upper-left 3x3 linear part (ignores translation).

<div class="ref-item" id="math-Mat4-transpose"><a class="ref-name" href="#math-Mat4-transpose">math.Mat4.transpose</a></div>

```blood sig
pub fn Mat4.transpose(m: Mat4) -> Mat4
```

<div class="ref-item" id="math-Mat4-try_inverse"><a class="ref-name" href="#math-Mat4-try_inverse">math.Mat4.try_inverse</a></div>

```blood sig
pub fn Mat4.try_inverse(m: Mat4) -> Option<Mat4>
```

Returns the inverse of `m`, or `.None` if `m` is singular, non-finite, or its inverse overflows.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="math-Eq_for_Mat3">Eq for math.Mat3</code> <code id="math-Eq_for_Mat4">Eq for math.Mat4</code></p>


## pkg/math/quat.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="math-Quat"><a class="ref-name" href="#math-Quat">math.Quat</a></div>

```blood sig
pub struct Quat { x: f32, y: f32, z: f32, w: f32 }
```

A 32-bit Hamilton quaternion `(x, y, z, w)` (16 bytes, `@repr(C)`). Defaults to identity.

<p class="ref-kind">Enums</p>

<div class="ref-item" id="math-EulerRot"><a class="ref-name" href="#math-EulerRot">math.EulerRot</a></div>

```blood sig
pub enum EulerRot { Zyx, Zxy, Yxz, Yzx, Xyz, Xzy }
```

Intrinsic Tait-Bryan Euler rotation order for `Quat.from_euler`.

For `EulerRot.Yxz`, `from_euler(order, a, b, c)` equals
`from_rotation_y(a).mul(from_rotation_x(b)).mul(from_rotation_z(c))`.

<p class="ref-kind">Constants</p>

<div class="ref-item" id="math-Quat-IDENTITY"><a class="ref-name" href="#math-Quat-IDENTITY">math.Quat.IDENTITY</a></div>

```blood sig
pub const Quat.IDENTITY: Quat
```

<div class="ref-item" id="math-Quat-ZERO"><a class="ref-name" href="#math-Quat-ZERO">math.Quat.ZERO</a></div>

```blood sig
pub const Quat.ZERO: Quat
```

<p class="ref-kind">Functions</p>

<div class="ref-item" id="math-Quat-canon"><a class="ref-name" href="#math-Quat-canon">math.Quat.canon</a></div>

```blood sig
pub fn Quat.canon(q: Quat) -> Quat
```

Canonicalizes the double-cover sign so `q` and `-q` map to the same representative.

Negates `q` when `w < 0`, breaking `w == 0` ties on the first non-zero component in
`(x, y, z)` order. Preserves length (does not normalize) and leaves leading `NaN` intact.

<div class="ref-item" id="math-Quat-conjugate"><a class="ref-name" href="#math-Quat-conjugate">math.Quat.conjugate</a></div>

```blood sig
pub fn Quat.conjugate(q: Quat) -> Quat
```

<div class="ref-item" id="math-Quat-dot"><a class="ref-name" href="#math-Quat-dot">math.Quat.dot</a></div>

```blood sig
pub fn Quat.dot(a: Quat, b: Quat) -> f32
```

<div class="ref-item" id="math-Quat-from_axis_angle"><a class="ref-name" href="#math-Quat-from_axis_angle">math.Quat.from_axis_angle</a></div>

```blood sig
pub fn Quat.from_axis_angle(axis: Vec3, angle: f32) -> Quat
```

Right-handed rotation of `angle` radians about `axis`. Zero/non-finite axis or
non-finite angle gives `Quat.IDENTITY`.

<div class="ref-item" id="math-Quat-from_euler"><a class="ref-name" href="#math-Quat-from_euler">math.Quat.from_euler</a></div>

```blood sig
pub fn Quat.from_euler(order: EulerRot, a: f32, b: f32, c: f32) -> Quat
```

Intrinsic Tait-Bryan rotation from angles in radians. Non-finite angles give `Quat.IDENTITY`.

<div class="ref-item" id="math-Quat-from_rotation_arc"><a class="ref-name" href="#math-Quat-from_rotation_arc">math.Quat.from_rotation_arc</a></div>

```blood sig
pub fn Quat.from_rotation_arc(from: Vec3, to: Vec3) -> Quat
```

Shortest rotation mapping direction `from` onto direction `to` (both are normalized safely).
Zero or non-finite inputs give `Quat.IDENTITY`; opposite directions return a 180-degree turn
about an orthogonal axis.

<div class="ref-item" id="math-Quat-from_rotation_x"><a class="ref-name" href="#math-Quat-from_rotation_x">math.Quat.from_rotation_x</a></div>

```blood sig
pub fn Quat.from_rotation_x(angle: f32) -> Quat
```

<div class="ref-item" id="math-Quat-from_rotation_y"><a class="ref-name" href="#math-Quat-from_rotation_y">math.Quat.from_rotation_y</a></div>

```blood sig
pub fn Quat.from_rotation_y(angle: f32) -> Quat
```

<div class="ref-item" id="math-Quat-from_rotation_z"><a class="ref-name" href="#math-Quat-from_rotation_z">math.Quat.from_rotation_z</a></div>

```blood sig
pub fn Quat.from_rotation_z(angle: f32) -> Quat
```

<div class="ref-item" id="math-Quat-from_xyzw"><a class="ref-name" href="#math-Quat-from_xyzw">math.Quat.from_xyzw</a></div>

```blood sig
pub fn Quat.from_xyzw(x: f32, y: f32, z: f32, w: f32) -> Quat
```

<div class="ref-item" id="math-Quat-integrate"><a class="ref-name" href="#math-Quat-integrate">math.Quat.integrate</a></div>

```blood sig
pub fn Quat.integrate(q: Quat, omega: Vec3, dt: f32) -> Quat
```

Advances `q` by world-space angular velocity `omega` (radians per second) over `dt`
seconds via the exponential map (`exp(0.5 * omega * dt) * q`), returning a unit quaternion.

Normalizes `q` first (zero or non-finite `q` becomes `Quat.IDENTITY`). Zero or non-finite
`omega`/`dt`, or a rotation angle that overflows `f32`, returns the normalized `q` unchanged.

<div class="ref-item" id="math-Quat-inverse"><a class="ref-name" href="#math-Quat-inverse">math.Quat.inverse</a></div>

```blood sig
pub fn Quat.inverse(q: Quat) -> Quat
```

Inverse rotation (conjugate of the normalized quaternion); zero or non-finite gives `Quat.IDENTITY`.

<div class="ref-item" id="math-Quat-is_finite"><a class="ref-name" href="#math-Quat-is_finite">math.Quat.is_finite</a></div>

```blood sig
pub fn Quat.is_finite(q: Quat) -> bool
```

<div class="ref-item" id="math-Quat-length"><a class="ref-name" href="#math-Quat-length">math.Quat.length</a></div>

```blood sig
pub fn Quat.length(q: Quat) -> f32
```

<div class="ref-item" id="math-Quat-length_sq"><a class="ref-name" href="#math-Quat-length_sq">math.Quat.length_sq</a></div>

```blood sig
pub fn Quat.length_sq(q: Quat) -> f32
```

<div class="ref-item" id="math-Quat-mul"><a class="ref-name" href="#math-Quat-mul">math.Quat.mul</a></div>

```blood sig
pub fn Quat.mul(a: Quat, b: Quat) -> Quat
```

Hamilton product `a * b` (applies `b` first, then `a`).

<div class="ref-item" id="math-Quat-mul_vec3"><a class="ref-name" href="#math-Quat-mul_vec3">math.Quat.mul_vec3</a></div>

```blood sig
pub fn Quat.mul_vec3(q: Quat, v: Vec3) -> Vec3
```

Rotates `v` by `q`, normalizing `q` first; zero or non-finite `q` leaves `v` unchanged.

<div class="ref-item" id="math-Quat-neg"><a class="ref-name" href="#math-Quat-neg">math.Quat.neg</a></div>

```blood sig
pub fn Quat.neg(q: Quat) -> Quat
```

<div class="ref-item" id="math-Quat-nlerp"><a class="ref-name" href="#math-Quat-nlerp">math.Quat.nlerp</a></div>

```blood sig
pub fn Quat.nlerp(a: Quat, b: Quat, t: f32) -> Quat
```

Shortest-path normalized linear interpolation between `a` and `b`.

<div class="ref-item" id="math-Quat-normalize_or_identity"><a class="ref-name" href="#math-Quat-normalize_or_identity">math.Quat.normalize_or_identity</a></div>

```blood sig
pub fn Quat.normalize_or_identity(q: Quat) -> Quat
```

Normalizes `q`, returning `Quat.IDENTITY` for zero or any non-finite component.

<div class="ref-item" id="math-Quat-normalize_or_zero"><a class="ref-name" href="#math-Quat-normalize_or_zero">math.Quat.normalize_or_zero</a></div>

```blood sig
pub fn Quat.normalize_or_zero(q: Quat) -> Quat
```

Normalizes `q`, returning `Quat.ZERO` for zero or any non-finite component.

<div class="ref-item" id="math-Quat-slerp"><a class="ref-name" href="#math-Quat-slerp">math.Quat.slerp</a></div>

```blood sig
pub fn Quat.slerp(a: Quat, b: Quat, t: f32) -> Quat
```

Shortest-path spherical linear interpolation between `a` and `b`.
Falls back to normalized linear interpolation when inputs are nearly identical.

<div class="ref-item" id="math-Quat-to_mat3"><a class="ref-name" href="#math-Quat-to_mat3">math.Quat.to_mat3</a></div>

```blood sig
pub fn Quat.to_mat3(q: Quat) -> Mat3
```

Converts `q` to a 3x3 rotation matrix, normalizing first; zero or non-finite gives `Mat3.IDENTITY`.

<div class="ref-item" id="math-Quat-to_mat4"><a class="ref-name" href="#math-Quat-to_mat4">math.Quat.to_mat4</a></div>

```blood sig
pub fn Quat.to_mat4(q: Quat) -> Mat4
```

Converts `q` to a 4x4 rotation matrix, normalizing first; zero or non-finite gives `Mat4.IDENTITY`.

<div class="ref-item" id="math-Quat-try_normalize"><a class="ref-name" href="#math-Quat-try_normalize">math.Quat.try_normalize</a></div>

```blood sig
pub fn Quat.try_normalize(q: Quat) -> Option<Quat>
```

Normalizes via max-component scaling so extreme finite magnitudes do not overflow
or underflow. Returns `.None` for zero or any non-finite component (including mixed NaNs).

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="math-Eq_for_EulerRot">Eq for math.EulerRot</code> <code id="math-Eq_for_Quat">Eq for math.Quat</code></p>


## pkg/math/tex/layout.blood

<p class="ref-kind">Functions</p>

<div class="ref-item" id="math-tex-layout"><a class="ref-name" href="#math-tex-layout">math.tex.layout</a></div>

```blood sig
pub fn layout<M: MathMetrics>(doc: MathDoc, options: LayoutOptions, metrics: M) -> MathBox fails { LayoutError }
```

Lays out a parsed `MathDoc` into baseline-relative y-up display primitives using `metrics`.


## pkg/math/tex/lexer.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="math-tex-DecodedScalar"><a class="ref-name" href="#math-tex-DecodedScalar">math.tex.DecodedScalar</a></div>

```blood sig
pub struct DecodedScalar { codepoint: u32, len: u64 }
```

<div class="ref-item" id="math-tex-Lexer"><a class="ref-name" href="#math-tex-Lexer">math.tex.Lexer</a></div>

```blood sig
pub struct Lexer { pos: u64, end: u64, emitted: u64 }
```

<div class="ref-item" id="math-tex-Token"><a class="ref-name" href="#math-tex-Token">math.tex.Token</a></div>

```blood sig
pub struct Token { kind: TokenKind, offset: u32, len: u32 }
```

<p class="ref-kind">Enums</p>

<div class="ref-item" id="math-tex-TokenKind"><a class="ref-name" href="#math-tex-TokenKind">math.tex.TokenKind</a></div>

```blood sig
pub enum TokenKind { Eof, Char { codepoint: u32 }, Command { span: TextSpan }, LBrace, RBrace, LBracket, RBracket, Caret, Underscore, Amp, DoubleBackslash, Space { mu: i32 } }
```

<p class="ref-kind">Functions</p>

<div class="ref-item" id="math-tex-decode_utf8_at"><a class="ref-name" href="#math-tex-decode_utf8_at">math.tex.decode_utf8_at</a></div>

```blood sig
pub fn decode_utf8_at(data: [u8], at: u64, end: u64) -> DecodedScalar fails { ParseError }
```

<div class="ref-item" id="math-tex-lex_next"><a class="ref-name" href="#math-tex-lex_next">math.tex.lex_next</a></div>

```blood sig
pub fn lex_next(data: [u8], mut lex: Lexer) -> Token fails { ParseError }
```

<div class="ref-item" id="math-tex-lex_text_group"><a class="ref-name" href="#math-tex-lex_text_group">math.tex.lex_text_group</a></div>

```blood sig
pub fn lex_text_group(data: [u8], mut lex: Lexer, mut out: str) -> TextSpan fails { ParseError }
```

<div class="ref-item" id="math-tex-lex_text_group_bounded"><a class="ref-name" href="#math-tex-lex_text_group_bounded">math.tex.lex_text_group_bounded</a></div>

```blood sig
pub fn lex_text_group_bounded(data: [u8], mut lex: Lexer, mut out: str, base_depth: u64) -> TextSpan fails { ParseError }
```

<div class="ref-item" id="math-tex-Lexer-new"><a class="ref-name" href="#math-tex-Lexer-new">math.tex.Lexer.new</a></div>

```blood sig
pub fn Lexer.new(data: [u8]) -> Lexer fails { ParseError }
```

Creates a validated lexer spanning all bytes of `data`.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="math-tex-Eq_for_DecodedScalar">Eq for math.tex.DecodedScalar</code> <code id="math-tex-Eq_for_Lexer">Eq for math.tex.Lexer</code> <code id="math-tex-Eq_for_Token">Eq for math.tex.Token</code> <code id="math-tex-Eq_for_TokenKind">Eq for math.tex.TokenKind</code> <code id="math-tex-Show_for_DecodedScalar">Show for math.tex.DecodedScalar</code> <code id="math-tex-Show_for_Lexer">Show for math.tex.Lexer</code> <code id="math-tex-Show_for_Token">Show for math.tex.Token</code> <code id="math-tex-Show_for_TokenKind">Show for math.tex.TokenKind</code></p>


## pkg/math/tex/math_tex.blood

<p class="ref-kind">Functions</p>

<div class="ref-item" id="math-tex-layout_default"><a class="ref-name" href="#math-tex-layout_default">math.tex.layout_default</a></div>

```blood sig
pub fn layout_default(doc: MathDoc, options: LayoutOptions) -> MathBox fails { LayoutError }
```

Lays out a parsed `MathDoc` using deterministic `FallbackMetrics` (no font file required).

<div class="ref-item" id="math-tex-typeset"><a class="ref-name" href="#math-tex-typeset">math.tex.typeset</a></div>

```blood sig
pub fn typeset(src: str, options: LayoutOptions) -> MathBox fails { Error }
```

Parses and lays out `src` using deterministic `FallbackMetrics`.

<div class="ref-item" id="math-tex-typeset_font"><a class="ref-name" href="#math-tex-typeset_font">math.tex.typeset_font</a></div>

```blood sig
pub fn typeset_font(src: str, options: LayoutOptions, font: MathFont) -> MathBox fails { Error }
```

Parses and lays out `src` using a parsed OpenType `MATH` font.

<div class="ref-item" id="math-tex-typeset_with"><a class="ref-name" href="#math-tex-typeset_with">math.tex.typeset_with</a></div>

```blood sig
pub fn typeset_with<M: MathMetrics>(src: str, options: LayoutOptions, metrics: M) -> MathBox fails { Error }
```

Parses and lays out `src` using `metrics`.


## pkg/math/tex/metrics.blood

<p class="ref-kind">Traits</p>

<div class="ref-item" id="math-tex-MathMetrics"><a class="ref-name" href="#math-tex-MathMetrics">math.tex.MathMetrics</a></div>

```blood sig
pub trait MathMetrics
```

Metrics interface consumed by `layout`. Implemented by `FallbackMetrics` and `MathFont`,
and open for host adapters supplying tight OS-queried glyph bounding boxes.

<p class="ref-kind">Structs</p>

<div class="ref-item" id="math-tex-AssemblyInfo"><a class="ref-name" href="#math-tex-AssemblyInfo">math.tex.AssemblyInfo</a></div>

```blood sig
pub struct AssemblyInfo { italic_correction: f32, part_count: u64 }
```

Summary header for a vertical `GlyphAssembly`.

<div class="ref-item" id="math-tex-CmapRange"><a class="ref-name" href="#math-tex-CmapRange">math.tex.CmapRange</a></div>

```blood sig
pub struct CmapRange { start_cp: u32, end_cp: u32, start_gid: u16 }
```

Compact sorted Unicode-to-glyph range (`start_cp..=end_cp` maps contiguously from `start_gid`).

<div class="ref-item" id="math-tex-FallbackMetrics"><a class="ref-name" href="#math-tex-FallbackMetrics">math.tex.FallbackMetrics</a></div>

```blood sig
pub struct FallbackMetrics
```

Deterministic proportional fallback metrics requiring no font file.

<div class="ref-item" id="math-tex-GlyphMetrics"><a class="ref-name" href="#math-tex-GlyphMetrics">math.tex.GlyphMetrics</a></div>

```blood sig
pub struct GlyphMetrics { glyph_id: u16, advance: f32, ascent: f32, descent: f32, italic_correction: f32, accent_attachment: f32, has_exact_extents: bool }
```

Normalized per-glyph metrics in em units (`1.0 == unitsPerEm`).

<div class="ref-item" id="math-tex-GlyphPartRecord"><a class="ref-name" href="#math-tex-GlyphPartRecord">math.tex.GlyphPartRecord</a></div>

```blood sig
pub struct GlyphPartRecord { glyph: u16, start_connector_len: f32, end_connector_len: f32, full_advance: f32, is_extender: bool }
```

One part in a `MATH` `GlyphAssembly` (distances normalized to em units).

<div class="ref-item" id="math-tex-GlyphValue"><a class="ref-name" href="#math-tex-GlyphValue">math.tex.GlyphValue</a></div>

```blood sig
pub struct GlyphValue { glyph_id: u16, value: i16 }
```

Compact sorted glyph-to-design-unit entry from `MathGlyphInfo`.

<div class="ref-item" id="math-tex-GlyphVariantRecord"><a class="ref-name" href="#math-tex-GlyphVariantRecord">math.tex.GlyphVariantRecord</a></div>

```blood sig
pub struct GlyphVariantRecord { variant_glyph: u16, advance_measurement: f32 }
```

One discrete size variant from `MATH` `MathVariants`.

<div class="ref-item" id="math-tex-MathConstants"><a class="ref-name" href="#math-tex-MathConstants">math.tex.MathConstants</a></div>

```blood sig
pub struct MathConstants { script_scale: f32, script_script_scale: f32, delimited_sub_formula_min_height: f32, display_operator_min_height: f32, math_leading: f32, axis_height: f32, accent_base_height: f32, flattened_accent_base_height: f32, subscript_shift_down: f32, subscript_top_max: f32, subscript_baseline_drop_min: f32, superscript_shift_up: f32, superscript_shift_up_cramped: f32, superscript_bottom_min: f32, superscript_baseline_drop_max: f32, sub_superscript_gap_min: f32, superscript_bottom_max_with_subscript: f32, space_after_script: f32, upper_limit_gap_min: f32, upper_limit_baseline_rise_min: f32, lower_limit_gap_min: f32, lower_limit_baseline_drop_min: f32, fraction_num_shift_up: f32, fraction_num_display_shift_up: f32, fraction_den_shift_down: f32, fraction_den_display_shift_down: f32, fraction_num_gap_min: f32, fraction_num_display_gap_min: f32, fraction_rule_thickness: f32, fraction_den_gap_min: f32, fraction_den_display_gap_min: f32, overbar_vertical_gap: f32, overbar_rule_thickness: f32, radical_vertical_gap: f32, radical_display_vertical_gap: f32, radical_rule_thickness: f32, radical_extra_ascender: f32, radical_kern_before_degree: f32, radical_kern_after_degree: f32, radical_degree_bottom_raise_percent: f32 }
```

Normalized OpenType `MATH` v1.0 `MathConstants` (lengths in em units; scale factors in 0..1).
Passed by borrow (`> 64` bytes, so intentionally not `@derive(Copy)`).

<div class="ref-item" id="math-tex-MathFont"><a class="ref-name" href="#math-tex-MathFont">math.tex.MathFont</a></div>

```blood sig
pub struct MathFont { units_per_em: u16, ascender: i16, descender: i16, num_glyphs: u16, num_hmetrics: u16, min_connector_overlap: f32, math: MathConstants, advances: std.Vec<u16>, italic_corrections: std.Vec<GlyphValue>, top_accents: std.Vec<GlyphValue>, .. }
```

Parsed SFNT + OpenType `MATH` v1.0 font metrics (retains no outline tables).

<div class="ref-item" id="math-tex-TextMetrics"><a class="ref-name" href="#math-tex-TextMetrics">math.tex.TextMetrics</a></div>

```blood sig
pub struct TextMetrics { width: f32, ascent: f32, descent: f32 }
```

Normalized bounding box for a UTF-8 `\text{...}` run in em units.

<div class="ref-item" id="math-tex-VertEntry"><a class="ref-name" href="#math-tex-VertEntry">math.tex.VertEntry</a></div>

```blood sig
pub struct VertEntry { base_glyph: u16, var_start: u32, var_len: u32, has_assembly: bool, asm_italic_correction: f32, part_start: u32, part_len: u32 }
```

Flat-arena index record for one glyph's vertical `MathGlyphConstruction`.

<p class="ref-kind">Trait methods</p>

<div class="ref-item" id="math-tex-MathMetrics-constants"><a class="ref-name" href="#math-tex-MathMetrics-constants">math.tex.MathMetrics.constants</a></div>

```blood sig
fn math.tex.MathMetrics.constants(m: Self) -> MathConstants
```

<div class="ref-item" id="math-tex-MathMetrics-glyph_metrics"><a class="ref-name" href="#math-tex-MathMetrics-glyph_metrics">math.tex.MathMetrics.glyph_metrics</a></div>

```blood sig
fn math.tex.MathMetrics.glyph_metrics(m: Self, codepoint: u32) -> GlyphMetrics
```

<div class="ref-item" id="math-tex-MathMetrics-glyph_metrics_by_id"><a class="ref-name" href="#math-tex-MathMetrics-glyph_metrics_by_id">math.tex.MathMetrics.glyph_metrics_by_id</a></div>

```blood sig
fn math.tex.MathMetrics.glyph_metrics_by_id(m: Self, glyph_id: u16, fallback_cp: u32) -> GlyphMetrics
```

<div class="ref-item" id="math-tex-MathMetrics-min_connector_overlap"><a class="ref-name" href="#math-tex-MathMetrics-min_connector_overlap">math.tex.MathMetrics.min_connector_overlap</a></div>

```blood sig
fn math.tex.MathMetrics.min_connector_overlap(m: Self) -> f32
```

<div class="ref-item" id="math-tex-MathMetrics-text_metrics"><a class="ref-name" href="#math-tex-MathMetrics-text_metrics">math.tex.MathMetrics.text_metrics</a></div>

```blood sig
fn math.tex.MathMetrics.text_metrics(m: Self, text: str) -> TextMetrics
```

<div class="ref-item" id="math-tex-MathMetrics-vert_assembly_info"><a class="ref-name" href="#math-tex-MathMetrics-vert_assembly_info">math.tex.MathMetrics.vert_assembly_info</a></div>

```blood sig
fn math.tex.MathMetrics.vert_assembly_info(m: Self, glyph_id: u16) -> std.Option<AssemblyInfo>
```

<div class="ref-item" id="math-tex-MathMetrics-vert_assembly_part"><a class="ref-name" href="#math-tex-MathMetrics-vert_assembly_part">math.tex.MathMetrics.vert_assembly_part</a></div>

```blood sig
fn math.tex.MathMetrics.vert_assembly_part(m: Self, glyph_id: u16, index: u64) -> std.Option<GlyphPartRecord>
```

<div class="ref-item" id="math-tex-MathMetrics-vert_variant"><a class="ref-name" href="#math-tex-MathMetrics-vert_variant">math.tex.MathMetrics.vert_variant</a></div>

```blood sig
fn math.tex.MathMetrics.vert_variant(m: Self, glyph_id: u16, index: u64) -> std.Option<GlyphVariantRecord>
```

<div class="ref-item" id="math-tex-MathMetrics-vert_variant_count"><a class="ref-name" href="#math-tex-MathMetrics-vert_variant_count">math.tex.MathMetrics.vert_variant_count</a></div>

```blood sig
fn math.tex.MathMetrics.vert_variant_count(m: Self, glyph_id: u16) -> u64
```

<p class="ref-kind">Functions</p>

<div class="ref-item" id="math-tex-fallback_glyph_metrics"><a class="ref-name" href="#math-tex-fallback_glyph_metrics">math.tex.fallback_glyph_metrics</a></div>

```blood sig
pub fn fallback_glyph_metrics(codepoint: u32) -> GlyphMetrics
```

Maps a Unicode code point to a proportional fallback `GlyphMetrics` in em units.

<div class="ref-item" id="math-tex-FallbackMetrics-new"><a class="ref-name" href="#math-tex-FallbackMetrics-new">math.tex.FallbackMetrics.new</a></div>

```blood sig
pub fn FallbackMetrics.new() -> FallbackMetrics
```

<div class="ref-item" id="math-tex-MathConstants-default"><a class="ref-name" href="#math-tex-MathConstants-default">math.tex.MathConstants.default</a></div>

```blood sig
pub fn MathConstants.default() -> MathConstants
```

Default OpenType `MATH` proportions matching STIX Two Math (normalized to 1 em).

<div class="ref-item" id="math-tex-MathFont-advance_width"><a class="ref-name" href="#math-tex-MathFont-advance_width">math.tex.MathFont.advance_width</a></div>

```blood sig
pub fn MathFont.advance_width(f: MathFont, glyph_id: u16) -> f32
```

Returns the horizontal advance width of `glyph_id` normalized to em units.

<div class="ref-item" id="math-tex-MathFont-italic_correction"><a class="ref-name" href="#math-tex-MathFont-italic_correction">math.tex.MathFont.italic_correction</a></div>

```blood sig
pub fn MathFont.italic_correction(f: MathFont, glyph_id: u16) -> f32
```

Returns the `MATH` italics correction of `glyph_id` in em units (`0.0` if absent).

<div class="ref-item" id="math-tex-MathFont-lookup_glyph"><a class="ref-name" href="#math-tex-MathFont-lookup_glyph">math.tex.MathFont.lookup_glyph</a></div>

```blood sig
pub fn MathFont.lookup_glyph(f: MathFont, codepoint: u32) -> u16
```

Maps a Unicode scalar value to its glyph ID (`0` = `.notdef`), preferring `cmap` format 12.

<div class="ref-item" id="math-tex-MathFont-top_accent"><a class="ref-name" href="#math-tex-MathFont-top_accent">math.tex.MathFont.top_accent</a></div>

```blood sig
pub fn MathFont.top_accent(f: MathFont, glyph_id: u16) -> Option<f32>
```

Returns the `MATH` top accent attachment x-offset of `glyph_id` in em units, if present.

<div class="ref-item" id="math-tex-style_scale"><a class="ref-name" href="#math-tex-style_scale">math.tex.style_scale</a></div>

```blood sig
pub fn style_scale(style: MathStyle, c: MathConstants) -> f32
```

Returns the em scale factor for `style` using `c`.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="math-tex-Eq_for_CmapRange">Eq for math.tex.CmapRange</code> <code id="math-tex-Eq_for_FallbackMetrics">Eq for math.tex.FallbackMetrics</code> <code id="math-tex-Eq_for_GlyphValue">Eq for math.tex.GlyphValue</code> <code id="math-tex-MathMetrics_for_FallbackMetrics">MathMetrics for math.tex.FallbackMetrics</code> <code id="math-tex-MathMetrics_for_MathFont">MathMetrics for math.tex.MathFont</code> <code id="math-tex-Show_for_AssemblyInfo">Show for math.tex.AssemblyInfo</code> <code id="math-tex-Show_for_CmapRange">Show for math.tex.CmapRange</code> <code id="math-tex-Show_for_FallbackMetrics">Show for math.tex.FallbackMetrics</code> <code id="math-tex-Show_for_GlyphMetrics">Show for math.tex.GlyphMetrics</code> <code id="math-tex-Show_for_GlyphPartRecord">Show for math.tex.GlyphPartRecord</code> <code id="math-tex-Show_for_GlyphValue">Show for math.tex.GlyphValue</code> <code id="math-tex-Show_for_GlyphVariantRecord">Show for math.tex.GlyphVariantRecord</code> <code id="math-tex-Show_for_MathConstants">Show for math.tex.MathConstants</code> <code id="math-tex-Show_for_TextMetrics">Show for math.tex.TextMetrics</code> <code id="math-tex-Show_for_VertEntry">Show for math.tex.VertEntry</code></p>


## pkg/math/tex/parser.blood

<p class="ref-kind">Functions</p>

<div class="ref-item" id="math-tex-parse"><a class="ref-name" href="#math-tex-parse">math.tex.parse</a></div>

```blood sig
pub fn parse(src: str) -> MathDoc fails { ParseError }
```

<div class="ref-item" id="math-tex-parse_bytes"><a class="ref-name" href="#math-tex-parse_bytes">math.tex.parse_bytes</a></div>

```blood sig
pub fn parse_bytes(data: [u8]) -> MathDoc fails { ParseError }
```

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="math-tex-Eq_for_StopKind">Eq for math.tex.StopKind</code></p>


## pkg/math/tex/sfnt.blood

<p class="ref-kind">Functions</p>

<div class="ref-item" id="math-tex-parse_font"><a class="ref-name" href="#math-tex-parse_font">math.tex.parse_font</a></div>

```blood sig
pub fn parse_font(data: [u8]) -> MathFont fails { FontError }
```

Parses an SFNT / OpenType font and extracts its `MATH` layout metrics.


## pkg/math/tex/symbols.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="math-tex-SymbolEntry"><a class="ref-name" href="#math-tex-SymbolEntry">math.tex.SymbolEntry</a></div>

```blood sig
pub struct SymbolEntry { codepoint: u32, kind: AtomKind, is_big_op: bool, limits: LimitMode }
```

<p class="ref-kind">Functions</p>

<div class="ref-item" id="math-tex-bytes_eq_str"><a class="ref-name" href="#math-tex-bytes_eq_str">math.tex.bytes_eq_str</a></div>

```blood sig
pub fn bytes_eq_str(data: [u8], lit: str) -> bool
```

<div class="ref-item" id="math-tex-classify_ascii"><a class="ref-name" href="#math-tex-classify_ascii">math.tex.classify_ascii</a></div>

```blood sig
pub fn classify_ascii(cp: u32) -> AtomKind
```

<div class="ref-item" id="math-tex-lookup_delimiter_char"><a class="ref-name" href="#math-tex-lookup_delimiter_char">math.tex.lookup_delimiter_char</a></div>

```blood sig
pub fn lookup_delimiter_char(cp: u32) -> Option<u32>
```

<div class="ref-item" id="math-tex-lookup_delimiter_cmd"><a class="ref-name" href="#math-tex-lookup_delimiter_cmd">math.tex.lookup_delimiter_cmd</a></div>

```blood sig
pub fn lookup_delimiter_cmd(name: [u8]) -> Option<u32>
```

<div class="ref-item" id="math-tex-lookup_operator"><a class="ref-name" href="#math-tex-lookup_operator">math.tex.lookup_operator</a></div>

```blood sig
pub fn lookup_operator(name: [u8]) -> Option<LimitMode>
```

<div class="ref-item" id="math-tex-lookup_operator_text"><a class="ref-name" href="#math-tex-lookup_operator_text">math.tex.lookup_operator_text</a></div>

```blood sig
pub fn lookup_operator_text(name: [u8]) -> Option<str>
```

<div class="ref-item" id="math-tex-lookup_space_cmd"><a class="ref-name" href="#math-tex-lookup_space_cmd">math.tex.lookup_space_cmd</a></div>

```blood sig
pub fn lookup_space_cmd(name: [u8]) -> Option<i32>
```

<div class="ref-item" id="math-tex-lookup_symbol"><a class="ref-name" href="#math-tex-lookup_symbol">math.tex.lookup_symbol</a></div>

```blood sig
pub fn lookup_symbol(name: [u8]) -> Option<SymbolEntry>
```

<div class="ref-item" id="math-tex-map_math_alnum"><a class="ref-name" href="#math-tex-map_math_alnum">math.tex.map_math_alnum</a></div>

```blood sig
pub fn map_math_alnum(cp: u32, alpha: MathAlphabet) -> u32
```

<div class="ref-item" id="math-tex-span_eq_str"><a class="ref-name" href="#math-tex-span_eq_str">math.tex.span_eq_str</a></div>

```blood sig
pub fn span_eq_str(data: [u8], start: u64, len: u64, lit: str) -> bool
```

<div class="ref-item" id="math-tex-tex_space_mu"><a class="ref-name" href="#math-tex-tex_space_mu">math.tex.tex_space_mu</a></div>

```blood sig
pub fn tex_space_mu(left: AtomKind, right: AtomKind, is_script: bool) -> f32
```

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="math-tex-Eq_for_SymbolEntry">Eq for math.tex.SymbolEntry</code> <code id="math-tex-Show_for_SymbolEntry">Show for math.tex.SymbolEntry</code></p>


## pkg/math/tex/types.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="math-tex-FontError"><a class="ref-name" href="#math-tex-FontError">math.tex.FontError</a></div>

```blood sig
pub struct FontError { kind: FontErrorKind, offset: u64 }
```

OpenType / SFNT parsing failure anchored at the offending byte offset.

<div class="ref-item" id="math-tex-LayoutError"><a class="ref-name" href="#math-tex-LayoutError">math.tex.LayoutError</a></div>

```blood sig
pub struct LayoutError { kind: LayoutErrorKind }
```

Layout failure returned when input metrics, document indices, or bounds cannot be satisfied.

<div class="ref-item" id="math-tex-LayoutOptions"><a class="ref-name" href="#math-tex-LayoutOptions">math.tex.LayoutOptions</a></div>

```blood sig
pub struct LayoutOptions { mode: DisplayMode, font_size: f32 }
```

Options controlling top-level layout style and base font size in points.

<div class="ref-item" id="math-tex-MathBox"><a class="ref-name" href="#math-tex-MathBox">math.tex.MathBox</a></div>

```blood sig
pub struct MathBox { width: f32, height: f32, depth: f32, axis: f32, items: std.Vec<PlacedItem>, text: str }
```

Laid-out equation geometry and positioned primitives (baseline-relative y-up in points).

<div class="ref-item" id="math-tex-MathDoc"><a class="ref-name" href="#math-tex-MathDoc">math.tex.MathDoc</a></div>

```blood sig
pub struct MathDoc { root: NodeId, nodes: std.Vec<Node>, children: std.Vec<NodeId>, text: str }
```

Flat arena representation of a parsed LaTeX math expression.

<div class="ref-item" id="math-tex-NodeId"><a class="ref-name" href="#math-tex-NodeId">math.tex.NodeId</a></div>

```blood sig
pub struct NodeId { raw: u32 }
```

Index into `MathDoc.nodes`.

<div class="ref-item" id="math-tex-NodeRange"><a class="ref-name" href="#math-tex-NodeRange">math.tex.NodeRange</a></div>

```blood sig
pub struct NodeRange { start: u32, len: u32 }
```

Contiguous slice into `MathDoc.children`.

<div class="ref-item" id="math-tex-ParseError"><a class="ref-name" href="#math-tex-ParseError">math.tex.ParseError</a></div>

```blood sig
pub struct ParseError { kind: ParseErrorKind, offset: u64 }
```

LaTeX lexing or parsing failure anchored at the offending byte offset in the input.

<div class="ref-item" id="math-tex-StyleState"><a class="ref-name" href="#math-tex-StyleState">math.tex.StyleState</a></div>

```blood sig
pub struct StyleState { style: MathStyle, cramped: bool }
```

Combined TeX style tier and cramped state per TeXbook Appendix G.

<div class="ref-item" id="math-tex-TextSpan"><a class="ref-name" href="#math-tex-TextSpan">math.tex.TextSpan</a></div>

```blood sig
pub struct TextSpan { start: u32, len: u32 }
```

Contiguous UTF-8 byte slice into `MathDoc.text` or source bytes.

<p class="ref-kind">Enums</p>

<div class="ref-item" id="math-tex-AccentKind"><a class="ref-name" href="#math-tex-AccentKind">math.tex.AccentKind</a></div>

```blood sig
pub enum AccentKind { Hat, Bar, Vec, Tilde }
```

Supported math accents.

<div class="ref-item" id="math-tex-AtomKind"><a class="ref-name" href="#math-tex-AtomKind">math.tex.AtomKind</a></div>

```blood sig
pub enum AtomKind { Ord, Op, Bin, Rel, Open, Close, Punct, Inner }
```

TeX atom classification governing inter-atom spacing and unary/binary operator demotion.

<div class="ref-item" id="math-tex-DisplayMode"><a class="ref-name" href="#math-tex-DisplayMode">math.tex.DisplayMode</a></div>

```blood sig
pub enum DisplayMode { Inline, Display }
```

Whether a top-level expression is laid out inline (`$...$`) or in display mode (`$$...$$`).

<div class="ref-item" id="math-tex-Error"><a class="ref-name" href="#math-tex-Error">math.tex.Error</a></div>

```blood sig
pub enum Error { Parse { error: ParseError }, Layout { error: LayoutError } }
```

Unified failure type returned by the `typeset*` convenience entry points.

<div class="ref-item" id="math-tex-FontErrorKind"><a class="ref-name" href="#math-tex-FontErrorKind">math.tex.FontErrorKind</a></div>

```blood sig
pub enum FontErrorKind { Truncated, InvalidMagic, TooManyTables, MissingTable, OffsetOverflow, InvalidTable, UnsupportedVersion, InvalidUnitsPerEm, InvalidGlyphCount, InvalidCmap, InvalidCoverage, LimitExceeded }
```

Specific reason `parse_font` rejected an SFNT / OpenType `MATH` byte buffer.

<div class="ref-item" id="math-tex-LayoutErrorKind"><a class="ref-name" href="#math-tex-LayoutErrorKind">math.tex.LayoutErrorKind</a></div>

```blood sig
pub enum LayoutErrorKind { InvalidFontSize, InvalidDocument, LimitExceeded, NonFinite }
```

Specific reason `layout` refused to produce a `MathBox`.

<div class="ref-item" id="math-tex-LimitMode"><a class="ref-name" href="#math-tex-LimitMode">math.tex.LimitMode</a></div>

```blood sig
pub enum LimitMode { Auto, Limits, NoLimits }
```

Placement policy for scripts attached to an operator (`\limits`, `\nolimits`, or automatic).

<div class="ref-item" id="math-tex-MathAlphabet"><a class="ref-name" href="#math-tex-MathAlphabet">math.tex.MathAlphabet</a></div>

```blood sig
pub enum MathAlphabet { Default, Roman, Bold, Italic, Blackboard }
```

Active identifier alphabet selected by `\mathrm`, `\mathbf`, `\mathit`, or `\mathbb`.

<div class="ref-item" id="math-tex-MathStyle"><a class="ref-name" href="#math-tex-MathStyle">math.tex.MathStyle</a></div>

```blood sig
pub enum MathStyle { Display, Text, Script, ScriptScript }
```

TeX math style tier (before applying the cramped flag).

<div class="ref-item" id="math-tex-MatrixKind"><a class="ref-name" href="#math-tex-MatrixKind">math.tex.MatrixKind</a></div>

```blood sig
pub enum MatrixKind { Plain, Paren, Bracket, Cases, Aligned }
```

Supported alignment and matrix environments.

<div class="ref-item" id="math-tex-Node"><a class="ref-name" href="#math-tex-Node">math.tex.Node</a></div>

```blood sig
pub enum Node { Empty, Glyph { codepoint: u32, kind: AtomKind, is_big_op: bool, limits: LimitMode }, Space { mu: i32 }, Row { items: NodeRange }, Group { items: NodeRange, kind: AtomKind }, TextRun { span: TextSpan }, SetStyle { style: MathStyle }, Scripts { base: NodeId, sub: std.Option<NodeId>, sup: std.Option<NodeId>, limits: LimitMode }, Frac { num: NodeId, den: NodeId }, Sqrt { degree: std.Option<NodeId>, body: NodeId }, Delimited { left: u32, right: u32, body: NodeId }, Accent { kind: AccentKind, body: NodeId }, Matrix { kind: MatrixKind, rows: u32, cols: u32, cells: NodeRange } }
```

Flat arena AST node (kept `<= 40` bytes and `Copy`, with no recursive heap boxing).

<div class="ref-item" id="math-tex-ParseErrorKind"><a class="ref-name" href="#math-tex-ParseErrorKind">math.tex.ParseErrorKind</a></div>

```blood sig
pub enum ParseErrorKind { InputTooLarge, TooManyTokens, TooManyNodes, DepthExceeded, TooManyMatrixCells, InvalidUtf8, UnexpectedEof, UnexpectedToken, UnclosedGroup, UnmatchedRight, UnclosedLeft, InvalidDelimiter, DoubleScript, MissingArgument, UnknownCommand, UnknownEnvironment, MismatchedEnvironment, UnclosedEnvironment, UnexpectedAlignment }
```

Specific reason `parse` rejected a LaTeX input.

<div class="ref-item" id="math-tex-PlacedItem"><a class="ref-name" href="#math-tex-PlacedItem">math.tex.PlacedItem</a></div>

```blood sig
pub enum PlacedItem { Glyph { x: f32, y: f32, size: f32, codepoint: u32, glyph_id: u16 }, Rule { x: f32, y: f32, width: f32, height: f32 }, Text { x: f32, y: f32, size: f32, byte_off: u32, byte_len: u32 } }
```

One positioned display primitive inside a `MathBox` (baseline-relative y-up coordinates in pt).
For `Glyph` and `Text`, `(x, y)` is the pen baseline origin.
For `Rule`, `(x, y)` is the bottom-left corner, spanning `[x, x + width] x [y, y + height]`.

<p class="ref-kind">Constants</p>

<div class="ref-item" id="math-tex-LAYOUT_MAX_DEPTH"><a class="ref-name" href="#math-tex-LAYOUT_MAX_DEPTH">math.tex.LAYOUT_MAX_DEPTH</a></div>

```blood sig
pub const LAYOUT_MAX_DEPTH: u64
```

<div class="ref-item" id="math-tex-MAX_ASSEMBLY_PARTS"><a class="ref-name" href="#math-tex-MAX_ASSEMBLY_PARTS">math.tex.MAX_ASSEMBLY_PARTS</a></div>

```blood sig
pub const MAX_ASSEMBLY_PARTS: u64
```

<div class="ref-item" id="math-tex-MAX_CMAP_RANGES"><a class="ref-name" href="#math-tex-MAX_CMAP_RANGES">math.tex.MAX_CMAP_RANGES</a></div>

```blood sig
pub const MAX_CMAP_RANGES: u64
```

<div class="ref-item" id="math-tex-MAX_DEPTH"><a class="ref-name" href="#math-tex-MAX_DEPTH">math.tex.MAX_DEPTH</a></div>

```blood sig
pub const MAX_DEPTH: u64
```

<div class="ref-item" id="math-tex-MAX_EXTENDER_REPEATS"><a class="ref-name" href="#math-tex-MAX_EXTENDER_REPEATS">math.tex.MAX_EXTENDER_REPEATS</a></div>

```blood sig
pub const MAX_EXTENDER_REPEATS: u64
```

<div class="ref-item" id="math-tex-MAX_FONT_SIZE"><a class="ref-name" href="#math-tex-MAX_FONT_SIZE">math.tex.MAX_FONT_SIZE</a></div>

```blood sig
pub const MAX_FONT_SIZE: f32
```

<div class="ref-item" id="math-tex-MAX_INPUT_BYTES"><a class="ref-name" href="#math-tex-MAX_INPUT_BYTES">math.tex.MAX_INPUT_BYTES</a></div>

```blood sig
pub const MAX_INPUT_BYTES: u64
```

<div class="ref-item" id="math-tex-MAX_ITEMS"><a class="ref-name" href="#math-tex-MAX_ITEMS">math.tex.MAX_ITEMS</a></div>

```blood sig
pub const MAX_ITEMS: u64
```

<div class="ref-item" id="math-tex-MAX_LIST_CHILDREN"><a class="ref-name" href="#math-tex-MAX_LIST_CHILDREN">math.tex.MAX_LIST_CHILDREN</a></div>

```blood sig
pub const MAX_LIST_CHILDREN: u64
```

<div class="ref-item" id="math-tex-MAX_LOGICAL_DIM"><a class="ref-name" href="#math-tex-MAX_LOGICAL_DIM">math.tex.MAX_LOGICAL_DIM</a></div>

```blood sig
pub const MAX_LOGICAL_DIM: f32
```

<div class="ref-item" id="math-tex-MAX_MATRIX_CELLS"><a class="ref-name" href="#math-tex-MAX_MATRIX_CELLS">math.tex.MAX_MATRIX_CELLS</a></div>

```blood sig
pub const MAX_MATRIX_CELLS: u64
```

<div class="ref-item" id="math-tex-MAX_NODES"><a class="ref-name" href="#math-tex-MAX_NODES">math.tex.MAX_NODES</a></div>

```blood sig
pub const MAX_NODES: u64
```

<div class="ref-item" id="math-tex-MAX_SFNT_TABLES"><a class="ref-name" href="#math-tex-MAX_SFNT_TABLES">math.tex.MAX_SFNT_TABLES</a></div>

```blood sig
pub const MAX_SFNT_TABLES: u64
```

<div class="ref-item" id="math-tex-MAX_TOKENS"><a class="ref-name" href="#math-tex-MAX_TOKENS">math.tex.MAX_TOKENS</a></div>

```blood sig
pub const MAX_TOKENS: u64
```

<div class="ref-item" id="math-tex-MAX_VERT_VARIANTS"><a class="ref-name" href="#math-tex-MAX_VERT_VARIANTS">math.tex.MAX_VERT_VARIANTS</a></div>

```blood sig
pub const MAX_VERT_VARIANTS: u64
```

<p class="ref-kind">Functions</p>

<div class="ref-item" id="math-tex-LayoutOptions-display"><a class="ref-name" href="#math-tex-LayoutOptions-display">math.tex.LayoutOptions.display</a></div>

```blood sig
pub fn LayoutOptions.display(font_size: f32) -> LayoutOptions
```

<div class="ref-item" id="math-tex-LayoutOptions-inline"><a class="ref-name" href="#math-tex-LayoutOptions-inline">math.tex.LayoutOptions.inline</a></div>

```blood sig
pub fn LayoutOptions.inline(font_size: f32) -> LayoutOptions
```

<div class="ref-item" id="math-tex-MathBox-text_at"><a class="ref-name" href="#math-tex-MathBox-text_at">math.tex.MathBox.text_at</a></div>

```blood sig
pub fn MathBox.text_at(b: MathBox, byte_off: u32, byte_len: u32) -> Option<str>
```

Returns the UTF-8 substring referenced by a `PlacedItem.Text`, or `None` when out of bounds.

<div class="ref-item" id="math-tex-StyleState-cramp"><a class="ref-name" href="#math-tex-StyleState-cramp">math.tex.StyleState.cramp</a></div>

```blood sig
pub fn StyleState.cramp(s: StyleState) -> StyleState
```

<div class="ref-item" id="math-tex-StyleState-denominator"><a class="ref-name" href="#math-tex-StyleState-denominator">math.tex.StyleState.denominator</a></div>

```blood sig
pub fn StyleState.denominator(s: StyleState) -> StyleState
```

<div class="ref-item" id="math-tex-StyleState-from_mode"><a class="ref-name" href="#math-tex-StyleState-from_mode">math.tex.StyleState.from_mode</a></div>

```blood sig
pub fn StyleState.from_mode(mode: DisplayMode) -> StyleState
```

<div class="ref-item" id="math-tex-StyleState-is_display"><a class="ref-name" href="#math-tex-StyleState-is_display">math.tex.StyleState.is_display</a></div>

```blood sig
pub fn StyleState.is_display(s: StyleState) -> bool
```

<div class="ref-item" id="math-tex-StyleState-is_script"><a class="ref-name" href="#math-tex-StyleState-is_script">math.tex.StyleState.is_script</a></div>

```blood sig
pub fn StyleState.is_script(s: StyleState) -> bool
```

<div class="ref-item" id="math-tex-StyleState-numerator"><a class="ref-name" href="#math-tex-StyleState-numerator">math.tex.StyleState.numerator</a></div>

```blood sig
pub fn StyleState.numerator(s: StyleState) -> StyleState
```

<div class="ref-item" id="math-tex-StyleState-subscript"><a class="ref-name" href="#math-tex-StyleState-subscript">math.tex.StyleState.subscript</a></div>

```blood sig
pub fn StyleState.subscript(s: StyleState) -> StyleState
```

<div class="ref-item" id="math-tex-StyleState-superscript"><a class="ref-name" href="#math-tex-StyleState-superscript">math.tex.StyleState.superscript</a></div>

```blood sig
pub fn StyleState.superscript(s: StyleState) -> StyleState
```

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="math-tex-Eq_for_AccentKind">Eq for math.tex.AccentKind</code> <code id="math-tex-Eq_for_AtomKind">Eq for math.tex.AtomKind</code> <code id="math-tex-Eq_for_DisplayMode">Eq for math.tex.DisplayMode</code> <code id="math-tex-Eq_for_Error">Eq for math.tex.Error</code> <code id="math-tex-Eq_for_FontError">Eq for math.tex.FontError</code> <code id="math-tex-Eq_for_FontErrorKind">Eq for math.tex.FontErrorKind</code> <code id="math-tex-Eq_for_LayoutError">Eq for math.tex.LayoutError</code> <code id="math-tex-Eq_for_LayoutErrorKind">Eq for math.tex.LayoutErrorKind</code> <code id="math-tex-Eq_for_LimitMode">Eq for math.tex.LimitMode</code> <code id="math-tex-Eq_for_MathAlphabet">Eq for math.tex.MathAlphabet</code> <code id="math-tex-Eq_for_MathStyle">Eq for math.tex.MathStyle</code> <code id="math-tex-Eq_for_MatrixKind">Eq for math.tex.MatrixKind</code> <code id="math-tex-Eq_for_Node">Eq for math.tex.Node</code> <code id="math-tex-Eq_for_NodeId">Eq for math.tex.NodeId</code> <code id="math-tex-Eq_for_NodeRange">Eq for math.tex.NodeRange</code> <code id="math-tex-Eq_for_ParseError">Eq for math.tex.ParseError</code> <code id="math-tex-Eq_for_ParseErrorKind">Eq for math.tex.ParseErrorKind</code> <code id="math-tex-Eq_for_StyleState">Eq for math.tex.StyleState</code> <code id="math-tex-Eq_for_TextSpan">Eq for math.tex.TextSpan</code> <code id="math-tex-Hash_for_AccentKind">Hash for math.tex.AccentKind</code> <code id="math-tex-Hash_for_AtomKind">Hash for math.tex.AtomKind</code> <code id="math-tex-Hash_for_DisplayMode">Hash for math.tex.DisplayMode</code> <code id="math-tex-Hash_for_Error">Hash for math.tex.Error</code> <code id="math-tex-Hash_for_FontError">Hash for math.tex.FontError</code> <code id="math-tex-Hash_for_FontErrorKind">Hash for math.tex.FontErrorKind</code> <code id="math-tex-Hash_for_LayoutError">Hash for math.tex.LayoutError</code> <code id="math-tex-Hash_for_LayoutErrorKind">Hash for math.tex.LayoutErrorKind</code> <code id="math-tex-Hash_for_LimitMode">Hash for math.tex.LimitMode</code> <code id="math-tex-Hash_for_MathAlphabet">Hash for math.tex.MathAlphabet</code> <code id="math-tex-Hash_for_MathStyle">Hash for math.tex.MathStyle</code> <code id="math-tex-Hash_for_MatrixKind">Hash for math.tex.MatrixKind</code> <code id="math-tex-Hash_for_NodeId">Hash for math.tex.NodeId</code> <code id="math-tex-Hash_for_NodeRange">Hash for math.tex.NodeRange</code> <code id="math-tex-Hash_for_ParseError">Hash for math.tex.ParseError</code> <code id="math-tex-Hash_for_ParseErrorKind">Hash for math.tex.ParseErrorKind</code> <code id="math-tex-Hash_for_StyleState">Hash for math.tex.StyleState</code> <code id="math-tex-Hash_for_TextSpan">Hash for math.tex.TextSpan</code> <code id="math-tex-Ord_for_AtomKind">Ord for math.tex.AtomKind</code> <code id="math-tex-Ord_for_LimitMode">Ord for math.tex.LimitMode</code> <code id="math-tex-Ord_for_MathAlphabet">Ord for math.tex.MathAlphabet</code> <code id="math-tex-Ord_for_MathStyle">Ord for math.tex.MathStyle</code> <code id="math-tex-Ord_for_NodeId">Ord for math.tex.NodeId</code> <code id="math-tex-Show_for_AccentKind">Show for math.tex.AccentKind</code> <code id="math-tex-Show_for_AtomKind">Show for math.tex.AtomKind</code> <code id="math-tex-Show_for_DisplayMode">Show for math.tex.DisplayMode</code> <code id="math-tex-Show_for_Error">Show for math.tex.Error</code> <code id="math-tex-Show_for_FontError">Show for math.tex.FontError</code> <code id="math-tex-Show_for_FontErrorKind">Show for math.tex.FontErrorKind</code> <code id="math-tex-Show_for_LayoutError">Show for math.tex.LayoutError</code> <code id="math-tex-Show_for_LayoutErrorKind">Show for math.tex.LayoutErrorKind</code> <code id="math-tex-Show_for_LayoutOptions">Show for math.tex.LayoutOptions</code> <code id="math-tex-Show_for_LimitMode">Show for math.tex.LimitMode</code> <code id="math-tex-Show_for_MathAlphabet">Show for math.tex.MathAlphabet</code> <code id="math-tex-Show_for_MathStyle">Show for math.tex.MathStyle</code> <code id="math-tex-Show_for_MatrixKind">Show for math.tex.MatrixKind</code> <code id="math-tex-Show_for_Node">Show for math.tex.Node</code> <code id="math-tex-Show_for_NodeId">Show for math.tex.NodeId</code> <code id="math-tex-Show_for_NodeRange">Show for math.tex.NodeRange</code> <code id="math-tex-Show_for_ParseError">Show for math.tex.ParseError</code> <code id="math-tex-Show_for_ParseErrorKind">Show for math.tex.ParseErrorKind</code> <code id="math-tex-Show_for_PlacedItem">Show for math.tex.PlacedItem</code> <code id="math-tex-Show_for_StyleState">Show for math.tex.StyleState</code> <code id="math-tex-Show_for_TextSpan">Show for math.tex.TextSpan</code></p>


## pkg/math/transform.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="math-Transform"><a class="ref-name" href="#math-Transform">math.Transform</a></div>

```blood sig
pub struct Transform { x_axis: Vec3, y_axis: Vec3, z_axis: Vec3, translation: Vec3 }
```

A 32-bit affine 3D transform (48 bytes, `@repr(C)`). Defaults to identity.

<p class="ref-kind">Constants</p>

<div class="ref-item" id="math-Transform-IDENTITY"><a class="ref-name" href="#math-Transform-IDENTITY">math.Transform.IDENTITY</a></div>

```blood sig
pub const Transform.IDENTITY: Transform
```

<p class="ref-kind">Functions</p>

<div class="ref-item" id="math-Transform-from_axis_angle"><a class="ref-name" href="#math-Transform-from_axis_angle">math.Transform.from_axis_angle</a></div>

```blood sig
pub fn Transform.from_axis_angle(axis: Vec3, angle: f32) -> Transform
```

<div class="ref-item" id="math-Transform-from_cols"><a class="ref-name" href="#math-Transform-from_cols">math.Transform.from_cols</a></div>

```blood sig
pub fn Transform.from_cols(x_axis: Vec3, y_axis: Vec3, z_axis: Vec3, translation: Vec3) -> Transform
```

<div class="ref-item" id="math-Transform-from_mat3_translation"><a class="ref-name" href="#math-Transform-from_mat3_translation">math.Transform.from_mat3_translation</a></div>

```blood sig
pub fn Transform.from_mat3_translation(matrix3: Mat3, translation: Vec3) -> Transform
```

<div class="ref-item" id="math-Transform-from_quat"><a class="ref-name" href="#math-Transform-from_quat">math.Transform.from_quat</a></div>

```blood sig
pub fn Transform.from_quat(rotation: Quat) -> Transform
```

<div class="ref-item" id="math-Transform-from_rotation_translation"><a class="ref-name" href="#math-Transform-from_rotation_translation">math.Transform.from_rotation_translation</a></div>

```blood sig
pub fn Transform.from_rotation_translation(rotation: Quat, translation: Vec3) -> Transform
```

<div class="ref-item" id="math-Transform-from_rotation_x"><a class="ref-name" href="#math-Transform-from_rotation_x">math.Transform.from_rotation_x</a></div>

```blood sig
pub fn Transform.from_rotation_x(angle: f32) -> Transform
```

<div class="ref-item" id="math-Transform-from_rotation_y"><a class="ref-name" href="#math-Transform-from_rotation_y">math.Transform.from_rotation_y</a></div>

```blood sig
pub fn Transform.from_rotation_y(angle: f32) -> Transform
```

<div class="ref-item" id="math-Transform-from_rotation_z"><a class="ref-name" href="#math-Transform-from_rotation_z">math.Transform.from_rotation_z</a></div>

```blood sig
pub fn Transform.from_rotation_z(angle: f32) -> Transform
```

<div class="ref-item" id="math-Transform-from_scale"><a class="ref-name" href="#math-Transform-from_scale">math.Transform.from_scale</a></div>

```blood sig
pub fn Transform.from_scale(scale: Vec3) -> Transform
```

<div class="ref-item" id="math-Transform-from_scale_rotation_translation"><a class="ref-name" href="#math-Transform-from_scale_rotation_translation">math.Transform.from_scale_rotation_translation</a></div>

```blood sig
pub fn Transform.from_scale_rotation_translation(scale: Vec3, rotation: Quat, translation: Vec3) -> Transform
```

Builds an affine TRS transform applying `scale` first, then `rotation`, then `translation`.

<div class="ref-item" id="math-Transform-from_translation"><a class="ref-name" href="#math-Transform-from_translation">math.Transform.from_translation</a></div>

```blood sig
pub fn Transform.from_translation(translation: Vec3) -> Transform
```

<div class="ref-item" id="math-Transform-inverse"><a class="ref-name" href="#math-Transform-inverse">math.Transform.inverse</a></div>

```blood sig
pub fn Transform.inverse(t: Transform) -> Transform
```

Returns the inverse transform, or `Transform.IDENTITY` when singular or non-finite.

<div class="ref-item" id="math-Transform-is_finite"><a class="ref-name" href="#math-Transform-is_finite">math.Transform.is_finite</a></div>

```blood sig
pub fn Transform.is_finite(t: Transform) -> bool
```

<div class="ref-item" id="math-Transform-matrix3"><a class="ref-name" href="#math-Transform-matrix3">math.Transform.matrix3</a></div>

```blood sig
pub fn Transform.matrix3(t: Transform) -> Mat3
```

<div class="ref-item" id="math-Transform-mul"><a class="ref-name" href="#math-Transform-mul">math.Transform.mul</a></div>

```blood sig
pub fn Transform.mul(parent: Transform, child: Transform) -> Transform
```

Composes `parent` after `child` (`child` is applied first).

<div class="ref-item" id="math-Transform-to_mat4"><a class="ref-name" href="#math-Transform-to_mat4">math.Transform.to_mat4</a></div>

```blood sig
pub fn Transform.to_mat4(t: Transform) -> Mat4
```

<div class="ref-item" id="math-Transform-transform_point3"><a class="ref-name" href="#math-Transform-transform_point3">math.Transform.transform_point3</a></div>

```blood sig
pub fn Transform.transform_point3(t: Transform, p: Vec3) -> Vec3
```

Transforms a 3D point (linear part plus translation).

<div class="ref-item" id="math-Transform-transform_vector3"><a class="ref-name" href="#math-Transform-transform_vector3">math.Transform.transform_vector3</a></div>

```blood sig
pub fn Transform.transform_vector3(t: Transform, v: Vec3) -> Vec3
```

Transforms a 3D direction vector using the linear part only (ignores translation).

<div class="ref-item" id="math-Transform-try_inverse"><a class="ref-name" href="#math-Transform-try_inverse">math.Transform.try_inverse</a></div>

```blood sig
pub fn Transform.try_inverse(t: Transform) -> Option<Transform>
```

Returns the inverse transform, or `.None` if singular or non-finite.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="math-Eq_for_Transform">Eq for math.Transform</code></p>


## pkg/math/vec.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="math-Vec2"><a class="ref-name" href="#math-Vec2">math.Vec2</a></div>

```blood sig
pub struct Vec2 { x: f32, y: f32 }
```

A 32-bit 2D vector (8 bytes, `@repr(C)`).

<div class="ref-item" id="math-Vec3"><a class="ref-name" href="#math-Vec3">math.Vec3</a></div>

```blood sig
pub struct Vec3 { x: f32, y: f32, z: f32 }
```

A 32-bit 3D vector (12 bytes, tightly packed `@repr(C)`).

<div class="ref-item" id="math-Vec4"><a class="ref-name" href="#math-Vec4">math.Vec4</a></div>

```blood sig
pub struct Vec4 { x: f32, y: f32, z: f32, w: f32 }
```

A 32-bit 4D vector (16 bytes, `@repr(C)`).

<p class="ref-kind">Constants</p>

<div class="ref-item" id="math-Vec2-NEG_X"><a class="ref-name" href="#math-Vec2-NEG_X">math.Vec2.NEG_X</a></div>

```blood sig
pub const Vec2.NEG_X: Vec2
```

<div class="ref-item" id="math-Vec2-NEG_Y"><a class="ref-name" href="#math-Vec2-NEG_Y">math.Vec2.NEG_Y</a></div>

```blood sig
pub const Vec2.NEG_Y: Vec2
```

<div class="ref-item" id="math-Vec2-ONE"><a class="ref-name" href="#math-Vec2-ONE">math.Vec2.ONE</a></div>

```blood sig
pub const Vec2.ONE: Vec2
```

<div class="ref-item" id="math-Vec2-X"><a class="ref-name" href="#math-Vec2-X">math.Vec2.X</a></div>

```blood sig
pub const Vec2.X: Vec2
```

<div class="ref-item" id="math-Vec2-Y"><a class="ref-name" href="#math-Vec2-Y">math.Vec2.Y</a></div>

```blood sig
pub const Vec2.Y: Vec2
```

<div class="ref-item" id="math-Vec2-ZERO"><a class="ref-name" href="#math-Vec2-ZERO">math.Vec2.ZERO</a></div>

```blood sig
pub const Vec2.ZERO: Vec2
```

<div class="ref-item" id="math-Vec3-NEG_X"><a class="ref-name" href="#math-Vec3-NEG_X">math.Vec3.NEG_X</a></div>

```blood sig
pub const Vec3.NEG_X: Vec3
```

<div class="ref-item" id="math-Vec3-NEG_Y"><a class="ref-name" href="#math-Vec3-NEG_Y">math.Vec3.NEG_Y</a></div>

```blood sig
pub const Vec3.NEG_Y: Vec3
```

<div class="ref-item" id="math-Vec3-NEG_Z"><a class="ref-name" href="#math-Vec3-NEG_Z">math.Vec3.NEG_Z</a></div>

```blood sig
pub const Vec3.NEG_Z: Vec3
```

<div class="ref-item" id="math-Vec3-ONE"><a class="ref-name" href="#math-Vec3-ONE">math.Vec3.ONE</a></div>

```blood sig
pub const Vec3.ONE: Vec3
```

<div class="ref-item" id="math-Vec3-X"><a class="ref-name" href="#math-Vec3-X">math.Vec3.X</a></div>

```blood sig
pub const Vec3.X: Vec3
```

<div class="ref-item" id="math-Vec3-Y"><a class="ref-name" href="#math-Vec3-Y">math.Vec3.Y</a></div>

```blood sig
pub const Vec3.Y: Vec3
```

<div class="ref-item" id="math-Vec3-Z"><a class="ref-name" href="#math-Vec3-Z">math.Vec3.Z</a></div>

```blood sig
pub const Vec3.Z: Vec3
```

<div class="ref-item" id="math-Vec3-ZERO"><a class="ref-name" href="#math-Vec3-ZERO">math.Vec3.ZERO</a></div>

```blood sig
pub const Vec3.ZERO: Vec3
```

<div class="ref-item" id="math-Vec4-NEG_W"><a class="ref-name" href="#math-Vec4-NEG_W">math.Vec4.NEG_W</a></div>

```blood sig
pub const Vec4.NEG_W: Vec4
```

<div class="ref-item" id="math-Vec4-NEG_X"><a class="ref-name" href="#math-Vec4-NEG_X">math.Vec4.NEG_X</a></div>

```blood sig
pub const Vec4.NEG_X: Vec4
```

<div class="ref-item" id="math-Vec4-NEG_Y"><a class="ref-name" href="#math-Vec4-NEG_Y">math.Vec4.NEG_Y</a></div>

```blood sig
pub const Vec4.NEG_Y: Vec4
```

<div class="ref-item" id="math-Vec4-NEG_Z"><a class="ref-name" href="#math-Vec4-NEG_Z">math.Vec4.NEG_Z</a></div>

```blood sig
pub const Vec4.NEG_Z: Vec4
```

<div class="ref-item" id="math-Vec4-ONE"><a class="ref-name" href="#math-Vec4-ONE">math.Vec4.ONE</a></div>

```blood sig
pub const Vec4.ONE: Vec4
```

<div class="ref-item" id="math-Vec4-W"><a class="ref-name" href="#math-Vec4-W">math.Vec4.W</a></div>

```blood sig
pub const Vec4.W: Vec4
```

<div class="ref-item" id="math-Vec4-X"><a class="ref-name" href="#math-Vec4-X">math.Vec4.X</a></div>

```blood sig
pub const Vec4.X: Vec4
```

<div class="ref-item" id="math-Vec4-Y"><a class="ref-name" href="#math-Vec4-Y">math.Vec4.Y</a></div>

```blood sig
pub const Vec4.Y: Vec4
```

<div class="ref-item" id="math-Vec4-Z"><a class="ref-name" href="#math-Vec4-Z">math.Vec4.Z</a></div>

```blood sig
pub const Vec4.Z: Vec4
```

<div class="ref-item" id="math-Vec4-ZERO"><a class="ref-name" href="#math-Vec4-ZERO">math.Vec4.ZERO</a></div>

```blood sig
pub const Vec4.ZERO: Vec4
```

<p class="ref-kind">Functions</p>

<div class="ref-item" id="math-Vec2-abs"><a class="ref-name" href="#math-Vec2-abs">math.Vec2.abs</a></div>

```blood sig
pub fn Vec2.abs(a: Vec2) -> Vec2
```

<div class="ref-item" id="math-Vec2-add"><a class="ref-name" href="#math-Vec2-add">math.Vec2.add</a></div>

```blood sig
pub fn Vec2.add(a: Vec2, b: Vec2) -> Vec2
```

<div class="ref-item" id="math-Vec2-ceil"><a class="ref-name" href="#math-Vec2-ceil">math.Vec2.ceil</a></div>

```blood sig
pub fn Vec2.ceil(a: Vec2) -> Vec2
```

<div class="ref-item" id="math-Vec2-clamp"><a class="ref-name" href="#math-Vec2-clamp">math.Vec2.clamp</a></div>

```blood sig
pub fn Vec2.clamp(a: Vec2, lo: Vec2, hi: Vec2) -> Vec2
```

Component-wise clamp assuming `lo <= hi`.

<div class="ref-item" id="math-Vec2-distance"><a class="ref-name" href="#math-Vec2-distance">math.Vec2.distance</a></div>

```blood sig
pub fn Vec2.distance(a: Vec2, b: Vec2) -> f32
```

<div class="ref-item" id="math-Vec2-distance_sq"><a class="ref-name" href="#math-Vec2-distance_sq">math.Vec2.distance_sq</a></div>

```blood sig
pub fn Vec2.distance_sq(a: Vec2, b: Vec2) -> f32
```

<div class="ref-item" id="math-Vec2-div"><a class="ref-name" href="#math-Vec2-div">math.Vec2.div</a></div>

```blood sig
pub fn Vec2.div(a: Vec2, b: Vec2) -> Vec2
```

Component-wise divide.

<div class="ref-item" id="math-Vec2-dot"><a class="ref-name" href="#math-Vec2-dot">math.Vec2.dot</a></div>

```blood sig
pub fn Vec2.dot(a: Vec2, b: Vec2) -> f32
```

<div class="ref-item" id="math-Vec2-extend"><a class="ref-name" href="#math-Vec2-extend">math.Vec2.extend</a></div>

```blood sig
pub fn Vec2.extend(a: Vec2, z: f32) -> Vec3
```

<div class="ref-item" id="math-Vec2-floor"><a class="ref-name" href="#math-Vec2-floor">math.Vec2.floor</a></div>

```blood sig
pub fn Vec2.floor(a: Vec2) -> Vec2
```

<div class="ref-item" id="math-Vec2-fract"><a class="ref-name" href="#math-Vec2-fract">math.Vec2.fract</a></div>

```blood sig
pub fn Vec2.fract(a: Vec2) -> Vec2
```

Component-wise fractional part `x - trunc(x)`, matching `std.f32.fract` (e.g. `-2.75 -> -0.75`).

<div class="ref-item" id="math-Vec2-is_finite"><a class="ref-name" href="#math-Vec2-is_finite">math.Vec2.is_finite</a></div>

```blood sig
pub fn Vec2.is_finite(a: Vec2) -> bool
```

<div class="ref-item" id="math-Vec2-length"><a class="ref-name" href="#math-Vec2-length">math.Vec2.length</a></div>

```blood sig
pub fn Vec2.length(a: Vec2) -> f32
```

<div class="ref-item" id="math-Vec2-length_sq"><a class="ref-name" href="#math-Vec2-length_sq">math.Vec2.length_sq</a></div>

```blood sig
pub fn Vec2.length_sq(a: Vec2) -> f32
```

<div class="ref-item" id="math-Vec2-lerp"><a class="ref-name" href="#math-Vec2-lerp">math.Vec2.lerp</a></div>

```blood sig
pub fn Vec2.lerp(a: Vec2, b: Vec2, t: f32) -> Vec2
```

<div class="ref-item" id="math-Vec2-max"><a class="ref-name" href="#math-Vec2-max">math.Vec2.max</a></div>

```blood sig
pub fn Vec2.max(a: Vec2, b: Vec2) -> Vec2
```

<div class="ref-item" id="math-Vec2-min"><a class="ref-name" href="#math-Vec2-min">math.Vec2.min</a></div>

```blood sig
pub fn Vec2.min(a: Vec2, b: Vec2) -> Vec2
```

<div class="ref-item" id="math-Vec2-mul"><a class="ref-name" href="#math-Vec2-mul">math.Vec2.mul</a></div>

```blood sig
pub fn Vec2.mul(a: Vec2, b: Vec2) -> Vec2
```

Component-wise multiply. Use `scale` for scalar multiplication.

<div class="ref-item" id="math-Vec2-neg"><a class="ref-name" href="#math-Vec2-neg">math.Vec2.neg</a></div>

```blood sig
pub fn Vec2.neg(a: Vec2) -> Vec2
```

<div class="ref-item" id="math-Vec2-new"><a class="ref-name" href="#math-Vec2-new">math.Vec2.new</a></div>

```blood sig
pub fn Vec2.new(x: f32, y: f32) -> Vec2
```

<div class="ref-item" id="math-Vec2-normalize_or_zero"><a class="ref-name" href="#math-Vec2-normalize_or_zero">math.Vec2.normalize_or_zero</a></div>

```blood sig
pub fn Vec2.normalize_or_zero(a: Vec2) -> Vec2
```

Normalizes `a`, returning `Vec2.ZERO` when `a` is zero or contains any non-finite component.

<div class="ref-item" id="math-Vec2-round"><a class="ref-name" href="#math-Vec2-round">math.Vec2.round</a></div>

```blood sig
pub fn Vec2.round(a: Vec2) -> Vec2
```

<div class="ref-item" id="math-Vec2-scale"><a class="ref-name" href="#math-Vec2-scale">math.Vec2.scale</a></div>

```blood sig
pub fn Vec2.scale(a: Vec2, s: f32) -> Vec2
```

<div class="ref-item" id="math-Vec2-splat"><a class="ref-name" href="#math-Vec2-splat">math.Vec2.splat</a></div>

```blood sig
pub fn Vec2.splat(v: f32) -> Vec2
```

<div class="ref-item" id="math-Vec2-sub"><a class="ref-name" href="#math-Vec2-sub">math.Vec2.sub</a></div>

```blood sig
pub fn Vec2.sub(a: Vec2, b: Vec2) -> Vec2
```

<div class="ref-item" id="math-Vec2-try_normalize"><a class="ref-name" href="#math-Vec2-try_normalize">math.Vec2.try_normalize</a></div>

```blood sig
pub fn Vec2.try_normalize(a: Vec2) -> Option<Vec2>
```

Normalizes via max-component scaling so extreme finite magnitudes do not overflow
or underflow. Returns `.None` for zero or any non-finite component (including mixed NaNs).

<div class="ref-item" id="math-Vec3-abs"><a class="ref-name" href="#math-Vec3-abs">math.Vec3.abs</a></div>

```blood sig
pub fn Vec3.abs(a: Vec3) -> Vec3
```

<div class="ref-item" id="math-Vec3-add"><a class="ref-name" href="#math-Vec3-add">math.Vec3.add</a></div>

```blood sig
pub fn Vec3.add(a: Vec3, b: Vec3) -> Vec3
```

<div class="ref-item" id="math-Vec3-ceil"><a class="ref-name" href="#math-Vec3-ceil">math.Vec3.ceil</a></div>

```blood sig
pub fn Vec3.ceil(a: Vec3) -> Vec3
```

<div class="ref-item" id="math-Vec3-clamp"><a class="ref-name" href="#math-Vec3-clamp">math.Vec3.clamp</a></div>

```blood sig
pub fn Vec3.clamp(a: Vec3, lo: Vec3, hi: Vec3) -> Vec3
```

Component-wise clamp assuming `lo <= hi`.

<div class="ref-item" id="math-Vec3-cross"><a class="ref-name" href="#math-Vec3-cross">math.Vec3.cross</a></div>

```blood sig
pub fn Vec3.cross(a: Vec3, b: Vec3) -> Vec3
```

Right-handed cross product (`Vec3.X.cross(Vec3.Y) == Vec3.Z`).

<div class="ref-item" id="math-Vec3-distance"><a class="ref-name" href="#math-Vec3-distance">math.Vec3.distance</a></div>

```blood sig
pub fn Vec3.distance(a: Vec3, b: Vec3) -> f32
```

<div class="ref-item" id="math-Vec3-distance_sq"><a class="ref-name" href="#math-Vec3-distance_sq">math.Vec3.distance_sq</a></div>

```blood sig
pub fn Vec3.distance_sq(a: Vec3, b: Vec3) -> f32
```

<div class="ref-item" id="math-Vec3-div"><a class="ref-name" href="#math-Vec3-div">math.Vec3.div</a></div>

```blood sig
pub fn Vec3.div(a: Vec3, b: Vec3) -> Vec3
```

Component-wise divide.

<div class="ref-item" id="math-Vec3-dot"><a class="ref-name" href="#math-Vec3-dot">math.Vec3.dot</a></div>

```blood sig
pub fn Vec3.dot(a: Vec3, b: Vec3) -> f32
```

<div class="ref-item" id="math-Vec3-extend"><a class="ref-name" href="#math-Vec3-extend">math.Vec3.extend</a></div>

```blood sig
pub fn Vec3.extend(a: Vec3, w: f32) -> Vec4
```

<div class="ref-item" id="math-Vec3-floor"><a class="ref-name" href="#math-Vec3-floor">math.Vec3.floor</a></div>

```blood sig
pub fn Vec3.floor(a: Vec3) -> Vec3
```

<div class="ref-item" id="math-Vec3-fract"><a class="ref-name" href="#math-Vec3-fract">math.Vec3.fract</a></div>

```blood sig
pub fn Vec3.fract(a: Vec3) -> Vec3
```

Component-wise fractional part `x - trunc(x)`, matching `std.f32.fract` (e.g. `-2.75 -> -0.75`).

<div class="ref-item" id="math-Vec3-is_finite"><a class="ref-name" href="#math-Vec3-is_finite">math.Vec3.is_finite</a></div>

```blood sig
pub fn Vec3.is_finite(a: Vec3) -> bool
```

<div class="ref-item" id="math-Vec3-length"><a class="ref-name" href="#math-Vec3-length">math.Vec3.length</a></div>

```blood sig
pub fn Vec3.length(a: Vec3) -> f32
```

<div class="ref-item" id="math-Vec3-length_sq"><a class="ref-name" href="#math-Vec3-length_sq">math.Vec3.length_sq</a></div>

```blood sig
pub fn Vec3.length_sq(a: Vec3) -> f32
```

<div class="ref-item" id="math-Vec3-lerp"><a class="ref-name" href="#math-Vec3-lerp">math.Vec3.lerp</a></div>

```blood sig
pub fn Vec3.lerp(a: Vec3, b: Vec3, t: f32) -> Vec3
```

<div class="ref-item" id="math-Vec3-max"><a class="ref-name" href="#math-Vec3-max">math.Vec3.max</a></div>

```blood sig
pub fn Vec3.max(a: Vec3, b: Vec3) -> Vec3
```

<div class="ref-item" id="math-Vec3-min"><a class="ref-name" href="#math-Vec3-min">math.Vec3.min</a></div>

```blood sig
pub fn Vec3.min(a: Vec3, b: Vec3) -> Vec3
```

<div class="ref-item" id="math-Vec3-mul"><a class="ref-name" href="#math-Vec3-mul">math.Vec3.mul</a></div>

```blood sig
pub fn Vec3.mul(a: Vec3, b: Vec3) -> Vec3
```

Component-wise multiply. Use `scale` for scalar multiplication.

<div class="ref-item" id="math-Vec3-neg"><a class="ref-name" href="#math-Vec3-neg">math.Vec3.neg</a></div>

```blood sig
pub fn Vec3.neg(a: Vec3) -> Vec3
```

<div class="ref-item" id="math-Vec3-new"><a class="ref-name" href="#math-Vec3-new">math.Vec3.new</a></div>

```blood sig
pub fn Vec3.new(x: f32, y: f32, z: f32) -> Vec3
```

<div class="ref-item" id="math-Vec3-normalize_or_zero"><a class="ref-name" href="#math-Vec3-normalize_or_zero">math.Vec3.normalize_or_zero</a></div>

```blood sig
pub fn Vec3.normalize_or_zero(a: Vec3) -> Vec3
```

Normalizes `a`, returning `Vec3.ZERO` when `a` is zero or contains any non-finite component.

<div class="ref-item" id="math-Vec3-round"><a class="ref-name" href="#math-Vec3-round">math.Vec3.round</a></div>

```blood sig
pub fn Vec3.round(a: Vec3) -> Vec3
```

<div class="ref-item" id="math-Vec3-scale"><a class="ref-name" href="#math-Vec3-scale">math.Vec3.scale</a></div>

```blood sig
pub fn Vec3.scale(a: Vec3, s: f32) -> Vec3
```

<div class="ref-item" id="math-Vec3-splat"><a class="ref-name" href="#math-Vec3-splat">math.Vec3.splat</a></div>

```blood sig
pub fn Vec3.splat(v: f32) -> Vec3
```

<div class="ref-item" id="math-Vec3-sub"><a class="ref-name" href="#math-Vec3-sub">math.Vec3.sub</a></div>

```blood sig
pub fn Vec3.sub(a: Vec3, b: Vec3) -> Vec3
```

<div class="ref-item" id="math-Vec3-truncate"><a class="ref-name" href="#math-Vec3-truncate">math.Vec3.truncate</a></div>

```blood sig
pub fn Vec3.truncate(a: Vec3) -> Vec2
```

<div class="ref-item" id="math-Vec3-try_normalize"><a class="ref-name" href="#math-Vec3-try_normalize">math.Vec3.try_normalize</a></div>

```blood sig
pub fn Vec3.try_normalize(a: Vec3) -> Option<Vec3>
```

Normalizes via max-component scaling so extreme finite magnitudes do not overflow
or underflow. Returns `.None` for zero or any non-finite component (including mixed NaNs).

<div class="ref-item" id="math-Vec4-abs"><a class="ref-name" href="#math-Vec4-abs">math.Vec4.abs</a></div>

```blood sig
pub fn Vec4.abs(a: Vec4) -> Vec4
```

<div class="ref-item" id="math-Vec4-add"><a class="ref-name" href="#math-Vec4-add">math.Vec4.add</a></div>

```blood sig
pub fn Vec4.add(a: Vec4, b: Vec4) -> Vec4
```

<div class="ref-item" id="math-Vec4-ceil"><a class="ref-name" href="#math-Vec4-ceil">math.Vec4.ceil</a></div>

```blood sig
pub fn Vec4.ceil(a: Vec4) -> Vec4
```

<div class="ref-item" id="math-Vec4-clamp"><a class="ref-name" href="#math-Vec4-clamp">math.Vec4.clamp</a></div>

```blood sig
pub fn Vec4.clamp(a: Vec4, lo: Vec4, hi: Vec4) -> Vec4
```

Component-wise clamp assuming `lo <= hi`.

<div class="ref-item" id="math-Vec4-distance"><a class="ref-name" href="#math-Vec4-distance">math.Vec4.distance</a></div>

```blood sig
pub fn Vec4.distance(a: Vec4, b: Vec4) -> f32
```

<div class="ref-item" id="math-Vec4-distance_sq"><a class="ref-name" href="#math-Vec4-distance_sq">math.Vec4.distance_sq</a></div>

```blood sig
pub fn Vec4.distance_sq(a: Vec4, b: Vec4) -> f32
```

<div class="ref-item" id="math-Vec4-div"><a class="ref-name" href="#math-Vec4-div">math.Vec4.div</a></div>

```blood sig
pub fn Vec4.div(a: Vec4, b: Vec4) -> Vec4
```

Component-wise divide.

<div class="ref-item" id="math-Vec4-dot"><a class="ref-name" href="#math-Vec4-dot">math.Vec4.dot</a></div>

```blood sig
pub fn Vec4.dot(a: Vec4, b: Vec4) -> f32
```

<div class="ref-item" id="math-Vec4-floor"><a class="ref-name" href="#math-Vec4-floor">math.Vec4.floor</a></div>

```blood sig
pub fn Vec4.floor(a: Vec4) -> Vec4
```

<div class="ref-item" id="math-Vec4-fract"><a class="ref-name" href="#math-Vec4-fract">math.Vec4.fract</a></div>

```blood sig
pub fn Vec4.fract(a: Vec4) -> Vec4
```

Component-wise fractional part `x - trunc(x)`, matching `std.f32.fract` (e.g. `-2.75 -> -0.75`).

<div class="ref-item" id="math-Vec4-is_finite"><a class="ref-name" href="#math-Vec4-is_finite">math.Vec4.is_finite</a></div>

```blood sig
pub fn Vec4.is_finite(a: Vec4) -> bool
```

<div class="ref-item" id="math-Vec4-length"><a class="ref-name" href="#math-Vec4-length">math.Vec4.length</a></div>

```blood sig
pub fn Vec4.length(a: Vec4) -> f32
```

<div class="ref-item" id="math-Vec4-length_sq"><a class="ref-name" href="#math-Vec4-length_sq">math.Vec4.length_sq</a></div>

```blood sig
pub fn Vec4.length_sq(a: Vec4) -> f32
```

<div class="ref-item" id="math-Vec4-lerp"><a class="ref-name" href="#math-Vec4-lerp">math.Vec4.lerp</a></div>

```blood sig
pub fn Vec4.lerp(a: Vec4, b: Vec4, t: f32) -> Vec4
```

<div class="ref-item" id="math-Vec4-max"><a class="ref-name" href="#math-Vec4-max">math.Vec4.max</a></div>

```blood sig
pub fn Vec4.max(a: Vec4, b: Vec4) -> Vec4
```

<div class="ref-item" id="math-Vec4-min"><a class="ref-name" href="#math-Vec4-min">math.Vec4.min</a></div>

```blood sig
pub fn Vec4.min(a: Vec4, b: Vec4) -> Vec4
```

<div class="ref-item" id="math-Vec4-mul"><a class="ref-name" href="#math-Vec4-mul">math.Vec4.mul</a></div>

```blood sig
pub fn Vec4.mul(a: Vec4, b: Vec4) -> Vec4
```

Component-wise multiply. Use `scale` for scalar multiplication.

<div class="ref-item" id="math-Vec4-neg"><a class="ref-name" href="#math-Vec4-neg">math.Vec4.neg</a></div>

```blood sig
pub fn Vec4.neg(a: Vec4) -> Vec4
```

<div class="ref-item" id="math-Vec4-new"><a class="ref-name" href="#math-Vec4-new">math.Vec4.new</a></div>

```blood sig
pub fn Vec4.new(x: f32, y: f32, z: f32, w: f32) -> Vec4
```

<div class="ref-item" id="math-Vec4-normalize_or_zero"><a class="ref-name" href="#math-Vec4-normalize_or_zero">math.Vec4.normalize_or_zero</a></div>

```blood sig
pub fn Vec4.normalize_or_zero(a: Vec4) -> Vec4
```

Normalizes `a`, returning `Vec4.ZERO` when `a` is zero or contains any non-finite component.

<div class="ref-item" id="math-Vec4-round"><a class="ref-name" href="#math-Vec4-round">math.Vec4.round</a></div>

```blood sig
pub fn Vec4.round(a: Vec4) -> Vec4
```

<div class="ref-item" id="math-Vec4-scale"><a class="ref-name" href="#math-Vec4-scale">math.Vec4.scale</a></div>

```blood sig
pub fn Vec4.scale(a: Vec4, s: f32) -> Vec4
```

<div class="ref-item" id="math-Vec4-splat"><a class="ref-name" href="#math-Vec4-splat">math.Vec4.splat</a></div>

```blood sig
pub fn Vec4.splat(v: f32) -> Vec4
```

<div class="ref-item" id="math-Vec4-sub"><a class="ref-name" href="#math-Vec4-sub">math.Vec4.sub</a></div>

```blood sig
pub fn Vec4.sub(a: Vec4, b: Vec4) -> Vec4
```

<div class="ref-item" id="math-Vec4-truncate"><a class="ref-name" href="#math-Vec4-truncate">math.Vec4.truncate</a></div>

```blood sig
pub fn Vec4.truncate(a: Vec4) -> Vec3
```

<div class="ref-item" id="math-Vec4-try_normalize"><a class="ref-name" href="#math-Vec4-try_normalize">math.Vec4.try_normalize</a></div>

```blood sig
pub fn Vec4.try_normalize(a: Vec4) -> Option<Vec4>
```

Normalizes via max-component scaling so extreme finite magnitudes do not overflow
or underflow. Returns `.None` for zero or any non-finite component (including mixed NaNs).

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="math-Eq_for_Vec2">Eq for math.Vec2</code> <code id="math-Eq_for_Vec3">Eq for math.Vec3</code> <code id="math-Eq_for_Vec4">Eq for math.Vec4</code></p>

