# blood-canvas

Obsidian-compatible Canvas (`.canvas`) document model, strict JSON codec, viewport transforms and
bounded graph painting for Blood 0.0.19.

The package is pure Blood logic with one dependency: Blood's first-party `ui` package, used only
for its rendering types (`ui.Color`, `ui.canvas.Ctx`, `ui.canvas.Pt`, `ui.canvas.StrokeStyle`,
`ui.CAP_ROUND`). The canvas module itself performs no I/O, uses no host capabilities
(`std.sys.*`) and exports no entry point. An application parses a `.canvas` file (for example
with `std.sys.Fs`), edits the `CanvasDoc`, encodes it back, and calls `paint_canvas` from inside a
`ui.canvas.Ctx` painter callback; the app draws cards and text on top.

The repository is a Blood workspace with one member, `canvas/`.

## Layout

```
workspace.blood              Workspace { members: ["canvas"] }
package.lock                 Pinned resolution for the ui dependency tree (7 packages)
canvas/package.blood         Package manifest (name, version, src, ui dep)
canvas/canvas.blood          Library (namespace canvas)
canvas/canvas_tests.blood    Test suite (namespace canvas_tests)
Makefile                     check / test / test-debug / lint / clean
LICENSE                      MIT
```

## Dependency configuration

`canvas/package.blood` is:

```blood
Package {
    name: "canvas"
    version: "0.1.0"
    src: "."
    deps: [
        Dep { name: "ui", source: .Blood, allow_ffi: true, allow_callbacks: ["blood_ui_live_relayout_cb"] }
    ]
}
```

`ui` is resolved from Blood's own packages at the toolchain version (commit `2d107f13`,
`refs/tags/v0.0.19` in `package.lock`). `blood pkg lock` verifies 7 dependencies:
`ui`, `abi`, `ui.authority`, `ui.doc`, `ui.handoff`, `ui.render_plan`, `ui.tokens`.

Both flags on the `ui` dependency are required by Blood 0.0.19, even though `canvas` only uses
types from `ui`:

- `allow_ffi: true` — `pkg/ui` links its native C sources (12 C sources, 21 libraries). Without
  it, `blood pkg lock` rejects the dependency with `ungranted allow_ffi for ui`.
- `allow_callbacks: ["blood_ui_live_relayout_cb"]` — `pkg/ui` declares that callback symbol.
  Without it, `blood pkg lock` rejects the dependency with `callback blood_ui_live_relayout_cb is
  not approved`.

The canvas library declares no `needs`, defines no callbacks, and tests run without a window or
UI host: `ui.canvas.Ctx` is an inline value, so the paint tests construct one directly. The
transitive `ui.*` packages are resolved by the lock file, not listed in `canvas`'s manifest.

## Quick use

```blood
namespace demo

pub fn shift_and_encode(raw: str) -> str fails { std.Malformed } {
    let doc = canvas.parse_canvas(raw)?
    let moved = doc.hit_node(10.0, 20.0)
    if moved is .Some(ix) {
        doc.move_node(ix, 40.0, 60.0)
    }
    canvas.encode_canvas(doc)
}
```

Painting inside a UI painter (the surrounding app owns the `Ctx` callback and supplies its
palette):

```blood
let palette = canvas.CanvasPalette {
    dark: true
    bg: ui.Color.from_rgb(0x1e1e1eu32, 1.0)
    grid: ui.Color.from_rgb(0x2a2a2au32, 1.0)
    edge: ui.Color.from_rgb(0x888888u32, 1.0)
    edge_active: ui.Color.from_rgb(0xa48dfau32, 1.0)
    accent: ui.Color.from_rgb(0x8b6cf5u32, 1.0)
    text: ui.Color.from_rgb(0xdcdddeu32, 1.0)
    node_bg: ui.Color.from_rgb(0x262626u32, 1.0)
    node_border: ui.Color.from_rgb(0x363636u32, 1.0)
    text_node_bg: ui.Color.from_rgb(0x222222u32, 1.0)
}
canvas.paint_canvas(mut c, doc, pan_x, pan_y, zoom, view_w, view_h, palette, selected_ix)
```

