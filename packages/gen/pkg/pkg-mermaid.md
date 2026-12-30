---
title: mermaid
description: Mermaid diagrams, laid out and exported as SVG. 134 public items.
---

```sh
blood pkg add mermaid
```

This page has the README from [pkg/mermaid](https://github.com/anomalyco/blood/tree/v0.0.27/pkg/mermaid) at v0.0.27, then [every public item](#api). The README's code samples are upstream's and weren't compiled for this site.

Pure-Blood, zero-FFI Mermaid diagram parser, Sugiyama layered layout engine, engine-neutral `Scene` IR, static SVG 1.1 exporter, and bounded monospace plain-text renderer in `namespace mermaid`. The package uses `caps: []` and contains zero `unsafe` and zero FFI.

## Dependencies and capabilities

- Depends on `pkg/color` and `pkg/xml`, both of which also use `caps: []`.
- Does not depend on `pkg/ui`; a `pkg/ui` adapter is planned as a separate package. `pkg/ui` declares native OS FFI, so importing it requires `allow_ffi: true`, as `pkg/ui/web` does. Keeping `pkg/mermaid` at `caps: []` lets CLI tools, TUI renderers, and `pkg/verify` use it without linking AppKit, Metal, wgpu, or D3D12.

## Supported scope (flowcharts)

- Directions: `TD`, `TB`, `BT`, `LR`, and `RL`.
- All 14 classic bracket shapes.
- Solid, dotted, thick, and invisible edges with normal, circle, and cross arrowheads.
- Pipe edge labels and inline edge labels, chained edges, and `&` groups.
- Nested `subgraph ... end` containers, subgraph-to-subgraph/node edges and styling, and
  `direction` statements (links to the subgraph itself keep its inner `direction`; links to its
  members fall back to the enclosing direction).
- `classDef` (including comma-separated names and `default`), `class`, `:::`, and `style` statements (for both nodes and subgraphs).
- `%%` comments, `%%{...}%%` directives, and YAML front matter `title:`.
- Safe ignoring of `click`, `linkStyle`, `accTitle:`, `accDescr:`, and multi-line `accDescr { ... }` blocks.
- Sugiyama layered layout: iterative DFS cycle breaking, Kahn longest-path ranking, dummy splitting, barycenter crossing minimization, isotonic coordinate assignment, and auto-turn.
- Port spreading, self-loops, and stroke cutting around edge labels and unrelated node boxes.
- Ear-clip triangulation with `TRI_SHARP_*` interior-edge bits.
- Static SVG 1.1 export.

## Supported scope (sequence diagrams)

- `sequenceDiagram` header (case-insensitive), YAML front matter `title:`, `title` / `title:`, `autonumber` (and `autonumber off`), `%%` comments, and `%%{...}%%` directives.
- `participant` and `actor` declarations (with optional `create` prefix, one single-line `@{...}`
  metadata block between the ID and `as` stripped with inline `"alias"`/`"type"` ignored, multiline
  blocks rejected, and `'` treated as a quote, and optional `as` alias), plus implicit participants
  in order of first use; `destroy` is accepted without drawing a marker.
- Solid and dotted messages with all standard arrows (`->`, `-->`, `->>`, `-->>`, `-x`, `--x`, `-)`, `--)`, `<<->>`, `<<-->>`), self-messages, and `+`/`-` activation shorthand.
- Explicit `activate` / `deactivate` with nested activation bars (capped at depth 8).
- `Note left of`, `Note right of`, and `Note over` (single participant or `A,B` span).
- Nested `loop`, `alt`/`else`, `opt`, `par`/`and`, `critical`/`option`, `break`, and `rect <color>` blocks.
- Safe ignoring of `accTitle:`, `accDescr:`, `link`, `links`, and `properties`.
- Top and bottom participant headers, dashed lifelines, and the same `Limits` bounds (`max_nodes` for participants, `max_edges` for messages and notes, `max_subgraphs` and `max_depth` for blocks). `activate`, `deactivate`, and `else`/`and`/`option` block dividers share a separate `4 * max_edges` cap and report `LimitKind.Edges` with `limit = 4 * max_edges`.

## Supported scope (state diagrams)

- `stateDiagram` and `stateDiagram-v2` headers (case-insensitive), YAML front matter `title:`, `title` / `title:`, `direction` (`TB`, `TD`, `BT`, `LR`, `RL`), `%%` comments, and `%%{...}%%` directives.
- Transitions (`-->` and `->`) with optional `: label`, self-transitions, and `[*]` start (filled dot) and end (bullseye) pseudo-states scoped per composite state and concurrent region.
- State descriptions (`s1 : text`, including multiple lines) and `state "Description" as s1` aliases.
- Nested composite states (`state Active { ... }`, including inline blocks and transitions to/from composite states) and `--` concurrency dividers.
- `<<choice>>`, `<<fork>>`, and `<<join>>` stereotypes (and `[[...]]` equivalents).
- Single-line and multi-line `note left of` / `note right of` ... `end note`.
- `classDef`, `class`, `:::`, and `style`, plus safe ignoring of `accTitle:`, `accDescr:`, `accDescr { ... }`, `hide`, and `scale`.
- Reuses the Sugiyama layered layout, edge router, and `Limits` bounds.

## Supported scope (pie charts)

- `pie` header (case-insensitive) with optional `showData` (case-insensitive) and `title <text>`, YAML front matter `title:`, body `title` / `title:`, `%%` comments, and `%%{...}%%` directives.
- Quoted slice statements (`"label" : value`) with `\"`, `\\`, and `\n` escapes, HTML entity decoding, and strictly positive finite decimal values (including scientific notation). Duplicate labels keep the first entry after validating the duplicate's value.
- Safe ignoring of `accTitle:`, `accDescr:`, and `accDescr { ... }`.
- Clockwise radial layout starting at 12 o'clock using `Fill.Tris` triangle fans with `TRI_SHARP_*` interior-edge bits, split outer `StrokeKind.Arc` strokes, radial dividers for multi-slice charts, rounded integer percentage labels (omitted below 3% on multi-slice charts), and a right-hand legend (appending `[value]` when `showData` is set).
- Enforces `Limits` (`max_input_bytes`, `max_nodes` for slices), label byte/line caps, and `MAX_CANVAS_DIM`.

## Supported scope (class diagrams)

- `classDiagram` and `classDiagram-v2` headers (case-insensitive), YAML front matter `title:`, body `title` / `title:`, `direction` (`TB`, `TD`, `BT`, `LR`, `RL`), `%%` comments, and `%%{...}%%` directives.
- Class declarations (`class Animal`, `class List~T~`, `class Animal["Display Name"]`, single-line and multi-line `class Animal { ... }` blocks), optional ignored `:::styleClass` suffixes, re-declaration merging in first-seen order, and implicit classes from relations and inline members.
- Stereotype annotations inside class blocks and standalone (`<<interface>> Animal`), deduplicated per class.
- Attributes and methods (inside blocks or inline `Animal : +eat() void`) with visibility modifiers (`+`, `-`, `#`, `~`), abstract (`*`, rendered italic) and static (`$`, rendered underlined) classifiers, paired `~T~` member generics (converted to `<T>`, without leading horizontal whitespace after `~`), and HTML entity decoding.
- Non-nested `namespace Name { ... }` blocks (identifier or quoted names; hold class declarations, annotations, and inline members; re-opening the same namespace merges, while relations inside a namespace or assigning one class to two namespaces fail with `Error.Syntax`), rendered as subgraph containers.
- Solid (`--`) and dotted (`..`) relations with any combination of endpoint markers (`<|`/`|>` hollow triangle, `*` filled diamond, `o` hollow diamond, `<`/`>` open arrow, or plain), optional quoted multiplicities, optional `: label`, and self-relations.
- Safe ignoring of `accTitle:`, `accDescr:`, `accDescr { ... }`, `click`, `link`, `callback`, `cssClass`, `classDef`, and `style`.
- Compartment-box layout (header, plus non-empty attribute and method compartments separated by horizontal dividers) reusing the Sugiyama layered layout, edge router, and `Limits` bounds (`max_nodes` for classes, `max_edges` for relations, `max_subgraphs` for namespaces).

## Public API

- `parse`, `parse_with_limits`, `parse_flowchart`, `parse_sequence`, `parse_state`, `parse_pie`, `parse_class`: parse source text into a `Diagram`, `Flowchart`, `Sequence`, `StateDiagram`, `Pie` (with `Pie.Slice` entries), or `ClassDiagram` with structured `Error` values and bounded `Limits`. `parse_pie` and `parse_class` default `limits` to `Limits {}`.
- `may_draw`: cheap source check for whether a streaming preview is ready to draw.
- `layout`, `layout_with`, `layout_flowchart`, `layout_sequence`, `layout_state`, `layout_pie`, `layout_class`: lay out a diagram into a `Scene` using a `Style` (and a caller-supplied `TextMeasure` via `layout_with` / `layout_flowchart` / `layout_sequence` / `layout_state` / `layout_pie` / `layout_class`).
- `to_svg`, `to_svg_bare`, `render_svg`, `render_svg_bare`, `render_svg_with`: export a `Scene` as a standalone SVG document or a bare SVG fragment.
- `to_text`, `render_text`, `TextOptions`, `TextOptions.Charset`: render a `Scene` or Mermaid source onto a bounded plain-text monospace grid (Unicode box-drawing or pure ASCII).
- `TextMeasure`, `HeadlessMeasure`: zero-FFI text measurement trait and deterministic headless implementation.
- `Style.dark`, `Style.light`: built-in dark and light palettes.
- `Scene` (with `Scene.Marker` and `Scene.MarkerKind`), `Error`, `Limits`: engine-neutral geometry IR, structured parse and layout errors, and resource bounds.

## Monospace text output

`render_text` parses with `parse_with_limits` using `options.limits`, lays out with a cell-aligned `TextMeasure` (8 × 16 pt per cell) and tuned `Style`, and rasterizes the resulting `Scene` via `to_text`. `Diagram.Pie` renders directly from its parsed slices as a horizontal bar chart with rounded percentages, optional title, and `[value]` suffixes when `showData` is set.

- `TextOptions` configures `charset` (`TextOptions.Charset.Unicode` default, or `TextOptions.Charset.Ascii`), `max_cols` (default `120`), `max_rows` (default `120`), and `limits` (default `Limits {}`, enforced by `render_text` and ignored by `to_text`).
- `to_text` accepts any laid-out `Scene`, draws fills and strokes in layer order using directional box-drawing masks (merging corners, junctions, rounded rects, dotted and thick strokes), places arrowheads and `[*]` state markers, and draws labels last using `std.text` display widths.
- Labels and pie entries are measured, clipped, and placed by grapheme cluster (preserving
  combining marks, flags, skin-tone modifiers, and ZWJ sequences in Unicode mode); ASCII `\t`
  renders as one space (pie entries also fold LF, CR, and CRLF to a space), other zero-width
  clusters (such as other C0 controls) are omitted, and `TextOptions.Charset.Ascii` replaces each
  non-ASCII cluster with `?` repeated to its display width. Trailing spaces and blank lines are
  trimmed; zero bounds, empty scenes, and non-finite coordinates stay safely bounded.

## pkg/ui adapter mapping

The planned adapter maps the `Scene` IR onto `pkg/ui` as follows:

- `TextMeasure` maps to `ui.engine.HostText.line` and `wrap`. `HeadlessMeasure` uses display-cell
  width (`std.text.str_width`, ASCII `\t` counted as 1 cell; `7.8` pt per cell at 13 pt), so parity
  with `ui.engine.HostText.headless()` holds only for printable ASCII and `\t`.
- `color.Rgba` maps to `ui.Color`, with identical linear sRGB `{ r, g, b, a }` `f32` fields.
- `Fill.Rect` maps to `ui.View.zstack_box` plus `ui.Style` with `corners: ui.CornerShape.{Rounded, Capsule, Circle, Sharp}`.
- `Fill.Tris` and `Scene.tris` map to `ui.View.tris` with `ui.engine.tri_solid`, `ui.engine.NO_CLIP`, and `sharp_bits` matching `ui.engine.TRI_SHARP_AB` (8), `TRI_SHARP_BC` (16), and `TRI_SHARP_CA` (32).
- `Stroke` maps to chunked `ui.View.canvas` (`<= ui.canvas.CTX_STROKES = 256` strokes per box) calling `ui.canvas.Ctx.{line, quad_bezier, arc}` with `ui.canvas.StrokeStyle`, `ui.CAP_ROUND`, and `ui.CAP_DASH`.
- `Label` maps to `ui.View.text_box` with `ui.Font` (`size_pt`, `align: ui.TextAlign.{Left, Center, Right}`).

`pkg/ui` uses the fixed pass order `quads -> tris -> images -> strokes -> glyphs`. When building a `Scene`, `pkg/mermaid` cuts edge strokes around label rectangles and unrelated node boxes, and cuts sequence lifelines around activation bars, notes, and block tag badges.

## Resource limits

`Limits.clamped` clamps each configured bound into `1..=ceiling`.

| Resource | Default | Ceiling |
| --- | --- | --- |
| Input bytes | 262,144 (256 KiB) | 1,048,576 (1 MiB) |
| Nodes | 400 | 1,500 |
| Edges | 1,500 | 4,000 |
| Sequence control events (`activate`, `deactivate`, `else`/`and`/`option`) | 6,000 (`4 * max_edges`) | 16,000 (`4 * max_edges`, reports `LimitKind.Edges`) |
| Sequence lifeline cuts | 65,536 | 65,536 (fixed layout cap, reports `LimitKind.Canvas`) |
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

- Only flowcharts (`flowchart`, `flowchart-v2`, `graph`), sequence diagrams (`sequenceDiagram`), state diagrams (`stateDiagram`, `stateDiagram-v2`), pie charts (`pie`), and class diagrams (`classDiagram`, `classDiagram-v2`) parse. Other diagram kinds, such as `erDiagram`, fail with `Error.UnsupportedDiagram`, and `may_draw` returns `false` for them.
- No streaming scene caches; each `layout` call lays out the whole diagram.
- Plain-text output carries no ANSI color escapes and crops scenes that exceed `TextOptions.max_cols` or `TextOptions.max_rows` (each capped at 1,024).

## API

Generated with `blood map` and `blood show` from blood 0.0.27. Parameters borrow unless the signature says `mut` or `move`.

<div class="ref-start"></div>

## Traits

<div class="ref-item" id="mermaid-TextMeasure"><a class="ref-name" href="#mermaid-TextMeasure">mermaid.TextMeasure</a><a class="ref-of" href="#of-mermaid-TextMeasure">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/mermaid/types.blood#L442" target="_blank" rel="noopener" title="mermaid.TextMeasure on GitHub">pkg/mermaid/types.blood ↗</a></div>

```blood sig
pub trait mermaid.TextMeasure
```

Pure text-measurement seam injected into layout (zero FFI).
A UI adapter can supply host text measurements through these two methods.

<div class="ref-members" id="of-mermaid-TextMeasure">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="mermaid-TextMeasure-measure_line" data-of="mermaid.TextMeasure"><a class="ref-name" href="#mermaid-TextMeasure-measure_line">mermaid.TextMeasure.measure_line</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/mermaid/types.blood#L443" target="_blank" rel="noopener" title="mermaid.TextMeasure.measure_line on GitHub">pkg/mermaid/types.blood ↗</a></div>

```blood sig
fn mermaid.TextMeasure.measure_line(m: Self, text: str, font: FontSpec) -> TextBox
```

<div class="ref-item" id="mermaid-TextMeasure-measure_wrap" data-of="mermaid.TextMeasure"><a class="ref-name" href="#mermaid-TextMeasure-measure_wrap">mermaid.TextMeasure.measure_wrap</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/mermaid/types.blood#L444" target="_blank" rel="noopener" title="mermaid.TextMeasure.measure_wrap on GitHub">pkg/mermaid/types.blood ↗</a></div>

```blood sig
fn mermaid.TextMeasure.measure_wrap(m: Self, text: str, font: FontSpec, max_w: f32) -> TextBox
```

</div>


## Structs

<div class="ref-item" id="mermaid-ClassDef"><a class="ref-name" href="#mermaid-ClassDef">mermaid.ClassDef</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/mermaid/types.blood#L246" target="_blank" rel="noopener" title="mermaid.ClassDef on GitHub">pkg/mermaid/types.blood ↗</a></div>

```blood sig
pub struct mermaid.ClassDef { id: ClassId, name: str, style: NodeStyle }
```

Named style class registered via `classDef`.

<div class="ref-item" id="mermaid-ClassDiagram"><a class="ref-name" href="#mermaid-ClassDiagram">mermaid.ClassDiagram</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/mermaid/class.blood#L120" target="_blank" rel="noopener" title="mermaid.ClassDiagram on GitHub">pkg/mermaid/class.blood ↗</a></div>

```blood sig
pub struct mermaid.ClassDiagram { dir: Dir, title: std.Option<str>, classes: std.Vec<mermaid.ClassDiagram.Class>, namespaces: std.Vec<mermaid.ClassDiagram.Namespace>, relations: std.Vec<mermaid.ClassDiagram.Relation> }
```

Parsed Mermaid `classDiagram` or `classDiagram-v2` AST.

- `dir: Dir`: Primary layout direction (`TD`/`TB`, `BT`, `LR`, or `RL`).
- `title: std.Option<str>`: Optional diagram title from front matter or a body `title` statement. Blank or whitespace-only titles are omitted when rendering a directly constructed diagram.
- `classes: std.Vec<mermaid.ClassDiagram.Class>`: Ordered class declarations (first-seen order).
- `namespaces: std.Vec<mermaid.ClassDiagram.Namespace>`: Ordered namespace containers.
- `relations: std.Vec<mermaid.ClassDiagram.Relation>`: Ordered relationships between classes.

<div class="ref-item" id="mermaid-ClassDiagram-Class"><a class="ref-name" href="#mermaid-ClassDiagram-Class">mermaid.ClassDiagram.Class</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/mermaid/class.blood#L53" target="_blank" rel="noopener" title="mermaid.ClassDiagram.Class on GitHub">pkg/mermaid/class.blood ↗</a></div>

```blood sig
pub struct mermaid.ClassDiagram.Class { id: str, label: str, generic: std.Option<str>, annotations: std.Vec<str>, members: std.Vec<Member> }
```

One class declaration in a `ClassDiagram`.

- `id: str`: Canonical class identifier used by relations and re-declarations.
- `label: str`: Decoded display label; defaults to `id` unless aliased with `["..."]`.
- `generic: std.Option<str>`: Optional decoded generic parameter text from `~T~`. Blank or whitespace-only values are rejected with `Error.Syntax` by `layout_class`.
- `annotations: std.Vec<str>`: Deduplicated stereotype annotations (without `<<` and `>>`). Blank or whitespace-only entries are rejected with `Error.Syntax` by `layout_class`.
- `members: std.Vec<Member>`: Ordered attributes and methods declared on this class.

<div class="ref-item" id="mermaid-ClassDiagram-Member"><a class="ref-name" href="#mermaid-ClassDiagram-Member">mermaid.ClassDiagram.Member</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/mermaid/class.blood#L39" target="_blank" rel="noopener" title="mermaid.ClassDiagram.Member on GitHub">pkg/mermaid/class.blood ↗</a></div>

```blood sig
pub struct mermaid.ClassDiagram.Member { kind: mermaid.ClassDiagram.Member.Kind, visibility: std.Option<Visibility>, classifier: std.Option<Classifier>, text: str }
```

One attribute or method inside a `ClassDiagram.Class`.

- `kind: mermaid.ClassDiagram.Member.Kind`: Whether the member is an attribute or a method.
- `visibility: std.Option<Visibility>`: Optional leading visibility modifier (`+`, `-`, `#`, `~`).
- `classifier: std.Option<Classifier>`: Optional classifier modifier (`*` or `$`).
- `text: str`: Decoded, trimmed member text without the leading visibility sigil or classifier marker, with paired `~...~` generic delimiters converted to `<...>`.

<div class="ref-item" id="mermaid-ClassDiagram-Namespace"><a class="ref-name" href="#mermaid-ClassDiagram-Namespace">mermaid.ClassDiagram.Namespace</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/mermaid/class.blood#L70" target="_blank" rel="noopener" title="mermaid.ClassDiagram.Namespace on GitHub">pkg/mermaid/class.blood ↗</a></div>

```blood sig
pub struct mermaid.ClassDiagram.Namespace { name: str, classes: std.Vec<mermaid.NodeId> }
```

Named grouping of classes rendered as a subgraph container.

- `name: str`: Decoded namespace display name.
- `classes: std.Vec<mermaid.NodeId>`: Dense indices into `ClassDiagram.classes` belonging to this namespace.

<div class="ref-item" id="mermaid-ClassDiagram-Relation"><a class="ref-name" href="#mermaid-ClassDiagram-Relation">mermaid.ClassDiagram.Relation</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/mermaid/class.blood#L94" target="_blank" rel="noopener" title="mermaid.ClassDiagram.Relation on GitHub">pkg/mermaid/class.blood ↗</a></div>

```blood sig
pub struct mermaid.ClassDiagram.Relation { from: mermaid.NodeId, to: mermaid.NodeId, line: mermaid.EdgeLine, from_marker: Marker, to_marker: Marker, from_cardinality: std.Option<str>, to_cardinality: std.Option<str>, label: std.Option<str> }
```

One relationship edge between two classes in a `ClassDiagram`.

- `from: mermaid.NodeId`: Source class index into `ClassDiagram.classes`.
- `to: mermaid.NodeId`: Target class index into `ClassDiagram.classes`.
- `line: mermaid.EdgeLine`: Stroke pattern for the relation shaft. `parse_class` emits `.Solid` or `.Dotted`; directly constructed `.Thick` renders a thick shaft with markers and cardinalities, and `.Invisible` suppresses the shaft, markers, and cardinalities.
- `from_marker: Marker`: Marker drawn at the `from` endpoint.
- `to_marker: Marker`: Marker drawn at the `to` endpoint.
- `from_cardinality: std.Option<str>`: Optional decoded multiplicity label near the `from` endpoint. Blank or whitespace-only values are rejected with `Error.Syntax` by `layout_class`.
- `to_cardinality: std.Option<str>`: Optional decoded multiplicity label near the `to` endpoint. Blank or whitespace-only values are rejected with `Error.Syntax` by `layout_class`.
- `label: std.Option<str>`: Optional decoded label placed along the relation. Blank or whitespace-only labels are omitted when rendering a directly constructed diagram.

<div class="ref-item" id="mermaid-ClassId"><a class="ref-name" href="#mermaid-ClassId">mermaid.ClassId</a><a class="ref-of" href="#of-mermaid-ClassId">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/mermaid/types.blood#L112" target="_blank" rel="noopener" title="mermaid.ClassId on GitHub">pkg/mermaid/types.blood ↗</a></div>

```blood sig
pub struct mermaid.ClassId
```

Dense typed index into `Flowchart.classes`.

<div class="ref-members" id="of-mermaid-ClassId">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="mermaid-ClassId-index" data-of="mermaid.ClassId"><a class="ref-name" href="#mermaid-ClassId-index">mermaid.ClassId.index</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/mermaid/types.blood#L120" target="_blank" rel="noopener" title="mermaid.ClassId.index on GitHub">pkg/mermaid/types.blood ↗</a></div>

```blood sig
pub fn mermaid.ClassId.index(id: ClassId) -> u64
```

<div class="ref-item" id="mermaid-ClassId-of" data-of="mermaid.ClassId"><a class="ref-name" href="#mermaid-ClassId-of">mermaid.ClassId.of</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/mermaid/types.blood#L116" target="_blank" rel="noopener" title="mermaid.ClassId.of on GitHub">pkg/mermaid/types.blood ↗</a></div>

```blood sig
pub fn mermaid.ClassId.of(value: u64) -> ClassId
```

</div>

<div class="ref-item" id="mermaid-EdgeId"><a class="ref-name" href="#mermaid-EdgeId">mermaid.EdgeId</a><a class="ref-of" href="#of-mermaid-EdgeId">3 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/mermaid/types.blood#L74" target="_blank" rel="noopener" title="mermaid.EdgeId on GitHub">pkg/mermaid/types.blood ↗</a></div>

```blood sig
pub struct mermaid.EdgeId
```

Dense typed index into `Flowchart.edges`.

<div class="ref-members" id="of-mermaid-EdgeId">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="mermaid-EdgeId-index" data-of="mermaid.EdgeId"><a class="ref-name" href="#mermaid-EdgeId-index">mermaid.EdgeId.index</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/mermaid/types.blood#L82" target="_blank" rel="noopener" title="mermaid.EdgeId.index on GitHub">pkg/mermaid/types.blood ↗</a></div>

```blood sig
pub fn mermaid.EdgeId.index(id: EdgeId) -> u64
```

<div class="ref-item" id="mermaid-EdgeId-of" data-of="mermaid.EdgeId"><a class="ref-name" href="#mermaid-EdgeId-of">mermaid.EdgeId.of</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/mermaid/types.blood#L78" target="_blank" rel="noopener" title="mermaid.EdgeId.of on GitHub">pkg/mermaid/types.blood ↗</a></div>

```blood sig
pub fn mermaid.EdgeId.of(value: u64) -> EdgeId
```

<div class="ref-item" id="mermaid-EdgeId-raw_u32" data-of="mermaid.EdgeId"><a class="ref-name" href="#mermaid-EdgeId-raw_u32">mermaid.EdgeId.raw_u32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/mermaid/types.blood#L86" target="_blank" rel="noopener" title="mermaid.EdgeId.raw_u32 on GitHub">pkg/mermaid/types.blood ↗</a></div>

```blood sig
pub fn mermaid.EdgeId.raw_u32(id: EdgeId) -> u32
```

</div>

<div class="ref-item" id="mermaid-Flowchart"><a class="ref-name" href="#mermaid-Flowchart">mermaid.Flowchart</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/mermaid/types.blood#L253" target="_blank" rel="noopener" title="mermaid.Flowchart on GitHub">pkg/mermaid/types.blood ↗</a></div>

```blood sig
pub struct mermaid.Flowchart { dir: Dir, title: std.Option<str>, nodes: std.arena.Arena<NodeId, FlowNode>, edges: std.arena.Arena<EdgeId, FlowEdge>, subgraphs: std.arena.Arena<SubgraphId, Subgraph>, classes: std.arena.Arena<ClassId, ClassDef> }
```

Parsed Mermaid flowchart AST backed by typed dense arenas.

<div class="ref-item" id="mermaid-FlowEdge"><a class="ref-name" href="#mermaid-FlowEdge">mermaid.FlowEdge</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/mermaid/types.blood#L218" target="_blank" rel="noopener" title="mermaid.FlowEdge on GitHub">pkg/mermaid/types.blood ↗</a></div>

```blood sig
pub struct mermaid.FlowEdge { id: EdgeId, from: NodeId, to: NodeId, from_subgraph: std.Option<SubgraphId>, to_subgraph: std.Option<SubgraphId>, line: EdgeLine, head_from: ArrowHead, head_to: ArrowHead, label: std.Option<str>, minlen: u8 }
```

One directed or undirected edge in a parsed flowchart.

- `from_subgraph: std.Option<SubgraphId>`: When set, the edge originates on the border of this subgraph instead of `from`.
- `to_subgraph: std.Option<SubgraphId>`: When set, the edge terminates on the border of this subgraph instead of `to`.
- `minlen: u8`: Minimum rank separation clamped to `1..=MAX_MINLEN`.

<div class="ref-item" id="mermaid-FlowNode"><a class="ref-name" href="#mermaid-FlowNode">mermaid.FlowNode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/mermaid/types.blood#L204" target="_blank" rel="noopener" title="mermaid.FlowNode on GitHub">pkg/mermaid/types.blood ↗</a></div>

```blood sig
pub struct mermaid.FlowNode { id: NodeId, key: str, label: str, shape: NodeShape, declared: bool, subgraph: std.Option<SubgraphId>, classes: std.Vec<str>, style: NodeStyle }
```

One node in a parsed flowchart.

- `label: str`: Normalized display label (lines separated by `'\n'`).
- `declared: bool`: True once an explicit bracketed shape/label declaration was parsed for this node.

<div class="ref-item" id="mermaid-FontSpec"><a class="ref-name" href="#mermaid-FontSpec">mermaid.FontSpec</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/mermaid/types.blood#L416" target="_blank" rel="noopener" title="mermaid.FontSpec on GitHub">pkg/mermaid/types.blood ↗</a></div>

```blood sig
pub struct mermaid.FontSpec { size_pt: f32, weight: u16, mono: bool, italic: bool }
```

Font request passed to `TextMeasure`.

<div class="ref-item" id="mermaid-HeadlessMeasure"><a class="ref-name" href="#mermaid-HeadlessMeasure">mermaid.HeadlessMeasure</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/mermaid/types.blood#L451" target="_blank" rel="noopener" title="mermaid.HeadlessMeasure on GitHub">pkg/mermaid/types.blood ↗</a></div>

```blood sig
pub struct mermaid.HeadlessMeasure { char_width_ratio: f32, line_height_ratio: f32 }
```

Deterministic headless text measurer using display-cell width (`std.text.str_width`, with ASCII
`\t` counted as 1 cell; `0.6 * 13.0 = 7.8` pt per cell at 13 pt). Parity with
`ui.engine.HostText.headless()` holds only for printable ASCII and `\t`.

<div class="ref-item" id="mermaid-Label"><a class="ref-name" href="#mermaid-Label">mermaid.Label</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/mermaid/types.blood#L566" target="_blank" rel="noopener" title="mermaid.Label on GitHub">pkg/mermaid/types.blood ↗</a></div>

```blood sig
pub struct mermaid.Label { key: u64, text: str, x: f32, y: f32, w: f32, h: f32, font: FontSpec, align: TextAlign, color: color.Rgba, group: u32, is_edge_label: bool }
```

One positioned single-line text label in a `Scene`.

- `key: u64`: Stable 64-bit key derived from semantic piece identity (`std.hash.xxh64`).

<div class="ref-item" id="mermaid-LayoutEdge"><a class="ref-name" href="#mermaid-LayoutEdge">mermaid.LayoutEdge</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/mermaid/types.blood#L594" target="_blank" rel="noopener" title="mermaid.LayoutEdge on GitHub">pkg/mermaid/types.blood ↗</a></div>

```blood sig
pub struct mermaid.LayoutEdge { id: EdgeId, from: NodeId, to: NodeId, from_subgraph: std.Option<SubgraphId>, to_subgraph: std.Option<SubgraphId>, line: EdgeLine, head_from: ArrowHead, head_to: ArrowHead, reversed: bool, self_loop: bool, waypoints: std.Vec<Pt>, label_rect: std.Option<Rect>, label_lines: std.Vec<str> }
```

Semantic geometry record for one routed edge (waypoints follow original `from -> to` direction).

<div class="ref-item" id="mermaid-LayoutNode"><a class="ref-name" href="#mermaid-LayoutNode">mermaid.LayoutNode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/mermaid/types.blood#L582" target="_blank" rel="noopener" title="mermaid.LayoutNode on GitHub">pkg/mermaid/types.blood ↗</a></div>

```blood sig
pub struct mermaid.LayoutNode { id: NodeId, key: str, shape: NodeShape, rect: Rect, lines: std.Vec<str>, style: NodeStyle, rank: u32, order: u32 }
```

Semantic geometry record for one laid-out node.

<div class="ref-item" id="mermaid-LayoutSubgraph"><a class="ref-name" href="#mermaid-LayoutSubgraph">mermaid.LayoutSubgraph</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/mermaid/types.blood#L611" target="_blank" rel="noopener" title="mermaid.LayoutSubgraph on GitHub">pkg/mermaid/types.blood ↗</a></div>

```blood sig
pub struct mermaid.LayoutSubgraph { id: SubgraphId, key: str, title: str, title_lines: std.Vec<str>, parent: std.Option<SubgraphId>, rect: Rect, title_rect: Rect, style: NodeStyle }
```

Semantic geometry record for one laid-out subgraph container.

<div class="ref-item" id="mermaid-Limits"><a class="ref-name" href="#mermaid-Limits">mermaid.Limits</a><a class="ref-of" href="#of-mermaid-Limits">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/mermaid/types.blood#L287" target="_blank" rel="noopener" title="mermaid.Limits on GitHub">pkg/mermaid/types.blood ↗</a></div>

```blood sig
pub struct mermaid.Limits { max_input_bytes: u64, max_nodes: u32, max_edges: u32, max_subgraphs: u32, max_depth: u32 }
```

Resource bounds enforced while parsing and laying out untrusted input.
`%%{init: ...}%%` directives cannot raise these bounds.

<div class="ref-members" id="of-mermaid-Limits">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="mermaid-Limits-clamped" data-of="mermaid.Limits"><a class="ref-name" href="#mermaid-Limits-clamped">mermaid.Limits.clamped</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/mermaid/types.blood#L296" target="_blank" rel="noopener" title="mermaid.Limits.clamped on GitHub">pkg/mermaid/types.blood ↗</a></div>

```blood sig
pub fn mermaid.Limits.clamped(l: Limits) -> Limits
```

Clamps each caller-supplied limit into `1..=CEILING`.

</div>

<div class="ref-item" id="mermaid-NodeId"><a class="ref-name" href="#mermaid-NodeId">mermaid.NodeId</a><a class="ref-of" href="#of-mermaid-NodeId">3 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/mermaid/types.blood#L55" target="_blank" rel="noopener" title="mermaid.NodeId on GitHub">pkg/mermaid/types.blood ↗</a></div>

```blood sig
pub struct mermaid.NodeId
```

Dense typed index into `Flowchart.nodes` (or `ClassDiagram.classes` in class diagrams).

<div class="ref-members" id="of-mermaid-NodeId">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="mermaid-NodeId-index" data-of="mermaid.NodeId"><a class="ref-name" href="#mermaid-NodeId-index">mermaid.NodeId.index</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/mermaid/types.blood#L63" target="_blank" rel="noopener" title="mermaid.NodeId.index on GitHub">pkg/mermaid/types.blood ↗</a></div>

```blood sig
pub fn mermaid.NodeId.index(id: NodeId) -> u64
```

<div class="ref-item" id="mermaid-NodeId-of" data-of="mermaid.NodeId"><a class="ref-name" href="#mermaid-NodeId-of">mermaid.NodeId.of</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/mermaid/types.blood#L59" target="_blank" rel="noopener" title="mermaid.NodeId.of on GitHub">pkg/mermaid/types.blood ↗</a></div>

```blood sig
pub fn mermaid.NodeId.of(value: u64) -> NodeId
```

<div class="ref-item" id="mermaid-NodeId-raw_u32" data-of="mermaid.NodeId"><a class="ref-name" href="#mermaid-NodeId-raw_u32">mermaid.NodeId.raw_u32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/mermaid/types.blood#L67" target="_blank" rel="noopener" title="mermaid.NodeId.raw_u32 on GitHub">pkg/mermaid/types.blood ↗</a></div>

```blood sig
pub fn mermaid.NodeId.raw_u32(id: NodeId) -> u32
```

</div>

<div class="ref-item" id="mermaid-NodeStyle"><a class="ref-name" href="#mermaid-NodeStyle">mermaid.NodeStyle</a><a class="ref-of" href="#of-mermaid-NodeStyle">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/mermaid/types.blood#L184" target="_blank" rel="noopener" title="mermaid.NodeStyle on GitHub">pkg/mermaid/types.blood ↗</a></div>

```blood sig
pub struct mermaid.NodeStyle { fill: std.Option<color.Rgba>, stroke: std.Option<color.Rgba>, text_color: std.Option<color.Rgba>, stroke_width: std.Option<f32>, dashed: std.Option<bool> }
```

Optional per-node style overrides parsed from `classDef` or `style` statements.

<div class="ref-members" id="of-mermaid-NodeStyle">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="mermaid-NodeStyle-merge" data-of="mermaid.NodeStyle"><a class="ref-name" href="#mermaid-NodeStyle-merge">mermaid.NodeStyle.merge</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/mermaid/types.blood#L193" target="_blank" rel="noopener" title="mermaid.NodeStyle.merge on GitHub">pkg/mermaid/types.blood ↗</a></div>

```blood sig
pub fn mermaid.NodeStyle.merge(base: NodeStyle, over: NodeStyle) -> NodeStyle
```

Returns `base` with any populated fields from `over` applied on top.

</div>

<div class="ref-item" id="mermaid-Pie"><a class="ref-name" href="#mermaid-Pie">mermaid.Pie</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/mermaid/pie.blood#L45" target="_blank" rel="noopener" title="mermaid.Pie on GitHub">pkg/mermaid/pie.blood ↗</a></div>

```blood sig
pub struct mermaid.Pie { title: std.Option<str>, show_data: bool, slices: std.Vec<mermaid.Pie.Slice> }
```

Parsed Mermaid `pie` chart AST.

- `title: std.Option<str>`: Optional chart title from front matter, the `pie` header, or a body `title` statement. Blank or whitespace-only titles are omitted when rendering a directly constructed `Pie`.
- `show_data: bool`: True when the `pie` header includes `showData`, appending `[value]` to legend labels.
- `slices: std.Vec<mermaid.Pie.Slice>`: Ordered slices with unique labels (first occurrence wins on duplicates).

<div class="ref-item" id="mermaid-Pie-Slice"><a class="ref-name" href="#mermaid-Pie-Slice">mermaid.Pie.Slice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/mermaid/pie.blood#L36" target="_blank" rel="noopener" title="mermaid.Pie.Slice on GitHub">pkg/mermaid/pie.blood ↗</a></div>

```blood sig
pub struct mermaid.Pie.Slice { label: str, value: f64 }
```

One labeled positive slice in a parsed `Pie` chart.

- `label: str`: Decoded display label for the slice.
- `value: f64`: Finite, strictly positive slice value.

<div class="ref-item" id="mermaid-Pt"><a class="ref-name" href="#mermaid-Pt">mermaid.Pt</a><a class="ref-of" href="#of-mermaid-Pt">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/mermaid/types.blood#L359" target="_blank" rel="noopener" title="mermaid.Pt on GitHub">pkg/mermaid/types.blood ↗</a></div>

```blood sig
pub struct mermaid.Pt { x: f32, y: f32 }
```

2D point in unscaled layout points (origin at top-left, +y downward).

<div class="ref-members" id="of-mermaid-Pt">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="mermaid-Pt-new" data-of="mermaid.Pt"><a class="ref-name" href="#mermaid-Pt-new">mermaid.Pt.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/mermaid/types.blood#L364" target="_blank" rel="noopener" title="mermaid.Pt.new on GitHub">pkg/mermaid/types.blood ↗</a></div>

```blood sig
pub fn mermaid.Pt.new(x: f32, y: f32) -> Pt
```

</div>

<div class="ref-item" id="mermaid-Rect"><a class="ref-name" href="#mermaid-Rect">mermaid.Rect</a><a class="ref-of" href="#of-mermaid-Rect">7 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/mermaid/types.blood#L370" target="_blank" rel="noopener" title="mermaid.Rect on GitHub">pkg/mermaid/types.blood ↗</a></div>

```blood sig
pub struct mermaid.Rect { x: f32, y: f32, w: f32, h: f32 }
```

Axis-aligned rectangle in unscaled layout points.

<div class="ref-members" id="of-mermaid-Rect">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="mermaid-Rect-bottom" data-of="mermaid.Rect"><a class="ref-name" href="#mermaid-Rect-bottom">mermaid.Rect.bottom</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/mermaid/types.blood#L382" target="_blank" rel="noopener" title="mermaid.Rect.bottom on GitHub">pkg/mermaid/types.blood ↗</a></div>

```blood sig
pub fn mermaid.Rect.bottom(r: Rect) -> f32
```

<div class="ref-item" id="mermaid-Rect-center" data-of="mermaid.Rect"><a class="ref-name" href="#mermaid-Rect-center">mermaid.Rect.center</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/mermaid/types.blood#L383" target="_blank" rel="noopener" title="mermaid.Rect.center on GitHub">pkg/mermaid/types.blood ↗</a></div>

```blood sig
pub fn mermaid.Rect.center(r: Rect) -> Pt
```

<div class="ref-item" id="mermaid-Rect-contains_rect" data-of="mermaid.Rect"><a class="ref-name" href="#mermaid-Rect-contains_rect">mermaid.Rect.contains_rect</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/mermaid/types.blood#L394" target="_blank" rel="noopener" title="mermaid.Rect.contains_rect on GitHub">pkg/mermaid/types.blood ↗</a></div>

```blood sig
pub fn mermaid.Rect.contains_rect(outer: Rect, inner: Rect, eps: f32) -> bool
```

True when `outer` encloses `inner` within tolerance `eps`.

<div class="ref-item" id="mermaid-Rect-expand" data-of="mermaid.Rect"><a class="ref-name" href="#mermaid-Rect-expand">mermaid.Rect.expand</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/mermaid/types.blood#L402" target="_blank" rel="noopener" title="mermaid.Rect.expand on GitHub">pkg/mermaid/types.blood ↗</a></div>

```blood sig
pub fn mermaid.Rect.expand(r: Rect, dx: f32, dy: f32) -> Rect
```

Returns `r` expanded outward by `dx` horizontally and `dy` vertically.

<div class="ref-item" id="mermaid-Rect-new" data-of="mermaid.Rect"><a class="ref-name" href="#mermaid-Rect-new">mermaid.Rect.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/mermaid/types.blood#L377" target="_blank" rel="noopener" title="mermaid.Rect.new on GitHub">pkg/mermaid/types.blood ↗</a></div>

```blood sig
pub fn mermaid.Rect.new(x: f32, y: f32, w: f32, h: f32) -> Rect
```

<div class="ref-item" id="mermaid-Rect-overlaps" data-of="mermaid.Rect"><a class="ref-name" href="#mermaid-Rect-overlaps">mermaid.Rect.overlaps</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/mermaid/types.blood#L386" target="_blank" rel="noopener" title="mermaid.Rect.overlaps on GitHub">pkg/mermaid/types.blood ↗</a></div>

```blood sig
pub fn mermaid.Rect.overlaps(a: Rect, b: Rect, eps: f32) -> bool
```

True when the open interiors of `a` and `b` intersect by more than `eps`.

<div class="ref-item" id="mermaid-Rect-right" data-of="mermaid.Rect"><a class="ref-name" href="#mermaid-Rect-right">mermaid.Rect.right</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/mermaid/types.blood#L381" target="_blank" rel="noopener" title="mermaid.Rect.right on GitHub">pkg/mermaid/types.blood ↗</a></div>

```blood sig
pub fn mermaid.Rect.right(r: Rect) -> f32
```

</div>

<div class="ref-item" id="mermaid-Scene"><a class="ref-name" href="#mermaid-Scene">mermaid.Scene</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/mermaid/types.blood#L650" target="_blank" rel="noopener" title="mermaid.Scene on GitHub">pkg/mermaid/types.blood ↗</a></div>

```blood sig
pub struct mermaid.Scene { kind: DiagramKind, dir: Dir, turned: bool, title: std.Option<str>, width: f32, height: f32, fit_scale: f32, nodes: std.Vec<LayoutNode>, edges: std.Vec<LayoutEdge>, subgraphs: std.Vec<LayoutSubgraph>, fills: std.Vec<Fill>, tris: std.Vec<SceneTri>, strokes: std.Vec<Stroke>, labels: std.Vec<Label>, markers: std.Vec<mermaid.Scene.Marker> }
```

Engine-neutral laid-out vector scene in unscaled layout points (origin at `0, 0`).

<div class="ref-item" id="mermaid-Scene-Marker"><a class="ref-name" href="#mermaid-Scene-Marker">mermaid.Scene.Marker</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/mermaid/types.blood#L640" target="_blank" rel="noopener" title="mermaid.Scene.Marker on GitHub">pkg/mermaid/types.blood ↗</a></div>

```blood sig
pub struct mermaid.Scene.Marker { kind: MarkerKind, at: mermaid.Pt, dir: mermaid.Pt, color: color.Rgba, from: u32, len: u32 }
```

Semantic marker paired with the vector primitives emitted into a `Scene`.
Vector renderers draw `fills` and `strokes` directly; `to_text` skips the owned
`strokes[from..from + len]` span and draws a single glyph at `at`.

<div class="ref-item" id="mermaid-SceneTri"><a class="ref-name" href="#mermaid-SceneTri">mermaid.SceneTri</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/mermaid/types.blood#L525" target="_blank" rel="noopener" title="mermaid.SceneTri on GitHub">pkg/mermaid/types.blood ↗</a></div>

```blood sig
pub struct mermaid.SceneTri { a: Pt, b: Pt, c: Pt, sharp_bits: u32 }
```

One triangulated fill piece with `TRI_SHARP_*` interior-edge bits matching `ui.engine.TriInst`.

<div class="ref-item" id="mermaid-SeqParticipant"><a class="ref-name" href="#mermaid-SeqParticipant">mermaid.SeqParticipant</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/mermaid/sequence.blood#L23" target="_blank" rel="noopener" title="mermaid.SeqParticipant on GitHub">pkg/mermaid/sequence.blood ↗</a></div>

```blood sig
pub struct mermaid.SeqParticipant { key: str, label: str, is_actor: bool }
```

One declared or implicit participant in a `Sequence` diagram.

<div class="ref-item" id="mermaid-Sequence"><a class="ref-name" href="#mermaid-Sequence">mermaid.Sequence</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/mermaid/sequence.blood#L86" target="_blank" rel="noopener" title="mermaid.Sequence on GitHub">pkg/mermaid/sequence.blood ↗</a></div>

```blood sig
pub struct mermaid.Sequence { title: std.Option<str>, autonumber: bool, participants: std.Vec<SeqParticipant>, events: std.Vec<SeqEvent> }
```

Parsed Mermaid `sequenceDiagram` AST.

<div class="ref-item" id="mermaid-StateDiagram"><a class="ref-name" href="#mermaid-StateDiagram">mermaid.StateDiagram</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/mermaid/state.blood#L13" target="_blank" rel="noopener" title="mermaid.StateDiagram on GitHub">pkg/mermaid/state.blood ↗</a></div>

```blood sig
pub struct mermaid.StateDiagram { graph: Flowchart, .. }
```

Parsed Mermaid `stateDiagram` / `stateDiagram-v2` AST, lowered onto `Flowchart` arenas.

<div class="ref-item" id="mermaid-Stroke"><a class="ref-name" href="#mermaid-Stroke">mermaid.Stroke</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/mermaid/types.blood#L551" target="_blank" rel="noopener" title="mermaid.Stroke on GitHub">pkg/mermaid/types.blood ↗</a></div>

```blood sig
pub struct mermaid.Stroke { p0: Pt, ctrl: Pt, p1: Pt, color: color.Rgba, width: f32, dash_period: f32, dash_duty: f32, group: u32, kind: StrokeKind, round_cap: bool, layer: u8 }
```

One vector stroke command.
For `Line`: `p0 -> p1`. For `QuadBezier`: `p0` through `ctrl` to `p1`.
For `Arc`: `p0 = (cx, cy)`, `ctrl = (a0_rad, a1_rad)`, `p1 = (radius, 0.0)`.

<div class="ref-item" id="mermaid-Style"><a class="ref-name" href="#mermaid-Style">mermaid.Style</a><a class="ref-of" href="#of-mermaid-Style">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/mermaid/types.blood#L458" target="_blank" rel="noopener" title="mermaid.Style on GitHub">pkg/mermaid/types.blood ↗</a></div>

```blood sig
pub struct mermaid.Style { text: color.Rgba, muted: color.Rgba, surface: color.Rgba, surface_border: color.Rgba, node_fill: color.Rgba, node_border: color.Rgba, line: color.Rgba, cluster_fill: color.Rgba, cluster_border: color.Rgba, label_bg: color.Rgba, font_pt: f32, edge_font_pt: f32, title_font_pt: f32, max_width: f32, min_scale: f32, auto_turn: bool, padding: f32, node_spacing: f32, rank_spacing: f32, node_pad_x: f32, node_pad_y: f32, min_node_w: f32, min_node_h: f32, wrap_width: f32, stroke_width: f32, thick_stroke_width: f32, limits: Limits }
```

Semantic theme palette (linear sRGB `color.Rgba`, matching `ui.Color` layout) and layout tuning.

- `max_width: f32`: Target available width in points; `0.0` disables auto-turn and width shrinking.
- `min_scale: f32`: Minimum inline fit scale (`0.78`).
- `auto_turn: bool`: When true, `LR`/`RL` layouts wider than `max_width / min_scale` retry `TD`/`BT`.

<div class="ref-members" id="of-mermaid-Style">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="mermaid-Style-dark" data-of="mermaid.Style"><a class="ref-name" href="#mermaid-Style-dark">mermaid.Style.dark</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/mermaid/types.blood#L492" target="_blank" rel="noopener" title="mermaid.Style.dark on GitHub">pkg/mermaid/types.blood ↗</a></div>

```blood sig
pub fn mermaid.Style.dark() -> Style
```

Default dark palette in linear sRGB.

<div class="ref-item" id="mermaid-Style-light" data-of="mermaid.Style"><a class="ref-name" href="#mermaid-Style-light">mermaid.Style.light</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/mermaid/types.blood#L508" target="_blank" rel="noopener" title="mermaid.Style.light on GitHub">pkg/mermaid/types.blood ↗</a></div>

```blood sig
pub fn mermaid.Style.light() -> Style
```

Default light palette in linear sRGB.

</div>

<div class="ref-item" id="mermaid-Subgraph"><a class="ref-name" href="#mermaid-Subgraph">mermaid.Subgraph</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/mermaid/types.blood#L235" target="_blank" rel="noopener" title="mermaid.Subgraph on GitHub">pkg/mermaid/types.blood ↗</a></div>

```blood sig
pub struct mermaid.Subgraph { id: SubgraphId, key: str, title: str, parent: std.Option<SubgraphId>, dir: std.Option<Dir>, classes: std.Vec<str>, style: NodeStyle }
```

One `subgraph ... end` container in a parsed flowchart.

<div class="ref-item" id="mermaid-SubgraphId"><a class="ref-name" href="#mermaid-SubgraphId">mermaid.SubgraphId</a><a class="ref-of" href="#of-mermaid-SubgraphId">3 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/mermaid/types.blood#L93" target="_blank" rel="noopener" title="mermaid.SubgraphId on GitHub">pkg/mermaid/types.blood ↗</a></div>

```blood sig
pub struct mermaid.SubgraphId
```

Dense typed index into `Flowchart.subgraphs`.

<div class="ref-members" id="of-mermaid-SubgraphId">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="mermaid-SubgraphId-index" data-of="mermaid.SubgraphId"><a class="ref-name" href="#mermaid-SubgraphId-index">mermaid.SubgraphId.index</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/mermaid/types.blood#L101" target="_blank" rel="noopener" title="mermaid.SubgraphId.index on GitHub">pkg/mermaid/types.blood ↗</a></div>

```blood sig
pub fn mermaid.SubgraphId.index(id: SubgraphId) -> u64
```

<div class="ref-item" id="mermaid-SubgraphId-of" data-of="mermaid.SubgraphId"><a class="ref-name" href="#mermaid-SubgraphId-of">mermaid.SubgraphId.of</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/mermaid/types.blood#L97" target="_blank" rel="noopener" title="mermaid.SubgraphId.of on GitHub">pkg/mermaid/types.blood ↗</a></div>

```blood sig
pub fn mermaid.SubgraphId.of(value: u64) -> SubgraphId
```

<div class="ref-item" id="mermaid-SubgraphId-raw_u32" data-of="mermaid.SubgraphId"><a class="ref-name" href="#mermaid-SubgraphId-raw_u32">mermaid.SubgraphId.raw_u32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/mermaid/types.blood#L105" target="_blank" rel="noopener" title="mermaid.SubgraphId.raw_u32 on GitHub">pkg/mermaid/types.blood ↗</a></div>

```blood sig
pub fn mermaid.SubgraphId.raw_u32(id: SubgraphId) -> u32
```

</div>

<div class="ref-item" id="mermaid-TextBox"><a class="ref-name" href="#mermaid-TextBox">mermaid.TextBox</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/mermaid/types.blood#L408" target="_blank" rel="noopener" title="mermaid.TextBox on GitHub">pkg/mermaid/types.blood ↗</a></div>

```blood sig
pub struct mermaid.TextBox { w: f32, h: f32, wrapped: bool }
```

Measured bounding box of a single or wrapped text run in points.

<div class="ref-item" id="mermaid-TextOptions"><a class="ref-name" href="#mermaid-TextOptions">mermaid.TextOptions</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/mermaid/text.blood#L13" target="_blank" rel="noopener" title="mermaid.TextOptions on GitHub">pkg/mermaid/text.blood ↗</a></div>

```blood sig
pub struct mermaid.TextOptions { charset: mermaid.TextOptions.Charset, max_cols: u64, max_rows: u64, limits: Limits }
```

Bounds, glyph repertoire, and parse/layout limits for monospace text rendering.

- `max_cols: u64`: Maximum output width in display columns (clamped to `1024`; `0` returns `""`).
- `max_rows: u64`: Maximum output height in lines (clamped to `1024`; `0` returns `""`).
- `limits: Limits`: Parse and layout bounds enforced by `render_text`; ignored by `to_text`.


## Enums

<div class="ref-item" id="mermaid-ArrowHead"><a class="ref-name" href="#mermaid-ArrowHead">mermaid.ArrowHead</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/mermaid/types.blood#L175" target="_blank" rel="noopener" title="mermaid.ArrowHead on GitHub">pkg/mermaid/types.blood ↗</a></div>

```blood sig
pub enum mermaid.ArrowHead { None, Normal, Circle, Cross }
```

Endpoint marker drawn on a flowchart edge.

<div class="ref-item" id="mermaid-ClassDiagram-Classifier"><a class="ref-name" href="#mermaid-ClassDiagram-Classifier">mermaid.ClassDiagram.Classifier</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/mermaid/class.blood#L21" target="_blank" rel="noopener" title="mermaid.ClassDiagram.Classifier on GitHub">pkg/mermaid/class.blood ↗</a></div>

```blood sig
pub enum mermaid.ClassDiagram.Classifier { Abstract, Static }
```

UML classifier modifier on a parsed class member.

- `Abstract`: Abstract member (`*`).
- `Static`: Static member (`$`).

<div class="ref-item" id="mermaid-ClassDiagram-Marker"><a class="ref-name" href="#mermaid-ClassDiagram-Marker">mermaid.ClassDiagram.Marker</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/mermaid/class.blood#L79" target="_blank" rel="noopener" title="mermaid.ClassDiagram.Marker on GitHub">pkg/mermaid/class.blood ↗</a></div>

```blood sig
pub enum mermaid.ClassDiagram.Marker { Plain, Arrow, Triangle, FilledDiamond, HollowDiamond }
```

Endpoint marker drawn on a UML class relation.

- `Plain`: No endpoint marker.
- `Arrow`: Open directional arrow (`<` or `>`).
- `Triangle`: Hollow triangle for inheritance or realization (`<|` or `|>`).
- `FilledDiamond`: Filled diamond for composition (`*`).
- `HollowDiamond`: Hollow diamond for aggregation (`o`).

<div class="ref-item" id="mermaid-ClassDiagram-Member-Kind"><a class="ref-name" href="#mermaid-ClassDiagram-Member-Kind">mermaid.ClassDiagram.Member.Kind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/mermaid/class.blood#L30" target="_blank" rel="noopener" title="mermaid.ClassDiagram.Member.Kind on GitHub">pkg/mermaid/class.blood ↗</a></div>

```blood sig
pub enum mermaid.ClassDiagram.Member.Kind { Attribute, Method }
```

Distinguishes class attributes from methods.

- `Attribute`: Field or property without a parameter list.
- `Method`: Operation containing a matched `(...)` parameter list.

<div class="ref-item" id="mermaid-ClassDiagram-Visibility"><a class="ref-name" href="#mermaid-ClassDiagram-Visibility">mermaid.ClassDiagram.Visibility</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/mermaid/class.blood#L8" target="_blank" rel="noopener" title="mermaid.ClassDiagram.Visibility on GitHub">pkg/mermaid/class.blood ↗</a></div>

```blood sig
pub enum mermaid.ClassDiagram.Visibility { Public, Private, Protected, Package }
```

Visibility modifier on a parsed class member.

- `Public`: Public member (`+`).
- `Private`: Private member (`-`).
- `Protected`: Protected member (`#`).
- `Package`: Package or internal member (`~`).

<div class="ref-item" id="mermaid-CornerKind"><a class="ref-name" href="#mermaid-CornerKind">mermaid.CornerKind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/mermaid/types.blood#L433" target="_blank" rel="noopener" title="mermaid.CornerKind on GitHub">pkg/mermaid/types.blood ↗</a></div>

```blood sig
pub enum mermaid.CornerKind { Rounded, Capsule, Circle, Sharp }
```

Corner geometry hint on `Fill.Rect`, mirroring `pkg/ui`'s rounded/capsule/circle/sharp quads.

<div class="ref-item" id="mermaid-Diagram"><a class="ref-name" href="#mermaid-Diagram">mermaid.Diagram</a><a class="ref-of" href="#of-mermaid-Diagram">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/mermaid/types.blood#L263" target="_blank" rel="noopener" title="mermaid.Diagram on GitHub">pkg/mermaid/types.blood ↗</a></div>

```blood sig
pub enum mermaid.Diagram { Flowchart (Flowchart), Sequence (Sequence), State (StateDiagram), Pie (Pie), Class (ClassDiagram) }
```

Top-level parsed diagram.

- `Pie (Pie)`: Parsed pie chart.
- `Class (ClassDiagram)`: Parsed class diagram.

<div class="ref-members" id="of-mermaid-Diagram">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="mermaid-Diagram-kind" data-of="mermaid.Diagram"><a class="ref-name" href="#mermaid-Diagram-kind">mermaid.Diagram.kind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/mermaid/types.blood#L274" target="_blank" rel="noopener" title="mermaid.Diagram.kind on GitHub">pkg/mermaid/types.blood ↗</a></div>

```blood sig
pub fn mermaid.Diagram.kind(d: Diagram) -> DiagramKind
```

Returns the kind tag of a parsed `Diagram`.

</div>

<div class="ref-item" id="mermaid-DiagramKind"><a class="ref-name" href="#mermaid-DiagramKind">mermaid.DiagramKind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/mermaid/types.blood#L126" target="_blank" rel="noopener" title="mermaid.DiagramKind on GitHub">pkg/mermaid/types.blood ↗</a></div>

```blood sig
pub enum mermaid.DiagramKind { Flowchart, Sequence, State, Pie, Class }
```

Supported Mermaid diagram kinds.

- `Pie`: Pie chart (`pie`).
- `Class`: Class diagram (`classDiagram`, `classDiagram-v2`).

<div class="ref-item" id="mermaid-Dir"><a class="ref-name" href="#mermaid-Dir">mermaid.Dir</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/mermaid/types.blood#L138" target="_blank" rel="noopener" title="mermaid.Dir on GitHub">pkg/mermaid/types.blood ↗</a></div>

```blood sig
pub enum mermaid.Dir { Down, Up, Right, Left }
```

Primary flow axis of a flowchart (`TD`/`TB` -> `Down`, `BT` -> `Up`, `LR` -> `Right`, `RL` -> `Left`).

<div class="ref-item" id="mermaid-EdgeLine"><a class="ref-name" href="#mermaid-EdgeLine">mermaid.EdgeLine</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/mermaid/types.blood#L166" target="_blank" rel="noopener" title="mermaid.EdgeLine on GitHub">pkg/mermaid/types.blood ↗</a></div>

```blood sig
pub enum mermaid.EdgeLine { Solid, Dotted, Thick, Invisible }
```

Visual stroke pattern for a flowchart edge.

<div class="ref-item" id="mermaid-Error"><a class="ref-name" href="#mermaid-Error">mermaid.Error</a><a class="ref-of" href="#of-mermaid-Error">3 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/mermaid/types.blood#L322" target="_blank" rel="noopener" title="mermaid.Error on GitHub">pkg/mermaid/types.blood ↗</a></div>

```blood sig
pub enum mermaid.Error { Empty, UnsupportedDiagram { header: str, line: u32, col: u32 }, Syntax { line: u32, col: u32, message: str }, LimitExceeded { kind: LimitKind, limit: u64, line: u32, col: u32 } }
```

Structured parse or layout error (all line/column coordinates are 1-based).

<div class="ref-members" id="of-mermaid-Error">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="mermaid-Error-col" data-of="mermaid.Error"><a class="ref-name" href="#mermaid-Error-col">mermaid.Error.col</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/mermaid/types.blood#L340" target="_blank" rel="noopener" title="mermaid.Error.col on GitHub">pkg/mermaid/types.blood ↗</a></div>

```blood sig
pub fn mermaid.Error.col(e: Error) -> u32
```

Returns the 1-based source column associated with `e` (`1` for `Empty`).

<div class="ref-item" id="mermaid-Error-is_recoverable" data-of="mermaid.Error"><a class="ref-name" href="#mermaid-Error-is_recoverable">mermaid.Error.is_recoverable</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/mermaid/types.blood#L350" target="_blank" rel="noopener" title="mermaid.Error.is_recoverable on GitHub">pkg/mermaid/types.blood ↗</a></div>

```blood sig
pub fn mermaid.Error.is_recoverable(e: Error) -> bool
```

True when a streaming caller may hold the last good scene instead of showing raw source.

<div class="ref-item" id="mermaid-Error-line" data-of="mermaid.Error"><a class="ref-name" href="#mermaid-Error-line">mermaid.Error.line</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/mermaid/types.blood#L330" target="_blank" rel="noopener" title="mermaid.Error.line on GitHub">pkg/mermaid/types.blood ↗</a></div>

```blood sig
pub fn mermaid.Error.line(e: Error) -> u32
```

Returns the 1-based source line associated with `e` (`1` for `Empty`).

</div>

<div class="ref-item" id="mermaid-Fill"><a class="ref-name" href="#mermaid-Fill">mermaid.Fill</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/mermaid/types.blood#L534" target="_blank" rel="noopener" title="mermaid.Fill on GitHub">pkg/mermaid/types.blood ↗</a></div>

```blood sig
pub enum mermaid.Fill { Rect { x: f32, y: f32, w: f32, h: f32, radius: f32, corners: CornerKind, color: color.Rgba, layer: u8 }, Tris { from: u32, len: u32, color: color.Rgba, layer: u8 } }
```

Filled shape command in a `Scene` (layer: 0 = cluster/frame, 1 = edge, 2 = node, 3 = overlay).

<div class="ref-item" id="mermaid-LimitKind"><a class="ref-name" href="#mermaid-LimitKind">mermaid.LimitKind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/mermaid/types.blood#L308" target="_blank" rel="noopener" title="mermaid.LimitKind on GitHub">pkg/mermaid/types.blood ↗</a></div>

```blood sig
pub enum mermaid.LimitKind { InputBytes, Nodes, Edges, Subgraphs, Depth, Dummies, Labels, Classes, Canvas }
```

Identifies which resource cap rejected a diagram.

<div class="ref-item" id="mermaid-NodeShape"><a class="ref-name" href="#mermaid-NodeShape">mermaid.NodeShape</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/mermaid/types.blood#L147" target="_blank" rel="noopener" title="mermaid.NodeShape on GitHub">pkg/mermaid/types.blood ↗</a></div>

```blood sig
pub enum mermaid.NodeShape { Rect, Rounded, Stadium, Subroutine, Cylinder, Circle, DoubleCircle, Asymmetric, Diamond, Hexagon, Parallelogram, ParallelogramAlt, Trapezoid, TrapezoidAlt }
```

Classic Mermaid bracketed flowchart node shapes.

<div class="ref-item" id="mermaid-Scene-MarkerKind"><a class="ref-name" href="#mermaid-Scene-MarkerKind">mermaid.Scene.MarkerKind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/mermaid/types.blood#L624" target="_blank" rel="noopener" title="mermaid.Scene.MarkerKind on GitHub">pkg/mermaid/types.blood ↗</a></div>

```blood sig
pub enum mermaid.Scene.MarkerKind { FilledArrow, OpenArrow, HollowTriangle, FilledDiamond, HollowDiamond, Circle, Cross, StartDot, EndBullseye }
```

Semantic kind of an endpoint or pseudo-state marker in `Scene.markers`.

<div class="ref-item" id="mermaid-SeqArrow"><a class="ref-name" href="#mermaid-SeqArrow">mermaid.SeqArrow</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/mermaid/sequence.blood#L31" target="_blank" rel="noopener" title="mermaid.SeqArrow on GitHub">pkg/mermaid/sequence.blood ↗</a></div>

```blood sig
pub enum mermaid.SeqArrow { None, Filled, Open, Cross }
```

Arrowhead style on a sequence message endpoint.

<div class="ref-item" id="mermaid-SeqBlockKind"><a class="ref-name" href="#mermaid-SeqBlockKind">mermaid.SeqBlockKind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/mermaid/sequence.blood#L48" target="_blank" rel="noopener" title="mermaid.SeqBlockKind on GitHub">pkg/mermaid/sequence.blood ↗</a></div>

```blood sig
pub enum mermaid.SeqBlockKind { Loop, Alt, Opt, Par, Critical, Break, Rect }
```

Grouping frame kind in a `Sequence` diagram.

<div class="ref-item" id="mermaid-SeqEvent"><a class="ref-name" href="#mermaid-SeqEvent">mermaid.SeqEvent</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/mermaid/sequence.blood#L60" target="_blank" rel="noopener" title="mermaid.SeqEvent on GitHub">pkg/mermaid/sequence.blood ↗</a></div>

```blood sig
pub enum mermaid.SeqEvent { Message { from: u32, to: u32, dotted: bool, head_from: SeqArrow, head_to: SeqArrow, label: str, activate_to: bool, deactivate_from: bool }, Note { pos: SeqNotePos, from: u32, to: u32, text: str }, Activate { who: u32 }, Deactivate { who: u32 }, BlockStart { kind: SeqBlockKind, label: str, fill: std.Option<color.Rgba> }, BlockDivider { label: str }, BlockEnd }
```

One parsed statement inside a `Sequence` diagram body.

<div class="ref-item" id="mermaid-SeqNotePos"><a class="ref-name" href="#mermaid-SeqNotePos">mermaid.SeqNotePos</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/mermaid/sequence.blood#L40" target="_blank" rel="noopener" title="mermaid.SeqNotePos on GitHub">pkg/mermaid/sequence.blood ↗</a></div>

```blood sig
pub enum mermaid.SeqNotePos { LeftOf, RightOf, Over }
```

Placement of a `Note` relative to its target participant(s).

<div class="ref-item" id="mermaid-StrokeKind"><a class="ref-name" href="#mermaid-StrokeKind">mermaid.StrokeKind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/mermaid/types.blood#L541" target="_blank" rel="noopener" title="mermaid.StrokeKind on GitHub">pkg/mermaid/types.blood ↗</a></div>

```blood sig
pub enum mermaid.StrokeKind { Line, QuadBezier, Arc }
```

Analytic SDF stroke kind matching `ui.engine.StrokeInst` (`Line`, `QuadBezier`, `Arc`).

<div class="ref-item" id="mermaid-TextAlign"><a class="ref-name" href="#mermaid-TextAlign">mermaid.TextAlign</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/mermaid/types.blood#L425" target="_blank" rel="noopener" title="mermaid.TextAlign on GitHub">pkg/mermaid/types.blood ↗</a></div>

```blood sig
pub enum mermaid.TextAlign { Left, Center, Right }
```

Horizontal text alignment for a laid-out `Label`.

<div class="ref-item" id="mermaid-TextOptions-Charset"><a class="ref-name" href="#mermaid-TextOptions-Charset">mermaid.TextOptions.Charset</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/mermaid/text.blood#L6" target="_blank" rel="noopener" title="mermaid.TextOptions.Charset on GitHub">pkg/mermaid/text.blood ↗</a></div>

```blood sig
pub enum mermaid.TextOptions.Charset { Unicode, Ascii }
```

Character repertoire used when rendering a diagram onto a monospace cell grid.


## Functions

<div class="ref-item" id="mermaid-layout"><a class="ref-name" href="#mermaid-layout">mermaid.layout</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/mermaid/mermaid.blood#L82" target="_blank" rel="noopener" title="mermaid.layout on GitHub">pkg/mermaid/mermaid.blood ↗</a></div>

```blood sig
pub fn mermaid.layout(diagram: Diagram, style: Style) -> Scene fails { Error }
```

Lays out `diagram` using the deterministic `HeadlessMeasure` text estimator.

<div class="ref-item" id="mermaid-layout_class"><a class="ref-name" href="#mermaid-layout_class">mermaid.layout_class</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/mermaid/mermaid.blood#L119" target="_blank" rel="noopener" title="mermaid.layout_class on GitHub">pkg/mermaid/mermaid.blood ↗</a></div>

```blood sig
pub fn mermaid.layout_class<M: TextMeasure>(diagram: ClassDiagram, style: Style, m: M) -> Scene fails { Error }
```

Lays out a parsed `ClassDiagram` into a vector `Scene` using `m`.

<div class="ref-item" id="mermaid-layout_flowchart"><a class="ref-name" href="#mermaid-layout_flowchart">mermaid.layout_flowchart</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/mermaid/mermaid.blood#L98" target="_blank" rel="noopener" title="mermaid.layout_flowchart on GitHub">pkg/mermaid/mermaid.blood ↗</a></div>

```blood sig
pub fn mermaid.layout_flowchart<M: TextMeasure>(chart: Flowchart, style: Style, m: M) -> Scene fails { Error }
```

Lays out a parsed `Flowchart` into a vector `Scene` using `m`.

<div class="ref-item" id="mermaid-layout_pie"><a class="ref-name" href="#mermaid-layout_pie">mermaid.layout_pie</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/mermaid/mermaid.blood#L114" target="_blank" rel="noopener" title="mermaid.layout_pie on GitHub">pkg/mermaid/mermaid.blood ↗</a></div>

```blood sig
pub fn mermaid.layout_pie<M: TextMeasure>(pie: Pie, style: Style, m: M) -> Scene fails { Error }
```

Lays out a parsed `Pie` chart into a vector `Scene` using `m`.

<div class="ref-item" id="mermaid-layout_sequence"><a class="ref-name" href="#mermaid-layout_sequence">mermaid.layout_sequence</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/mermaid/mermaid.blood#L104" target="_blank" rel="noopener" title="mermaid.layout_sequence on GitHub">pkg/mermaid/mermaid.blood ↗</a></div>

```blood sig
pub fn mermaid.layout_sequence<M: TextMeasure>(seq: Sequence, style: Style, m: M) -> Scene fails { Error }
```

Lays out a parsed `Sequence` diagram into a vector `Scene` using `m`.

<div class="ref-item" id="mermaid-layout_state"><a class="ref-name" href="#mermaid-layout_state">mermaid.layout_state</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/mermaid/mermaid.blood#L109" target="_blank" rel="noopener" title="mermaid.layout_state on GitHub">pkg/mermaid/mermaid.blood ↗</a></div>

```blood sig
pub fn mermaid.layout_state<M: TextMeasure>(sd: StateDiagram, style: Style, m: M) -> Scene fails { Error }
```

Lays out a parsed `StateDiagram` into a vector `Scene` using `m`.

<div class="ref-item" id="mermaid-layout_with"><a class="ref-name" href="#mermaid-layout_with">mermaid.layout_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/mermaid/mermaid.blood#L87" target="_blank" rel="noopener" title="mermaid.layout_with on GitHub">pkg/mermaid/mermaid.blood ↗</a></div>

```blood sig
pub fn mermaid.layout_with<M: TextMeasure>(diagram: Diagram, style: Style, m: M) -> Scene fails { Error }
```

Lays out `diagram` using a caller-supplied `TextMeasure` implementation.

<div class="ref-item" id="mermaid-may_draw"><a class="ref-name" href="#mermaid-may_draw">mermaid.may_draw</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/mermaid/mermaid.blood#L6" target="_blank" rel="noopener" title="mermaid.may_draw on GitHub">pkg/mermaid/mermaid.blood ↗</a></div>

```blood sig
pub fn mermaid.may_draw(src: str) -> bool
```

Returns true when `src` is empty/comments-only or begins with a supported diagram header.
Streaming callers use this to suppress flashing raw source while an open fence arrives.

<div class="ref-item" id="mermaid-parse"><a class="ref-name" href="#mermaid-parse">mermaid.parse</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/mermaid/mermaid.blood#L17" target="_blank" rel="noopener" title="mermaid.parse on GitHub">pkg/mermaid/mermaid.blood ↗</a></div>

```blood sig
pub fn mermaid.parse(src: str) -> Diagram fails { Error }
```

Parses `src` with default resource limits.

<div class="ref-item" id="mermaid-parse_class"><a class="ref-name" href="#mermaid-parse_class">mermaid.parse_class</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/mermaid/mermaid.blood#L76" target="_blank" rel="noopener" title="mermaid.parse_class on GitHub">pkg/mermaid/mermaid.blood ↗</a></div>

```blood sig
pub fn mermaid.parse_class(src: str, limits: Limits = Limits {}) -> ClassDiagram fails { Error }
```

Parses a Mermaid `classDiagram` or `classDiagram-v2` enforcing `limits` (clamped to package ceilings).

<div class="ref-item" id="mermaid-parse_flowchart"><a class="ref-name" href="#mermaid-parse_flowchart">mermaid.parse_flowchart</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/mermaid/mermaid.blood#L51" target="_blank" rel="noopener" title="mermaid.parse_flowchart on GitHub">pkg/mermaid/mermaid.blood ↗</a></div>

```blood sig
pub fn mermaid.parse_flowchart(src: str, limits: Limits) -> Flowchart fails { Error }
```

Parses a Mermaid `flowchart` or `graph` diagram enforcing `limits`.

<div class="ref-item" id="mermaid-parse_pie"><a class="ref-name" href="#mermaid-parse_pie">mermaid.parse_pie</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/mermaid/mermaid.blood#L70" target="_blank" rel="noopener" title="mermaid.parse_pie on GitHub">pkg/mermaid/mermaid.blood ↗</a></div>

```blood sig
pub fn mermaid.parse_pie(src: str, limits: Limits = Limits {}) -> Pie fails { Error }
```

Parses a Mermaid `pie` chart enforcing `limits` (clamped to package ceilings).
Duplicate slice labels keep the first entry after validating the duplicate's value.

<div class="ref-item" id="mermaid-parse_sequence"><a class="ref-name" href="#mermaid-parse_sequence">mermaid.parse_sequence</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/mermaid/mermaid.blood#L57" target="_blank" rel="noopener" title="mermaid.parse_sequence on GitHub">pkg/mermaid/mermaid.blood ↗</a></div>

```blood sig
pub fn mermaid.parse_sequence(src: str, limits: Limits) -> Sequence fails { Error }
```

Parses a Mermaid `sequenceDiagram` enforcing `limits`.

<div class="ref-item" id="mermaid-parse_state"><a class="ref-name" href="#mermaid-parse_state">mermaid.parse_state</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/mermaid/mermaid.blood#L63" target="_blank" rel="noopener" title="mermaid.parse_state on GitHub">pkg/mermaid/mermaid.blood ↗</a></div>

```blood sig
pub fn mermaid.parse_state(src: str, limits: Limits) -> StateDiagram fails { Error }
```

Parses a Mermaid `stateDiagram` or `stateDiagram-v2` enforcing `limits`.

<div class="ref-item" id="mermaid-parse_with_limits"><a class="ref-name" href="#mermaid-parse_with_limits">mermaid.parse_with_limits</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/mermaid/mermaid.blood#L39" target="_blank" rel="noopener" title="mermaid.parse_with_limits on GitHub">pkg/mermaid/mermaid.blood ↗</a></div>

```blood sig
pub fn mermaid.parse_with_limits(src: str, limits: Limits) -> Diagram fails { Error }
```

Parses `src` enforcing `limits` (clamped to package ceilings).

<div class="ref-item" id="mermaid-render_svg"><a class="ref-name" href="#mermaid-render_svg">mermaid.render_svg</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/mermaid/mermaid.blood#L134" target="_blank" rel="noopener" title="mermaid.render_svg on GitHub">pkg/mermaid/mermaid.blood ↗</a></div>

```blood sig
pub fn mermaid.render_svg(src: str, style: Style) -> str fails { Error }
```

Parses, lays out with `HeadlessMeasure`, and renders `src` to standalone static SVG 1.1.

<div class="ref-item" id="mermaid-render_svg_bare"><a class="ref-name" href="#mermaid-render_svg_bare">mermaid.render_svg_bare</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/mermaid/mermaid.blood#L139" target="_blank" rel="noopener" title="mermaid.render_svg_bare on GitHub">pkg/mermaid/mermaid.blood ↗</a></div>

```blood sig
pub fn mermaid.render_svg_bare(src: str, style: Style) -> str fails { Error }
```

Parses, lays out with `HeadlessMeasure`, and renders `src` to a bare static `<svg>`.

<div class="ref-item" id="mermaid-render_svg_with"><a class="ref-name" href="#mermaid-render_svg_with">mermaid.render_svg_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/mermaid/mermaid.blood#L144" target="_blank" rel="noopener" title="mermaid.render_svg_with on GitHub">pkg/mermaid/mermaid.blood ↗</a></div>

```blood sig
pub fn mermaid.render_svg_with<M: TextMeasure>(src: str, style: Style, m: M, standalone: bool) -> str fails { Error }
```

Parses, lays out with `m`, and renders `src` to static SVG 1.1.

<div class="ref-item" id="mermaid-render_text"><a class="ref-name" href="#mermaid-render_text">mermaid.render_text</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/mermaid/mermaid.blood#L157" target="_blank" rel="noopener" title="mermaid.render_text on GitHub">pkg/mermaid/mermaid.blood ↗</a></div>

```blood sig
pub fn mermaid.render_text(src: str, options: TextOptions = TextOptions {}) -> str fails { Error }
```

Parses, lays out with cell-aligned monospace metrics, and renders `src` to plain text.
Pie charts render as horizontal bar charts with percentages and labels.

<div class="ref-item" id="mermaid-to_svg"><a class="ref-name" href="#mermaid-to_svg">mermaid.to_svg</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/mermaid/mermaid.blood#L124" target="_blank" rel="noopener" title="mermaid.to_svg on GitHub">pkg/mermaid/mermaid.blood ↗</a></div>

```blood sig
pub fn mermaid.to_svg(scene: Scene, style: Style) -> str
```

Serializes `scene` as a standalone static SVG 1.1 document (no scripts or foreignObject).

<div class="ref-item" id="mermaid-to_svg_bare"><a class="ref-name" href="#mermaid-to_svg_bare">mermaid.to_svg_bare</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/mermaid/mermaid.blood#L129" target="_blank" rel="noopener" title="mermaid.to_svg_bare on GitHub">pkg/mermaid/mermaid.blood ↗</a></div>

```blood sig
pub fn mermaid.to_svg_bare(scene: Scene, style: Style) -> str
```

Serializes `scene` as a bare static `<svg>` fragment without background rect or XML wrapper.

<div class="ref-item" id="mermaid-to_text"><a class="ref-name" href="#mermaid-to_text">mermaid.to_text</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/mermaid/mermaid.blood#L151" target="_blank" rel="noopener" title="mermaid.to_text on GitHub">pkg/mermaid/mermaid.blood ↗</a></div>

```blood sig
pub fn mermaid.to_text(scene: Scene, options: TextOptions = TextOptions {}) -> str
```

Renders a laid-out `Scene` onto a bounded monospace character grid.


## Constants

<div class="ref-item" id="mermaid-DEFAULT_MAX_DEPTH"><a class="ref-name" href="#mermaid-DEFAULT_MAX_DEPTH">mermaid.DEFAULT_MAX_DEPTH</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/mermaid/types.blood#L21" target="_blank" rel="noopener" title="mermaid.DEFAULT_MAX_DEPTH on GitHub">pkg/mermaid/types.blood ↗</a></div>

```blood sig
pub const mermaid.DEFAULT_MAX_DEPTH: u32
```

Default cap on nested subgraph depth.

<div class="ref-item" id="mermaid-DEFAULT_MAX_EDGES"><a class="ref-name" href="#mermaid-DEFAULT_MAX_EDGES">mermaid.DEFAULT_MAX_EDGES</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/mermaid/types.blood#L13" target="_blank" rel="noopener" title="mermaid.DEFAULT_MAX_EDGES on GitHub">pkg/mermaid/types.blood ↗</a></div>

```blood sig
pub const mermaid.DEFAULT_MAX_EDGES: u32
```

Default cap on parsed edges per diagram.

<div class="ref-item" id="mermaid-DEFAULT_MAX_INPUT_BYTES"><a class="ref-name" href="#mermaid-DEFAULT_MAX_INPUT_BYTES">mermaid.DEFAULT_MAX_INPUT_BYTES</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/mermaid/types.blood#L5" target="_blank" rel="noopener" title="mermaid.DEFAULT_MAX_INPUT_BYTES on GitHub">pkg/mermaid/types.blood ↗</a></div>

```blood sig
pub const mermaid.DEFAULT_MAX_INPUT_BYTES: u64
```

Maximum default input size accepted by the parser (256 KiB).

<div class="ref-item" id="mermaid-DEFAULT_MAX_NODES"><a class="ref-name" href="#mermaid-DEFAULT_MAX_NODES">mermaid.DEFAULT_MAX_NODES</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/mermaid/types.blood#L9" target="_blank" rel="noopener" title="mermaid.DEFAULT_MAX_NODES on GitHub">pkg/mermaid/types.blood ↗</a></div>

```blood sig
pub const mermaid.DEFAULT_MAX_NODES: u32
```

Default cap on parsed nodes per diagram.

<div class="ref-item" id="mermaid-DEFAULT_MAX_SUBGRAPHS"><a class="ref-name" href="#mermaid-DEFAULT_MAX_SUBGRAPHS">mermaid.DEFAULT_MAX_SUBGRAPHS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/mermaid/types.blood#L17" target="_blank" rel="noopener" title="mermaid.DEFAULT_MAX_SUBGRAPHS on GitHub">pkg/mermaid/types.blood ↗</a></div>

```blood sig
pub const mermaid.DEFAULT_MAX_SUBGRAPHS: u32
```

Default cap on parsed subgraphs per diagram.

<div class="ref-item" id="mermaid-MAX_CANVAS_DIM"><a class="ref-name" href="#mermaid-MAX_CANVAS_DIM">mermaid.MAX_CANVAS_DIM</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/mermaid/types.blood#L45" target="_blank" rel="noopener" title="mermaid.MAX_CANVAS_DIM on GitHub">pkg/mermaid/types.blood ↗</a></div>

```blood sig
pub const mermaid.MAX_CANVAS_DIM: f32
```

Maximum supported canvas width or height in layout points.

<div class="ref-item" id="mermaid-MAX_CLASS_DEFS"><a class="ref-name" href="#mermaid-MAX_CLASS_DEFS">mermaid.MAX_CLASS_DEFS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/mermaid/types.blood#L37" target="_blank" rel="noopener" title="mermaid.MAX_CLASS_DEFS on GitHub">pkg/mermaid/types.blood ↗</a></div>

```blood sig
pub const mermaid.MAX_CLASS_DEFS: u32
```

Maximum `classDef` definitions per diagram.

<div class="ref-item" id="mermaid-MAX_CLASS_NAME_BYTES"><a class="ref-name" href="#mermaid-MAX_CLASS_NAME_BYTES">mermaid.MAX_CLASS_NAME_BYTES</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/mermaid/types.blood#L41" target="_blank" rel="noopener" title="mermaid.MAX_CLASS_NAME_BYTES on GitHub">pkg/mermaid/types.blood ↗</a></div>

```blood sig
pub const mermaid.MAX_CLASS_NAME_BYTES: u64
```

Maximum UTF-8 bytes permitted in a single class name identifier.

<div class="ref-item" id="mermaid-MAX_CLASSES_PER_NODE"><a class="ref-name" href="#mermaid-MAX_CLASSES_PER_NODE">mermaid.MAX_CLASSES_PER_NODE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/mermaid/types.blood#L39" target="_blank" rel="noopener" title="mermaid.MAX_CLASSES_PER_NODE on GitHub">pkg/mermaid/types.blood ↗</a></div>

```blood sig
pub const mermaid.MAX_CLASSES_PER_NODE: u32
```

Maximum distinct classes assigned to a single node or subgraph.

<div class="ref-item" id="mermaid-MAX_DEPTH_CEILING"><a class="ref-name" href="#mermaid-MAX_DEPTH_CEILING">mermaid.MAX_DEPTH_CEILING</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/mermaid/types.blood#L23" target="_blank" rel="noopener" title="mermaid.MAX_DEPTH_CEILING on GitHub">pkg/mermaid/types.blood ↗</a></div>

```blood sig
pub const mermaid.MAX_DEPTH_CEILING: u32
```

Hard upper ceiling on `Limits.max_depth`.

<div class="ref-item" id="mermaid-MAX_DUMMIES"><a class="ref-name" href="#mermaid-MAX_DUMMIES">mermaid.MAX_DUMMIES</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/mermaid/types.blood#L27" target="_blank" rel="noopener" title="mermaid.MAX_DUMMIES on GitHub">pkg/mermaid/types.blood ↗</a></div>

```blood sig
pub const mermaid.MAX_DUMMIES: u32
```

Maximum virtual dummy nodes created when splitting long edges across ranks.

<div class="ref-item" id="mermaid-MAX_EDGES_CEILING"><a class="ref-name" href="#mermaid-MAX_EDGES_CEILING">mermaid.MAX_EDGES_CEILING</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/mermaid/types.blood#L15" target="_blank" rel="noopener" title="mermaid.MAX_EDGES_CEILING on GitHub">pkg/mermaid/types.blood ↗</a></div>

```blood sig
pub const mermaid.MAX_EDGES_CEILING: u32
```

Hard upper ceiling on `Limits.max_edges`.

<div class="ref-item" id="mermaid-MAX_INPUT_BYTES_CEILING"><a class="ref-name" href="#mermaid-MAX_INPUT_BYTES_CEILING">mermaid.MAX_INPUT_BYTES_CEILING</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/mermaid/types.blood#L7" target="_blank" rel="noopener" title="mermaid.MAX_INPUT_BYTES_CEILING on GitHub">pkg/mermaid/types.blood ↗</a></div>

```blood sig
pub const mermaid.MAX_INPUT_BYTES_CEILING: u64
```

Hard upper ceiling on `Limits.max_input_bytes` (1 MiB).

<div class="ref-item" id="mermaid-MAX_LABEL_BYTES"><a class="ref-name" href="#mermaid-MAX_LABEL_BYTES">mermaid.MAX_LABEL_BYTES</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/mermaid/types.blood#L29" target="_blank" rel="noopener" title="mermaid.MAX_LABEL_BYTES on GitHub">pkg/mermaid/types.blood ↗</a></div>

```blood sig
pub const mermaid.MAX_LABEL_BYTES: u64
```

Maximum UTF-8 bytes permitted in a single decoded label.

<div class="ref-item" id="mermaid-MAX_LABEL_LINES"><a class="ref-name" href="#mermaid-MAX_LABEL_LINES">mermaid.MAX_LABEL_LINES</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/mermaid/types.blood#L31" target="_blank" rel="noopener" title="mermaid.MAX_LABEL_LINES on GitHub">pkg/mermaid/types.blood ↗</a></div>

```blood sig
pub const mermaid.MAX_LABEL_LINES: u64
```

Maximum lines permitted in a single label after line-break normalization or wrapping.

<div class="ref-item" id="mermaid-MAX_MINLEN"><a class="ref-name" href="#mermaid-MAX_MINLEN">mermaid.MAX_MINLEN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/mermaid/types.blood#L25" target="_blank" rel="noopener" title="mermaid.MAX_MINLEN on GitHub">pkg/mermaid/types.blood ↗</a></div>

```blood sig
pub const mermaid.MAX_MINLEN: u8
```

Maximum rank span multiplier (`minlen`) parsed from extended edge arrows.

<div class="ref-item" id="mermaid-MAX_NODES_CEILING"><a class="ref-name" href="#mermaid-MAX_NODES_CEILING">mermaid.MAX_NODES_CEILING</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/mermaid/types.blood#L11" target="_blank" rel="noopener" title="mermaid.MAX_NODES_CEILING on GitHub">pkg/mermaid/types.blood ↗</a></div>

```blood sig
pub const mermaid.MAX_NODES_CEILING: u32
```

Hard upper ceiling on `Limits.max_nodes`.

<div class="ref-item" id="mermaid-MAX_SUBGRAPHS_CEILING"><a class="ref-name" href="#mermaid-MAX_SUBGRAPHS_CEILING">mermaid.MAX_SUBGRAPHS_CEILING</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/mermaid/types.blood#L19" target="_blank" rel="noopener" title="mermaid.MAX_SUBGRAPHS_CEILING on GitHub">pkg/mermaid/types.blood ↗</a></div>

```blood sig
pub const mermaid.MAX_SUBGRAPHS_CEILING: u32
```

Hard upper ceiling on `Limits.max_subgraphs`.

<div class="ref-item" id="mermaid-MAX_TOTAL_CLASS_BYTES"><a class="ref-name" href="#mermaid-MAX_TOTAL_CLASS_BYTES">mermaid.MAX_TOTAL_CLASS_BYTES</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/mermaid/types.blood#L43" target="_blank" rel="noopener" title="mermaid.MAX_TOTAL_CLASS_BYTES on GitHub">pkg/mermaid/types.blood ↗</a></div>

```blood sig
pub const mermaid.MAX_TOTAL_CLASS_BYTES: u64
```

Maximum cumulative UTF-8 bytes of class names stored across nodes, subgraphs, and class definitions.

<div class="ref-item" id="mermaid-MAX_TOTAL_LABEL_BYTES"><a class="ref-name" href="#mermaid-MAX_TOTAL_LABEL_BYTES">mermaid.MAX_TOTAL_LABEL_BYTES</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/mermaid/types.blood#L33" target="_blank" rel="noopener" title="mermaid.MAX_TOTAL_LABEL_BYTES on GitHub">pkg/mermaid/types.blood ↗</a></div>

```blood sig
pub const mermaid.MAX_TOTAL_LABEL_BYTES: u64
```

Maximum cumulative decoded label bytes stored across all nodes, edges, and subgraphs.

<div class="ref-item" id="mermaid-MAX_TOTAL_LABELS"><a class="ref-name" href="#mermaid-MAX_TOTAL_LABELS">mermaid.MAX_TOTAL_LABELS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/mermaid/types.blood#L35" target="_blank" rel="noopener" title="mermaid.MAX_TOTAL_LABELS on GitHub">pkg/mermaid/types.blood ↗</a></div>

```blood sig
pub const mermaid.MAX_TOTAL_LABELS: u64
```

Maximum cumulative label lines emitted across a diagram.

<div class="ref-item" id="mermaid-TRI_SHARP_AB"><a class="ref-name" href="#mermaid-TRI_SHARP_AB">mermaid.TRI_SHARP_AB</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/mermaid/types.blood#L49" target="_blank" rel="noopener" title="mermaid.TRI_SHARP_AB on GitHub">pkg/mermaid/types.blood ↗</a></div>

```blood sig
pub const mermaid.TRI_SHARP_AB: u32
```

Interior-edge flags on `SceneTri.sharp_bits`, matching `ui.engine.TRI_SHARP_*` verbatim so
adjacent triangulated fill pieces render with zero hairline seams.

<div class="ref-item" id="mermaid-TRI_SHARP_BC"><a class="ref-name" href="#mermaid-TRI_SHARP_BC">mermaid.TRI_SHARP_BC</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/mermaid/types.blood#L50" target="_blank" rel="noopener" title="mermaid.TRI_SHARP_BC on GitHub">pkg/mermaid/types.blood ↗</a></div>

```blood sig
pub const mermaid.TRI_SHARP_BC: u32
```

<div class="ref-item" id="mermaid-TRI_SHARP_CA"><a class="ref-name" href="#mermaid-TRI_SHARP_CA">mermaid.TRI_SHARP_CA</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/mermaid/types.blood#L51" target="_blank" rel="noopener" title="mermaid.TRI_SHARP_CA on GitHub">pkg/mermaid/types.blood ↗</a></div>

```blood sig
pub const mermaid.TRI_SHARP_CA: u32
```


## Trait implementations

<p class="ref-impls"><code id="mermaid-ClassDiagram-Eq_for_Class">Eq for mermaid.ClassDiagram.Class</code> <code id="mermaid-ClassDiagram-Eq_for_Classifier">Eq for mermaid.ClassDiagram.Classifier</code> <code id="mermaid-ClassDiagram-Eq_for_Marker">Eq for mermaid.ClassDiagram.Marker</code> <code id="mermaid-ClassDiagram-Eq_for_Member">Eq for mermaid.ClassDiagram.Member</code> <code id="mermaid-ClassDiagram-Eq_for_Namespace">Eq for mermaid.ClassDiagram.Namespace</code> <code id="mermaid-ClassDiagram-Eq_for_OpenNamespace">Eq for mermaid.ClassDiagram.OpenNamespace</code> <code id="mermaid-ClassDiagram-Eq_for_ParsedOperator">Eq for mermaid.ClassDiagram.ParsedOperator</code> <code id="mermaid-ClassDiagram-Eq_for_Relation">Eq for mermaid.ClassDiagram.Relation</code> <code id="mermaid-ClassDiagram-Eq_for_TildeKind">Eq for mermaid.ClassDiagram.TildeKind</code> <code id="mermaid-ClassDiagram-Eq_for_TildeMark">Eq for mermaid.ClassDiagram.TildeMark</code> <code id="mermaid-ClassDiagram-Eq_for_TildeRole">Eq for mermaid.ClassDiagram.TildeRole</code> <code id="mermaid-ClassDiagram-Eq_for_Visibility">Eq for mermaid.ClassDiagram.Visibility</code> <code id="mermaid-ClassDiagram-Member-Eq_for_Kind">Eq for mermaid.ClassDiagram.Member.Kind</code> <code id="mermaid-ClassDiagram-Member-Show_for_Kind">Show for mermaid.ClassDiagram.Member.Kind</code> <code id="mermaid-ClassDiagram-Show_for_Class">Show for mermaid.ClassDiagram.Class</code> <code id="mermaid-ClassDiagram-Show_for_Classifier">Show for mermaid.ClassDiagram.Classifier</code> <code id="mermaid-ClassDiagram-Show_for_Marker">Show for mermaid.ClassDiagram.Marker</code> <code id="mermaid-ClassDiagram-Show_for_Member">Show for mermaid.ClassDiagram.Member</code> <code id="mermaid-ClassDiagram-Show_for_Namespace">Show for mermaid.ClassDiagram.Namespace</code> <code id="mermaid-ClassDiagram-Show_for_Relation">Show for mermaid.ClassDiagram.Relation</code> <code id="mermaid-ClassDiagram-Show_for_Visibility">Show for mermaid.ClassDiagram.Visibility</code> <code id="mermaid-CompartmentBox-Eq_for_Decoration">Eq for mermaid.CompartmentBox.Decoration</code> <code id="mermaid-Default_for_ClassId">Default for mermaid.ClassId</code> <code id="mermaid-Default_for_EdgeId">Default for mermaid.EdgeId</code> <code id="mermaid-Default_for_NodeId">Default for mermaid.NodeId</code> <code id="mermaid-Default_for_SubgraphId">Default for mermaid.SubgraphId</code> <code id="mermaid-Eq_for_ArrowHead">Eq for mermaid.ArrowHead</code> <code id="mermaid-Eq_for_CellMeasure">Eq for mermaid.CellMeasure</code> <code id="mermaid-Eq_for_ClassDiagram">Eq for mermaid.ClassDiagram</code> <code id="mermaid-Eq_for_ClassId">Eq for mermaid.ClassId</code> <code id="mermaid-Eq_for_CornerKind">Eq for mermaid.CornerKind</code> <code id="mermaid-Eq_for_DiagramKind">Eq for mermaid.DiagramKind</code> <code id="mermaid-Eq_for_Dir">Eq for mermaid.Dir</code> <code id="mermaid-Eq_for_EdgeEndMarker">Eq for mermaid.EdgeEndMarker</code> <code id="mermaid-Eq_for_EdgeId">Eq for mermaid.EdgeId</code> <code id="mermaid-Eq_for_EdgeLine">Eq for mermaid.EdgeLine</code> <code id="mermaid-Eq_for_EdgeLoopKind">Eq for mermaid.EdgeLoopKind</code> <code id="mermaid-Eq_for_EndpointSide">Eq for mermaid.EndpointSide</code> <code id="mermaid-Eq_for_Error">Eq for mermaid.Error</code> <code id="mermaid-Eq_for_Fill">Eq for mermaid.Fill</code> <code id="mermaid-Eq_for_FontSpec">Eq for mermaid.FontSpec</code> <code id="mermaid-Eq_for_HeadlessMeasure">Eq for mermaid.HeadlessMeasure</code> <code id="mermaid-Eq_for_LayPavBlock">Eq for mermaid.LayPavBlock</code> <code id="mermaid-Eq_for_LayVNode">Eq for mermaid.LayVNode</code> <code id="mermaid-Eq_for_LimitKind">Eq for mermaid.LimitKind</code> <code id="mermaid-Eq_for_Limits">Eq for mermaid.Limits</code> <code id="mermaid-Eq_for_NodeId">Eq for mermaid.NodeId</code> <code id="mermaid-Eq_for_NodeShape">Eq for mermaid.NodeShape</code> <code id="mermaid-Eq_for_NodeStyle">Eq for mermaid.NodeStyle</code> <code id="mermaid-Eq_for_Pie">Eq for mermaid.Pie</code> <code id="mermaid-Eq_for_Pt">Eq for mermaid.Pt</code> <code id="mermaid-Eq_for_QuotedLimit">Eq for mermaid.QuotedLimit</code> <code id="mermaid-Eq_for_QuotedNewlines">Eq for mermaid.QuotedNewlines</code> <code id="mermaid-Eq_for_QuoteScan">Eq for mermaid.QuoteScan</code> <code id="mermaid-Eq_for_Rect">Eq for mermaid.Rect</code> <code id="mermaid-Eq_for_RteBendCell">Eq for mermaid.RteBendCell</code> <code id="mermaid-Eq_for_SceneTri">Eq for mermaid.SceneTri</code> <code id="mermaid-Eq_for_SeqArrow">Eq for mermaid.SeqArrow</code> <code id="mermaid-Eq_for_SeqBlockKind">Eq for mermaid.SeqBlockKind</code> <code id="mermaid-Eq_for_SeqEvent">Eq for mermaid.SeqEvent</code> <code id="mermaid-Eq_for_SeqNotePos">Eq for mermaid.SeqNotePos</code> <code id="mermaid-Eq_for_SeqParticipant">Eq for mermaid.SeqParticipant</code> <code id="mermaid-Eq_for_Sequence">Eq for mermaid.Sequence</code> <code id="mermaid-Eq_for_StateNodeKind">Eq for mermaid.StateNodeKind</code> <code id="mermaid-Eq_for_StmtBrace">Eq for mermaid.StmtBrace</code> <code id="mermaid-Eq_for_StmtSemicolon">Eq for mermaid.StmtSemicolon</code> <code id="mermaid-Eq_for_Stroke">Eq for mermaid.Stroke</code> <code id="mermaid-Eq_for_StrokeKind">Eq for mermaid.StrokeKind</code> <code id="mermaid-Eq_for_StrokeStyle">Eq for mermaid.StrokeStyle</code> <code id="mermaid-Eq_for_Style">Eq for mermaid.Style</code> <code id="mermaid-Eq_for_SubgraphId">Eq for mermaid.SubgraphId</code> <code id="mermaid-Eq_for_TextAlign">Eq for mermaid.TextAlign</code> <code id="mermaid-Eq_for_TextBox">Eq for mermaid.TextBox</code> <code id="mermaid-Eq_for_TextOptions">Eq for mermaid.TextOptions</code> <code id="mermaid-Hash_for_ArrowHead">Hash for mermaid.ArrowHead</code> <code id="mermaid-Hash_for_ClassId">Hash for mermaid.ClassId</code> <code id="mermaid-Hash_for_DiagramKind">Hash for mermaid.DiagramKind</code> <code id="mermaid-Hash_for_Dir">Hash for mermaid.Dir</code> <code id="mermaid-Hash_for_EdgeId">Hash for mermaid.EdgeId</code> <code id="mermaid-Hash_for_EdgeLine">Hash for mermaid.EdgeLine</code> <code id="mermaid-Hash_for_NodeId">Hash for mermaid.NodeId</code> <code id="mermaid-Hash_for_NodeShape">Hash for mermaid.NodeShape</code> <code id="mermaid-Hash_for_SubgraphId">Hash for mermaid.SubgraphId</code> <code id="mermaid-Ord_for_ArrowHead">Ord for mermaid.ArrowHead</code> <code id="mermaid-Ord_for_ClassId">Ord for mermaid.ClassId</code> <code id="mermaid-Ord_for_DiagramKind">Ord for mermaid.DiagramKind</code> <code id="mermaid-Ord_for_Dir">Ord for mermaid.Dir</code> <code id="mermaid-Ord_for_EdgeId">Ord for mermaid.EdgeId</code> <code id="mermaid-Ord_for_EdgeLine">Ord for mermaid.EdgeLine</code> <code id="mermaid-Ord_for_NodeId">Ord for mermaid.NodeId</code> <code id="mermaid-Ord_for_NodeShape">Ord for mermaid.NodeShape</code> <code id="mermaid-Ord_for_RteBendCell">Ord for mermaid.RteBendCell</code> <code id="mermaid-Ord_for_SubgraphId">Ord for mermaid.SubgraphId</code> <code id="mermaid-Ordinal_for_ClassId">std.arena.Ordinal for mermaid.ClassId</code> <code id="mermaid-Ordinal_for_EdgeId">std.arena.Ordinal for mermaid.EdgeId</code> <code id="mermaid-Ordinal_for_NodeId">std.arena.Ordinal for mermaid.NodeId</code> <code id="mermaid-Ordinal_for_SubgraphId">std.arena.Ordinal for mermaid.SubgraphId</code> <code id="mermaid-Pie-Eq_for_FanClosure">Eq for mermaid.Pie.FanClosure</code> <code id="mermaid-Pie-Eq_for_Slice">Eq for mermaid.Pie.Slice</code> <code id="mermaid-Pie-Eq_for_Theme">Eq for mermaid.Pie.Theme</code> <code id="mermaid-Pie-Show_for_Slice">Show for mermaid.Pie.Slice</code> <code id="mermaid-Scene-Eq_for_Marker">Eq for mermaid.Scene.Marker</code> <code id="mermaid-Scene-Eq_for_MarkerKind">Eq for mermaid.Scene.MarkerKind</code> <code id="mermaid-Scene-Show_for_MarkerKind">Show for mermaid.Scene.MarkerKind</code> <code id="mermaid-Show_for_ArrowHead">Show for mermaid.ArrowHead</code> <code id="mermaid-Show_for_ClassDiagram">Show for mermaid.ClassDiagram</code> <code id="mermaid-Show_for_ClassId">Show for mermaid.ClassId</code> <code id="mermaid-Show_for_CornerKind">Show for mermaid.CornerKind</code> <code id="mermaid-Show_for_DiagramKind">Show for mermaid.DiagramKind</code> <code id="mermaid-Show_for_Dir">Show for mermaid.Dir</code> <code id="mermaid-Show_for_EdgeId">Show for mermaid.EdgeId</code> <code id="mermaid-Show_for_EdgeLine">Show for mermaid.EdgeLine</code> <code id="mermaid-Show_for_LimitKind">Show for mermaid.LimitKind</code> <code id="mermaid-Show_for_NodeId">Show for mermaid.NodeId</code> <code id="mermaid-Show_for_NodeShape">Show for mermaid.NodeShape</code> <code id="mermaid-Show_for_Pie">Show for mermaid.Pie</code> <code id="mermaid-Show_for_SeqArrow">Show for mermaid.SeqArrow</code> <code id="mermaid-Show_for_SeqBlockKind">Show for mermaid.SeqBlockKind</code> <code id="mermaid-Show_for_SeqNotePos">Show for mermaid.SeqNotePos</code> <code id="mermaid-Show_for_StrokeKind">Show for mermaid.StrokeKind</code> <code id="mermaid-Show_for_SubgraphId">Show for mermaid.SubgraphId</code> <code id="mermaid-Show_for_TextAlign">Show for mermaid.TextAlign</code> <code id="mermaid-TextMeasure_for_CellMeasure">TextMeasure for mermaid.CellMeasure</code> <code id="mermaid-TextMeasure_for_HeadlessMeasure">TextMeasure for mermaid.HeadlessMeasure</code> <code id="mermaid-TextOptions-Eq_for_Charset">Eq for mermaid.TextOptions.Charset</code> <code id="mermaid-TextOptions-Show_for_Charset">Show for mermaid.TextOptions.Charset</code></p>


## Files

| File | Items |
|---|---|
| [pkg/mermaid/class.blood](https://github.com/anomalyco/blood/blob/v0.0.27/pkg/mermaid/class.blood) | 9 |
| [pkg/mermaid/entity.blood](https://github.com/anomalyco/blood/blob/v0.0.27/pkg/mermaid/entity.blood) | 0 |
| [pkg/mermaid/layout.blood](https://github.com/anomalyco/blood/blob/v0.0.27/pkg/mermaid/layout.blood) | 0 |
| [pkg/mermaid/measure.blood](https://github.com/anomalyco/blood/blob/v0.0.27/pkg/mermaid/measure.blood) | 0 |
| [pkg/mermaid/mermaid.blood](https://github.com/anomalyco/blood/blob/v0.0.27/pkg/mermaid/mermaid.blood) | 22 |
| [pkg/mermaid/pie.blood](https://github.com/anomalyco/blood/blob/v0.0.27/pkg/mermaid/pie.blood) | 2 |
| [pkg/mermaid/route.blood](https://github.com/anomalyco/blood/blob/v0.0.27/pkg/mermaid/route.blood) | 0 |
| [pkg/mermaid/route/detour.blood](https://github.com/anomalyco/blood/blob/v0.0.27/pkg/mermaid/route/detour.blood) | 0 |
| [pkg/mermaid/sequence.blood](https://github.com/anomalyco/blood/blob/v0.0.27/pkg/mermaid/sequence.blood) | 6 |
| [pkg/mermaid/state.blood](https://github.com/anomalyco/blood/blob/v0.0.27/pkg/mermaid/state.blood) | 1 |
| [pkg/mermaid/text.blood](https://github.com/anomalyco/blood/blob/v0.0.27/pkg/mermaid/text.blood) | 2 |
| [pkg/mermaid/types.blood](https://github.com/anomalyco/blood/blob/v0.0.27/pkg/mermaid/types.blood) | 92 |
