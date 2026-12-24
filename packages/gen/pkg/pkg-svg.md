---
title: svg
description: Parses SVG and draws it on the CPU. 87 public items.
---

```sh
blood pkg add svg
```

This page has the README from [pkg/svg](https://github.com/anomalyco/blood/tree/v0.0.21/pkg/svg) at v0.0.21, then [every public item](#api). Its code samples are upstream's and weren't compiled for this site.

Pure-Blood SVG 1.1 parser and analytic anti-aliased RGBA8 CPU renderer (`namespace svg`).

**Status:** alpha · `caps: []` · zero `unsafe` · zero FFI · reuses `pkg/xml`

## Usage

Render an SVG directly to a tightly packed straight RGBA8 `Surface`. Pass `0` for `width` or
`height` to use the document's intrinsic size or `viewBox` (preserving aspect ratio when only one
side is given).

```blood show
fn render_icon(doc: [u8]) -> svg.Surface fails { svg.Error } {
    svg.render(doc, 64, 64)?
}
```

To encode the rendered pixels as PNG, hand the straight RGBA8 buffer to `pkg/image`:

```blood show
fn render_png(doc: [u8]) -> Vec<u8> fails { svg.Error, image.Error } {
    let surf = svg.render(doc, 256, 256)?
    image.png_encode(image.Image {
        w: surf.width.to_u32(),
        h: surf.height.to_u32(),
        pixels: move surf.pixels,
    })?
}
```

For repeated renders without reallocating scratch buffers, allocate once with
`svg.svg_context_new()` and `svg.canvas_try_new(vp.width, vp.height)`, call
`svg.render_svg_into(...)`, and convert the premultiplied canvas with `svg.canvas_to_rgba8`.
Unlike `render` and `render_with_background` (which fail with `Error.LimitExceeded`),
`render_svg_into` cannot fail: exceeding the XML event or attribute cap renders only the scanned
prefix and skips definition indexing (disabling gradients and `<use>`).

## Supported vs Missing

| Area | Supported | Missing |
|---|---|---|
| **Paths** | SVG 1.1 `d` (`M/L/H/V/C/S/Q/T/A/Z`, absolute and relative, implicit repeats, compact numbers/arc flags, implicit moveto after `Z`, XML entities) | — |
| **Shapes** | `<rect>` (`rx`/`ry`), `<circle>`, `<ellipse>`, `<line>`, `<polyline>`, `<polygon>` | — |
| **Transforms** | `matrix`, `translate`, `scale`, `rotate`, `skewX`, `skewY` with finiteness guards | — |
| **Colors & Fills** | `#rgb`, `#rgba`, `#rrggbb`, `#rrggbbaa`, `rgb()`, `rgba()`, `transparent`, `none`, `currentColor`, all 148 SVG 1.1 / CSS3 named colors, `fill-opacity`, `fill-rule` (`nonzero`, `evenodd`) | `hsl()` / `hsla()`, `url(#id)` fallback paint |
| **Gradients** | `<linearGradient>` (`userSpaceOnUse`, `objectBoundingBox`, `pad`/`reflect`/`repeat`, `gradientTransform`, `href` inheritance up to 64 hops, `<stop>`) | `<radialGradient>` |
| **Strokes** | `stroke`, `stroke-opacity`, `stroke-width`, `stroke-linecap` (`butt`, `round`, `square`), `stroke-linejoin` (`miter`, `round`, `bevel`), `stroke-miterlimit` | `stroke-dasharray`, `stroke-dashoffset` |
| **Styling** | Presentation attributes, inline `style="..."`, `<g>`/`<svg>`/`<a>` inheritance, `display="none"`, `visibility` | `<style>` CSS stylesheets and selectors |
| **Viewport & Clipping** | `width`/`height` (`px`, `pt`, `pc`, `mm`, `cm`, `in`, `%`), `viewBox`, `preserveAspectRatio`, viewport-bounds raster clipping | `<clipPath>` geometry clipping |
| **Compositing** | Offscreen premultiplied layers for group `opacity` | `<mask>`, `<pattern>`, `<filter>` (blur, drop-shadow, etc.), blend modes |
| **Reuse & Safety** | `<defs>`, `<symbol>`, `<use href="#...">` / `xlink:href` with cycle/ancestor guard, max depth 16; per-render budgets of 1M element visits, 8M path-command units (covering parsed path commands, attribute counts, and scanned tag/attribute bytes at 1 unit per 64 bytes) and 64M derived path segments (rendering stops there and keeps what is painted); 1,048,576 commands per path and edges per fill; bounded XML 1.0 via `pkg/xml` (XML errors, including duplicate attributes, stop scanning rather than failing) and 2,097,152 events / 4,194,304 attributes per document (`render` / `render_with_background` fail with `Error.LimitExceeded`; `render_svg_into` renders the scanned prefix and skips definitions); 32,768 side / 256 MiB RGBA8 cap; cubic flattener drain | External references, DTD entity expansion (intentionally disabled) |
| **Text & Media** | — | `<text>` / `<tspan>` / fonts, `<marker>`, `<image>`, animations, scripts |
| **Output** | Straight RGBA8 `Surface`, premultiplied `Canvas`; optional PNG/WebP/JPEG via `pkg/image` | Built-in image file encoders |