`paint_canvas` paints only the background grid and the edges/arrows. Cards, text, badges and
selection chrome are intentionally the UI layer's job; `CanvasPalette` carries the extra colors
(`bg`, `accent`, `text`, `node_bg`, `node_border`, `text_node_bg`, `dark`) for that layer.

## Public API

All items are in `namespace canvas`.

### Types

```blood
@derive(Copy, Eq) pub enum NodeKind { Text, File, Link, Group }
@derive(Copy, Eq) pub enum Side { Top, Right, Bottom, Left }

@derive(Eq) pub struct CNode {
    pub id: str
    pub kind: NodeKind
    pub x: f32
    pub y: f32
    pub w: f32
    pub h: f32
    pub text: str = ""
    pub file: str = ""
    pub subpath: str = ""
    pub color: str = ""
}

@derive(Eq) pub struct CEdge {
    pub id: str
    pub from_node: str
    pub from_side: Side
    pub to_node: str
    pub to_side: Side
    pub from_end: str = ""
    pub to_end: str = ""
    pub label: str = ""
    pub color: str = ""
}

@derive(Eq) pub struct CanvasDoc {
    pub nodes: Vec<CNode> = []
    pub edges: Vec<CEdge> = []
    pub next_id: u64 = 1u64
}

@derive(Copy) pub struct CanvasPalette {
    pub dark: bool
    pub bg: ui.Color
    pub grid: ui.Color
    pub edge: ui.Color
    pub edge_active: ui.Color
    pub accent: ui.Color
    pub text: ui.Color
    pub node_bg: ui.Color
    pub node_border: ui.Color
    pub text_node_bg: ui.Color
}
```

`CNode.text` is the unified display text: for `Text` nodes it is the note text, for `Link`
nodes it holds the URL, and for `Group` nodes it holds the label. The JSON codec maps those
to/from `"text"`, `"url"` and `"label"` respectively. `CEdge.from_node` / `to_node` are node
**ids** (strings), not indices; the `from_*` / `to_*` accessors taking node indices are
`CanvasDoc.add_edge`, `CanvasDoc.find_edge` and `edge_anchor`.

### Construction and mutation (`CanvasDoc` methods)

| Function | Behaviour |
|---|---|
| `CanvasDoc.new() -> CanvasDoc` | Empty document, `next_id = 1`. |
| `add_text_node(mut d, x, y, w, h, text) -> u64` | Appends a `Text` node; returns its index. Generates a unique `id`; `file`, `subpath`, `color` are `""`. |
| `add_file_node(mut d, x, y, w, h, file) -> u64` | Appends a `File` node; returns its index. Generates a unique `id`; `text`, `subpath`, `color` are `""`. |
| `add_edge(mut d, from_node, from_side, to_node, to_side) -> bool` | Connects node indices. Returns `false` (no change) if either index is out of range or both refer to the same node. New edges have `from_end = ""`, `to_end = "arrow"`, empty `label` and `color`, and a generated unique `id`. |
| `remove_node(mut d, ix) -> bool` | Removes the node and every edge whose `from_node` or `to_node` equals its id. Returns `false` if `ix` is out of range. |
| `remove_edge(mut d, ix) -> bool` | Removes one edge; `false` if `ix` is out of range. |
| `node_index(d, id) -> Option<u64>` | First node with `id`, or `.None`. Linear scan. |
| `hit_node(d, world_x, world_y) -> Option<u64>` | Topmost (highest index) node whose world rectangle contains the point, inclusive on all four borders; `.None` if outside every node. |
| `find_edge(d, a, b) -> Option<u64>` | First edge connecting node indices `a` and `b` in either direction, or `.None` (also `.None` when an index is out of range). |
| `set_text(mut d, ix, text)` | Replaces `nodes[ix].text`; no-op when `ix` is out of range. |
| `move_node(mut d, ix, x, y)` | Replaces `nodes[ix].x` / `.y`; no-op when `ix` is out of range. |

