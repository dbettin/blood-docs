<h1>
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/wordmark-dark.svg">
    <img src="assets/wordmark-light.svg" alt="jalur" width="320">
  </picture>
</h1>

An **ISO 5807:1985 compliant**, formally verified swimlane layout engine, orthogonal connector router, and SVG renderer written in [Blood](https://github.com/anomalyco/blood).

`jalur` (Indonesian for *lane*, *track*, or *route*) pairs with [simpul](https://github.com/frsswq/simpul) to provide a small, fast, portable kernel for cross-functional SOP flowcharts.

> **Status:** Built against Blood `0.0.22` (early pre-alpha).
> Expect compiler and package changes before Blood `1.0`.

## ISO 5807:1985 compliance

`jalur` implements ISO 5807:1985 documentation symbols, strict conformance validation, and orthogonal flowline rendering as executable invariants.
Every ISO 5807 rule violation fails validation (`ValidationReport.valid == false`) in both `jalur check` and `jalur_check_json`.

| ISO 5807:1985 Clause | Requirement | How `jalur` enforces it |
| --- | --- | --- |
| §9.1.1 Data | Parallelogram for general I/O | `NodeKind.Data` renders a slanted parallelogram |
| §9.1.4 Document | Wavy-bottom rectangle for documents | `NodeKind.Document` renders a wavy-bottom path |
| §9.1.7 Stored Data | Cylinder for database / direct-access storage | `NodeKind.Database` renders a cylinder |
| §9.2.1 Process | Sharp 90-degree rectangle | `NodeKind.Process` renders a sharp-cornered `<rect>` (no rounded corners) |
| §9.2.2 Predefined Process | Double vertical side-bar rectangle | `NodeKind.Subprocess` renders a sharp `<rect>` with inner vertical bars |
| §9.2.3 Manual Operation | Inverted trapezoid | `NodeKind.ManualOperation` renders an inverted trapezoid |
| §9.2.6 Decision | Diamond with `>= 2` branches | `NodeKind.Decision` renders a diamond; validator enforces `out >= 2` |
| §9.3.2 Annotation | Open bracket linked by dashed line without arrowhead | `NodeKind.Annotation` renders an open bracket; attached edges render `stroke-dasharray="5,4"` with no arrowhead and stay outside flow-degree checks |
| §9.4.1 Connector | Circle (and off-page pentagon) in matching out/in pairs | `NodeKind.Connector` / `OffPageConnector` require non-empty labels, exclusive out (`in >= 1, out == 0`) or in (`in == 0, out >= 1`) roles, matching pairs, and bridge reachability across matching labels |
| §9.4.2 Terminator | Stadium / pill for Start and End | `NodeKind.Start` enforces `in == 0, out >= 1`; `NodeKind.End` enforces `in >= 1, out == 0` |
| §10.2 Flowlines & Crossings | Orthogonal flowlines, forward/reverse reachability, no self-loops, straight non-junction crossings | Strict orthogonal A* routing; BFS reachability from `Start` and reverse reachability to `End` (bridging paired connectors); default `CrossingStyle.IsoStraight` draws straight crossings without bridge arcs |
| §10.3.2 Branch Labels | Every branch leaving a Decision must be labeled | Validator enforces non-empty labels on every Decision exit (`iso5807_decision_unlabeled_branch`); SVG anchors labels near the exiting branch |

Cross-functional swimlane bands (`Direction.Horizontal` and `Direction.Vertical`) and optional Visio-style semicircular jump-hops (`CrossingStyle.JumpHop`) are layered cleanly as extensions without breaking ISO 5807 symbol or flow semantics.
See [examples/iso5807-full.json](examples/iso5807-full.json) for a complete 12-symbol diagram passing strict `jalur check`.

## Problem statement

Automatic orthogonal routing in swimlane flowcharts fails in subtle ways.
Fixing one visual rule often breaks another:

- Allowing converging lines to share a trunk into the same destination port can accidentally let unrelated parallel lines overlap.
- Blocking all segment reuse forces ugly zig-zag detours near shared ports.
- Naive crossing detectors draw jump-hops on shared T-junctions or port endpoints.
- Interactive edits (moving a node across lanes or disconnecting an edge) leave orphaned manual bends behind.
- Pure scripting routers slow down sharply on 70-to-100-step SOP diagrams.

`jalur` solves this by encoding the geometric, ISO 5807, and interactive editing rules as executable invariants checked by Blood's `pkg/verify` suite.

## What `jalur` provides

- **Deterministic swimlane layout (`layout.blood`)**: Supports horizontal and vertical swimlanes, assigns cycle-safe column ranks, wraps long multi-line node labels with dynamic box and lane sizing, and guarantees every node stays inside its assigned swimlane with zero node-to-node overlaps.
- **Indexed orthogonal A* router (`route.blood`)**: Precomputes a spatial grid-edge index (`RouteGridIndex`) for `O(1)` amortized obstacle and collinear-overlap checks with reusable generation-stamped buffers, bend penalties, obstacle avoidance, parallel-track separation, shared-endpoint trunk merging, manual bend preservation, and proper-crossing detection.
- **Strict ISO 5807:1985 & multi-tenant validator (`validate.blood`)**: Enforces `ResourceLimits` DoS bounds, SipHash-2-4 `std.SecureMap` lookups on untrusted IDs and connector labels, strict ISO 5807:1985 rules (Start/End terminator degrees, labeled Decision branches, paired out/in Connectors, forward and reverse reachability, no self-loops), and exhaustive geometric invariants on routed output.
- **Accessible, themed ISO 5807 SVG exporter (`svg.blood`)**: Renders swimlane bands, all 12 ISO 5807 shapes, multi-line `<tspan>` labels, collision-avoiding edge labels, `Light`/`Dark`/`Print` themes with color/font overrides, optional ISO 9001 QMS document-control metadata strips, `<title>`/`<desc>`/`role="img"` accessibility attributes, straight ISO 5807 crossings (default), and optional jump-hop arcs with zero external dependencies.
- **Interactive editor state machine (`editor_model.blood`)**: Concrete stateful swimlane editor with bounded undo history, formally checked against an abstract specification.
- **Pipeline-ready CLI (`main.blood`)**: Runs `demo`, `render`, `layout`, and `check` over explicit `std.sys.Fs` and `std.sys.Stdio` services with stdin (`-`), `--json`, `--theme light|dark|print`, and `--version`.
- **C-ABI, WebAssembly, JSON Schemas & JS/TS SDK (`ffi.blood`, `schema/`, `sdk/js/`)**: Exposes `jalur_abi_version`, `jalur_layout_json`, `jalur_render_svg`, and `jalur_check_json` over flat byte slices, accompanied by Draft 2020-12 JSON Schemas and the zero-dependency `@jalur/wasm` TypeScript/JavaScript SDK.

## Formal verification and test suite

`jalur` uses Blood's first-party `verify` package across four verification layers:

| Layer | File | What it verifies |
| --- | --- | --- |
| Unit & regression tests | `route_tests.blood` | Shared-endpoint trunk merging with zero false hops, parallel-track separation, obstacle detours, perpendicular crossing hops, manual bend preservation |
| Property-based tests (`verify.property`) | `route_tests.blood` | Random multi-lane diagrams (including cycles) satisfy all geometric invariants and produce deterministic output |
| Differential oracle (`verify.compare`) | `route_tests.blood` | Binary-heap A* router matches an exhaustive Dijkstra oracle cost on random grids with obstacles and placed segments |
| Finite-state model checking (`Spec.explore`) | `editor_verify_tests.blood` | Exhaustive BFS proof of lane bounds, no self-loops, no dangling edges, no orphan bends, and bounded undo depth |
| Model-to-code refinement (`Spec.refine`) | `editor_verify_tests.blood` | Replays every reachable transition of the formal model on the concrete `DiagramEditor` and checks snapshot restore and illegal-action refusal |
| Temporal liveness (`Spec.liveness_of`) | `editor_verify_tests.blood` | Proves pinned bends always eventually clear (`LeadsTo`) under weak fairness |
| Fail-first mutation gates (`verify.breaks`) | `route_tests.blood`, `editor_verify_tests.blood` | Proves planted bugs (disabled obstacle avoidance, disabled trunk merging, orphan bends on disconnect) are caught |
| Statechart projection (`@derive(verify.Statechart)`) | `editor_verify_tests.blood` | Generates a Mermaid `stateDiagram-v2` from the explored editor state space |
| Allocation contract (`@budget`) | `route_tests.blood` | Enforces `max_heap_allocs: 0` on hot geometry predicates |
| Effect-swapped CLI & FFI tests | `cli_tests.blood` | Tests CLI subcommands on `MemFs` + `Stdio.Capture` and exercises the C-ABI / Wasm buffer sizing protocol |

## Quick start

Install [Blood](https://github.com/anomalyco/blood#get-started) (`0.0.22`+), then run:

```sh
blood pkg fetch
blood check --all-errors
blood lint *.blood
blood test --engine vm --skip-tag native
```

Native builds and native test execution require **Clang 16+** and **LLD** (`wasm-ld` for WebAssembly):

```sh
# Run native tests
blood test

# Build and run the CLI
blood build jalur.main --release -o ./jalur
./jalur --version
./jalur demo sop.svg
./jalur check examples/expense-sop.json
./jalur check --json examples/iso5807-full.json
./jalur render examples/iso5807-full.json out.svg --theme print
cat examples/expense-sop.json | ./jalur layout -

# Build C-ABI shared library + C header
blood build jalur --release --emit cdylib --emit-header jalur.h -o libjalur.so

# Build WebAssembly module and verify the JS/TS SDK
blood build jalur --release --target wasm32-unknown-unknown --emit cdylib -o jalur.wasm
node sdk/js/test.mjs
```

## C-ABI, WebAssembly, Schemas & JS/TS SDK

Every exported processing function takes an input UTF-8 JSON slice and a caller-provided output byte buffer:

- `jalur_abi_version() -> u32`: Returns `1`.
- `jalur_layout_json(input, out) -> i32`: Decodes `DiagramSpec` JSON (bounded by `ResourceLimits`), honors `spec.config`, and writes `LayoutResult` JSON.
- `jalur_render_svg(input, out) -> i32`: Decodes `DiagramSpec` JSON and writes accessible standalone SVG XML (honoring `spec.config`, `spec.theme`, and `spec.metadata`).
- `jalur_check_json(input, out) -> i32`: Always writes a structured `ValidationReport` JSON, including for malformed UTF-8, invalid JSON, resource-limit violations, ISO 5807 violations, and geometric invariant errors.

Return values:
- `>= 0`: Exact number of bytes written to `out`.
- `< -1`: Output buffer was too small; allocate `-return_value` bytes and retry.
- `-1`: Input was invalid UTF-8, malformed `DiagramSpec` JSON, or exceeded `ResourceLimits` (call `jalur_check_json` for structured diagnostics).

JSON Schemas live in [schema/](schema/) (`diagram-spec.schema.json`, `layout-result.schema.json`, `validation-report.schema.json`), and a zero-dependency TypeScript/JavaScript Wasm wrapper lives in [sdk/js/](sdk/js/).
See [SECURITY.md](SECURITY.md) for resource bounds, capability isolation, and vulnerability reporting.

## Limitations and trade-offs

- **Sequential edge routing**: `route_all_edges` routes connectors in input order on a static visibility grid using A* with bend and crossing penalties.
  This guarantees deterministic output and fast execution, but earlier connectors can claim tracks that force later unrelated connectors onto detours and parallel tracks are not globally nudged.
- **Fallback routing**: If a manual bend point lies inside an obstacle, the grid exceeds `ResourceLimits.max_grid_states`, or no collision-free grid leg exists, the router falls back to a simple L-shaped polyline and sets `RoutedEdge.used_fallback = true`.
  Use `check` or `jalur_check_json` to reject layouts with geometric invariant violations.
- **Deterministic SipHash key**: Structural validation uses `std.SecureMap.with_key` (SipHash-2-4) with a deterministic key rather than `std.sys.Random` so validation stays pure and deterministic in Wasm without host RNG imports, paired with `ResourceLimits` caps (`max_nodes: 2000`).
- **Bounded formal editor model**: Exhaustive model checking and refinement in `editor_verify_tests.blood` prove invariants over bounded instances (`2` lanes, `2` nodes, `1`-step undo), while `DiagramEditor` tracks pinned bends per edge pair rather than explicit canvas coordinates.
- **Single-package layout**: Core layout, C-ABI/Wasm exports (`ffi.blood`), and the CLI (`main.blood`) currently share one `package.blood` with `caps: [.Fs, .Stdio, .Env]`.
  If external Blood consumers need a strict `caps: []` library dependency, split the pure core from `jalur.cabi` and the CLI package.
- **Pre-alpha toolchain**: Built against Blood `0.0.22`; syntax, standard library signatures, and package manifests may change before Blood `1.0`.

## License

MIT - see [LICENSE](LICENSE).
