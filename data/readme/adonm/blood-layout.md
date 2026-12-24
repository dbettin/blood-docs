# blood-layout (`layout`)

Pure-[Blood](https://github.com/anomalyco/blood) (`caps: []`, zero `unsafe`, zero FFI) CSS **Box / Block / Inline IFC / Flexbox / CSS Grid / Table / Float / Positioned** flat-arena layout engine (`namespace layout`) built on [`adonm/blood-html`](https://github.com/adonm/blood-html) and [`adonm/blood-css`](https://github.com/adonm/blood-css).

## Features

- **Zero capabilities & zero `unsafe`** — `caps: []`, pure Blood, using `html`, `css`, and `std.url` with zero FFI.
- **Flat-Arena `DisplayDoc` Output** — lays out a parsed `html.Arena` and resolved `css.Tree` at any viewport width into a flat, deterministic `DisplayDoc` of positioned `BlockNode`s, wrapped `LineBox`es, `TextRun`s, `LinkHitBox`es, `InlineBgBox`es, `ImageMeta`, `FormControlMeta`, and `AnchorEntry` targets.
- **Block & Inline Formatting Contexts (BFC / IFC)** — supports vertical margin collapsing, `box-sizing: border-box`, `min-*`/`max-*` constraints, multi-run line wrapping, inline code/badge backgrounds, bidi/RTL overrides, list markers, and calibrated `FontMetricsSpec` measurement (`measure_text_width`, `measure_text_range_width`, `measure_runs_range_width`).
- **Flexbox & 2D CSS Grid** — supports `flex-direction`, `flex-wrap` (`nowrap`, `wrap`, `wrap-reverse`, `balance`, `balance-reverse`), `flex-flow`, `inline-flex`, `flex-grow`/`shrink` (including §9.7 sub-unit factors), `flex-basis` (`content`/`min-content`/`max-content`/`fit-content`/unclamped §9.2 base sizes), §4.5 automatic minimum sizes with axis-specific `overflow-x`/`overflow-y`, §4.1 abspos static position, stable `order` sorting, §9.4 multi-line row & column `align-content`/`wrap-reverse`/logical `start`/`end`, §9.8 stretched percentage-height & `position: relative` percentage `top`/`bottom` re-layout, vertical `writing-mode` axis mapping (Flexbox & Grid), `justify-content`, `align-items`/`self`/`content`, `row-gap`/`column-gap`/`gap`, SVG `viewBox` aspect-ratio flexing, plus 2D CSS Grid (`grid:` shorthand, `grid-template-columns`/`rows`, `repeat()`, `minmax()`, `fit-content()`, `fr` & indefinite sub-unit `fr`, `grid-template-areas`, `grid-auto-flow`, explicit/implicit track sizing, `max-height` clamping, stretched definite percentage-height re-layout, vertical `writing-mode: vertical-lr|vertical-rl`, and spanning).
- **Layout-Time CSS Math & Containment** — evaluates percentage-mixed `calc()`, `min()`, `max()`, `clamp()`, and `fit-content()` against containing-block dimensions across block, flex, and grid tracks, and supports CSS `contain` (`none`, `size`, `inline-size`, `layout`, `paint`, `content`, `strict`).
- **Per-Node Layout Cache & Cumulative Pixel-Grid Rounding** — internal Taffy-style 9-slot per-node measurement cache eliminates exponential re-layout on deeply nested flex/grid/table trees, while opt-in `round_display_doc` / `round_display_doc_scaled` / `DisplayDoc.round_layout` snaps viewport coordinates via cumulative edge differences (`round(x + w) - round(x)`) to eliminate 1px subpixel seams and drift.
- **Tables, Floats & Positioning** — supports `<table>`/`thead`/`tbody`/`tfoot`/`colspan`/`rowspan` with intrinsic column width distribution, `float: left|right` + `clear`, and `relative`/`absolute`/`fixed`/`sticky` positioning with containing-block resolution.
- **Shadow DOM, Forms, Images & SVG** — traverses open Shadow DOM roots with `<slot>` projection and fallback content, resolves `<base href>` and relative URLs via `std.url.Url`, sizes replaced images/SVGs/canvas/form controls, and marks interactive blocks.
- **Inspection, CSSOM Geometry & Query Helpers** — built-in `compute_element_boxes` (`ElementBoxMetrics` with `x`/`y`/`width`/`height`, `offset_*`, `client_*`, and `scroll_*` indexed by `html.NodeId.index()`), plus `hit_test_link`, `anchor_rect`, `anchor_y`, `image_urls`, `find_matches`, `dump_text`, and `dump_json`.

## Installation

Add `layout` to your Blood package (targets Blood `v0.0.19`):

```sh
blood pkg add --name layout github:adonm/blood-layout@v0.4.0
```

Or add the dependency directly in `package.blood` and run `blood pkg lock`:

```blood
Package {
    name: "app"
    deps: [
        Dep {
            name: "html"
            source: .Git {
                url: "https://github.com/adonm/blood-html.git"
                tag: "v0.2.0"
            }
        }
        Dep {
            name: "css"
            source: .Git {
                url: "https://github.com/adonm/blood-css.git"
                tag: "v0.2.1"
            }
        }
        Dep {
            name: "layout"
            source: .Git {
                url: "https://github.com/adonm/blood-layout.git"
                tag: "v0.4.0"
            }
        }
    ]
}
```

## Quickstart

### Build a `DisplayDoc` from HTML and CSS

```blood
let markup = """
    <html><head><title>Layout Demo</title></head><body>
        <h1 id="intro">Introduction</h1>
        <p>Read <a href="/docs/guide.html">the guide</a>.</p>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px;">
            <p>Column A</p>
            <p>Column B</p>
        </div>
    </body></html>
"""

let url = std.url.parse("https://example.org/index.html")?
let dom = html.parse_html(markup)
let styles = css.resolve_styles(dom, css.Palette.dark())
let doc = layout.build_display_doc(dom, styles, url, 800.0)

let intro_y = doc.anchor_y("intro")
let text_view = doc.dump_text()
let json_view = doc.dump_json()
```

### Compute CSSOM `ElementBoxMetrics` per DOM element

```blood
let boxes = layout.compute_element_boxes(dom, styles, 800.0, 600.0)
if dom.get_element_by_id("intro") is .Some(id) {
    if boxes[id.index()] is .Some(m) {
        // m.x, m.y, m.width, m.height
        // m.offset_left, m.offset_top, m.offset_width, m.offset_height
        // m.client_left, m.client_top, m.client_width, m.client_height
        // m.scroll_width, m.scroll_height
    }
}
```

### Calibrate layout with custom font metrics

```blood
let metrics = layout.FontMetricsSpec {
    char_width_ratio: 0.56
    ascent_ratio: 0.90
    descent_ratio: 0.25
    leading_ratio: 0.15
}
let doc = layout.build_display_doc_with_metrics(dom, styles, url, 1024.0, metrics)
```

## Public API (`namespace layout`)

| Category | Symbols |
|---|---|
| **Entry Points** | `build_display_doc`, `build_display_doc_with_metrics`, `compute_element_boxes`, `round_display_doc`, `round_display_doc_scaled` |
| **Document & Queries** | `DisplayDoc`, `DisplayDoc.round_layout`, `DisplayDoc.image_urls`, `DisplayDoc.anchor_rect`, `DisplayDoc.anchor_y`, `DisplayDoc.hit_test_link`, `DisplayDoc.find_matches`, `DisplayDoc.dump_text`, `DisplayDoc.dump_json`, `FindMatch`, `ElementBoxMetrics` |
| **Layout Tree & Geometry** | `BlockId`, `BlockId.index`, `BlockNode`, `BlockKind`, `Rect`, `LineBox`, `TextRun`, `InlineLink`, `LinkSummary`, `LinkHitBox`, `InlineBgBox`, `AnchorEntry`, `ImageMeta`, `FormControlMeta` |
| **Text Measurement** | `FontMetricsSpec`, `TextMeasureStyle`, `measure_text_width`, `measure_text_range_width`, `measure_runs_range_width` |

## Development

```sh
blood pkg lock
blood pkg fetch
blood check --all-errors
blood lint layout
blood test
```

## License

Apache License 2.0 — see [LICENSE](LICENSE).