Generated ids are `"n<next_id>"` with `next_id` incremented monotonically. `gen_id` retries if
the candidate is already used by any node or edge, so deleting nodes/edges never causes a
reused id. If `next_id` reaches `std.u64.MAX`, generation switches to
`"n18446744073709551615_<k>"` with an increasing `k`.

### JSON codec

| Function | Behaviour |
|---|---|
| `parse_canvas(json: str) -> CanvasDoc fails { std.Malformed }` | Parses an Obsidian `.canvas` document. JSON syntax errors and non-object roots fail with `std.Malformed { at }` (byte offset when available). |
| `encode_canvas(doc: CanvasDoc) -> str` | Emits compact UTF-8 JSON with `nodes` and `edges` arrays. |

Parsing is strict about JSON grammar (RFC 8259 via `std.json.Cursor`; one root object, no trailing
content) but tolerant about the document schema:

- Unknown root, node and edge fields are skipped. A non-array `"nodes"` or `"edges"` value is
  treated as empty; non-object entries inside those arrays are skipped.
- Missing or wrongly typed fields fall back to defaults: `id = ""`, `type = text`, coordinates
  and size `0.0`, strings `""`. Numbers are read as `f64` and cast to `f32`.
- Node `type`: `"text"`, `"file"`, `"link"`, `"group"`; any other value becomes `Text`.
- Node `"label"` fills `text` for `Group` nodes when no non-empty `"text"` is present; node
  `"url"` fills `text` for `Link` nodes when no non-empty `"text"` is present. `"text"` wins
  when present, including for file nodes (preserved and encoded back if non-empty).
- Node `"file"`, `"subpath"` and `"color"` are stored verbatim for every node kind (no color or
  path validation).
- Edge `fromSide`: `"top"`, `"right"`, `"bottom"`, `"left"`; missing or unknown values fall back
  to `Right`. Edge `toSide` has the same mapping with fallback `Left`.
- Edge `fromEnd` / `toEnd`: missing, `""` or `"none"` normalize to `""`; any other string (for
  example `"arrow"`, `"triangle"`) is stored verbatim.
- After parsing, `next_id` is set to at least one past the highest `"n<number>"` id found on
  any node or edge (saturating at `u64`). Empty node/edge ids are then replaced with generated
  unique ids; ids from the file are otherwise left as-is (no duplicate-id check).

Encoding writes fields in this order (omitting optional empty values as noted):

- Node: `id`, `type`, `x`, `y`, `width`, `height`, then by kind:
  - `text`: `text` (always), `file` if non-empty, `subpath` if non-empty;
  - `file`: `file` (always), `text` if non-empty, `subpath` if non-empty;
  - `link`: `url` (always, from `text`), `file` if non-empty, `subpath` if non-empty;
  - `group`: `label` (always, from `text`), `file` if non-empty, `subpath` if non-empty;
  - finally `color` if non-empty.
- Edge: `id`, `fromNode`, `fromSide`, `toNode`, `toSide`, `fromEnd`, `toEnd` (an empty end is
  written as `"none"`), then `label` if non-empty and `color` if non-empty.

`parse_canvas(encode_canvas(doc))` reproduces an equal `CanvasDoc` for documents built through
the API (the tests assert this, including quotes, newlines, accents and em dashes). Fields the
model does not know about are intentionally lost on re-encode, and unknown node types/sides
from a third-party file are normalized by the parse rules above.

### Viewport transforms

`zoom` is sanitized everywhere through `sane_zoom`: a finite value `> 0.0` is used as-is,
otherwise `1.0` (so `0`, negative, `NaN` and infinities never divide by zero).

| Function | Result |
|---|---|
| `world_to_screen_x(wx, pan_x, zoom) -> f32` | `wx * z + pan_x` |
| `world_to_screen_y(wy, pan_y, zoom) -> f32` | `wy * z + pan_y` |
| `screen_to_world_x(sx, pan_x, zoom) -> f32` | `(sx - pan_x) / z` |
| `screen_to_world_y(sy, pan_y, zoom) -> f32` | `(sy - pan_y) / z` |
| `CanvasDoc.screen_rect(d, ix, pan_x, pan_y, zoom) -> (x, y, w, h)` | Screen rectangle of node `ix`; `(0, 0, 0, 0)` when `ix` is out of range. |
| `edge_anchor(d, ix, side, pan_x, pan_y, zoom) -> (x, y)` | Screen-space anchor on the requested side of node `ix`: `Top` = `(x + w/2, y)`, `Right` = `(x + w, y + h/2)`, `Bottom` = `(x + w/2, y + h)`, `Left` = `(x, y + h/2)`, then transformed. `(0, 0)` when `ix` is out of range. |

