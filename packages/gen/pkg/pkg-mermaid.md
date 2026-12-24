---
title: mermaid
description: Mermaid diagrams, laid out and exported as SVG. 102 public items.
---

```sh
blood pkg add mermaid
```

This page has the README from [pkg/mermaid](https://github.com/anomalyco/blood/tree/v0.0.21/pkg/mermaid) at v0.0.21, then [every public item](#api). Its code samples are upstream's and weren't compiled for this site.

Pure-Blood, zero-FFI Mermaid diagram parser, Sugiyama layered layout engine, engine-neutral `Scene` IR, and static SVG 1.1 exporter in `namespace mermaid`. The package uses `caps: []` and contains zero `unsafe` and zero FFI.

## Dependencies and capabilities

- Depends on `pkg/color` and `pkg/xml`, both of which also use `caps: []`.
- Does not depend on `pkg/ui`; a `pkg/ui` adapter is planned as a separate package. `pkg/ui` declares native OS FFI, so importing it requires `allow_ffi: true`, as `pkg/ui/web` does. Keeping `pkg/mermaid` at `caps: []` lets CLI tools, TUI renderers, and `pkg/verify` use it without linking AppKit, Metal, wgpu, or D3D12.

## Supported scope (flowcharts)

- Directions: `TD`, `TB`, `BT`, `LR`, and `RL`.
- All 14 classic bracket shapes.
- Solid, dotted, thick, and invisible edges with normal, circle, and cross arrowheads.
- Pipe edge labels and inline edge labels, chained edges, and `&` groups.
- Nested `subgraph ... end` containers, subgraph-to-subgraph/node edges and styling, and `direction` statements (inner `direction` applies to isolated subgraphs; subgraphs with crossing edges inherit the enclosing direction).
- `classDef` (including comma-separated names and `default`), `class`, `:::`, and `style` statements (for both nodes and subgraphs).
- `%%` comments, `%%{...}%%` directives, and YAML front matter `title:`.
- Safe ignoring of `click`, `linkStyle`, `accTitle:`, `accDescr:`, and multi-line `accDescr { ... }` blocks.
- Sugiyama layered layout: iterative DFS cycle breaking, Kahn longest-path ranking, dummy splitting, barycenter crossing minimization, isotonic coordinate assignment, and auto-turn.
- Port spreading, self-loops, and stroke cutting around edge labels and unrelated node boxes.
- Ear-clip triangulation with `TRI_SHARP_*` interior-edge bits.
- Static SVG 1.1 export.

## Public API

- `parse`, `parse_with_limits`, `parse_flowchart`: parse source text into a `Diagram` or `Flowchart` with structured `Error` values and bounded `Limits`.
- `may_draw`: cheap source check for whether a streaming preview is ready to draw.
- `layout`, `layout_with`, `layout_flowchart`: lay out a flowchart into a `Scene` using a `Style` (and a caller-supplied `TextMeasure` via `layout_with` / `layout_flowchart`).
- `to_svg`, `to_svg_bare`, `render_svg`, `render_svg_bare`, `render_svg_with`: export a `Scene` as a standalone SVG document or a bare SVG fragment.
- `TextMeasure`, `HeadlessMeasure`: zero-FFI text measurement trait and deterministic headless implementation.
- `Style.dark`, `Style.light`: built-in dark and light palettes.
- `Scene`, `Error`, `Limits`: engine-neutral geometry IR, structured parse and layout errors, and resource bounds.

## pkg/ui adapter mapping

The planned adapter maps the `Scene` IR onto `pkg/ui` as follows:

- `TextMeasure` maps to `ui.engine.HostText.line` and `wrap`. `HeadlessMeasure` matches `HostText.headless()` at `7.8` pt per scalar for 13 pt text.
- `color.Rgba` maps to `ui.Color`, with identical linear sRGB `{ r, g, b, a }` `f32` fields.
- `Fill.Rect` maps to `ui.View.zstack_box` plus `ui.Style` with `corners: ui.CornerShape.{Rounded, Capsule, Circle, Sharp}`.
- `Fill.Tris` and `Scene.tris` map to `ui.View.tris` with `ui.engine.tri_solid`, `ui.engine.NO_CLIP`, and `sharp_bits` matching `ui.engine.TRI_SHARP_AB` (8), `TRI_SHARP_BC` (16), and `TRI_SHARP_CA` (32).
- `Stroke` maps to chunked `ui.View.canvas` (`<= ui.canvas.CTX_STROKES = 256` strokes per box) calling `ui.canvas.Ctx.{line, quad_bezier, arc}` with `ui.canvas.StrokeStyle`, `ui.CAP_ROUND`, and `ui.CAP_DASH`.
- `Label` maps to `ui.View.text_box` with `ui.Font` (`size_pt`, `align: ui.TextAlign.{Left, Center, Right}`).

`pkg/ui` uses the fixed pass order `quads -> tris -> images -> strokes -> glyphs`. When building a `Scene`, `pkg/mermaid` cuts edge strokes around label rectangles and unrelated node boxes.

## Resource limits

`Limits.clamped` clamps each configured bound into `1..=ceiling`.

| Resource | Default | Ceiling |
| --- | --- | --- |
| Input bytes | 262,144 (256 KiB) | 1,048,576 (1 MiB) |
| Nodes | 400 | 1,500 |
| Edges | 1,500 | 4,000 |
| Subgraphs | 200 | 400 |
| Subgraph depth | 8 | 32 |
| Virtual dummy nodes | 3,000 | 3,000 (fixed layout cap) |
| Edge `minlen` | 1 | 8 (clamped per edge) |
| Label size / lines | 4,096 B / 64 lines | Fixed per-label cap |
| Total label budget | 262,144 B / 8,000 lines | Fixed cumulative cap |
| `classDef` / classes per node | 256 / 32 | Fixed cap |
| Class name / total class bytes | 256 B / 262,144 B | Fixed per-name and cumulative cap |
| Canvas dimension | 1,000,000 pt | Fixed width and height cap |

## Non-goals

- `%%{init: ...}%%` cannot raise resource limits.
- No `click` URL execution. `click` and `linkStyle` are ignored safely.
- No active content: the exporter never emits `<script>`, `<foreignObject>`, inline CSS `style`, event handler attributes, or URL-bearing SVG attributes such as `href`, `xlink:href`, or `url(...)` references (user text inside `<text>` is XML-escaped).
- No native UI or FFI dependency in this package. UI rendering belongs in the planned `pkg/ui` adapter.

## Limitations

- Only flowcharts (`flowchart`, `flowchart-v2`, and `graph` headers) parse. Other diagram kinds, such as `sequenceDiagram`, `stateDiagram-v2`, `classDiagram`, and `erDiagram`, fail with `Error.UnsupportedDiagram`, and `may_draw` returns `false` for them.
- No streaming scene caches; each `layout` call lays out the whole diagram.
- No Unicode or ANSI terminal cell output; `Scene` and SVG are the only outputs.

## API

Generated with `blood map` and `blood show` from blood 0.0.21. Parameters borrow unless the signature says `mut` or `move`.

| File | Items |
|---|---|
| [pkg/mermaid/layout.blood](#pkg-mermaid-layout-blood) | 0 |
| [pkg/mermaid/measure.blood](#pkg-mermaid-measure-blood) | 0 |
| [pkg/mermaid/mermaid.blood](#pkg-mermaid-mermaid-blood) | 12 |
| [pkg/mermaid/types.blood](#pkg-mermaid-types-blood) | 90 |

## pkg/mermaid/layout.blood

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="mermaid-Eq_for_LayPavBlock">Eq for mermaid.LayPavBlock</code> <code id="mermaid-Eq_for_LayVNode">Eq for mermaid.LayVNode</code></p>


## pkg/mermaid/measure.blood

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="mermaid-TextMeasure_for_HeadlessMeasure">TextMeasure for mermaid.HeadlessMeasure</code></p>


## pkg/mermaid/mermaid.blood

<p class="ref-kind">Functions</p>

<div class="ref-item" id="mermaid-layout"><a class="ref-name" href="#mermaid-layout">mermaid.layout</a></div>

```blood sig
pub fn layout(diagram: Diagram, style: Style) -> Scene fails { Error }
```

Lays out `diagram` using the deterministic `HeadlessMeasure` text estimator.

<div class="ref-item" id="mermaid-layout_flowchart"><a class="ref-name" href="#mermaid-layout_flowchart">mermaid.layout_flowchart</a></div>

```blood sig
pub fn layout_flowchart<M: TextMeasure>(chart: Flowchart, style: Style, m: M) -> Scene fails { Error }
```

Lays out a parsed `Flowchart` into a vector `Scene` using `m`.

<div class="ref-item" id="mermaid-layout_with"><a class="ref-name" href="#mermaid-layout_with">mermaid.layout_with</a></div>

```blood sig
pub fn layout_with<M: TextMeasure>(diagram: Diagram, style: Style, m: M) -> Scene fails { Error }
```

Lays out `diagram` using a caller-supplied `TextMeasure` implementation.

<div class="ref-item" id="mermaid-may_draw"><a class="ref-name" href="#mermaid-may_draw">mermaid.may_draw</a></div>

```blood sig
pub fn may_draw(src: str) -> bool
```

Returns true when `src` is empty/comments-only or begins with a supported diagram header.
Streaming callers use this to suppress flashing raw source while an open fence arrives.

<div class="ref-item" id="mermaid-parse"><a class="ref-name" href="#mermaid-parse">mermaid.parse</a></div>

```blood sig
pub fn parse(src: str) -> Diagram fails { Error }
```

Parses `src` with default resource limits.

<div class="ref-item" id="mermaid-parse_flowchart"><a class="ref-name" href="#mermaid-parse_flowchart">mermaid.parse_flowchart</a></div>

```blood sig
pub fn parse_flowchart(src: str, limits: Limits) -> Flowchart fails { Error }
```

Parses a Mermaid `flowchart` or `graph` diagram enforcing `limits`.

<div class="ref-item" id="mermaid-parse_with_limits"><a class="ref-name" href="#mermaid-parse_with_limits">mermaid.parse_with_limits</a></div>

```blood sig
pub fn parse_with_limits(src: str, limits: Limits) -> Diagram fails { Error }
```

Parses `src` enforcing `limits` (clamped to package ceilings).

<div class="ref-item" id="mermaid-render_svg"><a class="ref-name" href="#mermaid-render_svg">mermaid.render_svg</a></div>

```blood sig
pub fn render_svg(src: str, style: Style) -> str fails { Error }
```

Parses, lays out with `HeadlessMeasure`, and renders `src` to standalone static SVG 1.1.

<div class="ref-item" id="mermaid-render_svg_bare"><a class="ref-name" href="#mermaid-render_svg_bare">mermaid.render_svg_bare</a></div>

```blood sig
pub fn render_svg_bare(src: str, style: Style) -> str fails { Error }
```

Parses, lays out with `HeadlessMeasure`, and renders `src` to a bare static `<svg>`.

<div class="ref-item" id="mermaid-render_svg_with"><a class="ref-name" href="#mermaid-render_svg_with">mermaid.render_svg_with</a></div>

```blood sig
pub fn render_svg_with<M: TextMeasure>(src: str, style: Style, m: M, standalone: bool) -> str fails { Error }
```

Parses, lays out with `m`, and renders `src` to static SVG 1.1.

<div class="ref-item" id="mermaid-to_svg"><a class="ref-name" href="#mermaid-to_svg">mermaid.to_svg</a></div>

```blood sig
pub fn to_svg(scene: Scene, style: Style) -> str
```

Serializes `scene` as a standalone static SVG 1.1 document (no scripts or foreignObject).

<div class="ref-item" id="mermaid-to_svg_bare"><a class="ref-name" href="#mermaid-to_svg_bare">mermaid.to_svg_bare</a></div>

```blood sig
pub fn to_svg_bare(scene: Scene, style: Style) -> str
```

Serializes `scene` as a bare static `<svg>` fragment without background rect or XML wrapper.


## pkg/mermaid/types.blood

<p class="ref-kind">Traits</p>

<div class="ref-item" id="mermaid-TextMeasure"><a class="ref-name" href="#mermaid-TextMeasure">mermaid.TextMeasure</a></div>

```blood sig
pub trait TextMeasure
```

Pure text-measurement seam injected into layout (zero FFI).
A UI adapter can supply host text measurements through these two methods.

<p class="ref-kind">Structs</p>

<div class="ref-item" id="mermaid-ClassDef"><a class="ref-name" href="#mermaid-ClassDef">mermaid.ClassDef</a></div>

```blood sig
pub struct ClassDef { id: ClassId, name: str, style: NodeStyle }
```

Named style class registered via `classDef`.

<div class="ref-item" id="mermaid-ClassId"><a class="ref-name" href="#mermaid-ClassId">mermaid.ClassId</a></div>

```blood sig
pub struct ClassId
```

Dense typed index into `Flowchart.classes`.

<div class="ref-item" id="mermaid-EdgeId"><a class="ref-name" href="#mermaid-EdgeId">mermaid.EdgeId</a></div>

```blood sig
pub struct EdgeId
```

Dense typed index into `Flowchart.edges`.

<div class="ref-item" id="mermaid-Flowchart"><a class="ref-name" href="#mermaid-Flowchart">mermaid.Flowchart</a></div>

```blood sig
pub struct Flowchart { dir: Dir, title: std.Option<str>, nodes: std.arena.Arena<NodeId, FlowNode>, edges: std.arena.Arena<EdgeId, FlowEdge>, subgraphs: std.arena.Arena<SubgraphId, Subgraph>, classes: std.arena.Arena<ClassId, ClassDef> }
```

Parsed Mermaid flowchart AST backed by typed dense arenas.

<div class="ref-item" id="mermaid-FlowEdge"><a class="ref-name" href="#mermaid-FlowEdge">mermaid.FlowEdge</a></div>

```blood sig
pub struct FlowEdge { id: EdgeId, from: NodeId, to: NodeId, from_subgraph: std.Option<SubgraphId>, to_subgraph: std.Option<SubgraphId>, line: EdgeLine, head_from: ArrowHead, head_to: ArrowHead, label: std.Option<str>, minlen: u8 }
```

One directed or undirected edge in a parsed flowchart.

- `from_subgraph: std.Option<SubgraphId>`: When set, the edge originates on the border of this subgraph instead of `from`.
- `to_subgraph: std.Option<SubgraphId>`: When set, the edge terminates on the border of this subgraph instead of `to`.
- `minlen: u8`: Minimum rank separation clamped to `1..=MAX_MINLEN`.

<div class="ref-item" id="mermaid-FlowNode"><a class="ref-name" href="#mermaid-FlowNode">mermaid.FlowNode</a></div>

```blood sig
pub struct FlowNode { id: NodeId, key: str, label: str, shape: NodeShape, declared: bool, subgraph: std.Option<SubgraphId>, classes: std.Vec<str>, style: NodeStyle }
```

One node in a parsed flowchart.

- `label: str`: Normalized display label (lines separated by `'\n'`).
- `declared: bool`: True once an explicit bracketed shape/label declaration was parsed for this node.

<div class="ref-item" id="mermaid-FontSpec"><a class="ref-name" href="#mermaid-FontSpec">mermaid.FontSpec</a></div>

```blood sig
pub struct FontSpec { size_pt: f32, weight: u16, mono: bool, italic: bool }
```

Font request passed to `TextMeasure`.

<div class="ref-item" id="mermaid-HeadlessMeasure"><a class="ref-name" href="#mermaid-HeadlessMeasure">mermaid.HeadlessMeasure</a></div>

```blood sig
pub struct HeadlessMeasure { char_width_ratio: f32, line_height_ratio: f32 }
```

Deterministic headless text measurer matching `ui.engine.HostText.headless()`
(`0.6 * 13.0 = 7.8` pt per Unicode scalar at 13 pt).

<div class="ref-item" id="mermaid-Label"><a class="ref-name" href="#mermaid-Label">mermaid.Label</a></div>

```blood sig
pub struct Label { key: u64, text: str, x: f32, y: f32, w: f32, h: f32, font: FontSpec, align: TextAlign, color: color.Rgba, group: u32, is_edge_label: bool }
```

One positioned single-line text label in a `Scene`.

- `key: u64`: Stable 64-bit key derived from semantic piece identity (`std.hash.xxh64`).

<div class="ref-item" id="mermaid-LayoutEdge"><a class="ref-name" href="#mermaid-LayoutEdge">mermaid.LayoutEdge</a></div>

```blood sig
pub struct LayoutEdge { id: EdgeId, from: NodeId, to: NodeId, from_subgraph: std.Option<SubgraphId>, to_subgraph: std.Option<SubgraphId>, line: EdgeLine, head_from: ArrowHead, head_to: ArrowHead, reversed: bool, self_loop: bool, waypoints: std.Vec<Pt>, label_rect: std.Option<Rect>, label_lines: std.Vec<str> }
```

Semantic geometry record for one routed edge (waypoints follow original `from -> to` direction).

<div class="ref-item" id="mermaid-LayoutNode"><a class="ref-name" href="#mermaid-LayoutNode">mermaid.LayoutNode</a></div>

```blood sig
pub struct LayoutNode { id: NodeId, key: str, shape: NodeShape, rect: Rect, lines: std.Vec<str>, style: NodeStyle, rank: u32, order: u32 }
```

Semantic geometry record for one laid-out node.

<div class="ref-item" id="mermaid-LayoutSubgraph"><a class="ref-name" href="#mermaid-LayoutSubgraph">mermaid.LayoutSubgraph</a></div>

```blood sig
pub struct LayoutSubgraph { id: SubgraphId, key: str, title: str, title_lines: std.Vec<str>, parent: std.Option<SubgraphId>, rect: Rect, title_rect: Rect, style: NodeStyle }
```

Semantic geometry record for one laid-out subgraph container.

<div class="ref-item" id="mermaid-Limits"><a class="ref-name" href="#mermaid-Limits">mermaid.Limits</a></div>

```blood sig
pub struct Limits { max_input_bytes: u64, max_nodes: u32, max_edges: u32, max_subgraphs: u32, max_depth: u32 }
```

Resource bounds enforced while parsing and laying out untrusted input.
`%%{init: ...}%%` directives cannot raise these bounds.

<div class="ref-item" id="mermaid-NodeId"><a class="ref-name" href="#mermaid-NodeId">mermaid.NodeId</a></div>

```blood sig
pub struct NodeId
```

Dense typed index into `Flowchart.nodes`.

<div class="ref-item" id="mermaid-NodeStyle"><a class="ref-name" href="#mermaid-NodeStyle">mermaid.NodeStyle</a></div>

```blood sig
pub struct NodeStyle { fill: std.Option<color.Rgba>, stroke: std.Option<color.Rgba>, text_color: std.Option<color.Rgba>, stroke_width: std.Option<f32>, dashed: std.Option<bool> }
```

Optional per-node style overrides parsed from `classDef` or `style` statements.

<div class="ref-item" id="mermaid-Pt"><a class="ref-name" href="#mermaid-Pt">mermaid.Pt</a></div>

```blood sig
pub struct Pt { x: f32, y: f32 }
```

2D point in unscaled layout points (origin at top-left, +y downward).

<div class="ref-item" id="mermaid-Rect"><a class="ref-name" href="#mermaid-Rect">mermaid.Rect</a></div>

```blood sig
pub struct Rect { x: f32, y: f32, w: f32, h: f32 }
```

Axis-aligned rectangle in unscaled layout points.

<div class="ref-item" id="mermaid-Scene"><a class="ref-name" href="#mermaid-Scene">mermaid.Scene</a></div>

```blood sig
pub struct Scene { kind: DiagramKind, dir: Dir, turned: bool, title: std.Option<str>, width: f32, height: f32, fit_scale: f32, nodes: std.Vec<LayoutNode>, edges: std.Vec<LayoutEdge>, subgraphs: std.Vec<LayoutSubgraph>, fills: std.Vec<Fill>, tris: std.Vec<SceneTri>, strokes: std.Vec<Stroke>, labels: std.Vec<Label> }
```

Engine-neutral laid-out vector scene in unscaled layout points (origin at `0, 0`).

<div class="ref-item" id="mermaid-SceneTri"><a class="ref-name" href="#mermaid-SceneTri">mermaid.SceneTri</a></div>

```blood sig
pub struct SceneTri { a: Pt, b: Pt, c: Pt, sharp_bits: u32 }
```

One triangulated fill piece with `TRI_SHARP_*` interior-edge bits matching `ui.engine.TriInst`.

<div class="ref-item" id="mermaid-Stroke"><a class="ref-name" href="#mermaid-Stroke">mermaid.Stroke</a></div>

```blood sig
pub struct Stroke { p0: Pt, ctrl: Pt, p1: Pt, color: color.Rgba, width: f32, dash_period: f32, dash_duty: f32, group: u32, kind: StrokeKind, round_cap: bool, layer: u8 }
```

One vector stroke command.
For `Line`: `p0 -> p1`. For `QuadBezier`: `p0` through `ctrl` to `p1`.
For `Arc`: `p0 = (cx, cy)`, `ctrl = (a0_rad, a1_rad)`, `p1 = (radius, 0.0)`.

<div class="ref-item" id="mermaid-Style"><a class="ref-name" href="#mermaid-Style">mermaid.Style</a></div>

```blood sig
pub struct Style { text: color.Rgba, muted: color.Rgba, surface: color.Rgba, surface_border: color.Rgba, node_fill: color.Rgba, node_border: color.Rgba, line: color.Rgba, cluster_fill: color.Rgba, cluster_border: color.Rgba, label_bg: color.Rgba, font_pt: f32, edge_font_pt: f32, title_font_pt: f32, max_width: f32, min_scale: f32, auto_turn: bool, padding: f32, node_spacing: f32, rank_spacing: f32, node_pad_x: f32, node_pad_y: f32, min_node_w: f32, min_node_h: f32, wrap_width: f32, stroke_width: f32, thick_stroke_width: f32, limits: Limits }
```

Semantic theme palette (linear sRGB `color.Rgba`, matching `ui.Color` layout) and layout tuning.

- `max_width: f32`: Target available width in points; `0.0` disables auto-turn and width shrinking.
- `min_scale: f32`: Minimum inline fit scale (`0.78`).
- `auto_turn: bool`: When true, `LR`/`RL` layouts wider than `max_width / min_scale` retry `TD`/`BT`.

<div class="ref-item" id="mermaid-Subgraph"><a class="ref-name" href="#mermaid-Subgraph">mermaid.Subgraph</a></div>

```blood sig
pub struct Subgraph { id: SubgraphId, key: str, title: str, parent: std.Option<SubgraphId>, dir: std.Option<Dir>, classes: std.Vec<str>, style: NodeStyle }
```

One `subgraph ... end` container in a parsed flowchart.

<div class="ref-item" id="mermaid-SubgraphId"><a class="ref-name" href="#mermaid-SubgraphId">mermaid.SubgraphId</a></div>

```blood sig
pub struct SubgraphId
```

Dense typed index into `Flowchart.subgraphs`.

<div class="ref-item" id="mermaid-TextBox"><a class="ref-name" href="#mermaid-TextBox">mermaid.TextBox</a></div>

```blood sig
pub struct TextBox { w: f32, h: f32, wrapped: bool }
```

Measured bounding box of a single or wrapped text run in points.

<p class="ref-kind">Enums</p>

<div class="ref-item" id="mermaid-ArrowHead"><a class="ref-name" href="#mermaid-ArrowHead">mermaid.ArrowHead</a></div>

```blood sig
pub enum ArrowHead { None, Normal, Circle, Cross }
```

Endpoint marker drawn on a flowchart edge.

<div class="ref-item" id="mermaid-CornerKind"><a class="ref-name" href="#mermaid-CornerKind">mermaid.CornerKind</a></div>

```blood sig
pub enum CornerKind { Rounded, Capsule, Circle, Sharp }
```

Corner geometry hint on `Fill.Rect`, mirroring `pkg/ui`'s rounded/capsule/circle/sharp quads.

<div class="ref-item" id="mermaid-Diagram"><a class="ref-name" href="#mermaid-Diagram">mermaid.Diagram</a></div>

```blood sig
pub enum Diagram { Flowchart (Flowchart) }
```

Top-level parsed diagram.

<div class="ref-item" id="mermaid-DiagramKind"><a class="ref-name" href="#mermaid-DiagramKind">mermaid.DiagramKind</a></div>

```blood sig
pub enum DiagramKind { Flowchart }
```

Supported Mermaid diagram kinds (extensible for sequence, state, class, and ER).

<div class="ref-item" id="mermaid-Dir"><a class="ref-name" href="#mermaid-Dir">mermaid.Dir</a></div>

```blood sig
pub enum Dir { Down, Up, Right, Left }
```

Primary flow axis of a flowchart (`TD`/`TB` -> `Down`, `BT` -> `Up`, `LR` -> `Right`, `RL` -> `Left`).

<div class="ref-item" id="mermaid-EdgeLine"><a class="ref-name" href="#mermaid-EdgeLine">mermaid.EdgeLine</a></div>

```blood sig
pub enum EdgeLine { Solid, Dotted, Thick, Invisible }
```

Visual stroke pattern for a flowchart edge.

<div class="ref-item" id="mermaid-Error"><a class="ref-name" href="#mermaid-Error">mermaid.Error</a></div>

```blood sig
pub enum Error { Empty, UnsupportedDiagram { header: str, line: u32, col: u32 }, Syntax { line: u32, col: u32, message: str }, LimitExceeded { kind: LimitKind, limit: u64, line: u32, col: u32 } }
```

Structured parse or layout error (all line/column coordinates are 1-based).

<div class="ref-item" id="mermaid-Fill"><a class="ref-name" href="#mermaid-Fill">mermaid.Fill</a></div>

```blood sig
pub enum Fill { Rect { x: f32, y: f32, w: f32, h: f32, radius: f32, corners: CornerKind, color: color.Rgba, layer: u8 }, Tris { from: u32, len: u32, color: color.Rgba, layer: u8 } }
```

Filled shape command in a `Scene` (layer: 0 = cluster/frame, 1 = edge, 2 = node, 3 = overlay).

<div class="ref-item" id="mermaid-LimitKind"><a class="ref-name" href="#mermaid-LimitKind">mermaid.LimitKind</a></div>

```blood sig
pub enum LimitKind { InputBytes, Nodes, Edges, Subgraphs, Depth, Dummies, Labels, Classes, Canvas }
```

Identifies which resource cap rejected a diagram.

<div class="ref-item" id="mermaid-NodeShape"><a class="ref-name" href="#mermaid-NodeShape">mermaid.NodeShape</a></div>

```blood sig
pub enum NodeShape { Rect, Rounded, Stadium, Subroutine, Cylinder, Circle, DoubleCircle, Asymmetric, Diamond, Hexagon, Parallelogram, ParallelogramAlt, Trapezoid, TrapezoidAlt }
```

Classic Mermaid bracketed flowchart node shapes.

<div class="ref-item" id="mermaid-StrokeKind"><a class="ref-name" href="#mermaid-StrokeKind">mermaid.StrokeKind</a></div>

```blood sig
pub enum StrokeKind { Line, QuadBezier, Arc }
```

Analytic SDF stroke kind matching `ui.engine.StrokeInst` (`Line`, `QuadBezier`, `Arc`).

<div class="ref-item" id="mermaid-TextAlign"><a class="ref-name" href="#mermaid-TextAlign">mermaid.TextAlign</a></div>

```blood sig
pub enum TextAlign { Left, Center, Right }
```

Horizontal text alignment for a laid-out `Label`.

<p class="ref-kind">Constants</p>

<div class="ref-item" id="mermaid-DEFAULT_MAX_DEPTH"><a class="ref-name" href="#mermaid-DEFAULT_MAX_DEPTH">mermaid.DEFAULT_MAX_DEPTH</a></div>

```blood sig
pub const DEFAULT_MAX_DEPTH: u32
```

Default cap on nested subgraph depth.

<div class="ref-item" id="mermaid-DEFAULT_MAX_EDGES"><a class="ref-name" href="#mermaid-DEFAULT_MAX_EDGES">mermaid.DEFAULT_MAX_EDGES</a></div>

```blood sig
pub const DEFAULT_MAX_EDGES: u32
```

Default cap on parsed edges per diagram.

<div class="ref-item" id="mermaid-DEFAULT_MAX_INPUT_BYTES"><a class="ref-name" href="#mermaid-DEFAULT_MAX_INPUT_BYTES">mermaid.DEFAULT_MAX_INPUT_BYTES</a></div>

```blood sig
pub const DEFAULT_MAX_INPUT_BYTES: u64
```

Maximum default input size accepted by the parser (256 KiB).

<div class="ref-item" id="mermaid-DEFAULT_MAX_NODES"><a class="ref-name" href="#mermaid-DEFAULT_MAX_NODES">mermaid.DEFAULT_MAX_NODES</a></div>

```blood sig
pub const DEFAULT_MAX_NODES: u32
```

Default cap on parsed nodes per diagram.

<div class="ref-item" id="mermaid-DEFAULT_MAX_SUBGRAPHS"><a class="ref-name" href="#mermaid-DEFAULT_MAX_SUBGRAPHS">mermaid.DEFAULT_MAX_SUBGRAPHS</a></div>

```blood sig
pub const DEFAULT_MAX_SUBGRAPHS: u32
```

Default cap on parsed subgraphs per diagram.

<div class="ref-item" id="mermaid-MAX_CANVAS_DIM"><a class="ref-name" href="#mermaid-MAX_CANVAS_DIM">mermaid.MAX_CANVAS_DIM</a></div>

```blood sig
pub const MAX_CANVAS_DIM: f32
```

Maximum supported canvas width or height in layout points.

<div class="ref-item" id="mermaid-MAX_CLASS_DEFS"><a class="ref-name" href="#mermaid-MAX_CLASS_DEFS">mermaid.MAX_CLASS_DEFS</a></div>

```blood sig
pub const MAX_CLASS_DEFS: u32
```

Maximum `classDef` definitions per diagram.

<div class="ref-item" id="mermaid-MAX_CLASS_NAME_BYTES"><a class="ref-name" href="#mermaid-MAX_CLASS_NAME_BYTES">mermaid.MAX_CLASS_NAME_BYTES</a></div>

```blood sig
pub const MAX_CLASS_NAME_BYTES: u64
```

Maximum UTF-8 bytes permitted in a single class name identifier.

<div class="ref-item" id="mermaid-MAX_CLASSES_PER_NODE"><a class="ref-name" href="#mermaid-MAX_CLASSES_PER_NODE">mermaid.MAX_CLASSES_PER_NODE</a></div>

```blood sig
pub const MAX_CLASSES_PER_NODE: u32
```

Maximum distinct classes assigned to a single node or subgraph.

<div class="ref-item" id="mermaid-MAX_DEPTH_CEILING"><a class="ref-name" href="#mermaid-MAX_DEPTH_CEILING">mermaid.MAX_DEPTH_CEILING</a></div>

```blood sig
pub const MAX_DEPTH_CEILING: u32
```

Hard upper ceiling on `Limits.max_depth`.

<div class="ref-item" id="mermaid-MAX_DUMMIES"><a class="ref-name" href="#mermaid-MAX_DUMMIES">mermaid.MAX_DUMMIES</a></div>

```blood sig
pub const MAX_DUMMIES: u32
```

Maximum virtual dummy nodes created when splitting long edges across ranks.

<div class="ref-item" id="mermaid-MAX_EDGES_CEILING"><a class="ref-name" href="#mermaid-MAX_EDGES_CEILING">mermaid.MAX_EDGES_CEILING</a></div>

```blood sig
pub const MAX_EDGES_CEILING: u32
```

Hard upper ceiling on `Limits.max_edges`.

<div class="ref-item" id="mermaid-MAX_INPUT_BYTES_CEILING"><a class="ref-name" href="#mermaid-MAX_INPUT_BYTES_CEILING">mermaid.MAX_INPUT_BYTES_CEILING</a></div>

```blood sig
pub const MAX_INPUT_BYTES_CEILING: u64
```

Hard upper ceiling on `Limits.max_input_bytes` (1 MiB).

<div class="ref-item" id="mermaid-MAX_LABEL_BYTES"><a class="ref-name" href="#mermaid-MAX_LABEL_BYTES">mermaid.MAX_LABEL_BYTES</a></div>

```blood sig
pub const MAX_LABEL_BYTES: u64
```

Maximum UTF-8 bytes permitted in a single decoded label.

<div class="ref-item" id="mermaid-MAX_LABEL_LINES"><a class="ref-name" href="#mermaid-MAX_LABEL_LINES">mermaid.MAX_LABEL_LINES</a></div>

```blood sig
pub const MAX_LABEL_LINES: u64
```

Maximum lines permitted in a single label after line-break normalization or wrapping.

<div class="ref-item" id="mermaid-MAX_MINLEN"><a class="ref-name" href="#mermaid-MAX_MINLEN">mermaid.MAX_MINLEN</a></div>

```blood sig
pub const MAX_MINLEN: u8
```

Maximum rank span multiplier (`minlen`) parsed from extended edge arrows.

<div class="ref-item" id="mermaid-MAX_NODES_CEILING"><a class="ref-name" href="#mermaid-MAX_NODES_CEILING">mermaid.MAX_NODES_CEILING</a></div>

```blood sig
pub const MAX_NODES_CEILING: u32
```

Hard upper ceiling on `Limits.max_nodes`.

<div class="ref-item" id="mermaid-MAX_SUBGRAPHS_CEILING"><a class="ref-name" href="#mermaid-MAX_SUBGRAPHS_CEILING">mermaid.MAX_SUBGRAPHS_CEILING</a></div>

```blood sig
pub const MAX_SUBGRAPHS_CEILING: u32
```

Hard upper ceiling on `Limits.max_subgraphs`.

<div class="ref-item" id="mermaid-MAX_TOTAL_CLASS_BYTES"><a class="ref-name" href="#mermaid-MAX_TOTAL_CLASS_BYTES">mermaid.MAX_TOTAL_CLASS_BYTES</a></div>

```blood sig
pub const MAX_TOTAL_CLASS_BYTES: u64
```

Maximum cumulative UTF-8 bytes of class names stored across nodes, subgraphs, and class definitions.

<div class="ref-item" id="mermaid-MAX_TOTAL_LABEL_BYTES"><a class="ref-name" href="#mermaid-MAX_TOTAL_LABEL_BYTES">mermaid.MAX_TOTAL_LABEL_BYTES</a></div>

```blood sig
pub const MAX_TOTAL_LABEL_BYTES: u64
```

Maximum cumulative decoded label bytes stored across all nodes, edges, and subgraphs.

<div class="ref-item" id="mermaid-MAX_TOTAL_LABELS"><a class="ref-name" href="#mermaid-MAX_TOTAL_LABELS">mermaid.MAX_TOTAL_LABELS</a></div>

```blood sig
pub const MAX_TOTAL_LABELS: u64
```

Maximum cumulative label lines emitted across a diagram.

<div class="ref-item" id="mermaid-TRI_SHARP_AB"><a class="ref-name" href="#mermaid-TRI_SHARP_AB">mermaid.TRI_SHARP_AB</a></div>

```blood sig
pub const TRI_SHARP_AB: u32
```

Interior-edge flags on `SceneTri.sharp_bits`, matching `ui.engine.TRI_SHARP_*` verbatim so
adjacent triangulated fill pieces render with zero hairline seams.

<div class="ref-item" id="mermaid-TRI_SHARP_BC"><a class="ref-name" href="#mermaid-TRI_SHARP_BC">mermaid.TRI_SHARP_BC</a></div>

```blood sig
pub const TRI_SHARP_BC: u32
```

<div class="ref-item" id="mermaid-TRI_SHARP_CA"><a class="ref-name" href="#mermaid-TRI_SHARP_CA">mermaid.TRI_SHARP_CA</a></div>

```blood sig
pub const TRI_SHARP_CA: u32
```

<p class="ref-kind">Trait methods</p>

<div class="ref-item" id="mermaid-TextMeasure-measure_line"><a class="ref-name" href="#mermaid-TextMeasure-measure_line">mermaid.TextMeasure.measure_line</a></div>

```blood sig
fn mermaid.TextMeasure.measure_line(m: Self, text: str, font: FontSpec) -> TextBox
```

<div class="ref-item" id="mermaid-TextMeasure-measure_wrap"><a class="ref-name" href="#mermaid-TextMeasure-measure_wrap">mermaid.TextMeasure.measure_wrap</a></div>

```blood sig
fn mermaid.TextMeasure.measure_wrap(m: Self, text: str, font: FontSpec, max_w: f32) -> TextBox
```

<p class="ref-kind">Functions</p>

<div class="ref-item" id="mermaid-ClassId-index"><a class="ref-name" href="#mermaid-ClassId-index">mermaid.ClassId.index</a></div>

```blood sig
pub fn ClassId.index(id: ClassId) -> u64
```

<div class="ref-item" id="mermaid-ClassId-of"><a class="ref-name" href="#mermaid-ClassId-of">mermaid.ClassId.of</a></div>

```blood sig
pub fn ClassId.of(value: u64) -> ClassId
```

<div class="ref-item" id="mermaid-Diagram-kind"><a class="ref-name" href="#mermaid-Diagram-kind">mermaid.Diagram.kind</a></div>

```blood sig
pub fn Diagram.kind(d: Diagram) -> DiagramKind
```

Returns the kind tag of a parsed `Diagram`.

<div class="ref-item" id="mermaid-EdgeId-index"><a class="ref-name" href="#mermaid-EdgeId-index">mermaid.EdgeId.index</a></div>

```blood sig
pub fn EdgeId.index(id: EdgeId) -> u64
```

<div class="ref-item" id="mermaid-EdgeId-of"><a class="ref-name" href="#mermaid-EdgeId-of">mermaid.EdgeId.of</a></div>

```blood sig
pub fn EdgeId.of(value: u64) -> EdgeId
```

<div class="ref-item" id="mermaid-EdgeId-raw_u32"><a class="ref-name" href="#mermaid-EdgeId-raw_u32">mermaid.EdgeId.raw_u32</a></div>

```blood sig
pub fn EdgeId.raw_u32(id: EdgeId) -> u32
```

<div class="ref-item" id="mermaid-Error-col"><a class="ref-name" href="#mermaid-Error-col">mermaid.Error.col</a></div>

```blood sig
pub fn Error.col(e: Error) -> u32
```

Returns the 1-based source column associated with `e` (`1` for `Empty`).

<div class="ref-item" id="mermaid-Error-is_recoverable"><a class="ref-name" href="#mermaid-Error-is_recoverable">mermaid.Error.is_recoverable</a></div>

```blood sig
pub fn Error.is_recoverable(e: Error) -> bool
```

True when a streaming caller may hold the last good scene instead of showing raw source.

<div class="ref-item" id="mermaid-Error-line"><a class="ref-name" href="#mermaid-Error-line">mermaid.Error.line</a></div>

```blood sig
pub fn Error.line(e: Error) -> u32
```

Returns the 1-based source line associated with `e` (`1` for `Empty`).

<div class="ref-item" id="mermaid-Limits-clamped"><a class="ref-name" href="#mermaid-Limits-clamped">mermaid.Limits.clamped</a></div>

```blood sig
pub fn Limits.clamped(l: Limits) -> Limits
```

Clamps each caller-supplied limit into `1..=CEILING`.

<div class="ref-item" id="mermaid-NodeId-index"><a class="ref-name" href="#mermaid-NodeId-index">mermaid.NodeId.index</a></div>

```blood sig
pub fn NodeId.index(id: NodeId) -> u64
```

<div class="ref-item" id="mermaid-NodeId-of"><a class="ref-name" href="#mermaid-NodeId-of">mermaid.NodeId.of</a></div>

```blood sig
pub fn NodeId.of(value: u64) -> NodeId
```

<div class="ref-item" id="mermaid-NodeId-raw_u32"><a class="ref-name" href="#mermaid-NodeId-raw_u32">mermaid.NodeId.raw_u32</a></div>

```blood sig
pub fn NodeId.raw_u32(id: NodeId) -> u32
```

<div class="ref-item" id="mermaid-NodeStyle-merge"><a class="ref-name" href="#mermaid-NodeStyle-merge">mermaid.NodeStyle.merge</a></div>

```blood sig
pub fn NodeStyle.merge(base: NodeStyle, over: NodeStyle) -> NodeStyle
```

Returns `base` with any populated fields from `over` applied on top.

<div class="ref-item" id="mermaid-Pt-new"><a class="ref-name" href="#mermaid-Pt-new">mermaid.Pt.new</a></div>

```blood sig
pub fn Pt.new(x: f32, y: f32) -> Pt
```

<div class="ref-item" id="mermaid-Rect-bottom"><a class="ref-name" href="#mermaid-Rect-bottom">mermaid.Rect.bottom</a></div>

```blood sig
pub fn Rect.bottom(r: Rect) -> f32
```

<div class="ref-item" id="mermaid-Rect-center"><a class="ref-name" href="#mermaid-Rect-center">mermaid.Rect.center</a></div>

```blood sig
pub fn Rect.center(r: Rect) -> Pt
```

<div class="ref-item" id="mermaid-Rect-contains_rect"><a class="ref-name" href="#mermaid-Rect-contains_rect">mermaid.Rect.contains_rect</a></div>

```blood sig
pub fn Rect.contains_rect(outer: Rect, inner: Rect, eps: f32) -> bool
```

True when `outer` encloses `inner` within tolerance `eps`.

<div class="ref-item" id="mermaid-Rect-expand"><a class="ref-name" href="#mermaid-Rect-expand">mermaid.Rect.expand</a></div>

```blood sig
pub fn Rect.expand(r: Rect, dx: f32, dy: f32) -> Rect
```

Returns `r` expanded outward by `dx` horizontally and `dy` vertically.

<div class="ref-item" id="mermaid-Rect-new"><a class="ref-name" href="#mermaid-Rect-new">mermaid.Rect.new</a></div>

```blood sig
pub fn Rect.new(x: f32, y: f32, w: f32, h: f32) -> Rect
```

<div class="ref-item" id="mermaid-Rect-overlaps"><a class="ref-name" href="#mermaid-Rect-overlaps">mermaid.Rect.overlaps</a></div>

```blood sig
pub fn Rect.overlaps(a: Rect, b: Rect, eps: f32) -> bool
```

True when the open interiors of `a` and `b` intersect by more than `eps`.

<div class="ref-item" id="mermaid-Rect-right"><a class="ref-name" href="#mermaid-Rect-right">mermaid.Rect.right</a></div>

```blood sig
pub fn Rect.right(r: Rect) -> f32
```

<div class="ref-item" id="mermaid-Style-dark"><a class="ref-name" href="#mermaid-Style-dark">mermaid.Style.dark</a></div>

```blood sig
pub fn Style.dark() -> Style
```

Default dark palette in linear sRGB.

<div class="ref-item" id="mermaid-Style-light"><a class="ref-name" href="#mermaid-Style-light">mermaid.Style.light</a></div>

```blood sig
pub fn Style.light() -> Style
```

Default light palette in linear sRGB.

<div class="ref-item" id="mermaid-SubgraphId-index"><a class="ref-name" href="#mermaid-SubgraphId-index">mermaid.SubgraphId.index</a></div>

```blood sig
pub fn SubgraphId.index(id: SubgraphId) -> u64
```

<div class="ref-item" id="mermaid-SubgraphId-of"><a class="ref-name" href="#mermaid-SubgraphId-of">mermaid.SubgraphId.of</a></div>

```blood sig
pub fn SubgraphId.of(value: u64) -> SubgraphId
```

<div class="ref-item" id="mermaid-SubgraphId-raw_u32"><a class="ref-name" href="#mermaid-SubgraphId-raw_u32">mermaid.SubgraphId.raw_u32</a></div>

```blood sig
pub fn SubgraphId.raw_u32(id: SubgraphId) -> u32
```

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="mermaid-Default_for_ClassId">Default for mermaid.ClassId</code> <code id="mermaid-Default_for_EdgeId">Default for mermaid.EdgeId</code> <code id="mermaid-Default_for_NodeId">Default for mermaid.NodeId</code> <code id="mermaid-Default_for_SubgraphId">Default for mermaid.SubgraphId</code> <code id="mermaid-Eq_for_ArrowHead">Eq for mermaid.ArrowHead</code> <code id="mermaid-Eq_for_ClassId">Eq for mermaid.ClassId</code> <code id="mermaid-Eq_for_CornerKind">Eq for mermaid.CornerKind</code> <code id="mermaid-Eq_for_DiagramKind">Eq for mermaid.DiagramKind</code> <code id="mermaid-Eq_for_Dir">Eq for mermaid.Dir</code> <code id="mermaid-Eq_for_EdgeId">Eq for mermaid.EdgeId</code> <code id="mermaid-Eq_for_EdgeLine">Eq for mermaid.EdgeLine</code> <code id="mermaid-Eq_for_Error">Eq for mermaid.Error</code> <code id="mermaid-Eq_for_Fill">Eq for mermaid.Fill</code> <code id="mermaid-Eq_for_FontSpec">Eq for mermaid.FontSpec</code> <code id="mermaid-Eq_for_HeadlessMeasure">Eq for mermaid.HeadlessMeasure</code> <code id="mermaid-Eq_for_LimitKind">Eq for mermaid.LimitKind</code> <code id="mermaid-Eq_for_Limits">Eq for mermaid.Limits</code> <code id="mermaid-Eq_for_NodeId">Eq for mermaid.NodeId</code> <code id="mermaid-Eq_for_NodeShape">Eq for mermaid.NodeShape</code> <code id="mermaid-Eq_for_NodeStyle">Eq for mermaid.NodeStyle</code> <code id="mermaid-Eq_for_Pt">Eq for mermaid.Pt</code> <code id="mermaid-Eq_for_Rect">Eq for mermaid.Rect</code> <code id="mermaid-Eq_for_SceneTri">Eq for mermaid.SceneTri</code> <code id="mermaid-Eq_for_Stroke">Eq for mermaid.Stroke</code> <code id="mermaid-Eq_for_StrokeKind">Eq for mermaid.StrokeKind</code> <code id="mermaid-Eq_for_Style">Eq for mermaid.Style</code> <code id="mermaid-Eq_for_SubgraphId">Eq for mermaid.SubgraphId</code> <code id="mermaid-Eq_for_TextAlign">Eq for mermaid.TextAlign</code> <code id="mermaid-Eq_for_TextBox">Eq for mermaid.TextBox</code> <code id="mermaid-Hash_for_ArrowHead">Hash for mermaid.ArrowHead</code> <code id="mermaid-Hash_for_ClassId">Hash for mermaid.ClassId</code> <code id="mermaid-Hash_for_DiagramKind">Hash for mermaid.DiagramKind</code> <code id="mermaid-Hash_for_Dir">Hash for mermaid.Dir</code> <code id="mermaid-Hash_for_EdgeId">Hash for mermaid.EdgeId</code> <code id="mermaid-Hash_for_EdgeLine">Hash for mermaid.EdgeLine</code> <code id="mermaid-Hash_for_NodeId">Hash for mermaid.NodeId</code> <code id="mermaid-Hash_for_NodeShape">Hash for mermaid.NodeShape</code> <code id="mermaid-Hash_for_SubgraphId">Hash for mermaid.SubgraphId</code> <code id="mermaid-Ord_for_ArrowHead">Ord for mermaid.ArrowHead</code> <code id="mermaid-Ord_for_ClassId">Ord for mermaid.ClassId</code> <code id="mermaid-Ord_for_DiagramKind">Ord for mermaid.DiagramKind</code> <code id="mermaid-Ord_for_Dir">Ord for mermaid.Dir</code> <code id="mermaid-Ord_for_EdgeId">Ord for mermaid.EdgeId</code> <code id="mermaid-Ord_for_EdgeLine">Ord for mermaid.EdgeLine</code> <code id="mermaid-Ord_for_NodeId">Ord for mermaid.NodeId</code> <code id="mermaid-Ord_for_NodeShape">Ord for mermaid.NodeShape</code> <code id="mermaid-Ord_for_SubgraphId">Ord for mermaid.SubgraphId</code> <code id="mermaid-Ordinal_for_ClassId">std.arena.Ordinal for mermaid.ClassId</code> <code id="mermaid-Ordinal_for_EdgeId">std.arena.Ordinal for mermaid.EdgeId</code> <code id="mermaid-Ordinal_for_NodeId">std.arena.Ordinal for mermaid.NodeId</code> <code id="mermaid-Ordinal_for_SubgraphId">std.arena.Ordinal for mermaid.SubgraphId</code> <code id="mermaid-Show_for_ArrowHead">Show for mermaid.ArrowHead</code> <code id="mermaid-Show_for_ClassId">Show for mermaid.ClassId</code> <code id="mermaid-Show_for_CornerKind">Show for mermaid.CornerKind</code> <code id="mermaid-Show_for_DiagramKind">Show for mermaid.DiagramKind</code> <code id="mermaid-Show_for_Dir">Show for mermaid.Dir</code> <code id="mermaid-Show_for_EdgeId">Show for mermaid.EdgeId</code> <code id="mermaid-Show_for_EdgeLine">Show for mermaid.EdgeLine</code> <code id="mermaid-Show_for_LimitKind">Show for mermaid.LimitKind</code> <code id="mermaid-Show_for_NodeId">Show for mermaid.NodeId</code> <code id="mermaid-Show_for_NodeShape">Show for mermaid.NodeShape</code> <code id="mermaid-Show_for_StrokeKind">Show for mermaid.StrokeKind</code> <code id="mermaid-Show_for_SubgraphId">Show for mermaid.SubgraphId</code> <code id="mermaid-Show_for_TextAlign">Show for mermaid.TextAlign</code></p>

