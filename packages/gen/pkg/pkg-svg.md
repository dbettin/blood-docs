---
title: svg
description: Parses SVG and draws it on the CPU. 87 public items.
---

```sh
blood pkg add svg
```

This page has the README from [pkg/svg](https://github.com/anomalyco/blood/tree/v0.0.27/pkg/svg) at v0.0.27, then [every public item](#api). The README's code samples are upstream's and weren't compiled for this site.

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
| **Colors & Fills** | `#rgb`, `#rgba`, `#rrggbb`, `#rrggbbaa`, `rgb()`, `rgba()`, `transparent`, `none`, `currentColor`, all 148 SVG 1.1 / CSS3 named colors, `url(#id)` fallback paint, `fill-opacity`, `fill-rule` (`nonzero`, `evenodd`) | `hsl()` / `hsla()` |
| **Gradients** | `<linearGradient>` (`userSpaceOnUse`, `objectBoundingBox`, `pad`/`reflect`/`repeat`, `gradientTransform`, `href` inheritance up to 64 hops, `<stop>`) | `<radialGradient>` |
| **Strokes** | `stroke`, `stroke-opacity`, `stroke-width`, `stroke-linecap` (`butt`, `round`, `square`), `stroke-linejoin` (`miter`, `round`, `bevel`), `stroke-miterlimit` | `stroke-dasharray`, `stroke-dashoffset` |
| **Styling** | Presentation attributes, inline `style="..."`, `<g>`/`<svg>`/`<a>` inheritance, `display="none"`, `visibility` | `<style>` CSS stylesheets and selectors |
| **Viewport & Clipping** | `width`/`height` (`px`, `pt`, `pc`, `mm`, `cm`, `in`, `%`), `viewBox`, `preserveAspectRatio`, nested `<svg>` / `<symbol>` viewports with outward-rounded axis-aligned pixel-rect clipping (`overflow="visible"` or `"auto"` disables clipping) | `<clipPath>` geometry clipping, non-axis-aligned viewport clips |
| **Compositing** | Offscreen premultiplied layers for group `opacity` | `<mask>`, `<pattern>`, `<filter>` (blur, drop-shadow, etc.), blend modes |
| **Reuse & Safety** | `<defs>`, `<symbol>`, `<use href="#...">` / `xlink:href` with cycle/ancestor guard, max depth 16; per-render budgets of 1M element visits, 8M path-command units (covering parsed path commands, attribute counts, and scanned tag/attribute bytes at 1 unit per 64 bytes) and 64M derived path segments (rendering stops there and keeps what is painted); 1,048,576 commands per path and edges per fill; bounded XML 1.0 via `pkg/xml` (XML errors, including duplicate attributes, stop scanning rather than failing) and 2,097,152 events / 4,194,304 attributes per document (`render` / `render_with_background` fail with `Error.LimitExceeded`; `render_svg_into` renders the scanned prefix and skips definitions); 32,768 side / 256 MiB RGBA8 cap; cubic flattener drain | External references, DTD entity expansion (intentionally disabled) |
| **Text & Media** | — | `<text>` / `<tspan>` / fonts, `<marker>`, `<image>`, animations, scripts |
| **Output** | Straight RGBA8 `Surface`, premultiplied `Canvas`; optional PNG/WebP/JPEG via `pkg/image` | Built-in image file encoders |

## Tests

```sh
blood test pkg/svg/
```

## API

Generated with `blood map` and `blood show` from blood 0.0.27. Parameters borrow unless the signature says `mut` or `move`.

<div class="ref-start"></div>

## Structs

<div class="ref-item" id="svg-BBox"><a class="ref-name" href="#svg-BBox">svg.BBox</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/svg/path.blood#L19" target="_blank" rel="noopener" title="svg.BBox on GitHub">pkg/svg/path.blood ↗</a></div>

```blood sig
pub struct svg.BBox { valid: bool, min_x: f64, min_y: f64, max_x: f64, max_y: f64 }
```

<div class="ref-item" id="svg-Canvas"><a class="ref-name" href="#svg-Canvas">svg.Canvas</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/svg/raster.blood#L71" target="_blank" rel="noopener" title="svg.Canvas on GitHub">pkg/svg/raster.blood ↗</a></div>

```blood sig
pub struct svg.Canvas { width: u64, height: u64, pixels: std.Vec<u8> }
```

Premultiplied RGBA8 framebuffer stored as tightly packed little-endian `0xAABBGGRR` bytes.

<div class="ref-item" id="svg-Context"><a class="ref-name" href="#svg-Context">svg.Context</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/svg/svg.blood#L145" target="_blank" rel="noopener" title="svg.Context on GitHub">pkg/svg/svg.blood ↗</a></div>

```blood sig
pub struct svg.Context { events: std.Vec<XmlEvent>, event_attrs: std.Vec<XmlAttr>, styles: std.Vec<XmlAttr>, state_stack: std.Vec<RenderState>, path: PathBuf, stroke_path: PathBuf, stroke_sc: StrokeScratch, raster_sc: RasterScratch, shader: GradShader, gradients: std.Vec<LinearGradient>, layers: std.Vec<Canvas>, layer_ops: std.Vec<f64>, entity_buf: std.bytes.Bytes, ancestor_starts: std.Vec<u64>, visit_count: u64, stats: RenderStats, .. }
```

<div class="ref-item" id="svg-GradShader"><a class="ref-name" href="#svg-GradShader">svg.GradShader</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/svg/gradient.blood#L81" target="_blank" rel="noopener" title="svg.GradShader on GitHub">pkg/svg/gradient.blood ↗</a></div>

```blood sig
pub struct svg.GradShader
```

Prepared gradient evaluator in device pixel coordinates (sampled at `x + 0.5, y + 0.5`).

<div class="ref-item" id="svg-GradStop"><a class="ref-name" href="#svg-GradStop">svg.GradStop</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/svg/gradient.blood#L18" target="_blank" rel="noopener" title="svg.GradStop on GitHub">pkg/svg/gradient.blood ↗</a></div>

```blood sig
pub struct svg.GradStop { offset: f64, color: Rgba8, opacity: f64 }
```

<div class="ref-item" id="svg-LinearGradient"><a class="ref-name" href="#svg-LinearGradient">svg.LinearGradient</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/svg/gradient.blood#L24" target="_blank" rel="noopener" title="svg.LinearGradient on GitHub">pkg/svg/gradient.blood ↗</a></div>

```blood sig
pub struct svg.LinearGradient { id: Span, href: Span, units: GradUnits, spread: SpreadMethod, has_units: bool, has_spread: bool, has_x1: bool, has_y1: bool, has_x2: bool, has_y2: bool, x1: f64, y1: f64, x2: f64, y2: f64, transform: Transform, has_transform: bool, stops: std.Vec<GradStop>, .. }
```

<div class="ref-item" id="svg-PathBuf"><a class="ref-name" href="#svg-PathBuf">svg.PathBuf</a><a class="ref-of" href="#of-svg-PathBuf">7 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/svg/path.blood#L48" target="_blank" rel="noopener" title="svg.PathBuf on GitHub">pkg/svg/path.blood ↗</a></div>

```blood sig
pub struct svg.PathBuf { cmds: std.Vec<PathCmd> }
```

<div class="ref-members" id="of-svg-PathBuf">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="svg-PathBuf-clear" data-of="svg.PathBuf"><a class="ref-name" href="#svg-PathBuf-clear">svg.PathBuf.clear</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/svg/path.blood#L57" target="_blank" rel="noopener" title="svg.PathBuf.clear on GitHub">pkg/svg/path.blood ↗</a></div>

```blood sig
pub fn svg.PathBuf.clear(mut p: PathBuf)
```

<div class="ref-item" id="svg-PathBuf-close" data-of="svg.PathBuf"><a class="ref-name" href="#svg-PathBuf-close">svg.PathBuf.close</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/svg/path.blood#L83" target="_blank" rel="noopener" title="svg.PathBuf.close on GitHub">pkg/svg/path.blood ↗</a></div>

```blood sig
pub fn svg.PathBuf.close(mut p: PathBuf)
```

<div class="ref-item" id="svg-PathBuf-cubic_to" data-of="svg.PathBuf"><a class="ref-name" href="#svg-PathBuf-cubic_to">svg.PathBuf.cubic_to</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/svg/path.blood#L78" target="_blank" rel="noopener" title="svg.PathBuf.cubic_to on GitHub">pkg/svg/path.blood ↗</a></div>

```blood sig
pub fn svg.PathBuf.cubic_to(mut p: PathBuf, c1x: f64, c1y: f64, c2x: f64, c2y: f64, x: f64, y: f64)
```

<div class="ref-item" id="svg-PathBuf-is_empty" data-of="svg.PathBuf"><a class="ref-name" href="#svg-PathBuf-is_empty">svg.PathBuf.is_empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/svg/path.blood#L60" target="_blank" rel="noopener" title="svg.PathBuf.is_empty on GitHub">pkg/svg/path.blood ↗</a></div>

```blood sig
pub fn svg.PathBuf.is_empty(p: PathBuf) -> bool
```

<div class="ref-item" id="svg-PathBuf-line_to" data-of="svg.PathBuf"><a class="ref-name" href="#svg-PathBuf-line_to">svg.PathBuf.line_to</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/svg/path.blood#L68" target="_blank" rel="noopener" title="svg.PathBuf.line_to on GitHub">pkg/svg/path.blood ↗</a></div>

```blood sig
pub fn svg.PathBuf.line_to(mut p: PathBuf, x: f64, y: f64)
```

<div class="ref-item" id="svg-PathBuf-move_to" data-of="svg.PathBuf"><a class="ref-name" href="#svg-PathBuf-move_to">svg.PathBuf.move_to</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/svg/path.blood#L63" target="_blank" rel="noopener" title="svg.PathBuf.move_to on GitHub">pkg/svg/path.blood ↗</a></div>

```blood sig
pub fn svg.PathBuf.move_to(mut p: PathBuf, x: f64, y: f64)
```

<div class="ref-item" id="svg-PathBuf-quad_to" data-of="svg.PathBuf"><a class="ref-name" href="#svg-PathBuf-quad_to">svg.PathBuf.quad_to</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/svg/path.blood#L73" target="_blank" rel="noopener" title="svg.PathBuf.quad_to on GitHub">pkg/svg/path.blood ↗</a></div>

```blood sig
pub fn svg.PathBuf.quad_to(mut p: PathBuf, cx: f64, cy: f64, x: f64, y: f64)
```

</div>

<div class="ref-item" id="svg-Pt"><a class="ref-name" href="#svg-Pt">svg.Pt</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/svg/transform.blood#L16" target="_blank" rel="noopener" title="svg.Pt on GitHub">pkg/svg/transform.blood ↗</a></div>

```blood sig
pub struct svg.Pt { x: f64, y: f64 }
```

<div class="ref-item" id="svg-RasterScratch"><a class="ref-name" href="#svg-RasterScratch">svg.RasterScratch</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/svg/raster.blood#L230" target="_blank" rel="noopener" title="svg.RasterScratch on GitHub">pkg/svg/raster.blood ↗</a></div>

```blood sig
pub struct svg.RasterScratch { heads: std.Vec<u32>, active: std.Vec<u32>, delta: std.Vec<i32>, min_y: u64, max_y: u64, .. }
```

<div class="ref-item" id="svg-RenderState"><a class="ref-name" href="#svg-RenderState">svg.RenderState</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/svg/svg.blood#L22" target="_blank" rel="noopener" title="svg.RenderState on GitHub">pkg/svg/svg.blood ↗</a></div>

```blood sig
pub struct svg.RenderState { transform: Transform, fill: PaintRef, stroke: PaintRef, color: Rgba8, fill_opacity: f64, stroke_opacity: f64, stroke_width: f64, stroke_cap: LineCap, stroke_join: LineJoin, stroke_miter: f64, fill_rule: FillRule, display_none: bool, visible: bool, group_opacity: f64, in_defs: bool, pushed_ancestor: bool }
```

<div class="ref-item" id="svg-RenderStats"><a class="ref-name" href="#svg-RenderStats">svg.RenderStats</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/svg/svg.blood#L140" target="_blank" rel="noopener" title="svg.RenderStats on GitHub">pkg/svg/svg.blood ↗</a></div>

```blood sig
pub struct svg.RenderStats { fills: u64, strokes: u64 }
```

<div class="ref-item" id="svg-Rgba8"><a class="ref-name" href="#svg-Rgba8">svg.Rgba8</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/svg/color.blood#L6" target="_blank" rel="noopener" title="svg.Rgba8 on GitHub">pkg/svg/color.blood ↗</a></div>

```blood sig
pub struct svg.Rgba8 { r: u8, g: u8, b: u8, a: u8 }
```

<div class="ref-item" id="svg-Span"><a class="ref-name" href="#svg-Span">svg.Span</a><a class="ref-of" href="#of-svg-Span">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/svg/parse.blood#L12" target="_blank" rel="noopener" title="svg.Span on GitHub">pkg/svg/parse.blood ↗</a></div>

```blood sig
pub struct svg.Span { start: u64, end: u64 }
```

<div class="ref-members" id="of-svg-Span">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="svg-Span-is_empty" data-of="svg.Span"><a class="ref-name" href="#svg-Span-is_empty">svg.Span.is_empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/svg/parse.blood#L23" target="_blank" rel="noopener" title="svg.Span.is_empty on GitHub">pkg/svg/parse.blood ↗</a></div>

```blood sig
pub fn svg.Span.is_empty(s: Span) -> bool
```

<div class="ref-item" id="svg-Span-len" data-of="svg.Span"><a class="ref-name" href="#svg-Span-len">svg.Span.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/svg/parse.blood#L20" target="_blank" rel="noopener" title="svg.Span.len on GitHub">pkg/svg/parse.blood ↗</a></div>

```blood sig
pub fn svg.Span.len(s: Span) -> u64
```

</div>

<div class="ref-item" id="svg-StrokeScratch"><a class="ref-name" href="#svg-StrokeScratch">svg.StrokeScratch</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/svg/stroke.blood#L35" target="_blank" rel="noopener" title="svg.StrokeScratch on GitHub">pkg/svg/stroke.blood ↗</a></div>

```blood sig
pub struct svg.StrokeScratch { pts: std.Vec<Pt>, left: std.Vec<Pt>, right: std.Vec<Pt>, .. }
```

<div class="ref-item" id="svg-StrokeStyle"><a class="ref-name" href="#svg-StrokeStyle">svg.StrokeStyle</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/svg/stroke.blood#L22" target="_blank" rel="noopener" title="svg.StrokeStyle on GitHub">pkg/svg/stroke.blood ↗</a></div>

```blood sig
pub struct svg.StrokeStyle { width: f64, cap: LineCap, join: LineJoin, miter_limit: f64 }
```

<div class="ref-item" id="svg-Surface"><a class="ref-name" href="#svg-Surface">svg.Surface</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/svg/raster.blood#L88" target="_blank" rel="noopener" title="svg.Surface on GitHub">pkg/svg/raster.blood ↗</a></div>

```blood sig
pub struct svg.Surface { width: u64, height: u64, pixels: std.Vec<u8> }
```

Tightly packed straight RGBA8 pixel surface (4 bytes per pixel, top-to-bottom, left-to-right),
compatible with `pkg/image`'s `image.Image` and GPU texture uploads.

<div class="ref-item" id="svg-Transform"><a class="ref-name" href="#svg-Transform">svg.Transform</a><a class="ref-of" href="#of-svg-Transform">4 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/svg/transform.blood#L6" target="_blank" rel="noopener" title="svg.Transform on GitHub">pkg/svg/transform.blood ↗</a></div>

```blood sig
pub struct svg.Transform { a: f64, b: f64, c: f64, d: f64, e: f64, f: f64 }
```

<div class="ref-members" id="of-svg-Transform">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="svg-Transform-apply" data-of="svg.Transform"><a class="ref-name" href="#svg-Transform-apply">svg.Transform.apply</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/svg/transform.blood#L74" target="_blank" rel="noopener" title="svg.Transform.apply on GitHub">pkg/svg/transform.blood ↗</a></div>

```blood sig
pub fn svg.Transform.apply(t: Transform, x: f64, y: f64) -> Pt
```

<div class="ref-item" id="svg-Transform-invert" data-of="svg.Transform"><a class="ref-name" href="#svg-Transform-invert">svg.Transform.invert</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/svg/transform.blood#L105" target="_blank" rel="noopener" title="svg.Transform.invert on GitHub">pkg/svg/transform.blood ↗</a></div>

```blood sig
pub fn svg.Transform.invert(t: Transform) -> Option<Transform>
```

<div class="ref-item" id="svg-Transform-is_finite" data-of="svg.Transform"><a class="ref-name" href="#svg-Transform-is_finite">svg.Transform.is_finite</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/svg/transform.blood#L79" target="_blank" rel="noopener" title="svg.Transform.is_finite on GitHub">pkg/svg/transform.blood ↗</a></div>

```blood sig
pub fn svg.Transform.is_finite(t: Transform) -> bool
```

<div class="ref-item" id="svg-Transform-max_scale" data-of="svg.Transform"><a class="ref-name" href="#svg-Transform-max_scale">svg.Transform.max_scale</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/svg/transform.blood#L86" target="_blank" rel="noopener" title="svg.Transform.max_scale on GitHub">pkg/svg/transform.blood ↗</a></div>

```blood sig
pub fn svg.Transform.max_scale(t: Transform) -> f64
```

Largest singular value (operator norm) of the 2x2 linear part, scaled for overflow safety.
Used for user-space flattening tolerance; clamps tiny/NaN values to `1e-6` and overflow to `std.f64.MAX`.

</div>

<div class="ref-item" id="svg-Viewport"><a class="ref-name" href="#svg-Viewport">svg.Viewport</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/svg/svg.blood#L68" target="_blank" rel="noopener" title="svg.Viewport on GitHub">pkg/svg/svg.blood ↗</a></div>

```blood sig
pub struct svg.Viewport { width: u64, height: u64, root_tf: Transform, ref_w: f64, ref_h: f64 }
```

<div class="ref-item" id="svg-XmlAttr"><a class="ref-name" href="#svg-XmlAttr">svg.XmlAttr</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/svg/parse.blood#L180" target="_blank" rel="noopener" title="svg.XmlAttr on GitHub">pkg/svg/parse.blood ↗</a></div>

```blood sig
pub struct svg.XmlAttr { name: Span, val: Span }
```


## Enums

<div class="ref-item" id="svg-Error"><a class="ref-name" href="#svg-Error">svg.Error</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/svg/raster.blood#L20" target="_blank" rel="noopener" title="svg.Error on GitHub">pkg/svg/raster.blood ↗</a></div>

```blood sig
pub enum svg.Error { CanvasTooLarge { width: u64, height: u64 }, InvalidDimension, LimitExceeded }
```

- `LimitExceeded`: Document exceeds the per-document XML limit (2,097,152 events or 4,194,304 attributes).

<div class="ref-item" id="svg-FillRule"><a class="ref-name" href="#svg-FillRule">svg.FillRule</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/svg/raster.blood#L56" target="_blank" rel="noopener" title="svg.FillRule on GitHub">pkg/svg/raster.blood ↗</a></div>

```blood sig
pub enum svg.FillRule { NonZero, EvenOdd }
```

<div class="ref-item" id="svg-GradUnits"><a class="ref-name" href="#svg-GradUnits">svg.GradUnits</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/svg/gradient.blood#L5" target="_blank" rel="noopener" title="svg.GradUnits on GitHub">pkg/svg/gradient.blood ↗</a></div>

```blood sig
pub enum svg.GradUnits { ObjectBoundingBox, UserSpaceOnUse }
```

<div class="ref-item" id="svg-LineCap"><a class="ref-name" href="#svg-LineCap">svg.LineCap</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/svg/stroke.blood#L8" target="_blank" rel="noopener" title="svg.LineCap on GitHub">pkg/svg/stroke.blood ↗</a></div>

```blood sig
pub enum svg.LineCap { Butt, Round, Square }
```

<div class="ref-item" id="svg-LineJoin"><a class="ref-name" href="#svg-LineJoin">svg.LineJoin</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/svg/stroke.blood#L15" target="_blank" rel="noopener" title="svg.LineJoin on GitHub">pkg/svg/stroke.blood ↗</a></div>

```blood sig
pub enum svg.LineJoin { Miter, Round, Bevel }
```

<div class="ref-item" id="svg-PaintRef"><a class="ref-name" href="#svg-PaintRef">svg.PaintRef</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/svg/color.blood#L52" target="_blank" rel="noopener" title="svg.PaintRef on GitHub">pkg/svg/color.blood ↗</a></div>

```blood sig
pub enum svg.PaintRef { None, Color (Rgba8), CurrentColor, Url (Span) }
```

<div class="ref-item" id="svg-PathCmd"><a class="ref-name" href="#svg-PathCmd">svg.PathCmd</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/svg/path.blood#L10" target="_blank" rel="noopener" title="svg.PathCmd on GitHub">pkg/svg/path.blood ↗</a></div>

```blood sig
pub enum svg.PathCmd { Move { x: f64, y: f64 }, Line { x: f64, y: f64 }, Quad { cx: f64, cy: f64, x: f64, y: f64 }, Cubic { c1x: f64, c1y: f64, c2x: f64, c2y: f64, x: f64, y: f64 }, Close }
```

<div class="ref-item" id="svg-SpreadMethod"><a class="ref-name" href="#svg-SpreadMethod">svg.SpreadMethod</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/svg/gradient.blood#L11" target="_blank" rel="noopener" title="svg.SpreadMethod on GitHub">pkg/svg/gradient.blood ↗</a></div>

```blood sig
pub enum svg.SpreadMethod { Pad, Reflect, Repeat }
```

<div class="ref-item" id="svg-XmlEvent"><a class="ref-name" href="#svg-XmlEvent">svg.XmlEvent</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/svg/parse.blood#L187" target="_blank" rel="noopener" title="svg.XmlEvent on GitHub">pkg/svg/parse.blood ↗</a></div>

```blood sig
pub enum svg.XmlEvent { Open { name: Span, self_close: bool, attr_start: u64, attr_len: u64 }, Close { name: Span } }
```

One scanned XML element open/close event with byte spans indexing the input slice.


## Functions

<div class="ref-item" id="svg-bbox_empty"><a class="ref-name" href="#svg-bbox_empty">svg.bbox_empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/svg/path.blood#L27" target="_blank" rel="noopener" title="svg.bbox_empty on GitHub">pkg/svg/path.blood ↗</a></div>

```blood sig
pub fn svg.bbox_empty() -> BBox
```

<div class="ref-item" id="svg-bbox_include"><a class="ref-name" href="#svg-bbox_include">svg.bbox_include</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/svg/path.blood#L32" target="_blank" rel="noopener" title="svg.bbox_include on GitHub">pkg/svg/path.blood ↗</a></div>

```blood sig
pub fn svg.bbox_include(mut b: BBox, x: f64, y: f64)
```

<div class="ref-item" id="svg-build_ellipse_path"><a class="ref-name" href="#svg-build_ellipse_path">svg.build_ellipse_path</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/svg/path.blood#L535" target="_blank" rel="noopener" title="svg.build_ellipse_path on GitHub">pkg/svg/path.blood ↗</a></div>

```blood sig
pub fn svg.build_ellipse_path(mut out: PathBuf, cx: f64, cy: f64, rx: f64, ry: f64)
```

<div class="ref-item" id="svg-build_points_path"><a class="ref-name" href="#svg-build_points_path">svg.build_points_path</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/svg/path.blood#L548" target="_blank" rel="noopener" title="svg.build_points_path on GitHub">pkg/svg/path.blood ↗</a></div>

```blood sig
pub fn svg.build_points_path(data: [u8], s: Span, closed: bool, mut out: PathBuf)
```

<div class="ref-item" id="svg-build_rect_path"><a class="ref-name" href="#svg-build_rect_path">svg.build_rect_path</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/svg/path.blood#L508" target="_blank" rel="noopener" title="svg.build_rect_path on GitHub">pkg/svg/path.blood ↗</a></div>

```blood sig
pub fn svg.build_rect_path(mut out: PathBuf, x: f64, y: f64, w: f64, h: f64, rx_in: f64, ry_in: f64)
```

<div class="ref-item" id="svg-canvas_clear"><a class="ref-name" href="#svg-canvas_clear">svg.canvas_clear</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/svg/raster.blood#L215" target="_blank" rel="noopener" title="svg.canvas_clear on GitHub">pkg/svg/raster.blood ↗</a></div>

```blood sig
pub fn svg.canvas_clear(mut c: Canvas, bg_premul: u32)
```

<div class="ref-item" id="svg-canvas_into_surface"><a class="ref-name" href="#svg-canvas_into_surface">svg.canvas_into_surface</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/svg/raster.blood#L184" target="_blank" rel="noopener" title="svg.canvas_into_surface on GitHub">pkg/svg/raster.blood ↗</a></div>

```blood sig
pub fn svg.canvas_into_surface(move canvas: Canvas) -> Surface
```

Consumes `canvas` and converts its pixels in place from premultiplied to straight RGBA8.

<div class="ref-item" id="svg-canvas_to_rgba8"><a class="ref-name" href="#svg-canvas_to_rgba8">svg.canvas_to_rgba8</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/svg/raster.blood#L174" target="_blank" rel="noopener" title="svg.canvas_to_rgba8 on GitHub">pkg/svg/raster.blood ↗</a></div>

```blood sig
pub fn svg.canvas_to_rgba8(canvas: Canvas, mut out: Vec<u8>)
```

Converts premultiplied `Canvas` pixels to tightly packed straight RGBA8 bytes,
reusing `out`'s existing allocation when its capacity is already sufficient.

<div class="ref-item" id="svg-canvas_try_new"><a class="ref-name" href="#svg-canvas_try_new">svg.canvas_try_new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/svg/raster.blood#L77" target="_blank" rel="noopener" title="svg.canvas_try_new on GitHub">pkg/svg/raster.blood ↗</a></div>

```blood sig
pub fn svg.canvas_try_new(width: u64, height: u64) -> Canvas fails { Error }
```

<div class="ref-item" id="svg-composite_layer"><a class="ref-name" href="#svg-composite_layer">svg.composite_layer</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/svg/raster.blood#L1271" target="_blank" rel="noopener" title="svg.composite_layer on GitHub">pkg/svg/raster.blood ↗</a></div>

```blood sig
pub fn svg.composite_layer(mut dst: Canvas, src: Canvas, opacity: f64)
```

Composites an offscreen premultiplied layer `src` onto `dst` with `opacity in [0, 1]`.

<div class="ref-item" id="svg-error_message"><a class="ref-name" href="#svg-error_message">svg.error_message</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/svg/raster.blood#L27" target="_blank" rel="noopener" title="svg.error_message on GitHub">pkg/svg/raster.blood ↗</a></div>

```blood sig
pub fn svg.error_message(e: Error) -> str
```

<div class="ref-item" id="svg-eval_grad_t"><a class="ref-name" href="#svg-eval_grad_t">svg.eval_grad_t</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/svg/gradient.blood#L320" target="_blank" rel="noopener" title="svg.eval_grad_t on GitHub">pkg/svg/gradient.blood ↗</a></div>

```blood sig
pub fn svg.eval_grad_t(shader: GradShader, t_in: f64) -> u32
```

<div class="ref-item" id="svg-expand_stroke"><a class="ref-name" href="#svg-expand_stroke">svg.expand_stroke</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/svg/stroke.blood#L459" target="_blank" rel="noopener" title="svg.expand_stroke on GitHub">pkg/svg/stroke.blood ↗</a></div>

```blood sig
pub fn svg.expand_stroke(src: PathBuf, st: StrokeStyle, tol: f64, mut sc: StrokeScratch, mut out: PathBuf)
```

Expands `src` into a filled stroke contour `out` in user space.

<div class="ref-item" id="svg-grad_shader_new"><a class="ref-name" href="#svg-grad_shader_new">svg.grad_shader_new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/svg/gradient.blood#L93" target="_blank" rel="noopener" title="svg.grad_shader_new on GitHub">pkg/svg/gradient.blood ↗</a></div>

```blood sig
pub fn svg.grad_shader_new() -> GradShader
```

<div class="ref-item" id="svg-linear_gradient_new"><a class="ref-name" href="#svg-linear_gradient_new">svg.linear_gradient_new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/svg/gradient.blood#L51" target="_blank" rel="noopener" title="svg.linear_gradient_new on GitHub">pkg/svg/gradient.blood ↗</a></div>

```blood sig
pub fn svg.linear_gradient_new(id: Span) -> LinearGradient
```

<div class="ref-item" id="svg-lookup_named_color"><a class="ref-name" href="#svg-lookup_named_color">svg.lookup_named_color</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/svg/color.blood#L148" target="_blank" rel="noopener" title="svg.lookup_named_color on GitHub">pkg/svg/color.blood ↗</a></div>

```blood sig
pub fn svg.lookup_named_color(data: [u8], s: Span) -> Option<Rgba8>
```

Binary search over all 148 standard SVG 1.1 / CSS3 named colors (sorted ASCII).

<div class="ref-item" id="svg-pack_premul"><a class="ref-name" href="#svg-pack_premul">svg.pack_premul</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/svg/color.blood#L28" target="_blank" rel="noopener" title="svg.pack_premul on GitHub">pkg/svg/color.blood ↗</a></div>

```blood sig
pub fn svg.pack_premul(c: Rgba8, opacity: f64) -> u32
```

Converts straight RGBA8 (scaled by `opacity` in `[0, 1]`) into packed
premultiplied little-endian `0xAABBGGRR`.

<div class="ref-item" id="svg-pack_premul_rgba"><a class="ref-name" href="#svg-pack_premul_rgba">svg.pack_premul_rgba</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/svg/color.blood#L34" target="_blank" rel="noopener" title="svg.pack_premul_rgba on GitHub">pkg/svg/color.blood ↗</a></div>

```blood sig
pub fn svg.pack_premul_rgba(c: Rgba8) -> u32
```

<div class="ref-item" id="svg-parse_color"><a class="ref-name" href="#svg-parse_color">svg.parse_color</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/svg/color.blood#L131" target="_blank" rel="noopener" title="svg.parse_color on GitHub">pkg/svg/color.blood ↗</a></div>

```blood sig
pub fn svg.parse_color(data: [u8], raw: Span) -> Option<Rgba8>
```

Parses an SVG 1.1 color value (`#rgb`, `#rgba`, `#rrggbb`, `#rrggbbaa`, `rgb()`, `rgba()`, named).

<div class="ref-item" id="svg-parse_paint"><a class="ref-name" href="#svg-parse_paint">svg.parse_paint</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/svg/color.blood#L115" target="_blank" rel="noopener" title="svg.parse_paint on GitHub">pkg/svg/color.blood ↗</a></div>

```blood sig
pub fn svg.parse_paint(data: [u8], raw: Span) -> Option<PaintRef>
```

Parses an SVG `fill` / `stroke` paint value.

<div class="ref-item" id="svg-parse_path_d"><a class="ref-name" href="#svg-parse_path_d">svg.parse_path_d</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/svg/path.blood#L280" target="_blank" rel="noopener" title="svg.parse_path_d on GitHub">pkg/svg/path.blood ↗</a></div>

```blood sig
pub fn svg.parse_path_d(data: [u8], s: Span, mut out: PathBuf)
```

Parses an SVG 1.1 path `d` attribute into `out` (clearing `out` first). Like a syntax error,
reaching `MAX_PATH_COMMANDS` keeps the commands parsed so far and ignores the rest.

<div class="ref-item" id="svg-parse_transform"><a class="ref-name" href="#svg-parse_transform">svg.parse_transform</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/svg/transform.blood#L123" target="_blank" rel="noopener" title="svg.parse_transform on GitHub">pkg/svg/transform.blood ↗</a></div>

```blood sig
pub fn svg.parse_transform(data: [u8], s: Span) -> Transform
```

Parses an SVG `transform="..."` attribute list left-to-right.
Returns identity if any component is malformed or produces a non-finite matrix.

<div class="ref-item" id="svg-path_bbox"><a class="ref-name" href="#svg-path_bbox">svg.path_bbox</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/svg/path.blood#L177" target="_blank" rel="noopener" title="svg.path_bbox on GitHub">pkg/svg/path.blood ↗</a></div>

```blood sig
pub fn svg.path_bbox(p: PathBuf) -> BBox
```

Computes the tight bounding box of `p` in user space using exact Bezier extrema.

<div class="ref-item" id="svg-path_buf_new"><a class="ref-name" href="#svg-path_buf_new">svg.path_buf_new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/svg/path.blood#L52" target="_blank" rel="noopener" title="svg.path_buf_new on GitHub">pkg/svg/path.blood ↗</a></div>

```blood sig
pub fn svg.path_buf_new(cap: u64) -> PathBuf
```

<div class="ref-item" id="svg-prepare_linear_gradient"><a class="ref-name" href="#svg-prepare_linear_gradient">svg.prepare_linear_gradient</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/svg/gradient.blood#L197" target="_blank" rel="noopener" title="svg.prepare_linear_gradient on GitHub">pkg/svg/gradient.blood ↗</a></div>

```blood sig
pub fn svg.prepare_linear_gradient(grad: LinearGradient, ctm: Transform, bbox: BBox, opacity: f64, mut shader: GradShader) -> bool
```

Resolves `grad` into device coordinates and fills `shader.lut` (zero allocations).
Under `userSpaceOnUse`, percentage coordinates and an omitted `x2` resolve against the
gradient's defining viewport recorded during parsing (`1x1` for `linear_gradient_new`).

<div class="ref-item" id="svg-probe_svg_viewport"><a class="ref-name" href="#svg-probe_svg_viewport">svg.probe_svg_viewport</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/svg/svg.blood#L1762" target="_blank" rel="noopener" title="svg.probe_svg_viewport on GitHub">pkg/svg/svg.blood ↗</a></div>

```blood sig
pub fn svg.probe_svg_viewport(data: [u8], req_w: u64, req_h: u64) -> Viewport fails { Error }
```

Inspects the root `<svg>` element and returns its resolved viewport and root transform.

<div class="ref-item" id="svg-raster_fill_gradient"><a class="ref-name" href="#svg-raster_fill_gradient">svg.raster_fill_gradient</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/svg/raster.blood#L1212" target="_blank" rel="noopener" title="svg.raster_fill_gradient on GitHub">pkg/svg/raster.blood ↗</a></div>

```blood sig
pub fn svg.raster_fill_gradient(mut canvas: Canvas, path: PathBuf, tf: Transform, rule: FillRule, shader: GradShader, mut sc: RasterScratch)
```

Fills `path` transformed by `tf` with a prepared linear gradient shader.

<div class="ref-item" id="svg-raster_fill_solid"><a class="ref-name" href="#svg-raster_fill_solid">svg.raster_fill_solid</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/svg/raster.blood#L1034" target="_blank" rel="noopener" title="svg.raster_fill_solid on GitHub">pkg/svg/raster.blood ↗</a></div>

```blood sig
pub fn svg.raster_fill_solid(mut canvas: Canvas, path: PathBuf, tf: Transform, rule: FillRule, color: u32, mut sc: RasterScratch)
```

Fills `path` transformed by `tf` with packed premultiplied solid color `color`.

<div class="ref-item" id="svg-raster_scratch_new"><a class="ref-name" href="#svg-raster_scratch_new">svg.raster_scratch_new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/svg/raster.blood#L242" target="_blank" rel="noopener" title="svg.raster_scratch_new on GitHub">pkg/svg/raster.blood ↗</a></div>

```blood sig
pub fn svg.raster_scratch_new(width: u64, height: u64) -> RasterScratch
```

<div class="ref-item" id="svg-render"><a class="ref-name" href="#svg-render">svg.render</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/svg/svg.blood#L1928" target="_blank" rel="noopener" title="svg.render on GitHub">pkg/svg/svg.blood ↗</a></div>

```blood sig
pub fn svg.render(data: [u8], width: u64, height: u64) -> Surface fails { Error }
```

Renders `data` onto a transparent background and returns tightly packed straight RGBA8 pixels.
Pass `width = 0` or `height = 0` to derive that dimension from the SVG's intrinsic size
or `viewBox` (preserving aspect ratio when only one side is specified). Fails with
`Error.LimitExceeded` when `data` exceeds 2,097,152 XML events or 4,194,304 attributes.

<div class="ref-item" id="svg-render_svg_into"><a class="ref-name" href="#svg-render_svg_into">svg.render_svg_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/svg/svg.blood#L1800" target="_blank" rel="noopener" title="svg.render_svg_into on GitHub">pkg/svg/svg.blood ↗</a></div>

```blood sig
pub fn svg.render_svg_into(data: [u8], vp: Viewport, bg_premul: u32, clear: bool, mut canvas: Canvas, mut ctx: Context)
```

Renders an SVG byte slice into `canvas` (clearing it to `bg_premul` when `clear` is set).
Because this entry point cannot fail, exceeding the per-document XML limit (2,097,152 events
or 4,194,304 attributes) stops scanning, skips definition indexing (disabling gradients and
`<use>`), and renders only the scanned prefix. Use `render` or `render_with_background` to fail
with `Error.LimitExceeded` instead.

<div class="ref-item" id="svg-render_with_background"><a class="ref-name" href="#svg-render_with_background">svg.render_with_background</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/svg/svg.blood#L1935" target="_blank" rel="noopener" title="svg.render_with_background on GitHub">pkg/svg/svg.blood ↗</a></div>

```blood sig
pub fn svg.render_with_background(data: [u8], width: u64, height: u64, bg: Rgba8) -> Surface fails { Error }
```

Renders `data` composited over `bg` and returns tightly packed straight RGBA8 pixels.
Fails with `Error.LimitExceeded` when `data` exceeds 2,097,152 XML events or
4,194,304 attributes.

<div class="ref-item" id="svg-rgba"><a class="ref-name" href="#svg-rgba">svg.rgba</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/svg/color.blood#L13" target="_blank" rel="noopener" title="svg.rgba on GitHub">pkg/svg/color.blood ↗</a></div>

```blood sig
pub fn svg.rgba(r: u8, g: u8, b: u8, a: u8) -> Rgba8
```

<div class="ref-item" id="svg-rgba_black"><a class="ref-name" href="#svg-rgba_black">svg.rgba_black</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/svg/color.blood#L15" target="_blank" rel="noopener" title="svg.rgba_black on GitHub">pkg/svg/color.blood ↗</a></div>

```blood sig
pub fn svg.rgba_black() -> Rgba8
```

<div class="ref-item" id="svg-rgba_transparent"><a class="ref-name" href="#svg-rgba_transparent">svg.rgba_transparent</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/svg/color.blood#L16" target="_blank" rel="noopener" title="svg.rgba_transparent on GitHub">pkg/svg/color.blood ↗</a></div>

```blood sig
pub fn svg.rgba_transparent() -> Rgba8
```

<div class="ref-item" id="svg-span_empty"><a class="ref-name" href="#svg-span_empty">svg.span_empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/svg/parse.blood#L17" target="_blank" rel="noopener" title="svg.span_empty on GitHub">pkg/svg/parse.blood ↗</a></div>

```blood sig
pub fn svg.span_empty() -> Span
```

<div class="ref-item" id="svg-stroke_scratch_new"><a class="ref-name" href="#svg-stroke_scratch_new">svg.stroke_scratch_new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/svg/stroke.blood#L43" target="_blank" rel="noopener" title="svg.stroke_scratch_new on GitHub">pkg/svg/stroke.blood ↗</a></div>

```blood sig
pub fn svg.stroke_scratch_new() -> StrokeScratch
```

<div class="ref-item" id="svg-svg_context_new"><a class="ref-name" href="#svg-svg_context_new">svg.svg_context_new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/svg/svg.blood#L178" target="_blank" rel="noopener" title="svg.svg_context_new on GitHub">pkg/svg/svg.blood ↗</a></div>

```blood sig
pub fn svg.svg_context_new() -> Context
```

<div class="ref-item" id="svg-tf_identity"><a class="ref-name" href="#svg-tf_identity">svg.tf_identity</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/svg/transform.blood#L21" target="_blank" rel="noopener" title="svg.tf_identity on GitHub">pkg/svg/transform.blood ↗</a></div>

```blood sig
pub fn svg.tf_identity() -> Transform
```

<div class="ref-item" id="svg-tf_mul"><a class="ref-name" href="#svg-tf_mul">svg.tf_mul</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/svg/transform.blood#L62" target="_blank" rel="noopener" title="svg.tf_mul on GitHub">pkg/svg/transform.blood ↗</a></div>

```blood sig
pub fn svg.tf_mul(o: Transform, i: Transform) -> Transform
```

Composes `outer * inner` (applies `inner` first, then `outer`).

<div class="ref-item" id="svg-tf_rotate_deg"><a class="ref-name" href="#svg-tf_rotate_deg">svg.tf_rotate_deg</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/svg/transform.blood#L33" target="_blank" rel="noopener" title="svg.tf_rotate_deg on GitHub">pkg/svg/transform.blood ↗</a></div>

```blood sig
pub fn svg.tf_rotate_deg(deg: f64) -> Transform
```

<div class="ref-item" id="svg-tf_scale"><a class="ref-name" href="#svg-tf_scale">svg.tf_scale</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/svg/transform.blood#L29" target="_blank" rel="noopener" title="svg.tf_scale on GitHub">pkg/svg/transform.blood ↗</a></div>

```blood sig
pub fn svg.tf_scale(sx: f64, sy: f64) -> Transform
```

<div class="ref-item" id="svg-tf_skew_x_deg"><a class="ref-name" href="#svg-tf_skew_x_deg">svg.tf_skew_x_deg</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/svg/transform.blood#L50" target="_blank" rel="noopener" title="svg.tf_skew_x_deg on GitHub">pkg/svg/transform.blood ↗</a></div>

```blood sig
pub fn svg.tf_skew_x_deg(deg: f64) -> Transform
```

<div class="ref-item" id="svg-tf_skew_y_deg"><a class="ref-name" href="#svg-tf_skew_y_deg">svg.tf_skew_y_deg</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/svg/transform.blood#L55" target="_blank" rel="noopener" title="svg.tf_skew_y_deg on GitHub">pkg/svg/transform.blood ↗</a></div>

```blood sig
pub fn svg.tf_skew_y_deg(deg: f64) -> Transform
```

<div class="ref-item" id="svg-tf_translate"><a class="ref-name" href="#svg-tf_translate">svg.tf_translate</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/svg/transform.blood#L25" target="_blank" rel="noopener" title="svg.tf_translate on GitHub">pkg/svg/transform.blood ↗</a></div>

```blood sig
pub fn svg.tf_translate(tx: f64, ty: f64) -> Transform
```

<div class="ref-item" id="svg-validate_canvas_size"><a class="ref-name" href="#svg-validate_canvas_size">svg.validate_canvas_size</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/svg/raster.blood#L41" target="_blank" rel="noopener" title="svg.validate_canvas_size on GitHub">pkg/svg/raster.blood ↗</a></div>

```blood sig
pub fn svg.validate_canvas_size(width: u64, height: u64) -> u64 fails { Error }
```


## Trait implementations

<p class="ref-impls"><code id="svg-Eq_for_AttrDecodeScope">Eq for svg.AttrDecodeScope</code> <code id="svg-Eq_for_ClipRect">Eq for svg.ClipRect</code> <code id="svg-Eq_for_DefIndexMode">Eq for svg.DefIndexMode</code> <code id="svg-Eq_for_Error">Eq for svg.Error</code> <code id="svg-Eq_for_FillRule">Eq for svg.FillRule</code> <code id="svg-Eq_for_GradUnits">Eq for svg.GradUnits</code> <code id="svg-Eq_for_KeyCase">Eq for svg.KeyCase</code> <code id="svg-Eq_for_LineCap">Eq for svg.LineCap</code> <code id="svg-Eq_for_LineJoin">Eq for svg.LineJoin</code> <code id="svg-Eq_for_OverflowMode">Eq for svg.OverflowMode</code> <code id="svg-Eq_for_PaintRef">Eq for svg.PaintRef</code> <code id="svg-Eq_for_PathCmd">Eq for svg.PathCmd</code> <code id="svg-Eq_for_Rgba8">Eq for svg.Rgba8</code> <code id="svg-Eq_for_Span">Eq for svg.Span</code> <code id="svg-Eq_for_SpreadMethod">Eq for svg.SpreadMethod</code> <code id="svg-Eq_for_StrokePtKind">Eq for svg.StrokePtKind</code> <code id="svg-Eq_for_StylePriority">Eq for svg.StylePriority</code> <code id="svg-Eq_for_ViewportKind">Eq for svg.ViewportKind</code> <code id="svg-Eq_for_WalkDir">Eq for svg.WalkDir</code> <code id="svg-Show_for_Error">Show for svg.Error</code></p>


## Files

| File | Items |
|---|---|
| [pkg/svg/color.blood](https://github.com/anomalyco/blood/blob/v0.0.27/pkg/svg/color.blood) | 10 |
| [pkg/svg/gradient.blood](https://github.com/anomalyco/blood/blob/v0.0.27/pkg/svg/gradient.blood) | 9 |
| [pkg/svg/parse.blood](https://github.com/anomalyco/blood/blob/v0.0.27/pkg/svg/parse.blood) | 6 |
| [pkg/svg/path.blood](https://github.com/anomalyco/blood/blob/v0.0.27/pkg/svg/path.blood) | 18 |
| [pkg/svg/raster.blood](https://github.com/anomalyco/blood/blob/v0.0.27/pkg/svg/raster.blood) | 15 |
| [pkg/svg/stroke.blood](https://github.com/anomalyco/blood/blob/v0.0.27/pkg/svg/stroke.blood) | 6 |
| [pkg/svg/svg.blood](https://github.com/anomalyco/blood/blob/v0.0.27/pkg/svg/svg.blood) | 9 |
| [pkg/svg/transform.blood](https://github.com/anomalyco/blood/blob/v0.0.27/pkg/svg/transform.blood) | 14 |