### Painting

```blood
pub fn paint_canvas(
    mut c: ui.canvas.Ctx,
    d: CanvasDoc,
    pan_x: f32,
    pan_y: f32,
    zoom: f32,
    view_w: f32,
    view_h: f32,
    p: CanvasPalette,
    selected_node: i64,
)
```

`paint_canvas` draws into `c`:

1. **Guard** — returns without drawing if `pan_x`, `pan_y`, `view_w` or `view_h` is non-finite,
   or if `view_w <= 0.0` or `view_h <= 0.0`.
2. **Adaptive grid** — world-space step starts at `24.0` and doubles while `step * z < 20.0` or
   the view is wider/taller than `36` cells at that step (at most 64 doublings). Vertical lines
   run at `floor(x0 / step) * step` while `<= x1` (and at most `36` per axis); horizontal lines
   likewise, where `x0 = -pan_x / z`, `x1 = (view_w - pan_x) / z` and similarly for `y`. Grid
   strokes use width `1.0`, ink `p.grid`, `ui.CAP_ROUND`.
3. **Edges** — iterates `d.edges` in order. An edge whose `from_node`/`to_node` id does not
   resolve to a node is skipped. Both endpoints are resolved through `edge_anchor`. Edges whose
   screen-space bounding box, padded by `18.0` px, does not intersect `[0, view_w] x [0, view_h]`
   are culled. Non-selected edges use width `1.5`, ink `p.edge`; when `selected_node >= 0` and
   either endpoint is node index `selected_node`, the edge uses width `2.4`, ink `p.edge_active`
   (and its arrowheads use the same active ink).
4. **Arrowheads** — for each drawn edge with screen length `> 0.5`, the arrow length is
   `min(13.0, max(6.0, 6.0 + 2.0 * z))` and half-width `0.45 * size`. A tip triangle is drawn at
   the `to` anchor when `to_end` is non-empty and not `"none"`, and at the `from` anchor when
   `from_end` is non-empty and not `"none"`. Arrowheads are `tri_solid` triangles with flags `0`.

Budgets (private constants): `GRID_MAX_PER_AXIS = 36` (so at most 72 grid strokes),
`EDGE_STROKE_BUDGET = 180` edge strokes, `ARROW_TRI_BUDGET = 120` triangles. The worst case is
therefore `72 + 180 = 252` strokes and `120` triangles, inside `ui.canvas`'s `CTX_STROKES = 256`
and `CTX_TRIS = 128`: no stroke/dropped overflow is possible from this painter. Edges after the
180th drawable edge are not drawn; arrowheads after the 120th are skipped.

## Tests

`canvas/canvas_tests.blood` has 14 tests (`namespace canvas_tests`). The first 11 came from the
Obsidian app module; 3 edge-case tests were added during extraction:

- document construction, id uniqueness, edge validation (self-loops, out-of-range indices),
  cascade delete, `find_edge` both directions, no-op mutations on bad indices;
- topmost `hit_node` ordering, inclusive borders and negative coordinates;
- world/screen inverses, zoom-around-cursor stability, degenerate zoom fallback;
- `screen_rect` and all four `edge_anchor` sides with pan/zoom, out-of-range fallbacks;
- empty/minimal documents, full Obsidian JSON with unknown fields/types, missing/wrong-typed
  fields, non-string/non-object entries, malformed JSON table with `std.Malformed`;