## Tests

```sh
blood test pkg/svg/
```

## API

Generated with `blood map` and `blood show` from blood 0.0.21. Parameters borrow unless the signature says `mut` or `move`.

| File | Items |
|---|---|
| [pkg/svg/color.blood](#pkg-svg-color-blood) | 10 |
| [pkg/svg/gradient.blood](#pkg-svg-gradient-blood) | 9 |
| [pkg/svg/parse.blood](#pkg-svg-parse-blood) | 6 |
| [pkg/svg/path.blood](#pkg-svg-path-blood) | 18 |
| [pkg/svg/raster.blood](#pkg-svg-raster-blood) | 15 |
| [pkg/svg/stroke.blood](#pkg-svg-stroke-blood) | 6 |
| [pkg/svg/svg.blood](#pkg-svg-svg-blood) | 9 |
| [pkg/svg/transform.blood](#pkg-svg-transform-blood) | 14 |

## pkg/svg/color.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="svg-Rgba8"><a class="ref-name" href="#svg-Rgba8">svg.Rgba8</a></div>

```blood sig
pub struct Rgba8 { r: u8, g: u8, b: u8, a: u8 }
```

<p class="ref-kind">Enums</p>

<div class="ref-item" id="svg-PaintRef"><a class="ref-name" href="#svg-PaintRef">svg.PaintRef</a></div>

```blood sig
pub enum PaintRef { None, Color (Rgba8), CurrentColor, Url (Span) }
```

<p class="ref-kind">Functions</p>

<div class="ref-item" id="svg-lookup_named_color"><a class="ref-name" href="#svg-lookup_named_color">svg.lookup_named_color</a></div>

```blood sig
pub fn lookup_named_color(data: [u8], s: Span) -> Option<Rgba8>
```

Binary search over all 148 standard SVG 1.1 / CSS3 named colors (sorted ASCII).

<div class="ref-item" id="svg-pack_premul"><a class="ref-name" href="#svg-pack_premul">svg.pack_premul</a></div>

```blood sig
pub fn pack_premul(c: Rgba8, opacity: f64) -> u32
```

Converts straight RGBA8 (scaled by `opacity` in `[0, 1]`) into packed
premultiplied little-endian `0xAABBGGRR`.

<div class="ref-item" id="svg-pack_premul_rgba"><a class="ref-name" href="#svg-pack_premul_rgba">svg.pack_premul_rgba</a></div>

```blood sig
pub fn pack_premul_rgba(c: Rgba8) -> u32
```

<div class="ref-item" id="svg-parse_color"><a class="ref-name" href="#svg-parse_color">svg.parse_color</a></div>

```blood sig
pub fn parse_color(data: [u8], raw: Span) -> Option<Rgba8>
```

Parses an SVG 1.1 color value (`#rgb`, `#rgba`, `#rrggbb`, `#rrggbbaa`, `rgb()`, `rgba()`, named).

<div class="ref-item" id="svg-parse_paint"><a class="ref-name" href="#svg-parse_paint">svg.parse_paint</a></div>

```blood sig
pub fn parse_paint(data: [u8], raw: Span) -> Option<PaintRef>
```

Parses an SVG `fill` / `stroke` paint value.

<div class="ref-item" id="svg-rgba"><a class="ref-name" href="#svg-rgba">svg.rgba</a></div>

```blood sig
pub fn rgba(r: u8, g: u8, b: u8, a: u8) -> Rgba8
```

<div class="ref-item" id="svg-rgba_black"><a class="ref-name" href="#svg-rgba_black">svg.rgba_black</a></div>

```blood sig
pub fn rgba_black() -> Rgba8
```

<div class="ref-item" id="svg-rgba_transparent"><a class="ref-name" href="#svg-rgba_transparent">svg.rgba_transparent</a></div>

```blood sig
pub fn rgba_transparent() -> Rgba8
```

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="svg-Eq_for_PaintRef">Eq for svg.PaintRef</code> <code id="svg-Eq_for_Rgba8">Eq for svg.Rgba8</code></p>


## pkg/svg/gradient.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="svg-GradShader"><a class="ref-name" href="#svg-GradShader">svg.GradShader</a></div>

```blood sig
pub struct GradShader
```

Prepared gradient evaluator in device pixel coordinates (sampled at `x + 0.5, y + 0.5`).

<div class="ref-item" id="svg-GradStop"><a class="ref-name" href="#svg-GradStop">svg.GradStop</a></div>

```blood sig
pub struct GradStop { offset: f64, color: Rgba8, opacity: f64 }
```

<div class="ref-item" id="svg-LinearGradient"><a class="ref-name" href="#svg-LinearGradient">svg.LinearGradient</a></div>

```blood sig
pub struct LinearGradient { id: Span, href: Span, units: GradUnits, spread: SpreadMethod, has_units: bool, has_spread: bool, has_x1: bool, has_y1: bool, has_x2: bool, has_y2: bool, x1: f64, y1: f64, x2: f64, y2: f64, transform: Transform, has_transform: bool, stops: std.Vec<GradStop>, .. }
```

<p class="ref-kind">Enums</p>

<div class="ref-item" id="svg-GradUnits"><a class="ref-name" href="#svg-GradUnits">svg.GradUnits</a></div>

```blood sig
pub enum GradUnits { ObjectBoundingBox, UserSpaceOnUse }
```

<div class="ref-item" id="svg-SpreadMethod"><a class="ref-name" href="#svg-SpreadMethod">svg.SpreadMethod</a></div>

```blood sig
pub enum SpreadMethod { Pad, Reflect, Repeat }
```

<p class="ref-kind">Functions</p>

<div class="ref-item" id="svg-eval_grad_t"><a class="ref-name" href="#svg-eval_grad_t">svg.eval_grad_t</a></div>

```blood sig
pub fn eval_grad_t(shader: GradShader, t_in: f64) -> u32
```

<div class="ref-item" id="svg-grad_shader_new"><a class="ref-name" href="#svg-grad_shader_new">svg.grad_shader_new</a></div>

```blood sig
pub fn grad_shader_new() -> GradShader
```

<div class="ref-item" id="svg-linear_gradient_new"><a class="ref-name" href="#svg-linear_gradient_new">svg.linear_gradient_new</a></div>

```blood sig
pub fn linear_gradient_new(id: Span) -> LinearGradient
```

<div class="ref-item" id="svg-prepare_linear_gradient"><a class="ref-name" href="#svg-prepare_linear_gradient">svg.prepare_linear_gradient</a></div>

```blood sig
pub fn prepare_linear_gradient(grad: LinearGradient, ctm: Transform, bbox: BBox, opacity: f64, mut shader: GradShader) -> bool
```

Resolves `grad` into device coordinates and fills `shader.lut` (zero allocations).

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="svg-Eq_for_GradUnits">Eq for svg.GradUnits</code> <code id="svg-Eq_for_SpreadMethod">Eq for svg.SpreadMethod</code></p>


## pkg/svg/parse.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="svg-Span"><a class="ref-name" href="#svg-Span">svg.Span</a></div>

```blood sig
pub struct Span { start: u64, end: u64 }
```

<div class="ref-item" id="svg-XmlAttr"><a class="ref-name" href="#svg-XmlAttr">svg.XmlAttr</a></div>

```blood sig
pub struct XmlAttr { name: Span, val: Span }
```

<p class="ref-kind">Enums</p>

<div class="ref-item" id="svg-XmlEvent"><a class="ref-name" href="#svg-XmlEvent">svg.XmlEvent</a></div>

```blood sig
pub enum XmlEvent { Open { name: Span, self_close: bool, attr_start: u64, attr_len: u64 }, Close { name: Span } }
```

One scanned XML element open/close event with byte spans indexing the input slice.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="svg-span_empty"><a class="ref-name" href="#svg-span_empty">svg.span_empty</a></div>

```blood sig
pub fn span_empty() -> Span
```

<div class="ref-item" id="svg-Span-is_empty"><a class="ref-name" href="#svg-Span-is_empty">svg.Span.is_empty</a></div>

```blood sig
pub fn Span.is_empty(s: Span) -> bool
```

<div class="ref-item" id="svg-Span-len"><a class="ref-name" href="#svg-Span-len">svg.Span.len</a></div>

```blood sig
pub fn Span.len(s: Span) -> u64
```

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="svg-Eq_for_Span">Eq for svg.Span</code></p>


## pkg/svg/path.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="svg-BBox"><a class="ref-name" href="#svg-BBox">svg.BBox</a></div>

```blood sig
pub struct BBox { valid: bool, min_x: f64, min_y: f64, max_x: f64, max_y: f64 }
```

<div class="ref-item" id="svg-PathBuf"><a class="ref-name" href="#svg-PathBuf">svg.PathBuf</a></div>

```blood sig
pub struct PathBuf { cmds: std.Vec<PathCmd> }
```

<p class="ref-kind">Enums</p>

<div class="ref-item" id="svg-PathCmd"><a class="ref-name" href="#svg-PathCmd">svg.PathCmd</a></div>

```blood sig
pub enum PathCmd { Move { x: f64, y: f64 }, Line { x: f64, y: f64 }, Quad { cx: f64, cy: f64, x: f64, y: f64 }, Cubic { c1x: f64, c1y: f64, c2x: f64, c2y: f64, x: f64, y: f64 }, Close }
```

<p class="ref-kind">Functions</p>

<div class="ref-item" id="svg-bbox_empty"><a class="ref-name" href="#svg-bbox_empty">svg.bbox_empty</a></div>

```blood sig
pub fn bbox_empty() -> BBox
```

<div class="ref-item" id="svg-bbox_include"><a class="ref-name" href="#svg-bbox_include">svg.bbox_include</a></div>

```blood sig
pub fn bbox_include(mut b: BBox, x: f64, y: f64)
```

<div class="ref-item" id="svg-build_ellipse_path"><a class="ref-name" href="#svg-build_ellipse_path">svg.build_ellipse_path</a></div>

```blood sig
pub fn build_ellipse_path(mut out: PathBuf, cx: f64, cy: f64, rx: f64, ry: f64)
```

<div class="ref-item" id="svg-build_points_path"><a class="ref-name" href="#svg-build_points_path">svg.build_points_path</a></div>

```blood sig
pub fn build_points_path(data: [u8], s: Span, closed: bool, mut out: PathBuf)
```

<div class="ref-item" id="svg-build_rect_path"><a class="ref-name" href="#svg-build_rect_path">svg.build_rect_path</a></div>

```blood sig
pub fn build_rect_path(mut out: PathBuf, x: f64, y: f64, w: f64, h: f64, rx_in: f64, ry_in: f64)
```

<div class="ref-item" id="svg-parse_path_d"><a class="ref-name" href="#svg-parse_path_d">svg.parse_path_d</a></div>

```blood sig
pub fn parse_path_d(data: [u8], s: Span, mut out: PathBuf)
```

Parses an SVG 1.1 path `d` attribute into `out` (clearing `out` first). Like a syntax error,
reaching `MAX_PATH_COMMANDS` keeps the commands parsed so far and ignores the rest.

<div class="ref-item" id="svg-path_bbox"><a class="ref-name" href="#svg-path_bbox">svg.path_bbox</a></div>

```blood sig
pub fn path_bbox(p: PathBuf) -> BBox
```

Computes the control-point bounding box in user space.

<div class="ref-item" id="svg-path_buf_new"><a class="ref-name" href="#svg-path_buf_new">svg.path_buf_new</a></div>

```blood sig
pub fn path_buf_new(cap: u64) -> PathBuf
```

<div class="ref-item" id="svg-PathBuf-clear"><a class="ref-name" href="#svg-PathBuf-clear">svg.PathBuf.clear</a></div>

```blood sig
pub fn PathBuf.clear(mut p: PathBuf)
```

<div class="ref-item" id="svg-PathBuf-close"><a class="ref-name" href="#svg-PathBuf-close">svg.PathBuf.close</a></div>

```blood sig
pub fn PathBuf.close(mut p: PathBuf)
```

<div class="ref-item" id="svg-PathBuf-cubic_to"><a class="ref-name" href="#svg-PathBuf-cubic_to">svg.PathBuf.cubic_to</a></div>

```blood sig
pub fn PathBuf.cubic_to(mut p: PathBuf, c1x: f64, c1y: f64, c2x: f64, c2y: f64, x: f64, y: f64)
```

<div class="ref-item" id="svg-PathBuf-is_empty"><a class="ref-name" href="#svg-PathBuf-is_empty">svg.PathBuf.is_empty</a></div>

```blood sig
pub fn PathBuf.is_empty(p: PathBuf) -> bool
```

<div class="ref-item" id="svg-PathBuf-line_to"><a class="ref-name" href="#svg-PathBuf-line_to">svg.PathBuf.line_to</a></div>

```blood sig
pub fn PathBuf.line_to(mut p: PathBuf, x: f64, y: f64)
```

<div class="ref-item" id="svg-PathBuf-move_to"><a class="ref-name" href="#svg-PathBuf-move_to">svg.PathBuf.move_to</a></div>

```blood sig
pub fn PathBuf.move_to(mut p: PathBuf, x: f64, y: f64)
```

<div class="ref-item" id="svg-PathBuf-quad_to"><a class="ref-name" href="#svg-PathBuf-quad_to">svg.PathBuf.quad_to</a></div>

```blood sig
pub fn PathBuf.quad_to(mut p: PathBuf, cx: f64, cy: f64, x: f64, y: f64)
```

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="svg-Eq_for_PathCmd">Eq for svg.PathCmd</code></p>


## pkg/svg/raster.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="svg-Canvas"><a class="ref-name" href="#svg-Canvas">svg.Canvas</a></div>

```blood sig
pub struct Canvas { width: u64, height: u64, pixels: std.Vec<u8> }
```

Premultiplied RGBA8 framebuffer stored as tightly packed little-endian `0xAABBGGRR` bytes.

<div class="ref-item" id="svg-RasterScratch"><a class="ref-name" href="#svg-RasterScratch">svg.RasterScratch</a></div>

```blood sig
pub struct RasterScratch { heads: std.Vec<u32>, active: std.Vec<u32>, delta: std.Vec<i32>, min_y: u64, max_y: u64, .. }
```

<div class="ref-item" id="svg-Surface"><a class="ref-name" href="#svg-Surface">svg.Surface</a></div>

```blood sig
pub struct Surface { width: u64, height: u64, pixels: std.Vec<u8> }
```

Tightly packed straight RGBA8 pixel surface (4 bytes per pixel, top-to-bottom, left-to-right),
compatible with `pkg/image`'s `image.Image` and GPU texture uploads.

<p class="ref-kind">Enums</p>

<div class="ref-item" id="svg-Error"><a class="ref-name" href="#svg-Error">svg.Error</a></div>

```blood sig
pub enum Error { CanvasTooLarge { width: u64, height: u64 }, InvalidDimension, LimitExceeded }
```

- `LimitExceeded`: Document exceeds the per-document XML limit (2,097,152 events or 4,194,304 attributes).

<div class="ref-item" id="svg-FillRule"><a class="ref-name" href="#svg-FillRule">svg.FillRule</a></div>

```blood sig
pub enum FillRule { NonZero, EvenOdd }
```

<p class="ref-kind">Functions</p>

<div class="ref-item" id="svg-canvas_clear"><a class="ref-name" href="#svg-canvas_clear">svg.canvas_clear</a></div>

```blood sig
pub fn canvas_clear(mut c: Canvas, bg_premul: u32)
```

<div class="ref-item" id="svg-canvas_into_surface"><a class="ref-name" href="#svg-canvas_into_surface">svg.canvas_into_surface</a></div>

```blood sig
pub fn canvas_into_surface(move canvas: Canvas) -> Surface
```

Consumes `canvas` and converts its pixels in place from premultiplied to straight RGBA8.

<div class="ref-item" id="svg-canvas_to_rgba8"><a class="ref-name" href="#svg-canvas_to_rgba8">svg.canvas_to_rgba8</a></div>

```blood sig
pub fn canvas_to_rgba8(canvas: Canvas, mut out: Vec<u8>)
```

Converts premultiplied `Canvas` pixels to tightly packed straight RGBA8 bytes,
reusing `out`'s existing allocation when its capacity is already sufficient.

<div class="ref-item" id="svg-canvas_try_new"><a class="ref-name" href="#svg-canvas_try_new">svg.canvas_try_new</a></div>

```blood sig
pub fn canvas_try_new(width: u64, height: u64) -> Canvas fails { Error }
```

<div class="ref-item" id="svg-composite_layer"><a class="ref-name" href="#svg-composite_layer">svg.composite_layer</a></div>

```blood sig
pub fn composite_layer(mut dst: Canvas, src: Canvas, opacity: f64)
```

Composites an offscreen premultiplied layer `src` onto `dst` with `opacity in [0, 1]`.

<div class="ref-item" id="svg-error_message"><a class="ref-name" href="#svg-error_message">svg.error_message</a></div>

```blood sig
pub fn error_message(e: Error) -> str
```

<div class="ref-item" id="svg-raster_fill_gradient"><a class="ref-name" href="#svg-raster_fill_gradient">svg.raster_fill_gradient</a></div>

```blood sig
pub fn raster_fill_gradient(mut canvas: Canvas, path: PathBuf, tf: Transform, rule: FillRule, shader: GradShader, mut sc: RasterScratch)
```

Fills `path` transformed by `tf` with a prepared linear gradient shader.

<div class="ref-item" id="svg-raster_fill_solid"><a class="ref-name" href="#svg-raster_fill_solid">svg.raster_fill_solid</a></div>

```blood sig
pub fn raster_fill_solid(mut canvas: Canvas, path: PathBuf, tf: Transform, rule: FillRule, color: u32, mut sc: RasterScratch)
```

Fills `path` transformed by `tf` with packed premultiplied solid color `color`.

<div class="ref-item" id="svg-raster_scratch_new"><a class="ref-name" href="#svg-raster_scratch_new">svg.raster_scratch_new</a></div>

```blood sig
pub fn raster_scratch_new(width: u64, height: u64) -> RasterScratch
```

<div class="ref-item" id="svg-validate_canvas_size"><a class="ref-name" href="#svg-validate_canvas_size">svg.validate_canvas_size</a></div>

```blood sig
pub fn validate_canvas_size(width: u64, height: u64) -> u64 fails { Error }
```

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="svg-Eq_for_Error">Eq for svg.Error</code> <code id="svg-Eq_for_FillRule">Eq for svg.FillRule</code> <code id="svg-Show_for_Error">Show for svg.Error</code></p>


## pkg/svg/stroke.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="svg-StrokeScratch"><a class="ref-name" href="#svg-StrokeScratch">svg.StrokeScratch</a></div>

```blood sig
pub struct StrokeScratch { pts: std.Vec<Pt>, left: std.Vec<Pt>, right: std.Vec<Pt>, .. }
```

<div class="ref-item" id="svg-StrokeStyle"><a class="ref-name" href="#svg-StrokeStyle">svg.StrokeStyle</a></div>

```blood sig
pub struct StrokeStyle { width: f64, cap: LineCap, join: LineJoin, miter_limit: f64 }
```

<p class="ref-kind">Enums</p>

<div class="ref-item" id="svg-LineCap"><a class="ref-name" href="#svg-LineCap">svg.LineCap</a></div>

```blood sig
pub enum LineCap { Butt, Round, Square }
```

<div class="ref-item" id="svg-LineJoin"><a class="ref-name" href="#svg-LineJoin">svg.LineJoin</a></div>

```blood sig
pub enum LineJoin { Miter, Round, Bevel }
```

<p class="ref-kind">Functions</p>

<div class="ref-item" id="svg-expand_stroke"><a class="ref-name" href="#svg-expand_stroke">svg.expand_stroke</a></div>

```blood sig
pub fn expand_stroke(src: PathBuf, st: StrokeStyle, tol: f64, mut sc: StrokeScratch, mut out: PathBuf)
```

Expands `src` into a filled stroke contour `out` in user space.

<div class="ref-item" id="svg-stroke_scratch_new"><a class="ref-name" href="#svg-stroke_scratch_new">svg.stroke_scratch_new</a></div>

```blood sig
pub fn stroke_scratch_new() -> StrokeScratch
```

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="svg-Eq_for_LineCap">Eq for svg.LineCap</code> <code id="svg-Eq_for_LineJoin">Eq for svg.LineJoin</code></p>


## pkg/svg/svg.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="svg-Context"><a class="ref-name" href="#svg-Context">svg.Context</a></div>

```blood sig
pub struct Context { events: std.Vec<XmlEvent>, event_attrs: std.Vec<XmlAttr>, styles: std.Vec<XmlAttr>, state_stack: std.Vec<RenderState>, path: PathBuf, stroke_path: PathBuf, stroke_sc: StrokeScratch, raster_sc: RasterScratch, shader: GradShader, gradients: std.Vec<LinearGradient>, layers: std.Vec<Canvas>, layer_ops: std.Vec<f64>, entity_buf: std.bytes.Bytes, ancestor_starts: std.Vec<u64>, visit_count: u64, stats: RenderStats, .. }
```

<div class="ref-item" id="svg-RenderState"><a class="ref-name" href="#svg-RenderState">svg.RenderState</a></div>

```blood sig
pub struct RenderState { transform: Transform, fill: PaintRef, stroke: PaintRef, color: Rgba8, fill_opacity: f64, stroke_opacity: f64, stroke_width: f64, stroke_cap: LineCap, stroke_join: LineJoin, stroke_miter: f64, fill_rule: FillRule, display_none: bool, visible: bool, group_opacity: f64, in_defs: bool, pushed_ancestor: bool }
```

<div class="ref-item" id="svg-RenderStats"><a class="ref-name" href="#svg-RenderStats">svg.RenderStats</a></div>

```blood sig
pub struct RenderStats { fills: u64, strokes: u64 }
```

<div class="ref-item" id="svg-Viewport"><a class="ref-name" href="#svg-Viewport">svg.Viewport</a></div>

```blood sig
pub struct Viewport { width: u64, height: u64, root_tf: Transform, ref_w: f64, ref_h: f64 }
```

<p class="ref-kind">Functions</p>

<div class="ref-item" id="svg-probe_svg_viewport"><a class="ref-name" href="#svg-probe_svg_viewport">svg.probe_svg_viewport</a></div>

```blood sig
pub fn probe_svg_viewport(data: [u8], req_w: u64, req_h: u64) -> Viewport fails { Error }
```

Inspects the root `<svg>` element and returns its resolved viewport and root transform.

<div class="ref-item" id="svg-render"><a class="ref-name" href="#svg-render">svg.render</a></div>

```blood sig
pub fn render(data: [u8], width: u64, height: u64) -> Surface fails { Error }
```

Renders `data` onto a transparent background and returns tightly packed straight RGBA8 pixels.
Pass `width = 0` or `height = 0` to derive that dimension from the SVG's intrinsic size
or `viewBox` (preserving aspect ratio when only one side is specified). Fails with
`Error.LimitExceeded` when `data` exceeds 2,097,152 XML events or 4,194,304 attributes.

<div class="ref-item" id="svg-render_svg_into"><a class="ref-name" href="#svg-render_svg_into">svg.render_svg_into</a></div>

```blood sig
pub fn render_svg_into(data: [u8], vp: Viewport, bg_premul: u32, clear: bool, mut canvas: Canvas, mut ctx: Context)
```

Renders an SVG byte slice into `canvas` (clearing it to `bg_premul` when `clear` is set).
Because this entry point cannot fail, exceeding the per-document XML limit (2,097,152 events
or 4,194,304 attributes) stops scanning, skips definition indexing (disabling gradients and
`<use>`), and renders only the scanned prefix. Use `render` or `render_with_background` to fail
with `Error.LimitExceeded` instead.

<div class="ref-item" id="svg-render_with_background"><a class="ref-name" href="#svg-render_with_background">svg.render_with_background</a></div>

```blood sig
pub fn render_with_background(data: [u8], width: u64, height: u64, bg: Rgba8) -> Surface fails { Error }
```

Renders `data` composited over `bg` and returns tightly packed straight RGBA8 pixels.
Fails with `Error.LimitExceeded` when `data` exceeds 2,097,152 XML events or
4,194,304 attributes.

<div class="ref-item" id="svg-svg_context_new"><a class="ref-name" href="#svg-svg_context_new">svg.svg_context_new</a></div>

```blood sig
pub fn svg_context_new() -> Context
```


## pkg/svg/transform.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="svg-Pt"><a class="ref-name" href="#svg-Pt">svg.Pt</a></div>

```blood sig
pub struct Pt { x: f64, y: f64 }
```

<div class="ref-item" id="svg-Transform"><a class="ref-name" href="#svg-Transform">svg.Transform</a></div>

```blood sig
pub struct Transform { a: f64, b: f64, c: f64, d: f64, e: f64, f: f64 }
```

<p class="ref-kind">Functions</p>

<div class="ref-item" id="svg-parse_transform"><a class="ref-name" href="#svg-parse_transform">svg.parse_transform</a></div>

```blood sig
pub fn parse_transform(data: [u8], s: Span) -> Transform
```

Parses an SVG `transform="..."` attribute list left-to-right.
Returns identity if any component is malformed or produces a non-finite matrix.

<div class="ref-item" id="svg-tf_identity"><a class="ref-name" href="#svg-tf_identity">svg.tf_identity</a></div>

```blood sig
pub fn tf_identity() -> Transform
```

<div class="ref-item" id="svg-tf_mul"><a class="ref-name" href="#svg-tf_mul">svg.tf_mul</a></div>

```blood sig
pub fn tf_mul(o: Transform, i: Transform) -> Transform
```

Composes `outer * inner` (applies `inner` first, then `outer`).

<div class="ref-item" id="svg-tf_rotate_deg"><a class="ref-name" href="#svg-tf_rotate_deg">svg.tf_rotate_deg</a></div>

```blood sig
pub fn tf_rotate_deg(deg: f64) -> Transform
```

<div class="ref-item" id="svg-tf_scale"><a class="ref-name" href="#svg-tf_scale">svg.tf_scale</a></div>

```blood sig
pub fn tf_scale(sx: f64, sy: f64) -> Transform
```

<div class="ref-item" id="svg-tf_skew_x_deg"><a class="ref-name" href="#svg-tf_skew_x_deg">svg.tf_skew_x_deg</a></div>

```blood sig
pub fn tf_skew_x_deg(deg: f64) -> Transform
```

<div class="ref-item" id="svg-tf_skew_y_deg"><a class="ref-name" href="#svg-tf_skew_y_deg">svg.tf_skew_y_deg</a></div>

```blood sig
pub fn tf_skew_y_deg(deg: f64) -> Transform
```

<div class="ref-item" id="svg-tf_translate"><a class="ref-name" href="#svg-tf_translate">svg.tf_translate</a></div>

```blood sig
pub fn tf_translate(tx: f64, ty: f64) -> Transform
```

<div class="ref-item" id="svg-Transform-apply"><a class="ref-name" href="#svg-Transform-apply">svg.Transform.apply</a></div>

```blood sig
pub fn Transform.apply(t: Transform, x: f64, y: f64) -> Pt
```

<div class="ref-item" id="svg-Transform-invert"><a class="ref-name" href="#svg-Transform-invert">svg.Transform.invert</a></div>

```blood sig
pub fn Transform.invert(t: Transform) -> Option<Transform>
```

<div class="ref-item" id="svg-Transform-is_finite"><a class="ref-name" href="#svg-Transform-is_finite">svg.Transform.is_finite</a></div>

```blood sig
pub fn Transform.is_finite(t: Transform) -> bool
```

<div class="ref-item" id="svg-Transform-max_scale"><a class="ref-name" href="#svg-Transform-max_scale">svg.Transform.max_scale</a></div>

```blood sig
pub fn Transform.max_scale(t: Transform) -> f64
```

Largest singular value (operator norm) of the 2x2 linear part, scaled for overflow safety.
Used for user-space flattening tolerance; clamps tiny/NaN values to `1e-6` and overflow to `std.f64.MAX`.