- full encode → parse round-trips including escaping, Unicode, colors, subpath, ends, labels;
- generated ids staying unique after removals and parsed `"n<number>"` ids;
- `paint_canvas` grid/edge/arrow counts, off-screen culling, dense 230-edge views, tiny zoom;
- link/group `url`/`label` mapping and encoding (added);
- non-finite zoom/pan/view handling in transforms and painting (added);
- dangling edges skipped and both-end arrowheads counted (added).

```sh
make check       # blood check canvas
make test        # blood test canvas --release (14 tests)
make test-debug  # blood test canvas (debug engine)
make lint        # blood lint canvas
make clean       # remove .blood caches and target/
```

`blood lint canvas` reports one non-blocking advice: `CanvasPalette` is a 148-byte `Copy` struct
above the 64-byte `large_copy_struct` guideline. It stays `Copy` on purpose: the palette is a
small fixed set of colors passed by value to `paint_canvas` and stored in app state.

## Performance notes

- `paint_canvas` is bounded by construction: at most 252 strokes and 120 triangles per call,
  regardless of document size. The `Ctx` holds both inline, so painting emits into a fixed
  buffer; this module makes no heap allocations of its own while painting.
- Edge painting resolves `from_node`/`to_node` with `CanvasDoc.node_index`, a linear scan over
  `d.nodes`. Painting is therefore `O(E × N)` in the worst case (with the 180-stroke and
  120-arrow budgets bounding how many edges are actually resolved), and `O(1)` per edge when
  ids resolve early. Looking up many edges in a large document is the main scalability limit.
- `hit_node` is a reverse linear scan (topmost first); `find_edge` is linear in edges;
  `node_index` is linear in nodes. `gen_id` is normally `O(1)` (monotonic counter plus a
  collision scan), and id checks are linear when adopting parsed documents.
- `parse_canvas` uses `std.json.Cursor` over the input string without building a DOM;
  `encode_canvas` uses `std.json.Writer`. Both are single-pass. Coordinates are `f32` while JSON
  numbers are read as `f64` then cast, so values beyond `f32` precision round on parse.
- `CanvasDoc` and its vectors are ordinary owned Blood values. There is no spatial index,
  layout engine, hit-test acceleration or cached tessellation.

## Caveats

- **No card painting in this module.** `paint_canvas` draws only the grid, edges and arrowheads.
  Filling node cards, drawing text/badges/file previews, focus rings and other chrome is left to
  the app overlay (the palette's `bg`, `accent`, `text`, `node_bg`, `node_border`,
  `text_node_bg` and `dark` fields are unused by `paint_canvas`).
- **No resizing or transform helpers.** There is no node resize, group membership, z-order,
  layout, snapping, or multi-select logic; callers edit fields or use `move_node`/`set_text`.
- **Straight edges only.** Edges are single line segments between the two side anchors. There
  are no bezier curves, waypoints, edge labels, edge routing or hit-testing for edges.
- **Arrowheads are geometric triangles only** at the anchors; any non-empty end name other than
  `"none"` (for example `"triangle"` or an unknown value) draws the same triangle. The end string
  is preserved as-is, but there is no validation.
- **Selection highlights edges only.** A non-negative `selected_node` switches the palette of
  every edge touching that node index to `edge_active` and its width to `2.4`; it does not draw
  a selection rectangle or change arrowhead size. Out-of-range `selected_node` values simply
  match no node.
- **Culling is bounding-box based with an 18 px pad.** Very long edges crossing the viewport
  still pass (their bounding box intersects), and an edge whose bounding box is outside the
  padded viewport is never drawn even if an arrowhead would have touched it.
- **Parsing normalizes unknown data.** Unknown fields are dropped on re-encode; unknown node
  types become `Text`; unknown sides fall back to `Right`/`Left`; duplicate node/edge ids and
  edges pointing at missing nodes are not rejected. Malformed JSON fails with
  `std.Malformed { at }`, not a richer diagnostic.
- **No file I/O.** Loading/saving `.canvas` files, vault scanning, watchers and undo/redo are
  the application's responsibility.
- **UI dependency size.** Although only rendering types are used, depending on `ui` pulls its
  locked `ui.*`/`abi` closure and requires the two approval flags described above in Blood
  0.0.19.

## License

MIT. See `LICENSE`.
