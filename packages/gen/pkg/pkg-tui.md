---
title: tui
description: Full-screen and inline terminal apps. 432 public items.
---

```sh
blood pkg add tui
```

This page has the README from [pkg/tui](https://github.com/anomalyco/blood/tree/v0.0.24/pkg/tui) at v0.0.24, then [every public item](#api). The README's code samples are upstream's and weren't compiled for this site.

Whole-cell integer retained-frame TUI toolkit (`tui`, `tui.kit`, and low-level `tui.engine`; `caps: [.Env]`, zero C sources, no dependency on `pkg/ui`). Built on `pkg/terminal`, `pkg/ui/tokens`, `pkg/ui/doc`, and `pkg/fuzzy`, reusing slab collections across frames with integer-only layout coordinates and direct `Copy` value types.

## First program

In a project (`blood new app` makes one), run `blood pkg add tui`. It changes nothing yet, and prints what you need to approve: paste the `Dep { ... }` into a `deps` list and the `Grant { ... }` into a `grants` list in `package.blood` (in a workspace, `grants` go in `workspace.blood`). Add `ffi: Ffi {}` too, because `main` talks to the terminal through C calls. Then run `blood pkg lock`. The manifest now looks like this:

```blood show
Package {
    name: "app"
    version: "0.1.0"
    entry: "app.main"
    ffi: Ffi {}
    deps: [Dep { name: "tui", source: .Blood, caps: [.Env], allow_ffi: true }]
    grants: [Grant { via: ["tui", "terminal"], caps: [.Env], allow_ffi: true }]
}
```

This `main.blood` is a counter with one button. Start it with `blood run`, in a terminal on macOS or Linux:

```blood show
namespace app

@derive(Copy)
enum Msg { Add }

@derive(Copy)
struct State { count: u64 }

fn draw(s: State, mut v: tui.View<Msg>) {
    v.col(tui.Box { padding: .all(1) }) { mut v =>
        v.text("Count: ${s.count}", .{ bold: true })
        v.button("add", "Add one", .Add)
        v.text("Enter adds one, q quits", .{ dim: true })
    }
}

fn update(mut s: State, msg: Msg) -> tui.Action {
    match msg {
        .Add => {
            s.count += 1
            .Redraw
        }
    }
}

fn on_key(ev: terminal.Event) -> tui.Action {
    if tui.matches_chord(tui.chord('q', 0), ev) { .Quit } else { .None }
}

pub fn main() -> u8 {
    provide { std.sys.Host, std.os.Libc, std.os.ExitCleanup, terminal.HostSys, terminal.TermWakeCtlSys } {
        let config = tui.RunConfig { title: "counter" }
        let rt = tui.Runtime.new<Msg>(80, 24, ui.tokens.Theme.Dark, terminal.caps_from_env(), config)
        let wake = terminal.WakeChannel.open()
        defer terminal.WakeChannel.close(move wake)
        let inbox = std.sync.Channel.new<Msg>(16)
        defer std.sync.Channel.release(inbox)

        let state = State { count: 0 }
        let status = tui.run(
            mut rt, mut state, config, wake, inbox,
            { mut s, mut v => draw(s, mut v) },
            { mut s, move msg => update(mut s, msg) },
            { _, ev, _ => on_key(ev) },
        )
        if status == 0 { 0 } else { 1 }
    }
}

test "the button adds one" {
    let state = State { count: 0 }
    let app = tui.TestApp.new<Msg>(40, 8)
    app.draw { mut v => draw(state, mut v) }
    if app.press(terminal.KEY_ENTER, 0) is .Some(i) { update(mut state, app.rt.view.msgs[i]) }
    app.draw { mut v => draw(state, mut v) }
    assert app.contains("Count: 1")
}
```

- **Drawing:** `draw` describes the whole screen from the state, and `tui` works out what to send to the terminal.
- **Input:** the first control that can take the focus starts with it, and Tab moves it to the next. Enter, Space or a left click presses a button, and its message goes to `update`. Every event that sent no message goes to `on_key`. Some terminals also report when a key is released, which `tui.matches_chord` ignores. Ctrl-C quits if `on_key` returns `.None` for it.
- **Size:** `80, 24` is only a starting size. `tui.run` reads the terminal's real size and follows it when the window changes.
- **Updates from a task:** take `let waker = wake.waker()` before `tui.run`. The task sends a message to `inbox`, then calls `waker.wake()`. Put the `fork` and `tui.run` inside a `scope`. After `tui.run`, call `std.sync.Channel.close(inbox)`, then join the task: `send` now returns an error, which tells a task that loops to stop. `main` also provides `std.tasks.PoolTasks` and `terminal.TermWakeSys`.
- **Tests:** `tui.TestApp` draws into memory, so `blood test` needs no terminal.

## Key files

- `color.blood`, `id.blood` — 4-byte packed `Color` and SplitMix64 hierarchical `Id` (`NO_ID`, `ROOT_ID`)
- `style.blood`, `theme.blood` — typed whole-cell `Sizing`, `Align`, `Justify`, `TextAlign`, `Anchor`, `Axis`, `Border`, `Insets`, `Style`, `Box`, `Scroll`, `Overlay`, leaf `*Options`, and pre-resolved non-`Copy` `Theme` (`InkPen`)
- `view.blood`, `leaves.blood` — declarative `View<Msg>` builder with `defer`-scoped trailing-brace containers (transparent unkeyed `box`, `row`, `col`, explicit `box_keyed`, `row_keyed`, `col_keyed`, `scroll`, `overlay`, `rich`, `keyed`, `indexed`, `with_theme`), flat labeled options with full domain field names (`width`, `height`, `foreground`, `background`, `padding`, `border_color`), linear `Group`/`IdScope`, `RichGroup`, and `()`-returning leaves (including `canvas` and `input_box`; read `v.last_id()` when needed)
- `runtime.blood` — headless and hosted `Runtime<Msg>`, getters/setters, and retained-frame query helpers
- `commands.blood` — `KeyChord` matching and command-palette fuzzy filtering
- `input.blood` — `ui.doc`-backed `TextInputState`, `TextInputOptions`, `text_input`, and `text_input_themed`
- `vlist.blood` — Fenwick-tree virtualized variable-height list (`VList`, `Seek`, `VisibleRange`)
- `harness.blood` — headless test driver (`TestApp<Msg>`) and layout/frame/focus audits
- `kit/` (`namespace tui.kit`) — reusable themed widgets:
  - `chrome.blood` — `KeyHint`, `TabItem`, `panel`, `card`, `status_bar`, `key_hints`, `tabs`
  - `dialog.blood` — `ConfirmOptions` (`modal` takes `tui.Overlay` directly), `modal`, `confirm_dialog`
  - `feedback.blood` — `ToastKind`, `SpinnerStyle`, `spinner_glyph`, `toast`
  - `table.blood` — `TableCol`, `TableSort`, `TableState`, width resolution, `table_header`, `table_row`, `table_cell`
- `engine/` (`namespace tui.engine`, plus `namespace tui` canvas helpers & `Runtime` host/settle methods):
  - `packed.blood`, `slab.blood` — 16-byte packed `TuiStyle`, SoA `Decl` (`aux_color`, `slot`, `pad_sides`), `Laid`, `NodeKind`, `RichSpan`, `Hit`, and slot tables
  - `metrics.blood`, `measure.blood`, `flex.blood`, `place.blood`, `hit.blood` — whole-cell integer layout and overlay-aware hit testing
  - `scratch.blood`, `text.blood`, `widgets.blood`, `raster.blood`, `surface.blood` — `terminal.Grid` rasterizer (allocation-free on warm frames with reused `PaintScratch`) and public canvas helpers
  - `focus.blood` — `FocusState`, traversal, collapsed-focus sync, and overlay focus traps
  - `host.blood` — terminal host open, flush state machine, rx decode, and resize/ground probes
  - `settle.blood` — focus/hover settlement, render loop, canvas layering, event routing, and `run`
- [`INTERFACE.md`](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/INTERFACE.md) — package interface contract
- `*_tests.blood` — package test suites

## Conventions & caveats

- **Box defaults & scoping** — `tui.Box` defaults to `width: .Hug, height: .Hug, align: .Stretch`; unkeyed `v.box`, `v.row`, and `v.col` pass the current `Id` scope through, while `v.keyed(key)` and `v.indexed(i)` push a descendant key scope without emitting a layout node.
- **Rich spans** — inside `v.rich`, an unset `v.span` foreground or background inherits the rich text's foreground and effective background, and span attributes are ORed into its base attributes; omit redundant matching colors on child spans.
- **Background clearing** — rasterization skips clearing a node's background when its own background is unset and its effective background matches the parent's, except for `Overlay`, `Input`, and low-color selected fills; an explicit non-default background forces a fill when the background is not already clean to erase overlapping siblings in a `Box` or unclipped overflowing `Row` or `Col`.
- **Hover styling**: `hover_background` defaults to `Color {}` and is resolved at build time on `Box` containers when that node or a descendant is hovered; `to_scroll` and `to_overlay` drop it because `Scroll` and `Overlay` do not expose it. Unkeyed `box`/`row`/`col` containers with `hover_background` or `focusable: true` get a per-scope ordinal auto-`Id` (staying transparent to descendant `Id` scopes, while plain unkeyed containers keep `Id.none()` and stay out of `hover_chain`); use `*_keyed` for conditional or reordered interactive containers so focus and hover stay pinned when siblings toggle.
- **Hover queries & backdrop clicks**: `v.scope_hovered()` returns `false` directly under `push_key`/`push_index` (including `v.keyed`/`v.indexed`) because those scopes emit no container node, even when an enclosing keyed container is hovered or a sibling shares the derived `Id`; use `v.is_hovered(v.child_id(key))` (includes descendants) or `v.is_hovered_exact(id)` (deepest node with an `Id` only). `v.on_backdrop_click` is a no-op unless called inside an `Overlay` or immediately after closing one.
- **Custom event loops** — `rt.poll_host(mut h, wch, deadline, mut scratch)` appends reads to `rt.rx` with host-report provenance preserved (pass `scratch.len() >= terminal.HOST_MIN_READ_BUF` to avoid the 64-byte stack fallback); clear your reusable `Vec<terminal.Event>` and call `rt.step_bytes(b"", now_ns, mut events)` to compact consumed bytes and decode, honoring `rt.keys.wait_deadline(app_deadline)` (`0` = wait forever) including decoder expiry during non-input wakes.
- **Borrowed spans & message indices** — read `terminal.Event.Paste` and `terminal.Event.Unknown` spans out of `rt.rx` before the next decode (`step_bytes`/`step_host_bytes`) or `rt.compact_rx()`, since they point into `rt.rx`; resolve the `Option<u32>` returned by `rt.route_event(ev)` against `rt.view.msgs` before rebuilding the frame.
- **Cross-thread wakes** — open `terminal.WakeChannel.open()` on the UI thread, check `wch.is_open()`/`wch.status()` (`0` or `-errno`), and pass its copyable, generation-bound `wch.waker()` to workers. Enqueue messages before calling `waker.wake()` (wakes coalesce) and drain after waking; keep `terminal.HostSys`/`terminal.TermWakeCtlSys` on the UI thread (workers need only shareable `terminal.TermWakeSys`), close every handle including inactive failed opens via `terminal.WakeChannel.close(move wch)`, and note the wake channel is single-owner per process on `linux`, `macos`, and `windows` (`tui.run` waits through it).
- **Repeatable draws & canvas encoding** — focus and hover settlement can rebuild the declaration up to `RENDER_PASSES` (4) times per frame, so keep `draw` repeatable. `rt.render` and `rt.render_with_canvas` clear and replace `rt.out` with the encoded delta before `rt.flush(mut h)`; to paint multiple candidates and encode only the final frame, call `rt.paint_with_canvas(now_ns, draw, after_paint)`, then `rt.commit()`, then `rt.flush(mut h)`, using `tui.paint_each_canvas(d, l, mut g) { slot, area, mut g => ... }` inside `after_paint`. Keep `tui.audit_frame`/`tui.audit_focus` off the normal render path.
- **Virtual list mutations & tail tracking** — `tui.VList.push`, `prepend`, and `set_height` return `false` without mutating on `i64` total-height overflow (and `set_height` also on an out-of-range row). Use `list.is_following_tail()` for user tail-follow intent and `vr.at_bottom` for viewport geometry, since they can differ (for example after `list.set_follow_tail(false, viewport_h)` while at the bottom).
- **Sanitizing & width policy** — `terminal.has_term_hazard(s)` scans without allocating, while `terminal.sanitize(s)` clones clean input (check `has_term_hazard` first to stay borrowed); use `terminal.push_sanitized(mut out, s, false)` for single-line output (newlines become spaces) or `terminal.sanitize_visible(s)` to show escapes visibly. In `ui.tokens.wrap_break(s, start, limit, max_cols)` (returning `LineBreak { end, next, cols }`), an oversized cluster takes its own line and `max_cols == 0` on non-empty input emits an empty line while advancing `next`; use `str_width_with`, `fit_with`, and `wrap_break_with` with `rt.caps.width_method` to match the terminal's width policy.
- **Lower-level `terminal.Screen`** — when using `pkg/terminal` directly, call `u.keys_from_host(h)` instead of `u.keys_from_start()` for bytes returned by `h.read`/`h.read_from` so synthetic resize/resume reports stay distinct from identical payload bytes (without either call, a later read ignores its `input`); with delayed decoding, call `h.sync_input_deadline(u.wait_deadline(0))` before reading again.

## Check & test

```sh
blood check pkg/tui/
blood test pkg/tui/
```

## API

Generated with `blood map` and `blood show` from blood 0.0.24. Parameters borrow unless the signature says `mut` or `move`.

<div class="ref-start"></div>

## Structs

<div class="ref-item" id="tui-AuditIssue"><a class="ref-name" href="#tui-AuditIssue">tui.AuditIssue</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/harness.blood#L398" target="_blank" rel="noopener" title="tui.AuditIssue on GitHub">pkg/tui/harness.blood ↗</a></div>

```blood sig
pub struct AuditIssue { rule: str, node: u32, detail: str }
```

One structural, layout, or cell-grid defect reported by `audit_frame`.

<div class="ref-item" id="tui-Box"><a class="ref-name" href="#tui-Box">tui.Box</a><a class="ref-of" href="#of-tui-Box">6 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/style.blood#L213" target="_blank" rel="noopener" title="tui.Box on GitHub">pkg/tui/style.blood ↗</a></div>

```blood sig
pub struct Box { background: Color, hover_background: Color, border_color: Color, padding: Insets, width: Sizing, height: Sizing, min_width: u16, max_width: u16, min_height: u16, max_height: u16, gap: u8, align: Align, justify: Justify, border: Border, clip: bool, focusable: bool, selected: bool }
```

Flat layout and surface options for `box`, `row`, `col`, `kit.panel`, and `kit.card`
(`size_of <= 40`, `Copy`).

Defaults to `width: .Hug, height: .Hug, align: .Stretch` so nested stacks hug their contents
while children stretch across the cross axis.
`hover_background` substitutes for `background` on `Box` containers whose node or descendant is
hovered, and is dropped by `to_scroll`/`to_overlay`. Unkeyed containers setting
`hover_background` or `focusable: true` receive a per-scope ordinal auto-`Id` (staying
transparent to descendant `Id` scopes); use `*_keyed` for conditional or reordered interactive
containers so focus and hover do not shift when an earlier sibling toggles.

<div class="ref-members" id="of-tui-Box">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="tui-Box-fill" data-of="tui.Box"><a class="ref-name" href="#tui-Box-fill">tui.Box.fill</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/style.blood#L233" target="_blank" rel="noopener" title="tui.Box.fill on GitHub">pkg/tui/style.blood ↗</a></div>

```blood sig
pub fn Box.fill() -> Box
```

<div class="ref-item" id="tui-Box-fixed" data-of="tui.Box"><a class="ref-name" href="#tui-Box-fixed">tui.Box.fixed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/style.blood#L235" target="_blank" rel="noopener" title="tui.Box.fixed on GitHub">pkg/tui/style.blood ↗</a></div>

```blood sig
pub fn Box.fixed(width: u16, height: u16) -> Box
```

<div class="ref-item" id="tui-Box-hug" data-of="tui.Box"><a class="ref-name" href="#tui-Box-hug">tui.Box.hug</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/style.blood#L234" target="_blank" rel="noopener" title="tui.Box.hug on GitHub">pkg/tui/style.blood ↗</a></div>

```blood sig
pub fn Box.hug() -> Box
```

<div class="ref-item" id="tui-Box-row" data-of="tui.Box"><a class="ref-name" href="#tui-Box-row">tui.Box.row</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/style.blood#L236" target="_blank" rel="noopener" title="tui.Box.row on GitHub">pkg/tui/style.blood ↗</a></div>

```blood sig
pub fn Box.row(gap: u8) -> Box
```

<div class="ref-item" id="tui-Box-to_overlay" data-of="tui.Box"><a class="ref-name" href="#tui-Box-to_overlay">tui.Box.to_overlay</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/style.blood#L260" target="_blank" rel="noopener" title="tui.Box.to_overlay on GitHub">pkg/tui/style.blood ↗</a></div>

```blood sig
pub fn Box.to_overlay(b: Box) -> Overlay
```

<div class="ref-item" id="tui-Box-to_scroll" data-of="tui.Box"><a class="ref-name" href="#tui-Box-to_scroll">tui.Box.to_scroll</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/style.blood#L239" target="_blank" rel="noopener" title="tui.Box.to_scroll on GitHub">pkg/tui/style.blood ↗</a></div>

```blood sig
pub fn Box.to_scroll(b: Box) -> Scroll
```

</div>

<div class="ref-item" id="tui-ButtonOptions"><a class="ref-name" href="#tui-ButtonOptions">tui.ButtonOptions</a><a class="ref-of" href="#of-tui-ButtonOptions">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/style.blood#L438" target="_blank" rel="noopener" title="tui.ButtonOptions on GitHub">pkg/tui/style.blood ↗</a></div>

```blood sig
pub struct ButtonOptions { foreground: Color, background: Color, border_color: Color, padding: Insets, width: Sizing, attributes: u16, border: Border, bold: bool, dim: bool, italic: bool, underline: bool, reverse: bool, strike: bool, emphasis: Emphasis, disabled: bool }
```

Flat options for `View.button` (`size_of <= 36`, `Copy`).

<div class="ref-members" id="of-tui-ButtonOptions">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="tui-ButtonOptions-resolved_attributes" data-of="tui.ButtonOptions"><a class="ref-name" href="#tui-ButtonOptions-resolved_attributes">tui.ButtonOptions.resolved_attributes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/style.blood#L457" target="_blank" rel="noopener" title="tui.ButtonOptions.resolved_attributes on GitHub">pkg/tui/style.blood ↗</a></div>

```blood sig
pub fn ButtonOptions.resolved_attributes(o: ButtonOptions) -> u16
```

</div>

<div class="ref-item" id="tui-CanvasOptions"><a class="ref-name" href="#tui-CanvasOptions">tui.CanvasOptions</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/style.blood#L491" target="_blank" rel="noopener" title="tui.CanvasOptions on GitHub">pkg/tui/style.blood ↗</a></div>

```blood sig
pub struct CanvasOptions { background: Color, tag: u32, width: Sizing, height: Sizing, focusable: bool }
```

Flat options for `View.canvas` (caller draws directly into `terminal.Grid` after layout;
`size_of <= 24`, `Copy`).

<div class="ref-item" id="tui-Color"><a class="ref-name" href="#tui-Color">tui.Color</a><a class="ref-of" href="#of-tui-Color">10 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/color.blood#L8" target="_blank" rel="noopener" title="tui.Color on GitHub">pkg/tui/color.blood ↗</a></div>

```blood sig
pub struct Color { raw: u32 }
```

Packed 32-bit terminal color (`size_of == 4`, `align_of == 4`).
`raw == 0` represents `terminal.Color.Default` (transparent / inherited).

<div class="ref-members" id="of-tui-Color">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="tui-Color-ansi" data-of="tui.Color"><a class="ref-name" href="#tui-Color-ansi">tui.Color.ansi</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/color.blood#L51" target="_blank" rel="noopener" title="tui.Color.ansi on GitHub">pkg/tui/color.blood ↗</a></div>

```blood sig
pub fn Color.ansi(idx: u8) -> Color
```

Packs an ANSI 0..=15 index.

<div class="ref-item" id="tui-Color-default" data-of="tui.Color"><a class="ref-name" href="#tui-Color-default">tui.Color.default</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/color.blood#L17" target="_blank" rel="noopener" title="tui.Color.default on GitHub">pkg/tui/color.blood ↗</a></div>

```blood sig
pub fn Color.default() -> Color
```

Returns the default / inherited terminal color.

<div class="ref-item" id="tui-Color-from_raw" data-of="tui.Color"><a class="ref-name" href="#tui-Color-from_raw">tui.Color.from_raw</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/color.blood#L21" target="_blank" rel="noopener" title="tui.Color.from_raw on GitHub">pkg/tui/color.blood ↗</a></div>

```blood sig
pub fn Color.from_raw(raw: u32) -> Color
```

Wraps a raw `term`-packed 32-bit color lane.

<div class="ref-item" id="tui-Color-hex" data-of="tui.Color"><a class="ref-name" href="#tui-Color-hex">tui.Color.hex</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/color.blood#L39" target="_blank" rel="noopener" title="tui.Color.hex on GitHub">pkg/tui/color.blood ↗</a></div>

```blood sig
pub fn Color.hex(hex: u32) -> Color
```

Packs a 24-bit `0xRRGGBB` hex color into the `term` 32-bit wire lane.

<div class="ref-item" id="tui-Color-is_default" data-of="tui.Color"><a class="ref-name" href="#tui-Color-is_default">tui.Color.is_default</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/color.blood#L29" target="_blank" rel="noopener" title="tui.Color.is_default on GitHub">pkg/tui/color.blood ↗</a></div>

```blood sig
pub fn Color.is_default(c: Color) -> bool
```

Whether `c` is the default / inherited terminal color (`raw == 0`).

<div class="ref-item" id="tui-Color-palette" data-of="tui.Color"><a class="ref-name" href="#tui-Color-palette">tui.Color.palette</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/color.blood#L45" target="_blank" rel="noopener" title="tui.Color.palette on GitHub">pkg/tui/color.blood ↗</a></div>

```blood sig
pub fn Color.palette(idx: u8) -> Color
```

Packs an xterm-256 palette index (`0..=255`).

<div class="ref-item" id="tui-Color-raw" data-of="tui.Color"><a class="ref-name" href="#tui-Color-raw">tui.Color.raw</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/color.blood#L25" target="_blank" rel="noopener" title="tui.Color.raw on GitHub">pkg/tui/color.blood ↗</a></div>

```blood sig
pub fn Color.raw(c: Color) -> u32
```

Returns the underlying `term`-packed 32-bit color lane.

<div class="ref-item" id="tui-Color-rgb" data-of="tui.Color"><a class="ref-name" href="#tui-Color-rgb">tui.Color.rgb</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/color.blood#L33" target="_blank" rel="noopener" title="tui.Color.rgb on GitHub">pkg/tui/color.blood ↗</a></div>

```blood sig
pub fn Color.rgb(r: u8, g: u8, b: u8) -> Color
```

Packs an sRGB color into the `term` 32-bit wire lane.

<div class="ref-item" id="tui-Color-tint" data-of="tui.Color"><a class="ref-name" href="#tui-Color-tint">tui.Color.tint</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/color.blood#L58" target="_blank" rel="noopener" title="tui.Color.tint on GitHub">pkg/tui/color.blood ↗</a></div>

```blood sig
pub fn Color.tint(base: Color, overlay: Color, alpha: u8) -> Color
```

Linearly blends `overlay` over `base` by `alpha` (`0..=255`) for RGB packed colors.
Non-RGB colors snap to `overlay` when `alpha >= 128`, else `base`.

<div class="ref-item" id="tui-Color-to_term" data-of="tui.Color"><a class="ref-name" href="#tui-Color-to_term">tui.Color.to_term</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/color.blood#L79" target="_blank" rel="noopener" title="tui.Color.to_term on GitHub">pkg/tui/color.blood ↗</a></div>

```blood sig
pub fn Color.to_term(c: Color) -> terminal.Color
```

Unpacks `c` into a `terminal.Color` via `terminal.unpack_color`.

</div>

<div class="ref-item" id="tui-CommandSpec"><a class="ref-name" href="#tui-CommandSpec">tui.CommandSpec</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/commands.blood#L54" target="_blank" rel="noopener" title="tui.CommandSpec on GitHub">pkg/tui/commands.blood ↗</a></div>

```blood sig
pub struct CommandSpec { id: u32, title: str, hint: str, shortcut: str, group: str }
```

A command-palette entry: stable id, labels for matching and display, and group name.

<div class="ref-item" id="tui-DividerOptions"><a class="ref-name" href="#tui-DividerOptions">tui.DividerOptions</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/style.blood#L428" target="_blank" rel="noopener" title="tui.DividerOptions on GitHub">pkg/tui/style.blood ↗</a></div>

```blood sig
pub struct DividerOptions { foreground: Color, background: Color, attributes: u16, border: Border, axis: Axis }
```

Flat options for `View.divider` (`size_of <= 16`, `Copy`).

<div class="ref-item" id="tui-engine-CanvasSlot"><a class="ref-name" href="#tui-engine-CanvasSlot">tui.engine.CanvasSlot</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/slab.blood#L58" target="_blank" rel="noopener" title="tui.engine.CanvasSlot on GitHub">pkg/tui/engine/slab.blood ↗</a></div>

```blood sig
pub struct CanvasSlot { id: tui.Id, node: u32, tag: u32 }
```

Recorded `Canvas` box for direct `terminal.Grid` painting after layout.

<div class="ref-item" id="tui-engine-Decl"><a class="ref-name" href="#tui-engine-Decl">tui.engine.Decl</a><a class="ref-of" href="#of-tui-engine-Decl">5 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/slab.blood#L104" target="_blank" rel="noopener" title="tui.engine.Decl on GitHub">pkg/tui/engine/slab.blood ↗</a></div>

```blood sig
pub struct Decl { id: std.Vec<tui.Id>, kind: std.Vec<NodeKind>, parent: std.Vec<u32>, first_child: std.Vec<u32>, last_child: std.Vec<u32>, next_sibling: std.Vec<u32>, style: std.Vec<TuiStyle>, w: std.Vec<tui.Sizing>, h: std.Vec<tui.Sizing>, min_w: std.Vec<u16>, max_w: std.Vec<u16>, min_h: std.Vec<u16>, max_h: std.Vec<u16>, text_off: std.Vec<u32>, text_len: std.Vec<u32>, span_off: std.Vec<u32>, span_len: std.Vec<u32>, aux_color: std.Vec<u32>, slot: std.Vec<u32>, msg_idx: std.Vec<i32>, hover_msg_idx: std.Vec<i32>, pad_sides: std.Vec<u32>, focus_flags: std.Vec<u8>, text: str, spans: std.Vec<RichSpan>, span_attr: std.Vec<u16>, canvases: std.Vec<CanvasSlot>, active_canvas_slot: u32, inputs: std.Vec<InputSlot>, scrolls: std.Vec<ScrollSlot>, overlays: std.Vec<OverlaySlot> }
```

Phase-1 flat SoA frame declaration.
`aux_color` holds a raw `term`-packed secondary color (`border_color` for containers, buttons, and inputs,
`track_color` for `Progress`, `0` elsewhere).
`slot` holds the index into `scrolls`/`inputs`/`canvases`/`overlays` (or `permille` for `Progress`).
`span_attr` holds `ui.tokens.ATTR_*` parallel to `spans` so `RichSpan` stays 16 B.
`pad_sides` packs `(top << 24) | (right << 16) | (bottom << 8) | left` directly (full `0..=255` range).

<div class="ref-members" id="of-tui-engine-Decl">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="tui-engine-Decl-clear" data-of="tui.engine.Decl"><a class="ref-name" href="#tui-engine-Decl-clear">tui.engine.Decl.clear</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/slab.blood#L187" target="_blank" rel="noopener" title="tui.engine.Decl.clear on GitHub">pkg/tui/engine/slab.blood ↗</a></div>

```blood sig
pub fn Decl.clear(mut d: Decl)
```

Clears every column while keeping allocated capacity (zero heap allocations).

<div class="ref-item" id="tui-engine-Decl-find" data-of="tui.engine.Decl"><a class="ref-name" href="#tui-engine-Decl-find">tui.engine.Decl.find</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/slab.blood#L238" target="_blank" rel="noopener" title="tui.engine.Decl.find on GitHub">pkg/tui/engine/slab.blood ↗</a></div>

```blood sig
pub fn Decl.find(d: Decl, target: tui.Id) -> u32
```

Finds the first node index matching `target`, or `NO_NODE`.

<div class="ref-item" id="tui-engine-Decl-len" data-of="tui.engine.Decl"><a class="ref-name" href="#tui-engine-Decl-len">tui.engine.Decl.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/slab.blood#L184" target="_blank" rel="noopener" title="tui.engine.Decl.len on GitHub">pkg/tui/engine/slab.blood ↗</a></div>

```blood sig
pub fn Decl.len(d: Decl) -> u64
```

Number of declared nodes in this frame.

<div class="ref-item" id="tui-engine-Decl-new" data-of="tui.engine.Decl"><a class="ref-name" href="#tui-engine-Decl-new">tui.engine.Decl.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/slab.blood#L144" target="_blank" rel="noopener" title="tui.engine.Decl.new on GitHub">pkg/tui/engine/slab.blood ↗</a></div>

```blood sig
pub fn Decl.new(cap: u64) -> Decl
```

Allocates an empty `Decl` with room for `cap` nodes (and `cap * 32` text bytes, saturating).

<div class="ref-item" id="tui-engine-Decl-node_pad_sides" data-of="tui.engine.Decl"><a class="ref-name" href="#tui-engine-Decl-node_pad_sides">tui.engine.Decl.node_pad_sides</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/slab.blood#L224" target="_blank" rel="noopener" title="tui.engine.Decl.node_pad_sides on GitHub">pkg/tui/engine/slab.blood ↗</a></div>

```blood sig
pub fn Decl.node_pad_sides(d: Decl, i: u64) -> (u8, u8, u8, u8)
```

Resolves node `i`'s `(top, right, bottom, left)` padding in cells, or `(0, 0, 0, 0)`
when `i` is out of bounds.

</div>

<div class="ref-item" id="tui-engine-FocusState"><a class="ref-name" href="#tui-engine-FocusState">tui.engine.FocusState</a><a class="ref-of" href="#of-tui-engine-FocusState">7 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/focus.blood#L5" target="_blank" rel="noopener" title="tui.engine.FocusState on GitHub">pkg/tui/engine/focus.blood ↗</a></div>

```blood sig
pub struct FocusState { current: tui.Id, hovered: tui.Id, saved: std.Vec<tui.Id>, trap_ids: std.Vec<tui.Id>, in_trap: bool, .. }
```

Retained focus state across frames: current focus, hover, overlay trap stack, and trap flag.

<div class="ref-members" id="of-tui-engine-FocusState">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="tui-engine-FocusState-clear_hover" data-of="tui.engine.FocusState"><a class="ref-name" href="#tui-engine-FocusState-clear_hover">tui.engine.FocusState.clear_hover</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/focus.blood#L32" target="_blank" rel="noopener" title="tui.engine.FocusState.clear_hover on GitHub">pkg/tui/engine/focus.blood ↗</a></div>

```blood sig
pub fn FocusState.clear_hover(mut f: FocusState)
```

Clears hover state without touching keyboard focus.

<div class="ref-item" id="tui-engine-FocusState-new" data-of="tui.engine.FocusState"><a class="ref-name" href="#tui-engine-FocusState-new">tui.engine.FocusState.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/focus.blood#L21" target="_blank" rel="noopener" title="tui.engine.FocusState.new on GitHub">pkg/tui/engine/focus.blood ↗</a></div>

```blood sig
pub fn FocusState.new() -> FocusState
```

Creates an empty focus state with capacity for a shallow trap stack.

<div class="ref-item" id="tui-engine-FocusState-next" data-of="tui.engine.FocusState"><a class="ref-name" href="#tui-engine-FocusState-next">tui.engine.FocusState.next</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/focus.blood#L728" target="_blank" rel="noopener" title="tui.engine.FocusState.next on GitHub">pkg/tui/engine/focus.blood ↗</a></div>

```blood sig
pub fn FocusState.next(mut f: FocusState, d: Decl) -> bool
```

Moves focus to the next focusable node in scope, wrapping around. Returns whether focus changed.

<div class="ref-item" id="tui-engine-FocusState-prev" data-of="tui.engine.FocusState"><a class="ref-name" href="#tui-engine-FocusState-prev">tui.engine.FocusState.prev</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/focus.blood#L733" target="_blank" rel="noopener" title="tui.engine.FocusState.prev on GitHub">pkg/tui/engine/focus.blood ↗</a></div>

```blood sig
pub fn FocusState.prev(mut f: FocusState, d: Decl) -> bool
```

Moves focus to the previous focusable node in scope, wrapping around. Returns whether focus changed.

<div class="ref-item" id="tui-engine-FocusState-set" data-of="tui.engine.FocusState"><a class="ref-name" href="#tui-engine-FocusState-set">tui.engine.FocusState.set</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/focus.blood#L738" target="_blank" rel="noopener" title="tui.engine.FocusState.set on GitHub">pkg/tui/engine/focus.blood ↗</a></div>

```blood sig
pub fn FocusState.set(mut f: FocusState, d: Decl, target: tui.Id) -> bool
```

Sets focus to `target` when it is focusable and in scope. Returns whether focus changed.

<div class="ref-item" id="tui-engine-FocusState-sync" data-of="tui.engine.FocusState"><a class="ref-name" href="#tui-engine-FocusState-sync">tui.engine.FocusState.sync</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/focus.blood#L620" target="_blank" rel="noopener" title="tui.engine.FocusState.sync on GitHub">pkg/tui/engine/focus.blood ↗</a></div>

```blood sig
pub fn FocusState.sync(mut f: FocusState, d: Decl)
```

Synchronizes `f` with the current frame's trap and focusable set.
Callers with laid-out geometry should prefer `FocusState.sync_with_layout` so an already-focused
node that is merely scrolled/clipped out of a non-empty `Scroll` viewport keeps focus.

<div class="ref-item" id="tui-engine-FocusState-sync_with_layout" data-of="tui.engine.FocusState"><a class="ref-name" href="#tui-engine-FocusState-sync_with_layout">tui.engine.FocusState.sync_with_layout</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/focus.blood#L641" target="_blank" rel="noopener" title="tui.engine.FocusState.sync_with_layout on GitHub">pkg/tui/engine/focus.blood ↗</a></div>

```blood sig
pub fn FocusState.sync_with_layout(mut f: FocusState, d: Decl, l: Laid)
```

Synchronizes `f` with the current frame's trap, focusable set, and laid-out geometry.
Evaluates collapsedness directly from `l` without requiring a prior `sync_collapsed_focus`
call, preserving existing focus when the node is only clipped out of a non-empty `Scroll`
viewport while still moving focus off removed, disabled, out-of-scope, or genuinely collapsed
nodes.

</div>

<div class="ref-item" id="tui-engine-Hit"><a class="ref-name" href="#tui-engine-Hit">tui.engine.Hit</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/slab.blood#L388" target="_blank" rel="noopener" title="tui.engine.Hit on GitHub">pkg/tui/engine/slab.blood ↗</a></div>

```blood sig
pub struct Hit { node: u32, id: tui.Id, local_x: u16, local_y: u16 }
```

Pointer hit-test result.

<div class="ref-item" id="tui-engine-InputSlot"><a class="ref-name" href="#tui-engine-InputSlot">tui.engine.InputSlot</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/slab.blood#L66" target="_blank" rel="noopener" title="tui.engine.InputSlot on GitHub">pkg/tui/engine/slab.blood ↗</a></div>

```blood sig
pub struct InputSlot { id: tui.Id, node: u32, cursor_col: u32, cursor_row: u32, scroll_x: u32, scroll_y: u32, multiline: bool, is_placeholder: bool }
```

Recorded `Input` metadata (cursor offset and scroll) for focused hardware cursor placement.

<div class="ref-item" id="tui-engine-Laid"><a class="ref-name" href="#tui-engine-Laid">tui.engine.Laid</a><a class="ref-of" href="#of-tui-engine-Laid">3 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/slab.blood#L248" target="_blank" rel="noopener" title="tui.engine.Laid on GitHub">pkg/tui/engine/slab.blood ↗</a></div>

```blood sig
pub struct Laid { rect: std.Vec<ui.tokens.Area>, inner: std.Vec<ui.tokens.Area>, pos_x: std.Vec<i64>, pos_y: std.Vec<i64>, in_x: std.Vec<i64>, in_y: std.Vec<i64>, pref_w: std.Vec<u16>, pref_h: std.Vec<u16>, content_w: std.Vec<u64>, content_h: std.Vec<u64>, main_sz: std.Vec<u64>, main_frozen: std.Vec<u8>, scroll_bar: std.Vec<u8>, w_dep_h: std.Vec<u8>, base_pref_w: std.Vec<u16>, rem_node: std.Vec<u32>, rem_val: std.Vec<u64>, rem_ord: std.Vec<u32>, probe_keys: std.Vec<u64>, probe_vals: std.Vec<u64>, probe_gens: std.Vec<u32>, overlays: std.Vec<u32>, ov_stack: std.Vec<u32>, cols: u16, rows: u16, place_visits: u64, probe_gen: u32, probe_len: u64, probe_on: bool, probe_truncated: bool, reprobe_steps: u64, width_method: ui.tokens.WidthMethod }
```

Phase-2 whole-cell layout output, parallel to `Decl`.

<div class="ref-members" id="of-tui-engine-Laid">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="tui-engine-Laid-clear" data-of="tui.engine.Laid"><a class="ref-name" href="#tui-engine-Laid-clear">tui.engine.Laid.clear</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/slab.blood#L335" target="_blank" rel="noopener" title="tui.engine.Laid.clear on GitHub">pkg/tui/engine/slab.blood ↗</a></div>

```blood sig
pub fn Laid.clear(mut l: Laid)
```

Clears `Laid` while keeping capacity and probe-memo backing storage (zero heap allocations).

<div class="ref-item" id="tui-engine-Laid-new" data-of="tui.engine.Laid"><a class="ref-name" href="#tui-engine-Laid-new">tui.engine.Laid.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/slab.blood#L284" target="_blank" rel="noopener" title="tui.engine.Laid.new on GitHub">pkg/tui/engine/slab.blood ↗</a></div>

```blood sig
pub fn Laid.new(cap: u64) -> Laid
```

Allocates an empty `Laid` buffer with room for `cap` nodes.

<div class="ref-item" id="tui-engine-Laid-prepare" data-of="tui.engine.Laid"><a class="ref-name" href="#tui-engine-Laid-prepare">tui.engine.Laid.prepare</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/slab.blood#L358" target="_blank" rel="noopener" title="tui.engine.Laid.prepare on GitHub">pkg/tui/engine/slab.blood ↗</a></div>

```blood sig
pub fn Laid.prepare(mut l: Laid, n: u64, cols: u16, rows: u16)
```

Resizes `Laid` to `n` zeroed entries while keeping capacity on warm frames.

</div>

<div class="ref-item" id="tui-engine-OverlaySlot"><a class="ref-name" href="#tui-engine-OverlaySlot">tui.engine.OverlaySlot</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/slab.blood#L89" target="_blank" rel="noopener" title="tui.engine.OverlaySlot on GitHub">pkg/tui/engine/slab.blood ↗</a></div>

```blood sig
pub struct OverlaySlot { node: u32, anchor: u8, backdrop_alpha: u8, offset_x: i16, offset_y: i16, backdrop_msg_idx: i32 }
```

Recorded `Overlay` anchoring, backdrop dimming, and outside-click dispatch slot.

<div class="ref-item" id="tui-engine-PaintScratch"><a class="ref-name" href="#tui-engine-PaintScratch">tui.engine.PaintScratch</a><a class="ref-of" href="#of-tui-engine-PaintScratch">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/scratch.blood#L231" target="_blank" rel="noopener" title="tui.engine.PaintScratch on GitHub">pkg/tui/engine/scratch.blood ↗</a></div>

```blood sig
pub struct PaintScratch
```

Reusable scratch workspace for `O(M log M)` sweep-line flattening of overlapping or unsorted
`Input` rich spans. Buffers allocate lazily on first use and keep their capacity across calls,
so warm frames perform zero heap allocations when reused via `paint_with_scratch` (or inside
`View` during `finish_build`).

<div class="ref-members" id="of-tui-engine-PaintScratch">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="tui-engine-PaintScratch-clear" data-of="tui.engine.PaintScratch"><a class="ref-name" href="#tui-engine-PaintScratch-clear">tui.engine.PaintScratch.clear</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/scratch.blood#L253" target="_blank" rel="noopener" title="tui.engine.PaintScratch.clear on GitHub">pkg/tui/engine/scratch.blood ↗</a></div>

```blood sig
pub fn PaintScratch.clear(mut s: PaintScratch)
```

Clears all buffered runs and sweep-line scratch without dropping allocated capacity.

<div class="ref-item" id="tui-engine-PaintScratch-new" data-of="tui.engine.PaintScratch"><a class="ref-name" href="#tui-engine-PaintScratch-new">tui.engine.PaintScratch.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/scratch.blood#L248" target="_blank" rel="noopener" title="tui.engine.PaintScratch.new on GitHub">pkg/tui/engine/scratch.blood ↗</a></div>

```blood sig
pub fn PaintScratch.new() -> PaintScratch
```

Creates an empty reusable `PaintScratch` (zero heap allocations until first overlapping sweep).

</div>

<div class="ref-item" id="tui-engine-RichSpan"><a class="ref-name" href="#tui-engine-RichSpan">tui.engine.RichSpan</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/slab.blood#L49" target="_blank" rel="noopener" title="tui.engine.RichSpan on GitHub">pkg/tui/engine/slab.blood ↗</a></div>

```blood sig
pub struct RichSpan { off: u32, len: u32, fg: u32, bg: u32 }
```

One inline styled byte slice (`size_of == 16`, `align_of == 4`).
`off` is an absolute byte offset into `Decl.text` for `RichText` nodes, and a display-text-relative
byte offset for `Input` spans (attached via `View.input_span`).

<div class="ref-item" id="tui-engine-ScrollSlot"><a class="ref-name" href="#tui-engine-ScrollSlot">tui.engine.ScrollSlot</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/slab.blood#L79" target="_blank" rel="noopener" title="tui.engine.ScrollSlot on GitHub">pkg/tui/engine/slab.blood ↗</a></div>

```blood sig
pub struct ScrollSlot { id: tui.Id, node: u32, offset_y: u32, offset_x: u32, scrollbar: bool }
```

Recorded `Scroll` viewport offset.

<div class="ref-item" id="tui-engine-TuiStyle"><a class="ref-name" href="#tui-engine-TuiStyle">tui.engine.TuiStyle</a><a class="ref-of" href="#of-tui-engine-TuiStyle">3 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/packed.blood#L53" target="_blank" rel="noopener" title="tui.engine.TuiStyle on GitHub">pkg/tui/engine/packed.blood ↗</a></div>

```blood sig
pub struct TuiStyle { fg: u32, bg: u32, attr: u16, border: u8, gap: u8, align: u8, flags: u8 }
```

Packed 16-byte style attached to every `Decl` node (`size_of == 16`, `align_of == 4`).

<div class="ref-members" id="of-tui-engine-TuiStyle">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="tui-engine-TuiStyle-cross_align" data-of="tui.engine.TuiStyle"><a class="ref-name" href="#tui-engine-TuiStyle-cross_align">tui.engine.TuiStyle.cross_align</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/packed.blood#L129" target="_blank" rel="noopener" title="tui.engine.TuiStyle.cross_align on GitHub">pkg/tui/engine/packed.blood ↗</a></div>

```blood sig
pub fn TuiStyle.cross_align(s: TuiStyle) -> u8
```

<div class="ref-item" id="tui-engine-TuiStyle-cut" data-of="tui.engine.TuiStyle"><a class="ref-name" href="#tui-engine-TuiStyle-cut">tui.engine.TuiStyle.cut</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/packed.blood#L135" target="_blank" rel="noopener" title="tui.engine.TuiStyle.cut on GitHub">pkg/tui/engine/packed.blood ↗</a></div>

```blood sig
pub fn TuiStyle.cut(s: TuiStyle) -> ui.tokens.Cut
```

<div class="ref-item" id="tui-engine-TuiStyle-justify" data-of="tui.engine.TuiStyle"><a class="ref-name" href="#tui-engine-TuiStyle-justify">tui.engine.TuiStyle.justify</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/packed.blood#L132" target="_blank" rel="noopener" title="tui.engine.TuiStyle.justify on GitHub">pkg/tui/engine/packed.blood ↗</a></div>

```blood sig
pub fn TuiStyle.justify(s: TuiStyle) -> u8
```

</div>

<div class="ref-item" id="tui-Group"><a class="ref-name" href="#tui-Group">tui.Group</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/view.blood#L17" target="_blank" rel="noopener" title="tui.Group on GitHub">pkg/tui/view.blood ↗</a></div>

```blood sig
pub linear struct Group
```

Linear proof that an opened container is closed exactly once via `View.end(move g)`.
Guards LIFO order and `View.reset` generation within a single `View` (not cross-`View` exchange).

<div class="ref-item" id="tui-Id"><a class="ref-name" href="#tui-Id">tui.Id</a><a class="ref-of" href="#of-tui-Id">5 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/id.blood#L6" target="_blank" rel="noopener" title="tui.Id on GitHub">pkg/tui/id.blood ↗</a></div>

```blood sig
pub struct Id { bits: u64 }
```

Order-sensitive hierarchical identity (`Id { bits: 0 }` is the unkeyed sentinel `NO_ID`).

<div class="ref-members" id="of-tui-Id">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="tui-Id-child" data-of="tui.Id"><a class="ref-name" href="#tui-Id-child">tui.Id.child</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/id.blood#L30" target="_blank" rel="noopener" title="tui.Id.child on GitHub">pkg/tui/id.blood ↗</a></div>

```blood sig
pub fn Id.child(parent: Id, name: str) -> Id
```

Derives a named child key under `parent`.

<div class="ref-item" id="tui-Id-index" data-of="tui.Id"><a class="ref-name" href="#tui-Id-index">tui.Id.index</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/id.blood#L36" target="_blank" rel="noopener" title="tui.Id.index on GitHub">pkg/tui/id.blood ↗</a></div>

```blood sig
pub fn Id.index(parent: Id, at: u64) -> Id
```

Derives an indexed child key under `parent` (distinct domain from `Id.child`).

<div class="ref-item" id="tui-Id-is_none" data-of="tui.Id"><a class="ref-name" href="#tui-Id-is_none">tui.Id.is_none</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/id.blood#L26" target="_blank" rel="noopener" title="tui.Id.is_none on GitHub">pkg/tui/id.blood ↗</a></div>

```blood sig
pub fn Id.is_none(k: Id) -> bool
```

Whether `k` is the unkeyed sentinel identity.

<div class="ref-item" id="tui-Id-none" data-of="tui.Id"><a class="ref-name" href="#tui-Id-none">tui.Id.none</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/id.blood#L22" target="_blank" rel="noopener" title="tui.Id.none on GitHub">pkg/tui/id.blood ↗</a></div>

```blood sig
pub fn Id.none() -> Id
```

Returns the unkeyed sentinel identity (`NO_ID`).

<div class="ref-item" id="tui-Id-root" data-of="tui.Id"><a class="ref-name" href="#tui-Id-root">tui.Id.root</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/id.blood#L18" target="_blank" rel="noopener" title="tui.Id.root on GitHub">pkg/tui/id.blood ↗</a></div>

```blood sig
pub fn Id.root() -> Id
```

Returns the root identity (`ROOT_ID`).

</div>

<div class="ref-item" id="tui-IdScope"><a class="ref-name" href="#tui-IdScope">tui.IdScope</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/view.blood#L51" target="_blank" rel="noopener" title="tui.IdScope on GitHub">pkg/tui/view.blood ↗</a></div>

```blood sig
pub linear struct IdScope
```

Pushes a keyed or indexed scope (to isolate descendant keys). Close with `View.pop_scope`.
Guards LIFO depth and `View.reset` generation within a single `View` (not cross-`View` exchange).

<div class="ref-item" id="tui-InkPen"><a class="ref-name" href="#tui-InkPen">tui.InkPen</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/theme.blood#L8" target="_blank" rel="noopener" title="tui.InkPen on GitHub">pkg/tui/theme.blood ↗</a></div>

```blood sig
pub struct InkPen { foreground: Color, attributes: u16 }
```

Packed text pen (color + `ui.tokens.ATTR_*` bits) pre-resolved for the terminal's color depth.

<div class="ref-item" id="tui-InputEdit"><a class="ref-name" href="#tui-InputEdit">tui.InputEdit</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/input.blood#L34" target="_blank" rel="noopener" title="tui.InputEdit on GitHub">pkg/tui/input.blood ↗</a></div>

```blood sig
pub struct InputEdit { kind: EditKind, delta: ui.doc.EditDelta }
```

One committed edit produced by `TextInputState`, carrying its kind and exact `ui.doc` byte delta.

<div class="ref-item" id="tui-InputOptions"><a class="ref-name" href="#tui-InputOptions">tui.InputOptions</a><a class="ref-of" href="#of-tui-InputOptions">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/style.blood#L502" target="_blank" rel="noopener" title="tui.InputOptions on GitHub">pkg/tui/style.blood ↗</a></div>

```blood sig
pub struct InputOptions { foreground: Color, background: Color, border_color: Color, placeholder_color: Color, padding: Insets, cursor_col: u32, cursor_row: u32, scroll_x: u32, scroll_y: u32, width: Sizing, height: Sizing, attributes: u16, border: Border, bold: bool, dim: bool, italic: bool, underline: bool, reverse: bool, strike: bool, multiline: bool, is_placeholder: bool, disabled: bool }
```

Flat options for `View.input_box` (rendered text box with optional hardware cursor position;
`size_of <= 64`, `Copy`).

<div class="ref-members" id="of-tui-InputOptions">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="tui-InputOptions-resolved_attributes" data-of="tui.InputOptions"><a class="ref-name" href="#tui-InputOptions-resolved_attributes">tui.InputOptions.resolved_attributes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/style.blood#L528" target="_blank" rel="noopener" title="tui.InputOptions.resolved_attributes on GitHub">pkg/tui/style.blood ↗</a></div>

```blood sig
pub fn InputOptions.resolved_attributes(o: InputOptions) -> u16
```

</div>

<div class="ref-item" id="tui-Insets"><a class="ref-name" href="#tui-Insets">tui.Insets</a><a class="ref-of" href="#of-tui-Insets">5 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/style.blood#L126" target="_blank" rel="noopener" title="tui.Insets on GitHub">pkg/tui/style.blood ↗</a></div>

```blood sig
pub struct Insets { top: u8, right: u8, bottom: u8, left: u8 }
```

Per-side padding or border thickness in whole terminal cells (`size_of == 4`).

<div class="ref-members" id="of-tui-Insets">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="tui-Insets-all" data-of="tui.Insets"><a class="ref-name" href="#tui-Insets-all">tui.Insets.all</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/style.blood#L134" target="_blank" rel="noopener" title="tui.Insets.all on GitHub">pkg/tui/style.blood ↗</a></div>

```blood sig
pub fn Insets.all(cells: u8) -> Insets
```

<div class="ref-item" id="tui-Insets-x" data-of="tui.Insets"><a class="ref-name" href="#tui-Insets-x">tui.Insets.x</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/style.blood#L136" target="_blank" rel="noopener" title="tui.Insets.x on GitHub">pkg/tui/style.blood ↗</a></div>

```blood sig
pub fn Insets.x(horizontal: u8) -> Insets
```

<div class="ref-item" id="tui-Insets-xy" data-of="tui.Insets"><a class="ref-name" href="#tui-Insets-xy">tui.Insets.xy</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/style.blood#L135" target="_blank" rel="noopener" title="tui.Insets.xy on GitHub">pkg/tui/style.blood ↗</a></div>

```blood sig
pub fn Insets.xy(horizontal: u8, vertical: u8) -> Insets
```

<div class="ref-item" id="tui-Insets-y" data-of="tui.Insets"><a class="ref-name" href="#tui-Insets-y">tui.Insets.y</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/style.blood#L137" target="_blank" rel="noopener" title="tui.Insets.y on GitHub">pkg/tui/style.blood ↗</a></div>

```blood sig
pub fn Insets.y(vertical: u8) -> Insets
```

<div class="ref-item" id="tui-Insets-zero" data-of="tui.Insets"><a class="ref-name" href="#tui-Insets-zero">tui.Insets.zero</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/style.blood#L133" target="_blank" rel="noopener" title="tui.Insets.zero on GitHub">pkg/tui/style.blood ↗</a></div>

```blood sig
pub fn Insets.zero() -> Insets
```

</div>

<div class="ref-item" id="tui-KeyChord"><a class="ref-name" href="#tui-KeyChord">tui.KeyChord</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/commands.blood#L6" target="_blank" rel="noopener" title="tui.KeyChord on GitHub">pkg/tui/commands.blood ↗</a></div>

```blood sig
pub struct KeyChord { code: u32, mods: u8 }
```

A key chord: Unicode scalar / `KEY_*` code plus masked `MOD_*` bits.

<div class="ref-item" id="tui-KeyEvent"><a class="ref-name" href="#tui-KeyEvent">tui.KeyEvent</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/input.blood#L9" target="_blank" rel="noopener" title="tui.KeyEvent on GitHub">pkg/tui/input.blood ↗</a></div>

```blood sig
pub struct KeyEvent { code: u32, mods: u8, kind: u8 }
```

Decoded terminal key event passed to `TextInputState.handle_key`.
Field names and encodings match `terminal.Event.Key` (`code`, `mods`, `kind`).

<div class="ref-item" id="tui-kit-ConfirmOptions"><a class="ref-name" href="#tui-kit-ConfirmOptions">tui.kit.ConfirmOptions</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/kit/dialog.blood#L5" target="_blank" rel="noopener" title="tui.kit.ConfirmOptions on GitHub">pkg/tui/kit/dialog.blood ↗</a></div>

```blood sig
pub struct ConfirmOptions { ok_label: str, cancel_label: str, width: tui.Sizing, height: tui.Sizing }
```

Button-label and sizing options for `confirm_dialog`.

<div class="ref-item" id="tui-kit-KeyHint"><a class="ref-name" href="#tui-kit-KeyHint">tui.kit.KeyHint</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/kit/chrome.blood#L10" target="_blank" rel="noopener" title="tui.kit.KeyHint on GitHub">pkg/tui/kit/chrome.blood ↗</a></div>

```blood sig
pub struct KeyHint { key: str, label: str }
```

One keybinding hint rendered by `key_hints`.

<div class="ref-item" id="tui-kit-TabItem"><a class="ref-name" href="#tui-kit-TabItem">tui.kit.TabItem</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/kit/chrome.blood#L16" target="_blank" rel="noopener" title="tui.kit.TabItem on GitHub">pkg/tui/kit/chrome.blood ↗</a></div>

```blood sig
pub struct TabItem { label: str }
```

One display-only tab entry rendered by `tabs`.

<div class="ref-item" id="tui-kit-TableCol"><a class="ref-name" href="#tui-kit-TableCol">tui.kit.TableCol</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/kit/table.blood#L9" target="_blank" rel="noopener" title="tui.kit.TableCol on GitHub">pkg/tui/kit/table.blood ↗</a></div>

```blood sig
pub struct TableCol { title: str, width: tui.Sizing, align: tui.TextAlign, sortable: bool }
```

One table column: header title, width spec, text alignment, and sortability.
Note: `table_header` and `table_cell` emit independent rows, so `Sizing.Hug` resolves per row
unless shared widths are first resolved with `table_resolve_widths` (or
`table_resolve_widths_with` using `v.width_method`).

<div class="ref-item" id="tui-kit-TableSort"><a class="ref-name" href="#tui-kit-TableSort">tui.kit.TableSort</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/kit/table.blood#L18" target="_blank" rel="noopener" title="tui.kit.TableSort on GitHub">pkg/tui/kit/table.blood ↗</a></div>

```blood sig
pub struct TableSort { col: u64, desc: bool }
```

Active sort column and direction for `TableState`.

<div class="ref-item" id="tui-kit-TableState"><a class="ref-name" href="#tui-kit-TableState">tui.kit.TableState</a><a class="ref-of" href="#of-tui-kit-TableState">7 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/kit/table.blood#L25" target="_blank" rel="noopener" title="tui.kit.TableState on GitHub">pkg/tui/kit/table.blood ↗</a></div>

```blood sig
pub struct TableState { selected: u64, offset: u64, sort: std.Option<TableSort> }
```

Retained table selection, viewport offset, and sort state.

<div class="ref-members" id="of-tui-kit-TableState">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="tui-kit-TableState-clamp" data-of="tui.kit.TableState"><a class="ref-name" href="#tui-kit-TableState-clamp">tui.kit.TableState.clamp</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/kit/table.blood#L37" target="_blank" rel="noopener" title="tui.kit.TableState.clamp on GitHub">pkg/tui/kit/table.blood ↗</a></div>

```blood sig
pub fn TableState.clamp(mut st: TableState, row_count: u64, view_rows: u64)
```

Clamps selection and scroll offset to `row_count` rows and `view_rows` visible rows.

<div class="ref-item" id="tui-kit-TableState-handle_key" data-of="tui.kit.TableState"><a class="ref-name" href="#tui-kit-TableState-handle_key">tui.kit.TableState.handle_key</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/kit/table.blood#L127" target="_blank" rel="noopener" title="tui.kit.TableState.handle_key on GitHub">pkg/tui/kit/table.blood ↗</a></div>

```blood sig
pub fn TableState.handle_key(mut st: TableState, ev: terminal.Event, row_count: u64, view_rows: u64) -> bool
```

Handles navigation keys (Up/`k`, Down/`j`, PageUp/Ctrl+U, PageDown/Ctrl+D, Home/`g`,
End/`G`) via `tui.matches_chord`, ignoring key releases. Returns whether selection or offset
changed.

<div class="ref-item" id="tui-kit-TableState-move_by" data-of="tui.kit.TableState"><a class="ref-name" href="#tui-kit-TableState-move_by">tui.kit.TableState.move_by</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/kit/table.blood#L76" target="_blank" rel="noopener" title="tui.kit.TableState.move_by on GitHub">pkg/tui/kit/table.blood ↗</a></div>

```blood sig
pub fn TableState.move_by(mut st: TableState, delta: i64, row_count: u64, view_rows: u64) -> bool
```

Moves the selection by `delta` rows (clamped to `0..row_count-1`), keeps it visible, and
returns whether selection or offset changed.

<div class="ref-item" id="tui-kit-TableState-new" data-of="tui.kit.TableState"><a class="ref-name" href="#tui-kit-TableState-new">tui.kit.TableState.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/kit/table.blood#L32" target="_blank" rel="noopener" title="tui.kit.TableState.new on GitHub">pkg/tui/kit/table.blood ↗</a></div>

```blood sig
pub fn TableState.new() -> TableState
```

Creates an empty table state with no active sort column.

<div class="ref-item" id="tui-kit-TableState-select" data-of="tui.kit.TableState"><a class="ref-name" href="#tui-kit-TableState-select">tui.kit.TableState.select</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/kit/table.blood#L63" target="_blank" rel="noopener" title="tui.kit.TableState.select on GitHub">pkg/tui/kit/table.blood ↗</a></div>

```blood sig
pub fn TableState.select(mut st: TableState, idx: u64, row_count: u64, view_rows: u64)
```

Selects `idx` (clamped) and scrolls the viewport so the selected row stays visible.

<div class="ref-item" id="tui-kit-TableState-toggle_sort" data-of="tui.kit.TableState"><a class="ref-name" href="#tui-kit-TableState-toggle_sort">tui.kit.TableState.toggle_sort</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/kit/table.blood#L101" target="_blank" rel="noopener" title="tui.kit.TableState.toggle_sort on GitHub">pkg/tui/kit/table.blood ↗</a></div>

```blood sig
pub fn TableState.toggle_sort(mut st: TableState, cols: Vec<TableCol>, col: u64) -> bool
```

Toggles sorting on `col` when in bounds and `cols[col].sortable` is true: first press selects
descending, pressing the same column flips direction. Returns whether sort state changed.

<div class="ref-item" id="tui-kit-TableState-visible_bounds" data-of="tui.kit.TableState"><a class="ref-name" href="#tui-kit-TableState-visible_bounds">tui.kit.TableState.visible_bounds</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/kit/table.blood#L114" target="_blank" rel="noopener" title="tui.kit.TableState.visible_bounds on GitHub">pkg/tui/kit/table.blood ↗</a></div>

```blood sig
pub fn TableState.visible_bounds(st: TableState, row_count: u64, view_rows: u64) -> (u64, u64)
```

Returns the clamped `(first, end)` slice of row indices to emit for the current viewport.

</div>

<div class="ref-item" id="tui-LayoutIssue"><a class="ref-name" href="#tui-LayoutIssue">tui.LayoutIssue</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/harness.blood#L113" target="_blank" rel="noopener" title="tui.LayoutIssue on GitHub">pkg/tui/harness.blood ↗</a></div>

```blood sig
pub struct LayoutIssue { node: u32, message: str }
```

One structural layout defect reported by `lint_layout`.

<div class="ref-item" id="tui-Overlay"><a class="ref-name" href="#tui-Overlay">tui.Overlay</a><a class="ref-of" href="#of-tui-Overlay">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/style.blood#L331" target="_blank" rel="noopener" title="tui.Overlay on GitHub">pkg/tui/style.blood ↗</a></div>

```blood sig
pub struct Overlay { background: Color, border_color: Color, padding: Insets, width: Sizing, height: Sizing, min_width: u16, max_width: u16, min_height: u16, max_height: u16, offset_x: i16, offset_y: i16, gap: u8, align: Align, justify: Justify, border: Border, anchor: Anchor, backdrop_alpha: u8, focusable: bool, selected: bool, backdrop: bool, trap_focus: bool }
```

Flat layout, surface, anchoring, backdrop, and focus-trap options for `View.overlay`,
`View.open_overlay`, and `kit.modal` (`size_of <= 48`, `Copy`).
Overlay containers always clip their children.

<div class="ref-members" id="of-tui-Overlay">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="tui-Overlay-to_box" data-of="tui.Overlay"><a class="ref-name" href="#tui-Overlay-to_box">tui.Overlay.to_box</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/style.blood#L356" target="_blank" rel="noopener" title="tui.Overlay.to_box on GitHub">pkg/tui/style.blood ↗</a></div>

```blood sig
pub fn Overlay.to_box(o: Overlay) -> Box
```

</div>

<div class="ref-item" id="tui-ProgressOptions"><a class="ref-name" href="#tui-ProgressOptions">tui.ProgressOptions</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/style.blood#L479" target="_blank" rel="noopener" title="tui.ProgressOptions on GitHub">pkg/tui/style.blood ↗</a></div>

```blood sig
pub struct ProgressOptions { foreground: Color, background: Color, track_color: Color, width: Sizing, attributes: u16, permille: u16 }
```

Flat options for `View.progress` (`permille` in `0..=1000` for integer smoothness;
`size_of <= 24`, `Copy`).

<div class="ref-item" id="tui-RichGroup"><a class="ref-name" href="#tui-RichGroup">tui.RichGroup</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/view.blood#L34" target="_blank" rel="noopener" title="tui.RichGroup on GitHub">pkg/tui/view.blood ↗</a></div>

```blood sig
pub linear struct RichGroup
```

Linear proof that an opened `RichText` span builder is closed via `View.end_rich(move g)`.

<div class="ref-item" id="tui-RunConfig"><a class="ref-name" href="#tui-RunConfig">tui.RunConfig</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/runtime.blood#L14" target="_blank" rel="noopener" title="tui.RunConfig on GitHub">pkg/tui/runtime.blood ↗</a></div>

```blood sig
pub struct RunConfig { alt_screen: bool, inline_rows: u16, mouse: bool, kitty: bool, probes: bool, tick_ms: u64, title: str, init_cap: u64 }
```

Entry options for a `Runtime` and its `terminal.Host`.

- `mouse: bool`: Enables mouse tracking (disabled automatically in inline mode, when `alt_screen: false`).

<div class="ref-item" id="tui-Runtime"><a class="ref-name" href="#tui-Runtime">tui.Runtime</a><a class="ref-of" href="#of-tui-Runtime">42 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/runtime.blood#L28" target="_blank" rel="noopener" title="tui.Runtime on GitHub">pkg/tui/runtime.blood ↗</a></div>

```blood sig
pub struct Runtime<Msg> { view: View<Msg>, laid: tui.engine.Laid, focus: tui.engine.FocusState, grid: terminal.Grid, enc: terminal.Encoder, keys: terminal.InputStream, modes: terminal.Modes, out: std.bytes.Bytes, rx: std.bytes.Bytes, caps: terminal.Caps, mode: ui.tokens.Theme, theme: Theme, cols: u16, rows: u16, inline_rows: u16, dirty: bool, layout_dirty: bool, focused_win: bool, title: str, progress: terminal.ProgressState, cursor_shape: terminal.CursorShape, meta_dirty: u8, frame_count: u64, hover_chain: std.Vec<Id>, prev_hover_chain: std.Vec<Id>, last_hover_msg_id: Id, mouse_col: i16, mouse_row: i16, host_cursor_dirty: bool, out_cursor_end: u64, ground: terminal.Ground, .. }
```

Retained TUI runtime: one `View`, layout, focus, terminal grid, encoder, input stream and
host output buffers, all reused across frames.

<div class="ref-members" id="of-tui-Runtime">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="tui-Runtime-capture_row" data-of="tui.Runtime"><a class="ref-name" href="#tui-Runtime-capture_row">tui.Runtime.capture_row</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/runtime.blood#L390" target="_blank" rel="noopener" title="tui.Runtime.capture_row on GitHub">pkg/tui/runtime.blood ↗</a></div>

```blood sig
pub fn Runtime.capture_row<Msg>(rt: Runtime<Msg>, row: u64) -> str
```

One row of the current painted grid as text, skipping continuation cells and trimming trailing
ASCII spaces.

<div class="ref-item" id="tui-Runtime-capture_text" data-of="tui.Runtime"><a class="ref-name" href="#tui-Runtime-capture_text">tui.Runtime.capture_text</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/runtime.blood#L414" target="_blank" rel="noopener" title="tui.Runtime.capture_text on GitHub">pkg/tui/runtime.blood ↗</a></div>

```blood sig
pub fn Runtime.capture_text<Msg>(rt: Runtime<Msg>) -> str
```

Every row of the current painted grid joined by newlines.

<div class="ref-item" id="tui-Runtime-clear_focus" data-of="tui.Runtime"><a class="ref-name" href="#tui-Runtime-clear_focus">tui.Runtime.clear_focus</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/runtime.blood#L331" target="_blank" rel="noopener" title="tui.Runtime.clear_focus on GitHub">pkg/tui/runtime.blood ↗</a></div>

```blood sig
pub fn Runtime.clear_focus<Msg>(mut rt: Runtime<Msg>)
```

Drops the current keyboard focus, clears its retained `FOCUS_ACTIVE` flag, and clears
`view.focused` without marking the runtime dirty. If a later render has any focusable node,
layout-focus sync auto-focuses the first one in scope.

<div class="ref-item" id="tui-Runtime-clear_hover" data-of="tui.Runtime"><a class="ref-name" href="#tui-Runtime-clear_hover">tui.Runtime.clear_hover</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/runtime.blood#L238" target="_blank" rel="noopener" title="tui.Runtime.clear_hover on GitHub">pkg/tui/runtime.blood ↗</a></div>

```blood sig
pub fn Runtime.clear_hover<Msg>(mut rt: Runtime<Msg>)
```

Clears hover state, resets pointer coordinates to `-1`, and marks dirty if anything was hovered.

<div class="ref-item" id="tui-Runtime-commit" data-of="tui.Runtime"><a class="ref-name" href="#tui-Runtime-commit">tui.Runtime.commit</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/settle.blood#L452" target="_blank" rel="noopener" title="tui.Runtime.commit on GitHub">pkg/tui/engine/settle.blood ↗</a></div>

```blood sig
pub fn Runtime.commit<Msg>(mut rt: Runtime<Msg>) -> u64
```

Encodes the latest painted frame into `rt.out` without altering current dirty flags and
returns the encoded byte count.

<div class="ref-item" id="tui-Runtime-compact_rx" data-of="tui.Runtime"><a class="ref-name" href="#tui-Runtime-compact_rx">tui.Runtime.compact_rx</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/host.blood#L461" target="_blank" rel="noopener" title="tui.Runtime.compact_rx on GitHub">pkg/tui/engine/host.blood ↗</a></div>

```blood sig
pub fn Runtime.compact_rx<Msg>(mut rt: Runtime<Msg>)
```

<div class="ref-item" id="tui-Runtime-find_node" data-of="tui.Runtime"><a class="ref-name" href="#tui-Runtime-find_node">tui.Runtime.find_node</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/runtime.blood#L273" target="_blank" rel="noopener" title="tui.Runtime.find_node on GitHub">pkg/tui/runtime.blood ↗</a></div>

```blood sig
pub fn Runtime.find_node<Msg>(rt: Runtime<Msg>, id: Id) -> Option<u32>
```

Returns the node index matching `id` in the current frame, or `None` if absent.

<div class="ref-item" id="tui-Runtime-flush" data-of="tui.Runtime"><a class="ref-name" href="#tui-Runtime-flush">tui.Runtime.flush</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/host.blood#L321" target="_blank" rel="noopener" title="tui.Runtime.flush on GitHub">pkg/tui/engine/host.blood ↗</a></div>

```blood sig
pub fn Runtime.flush<Msg>(mut rt: Runtime<Msg>, mut h: terminal.Host) -> bool needs { terminal.HostSys, std.os.Libc, std.os.ExitCleanup }
```

Applies pending terminal modes and cursor shape, then writes the last unflushed encoded frame
to the host. Idempotent across repeated calls without a new encode (leaving `rt.out` intact for
inspection), and preserves the consumed cursor-shape prefix offset across partial-flush retries.
Partial-flush retries must target the same `Host`; create a fresh `Runtime` for a replacement
`Host` (`resize` retains the prior inline cursor offset and per-host mode/meta tracking;
`run` clears pending flush state before closing its host).

<div class="ref-item" id="tui-Runtime-hit_chain_contains" data-of="tui.Runtime"><a class="ref-name" href="#tui-Runtime-hit_chain_contains">tui.Runtime.hit_chain_contains</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/runtime.blood#L217" target="_blank" rel="noopener" title="tui.Runtime.hit_chain_contains on GitHub">pkg/tui/runtime.blood ↗</a></div>

```blood sig
pub fn Runtime.hit_chain_contains<Msg>(rt: Runtime<Msg>, col: u16, row: u16, id: Id) -> bool
```

Whether `id` equals the hit node at `(col, row)` or an ancestor up to the enclosing overlay.

<div class="ref-item" id="tui-Runtime-hit_node_at" data-of="tui.Runtime"><a class="ref-name" href="#tui-Runtime-hit_node_at">tui.Runtime.hit_node_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/runtime.blood#L212" target="_blank" rel="noopener" title="tui.Runtime.hit_node_at on GitHub">pkg/tui/runtime.blood ↗</a></div>

```blood sig
pub fn Runtime.hit_node_at<Msg>(rt: Runtime<Msg>, col: u16, row: u16) -> Option<tui.engine.Hit>
```

Runs overlay-aware hit testing against the current laid-out frame at cell `(col, row)`.

<div class="ref-item" id="tui-Runtime-hovered_contains" data-of="tui.Runtime"><a class="ref-name" href="#tui-Runtime-hovered_contains">tui.Runtime.hovered_contains</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/runtime.blood#L202" target="_blank" rel="noopener" title="tui.Runtime.hovered_contains on GitHub">pkg/tui/runtime.blood ↗</a></div>

```blood sig
pub fn Runtime.hovered_contains<Msg>(rt: Runtime<Msg>, id: Id) -> bool
```

Whether `id` (or any of its descendants) is currently hovered.

<div class="ref-item" id="tui-Runtime-hovered_id" data-of="tui.Runtime"><a class="ref-name" href="#tui-Runtime-hovered_id">tui.Runtime.hovered_id</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/runtime.blood#L197" target="_blank" rel="noopener" title="tui.Runtime.hovered_id on GitHub">pkg/tui/runtime.blood ↗</a></div>

```blood sig
pub fn Runtime.hovered_id<Msg>(rt: Runtime<Msg>) -> Id
```

Deepest named node currently hovered, or `Id.none()`.

<div class="ref-item" id="tui-Runtime-is_dirty" data-of="tui.Runtime"><a class="ref-name" href="#tui-Runtime-is_dirty">tui.Runtime.is_dirty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/runtime.blood#L379" target="_blank" rel="noopener" title="tui.Runtime.is_dirty on GitHub">pkg/tui/runtime.blood ↗</a></div>

```blood sig
pub fn Runtime.is_dirty<Msg>(rt: Runtime<Msg>) -> bool
```

Whether the runtime needs another frame.

<div class="ref-item" id="tui-Runtime-last_len" data-of="tui.Runtime"><a class="ref-name" href="#tui-Runtime-last_len">tui.Runtime.last_len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/runtime.blood#L384" target="_blank" rel="noopener" title="tui.Runtime.last_len on GitHub">pkg/tui/runtime.blood ↗</a></div>

```blood sig
pub fn Runtime.last_len<Msg>(rt: Runtime<Msg>) -> u64
```

Byte length of the last encoded frame or metadata write.

<div class="ref-item" id="tui-Runtime-mark_dirty" data-of="tui.Runtime"><a class="ref-name" href="#tui-Runtime-mark_dirty">tui.Runtime.mark_dirty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/runtime.blood#L374" target="_blank" rel="noopener" title="tui.Runtime.mark_dirty on GitHub">pkg/tui/runtime.blood ↗</a></div>

```blood sig
pub fn Runtime.mark_dirty<Msg>(mut rt: Runtime<Msg>)
```

Marks the runtime dirty so the next loop iteration renders.

<div class="ref-item" id="tui-Runtime-msg_at" data-of="tui.Runtime"><a class="ref-name" href="#tui-Runtime-msg_at">tui.Runtime.msg_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/runtime.blood#L341" target="_blank" rel="noopener" title="tui.Runtime.msg_at on GitHub">pkg/tui/runtime.blood ↗</a></div>

```blood sig
pub fn Runtime.msg_at<Msg: std.Clone>(rt: Runtime<Msg>, ix: u32) -> Option<Msg>
```

Returns a clone of the message at `ix`, or `None` if out of bounds.

<div class="ref-item" id="tui-Runtime-new" data-of="tui.Runtime"><a class="ref-name" href="#tui-Runtime-new">tui.Runtime.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/runtime.blood#L102" target="_blank" rel="noopener" title="tui.Runtime.new on GitHub">pkg/tui/runtime.blood ↗</a></div>

```blood sig
pub fn Runtime.new<Msg>(cols: u16, rows: u16, mode: ui.tokens.Theme, caps: terminal.Caps, config: RunConfig) -> Runtime<Msg>
```

Creates a runtime for a terminal with `caps`, clamped to terminal bounds.

<div class="ref-item" id="tui-Runtime-node_click_msg" data-of="tui.Runtime"><a class="ref-name" href="#tui-Runtime-node_click_msg">tui.Runtime.node_click_msg</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/runtime.blood#L311" target="_blank" rel="noopener" title="tui.Runtime.node_click_msg on GitHub">pkg/tui/runtime.blood ↗</a></div>

```blood sig
pub fn Runtime.node_click_msg<Msg>(rt: Runtime<Msg>, node: u32) -> Option<u32>
```

Returns the click message index attached to `node`, if in bounds and valid.

<div class="ref-item" id="tui-Runtime-node_count" data-of="tui.Runtime"><a class="ref-name" href="#tui-Runtime-node_count">tui.Runtime.node_count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/runtime.blood#L279" target="_blank" rel="noopener" title="tui.Runtime.node_count on GitHub">pkg/tui/runtime.blood ↗</a></div>

```blood sig
pub fn Runtime.node_count<Msg>(rt: Runtime<Msg>) -> u64
```

Number of declared nodes in the current frame.

<div class="ref-item" id="tui-Runtime-node_has_hover_msg" data-of="tui.Runtime"><a class="ref-name" href="#tui-Runtime-node_has_hover_msg">tui.Runtime.node_has_hover_msg</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/runtime.blood#L323" target="_blank" rel="noopener" title="tui.Runtime.node_has_hover_msg on GitHub">pkg/tui/runtime.blood ↗</a></div>

```blood sig
pub fn Runtime.node_has_hover_msg<Msg>(rt: Runtime<Msg>, node: u32) -> bool
```

Whether node index `node` has a hover message index attached.

<div class="ref-item" id="tui-Runtime-node_id" data-of="tui.Runtime"><a class="ref-name" href="#tui-Runtime-node_id">tui.Runtime.node_id</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/runtime.blood#L284" target="_blank" rel="noopener" title="tui.Runtime.node_id on GitHub">pkg/tui/runtime.blood ↗</a></div>

```blood sig
pub fn Runtime.node_id<Msg>(rt: Runtime<Msg>, node: u32) -> Id
```

Returns the `Id` of node index `node`, or `Id.none()` if out of bounds.

<div class="ref-item" id="tui-Runtime-node_inner_rect" data-of="tui.Runtime"><a class="ref-name" href="#tui-Runtime-node_inner_rect">tui.Runtime.node_inner_rect</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/runtime.blood#L253" target="_blank" rel="noopener" title="tui.Runtime.node_inner_rect on GitHub">pkg/tui/runtime.blood ↗</a></div>

```blood sig
pub fn Runtime.node_inner_rect<Msg>(rt: Runtime<Msg>, id: Id) -> Option<ui.tokens.Area>
```

Returns the laid-out inner rectangle of the node matching `id`, if present.

<div class="ref-item" id="tui-Runtime-node_kind" data-of="tui.Runtime"><a class="ref-name" href="#tui-Runtime-node_kind">tui.Runtime.node_kind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/runtime.blood#L290" target="_blank" rel="noopener" title="tui.Runtime.node_kind on GitHub">pkg/tui/runtime.blood ↗</a></div>

```blood sig
pub fn Runtime.node_kind<Msg>(rt: Runtime<Msg>, node: u32) -> Option<tui.engine.NodeKind>
```

Returns the `NodeKind` of node index `node`, or `None` if out of bounds.

<div class="ref-item" id="tui-Runtime-node_parent" data-of="tui.Runtime"><a class="ref-name" href="#tui-Runtime-node_parent">tui.Runtime.node_parent</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/runtime.blood#L300" target="_blank" rel="noopener" title="tui.Runtime.node_parent on GitHub">pkg/tui/runtime.blood ↗</a></div>

```blood sig
pub fn Runtime.node_parent<Msg>(rt: Runtime<Msg>, node: u32) -> Option<u32>
```

Returns the parent node index of `node`, or `None` if out of bounds or root.

<div class="ref-item" id="tui-Runtime-node_rect" data-of="tui.Runtime"><a class="ref-name" href="#tui-Runtime-node_rect">tui.Runtime.node_rect</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/runtime.blood#L243" target="_blank" rel="noopener" title="tui.Runtime.node_rect on GitHub">pkg/tui/runtime.blood ↗</a></div>

```blood sig
pub fn Runtime.node_rect<Msg>(rt: Runtime<Msg>, id: Id) -> Option<ui.tokens.Area>
```

Returns the laid-out outer rectangle of the node matching `id`, if present.

<div class="ref-item" id="tui-Runtime-node_rect_at" data-of="tui.Runtime"><a class="ref-name" href="#tui-Runtime-node_rect_at">tui.Runtime.node_rect_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/runtime.blood#L263" target="_blank" rel="noopener" title="tui.Runtime.node_rect_at on GitHub">pkg/tui/runtime.blood ↗</a></div>

```blood sig
pub fn Runtime.node_rect_at<Msg>(rt: Runtime<Msg>, node: u32) -> Option<ui.tokens.Area>
```

Returns the laid-out outer rectangle of node index `node`, if in bounds.

<div class="ref-item" id="tui-Runtime-note_host_size" data-of="tui.Runtime"><a class="ref-name" href="#tui-Runtime-note_host_size">tui.Runtime.note_host_size</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/host.blood#L100" target="_blank" rel="noopener" title="tui.Runtime.note_host_size on GitHub">pkg/tui/engine/host.blood ↗</a></div>

```blood sig
pub fn Runtime.note_host_size<Msg>(mut rt: Runtime<Msg>, ws: terminal.Winsize)
```

Synchronizes `rt`'s cached cell-pixel geometry and `Modes` state from a host-queried
`Winsize` (used on startup, when `WakeChannel.wait_host` drains `SIGWINCH` directly, and for
external `Runtime.new` callers).

<div class="ref-item" id="tui-Runtime-paint_with_canvas" data-of="tui.Runtime"><a class="ref-name" href="#tui-Runtime-paint_with_canvas">tui.Runtime.paint_with_canvas</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/settle.blood#L424" target="_blank" rel="noopener" title="tui.Runtime.paint_with_canvas on GitHub">pkg/tui/engine/settle.blood ↗</a></div>

```blood sig
pub fn Runtime.paint_with_canvas<Msg>(mut rt: Runtime<Msg>, now_ns: u64, draw: |mut View<Msg>| -> (), after_paint: |tui.engine.Decl, tui.engine.Laid, mut terminal.Grid| -> ())
```

Builds, lays out, and paints one frame (including canvases in their owning layer and overlays)
without encoding or advancing the terminal diff encoder (re-checking focus and stationary-mouse
hover up to `RENDER_PASSES`). Pair with `commit` before `flush` to emit the encoded delta.

<div class="ref-item" id="tui-Runtime-poll_host" data-of="tui.Runtime"><a class="ref-name" href="#tui-Runtime-poll_host">tui.Runtime.poll_host</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/host.blood#L581" target="_blank" rel="noopener" title="tui.Runtime.poll_host on GitHub">pkg/tui/engine/host.blood ↗</a></div>

```blood sig
pub fn Runtime.poll_host<Msg>(mut rt: Runtime<Msg>, mut h: terminal.Host, wch: terminal.WakeChannel, deadline: u64, mut scratch: [u8]) -> i32 needs { terminal.HostSys, terminal.TermWakeCtlSys, std.os.Libc, std.os.ExitCleanup }
```

Waits for input, resize, wake or timeout on `h`, updating size and input buffers.
Callers should pass `scratch.len >= 32` (the inline resize-report size); shorter buffers fall
back to a local 64-byte stack buffer so `Host.read` never tears down the TTY or defers resizes.

<div class="ref-item" id="tui-Runtime-render" data-of="tui.Runtime"><a class="ref-name" href="#tui-Runtime-render">tui.Runtime.render</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/settle.blood#L244" target="_blank" rel="noopener" title="tui.Runtime.render on GitHub">pkg/tui/engine/settle.blood ↗</a></div>

```blood sig
pub fn Runtime.render<Msg>(mut rt: Runtime<Msg>, now_ns: u64, draw: |mut View<Msg>| -> ()) -> u64
```

Builds, lays out, paints and encodes one incremental frame delta into `rt.out` (clearing the
previous `rt.out` and consuming `meta_dirty`), returning the encoded byte count. Pair with
`flush` when driving a live host; use `paint_with_canvas` + `commit` to skip intermediate encodes.

<div class="ref-item" id="tui-Runtime-render_with_canvas" data-of="tui.Runtime"><a class="ref-name" href="#tui-Runtime-render_with_canvas">tui.Runtime.render_with_canvas</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/settle.blood#L459" target="_blank" rel="noopener" title="tui.Runtime.render_with_canvas on GitHub">pkg/tui/engine/settle.blood ↗</a></div>

```blood sig
pub fn Runtime.render_with_canvas<Msg>(mut rt: Runtime<Msg>, now_ns: u64, draw: |mut View<Msg>| -> (), after_paint: |tui.engine.Decl, tui.engine.Laid, mut terminal.Grid| -> ()) -> u64
```

Like `render`, then invokes `after_paint` for each canvas's owning layer (after that layer's
background and before higher overlays) so direct canvas painting lands before encoding.

<div class="ref-item" id="tui-Runtime-resize" data-of="tui.Runtime"><a class="ref-name" href="#tui-Runtime-resize">tui.Runtime.resize</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/runtime.blood#L161" target="_blank" rel="noopener" title="tui.Runtime.resize on GitHub">pkg/tui/runtime.blood ↗</a></div>

```blood sig
pub fn Runtime.resize<Msg>(mut rt: Runtime<Msg>, cols: u16, rows: u16)
```

Resizes the runtime grid and invalidates the encoder for a full redraw.

<div class="ref-item" id="tui-Runtime-route_event" data-of="tui.Runtime"><a class="ref-name" href="#tui-Runtime-route_event">tui.Runtime.route_event</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/settle.blood#L664" target="_blank" rel="noopener" title="tui.Runtime.route_event on GitHub">pkg/tui/engine/settle.blood ↗</a></div>

```blood sig
pub fn Runtime.route_event<Msg>(mut rt: Runtime<Msg>, ev: terminal.Event) -> Option<u32>
```

Routes one decoded terminal event into runtime state, returning a message index when the
focused or clicked node dispatches one.

<div class="ref-item" id="tui-Runtime-set_cursor_shape" data-of="tui.Runtime"><a class="ref-name" href="#tui-Runtime-set_cursor_shape">tui.Runtime.set_cursor_shape</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/runtime.blood#L366" target="_blank" rel="noopener" title="tui.Runtime.set_cursor_shape on GitHub">pkg/tui/runtime.blood ↗</a></div>

```blood sig
pub fn Runtime.set_cursor_shape<Msg>(mut rt: Runtime<Msg>, s: terminal.CursorShape)
```

Sets the DECSCUSR cursor shape (written once on the next encoded frame).

<div class="ref-item" id="tui-Runtime-set_ground_follow" data-of="tui.Runtime"><a class="ref-name" href="#tui-Runtime-set_ground_follow">tui.Runtime.set_ground_follow</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/runtime.blood#L179" target="_blank" rel="noopener" title="tui.Runtime.set_ground_follow on GitHub">pkg/tui/runtime.blood ↗</a></div>

```blood sig
pub fn Runtime.set_ground_follow<Msg>(mut rt: Runtime<Msg>, follow: bool)
```

Enables or disables tracking terminal background reports (`Event.Background`).
Enabling immediately applies the last reported background, if any, without losing it on disable.

<div class="ref-item" id="tui-Runtime-set_mode" data-of="tui.Runtime"><a class="ref-name" href="#tui-Runtime-set_mode">tui.Runtime.set_mode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/runtime.blood#L166" target="_blank" rel="noopener" title="tui.Runtime.set_mode on GitHub">pkg/tui/runtime.blood ↗</a></div>

```blood sig
pub fn Runtime.set_mode<Msg>(mut rt: Runtime<Msg>, mode: ui.tokens.Theme)
```

Switches the semantic color mode and rebuilds the theme and encoder look.

<div class="ref-item" id="tui-Runtime-set_progress" data-of="tui.Runtime"><a class="ref-name" href="#tui-Runtime-set_progress">tui.Runtime.set_progress</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/runtime.blood#L357" target="_blank" rel="noopener" title="tui.Runtime.set_progress on GitHub">pkg/tui/runtime.blood ↗</a></div>

```blood sig
pub fn Runtime.set_progress<Msg>(mut rt: Runtime<Msg>, p: terminal.ProgressState)
```

Sets the OSC 9;4 progress state (written once on the next encoded frame, and retained for
`flush` even if a later unchanged encode replaces `rt.out` before flushing).

<div class="ref-item" id="tui-Runtime-set_theme" data-of="tui.Runtime"><a class="ref-name" href="#tui-Runtime-set_theme">tui.Runtime.set_theme</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/runtime.blood#L184" target="_blank" rel="noopener" title="tui.Runtime.set_theme on GitHub">pkg/tui/runtime.blood ↗</a></div>

```blood sig
pub fn Runtime.set_theme<Msg>(mut rt: Runtime<Msg>, theme: Theme)
```

Replaces the active semantic theme and marks the runtime dirty for redraw.

<div class="ref-item" id="tui-Runtime-set_title" data-of="tui.Runtime"><a class="ref-name" href="#tui-Runtime-set_title">tui.Runtime.set_title</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/runtime.blood#L347" target="_blank" rel="noopener" title="tui.Runtime.set_title on GitHub">pkg/tui/runtime.blood ↗</a></div>

```blood sig
pub fn Runtime.set_title<Msg>(mut rt: Runtime<Msg>, title: str)
```

Sets the OSC 2 window title (written once on the next encoded frame, and retained for `flush`
even if a later unchanged encode replaces `rt.out` before flushing).

<div class="ref-item" id="tui-Runtime-step_bytes" data-of="tui.Runtime"><a class="ref-name" href="#tui-Runtime-step_bytes">tui.Runtime.step_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/host.blood#L548" target="_blank" rel="noopener" title="tui.Runtime.step_bytes on GitHub">pkg/tui/engine/host.blood ↗</a></div>

```blood sig
pub fn Runtime.step_bytes<Msg>(mut rt: Runtime<Msg>, bytes: [u8], now_ns: u64, mut out: Vec<terminal.Event>)
```

Appends raw terminal `bytes` and decodes every complete event into `out`.
Compacts previously consumed bytes *before* appending so returned `Paste` spans remain valid
inside `rt.rx` until the next `step_bytes` or `compact_rx` call.

<div class="ref-item" id="tui-Runtime-step_host_bytes" data-of="tui.Runtime"><a class="ref-name" href="#tui-Runtime-step_host_bytes">tui.Runtime.step_host_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/host.blood#L535" target="_blank" rel="noopener" title="tui.Runtime.step_host_bytes on GitHub">pkg/tui/engine/host.blood ↗</a></div>

```blood sig
pub fn Runtime.step_host_bytes<Msg>(mut rt: Runtime<Msg>, bytes: [u8], is_report: bool, now_ns: u64, mut out: Vec<terminal.Event>)
```

Like `step_bytes`, tagging `bytes` as a host-synthesized report (`terminal.decode_host_report`)
when `is_report` is true (for example `host.last_read_was_report()`).

<div class="ref-item" id="tui-Runtime-theme" data-of="tui.Runtime"><a class="ref-name" href="#tui-Runtime-theme">tui.Runtime.theme</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/runtime.blood#L192" target="_blank" rel="noopener" title="tui.Runtime.theme on GitHub">pkg/tui/runtime.blood ↗</a></div>

```blood sig
pub fn Runtime.theme<Msg>(rt: Runtime<Msg>) -> Theme
```

Returns a clone of the active semantic theme (zero heap allocations).

</div>

<div class="ref-item" id="tui-Scroll"><a class="ref-name" href="#tui-Scroll">tui.Scroll</a><a class="ref-of" href="#of-tui-Scroll">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/style.blood#L284" target="_blank" rel="noopener" title="tui.Scroll on GitHub">pkg/tui/style.blood ↗</a></div>

```blood sig
pub struct Scroll { background: Color, border_color: Color, padding: Insets, offset_x: u32, offset_y: u32, width: Sizing, height: Sizing, min_width: u16, max_width: u16, min_height: u16, max_height: u16, gap: u8, align: Align, justify: Justify, border: Border, focusable: bool, selected: bool, scrollbar: bool }
```

Flat layout, surface, and scroll viewport options for `View.scroll` / `View.open_scroll`
(`size_of <= 48`, `Copy`). Scroll containers always clip their children.
Layout and focus defaults match `Box` (`width: .Hug, height: .Hug, focusable: false`).

<div class="ref-members" id="of-tui-Scroll">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="tui-Scroll-to_box" data-of="tui.Scroll"><a class="ref-name" href="#tui-Scroll-to_box">tui.Scroll.to_box</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/style.blood#L306" target="_blank" rel="noopener" title="tui.Scroll.to_box on GitHub">pkg/tui/style.blood ↗</a></div>

```blood sig
pub fn Scroll.to_box(s: Scroll) -> Box
```

</div>

<div class="ref-item" id="tui-Seek"><a class="ref-name" href="#tui-Seek">tui.Seek</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/vlist.blood#L9" target="_blank" rel="noopener" title="tui.Seek on GitHub">pkg/tui/vlist.blood ↗</a></div>

```blood sig
pub struct Seek { row: u64, top: i64 }
```

Result of `VList.seek`: a row index and the y offset of that row's top edge.

<div class="ref-item" id="tui-Style"><a class="ref-name" href="#tui-Style">tui.Style</a><a class="ref-of" href="#of-tui-Style">4 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/style.blood#L144" target="_blank" rel="noopener" title="tui.Style on GitHub">pkg/tui/style.blood ↗</a></div>

```blood sig
pub struct Style { foreground: Color, background: Color, attributes: u16, bold: bool, dim: bool, italic: bool, underline: bool, reverse: bool, strike: bool }
```

Inline text and ink style passed to `span`, `badge`, and `input_span` (`size_of == 16`, `Copy`).

The boolean flags (`bold`, `dim`, `italic`, `underline`, `reverse`, `strike`) are OR'd with
`attributes` (`ui.tokens.ATTR_*` bits) when emitted; `Eq` and `Hash` compare the resolved mask.

<div class="ref-members" id="of-tui-Style">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="tui-Style-from_pen" data-of="tui.Style"><a class="ref-name" href="#tui-Style-from_pen">tui.Style.from_pen</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/style.blood#L160" target="_blank" rel="noopener" title="tui.Style.from_pen on GitHub">pkg/tui/style.blood ↗</a></div>

```blood sig
pub fn Style.from_pen(pen: InkPen) -> Style
```

<div class="ref-item" id="tui-Style-plain" data-of="tui.Style"><a class="ref-name" href="#tui-Style-plain">tui.Style.plain</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/style.blood#L157" target="_blank" rel="noopener" title="tui.Style.plain on GitHub">pkg/tui/style.blood ↗</a></div>

```blood sig
pub fn Style.plain() -> Style
```

<div class="ref-item" id="tui-Style-resolved_attributes" data-of="tui.Style"><a class="ref-name" href="#tui-Style-resolved_attributes">tui.Style.resolved_attributes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/style.blood#L165" target="_blank" rel="noopener" title="tui.Style.resolved_attributes on GitHub">pkg/tui/style.blood ↗</a></div>

```blood sig
pub fn Style.resolved_attributes(s: Style) -> u16
```

<div class="ref-item" id="tui-Style-to_text" data-of="tui.Style"><a class="ref-name" href="#tui-Style-to_text">tui.Style.to_text</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/style.blood#L176" target="_blank" rel="noopener" title="tui.Style.to_text on GitHub">pkg/tui/style.blood ↗</a></div>

```blood sig
pub fn Style.to_text(s: Style) -> TextOptions
```

</div>

<div class="ref-item" id="tui-TestApp"><a class="ref-name" href="#tui-TestApp">tui.TestApp</a><a class="ref-of" href="#of-tui-TestApp">13 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/harness.blood#L6" target="_blank" rel="noopener" title="tui.TestApp on GitHub">pkg/tui/harness.blood ↗</a></div>

```blood sig
pub struct TestApp<Msg> { rt: Runtime<Msg>, now_ns: u64 }
```

Headless TUI test driver wrapping a retained `Runtime<Msg>` and a virtual nanosecond clock.

<div class="ref-members" id="of-tui-TestApp">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="tui-TestApp-ansi_len" data-of="tui.TestApp"><a class="ref-name" href="#tui-TestApp-ansi_len">tui.TestApp.ansi_len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/harness.blood#L91" target="_blank" rel="noopener" title="tui.TestApp.ansi_len on GitHub">pkg/tui/harness.blood ↗</a></div>

```blood sig
pub fn TestApp.ansi_len<Msg>(a: TestApp<Msg>) -> u64
```

Byte length of the last encoded ANSI frame.

<div class="ref-item" id="tui-TestApp-ansi_str" data-of="tui.TestApp"><a class="ref-name" href="#tui-TestApp-ansi_str">tui.TestApp.ansi_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/harness.blood#L96" target="_blank" rel="noopener" title="tui.TestApp.ansi_str on GitHub">pkg/tui/harness.blood ↗</a></div>

```blood sig
pub fn TestApp.ansi_str<Msg>(a: TestApp<Msg>) -> str
```

Last encoded ANSI frame as lossy UTF-8 text.

<div class="ref-item" id="tui-TestApp-click" data-of="tui.TestApp"><a class="ref-name" href="#tui-TestApp-click">tui.TestApp.click</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/harness.blood#L56" target="_blank" rel="noopener" title="tui.TestApp.click on GitHub">pkg/tui/harness.blood ↗</a></div>

```blood sig
pub fn TestApp.click<Msg>(mut a: TestApp<Msg>, col: u16, row: u16) -> Option<u32>
```

Routes a left mouse press at cell `(col, row)` into the runtime.

<div class="ref-item" id="tui-TestApp-contains" data-of="tui.TestApp"><a class="ref-name" href="#tui-TestApp-contains">tui.TestApp.contains</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/harness.blood#L85" target="_blank" rel="noopener" title="tui.TestApp.contains on GitHub">pkg/tui/harness.blood ↗</a></div>

```blood sig
pub fn TestApp.contains<Msg>(a: TestApp<Msg>, needle: str) -> bool
```

Whether the captured screen text contains `needle`.

<div class="ref-item" id="tui-TestApp-draw" data-of="tui.TestApp"><a class="ref-name" href="#tui-TestApp-draw">tui.TestApp.draw</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/harness.blood#L102" target="_blank" rel="noopener" title="tui.TestApp.draw on GitHub">pkg/tui/harness.blood ↗</a></div>

```blood sig
pub fn TestApp.draw<Msg>(mut a: TestApp<Msg>, f: (mut View<Msg>) -> ()) -> u64
```

Builds, lays out, paints and encodes one frame using `f` directly on the runtime view.

<div class="ref-item" id="tui-TestApp-feed_bytes" data-of="tui.TestApp"><a class="ref-name" href="#tui-TestApp-feed_bytes">tui.TestApp.feed_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/harness.blood#L68" target="_blank" rel="noopener" title="tui.TestApp.feed_bytes on GitHub">pkg/tui/harness.blood ↗</a></div>

```blood sig
pub fn TestApp.feed_bytes<Msg>(mut a: TestApp<Msg>, bytes: [u8]) -> Vec<terminal.Event>
```

Feeds raw terminal bytes through the runtime input decoder and returns decoded events.

<div class="ref-item" id="tui-TestApp-new" data-of="tui.TestApp"><a class="ref-name" href="#tui-TestApp-new">tui.TestApp.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/harness.blood#L12" target="_blank" rel="noopener" title="tui.TestApp.new on GitHub">pkg/tui/harness.blood ↗</a></div>

```blood sig
pub fn TestApp.new<Msg>(cols: u16, rows: u16) -> TestApp<Msg>
```

Creates a truecolor, octant-capable Ghostty-like test runtime of `cols x rows`.

<div class="ref-item" id="tui-TestApp-new_mono" data-of="tui.TestApp"><a class="ref-name" href="#tui-TestApp-new_mono">tui.TestApp.new_mono</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/harness.blood#L26" target="_blank" rel="noopener" title="tui.TestApp.new_mono on GitHub">pkg/tui/harness.blood ↗</a></div>

```blood sig
pub fn TestApp.new_mono<Msg>(cols: u16, rows: u16) -> TestApp<Msg>
```

Creates a monochrome, ASCII-only `dumb`-terminal test runtime of `cols x rows`.

<div class="ref-item" id="tui-TestApp-press" data-of="tui.TestApp"><a class="ref-name" href="#tui-TestApp-press">tui.TestApp.press</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/harness.blood#L50" target="_blank" rel="noopener" title="tui.TestApp.press on GitHub">pkg/tui/harness.blood ↗</a></div>

```blood sig
pub fn TestApp.press<Msg>(mut a: TestApp<Msg>, code: u32, mods: u8) -> Option<u32>
```

Routes a key press event for `code` and `mods` into the runtime.

<div class="ref-item" id="tui-TestApp-resize" data-of="tui.TestApp"><a class="ref-name" href="#tui-TestApp-resize">tui.TestApp.resize</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/harness.blood#L40" target="_blank" rel="noopener" title="tui.TestApp.resize on GitHub">pkg/tui/harness.blood ↗</a></div>

```blood sig
pub fn TestApp.resize<Msg>(mut a: TestApp<Msg>, cols: u16, rows: u16)
```

Resizes the headless runtime viewport and invalidates the encoder for a full redraw.

<div class="ref-item" id="tui-TestApp-row" data-of="tui.TestApp"><a class="ref-name" href="#tui-TestApp-row">tui.TestApp.row</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/harness.blood#L75" target="_blank" rel="noopener" title="tui.TestApp.row on GitHub">pkg/tui/harness.blood ↗</a></div>

```blood sig
pub fn TestApp.row<Msg>(a: TestApp<Msg>, row: u64) -> str
```

One captured screen row, trailing ASCII spaces trimmed.

<div class="ref-item" id="tui-TestApp-text" data-of="tui.TestApp"><a class="ref-name" href="#tui-TestApp-text">tui.TestApp.text</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/harness.blood#L80" target="_blank" rel="noopener" title="tui.TestApp.text on GitHub">pkg/tui/harness.blood ↗</a></div>

```blood sig
pub fn TestApp.text<Msg>(a: TestApp<Msg>) -> str
```

Every captured screen row joined by newlines.

<div class="ref-item" id="tui-TestApp-tick" data-of="tui.TestApp"><a class="ref-name" href="#tui-TestApp-tick">tui.TestApp.tick</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/harness.blood#L45" target="_blank" rel="noopener" title="tui.TestApp.tick on GitHub">pkg/tui/harness.blood ↗</a></div>

```blood sig
pub fn TestApp.tick<Msg>(mut a: TestApp<Msg>, dt_ns: u64)
```

Advances the harness clock by `dt_ns` nanoseconds.

</div>

<div class="ref-item" id="tui-TextInputOptions"><a class="ref-name" href="#tui-TextInputOptions">tui.TextInputOptions</a><a class="ref-of" href="#of-tui-TextInputOptions">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/input.blood#L720" target="_blank" rel="noopener" title="tui.TextInputOptions on GitHub">pkg/tui/input.blood ↗</a></div>

```blood sig
pub struct TextInputOptions { foreground: Color, background: Color, border_color: Color, placeholder_color: Color, padding: Insets, width: Sizing, height: Sizing, attributes: u16, border: Border, bold: bool, dim: bool, italic: bool, underline: bool, reverse: bool, strike: bool, disabled: bool }
```

Flat visual and sizing options for `text_input` and `text_input_themed` (`size_of <= 40`, `Copy`).

<div class="ref-members" id="of-tui-TextInputOptions">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="tui-TextInputOptions-resolved_attributes" data-of="tui.TextInputOptions"><a class="ref-name" href="#tui-TextInputOptions-resolved_attributes">tui.TextInputOptions.resolved_attributes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/input.blood#L740" target="_blank" rel="noopener" title="tui.TextInputOptions.resolved_attributes on GitHub">pkg/tui/input.blood ↗</a></div>

```blood sig
pub fn TextInputOptions.resolved_attributes(o: TextInputOptions) -> u16
```

</div>

<div class="ref-item" id="tui-TextInputState"><a class="ref-name" href="#tui-TextInputState">tui.TextInputState</a><a class="ref-of" href="#of-tui-TextInputState">23 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/input.blood#L41" target="_blank" rel="noopener" title="tui.TextInputState on GitHub">pkg/tui/input.blood ↗</a></div>

```blood sig
pub struct TextInputState
```

Editable text input state: a committed UTF-8 document, caret byte offset,
multi-line flag, viewport scroll offsets, and a revision-synchronized text cache.

<div class="ref-members" id="of-tui-TextInputState">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="tui-TextInputState-caret" data-of="tui.TextInputState"><a class="ref-name" href="#tui-TextInputState-caret">tui.TextInputState.caret</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/input.blood#L525" target="_blank" rel="noopener" title="tui.TextInputState.caret on GitHub">pkg/tui/input.blood ↗</a></div>

```blood sig
pub fn TextInputState.caret(s: TextInputState) -> u64
```

Current caret byte offset in the document.

<div class="ref-item" id="tui-TextInputState-clear" data-of="tui.TextInputState"><a class="ref-name" href="#tui-TextInputState-clear">tui.TextInputState.clear</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/input.blood#L530" target="_blank" rel="noopener" title="tui.TextInputState.clear on GitHub">pkg/tui/input.blood ↗</a></div>

```blood sig
pub fn TextInputState.clear(mut s: TextInputState)
```

Clears the input and resets the caret to zero.

<div class="ref-item" id="tui-TextInputState-cursor_coords" data-of="tui.TextInputState"><a class="ref-name" href="#tui-TextInputState-cursor_coords">tui.TextInputState.cursor_coords</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/input.blood#L553" target="_blank" rel="noopener" title="tui.TextInputState.cursor_coords on GitHub">pkg/tui/input.blood ↗</a></div>

```blood sig
pub fn TextInputState.cursor_coords(mut s: TextInputState) -> (u64, u64)
```

Returns the caret position as wide logical `(col, row)` in terminal cells.

<div class="ref-item" id="tui-TextInputState-handle_key" data-of="tui.TextInputState"><a class="ref-name" href="#tui-TextInputState-handle_key">tui.TextInputState.handle_key</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/input.blood#L559" target="_blank" rel="noopener" title="tui.TextInputState.handle_key on GitHub">pkg/tui/input.blood ↗</a></div>

```blood sig
pub fn TextInputState.handle_key(mut s: TextInputState, key: KeyEvent) -> InputAction
```

Handles one decoded terminal key event (`press`, `repeat`, or `release`).

<div class="ref-item" id="tui-TextInputState-insert" data-of="tui.TextInputState"><a class="ref-name" href="#tui-TextInputState-insert">tui.TextInputState.insert</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/input.blood#L535" target="_blank" rel="noopener" title="tui.TextInputState.insert on GitHub">pkg/tui/input.blood ↗</a></div>

```blood sig
pub fn TextInputState.insert(mut s: TextInputState, text: str) -> bool
```

Inserts `text` at the caret and returns whether the document changed.

<div class="ref-item" id="tui-TextInputState-is_empty" data-of="tui.TextInputState"><a class="ref-name" href="#tui-TextInputState-is_empty">tui.TextInputState.is_empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/input.blood#L515" target="_blank" rel="noopener" title="tui.TextInputState.is_empty on GitHub">pkg/tui/input.blood ↗</a></div>

```blood sig
pub fn TextInputState.is_empty(s: TextInputState) -> bool
```

Whether the document has no bytes.

<div class="ref-item" id="tui-TextInputState-line_count" data-of="tui.TextInputState"><a class="ref-name" href="#tui-TextInputState-line_count">tui.TextInputState.line_count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/input.blood#L520" target="_blank" rel="noopener" title="tui.TextInputState.line_count on GitHub">pkg/tui/input.blood ↗</a></div>

```blood sig
pub fn TextInputState.line_count(s: TextInputState) -> u64
```

Number of newline-delimited lines in the document (at least 1), without cloning.

<div class="ref-item" id="tui-TextInputState-multiline" data-of="tui.TextInputState"><a class="ref-name" href="#tui-TextInputState-multiline">tui.TextInputState.multiline</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/input.blood#L86" target="_blank" rel="noopener" title="tui.TextInputState.multiline on GitHub">pkg/tui/input.blood ↗</a></div>

```blood sig
pub fn TextInputState.multiline() -> TextInputState
```

Creates an empty multi-line input with the default `ui.doc` history limit.

<div class="ref-item" id="tui-TextInputState-paste" data-of="tui.TextInputState"><a class="ref-name" href="#tui-TextInputState-paste">tui.TextInputState.paste</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/input.blood#L541" target="_blank" rel="noopener" title="tui.TextInputState.paste on GitHub">pkg/tui/input.blood ↗</a></div>

```blood sig
pub fn TextInputState.paste(mut s: TextInputState, raw: str) -> bool
```

Sanitizes untrusted clipboard text and inserts it in one document edit.

<div class="ref-item" id="tui-TextInputState-redo_len" data-of="tui.TextInputState"><a class="ref-name" href="#tui-TextInputState-redo_len">tui.TextInputState.redo_len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/input.blood#L493" target="_blank" rel="noopener" title="tui.TextInputState.redo_len on GitHub">pkg/tui/input.blood ↗</a></div>

```blood sig
pub fn TextInputState.redo_len(s: TextInputState) -> u64
```

Number of redo entries currently retained by the underlying `ui.doc.Document`.

<div class="ref-item" id="tui-TextInputState-replace_range" data-of="tui.TextInputState"><a class="ref-name" href="#tui-TextInputState-replace_range">tui.TextInputState.replace_range</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/input.blood#L505" target="_blank" rel="noopener" title="tui.TextInputState.replace_range on GitHub">pkg/tui/input.blood ↗</a></div>

```blood sig
pub fn TextInputState.replace_range(mut s: TextInputState, start: u64, end: u64, text: str) -> bool
```

Replaces byte range `start..end` (snapped to grapheme clusters by `ui.doc`) as one undoable edit.

<div class="ref-item" id="tui-TextInputState-rev" data-of="tui.TextInputState"><a class="ref-name" href="#tui-TextInputState-rev">tui.TextInputState.rev</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/input.blood#L483" target="_blank" rel="noopener" title="tui.TextInputState.rev on GitHub">pkg/tui/input.blood ↗</a></div>

```blood sig
pub fn TextInputState.rev(s: TextInputState) -> u64
```

Current committed document revision (0 for the initial text, incremented on every edit).

<div class="ref-item" id="tui-TextInputState-set_history_limit" data-of="tui.TextInputState"><a class="ref-name" href="#tui-TextInputState-set_history_limit">tui.TextInputState.set_history_limit</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/input.blood#L101" target="_blank" rel="noopener" title="tui.TextInputState.set_history_limit on GitHub">pkg/tui/input.blood ↗</a></div>

```blood sig
pub fn TextInputState.set_history_limit(mut s: TextInputState, limit: ui.doc.HistoryLimit)
```

Updates the `ui.doc` history limit (preserved across `set_text` and `clear`), resetting retained
undo/redo history and revision to 0 while keeping the current text and caret.

<div class="ref-item" id="tui-TextInputState-set_text" data-of="tui.TextInputState"><a class="ref-name" href="#tui-TextInputState-set_text">tui.TextInputState.set_text</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/input.blood#L471" target="_blank" rel="noopener" title="tui.TextInputState.set_text on GitHub">pkg/tui/input.blood ↗</a></div>

```blood sig
pub fn TextInputState.set_text(mut s: TextInputState, move text: str)
```

Replaces the whole document and resets caret, history, and any pending edit delta.

<div class="ref-item" id="tui-TextInputState-set_width_method" data-of="tui.TextInputState"><a class="ref-name" href="#tui-TextInputState-set_width_method">tui.TextInputState.set_width_method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/input.blood#L59" target="_blank" rel="noopener" title="tui.TextInputState.set_width_method on GitHub">pkg/tui/input.blood ↗</a></div>

```blood sig
pub fn TextInputState.set_width_method(mut s: TextInputState, method: ui.tokens.WidthMethod)
```

Sets the grapheme width method used for caret column, vertical movement, and scroll calculations.

<div class="ref-item" id="tui-TextInputState-single_line" data-of="tui.TextInputState"><a class="ref-name" href="#tui-TextInputState-single_line">tui.TextInputState.single_line</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/input.blood#L81" target="_blank" rel="noopener" title="tui.TextInputState.single_line on GitHub">pkg/tui/input.blood ↗</a></div>

```blood sig
pub fn TextInputState.single_line() -> TextInputState
```

Creates an empty single-line input with the default `ui.doc` history limit.

<div class="ref-item" id="tui-TextInputState-sync_scroll" data-of="tui.TextInputState"><a class="ref-name" href="#tui-TextInputState-sync_scroll">tui.TextInputState.sync_scroll</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/input.blood#L707" target="_blank" rel="noopener" title="tui.TextInputState.sync_scroll on GitHub">pkg/tui/input.blood ↗</a></div>

```blood sig
pub fn TextInputState.sync_scroll(mut s: TextInputState, view_w: u16, view_h: u16)
```

Adjusts `scroll_x` / `scroll_y` so the caret stays inside `view_w` by `view_h` cells.

<div class="ref-item" id="tui-TextInputState-sync_scroll_with" data-of="tui.TextInputState"><a class="ref-name" href="#tui-TextInputState-sync_scroll_with">tui.TextInputState.sync_scroll_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/input.blood#L713" target="_blank" rel="noopener" title="tui.TextInputState.sync_scroll_with on GitHub">pkg/tui/input.blood ↗</a></div>

```blood sig
pub fn TextInputState.sync_scroll_with(mut s: TextInputState, view_w: u16, view_h: u16, method: ui.tokens.WidthMethod)
```

Sets `method` and adjusts `scroll_x` / `scroll_y` so the caret stays inside `view_w` by `view_h`.

<div class="ref-item" id="tui-TextInputState-take_last_edit" data-of="tui.TextInputState"><a class="ref-name" href="#tui-TextInputState-take_last_edit">tui.TextInputState.take_last_edit</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/input.blood#L498" target="_blank" rel="noopener" title="tui.TextInputState.take_last_edit on GitHub">pkg/tui/input.blood ↗</a></div>

```blood sig
pub fn TextInputState.take_last_edit(mut s: TextInputState) -> Option<InputEdit>
```

Consumes and returns the most recent committed edit since the last call, `set_text`, or edit attempt.

<div class="ref-item" id="tui-TextInputState-text" data-of="tui.TextInputState"><a class="ref-name" href="#tui-TextInputState-text">tui.TextInputState.text</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/input.blood#L510" target="_blank" rel="noopener" title="tui.TextInputState.text on GitHub">pkg/tui/input.blood ↗</a></div>

```blood sig
pub fn TextInputState.text(s: TextInputState) -> str
```

Returns a cloned copy of the committed document text.

<div class="ref-item" id="tui-TextInputState-undo_len" data-of="tui.TextInputState"><a class="ref-name" href="#tui-TextInputState-undo_len">tui.TextInputState.undo_len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/input.blood#L488" target="_blank" rel="noopener" title="tui.TextInputState.undo_len on GitHub">pkg/tui/input.blood ↗</a></div>

```blood sig
pub fn TextInputState.undo_len(s: TextInputState) -> u64
```

Number of undo entries currently retained by the underlying `ui.doc.Document`.

<div class="ref-item" id="tui-TextInputState-with_history_limit" data-of="tui.TextInputState"><a class="ref-name" href="#tui-TextInputState-with_history_limit">tui.TextInputState.with_history_limit</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/input.blood#L93" target="_blank" rel="noopener" title="tui.TextInputState.with_history_limit on GitHub">pkg/tui/input.blood ↗</a></div>

```blood sig
pub fn TextInputState.with_history_limit(move s: TextInputState, limit: ui.doc.HistoryLimit) -> TextInputState
```

Returns `s` with a custom `ui.doc` history limit (preserved across subsequent `set_text` and
`clear` calls), resetting retained undo/redo history and revision to 0 while keeping the current
text and caret.

<div class="ref-item" id="tui-TextInputState-with_text" data-of="tui.TextInputState"><a class="ref-name" href="#tui-TextInputState-with_text">tui.TextInputState.with_text</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/input.blood#L134" target="_blank" rel="noopener" title="tui.TextInputState.with_text on GitHub">pkg/tui/input.blood ↗</a></div>

```blood sig
pub fn TextInputState.with_text(move s: TextInputState, move text: str) -> TextInputState
```

Returns `s` seeded with `text`, placing the caret at the end and resetting scroll, undo/redo
history, revision, and any pending edit delta while preserving single/multi-line mode,
`width_method`, and `history_limit`.

</div>

<div class="ref-item" id="tui-TextOptions"><a class="ref-name" href="#tui-TextOptions">tui.TextOptions</a><a class="ref-of" href="#of-tui-TextOptions">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/style.blood#L381" target="_blank" rel="noopener" title="tui.TextOptions on GitHub">pkg/tui/style.blood ↗</a></div>

```blood sig
pub struct TextOptions { foreground: Color, background: Color, width: Sizing, height: Sizing, attributes: u16, cut: ui.tokens.Cut, align: TextAlign, bold: bool, dim: bool, italic: bool, underline: bool, reverse: bool, strike: bool, wrap: bool }
```

Flat sizing, wrapping, truncation, alignment, and ink options for `View.text`,
`View.text_untrusted`, `View.text_with_suffix`, `View.rich`, and `View.open_rich`
(`size_of <= 32`, `Copy`).

<div class="ref-members" id="of-tui-TextOptions">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="tui-TextOptions-resolved_attributes" data-of="tui.TextOptions"><a class="ref-name" href="#tui-TextOptions-resolved_attributes">tui.TextOptions.resolved_attributes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/style.blood#L399" target="_blank" rel="noopener" title="tui.TextOptions.resolved_attributes on GitHub">pkg/tui/style.blood ↗</a></div>

```blood sig
pub fn TextOptions.resolved_attributes(o: TextOptions) -> u16
```

<div class="ref-item" id="tui-TextOptions-to_style" data-of="tui.TextOptions"><a class="ref-name" href="#tui-TextOptions-to_style">tui.TextOptions.to_style</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/style.blood#L404" target="_blank" rel="noopener" title="tui.TextOptions.to_style on GitHub">pkg/tui/style.blood ↗</a></div>

```blood sig
pub fn TextOptions.to_style(o: TextOptions) -> Style
```

</div>

<div class="ref-item" id="tui-Theme"><a class="ref-name" href="#tui-Theme">tui.Theme</a><a class="ref-of" href="#of-tui-Theme">6 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/theme.blood#L14" target="_blank" rel="noopener" title="tui.Theme on GitHub">pkg/tui/theme.blood ↗</a></div>

```blood sig
pub struct Theme { sunken: Color, base: Color, raised: Color, overlay: Color, selected: Color, text: InkPen, title: InkPen, quiet: InkPen, faint: InkPen, accent: InkPen, link: InkPen, ok: InkPen, warn: InkPen, danger: InkPen, border: Color, border_focus: Color, depth: terminal.ColorDepth, mode: ui.tokens.Theme }
```

Resolved semantic surface and ink colors for one `(ui.tokens.Theme, terminal.ColorDepth)` pair.

<div class="ref-members" id="of-tui-Theme">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="tui-Theme-dark" data-of="tui.Theme"><a class="ref-name" href="#tui-Theme-dark">tui.Theme.dark</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/theme.blood#L76" target="_blank" rel="noopener" title="tui.Theme.dark on GitHub">pkg/tui/theme.blood ↗</a></div>

```blood sig
pub fn Theme.dark(depth: terminal.ColorDepth) -> Theme
```

Resolves the default dark theme for `depth`.

<div class="ref-item" id="tui-Theme-from" data-of="tui.Theme"><a class="ref-name" href="#tui-Theme-from">tui.Theme.from</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/theme.blood#L71" target="_blank" rel="noopener" title="tui.Theme.from on GitHub">pkg/tui/theme.blood ↗</a></div>

```blood sig
pub fn Theme.from(mode: ui.tokens.Theme, depth: terminal.ColorDepth) -> Theme
```

Resolves all semantic surface and ink tokens for `(mode, depth)`.

<div class="ref-item" id="tui-Theme-from_ground" data-of="tui.Theme"><a class="ref-name" href="#tui-Theme-from_ground">tui.Theme.from_ground</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/theme.blood#L45" target="_blank" rel="noopener" title="tui.Theme.from_ground on GitHub">pkg/tui/theme.blood ↗</a></div>

```blood sig
pub fn Theme.from_ground(mode: ui.tokens.Theme, depth: terminal.ColorDepth, ground: terminal.Ground) -> Theme
```

Resolves all semantic surface and ink tokens for `(mode, depth, ground)`.

<div class="ref-item" id="tui-Theme-ink" data-of="tui.Theme"><a class="ref-name" href="#tui-Theme-ink">tui.Theme.ink</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/theme.blood#L87" target="_blank" rel="noopener" title="tui.Theme.ink on GitHub">pkg/tui/theme.blood ↗</a></div>

```blood sig
pub fn Theme.ink(t: Theme, ink: ui.tokens.Ink) -> InkPen
```

Resolves a `ui.tokens.Ink` (including `Ink.Code { tok }`) directly from `t`'s stored pens,
honoring custom overrides for foreground and attributes.

<div class="ref-item" id="tui-Theme-light" data-of="tui.Theme"><a class="ref-name" href="#tui-Theme-light">tui.Theme.light</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/theme.blood#L81" target="_blank" rel="noopener" title="tui.Theme.light on GitHub">pkg/tui/theme.blood ↗</a></div>

```blood sig
pub fn Theme.light(depth: terminal.ColorDepth) -> Theme
```

Resolves the default light theme for `depth`.

<div class="ref-item" id="tui-Theme-tone" data-of="tui.Theme"><a class="ref-name" href="#tui-Theme-tone">tui.Theme.tone</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/theme.blood#L113" target="_blank" rel="noopener" title="tui.Theme.tone on GitHub">pkg/tui/theme.blood ↗</a></div>

```blood sig
pub fn Theme.tone(t: Theme, tone: ui.tokens.Tone) -> Color
```

Resolves a `ui.tokens.Tone` on `t` (`Inherit` returns `Color.default()`).

</div>

<div class="ref-item" id="tui-View"><a class="ref-name" href="#tui-View">tui.View</a><a class="ref-of" href="#of-tui-View">64 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/view.blood#L86" target="_blank" rel="noopener" title="tui.View on GitHub">pkg/tui/view.blood ↗</a></div>

```blood sig
pub struct View<Msg> { decl: tui.engine.Decl, msgs: std.Vec<Msg>, cols: u16, rows: u16, now_ns: u64, focused: Id, hovered: Id, mouse_col: i16, mouse_row: i16, last_node: u32, active_rich: u32, reads_viewport: bool, theme: Theme, width_method: ui.tokens.WidthMethod, .. }
```

Phase-1 frame builder accumulating into a reusable `tui.engine.Decl` and message table.

<div class="ref-members" id="of-tui-View">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="tui-View-badge" data-of="tui.View"><a class="ref-name" href="#tui-View-badge">tui.View.badge</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/leaves.blood#L138" target="_blank" rel="noopener" title="tui.View.badge on GitHub">pkg/tui/leaves.blood ↗</a></div>

```blood sig
pub fn View.badge<Msg>(mut v: View<Msg>, label: str, style: Style = Style {})
```

Declares a compact inline badge/pill (`label` with 1-cell horizontal padding when `background` is set).

<div class="ref-item" id="tui-View-box" data-of="tui.View"><a class="ref-name" href="#tui-View-box">tui.View.box</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/view.blood#L700" target="_blank" rel="noopener" title="tui.View.box on GitHub">pkg/tui/view.blood ↗</a></div>

```blood sig
pub fn View.box<Msg>(mut v: View<Msg>, b: Box = Box {}, body: (mut View<Msg>) -> ())
```

Declares an unkeyed `Box` container (transparent to descendant `Id` scopes) with a trailing-brace body (`@inline`, closed via `defer`).

<div class="ref-item" id="tui-View-box_keyed" data-of="tui.View"><a class="ref-name" href="#tui-View-box_keyed">tui.View.box_keyed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/view.blood#L708" target="_blank" rel="noopener" title="tui.View.box_keyed on GitHub">pkg/tui/view.blood ↗</a></div>

```blood sig
pub fn View.box_keyed<Msg>(mut v: View<Msg>, key: str, b: Box = Box {}, body: (mut View<Msg>) -> ())
```

Declares a keyed `Box` container with a trailing-brace body (`@inline`, closed via `defer`).

<div class="ref-item" id="tui-View-button" data-of="tui.View"><a class="ref-name" href="#tui-View-button">tui.View.button</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/leaves.blood#L98" target="_blank" rel="noopener" title="tui.View.button on GitHub">pkg/tui/leaves.blood ↗</a></div>

```blood sig
pub fn View.button<Msg>(mut v: View<Msg>, key: str, label: str, move on_press: Msg, options: ButtonOptions = ButtonOptions {})
```

Declares a focusable, clickable button dispatching `on_press` when activated.

<div class="ref-item" id="tui-View-canvas" data-of="tui.View"><a class="ref-name" href="#tui-View-canvas">tui.View.canvas</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/leaves.blood#L189" target="_blank" rel="noopener" title="tui.View.canvas on GitHub">pkg/tui/leaves.blood ↗</a></div>

```blood sig
pub fn View.canvas<Msg>(mut v: View<Msg>, key: str, options: CanvasOptions = CanvasOptions {})
```

Declares a `Canvas` escape hatch; resolve its translated visible area via `canvas_area` or
`canvas_area_by_tag` after layout and paint via `paint_canvas` / `paint_each_canvas` (or in
single-canvas `render_with_canvas` / `paint_with_canvas`, where clipping is pre-applied).
Read `v.last_id()` (or `v.child_id(key)`) when you need its identity.

<div class="ref-item" id="tui-View-child_id" data-of="tui.View"><a class="ref-name" href="#tui-View-child_id">tui.View.child_id</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/view.blood#L234" target="_blank" rel="noopener" title="tui.View.child_id on GitHub">pkg/tui/view.blood ↗</a></div>

```blood sig
pub fn View.child_id<Msg>(v: View<Msg>, key: str) -> Id
```

Derives the child `Id` for `key` under the current scope.

<div class="ref-item" id="tui-View-col" data-of="tui.View"><a class="ref-name" href="#tui-View-col">tui.View.col</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/view.blood#L732" target="_blank" rel="noopener" title="tui.View.col on GitHub">pkg/tui/view.blood ↗</a></div>

```blood sig
pub fn View.col<Msg>(mut v: View<Msg>, b: Box = Box {}, body: (mut View<Msg>) -> ())
```

Declares an unkeyed `Col` container (transparent to descendant `Id` scopes) with a trailing-brace body (`@inline`, closed via `defer`).

<div class="ref-item" id="tui-View-col_keyed" data-of="tui.View"><a class="ref-name" href="#tui-View-col_keyed">tui.View.col_keyed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/view.blood#L740" target="_blank" rel="noopener" title="tui.View.col_keyed on GitHub">pkg/tui/view.blood ↗</a></div>

```blood sig
pub fn View.col_keyed<Msg>(mut v: View<Msg>, key: str, b: Box = Box {}, body: (mut View<Msg>) -> ())
```

Declares a keyed `Col` container with a trailing-brace body (`@inline`, closed via `defer`).

<div class="ref-item" id="tui-View-color_depth" data-of="tui.View"><a class="ref-name" href="#tui-View-color_depth">tui.View.color_depth</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/view.blood#L210" target="_blank" rel="noopener" title="tui.View.color_depth on GitHub">pkg/tui/view.blood ↗</a></div>

```blood sig
pub fn View.color_depth<Msg>(v: View<Msg>) -> terminal.ColorDepth
```

Resolved terminal color depth of the active theme.

<div class="ref-item" id="tui-View-divider" data-of="tui.View"><a class="ref-name" href="#tui-View-divider">tui.View.divider</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/leaves.blood#L75" target="_blank" rel="noopener" title="tui.View.divider on GitHub">pkg/tui/leaves.blood ↗</a></div>

```blood sig
pub fn View.divider<Msg>(mut v: View<Msg>, options: DividerOptions = DividerOptions {})
```

Declares a horizontal or vertical 1-cell divider line.

<div class="ref-item" id="tui-View-end" data-of="tui.View"><a class="ref-name" href="#tui-View-end">tui.View.end</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/view.blood#L643" target="_blank" rel="noopener" title="tui.View.end on GitHub">pkg/tui/view.blood ↗</a></div>

```blood sig
pub fn View.end<Msg>(mut v: View<Msg>, move g: Group)
```

Closes the innermost opened container, enforcing LIFO order and rejecting stale-frame tokens.

<div class="ref-item" id="tui-View-end_rich" data-of="tui.View"><a class="ref-name" href="#tui-View-end_rich">tui.View.end_rich</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/view.blood#L684" target="_blank" rel="noopener" title="tui.View.end_rich on GitHub">pkg/tui/view.blood ↗</a></div>

```blood sig
pub fn View.end_rich<Msg>(mut v: View<Msg>, move g: RichGroup)
```

Finishes an open `RichText` leaf, rejecting nested or stale-frame tokens.

<div class="ref-item" id="tui-View-finish_build" data-of="tui.View"><a class="ref-name" href="#tui-View-finish_build">tui.View.finish_build</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/view.blood#L788" target="_blank" rel="noopener" title="tui.View.finish_build on GitHub">pkg/tui/view.blood ↗</a></div>

```blood sig
pub fn View.finish_build<Msg>(mut v: View<Msg>)
```

Verifies every opened container has been closed and flushes staged input spans into `v.decl`
before layout or painting reads `v.decl`. Zero-alloc on warm frames once capacity is reached.

<div class="ref-item" id="tui-View-height" data-of="tui.View"><a class="ref-name" href="#tui-View-height">tui.View.height</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/view.blood#L195" target="_blank" rel="noopener" title="tui.View.height on GitHub">pkg/tui/view.blood ↗</a></div>

```blood sig
pub fn View.height<Msg>(mut v: View<Msg>) -> u16
```

Viewport height in cells (marks `reads_viewport`).

<div class="ref-item" id="tui-View-hovered" data-of="tui.View"><a class="ref-name" href="#tui-View-hovered">tui.View.hovered</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/view.blood#L273" target="_blank" rel="noopener" title="tui.View.hovered on GitHub">pkg/tui/view.blood ↗</a></div>

```blood sig
pub fn View.hovered<Msg>(v: View<Msg>) -> Id
```

Deepest node with an `Id` (keyed or auto-identified) currently under the pointer, or `Id.none()`.

<div class="ref-item" id="tui-View-indexed" data-of="tui.View"><a class="ref-name" href="#tui-View-indexed">tui.View.indexed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/view.blood#L780" target="_blank" rel="noopener" title="tui.View.indexed on GitHub">pkg/tui/view.blood ↗</a></div>

```blood sig
pub fn View.indexed<Msg>(mut v: View<Msg>, at: u64, body: (mut View<Msg>) -> ())
```

Declares an indexed key scope for loop iterations with identical child keys (`@inline`, closed via `defer`).

<div class="ref-item" id="tui-View-input_box" data-of="tui.View"><a class="ref-name" href="#tui-View-input_box">tui.View.input_box</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/leaves.blood#L211" target="_blank" rel="noopener" title="tui.View.input_box on GitHub">pkg/tui/leaves.blood ↗</a></div>

```blood sig
pub fn View.input_box<Msg>(mut v: View<Msg>, key: str, display_text: str, options: InputOptions = InputOptions {})
```

Declares a text input box showing `display_text` (or placeholder when `options.is_placeholder`).
Read `v.last_id()` (or `v.child_id(key)`) when you need its identity.

<div class="ref-item" id="tui-View-input_span" data-of="tui.View"><a class="ref-name" href="#tui-View-input_span">tui.View.input_span</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/leaves.blood#L261" target="_blank" rel="noopener" title="tui.View.input_span on GitHub">pkg/tui/leaves.blood ↗</a></div>

```blood sig
pub fn View.input_span<Msg>(mut v: View<Msg>, byte_off: u32, byte_len: u32, style: Style = Style {})
```

Attaches a styled byte range (relative to `display_text`) to the most recently declared
`Input` node. Ranges are staged on `View` and flushed contiguously into `Decl.spans` on the
next `input_box` or `finish_build` so interleaving `RichText` stays O(n) in time and storage
(zero-alloc on warm frames once capacity is reached). Ignored when no `Input` has been declared
yet (or after `finish_build`), while a `RichText` leaf is open, when `byte_len == 0`, or when
`byte_off` is past the end of `display_text`.

<div class="ref-item" id="tui-View-is_focused" data-of="tui.View"><a class="ref-name" href="#tui-View-is_focused">tui.View.is_focused</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/view.blood#L240" target="_blank" rel="noopener" title="tui.View.is_focused on GitHub">pkg/tui/view.blood ↗</a></div>

```blood sig
pub fn View.is_focused<Msg>(v: View<Msg>, id: Id) -> bool
```

Whether the node with `id` currently holds keyboard focus.

<div class="ref-item" id="tui-View-is_hovered" data-of="tui.View"><a class="ref-name" href="#tui-View-is_hovered">tui.View.is_hovered</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/view.blood#L276" target="_blank" rel="noopener" title="tui.View.is_hovered on GitHub">pkg/tui/view.blood ↗</a></div>

```blood sig
pub fn View.is_hovered<Msg>(v: View<Msg>, id: Id) -> bool
```

Whether `id` or any of its descendants is currently hovered.

<div class="ref-item" id="tui-View-is_hovered_exact" data-of="tui.View"><a class="ref-name" href="#tui-View-is_hovered_exact">tui.View.is_hovered_exact</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/view.blood#L287" target="_blank" rel="noopener" title="tui.View.is_hovered_exact on GitHub">pkg/tui/view.blood ↗</a></div>

```blood sig
pub fn View.is_hovered_exact<Msg>(v: View<Msg>, id: Id) -> bool
```

Whether `id` is the exact deepest node with an `Id` currently under the pointer.

<div class="ref-item" id="tui-View-keyed" data-of="tui.View"><a class="ref-name" href="#tui-View-keyed">tui.View.keyed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/view.blood#L772" target="_blank" rel="noopener" title="tui.View.keyed on GitHub">pkg/tui/view.blood ↗</a></div>

```blood sig
pub fn View.keyed<Msg>(mut v: View<Msg>, key: str, body: (mut View<Msg>) -> ())
```

Declares a named key scope to isolate descendant keys (`@inline`, closed via `defer`).

<div class="ref-item" id="tui-View-last_focused" data-of="tui.View"><a class="ref-name" href="#tui-View-last_focused">tui.View.last_focused</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/view.blood#L252" target="_blank" rel="noopener" title="tui.View.last_focused on GitHub">pkg/tui/view.blood ↗</a></div>

```blood sig
pub fn View.last_focused<Msg>(v: View<Msg>) -> bool
```

Whether `v`'s most recently emitted node currently holds keyboard focus.

<div class="ref-item" id="tui-View-last_hovered" data-of="tui.View"><a class="ref-name" href="#tui-View-last_hovered">tui.View.last_hovered</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/view.blood#L293" target="_blank" rel="noopener" title="tui.View.last_hovered on GitHub">pkg/tui/view.blood ↗</a></div>

```blood sig
pub fn View.last_hovered<Msg>(v: View<Msg>) -> bool
```

Whether `v`'s most recently emitted node (or a descendant) is currently hovered.

<div class="ref-item" id="tui-View-last_id" data-of="tui.View"><a class="ref-name" href="#tui-View-last_id">tui.View.last_id</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/view.blood#L246" target="_blank" rel="noopener" title="tui.View.last_id on GitHub">pkg/tui/view.blood ↗</a></div>

```blood sig
pub fn View.last_id<Msg>(v: View<Msg>) -> Id
```

Identity of `v`'s most recently emitted (or closed) node, or `Id.none()` when none exists.

<div class="ref-item" id="tui-View-last_node_index" data-of="tui.View"><a class="ref-name" href="#tui-View-last_node_index">tui.View.last_node_index</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/view.blood#L257" target="_blank" rel="noopener" title="tui.View.last_node_index on GitHub">pkg/tui/view.blood ↗</a></div>

```blood sig
pub fn View.last_node_index<Msg>(v: View<Msg>) -> Option<u32>
```

Index of the most recently declared (or closed) node in `v.decl`, or `None` when none exists.

<div class="ref-item" id="tui-View-mouse_col" data-of="tui.View"><a class="ref-name" href="#tui-View-mouse_col">tui.View.mouse_col</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/view.blood#L307" target="_blank" rel="noopener" title="tui.View.mouse_col on GitHub">pkg/tui/view.blood ↗</a></div>

```blood sig
pub fn View.mouse_col<Msg>(v: View<Msg>) -> i16
```

Current pointer column in cells, or `-1` when outside the viewport / unknown.

<div class="ref-item" id="tui-View-mouse_row" data-of="tui.View"><a class="ref-name" href="#tui-View-mouse_row">tui.View.mouse_row</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/view.blood#L311" target="_blank" rel="noopener" title="tui.View.mouse_row on GitHub">pkg/tui/view.blood ↗</a></div>

```blood sig
pub fn View.mouse_row<Msg>(v: View<Msg>) -> i16
```

Current pointer row in cells, or `-1` when outside the viewport / unknown.

<div class="ref-item" id="tui-View-new" data-of="tui.View"><a class="ref-name" href="#tui-View-new">tui.View.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/view.blood#L118" target="_blank" rel="noopener" title="tui.View.new on GitHub">pkg/tui/view.blood ↗</a></div>

```blood sig
pub fn View.new<Msg>(cap: u64, cols: u16, rows: u16, theme: Theme) -> View<Msg>
```

Creates a new `View<Msg>` pre-sized for `cap` nodes.

<div class="ref-item" id="tui-View-now" data-of="tui.View"><a class="ref-name" href="#tui-View-now">tui.View.now</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/view.blood#L202" target="_blank" rel="noopener" title="tui.View.now on GitHub">pkg/tui/view.blood ↗</a></div>

```blood sig
pub fn View.now<Msg>(v: View<Msg>) -> u64
```

Current frame timestamp in nanoseconds.

<div class="ref-item" id="tui-View-on_backdrop_click" data-of="tui.View"><a class="ref-name" href="#tui-View-on_backdrop_click">tui.View.on_backdrop_click</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/leaves.blood#L318" target="_blank" rel="noopener" title="tui.View.on_backdrop_click on GitHub">pkg/tui/leaves.blood ↗</a></div>

```blood sig
pub fn View.on_backdrop_click<Msg>(mut v: View<Msg>, move msg: Msg)
```

Attaches a message dispatched when clicking outside an `Overlay`'s backdrop.
Works both inside `v.overlay(...)` (or right after `open_overlay`) and immediately after `v.overlay(...)` closes;
calls elsewhere are a no-op (matching `on_click` and `on_hover`).

<div class="ref-item" id="tui-View-on_click" data-of="tui.View"><a class="ref-name" href="#tui-View-on_click">tui.View.on_click</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/leaves.blood#L297" target="_blank" rel="noopener" title="tui.View.on_click on GitHub">pkg/tui/leaves.blood ↗</a></div>

```blood sig
pub fn View.on_click<Msg>(mut v: View<Msg>, move msg: Msg)
```

Attaches a click/press message to the most recently declared (or closed) node.

<div class="ref-item" id="tui-View-on_hover" data-of="tui.View"><a class="ref-name" href="#tui-View-on_hover">tui.View.on_hover</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/leaves.blood#L307" target="_blank" rel="noopener" title="tui.View.on_hover on GitHub">pkg/tui/leaves.blood ↗</a></div>

```blood sig
pub fn View.on_hover<Msg>(mut v: View<Msg>, move msg: Msg)
```

Attaches a hover-enter message to the most recently declared (or closed) node.
Works both right inside a container body and immediately after the container closes.

<div class="ref-item" id="tui-View-open_box" data-of="tui.View"><a class="ref-name" href="#tui-View-open_box">tui.View.open_box</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/view.blood#L568" target="_blank" rel="noopener" title="tui.View.open_box on GitHub">pkg/tui/view.blood ↗</a></div>

```blood sig
pub fn View.open_box<Msg>(mut v: View<Msg>, b: Box = Box {}) -> Group
```

Opens an unkeyed single-child `Box` container (transparent to descendant `Id` scopes). Close with `View.end(move g)`.

<div class="ref-item" id="tui-View-open_box_keyed" data-of="tui.View"><a class="ref-name" href="#tui-View-open_box_keyed">tui.View.open_box_keyed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/view.blood#L574" target="_blank" rel="noopener" title="tui.View.open_box_keyed on GitHub">pkg/tui/view.blood ↗</a></div>

```blood sig
pub fn View.open_box_keyed<Msg>(mut v: View<Msg>, key: str, b: Box = Box {}) -> Group
```

Opens a keyed single-child `Box` container. Close with `View.end(move g)`.

<div class="ref-item" id="tui-View-open_col" data-of="tui.View"><a class="ref-name" href="#tui-View-open_col">tui.View.open_col</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/view.blood#L594" target="_blank" rel="noopener" title="tui.View.open_col on GitHub">pkg/tui/view.blood ↗</a></div>

```blood sig
pub fn View.open_col<Msg>(mut v: View<Msg>, b: Box = Box {}) -> Group
```

Opens an unkeyed vertical stack (`Col`, transparent to descendant `Id` scopes). Close with `View.end(move g)`.

<div class="ref-item" id="tui-View-open_col_keyed" data-of="tui.View"><a class="ref-name" href="#tui-View-open_col_keyed">tui.View.open_col_keyed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/view.blood#L600" target="_blank" rel="noopener" title="tui.View.open_col_keyed on GitHub">pkg/tui/view.blood ↗</a></div>

```blood sig
pub fn View.open_col_keyed<Msg>(mut v: View<Msg>, key: str, b: Box = Box {}) -> Group
```

Opens a keyed vertical stack (`Col`). Close with `View.end(move g)`.

<div class="ref-item" id="tui-View-open_overlay" data-of="tui.View"><a class="ref-name" href="#tui-View-open_overlay">tui.View.open_overlay</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/view.blood#L623" target="_blank" rel="noopener" title="tui.View.open_overlay on GitHub">pkg/tui/view.blood ↗</a></div>

```blood sig
pub fn View.open_overlay<Msg>(mut v: View<Msg>, key: str, overlay: Overlay = Overlay {}) -> Group
```

Opens an overlay container (painted above normal flow). Close with `View.end(move g)`.

<div class="ref-item" id="tui-View-open_rich" data-of="tui.View"><a class="ref-name" href="#tui-View-open_rich">tui.View.open_rich</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/view.blood#L660" target="_blank" rel="noopener" title="tui.View.open_rich on GitHub">pkg/tui/view.blood ↗</a></div>

```blood sig
pub fn View.open_rich<Msg>(mut v: View<Msg>, options: TextOptions = TextOptions {}) -> RichGroup
```

Opens an inline multi-span `RichText` leaf. Add spans via `View.span` and close with
`View.end_rich(move g)`.

<div class="ref-item" id="tui-View-open_row" data-of="tui.View"><a class="ref-name" href="#tui-View-open_row">tui.View.open_row</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/view.blood#L581" target="_blank" rel="noopener" title="tui.View.open_row on GitHub">pkg/tui/view.blood ↗</a></div>

```blood sig
pub fn View.open_row<Msg>(mut v: View<Msg>, b: Box = Box {}) -> Group
```

Opens an unkeyed horizontal stack (`Row`, transparent to descendant `Id` scopes). Close with `View.end(move g)`.

<div class="ref-item" id="tui-View-open_row_keyed" data-of="tui.View"><a class="ref-name" href="#tui-View-open_row_keyed">tui.View.open_row_keyed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/view.blood#L587" target="_blank" rel="noopener" title="tui.View.open_row_keyed on GitHub">pkg/tui/view.blood ↗</a></div>

```blood sig
pub fn View.open_row_keyed<Msg>(mut v: View<Msg>, key: str, b: Box = Box {}) -> Group
```

Opens a keyed horizontal stack (`Row`). Close with `View.end(move g)`.

<div class="ref-item" id="tui-View-open_scroll" data-of="tui.View"><a class="ref-name" href="#tui-View-open_scroll">tui.View.open_scroll</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/view.blood#L607" target="_blank" rel="noopener" title="tui.View.open_scroll on GitHub">pkg/tui/view.blood ↗</a></div>

```blood sig
pub fn View.open_scroll<Msg>(mut v: View<Msg>, key: str, scroll: Scroll = Scroll {}) -> Group
```

Opens a scrollable vertical container (`Scroll`). Close with `View.end(move g)`.

<div class="ref-item" id="tui-View-overlay" data-of="tui.View"><a class="ref-name" href="#tui-View-overlay">tui.View.overlay</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/view.blood#L756" target="_blank" rel="noopener" title="tui.View.overlay on GitHub">pkg/tui/view.blood ↗</a></div>

```blood sig
pub fn View.overlay<Msg>(mut v: View<Msg>, key: str, overlay: Overlay = Overlay {}, body: (mut View<Msg>) -> ())
```

Declares an `Overlay` container with a trailing-brace body (`@inline`, closed via `defer`).

<div class="ref-item" id="tui-View-pop_scope" data-of="tui.View"><a class="ref-name" href="#tui-View-pop_scope">tui.View.pop_scope</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/view.blood#L502" target="_blank" rel="noopener" title="tui.View.pop_scope on GitHub">pkg/tui/view.blood ↗</a></div>

```blood sig
pub fn View.pop_scope<Msg>(mut v: View<Msg>, move tok: IdScope)
```

Closes the innermost keyed or indexed scope, enforcing LIFO order and rejecting stale-frame tokens.

<div class="ref-item" id="tui-View-progress" data-of="tui.View"><a class="ref-name" href="#tui-View-progress">tui.View.progress</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/leaves.blood#L163" target="_blank" rel="noopener" title="tui.View.progress on GitHub">pkg/tui/leaves.blood ↗</a></div>

```blood sig
pub fn View.progress<Msg>(mut v: View<Msg>, options: ProgressOptions = ProgressOptions {})
```

Declares a 1-row progress bar (`options.permille` clamped to `0..=1000`).

<div class="ref-item" id="tui-View-push_index" data-of="tui.View"><a class="ref-name" href="#tui-View-push_index">tui.View.push_index</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/view.blood#L494" target="_blank" rel="noopener" title="tui.View.push_index on GitHub">pkg/tui/view.blood ↗</a></div>

```blood sig
pub fn View.push_index<Msg>(mut v: View<Msg>, at: u64) -> IdScope
```

Pushes an indexed key scope onto `v`. Close with `View.pop_scope(move tok)`.

<div class="ref-item" id="tui-View-push_key" data-of="tui.View"><a class="ref-name" href="#tui-View-push_key">tui.View.push_key</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/view.blood#L485" target="_blank" rel="noopener" title="tui.View.push_key on GitHub">pkg/tui/view.blood ↗</a></div>

```blood sig
pub fn View.push_key<Msg>(mut v: View<Msg>, key: str) -> IdScope
```

Pushes a named key scope onto `v`. Close with `View.pop_scope(move tok)`.

<div class="ref-item" id="tui-View-reset" data-of="tui.View"><a class="ref-name" href="#tui-View-reset">tui.View.reset</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/view.blood#L153" target="_blank" rel="noopener" title="tui.View.reset on GitHub">pkg/tui/view.blood ↗</a></div>

```blood sig
pub fn View.reset<Msg>(mut v: View<Msg>, cols: u16, rows: u16, now_ns: u64, focused: Id, hovered: Id, theme: Theme)
```

Resets `v` for a new frame while retaining all heap buffers (zero allocations).

<div class="ref-item" id="tui-View-rich" data-of="tui.View"><a class="ref-name" href="#tui-View-rich">tui.View.rich</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/view.blood#L764" target="_blank" rel="noopener" title="tui.View.rich on GitHub">pkg/tui/view.blood ↗</a></div>

```blood sig
pub fn View.rich<Msg>(mut v: View<Msg>, options: TextOptions = TextOptions {}, body: (mut View<Msg>) -> ())
```

Declares an inline `RichText` leaf with a trailing-brace body (`@inline`, closed via `defer`).

<div class="ref-item" id="tui-View-row" data-of="tui.View"><a class="ref-name" href="#tui-View-row">tui.View.row</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/view.blood#L716" target="_blank" rel="noopener" title="tui.View.row on GitHub">pkg/tui/view.blood ↗</a></div>

```blood sig
pub fn View.row<Msg>(mut v: View<Msg>, b: Box = Box {}, body: (mut View<Msg>) -> ())
```

Declares an unkeyed `Row` container (transparent to descendant `Id` scopes) with a trailing-brace body (`@inline`, closed via `defer`).

<div class="ref-item" id="tui-View-row_keyed" data-of="tui.View"><a class="ref-name" href="#tui-View-row_keyed">tui.View.row_keyed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/view.blood#L724" target="_blank" rel="noopener" title="tui.View.row_keyed on GitHub">pkg/tui/view.blood ↗</a></div>

```blood sig
pub fn View.row_keyed<Msg>(mut v: View<Msg>, key: str, b: Box = Box {}, body: (mut View<Msg>) -> ())
```

Declares a keyed `Row` container with a trailing-brace body (`@inline`, closed via `defer`).

<div class="ref-item" id="tui-View-scope_hovered" data-of="tui.View"><a class="ref-name" href="#tui-View-scope_hovered">tui.View.scope_hovered</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/view.blood#L301" target="_blank" rel="noopener" title="tui.View.scope_hovered on GitHub">pkg/tui/view.blood ↗</a></div>

```blood sig
pub fn View.scope_hovered<Msg>(v: View<Msg>) -> bool
```

Whether the innermost keyed container matching the current scope (or a descendant) is hovered.
Returns `false` directly under `push_key`/`push_index` (or `keyed`/`indexed`) because those
scopes emit no container node, even if a sibling shares the same derived `Id` or an enclosing
keyed container is hovered.

<div class="ref-item" id="tui-View-scope_id" data-of="tui.View"><a class="ref-name" href="#tui-View-scope_id">tui.View.scope_id</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/view.blood#L227" target="_blank" rel="noopener" title="tui.View.scope_id on GitHub">pkg/tui/view.blood ↗</a></div>

```blood sig
pub fn View.scope_id<Msg>(v: View<Msg>) -> Id
```

Current scope's parent `Id`.

<div class="ref-item" id="tui-View-scroll" data-of="tui.View"><a class="ref-name" href="#tui-View-scroll">tui.View.scroll</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/view.blood#L748" target="_blank" rel="noopener" title="tui.View.scroll on GitHub">pkg/tui/view.blood ↗</a></div>

```blood sig
pub fn View.scroll<Msg>(mut v: View<Msg>, key: str, scroll: Scroll = Scroll {}, body: (mut View<Msg>) -> ())
```

Declares a `Scroll` container with a trailing-brace body (`@inline`, closed via `defer`).

<div class="ref-item" id="tui-View-set_hover_state" data-of="tui.View"><a class="ref-name" href="#tui-View-set_hover_state">tui.View.set_hover_state</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/view.blood#L262" target="_blank" rel="noopener" title="tui.View.set_hover_state on GitHub">pkg/tui/view.blood ↗</a></div>

```blood sig
pub fn View.set_hover_state<Msg>(mut v: View<Msg>, chain: Vec<Id>, col: i16, row: i16)
```

Replaces `v`'s ancestor hover chain and pointer coordinates (reuses existing capacity).

<div class="ref-item" id="tui-View-spacer" data-of="tui.View"><a class="ref-name" href="#tui-View-spacer">tui.View.spacer</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/leaves.blood#L63" target="_blank" rel="noopener" title="tui.View.spacer on GitHub">pkg/tui/leaves.blood ↗</a></div>

```blood sig
pub fn View.spacer<Msg>(mut v: View<Msg>, width: Sizing, height: Sizing)
```

Declares an empty flexible or fixed spacer.

<div class="ref-item" id="tui-View-span" data-of="tui.View"><a class="ref-name" href="#tui-View-span">tui.View.span</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/leaves.blood#L55" target="_blank" rel="noopener" title="tui.View.span on GitHub">pkg/tui/leaves.blood ↗</a></div>

```blood sig
pub fn View.span<Msg>(mut v: View<Msg>, s: str, style: Style = Style {})
```

Appends one styled span to the currently open `RichText` leaf.

<div class="ref-item" id="tui-View-swap_theme" data-of="tui.View"><a class="ref-name" href="#tui-View-swap_theme">tui.View.swap_theme</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/view.blood#L213" target="_blank" rel="noopener" title="tui.View.swap_theme on GitHub">pkg/tui/view.blood ↗</a></div>

```blood sig
pub fn View.swap_theme<Msg>(mut v: View<Msg>, move next: Theme) -> Theme
```

Replaces the active theme with `next` and returns the previous theme.

<div class="ref-item" id="tui-View-text" data-of="tui.View"><a class="ref-name" href="#tui-View-text">tui.View.text</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/leaves.blood#L5" target="_blank" rel="noopener" title="tui.View.text on GitHub">pkg/tui/leaves.blood ↗</a></div>

```blood sig
pub fn View.text<Msg>(mut v: View<Msg>, s: str, options: TextOptions = TextOptions {})
```

Declares a plain text leaf with optional sizing, wrapping, truncation, alignment, and ink options.

<div class="ref-item" id="tui-View-text_untrusted" data-of="tui.View"><a class="ref-name" href="#tui-View-text_untrusted">tui.View.text_untrusted</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/leaves.blood#L41" target="_blank" rel="noopener" title="tui.View.text_untrusted on GitHub">pkg/tui/leaves.blood ↗</a></div>

```blood sig
pub fn View.text_untrusted<Msg>(mut v: View<Msg>, s: str, options: TextOptions = TextOptions {})
```

Declares an untrusted text leaf: strips terminal escape sequences and C0/C1/BiDi hazards.
Fast-paths clean strings (`!terminal.has_term_hazard(s)`) and reuses `View.sanitize_buf` via
`terminal.push_sanitized` so warm rebuilds perform zero heap allocations even with hazards.

<div class="ref-item" id="tui-View-text_with_suffix" data-of="tui.View"><a class="ref-name" href="#tui-View-text_with_suffix">tui.View.text_with_suffix</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/leaves.blood#L12" target="_blank" rel="noopener" title="tui.View.text_with_suffix on GitHub">pkg/tui/leaves.blood ↗</a></div>

```blood sig
pub fn View.text_with_suffix<Msg>(mut v: View<Msg>, s: str, suffix: str, options: TextOptions = TextOptions {})
```

Declares a plain text leaf from `s` immediately followed by `suffix` in one contiguous `Decl.text`
range (preserving warm-frame zero allocation without requiring callers to concatenate).

<div class="ref-item" id="tui-View-theme" data-of="tui.View"><a class="ref-name" href="#tui-View-theme">tui.View.theme</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/view.blood#L206" target="_blank" rel="noopener" title="tui.View.theme on GitHub">pkg/tui/view.blood ↗</a></div>

```blood sig
pub fn View.theme<Msg>(v: View<Msg>) -> Theme
```

Active semantic theme for this frame (zero heap allocations; all `Theme` fields are `Copy`).

<div class="ref-item" id="tui-View-width" data-of="tui.View"><a class="ref-name" href="#tui-View-width">tui.View.width</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/view.blood#L188" target="_blank" rel="noopener" title="tui.View.width on GitHub">pkg/tui/view.blood ↗</a></div>

```blood sig
pub fn View.width<Msg>(mut v: View<Msg>) -> u16
```

Viewport width in cells (marks `reads_viewport`).

<div class="ref-item" id="tui-View-with_theme" data-of="tui.View"><a class="ref-name" href="#tui-View-with_theme">tui.View.with_theme</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/view.blood#L219" target="_blank" rel="noopener" title="tui.View.with_theme on GitHub">pkg/tui/view.blood ↗</a></div>

```blood sig
pub fn View.with_theme<Msg>(mut v: View<Msg>, next: Theme, body: (mut View<Msg>) -> ())
```

Runs `body` with `next` installed as `v`'s active theme, restoring the previous theme on exit.

</div>

<div class="ref-item" id="tui-VisibleRange"><a class="ref-name" href="#tui-VisibleRange">tui.VisibleRange</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/vlist.blood#L16" target="_blank" rel="noopener" title="tui.VisibleRange on GitHub">pkg/tui/vlist.blood ↗</a></div>

```blood sig
pub struct VisibleRange { first: u64, end: u64, first_y: i64, offset_y: i64, total_rows: i64, at_bottom: bool }
```

Half-open visible row window plus the effective viewport y offset and total height.

<div class="ref-item" id="tui-VList"><a class="ref-name" href="#tui-VList">tui.VList</a><a class="ref-of" href="#of-tui-VList">18 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/vlist.blood#L26" target="_blank" rel="noopener" title="tui.VList on GitHub">pkg/tui/vlist.blood ↗</a></div>

```blood sig
pub struct VList
```

Variable-height virtualized list with an exact Fenwick tree over `i64` row heights.

<div class="ref-members" id="of-tui-VList">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="tui-VList-clear" data-of="tui.VList"><a class="ref-name" href="#tui-VList-clear">tui.VList.clear</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/vlist.blood#L176" target="_blank" rel="noopener" title="tui.VList.clear on GitHub">pkg/tui/vlist.blood ↗</a></div>

```blood sig
pub fn VList.clear(mut l: VList)
```

Clears all rows and tree state in place, keeping allocated capacity.

<div class="ref-item" id="tui-VList-height" data-of="tui.VList"><a class="ref-name" href="#tui-VList-height">tui.VList.height</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/vlist.blood#L226" target="_blank" rel="noopener" title="tui.VList.height on GitHub">pkg/tui/vlist.blood ↗</a></div>

```blood sig
pub fn VList.height(l: VList, row: u64) -> i64
```

Height of `row` in cells, or 0 when out of range.

<div class="ref-item" id="tui-VList-is_following_tail" data-of="tui.VList"><a class="ref-name" href="#tui-VList-is_following_tail">tui.VList.is_following_tail</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/vlist.blood#L209" target="_blank" rel="noopener" title="tui.VList.is_following_tail on GitHub">pkg/tui/vlist.blood ↗</a></div>

```blood sig
pub fn VList.is_following_tail(l: VList) -> bool
```

Whether the list is pinned to its bottom edge.

<div class="ref-item" id="tui-VList-len" data-of="tui.VList"><a class="ref-name" href="#tui-VList-len">tui.VList.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/vlist.blood#L194" target="_blank" rel="noopener" title="tui.VList.len on GitHub">pkg/tui/vlist.blood ↗</a></div>

```blood sig
pub fn VList.len(l: VList) -> u64
```

Number of live rows.

<div class="ref-item" id="tui-VList-new" data-of="tui.VList"><a class="ref-name" href="#tui-VList-new">tui.VList.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/vlist.blood#L158" target="_blank" rel="noopener" title="tui.VList.new on GitHub">pkg/tui/vlist.blood ↗</a></div>

```blood sig
pub fn VList.new(cap: u64) -> VList
```

Creates an empty virtualized list with power-of-two capacity `>= 16` and front slack
(`lo = cap / 4`, `hi = lo`) so prepends are O(log N) immediately.

<div class="ref-item" id="tui-VList-offset" data-of="tui.VList"><a class="ref-name" href="#tui-VList-offset">tui.VList.offset</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/vlist.blood#L204" target="_blank" rel="noopener" title="tui.VList.offset on GitHub">pkg/tui/vlist.blood ↗</a></div>

```blood sig
pub fn VList.offset(l: VList) -> i64
```

Stored vertical scroll offset.

<div class="ref-item" id="tui-VList-pop" data-of="tui.VList"><a class="ref-name" href="#tui-VList-pop">tui.VList.pop</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/vlist.blood#L289" target="_blank" rel="noopener" title="tui.VList.pop on GitHub">pkg/tui/vlist.blood ↗</a></div>

```blood sig
pub fn VList.pop(mut l: VList) -> bool
```

Removes the tail row in O(log N) Fenwick rollback; returns `false` when empty.
Clamps `offset_y` to `total` when not following the tail.

<div class="ref-item" id="tui-VList-prepend" data-of="tui.VList"><a class="ref-name" href="#tui-VList-prepend">tui.VList.prepend</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/vlist.blood#L269" target="_blank" rel="noopener" title="tui.VList.prepend on GitHub">pkg/tui/vlist.blood ↗</a></div>

```blood sig
pub fn VList.prepend(mut l: VList, h: i64) -> bool
```

Prepends a row of height `h` (clamped to `>= 0`), growing with front slack when needed.
When not following the tail, shifts `offset_y` by `h` so visible content stays anchored.
Returns `true` when applied, or `false` without mutating `l` if prepending would overflow
the exact `i64` total height.

<div class="ref-item" id="tui-VList-push" data-of="tui.VList"><a class="ref-name" href="#tui-VList-push">tui.VList.push</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/vlist.blood#L250" target="_blank" rel="noopener" title="tui.VList.push on GitHub">pkg/tui/vlist.blood ↗</a></div>

```blood sig
pub fn VList.push(mut l: VList, h: i64) -> bool
```

Appends a row of height `h` (clamped to `>= 0`), growing the buffer when full.
Returns `true` when applied, or `false` without mutating `l` if appending would overflow
the exact `i64` total height.

<div class="ref-item" id="tui-VList-scroll_by" data-of="tui.VList"><a class="ref-name" href="#tui-VList-scroll_by">tui.VList.scroll_by</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/vlist.blood#L393" target="_blank" rel="noopener" title="tui.VList.scroll_by on GitHub">pkg/tui/vlist.blood ↗</a></div>

```blood sig
pub fn VList.scroll_by(mut l: VList, dy: i64, viewport_h: i64)
```

Scrolls by `dy` cells. An upward scroll always disengages tail following.

<div class="ref-item" id="tui-VList-scroll_to" data-of="tui.VList"><a class="ref-name" href="#tui-VList-scroll_to">tui.VList.scroll_to</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/vlist.blood#L384" target="_blank" rel="noopener" title="tui.VList.scroll_to on GitHub">pkg/tui/vlist.blood ↗</a></div>

```blood sig
pub fn VList.scroll_to(mut l: VList, y: i64, viewport_h: i64)
```

Scrolls to `y`, clamped to `0..=max(0, total - viewport_h)`; pins tail following at bottom.

<div class="ref-item" id="tui-VList-seek" data-of="tui.VList"><a class="ref-name" href="#tui-VList-seek">tui.VList.seek</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/vlist.blood#L351" target="_blank" rel="noopener" title="tui.VList.seek on GitHub">pkg/tui/vlist.blood ↗</a></div>

```blood sig
pub fn VList.seek(l: VList, y: i64) -> Seek
```

O(log N) Fenwick binary lifting: largest `row` in `0..len` whose `top(row) <= y`.
Empty lists or `y <= 0` yield `{ row: 0, top: 0 }`; `y >= total` yields `{ len, total }`.

<div class="ref-item" id="tui-VList-set_follow_tail" data-of="tui.VList"><a class="ref-name" href="#tui-VList-set_follow_tail">tui.VList.set_follow_tail</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/vlist.blood#L214" target="_blank" rel="noopener" title="tui.VList.set_follow_tail on GitHub">pkg/tui/vlist.blood ↗</a></div>

```blood sig
pub fn VList.set_follow_tail(mut l: VList, on: bool, viewport_h: i64)
```

Enables or disables tail following; enabling snaps `offset_y` to the bottom for `viewport_h`.

<div class="ref-item" id="tui-VList-set_height" data-of="tui.VList"><a class="ref-name" href="#tui-VList-set_height">tui.VList.set_height</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/vlist.blood#L317" target="_blank" rel="noopener" title="tui.VList.set_height on GitHub">pkg/tui/vlist.blood ↗</a></div>

```blood sig
pub fn VList.set_height(mut l: VList, row: u64, h: i64) -> bool
```

Replaces row `row`'s height (clamped to `>= 0`). Rows above the viewport keep the viewport
anchored by adjusting `offset_y` when not following the tail.
Returns `true` when applied (including an unchanged in-bounds row), or `false` without mutating
`l` when `row >= len` or the increase would overflow the exact `i64` total height.

<div class="ref-item" id="tui-VList-top" data-of="tui.VList"><a class="ref-name" href="#tui-VList-top">tui.VList.top</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/vlist.blood#L235" target="_blank" rel="noopener" title="tui.VList.top on GitHub">pkg/tui/vlist.blood ↗</a></div>

```blood sig
pub fn VList.top(l: VList, row: u64) -> i64
```

Sum of heights of rows `0..row`, clamped to `total`.

<div class="ref-item" id="tui-VList-total_rows" data-of="tui.VList"><a class="ref-name" href="#tui-VList-total_rows">tui.VList.total_rows</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/vlist.blood#L199" target="_blank" rel="noopener" title="tui.VList.total_rows on GitHub">pkg/tui/vlist.blood ↗</a></div>

```blood sig
pub fn VList.total_rows(l: VList) -> i64
```

Sum of all live row heights.

<div class="ref-item" id="tui-VList-truncate" data-of="tui.VList"><a class="ref-name" href="#tui-VList-truncate">tui.VList.truncate</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/vlist.blood#L307" target="_blank" rel="noopener" title="tui.VList.truncate on GitHub">pkg/tui/vlist.blood ↗</a></div>

```blood sig
pub fn VList.truncate(mut l: VList, new_len: u64)
```

Pops tail rows until `l.hi - l.lo <= new_len`.

<div class="ref-item" id="tui-VList-visible_range" data-of="tui.VList"><a class="ref-name" href="#tui-VList-visible_range">tui.VList.visible_range</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/vlist.blood#L407" target="_blank" rel="noopener" title="tui.VList.visible_range on GitHub">pkg/tui/vlist.blood ↗</a></div>

```blood sig
pub fn VList.visible_range(l: VList, viewport_h: i64, overscan: u64) -> VisibleRange
```

Current visible row window plus the effective viewport offset and tail state.

</div>


## Enums

<div class="ref-item" id="tui-Action"><a class="ref-name" href="#tui-Action">tui.Action</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/runtime.blood#L7" target="_blank" rel="noopener" title="tui.Action on GitHub">pkg/tui/runtime.blood ↗</a></div>

```blood sig
pub enum Action { None, Redraw, Quit }
```

What an application update asks the runtime to do after handling a message.

<div class="ref-item" id="tui-Align"><a class="ref-name" href="#tui-Align">tui.Align</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/style.blood#L72" target="_blank" rel="noopener" title="tui.Align on GitHub">pkg/tui/style.blood ↗</a></div>

```blood sig
pub enum Align { Stretch, Start, Center, End }
```

Cross-axis alignment of children inside a container.

<div class="ref-item" id="tui-Anchor"><a class="ref-name" href="#tui-Anchor">tui.Anchor</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/style.blood#L99" target="_blank" rel="noopener" title="tui.Anchor on GitHub">pkg/tui/style.blood ↗</a></div>

```blood sig
pub enum Anchor { Center, TopCenter, TopRight, Right, Absolute }
```

Viewport anchor mode for an `Overlay` container.

- `Right`: Right-aligned, vertically centered.

<div class="ref-item" id="tui-Axis"><a class="ref-name" href="#tui-Axis">tui.Axis</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/style.blood#L19" target="_blank" rel="noopener" title="tui.Axis on GitHub">pkg/tui/style.blood ↗</a></div>

```blood sig
pub enum Axis { Horizontal, Vertical }
```

Orientation for 1-cell dividers.

<div class="ref-item" id="tui-Border"><a class="ref-name" href="#tui-Border">tui.Border</a><a class="ref-of" href="#of-tui-Border">3 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/style.blood#L26" target="_blank" rel="noopener" title="tui.Border on GitHub">pkg/tui/style.blood ↗</a></div>

```blood sig
pub enum Border { None, Single, Rounded, Double, Thick, LeftThick, LeftThin, SplitThick, TopThin }
```

Border glyph style drawn around or along edges of a node.

<div class="ref-members" id="of-tui-Border">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="tui-Border-insets" data-of="tui.Border"><a class="ref-name" href="#tui-Border-insets">tui.Border.insets</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/style.blood#L60" target="_blank" rel="noopener" title="tui.Border.insets on GitHub">pkg/tui/style.blood ↗</a></div>

```blood sig
pub fn Border.insets(b: Border) -> Insets
```

Returns the `(top, right, bottom, left)` cell thicknesses occupied by `b`.

<div class="ref-item" id="tui-Border-is_partial" data-of="tui.Border"><a class="ref-name" href="#tui-Border-is_partial">tui.Border.is_partial</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/style.blood#L51" target="_blank" rel="noopener" title="tui.Border.is_partial on GitHub">pkg/tui/style.blood ↗</a></div>

```blood sig
pub fn Border.is_partial(b: Border) -> bool
```

Whether `b` draws only a subset of sides (`LeftThick`, `LeftThin`, `SplitThick`, `TopThin`).

<div class="ref-item" id="tui-Border-to_term" data-of="tui.Border"><a class="ref-name" href="#tui-Border-to_term">tui.Border.to_term</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/style.blood#L40" target="_blank" rel="noopener" title="tui.Border.to_term on GitHub">pkg/tui/style.blood ↗</a></div>

```blood sig
pub fn Border.to_term(b: Border) -> terminal.Border
```

Converts `b` to `terminal.Border` (defaults to `Single` for `Border.None`).

</div>

<div class="ref-item" id="tui-EditKind"><a class="ref-name" href="#tui-EditKind">tui.EditKind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/input.blood#L26" target="_blank" rel="noopener" title="tui.EditKind on GitHub">pkg/tui/input.blood ↗</a></div>

```blood sig
pub enum EditKind { Replace, Undo, Redo }
```

Direction of a committed document edit recorded by `TextInputState`.

<div class="ref-item" id="tui-Emphasis"><a class="ref-name" href="#tui-Emphasis">tui.Emphasis</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/style.blood#L12" target="_blank" rel="noopener" title="tui.Emphasis on GitHub">pkg/tui/style.blood ↗</a></div>

```blood sig
pub enum Emphasis { Secondary, Primary }
```

Visual emphasis level for buttons and compact action pills (`Secondary` by default).

<div class="ref-item" id="tui-engine-NodeKind"><a class="ref-name" href="#tui-engine-NodeKind">tui.engine.NodeKind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/slab.blood#L27" target="_blank" rel="noopener" title="tui.engine.NodeKind on GitHub">pkg/tui/engine/slab.blood ↗</a></div>

```blood sig
pub enum NodeKind { Box, Row, Col, Text, RichText, Spacer, Divider, DividerV, Button, Badge, Progress, Scroll, Overlay, Canvas, Input }
```

Discriminant for every node in `Decl`.

<div class="ref-item" id="tui-InputAction"><a class="ref-name" href="#tui-InputAction">tui.InputAction</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/input.blood#L17" target="_blank" rel="noopener" title="tui.InputAction on GitHub">pkg/tui/input.blood ↗</a></div>

```blood sig
pub enum InputAction { None, Changed, Submit, Cancel }
```

Outcome of handling one terminal key event on a `TextInputState`.

<div class="ref-item" id="tui-Justify"><a class="ref-name" href="#tui-Justify">tui.Justify</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/style.blood#L81" target="_blank" rel="noopener" title="tui.Justify on GitHub">pkg/tui/style.blood ↗</a></div>

```blood sig
pub enum Justify { Start, Center, End, SpaceBetween, SpaceAround }
```

Main-axis distribution of children when extra room remains.

<div class="ref-item" id="tui-kit-SpinnerStyle"><a class="ref-name" href="#tui-kit-SpinnerStyle">tui.kit.SpinnerStyle</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/kit/feedback.blood#L15" target="_blank" rel="noopener" title="tui.kit.SpinnerStyle on GitHub">pkg/tui/kit/feedback.blood ↗</a></div>

```blood sig
pub enum SpinnerStyle { Braille, Ascii }
```

Glyph set for `spinner_glyph`.

<div class="ref-item" id="tui-kit-ToastKind"><a class="ref-name" href="#tui-kit-ToastKind">tui.kit.ToastKind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/kit/feedback.blood#L6" target="_blank" rel="noopener" title="tui.kit.ToastKind on GitHub">pkg/tui/kit/feedback.blood ↗</a></div>

```blood sig
pub enum ToastKind { Info, Ok, Warn, Danger }
```

Semantic severity for compact inline `toast` notifications.

<div class="ref-item" id="tui-Sizing"><a class="ref-name" href="#tui-Sizing">tui.Sizing</a><a class="ref-of" href="#of-tui-Sizing">5 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/style.blood#L110" target="_blank" rel="noopener" title="tui.Sizing on GitHub">pkg/tui/style.blood ↗</a></div>

```blood sig
pub enum Sizing { Hug, Fixed { cells: u16 }, Fill, FillWeight { weight: u8 }, Percent { percent: u8 } }
```

Whole-cell sizing along one axis.

<div class="ref-members" id="of-tui-Sizing">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="tui-Sizing-fill" data-of="tui.Sizing"><a class="ref-name" href="#tui-Sizing-fill">tui.Sizing.fill</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/style.blood#L120" target="_blank" rel="noopener" title="tui.Sizing.fill on GitHub">pkg/tui/style.blood ↗</a></div>

```blood sig
pub fn Sizing.fill() -> Sizing
```

<div class="ref-item" id="tui-Sizing-fill_weight" data-of="tui.Sizing"><a class="ref-name" href="#tui-Sizing-fill_weight">tui.Sizing.fill_weight</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/style.blood#L121" target="_blank" rel="noopener" title="tui.Sizing.fill_weight on GitHub">pkg/tui/style.blood ↗</a></div>

```blood sig
pub fn Sizing.fill_weight(weight: u8) -> Sizing
```

<div class="ref-item" id="tui-Sizing-fixed" data-of="tui.Sizing"><a class="ref-name" href="#tui-Sizing-fixed">tui.Sizing.fixed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/style.blood#L119" target="_blank" rel="noopener" title="tui.Sizing.fixed on GitHub">pkg/tui/style.blood ↗</a></div>

```blood sig
pub fn Sizing.fixed(cells: u16) -> Sizing
```

<div class="ref-item" id="tui-Sizing-hug" data-of="tui.Sizing"><a class="ref-name" href="#tui-Sizing-hug">tui.Sizing.hug</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/style.blood#L118" target="_blank" rel="noopener" title="tui.Sizing.hug on GitHub">pkg/tui/style.blood ↗</a></div>

```blood sig
pub fn Sizing.hug() -> Sizing
```

<div class="ref-item" id="tui-Sizing-percent" data-of="tui.Sizing"><a class="ref-name" href="#tui-Sizing-percent">tui.Sizing.percent</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/style.blood#L122" target="_blank" rel="noopener" title="tui.Sizing.percent on GitHub">pkg/tui/style.blood ↗</a></div>

```blood sig
pub fn Sizing.percent(percent: u8) -> Sizing
```

</div>

<div class="ref-item" id="tui-TextAlign"><a class="ref-name" href="#tui-TextAlign">tui.TextAlign</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/style.blood#L91" target="_blank" rel="noopener" title="tui.TextAlign on GitHub">pkg/tui/style.blood ↗</a></div>

```blood sig
pub enum TextAlign { Start, Center, End }
```

Horizontal text alignment inside a single-line or wrapped text leaf.


## Functions

<div class="ref-item" id="tui-audit_focus"><a class="ref-name" href="#tui-audit_focus">tui.audit_focus</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/harness.blood#L518" target="_blank" rel="noopener" title="tui.audit_focus on GitHub">pkg/tui/harness.blood ↗</a></div>

```blood sig
pub fn audit_focus<Msg>(rt: Runtime<Msg>) -> Vec<AuditIssue>
```

Checks that runtime focus (when non-empty) points to a currently mounted, enabled node, and
that `hover_chain` contains neither `Id.none()` nor duplicate IDs.

<div class="ref-item" id="tui-audit_frame"><a class="ref-name" href="#tui-audit_frame">tui.audit_frame</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/harness.blood#L408" target="_blank" rel="noopener" title="tui.audit_frame on GitHub">pkg/tui/harness.blood ↗</a></div>

```blood sig
pub fn audit_frame(d: tui.engine.Decl, l: tui.engine.Laid, g: terminal.Grid) -> Vec<AuditIssue>
```

Programmatic frame audit across layout, identity uniqueness, interactive hit targets,
overlay bounds, and painted terminal grid cells (zero-alloc on the normal render path;
intended for headless tests and `--audit` / `--capture` verification; exhaustive sibling overlap
is O(k^2) per container).

<div class="ref-item" id="tui-canvas_area"><a class="ref-name" href="#tui-canvas_area">tui.canvas_area</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/surface.blood#L277" target="_blank" rel="noopener" title="tui.canvas_area on GitHub">pkg/tui/engine/surface.blood ↗</a></div>

```blood sig
pub fn canvas_area(d: tui.engine.Decl, l: tui.engine.Laid, target: Id) -> Option<ui.tokens.Area>
```

Returns the translated, clipped visible inner area of the canvas whose id is `target`, or
`None` when absent, filtered out of the active layer pass, or scrolled/clipped out of view.

<div class="ref-item" id="tui-canvas_area_by_tag"><a class="ref-name" href="#tui-canvas_area_by_tag">tui.canvas_area_by_tag</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/surface.blood#L292" target="_blank" rel="noopener" title="tui.canvas_area_by_tag on GitHub">pkg/tui/engine/surface.blood ↗</a></div>

```blood sig
pub fn canvas_area_by_tag(d: tui.engine.Decl, l: tui.engine.Laid, tag: u32) -> Option<ui.tokens.Area>
```

Returns the translated, clipped visible inner area of the first active canvas carrying `tag`,
or `None` when absent, filtered out of the active layer pass, or scrolled/clipped out of view.

<div class="ref-item" id="tui-canvas_origin"><a class="ref-name" href="#tui-canvas_origin">tui.canvas_origin</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/surface.blood#L307" target="_blank" rel="noopener" title="tui.canvas_origin on GitHub">pkg/tui/engine/surface.blood ↗</a></div>

```blood sig
pub fn canvas_origin(d: tui.engine.Decl, l: tui.engine.Laid, target: Id) -> Option<(i64, i64)>
```

Returns the translated (possibly negative) inner origin `(x, y)` of `target` in grid space,
useful when a canvas is partially scrolled past the top or left edge of its clip.

<div class="ref-item" id="tui-chord"><a class="ref-name" href="#tui-chord">tui.chord</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/commands.blood#L12" target="_blank" rel="noopener" title="tui.chord on GitHub">pkg/tui/commands.blood ↗</a></div>

```blood sig
pub fn chord(code: u32, mods: u8) -> KeyChord
```

Builds a key chord from a key code and modifier bits.

<div class="ref-item" id="tui-engine-active_canvas_range"><a class="ref-name" href="#tui-engine-active_canvas_range">tui.engine.active_canvas_range</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/surface.blood#L260" target="_blank" rel="noopener" title="tui.engine.active_canvas_range on GitHub">pkg/tui/engine/surface.blood ↗</a></div>

```blood sig
pub fn active_canvas_range(d: Decl) -> (u64, u64)
```

Half-open `[lo, hi)` slice of `d.canvases` active for the current layered paint invocation:
the single selected `active_canvas_slot` in O(1), an empty range when out of bounds, or all
declared canvases when unfiltered.

<div class="ref-item" id="tui-engine-active_trap"><a class="ref-name" href="#tui-engine-active_trap">tui.engine.active_trap</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/focus.blood#L47" target="_blank" rel="noopener" title="tui.engine.active_trap on GitHub">pkg/tui/engine/focus.blood ↗</a></div>

```blood sig
pub fn active_trap(d: Decl) -> u32
```

Returns the index of the last `Overlay` node with `FOCUS_TRAP` set, or `NO_NODE`.

<div class="ref-item" id="tui-engine-active_trap_in_layout"><a class="ref-name" href="#tui-engine-active_trap_in_layout">tui.engine.active_trap_in_layout</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/focus.blood#L60" target="_blank" rel="noopener" title="tui.engine.active_trap_in_layout on GitHub">pkg/tui/engine/focus.blood ↗</a></div>

```blood sig
pub fn active_trap_in_layout(d: Decl, l: Laid) -> u32
```

Like `active_trap`, restricted to overlays actually recorded in `l.overlays` when `l` covers `d`.

<div class="ref-item" id="tui-engine-ascii_run_end"><a class="ref-name" href="#tui-engine-ascii_run_end">tui.engine.ascii_run_end</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/text.blood#L19" target="_blank" rel="noopener" title="tui.engine.ascii_run_end on GitHub">pkg/tui/engine/text.blood ↗</a></div>

```blood sig
pub fn ascii_run_end(bytes: [u8], pos: u64, se: u64, lim: u64) -> u64
```

Scans printable ASCII bytes (`0x20..=0x7e`) in `bytes[pos..se]` (clamped to `lim`).
Leaves a trailing printable ASCII byte right before a non-ASCII byte (`>= 0x80`) inside `lim`
to `cluster_bounded` so combining marks (e.g. `a\u0301`) stay attached across or within spans.

<div class="ref-item" id="tui-engine-border_insets"><a class="ref-name" href="#tui-engine-border_insets">tui.engine.border_insets</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/packed.blood#L152" target="_blank" rel="noopener" title="tui.engine.border_insets on GitHub">pkg/tui/engine/packed.blood ↗</a></div>

```blood sig
pub fn border_insets(code: u8) -> (u8, u8, u8, u8)
```

<div class="ref-item" id="tui-engine-border_is_partial"><a class="ref-name" href="#tui-engine-border_is_partial">tui.engine.border_is_partial</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/packed.blood#L147" target="_blank" rel="noopener" title="tui.engine.border_is_partial on GitHub">pkg/tui/engine/packed.blood ↗</a></div>

```blood sig
pub fn border_is_partial(code: u8) -> bool
```

<div class="ref-item" id="tui-engine-border_kind"><a class="ref-name" href="#tui-engine-border_kind">tui.engine.border_kind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/packed.blood#L142" target="_blank" rel="noopener" title="tui.engine.border_kind on GitHub">pkg/tui/engine/packed.blood ↗</a></div>

```blood sig
pub fn border_kind(code: u8) -> terminal.Border
```

<div class="ref-item" id="tui-engine-canvas_owner_overlay"><a class="ref-name" href="#tui-engine-canvas_owner_overlay">tui.engine.canvas_owner_overlay</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/surface.blood#L108" target="_blank" rel="noopener" title="tui.engine.canvas_owner_overlay on GitHub">pkg/tui/engine/surface.blood ↗</a></div>

```blood sig
pub fn canvas_owner_overlay(d: Decl, node: u32) -> u32
```

Returns the nearest enclosing `Overlay` node index for `node`, or `NO_NODE` when `node`
belongs to the base layer (or the ancestor chain exceeds the 128-node depth cap).

<div class="ref-item" id="tui-engine-clips_children"><a class="ref-name" href="#tui-engine-clips_children">tui.engine.clips_children</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/raster.blood#L177" target="_blank" rel="noopener" title="tui.engine.clips_children on GitHub">pkg/tui/engine/raster.blood ↗</a></div>

```blood sig
pub fn clips_children(st: TuiStyle, kind: NodeKind) -> bool
```

<div class="ref-item" id="tui-engine-decl_fingerprint"><a class="ref-name" href="#tui-engine-decl_fingerprint">tui.engine.decl_fingerprint</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/focus.blood#L524" target="_blank" rel="noopener" title="tui.engine.decl_fingerprint on GitHub">pkg/tui/engine/focus.blood ↗</a></div>

```blood sig
pub fn decl_fingerprint(d: Decl) -> u64
```

Structural and geometry fingerprint over `d`'s layout-affecting fields (node tree, kinds, sizes,
min/max bounds, layout style flags/padding/border/gap/align, overlay/scroll slots, text/spans,
and focus-relevant flags — excluding colors and transient
`FOCUS_ACTIVE`/`FOCUS_HOVERED`/`FOCUS_SELECTED`/`FOCUS_PRIMARY` bits) so equal-length or
resized rebuilt `Decl`s invalidate cached layout trap and collapsed state.

<div class="ref-item" id="tui-engine-flatten_spans_append"><a class="ref-name" href="#tui-engine-flatten_spans_append">tui.engine.flatten_spans_append</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/scratch.blood#L479" target="_blank" rel="noopener" title="tui.engine.flatten_spans_append on GitHub">pkg/tui/engine/scratch.blood ↗</a></div>

```blood sig
pub fn flatten_spans_append(spans: Vec<RichSpan>, attrs: Vec<u16>, lo: u64, hi: u64, mut sc: PaintScratch, mut out_spans: Vec<RichSpan>, mut out_attrs: Vec<u16>) -> u64
```

Flattens overlapping or unsorted staged `Input` spans over `[lo, hi)` (with `hi <= u32.MAX`)
using `sc` and appends the resulting sorted, disjoint non-empty style runs (`fg != 0 || bg != 0
|| attr != 0`) into `out_spans` and `out_attrs`. Returns the count appended (0 when empty or if
appending would overflow `u32`). Zero heap allocations once `sc` and outputs reach capacity.

<div class="ref-item" id="tui-engine-flatten_spans_into_scratch"><a class="ref-name" href="#tui-engine-flatten_spans_into_scratch">tui.engine.flatten_spans_into_scratch</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/scratch.blood#L367" target="_blank" rel="noopener" title="tui.engine.flatten_spans_into_scratch on GitHub">pkg/tui/engine/scratch.blood ↗</a></div>

```blood sig
pub fn flatten_spans_into_scratch(spans: Vec<RichSpan>, attrs: Vec<u16>, span_off: u64, limit_s: u64, lo: u64, hi: u64, base_fg: u32, base_bg: u32, base_attr: u16, mut sc: PaintScratch)
```

Flattens overlapping/unsorted `spans[span_off..limit_s]` (with parallel `attrs`) over `[lo, hi)`
into sorted disjoint style runs inside `sc` in `O(M log M)` time, preserving declaration-order
precedence (later non-zero `fg`/`bg` wins; `attrs` bits are OR'd across active spans). Clears
`sc` first and reuses all retained buffer capacities (zero heap allocations once warm).

<div class="ref-item" id="tui-engine-hit_test"><a class="ref-name" href="#tui-engine-hit_test">tui.engine.hit_test</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/hit.blood#L106" target="_blank" rel="noopener" title="tui.engine.hit_test on GitHub">pkg/tui/engine/hit.blood ↗</a></div>

```blood sig
pub fn hit_test(d: Decl, l: Laid, col: u16, row: u16) -> Option<Hit>
```

Hit-tests the placed frame at cell `(col, row)`: overlays in reverse declaration order first
(a backdrop outside its overlay rect blocks hits behind it), then non-overlay roots in reverse.
Returns `.None` when `l` does not match `d.len()` (stale or mismatched layout).

<div class="ref-item" id="tui-engine-id_mix"><a class="ref-name" href="#tui-engine-id_mix">tui.engine.id_mix</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/packed.blood#L164" target="_blank" rel="noopener" title="tui.engine.id_mix on GitHub">pkg/tui/engine/packed.blood ↗</a></div>

```blood sig
pub fn id_mix(tag: u64, h: u64) -> u64
```

SplitMix64 avalanche mixer shared by `tui.Id.child`, `tui.Id.index`, and `tui`'s scoped auto-`Id`s.

<div class="ref-item" id="tui-engine-id_step"><a class="ref-name" href="#tui-engine-id_step">tui.engine.id_step</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/packed.blood#L173" target="_blank" rel="noopener" title="tui.engine.id_step on GitHub">pkg/tui/engine/packed.blood ↗</a></div>

```blood sig
pub fn id_step(parent_bits: u64, local: u64) -> u64
```

Derives a non-zero child identity hash from `parent_bits` and `local`.

<div class="ref-item" id="tui-engine-in_focus_scope"><a class="ref-name" href="#tui-engine-in_focus_scope">tui.engine.in_focus_scope</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/focus.blood#L398" target="_blank" rel="noopener" title="tui.engine.in_focus_scope on GitHub">pkg/tui/engine/focus.blood ↗</a></div>

```blood sig
pub fn in_focus_scope(d: Decl, trap: u32, node: u32) -> bool
```

Whether `node` belongs to the active focus scope (`trap == NO_NODE` means the whole tree).

<div class="ref-item" id="tui-engine-is_focusable"><a class="ref-name" href="#tui-engine-is_focusable">tui.engine.is_focusable</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/focus.blood#L86" target="_blank" rel="noopener" title="tui.engine.is_focusable on GitHub">pkg/tui/engine/focus.blood ↗</a></div>

```blood sig
pub fn is_focusable(d: Decl, node: u32) -> bool
```

Whether `node` holds a real identity, can receive focus, and is neither disabled nor collapsed.

<div class="ref-item" id="tui-engine-is_laid_overlay"><a class="ref-name" href="#tui-engine-is_laid_overlay">tui.engine.is_laid_overlay</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/focus.blood#L39" target="_blank" rel="noopener" title="tui.engine.is_laid_overlay on GitHub">pkg/tui/engine/focus.blood ↗</a></div>

```blood sig
pub fn is_laid_overlay(l: Laid, node: u32) -> bool
```

Whether `node` was discovered and recorded in `l.overlays` during layout (excluding overlays
skipped past `MAX_TREE_DEPTH`).

<div class="ref-item" id="tui-engine-layout"><a class="ref-name" href="#tui-engine-layout">tui.engine.layout</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/place.blood#L616" target="_blank" rel="noopener" title="tui.engine.layout on GitHub">pkg/tui/engine/place.blood ↗</a></div>

```blood sig
pub fn layout(d: Decl, cols: u16, rows: u16, mut l: Laid)
```

Computes whole-cell layout for `d` in a `cols x rows` viewport, filling `l`.

<div class="ref-item" id="tui-engine-line_bounds"><a class="ref-name" href="#tui-engine-line_bounds">tui.engine.line_bounds</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/metrics.blood#L321" target="_blank" rel="noopener" title="tui.engine.line_bounds on GitHub">pkg/tui/engine/metrics.blood ↗</a></div>

```blood sig
pub fn line_bounds(text: str, start: u64, limit: u64) -> (u64, u64)
```

Returns `(content_end, nl_pos)` for the line starting at `start` within `text[..limit]`.
Strips a single `'\\r'` only when immediately followed by `'\\n'` inside `limit`, matching
`ui.tokens.next_wrapped_line` so bare trailing `'\\r'` at EOF stays intact.

<div class="ref-item" id="tui-engine-lower_ascii"><a class="ref-name" href="#tui-engine-lower_ascii">tui.engine.lower_ascii</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/metrics.blood#L332" target="_blank" rel="noopener" title="tui.engine.lower_ascii on GitHub">pkg/tui/engine/metrics.blood ↗</a></div>

```blood sig
pub fn lower_ascii(c: u32) -> u32
```

Lowercases an ASCII scalar, leaving other scalars unchanged.

<div class="ref-item" id="tui-engine-node_bounds"><a class="ref-name" href="#tui-engine-node_bounds">tui.engine.node_bounds</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/surface.blood#L194" target="_blank" rel="noopener" title="tui.engine.node_bounds on GitHub">pkg/tui/engine/surface.blood ↗</a></div>

```blood sig
pub fn node_bounds(d: Decl, l: Laid, node: u64) -> (i64, i64, ui.tokens.Area, ui.tokens.Area)
```

Computes `(inner_origin_x, inner_origin_y, visible_rect, visible_inner)` for `node` in grid
coordinates by walking clipping and `Scroll` ancestors from its root or enclosing `Overlay`.
Zero heap allocations (uses a 128-entry stack chain matching the painter's depth cap).

<div class="ref-item" id="tui-engine-node_visible_inner_rect"><a class="ref-name" href="#tui-engine-node_visible_inner_rect">tui.engine.node_visible_inner_rect</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/surface.blood#L252" target="_blank" rel="noopener" title="tui.engine.node_visible_inner_rect on GitHub">pkg/tui/engine/surface.blood ↗</a></div>

```blood sig
pub fn node_visible_inner_rect(d: Decl, l: Laid, node: u64) -> ui.tokens.Area
```

Returns the visible inner content rectangle of `node` after scroll offsets and ancestor clips.

<div class="ref-item" id="tui-engine-pack_align_enum"><a class="ref-name" href="#tui-engine-pack_align_enum">tui.engine.pack_align_enum</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/packed.blood#L94" target="_blank" rel="noopener" title="tui.engine.pack_align_enum on GitHub">pkg/tui/engine/packed.blood ↗</a></div>

```blood sig
pub fn pack_align_enum(cross: tui.Align, justify: tui.Justify) -> u8
```

<div class="ref-item" id="tui-engine-pack_anchor"><a class="ref-name" href="#tui-engine-pack_anchor">tui.engine.pack_anchor</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/packed.blood#L112" target="_blank" rel="noopener" title="tui.engine.pack_anchor on GitHub">pkg/tui/engine/packed.blood ↗</a></div>

```blood sig
pub fn pack_anchor(a: tui.Anchor) -> u8
```

<div class="ref-item" id="tui-engine-pack_border"><a class="ref-name" href="#tui-engine-pack_border">tui.engine.pack_border</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/packed.blood#L64" target="_blank" rel="noopener" title="tui.engine.pack_border on GitHub">pkg/tui/engine/packed.blood ↗</a></div>

```blood sig
pub fn pack_border(b: tui.Border) -> u8
```

<div class="ref-item" id="tui-engine-pack_insets"><a class="ref-name" href="#tui-engine-pack_insets">tui.engine.pack_insets</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/packed.blood#L124" target="_blank" rel="noopener" title="tui.engine.pack_insets on GitHub">pkg/tui/engine/packed.blood ↗</a></div>

```blood sig
pub fn pack_insets(ins: tui.Insets) -> u32
```

Packs `(top, right, bottom, left)` cell insets directly into one `u32` (full `0..=255` range).

<div class="ref-item" id="tui-engine-paint"><a class="ref-name" href="#tui-engine-paint">tui.engine.paint</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/surface.blood#L186" target="_blank" rel="noopener" title="tui.engine.paint on GitHub">pkg/tui/engine/surface.blood ↗</a></div>

```blood sig
pub fn paint(d: Decl, l: Laid, theme: tui.Theme, mut g: terminal.Grid)
```

Paints the whole declared frame into `g`: root grid background, every non-overlay root node,
then every layout overlay in order on top. Clears the hardware cursor and clip stack first.
Zero-alloc on warm frames for `View`-built or sorted-disjoint `Decl`s once `g.pool` has
interned any new pooled grapheme cluster; callers painting manually-mutated overlapping
`Decl.spans` repeatedly should reuse `PaintScratch` via `paint_with_scratch`.

<div class="ref-item" id="tui-engine-paint_base"><a class="ref-name" href="#tui-engine-paint_base">tui.engine.paint_base</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/surface.blood#L33" target="_blank" rel="noopener" title="tui.engine.paint_base on GitHub">pkg/tui/engine/surface.blood ↗</a></div>

```blood sig
pub fn paint_base(d: Decl, l: Laid, theme: tui.Theme, mut g: terminal.Grid)
```

Paints the root background and every non-overlay root node into `g` (clearing the cursor and
clip stack first). Pair with `paint_overlays` when direct canvas drawing sits underneath modals.
Zero-alloc on warm frames for `View`-built or sorted-disjoint `Decl`s once `g.pool` has
interned any new multi-scalar or width-uncertain grapheme cluster; callers painting
manually-mutated overlapping `Decl.spans` repeatedly should reuse `PaintScratch` via
`paint_base_with_scratch`.

<div class="ref-item" id="tui-engine-paint_base_with_scratch"><a class="ref-name" href="#tui-engine-paint_base_with_scratch">tui.engine.paint_base_with_scratch</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/surface.blood#L7" target="_blank" rel="noopener" title="tui.engine.paint_base_with_scratch on GitHub">pkg/tui/engine/surface.blood ↗</a></div>

```blood sig
pub fn paint_base_with_scratch(d: Decl, l: Laid, theme: tui.Theme, mut g: terminal.Grid, mut sc: PaintScratch)
```

Paints the root background and every non-overlay root node into `g` using `sc` for any
overlapping/unsorted `Input` spans (clearing the cursor and clip stack first).
Zero-alloc on warm frames once `sc` and `g.pool` have reached capacity.

<div class="ref-item" id="tui-engine-paint_overlay_node"><a class="ref-name" href="#tui-engine-paint_overlay_node">tui.engine.paint_overlay_node</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/surface.blood#L147" target="_blank" rel="noopener" title="tui.engine.paint_overlay_node on GitHub">pkg/tui/engine/surface.blood ↗</a></div>

```blood sig
pub fn paint_overlay_node(d: Decl, l: Laid, theme: tui.Theme, mut g: terminal.Grid, ov: u32)
```

Paints a single declared overlay `ov` (including its optional backdrop dim) on top of `g`.

<div class="ref-item" id="tui-engine-paint_overlays"><a class="ref-name" href="#tui-engine-paint_overlays">tui.engine.paint_overlays</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/surface.blood#L167" target="_blank" rel="noopener" title="tui.engine.paint_overlays on GitHub">pkg/tui/engine/surface.blood ↗</a></div>

```blood sig
pub fn paint_overlays(d: Decl, l: Laid, theme: tui.Theme, mut g: terminal.Grid)
```

Paints every declared overlay on top of `g` in declaration order.
Zero-alloc on warm frames for `View`-built or sorted-disjoint `Decl`s once `g.pool` has
interned any new pooled grapheme cluster; callers painting manually-mutated overlapping
`Decl.spans` repeatedly should reuse `PaintScratch` via `paint_overlays_with_scratch`.

<div class="ref-item" id="tui-engine-paint_overlays_with_scratch"><a class="ref-name" href="#tui-engine-paint_overlays_with_scratch">tui.engine.paint_overlays_with_scratch</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/surface.blood#L155" target="_blank" rel="noopener" title="tui.engine.paint_overlays_with_scratch on GitHub">pkg/tui/engine/surface.blood ↗</a></div>

```blood sig
pub fn paint_overlays_with_scratch(d: Decl, l: Laid, theme: tui.Theme, mut g: terminal.Grid, mut sc: PaintScratch)
```

Paints every declared overlay on top of `g` in declaration order, reusing `sc` for any
overlapping/unsorted `Input` spans. Zero-alloc on warm frames once `sc` and `g.pool` have
reached capacity.

<div class="ref-item" id="tui-engine-paint_scrollbar"><a class="ref-name" href="#tui-engine-paint_scrollbar">tui.engine.paint_scrollbar</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/widgets.blood#L311" target="_blank" rel="noopener" title="tui.engine.paint_scrollbar on GitHub">pkg/tui/engine/widgets.blood ↗</a></div>

```blood sig
pub fn paint_scrollbar(d: Decl, mut g: terminal.Grid, theme: tui.Theme, l: Laid, idx: u64, slot: ScrollSlot, eff_bg: u32, sel_attr: u16, ix: i64, iy: i64, inner_w: u64, inner_h: u64)
```

<div class="ref-item" id="tui-engine-paint_with_scratch"><a class="ref-name" href="#tui-engine-paint_with_scratch">tui.engine.paint_with_scratch</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/surface.blood#L176" target="_blank" rel="noopener" title="tui.engine.paint_with_scratch on GitHub">pkg/tui/engine/surface.blood ↗</a></div>

```blood sig
pub fn paint_with_scratch(d: Decl, l: Laid, theme: tui.Theme, mut g: terminal.Grid, mut sc: PaintScratch)
```

Paints the whole declared frame into `g` using `sc` for any overlapping/unsorted `Input` spans:
root grid background, every non-overlay root node, then every layout overlay in order on top.
Clears the hardware cursor and clip stack first. Zero-alloc on warm frames once `sc` and
`g.pool` have reached capacity.

<div class="ref-item" id="tui-engine-put_range"><a class="ref-name" href="#tui-engine-put_range">tui.engine.put_range</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/scratch.blood#L145" target="_blank" rel="noopener" title="tui.engine.put_range on GitHub">pkg/tui/engine/scratch.blood ↗</a></div>

```blood sig
pub fn put_range(mut g: terminal.Grid, sx: i64, sy: i64, max_cols: u64, s: str, from: u64, to: u64, ts: terminal.Style) -> i64
```

Draws `s[from..to]` at signed `(sx, sy)` in at most `max_cols` cells and returns the signed
end column. A negative `sx` skips clusters (or `Wcwidth`/`NoZwj` pieces) until column zero.

<div class="ref-item" id="tui-engine-raw_to_term_style"><a class="ref-name" href="#tui-engine-raw_to_term_style">tui.engine.raw_to_term_style</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/packed.blood#L158" target="_blank" rel="noopener" title="tui.engine.raw_to_term_style on GitHub">pkg/tui/engine/packed.blood ↗</a></div>

```blood sig
pub fn raw_to_term_style(fg: u32, bg: u32, attr: u16) -> terminal.Style
```

<div class="ref-item" id="tui-engine-sync_collapsed_focus"><a class="ref-name" href="#tui-engine-sync_collapsed_focus">tui.engine.sync_collapsed_focus</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/focus.blood#L233" target="_blank" rel="noopener" title="tui.engine.sync_collapsed_focus on GitHub">pkg/tui/engine/focus.blood ↗</a></div>

```blood sig
pub fn sync_collapsed_focus(mut d: Decl, l: Laid)
```

Marks or clears `FOCUS_COLLAPSED` on every focusable node from its laid-out visible bounds
(visible content bounds for `Button` and `Input`, outer bounds otherwise, accounting for scroll
offsets and clipping ancestors). Zero heap allocations.

<div class="ref-item" id="tui-engine-tui_is_printable_ascii"><a class="ref-name" href="#tui-engine-tui_is_printable_ascii">tui.engine.tui_is_printable_ascii</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/metrics.blood#L159" target="_blank" rel="noopener" title="tui.engine.tui_is_printable_ascii on GitHub">pkg/tui/engine/metrics.blood ↗</a></div>

```blood sig
pub fn tui_is_printable_ascii(bytes: [u8], from: u64, to: u64) -> bool
```

Returns `true` when `from <= to <= bytes.len` and every byte in `bytes[from..to]` is
printable single-cell ASCII (`0x20..=0x7e`).

<div class="ref-item" id="tui-engine-tui_node_is_collapsed"><a class="ref-name" href="#tui-engine-tui_node_is_collapsed">tui.engine.tui_node_is_collapsed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/focus.blood#L98" target="_blank" rel="noopener" title="tui.engine.tui_node_is_collapsed on GitHub">pkg/tui/engine/focus.blood ↗</a></div>

```blood sig
pub fn tui_node_is_collapsed(d: Decl, l: Laid, node: u64) -> bool
```

Whether laid-out `node` has collapsed out of view (empty visible content bounds for `Button`
and `Input`, or empty visible outer bounds for other nodes). Zero heap allocations.

<div class="ref-item" id="tui-engine-tui_rich_text_span"><a class="ref-name" href="#tui-engine-tui_rich_text_span">tui.engine.tui_rich_text_span</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/metrics.blood#L192" target="_blank" rel="noopener" title="tui.engine.tui_rich_text_span on GitHub">pkg/tui/engine/metrics.blood ↗</a></div>

```blood sig
pub fn tui_rich_text_span(d: Decl, i: u64) -> (bool, u64, u64)
```

Returns `(contiguous, start, end)` covering all spans of `RichText` node `i` inside `d.text`.
Nodes built via `View.open_rich`/`View.span` are always contiguous.

<div class="ref-item" id="tui-engine-tui_scroll_content_w"><a class="ref-name" href="#tui-engine-tui_scroll_content_w">tui.engine.tui_scroll_content_w</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/hit.blood#L32" target="_blank" rel="noopener" title="tui.engine.tui_scroll_content_w on GitHub">pkg/tui/engine/hit.blood ↗</a></div>

```blood sig
pub fn tui_scroll_content_w(d: Decl, l: Laid, idx: u64, inner_w: u64, inner_h: u64) -> u64
```

Inner width of `Scroll` node `idx` excluding the active vertical scrollbar column when visible.

<div class="ref-item" id="tui-engine-tui_scroll_has_bar"><a class="ref-name" href="#tui-engine-tui_scroll_has_bar">tui.engine.tui_scroll_has_bar</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/hit.blood#L18" target="_blank" rel="noopener" title="tui.engine.tui_scroll_has_bar on GitHub">pkg/tui/engine/hit.blood ↗</a></div>

```blood sig
pub fn tui_scroll_has_bar(d: Decl, l: Laid, idx: u64, inner_w: u64, inner_h: u64) -> bool
```

Whether `Scroll` node `idx` renders an active vertical scrollbar on the rightmost column of its
`inner_w x inner_h` viewport (shared across painting, hit testing, and visible-bounds clipping).

<div class="ref-item" id="tui-engine-tui_viol_step"><a class="ref-name" href="#tui-engine-tui_viol_step">tui.engine.tui_viol_step</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/flex.blood#L151" target="_blank" rel="noopener" title="tui.engine.tui_viol_step on GitHub">pkg/tui/engine/flex.blood ↗</a></div>

```blood sig
pub fn tui_viol_step(pos: u64, neg: u64, pos_cap: u64, share_num: u64, min_num: u64, max_num: u64) -> (u64, u64, bool)
```

Advances unsigned positive/negative fill-violation totals for one unfrozen child without
signed overflow. Passing `pos_cap = rem_left * w_left + 1` strictly bounds the total negative
violation across all unfrozen siblings, so capping `pos` preserves the exact sign of `pos - neg`.

<div class="ref-item" id="tui-engine-unpack_border"><a class="ref-name" href="#tui-engine-unpack_border">tui.engine.unpack_border</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/packed.blood#L79" target="_blank" rel="noopener" title="tui.engine.unpack_border on GitHub">pkg/tui/engine/packed.blood ↗</a></div>

```blood sig
pub fn unpack_border(code: u8) -> tui.Border
```

<div class="ref-item" id="tui-filter_commands"><a class="ref-name" href="#tui-filter_commands">tui.filter_commands</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/commands.blood#L139" target="_blank" rel="noopener" title="tui.filter_commands on GitHub">pkg/tui/commands.blood ↗</a></div>

```blood sig
pub fn filter_commands(cmds: Vec<CommandSpec>, query: str, mut out: Vec<u64>)
```

Clears `out` and pushes matching command indices in descending score order (stable).

<div class="ref-item" id="tui-fuzzy_score"><a class="ref-name" href="#tui-fuzzy_score">tui.fuzzy_score</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/commands.blood#L74" target="_blank" rel="noopener" title="tui.fuzzy_score on GitHub">pkg/tui/commands.blood ↗</a></div>

```blood sig
pub fn fuzzy_score(query: str, target: str) -> Option<i64>
```

Case-insensitive Unicode-scalar subsequence score via `pkg/fuzzy`: higher is better; `None` when
`query` does not match.

<div class="ref-item" id="tui-golden_diff"><a class="ref-name" href="#tui-golden_diff">tui.golden_diff</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/harness.blood#L351" target="_blank" rel="noopener" title="tui.golden_diff on GitHub">pkg/tui/harness.blood ↗</a></div>

```blood sig
pub fn golden_diff(want: str, got: str) -> Option<str>
```

Compares two golden strings line by line; `None` when equal, else the first differing
1-based line number with both lines.

<div class="ref-item" id="tui-kit-card"><a class="ref-name" href="#tui-kit-card">tui.kit.card</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/kit/chrome.blood#L61" target="_blank" rel="noopener" title="tui.kit.card on GitHub">pkg/tui/kit/chrome.blood ↗</a></div>

```blood sig
pub fn card<Msg>(mut v: tui.View<Msg>, key: str, layout: tui.Box = tui.Box {}, body: (mut tui.View<Msg>) -> ())
```

Rounded raised card container.

<div class="ref-item" id="tui-kit-confirm_dialog"><a class="ref-name" href="#tui-kit-confirm_dialog">tui.kit.confirm_dialog</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/kit/dialog.blood#L59" target="_blank" rel="noopener" title="tui.kit.confirm_dialog on GitHub">pkg/tui/kit/dialog.blood ↗</a></div>

```blood sig
pub fn confirm_dialog<Msg>(mut v: tui.View<Msg>, key: str, title: str, prompt: str, move on_ok: Msg, move on_cancel: Msg, options: ConfirmOptions = ConfirmOptions {})
```

Confirmation overlay dialog with title, wrapped prompt, and Cancel + primary OK buttons.

<div class="ref-item" id="tui-kit-emit_title"><a class="ref-name" href="#tui-kit-emit_title">tui.kit.emit_title</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/kit/chrome.blood#L21" target="_blank" rel="noopener" title="tui.kit.emit_title on GitHub">pkg/tui/kit/chrome.blood ↗</a></div>

```blood sig
pub fn emit_title<Msg>(mut v: tui.View<Msg>, title: str)
```

Emits a bold title and horizontal divider when `title` is non-empty.

<div class="ref-item" id="tui-kit-key_hints"><a class="ref-name" href="#tui-kit-key_hints">tui.kit.key_hints</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/kit/chrome.blood#L80" target="_blank" rel="noopener" title="tui.kit.key_hints on GitHub">pkg/tui/kit/chrome.blood ↗</a></div>

```blood sig
pub fn key_hints<Msg>(mut v: tui.View<Msg>, key: str, hints: Vec<KeyHint>)
```

Single-row keybinding hints: bold accent key plus quiet label per hint.

<div class="ref-item" id="tui-kit-modal"><a class="ref-name" href="#tui-kit-modal">tui.kit.modal</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/kit/dialog.blood#L25" target="_blank" rel="noopener" title="tui.kit.modal on GitHub">pkg/tui/kit/dialog.blood ↗</a></div>

```blood sig
pub fn modal<Msg>(mut v: tui.View<Msg>, key: str, title: str, options: tui.Overlay = tui.Overlay {}, body: (mut tui.View<Msg>) -> ())
```

Focus-trapping overlay modal with optional bold title and divider.

<div class="ref-item" id="tui-kit-panel"><a class="ref-name" href="#tui-kit-panel">tui.kit.panel</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/kit/chrome.blood#L50" target="_blank" rel="noopener" title="tui.kit.panel on GitHub">pkg/tui/kit/chrome.blood ↗</a></div>

```blood sig
pub fn panel<Msg>(mut v: tui.View<Msg>, key: str, title: str, layout: tui.Box = tui.Box {}, body: (mut tui.View<Msg>) -> ())
```

Bordered content panel with optional bold title and divider.

<div class="ref-item" id="tui-kit-resolve_card_box"><a class="ref-name" href="#tui-kit-resolve_card_box">tui.kit.resolve_card_box</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/kit/chrome.blood#L40" target="_blank" rel="noopener" title="tui.kit.resolve_card_box on GitHub">pkg/tui/kit/chrome.blood ↗</a></div>

```blood sig
pub fn resolve_card_box(layout: tui.Box, th: tui.Theme) -> tui.Box
```

Applies `card` defaults (`background = th.raised`, `border = Rounded`,
`border_color = th.border`, `padding = Insets.x(1)`) when unset.

<div class="ref-item" id="tui-kit-resolve_modal_overlay"><a class="ref-name" href="#tui-kit-resolve_modal_overlay">tui.kit.resolve_modal_overlay</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/kit/dialog.blood#L15" target="_blank" rel="noopener" title="tui.kit.resolve_modal_overlay on GitHub">pkg/tui/kit/dialog.blood ↗</a></div>

```blood sig
pub fn resolve_modal_overlay(overlay: tui.Overlay, th: tui.Theme) -> tui.Overlay
```

Applies `modal` defaults (`background = th.overlay`, `border = Rounded`,
`border_color = th.border_focus`, `padding = Insets.x(1)`) when unset, matching
`resolve_card_box`.

<div class="ref-item" id="tui-kit-resolve_panel_box"><a class="ref-name" href="#tui-kit-resolve_panel_box">tui.kit.resolve_panel_box</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/kit/chrome.blood#L31" target="_blank" rel="noopener" title="tui.kit.resolve_panel_box on GitHub">pkg/tui/kit/chrome.blood ↗</a></div>

```blood sig
pub fn resolve_panel_box(layout: tui.Box, th: tui.Theme) -> tui.Box
```

Applies `panel` defaults (`background = th.base`, `border_color = th.border`,
`padding = Insets.x(1)`) when unset, matching `resolve_card_box`.

<div class="ref-item" id="tui-kit-spinner_glyph"><a class="ref-name" href="#tui-kit-spinner_glyph">tui.kit.spinner_glyph</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/kit/feedback.blood#L33" target="_blank" rel="noopener" title="tui.kit.spinner_glyph on GitHub">pkg/tui/kit/feedback.blood ↗</a></div>

```blood sig
pub fn spinner_glyph(frame: u64, style: SpinnerStyle = SpinnerStyle.Braille) -> str
```

Returns the spinner frame glyph for `frame`: 10 Braille or 4 ASCII frames.

<div class="ref-item" id="tui-kit-status_bar"><a class="ref-name" href="#tui-kit-status_bar">tui.kit.status_bar</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/kit/chrome.blood#L70" target="_blank" rel="noopener" title="tui.kit.status_bar on GitHub">pkg/tui/kit/chrome.blood ↗</a></div>

```blood sig
pub fn status_bar<Msg>(mut v: tui.View<Msg>, key: str, left: str, right: str)
```

Single-row status bar with bold left text and quiet right text.

<div class="ref-item" id="tui-kit-table_cell"><a class="ref-name" href="#tui-kit-table_cell">tui.kit.table_cell</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/kit/table.blood#L275" target="_blank" rel="noopener" title="tui.kit.table_cell on GitHub">pkg/tui/kit/table.blood ↗</a></div>

```blood sig
pub fn table_cell<Msg>(mut v: tui.View<Msg>, text: str, col: TableCol, foreground: tui.Color, attributes: u16)
```

Emits one aligned table cell sized to `col.width`. `Sizing.Hug` is sized per row; call
`table_resolve_widths` (or `table_resolve_widths_with`) first to align `Hug` body cells with
the header and sibling rows.

<div class="ref-item" id="tui-kit-table_header"><a class="ref-name" href="#tui-kit-table_header">tui.kit.table_header</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/kit/table.blood#L233" target="_blank" rel="noopener" title="tui.kit.table_header on GitHub">pkg/tui/kit/table.blood ↗</a></div>

```blood sig
pub fn table_header<Msg>(mut v: tui.View<Msg>, key: str, cols: Vec<TableCol>, st: TableState, gap: u8)
```

Emits the header `Row` (raised background, bold labels, non-shrinking arrow on the active sort
column so narrow columns stay distinct). `Sizing.Hug` is sized per row; call
`table_resolve_widths` (or `table_resolve_widths_with`) first to align `Hug` headers with body
cells.

<div class="ref-item" id="tui-kit-table_resolve_widths"><a class="ref-name" href="#tui-kit-table_resolve_widths">tui.kit.table_resolve_widths</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/kit/table.blood#L225" target="_blank" rel="noopener" title="tui.kit.table_resolve_widths on GitHub">pkg/tui/kit/table.blood ↗</a></div>

```blood sig
pub fn table_resolve_widths(cols: Vec<TableCol>, rows: Vec<Vec<str>>, st: TableState) -> Vec<TableCol>
```

Resolves every `Sizing.Hug` column in `cols` into `Sizing.fixed` under
`ui.tokens.WidthMethod.Unicode`; see `table_resolve_widths_with` to pass a view's width method.

<div class="ref-item" id="tui-kit-table_resolve_widths_with"><a class="ref-name" href="#tui-kit-table_resolve_widths_with">tui.kit.table_resolve_widths_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/kit/table.blood#L180" target="_blank" rel="noopener" title="tui.kit.table_resolve_widths_with on GitHub">pkg/tui/kit/table.blood ↗</a></div>

```blood sig
pub fn table_resolve_widths_with(cols: Vec<TableCol>, rows: Vec<Vec<str>>, st: TableState, method: ui.tokens.WidthMethod) -> Vec<TableCol>
```

Resolves every `Sizing.Hug` column in `cols` into `Sizing.fixed` covering the widest
single-line header (including the active sort arrow for `st`) and body cell in `rows`, measured
with `method` (pass `v.width_method` to match a `View`). Explicit `Fixed`, `Fill`, and `Percent`
column widths are returned unchanged.

<div class="ref-item" id="tui-kit-table_row"><a class="ref-name" href="#tui-kit-table_row">tui.kit.table_row</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/kit/table.blood#L264" target="_blank" rel="noopener" title="tui.kit.table_row on GitHub">pkg/tui/kit/table.blood ↗</a></div>

```blood sig
pub fn table_row<Msg>(mut v: tui.View<Msg>, row_idx: u64, selected: bool, gap: u8, body: (mut tui.View<Msg>) -> ())
```

Declares a selectable table row with index scope and trailing-brace body.

<div class="ref-item" id="tui-kit-tabs"><a class="ref-name" href="#tui-kit-tabs">tui.kit.tabs</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/kit/chrome.blood#L98" target="_blank" rel="noopener" title="tui.kit.tabs on GitHub">pkg/tui/kit/chrome.blood ↗</a></div>

```blood sig
pub fn tabs<Msg>(mut v: tui.View<Msg>, key: str, items: Vec<TabItem>, active: u64)
```

Single-row tab strip with the active tab highlighted.

<div class="ref-item" id="tui-kit-toast"><a class="ref-name" href="#tui-kit-toast">tui.kit.toast</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/kit/feedback.blood#L41" target="_blank" rel="noopener" title="tui.kit.toast on GitHub">pkg/tui/kit/feedback.blood ↗</a></div>

```blood sig
pub fn toast<Msg>(mut v: tui.View<Msg>, key: str, kind: ToastKind, msg: str)
```

Compact one-row toast notification colored by `ToastKind` on the raised surface.

<div class="ref-item" id="tui-lint_layout"><a class="ref-name" href="#tui-lint_layout">tui.lint_layout</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/harness.blood#L339" target="_blank" rel="noopener" title="tui.lint_layout on GitHub">pkg/tui/harness.blood ↗</a></div>

```blood sig
pub fn lint_layout(d: tui.engine.Decl, l: tui.engine.Laid) -> Vec<LayoutIssue>
```

Checks a laid-out frame for out-of-viewport rects, invalid inner areas, consecutive overlapping
siblings and collapsed focusable targets (cheap subset of `audit_frame`).

<div class="ref-item" id="tui-matches_chord"><a class="ref-name" href="#tui-matches_chord">tui.matches_chord</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/commands.blood#L32" target="_blank" rel="noopener" title="tui.matches_chord on GitHub">pkg/tui/commands.blood ↗</a></div>

```blood sig
pub fn matches_chord(c: KeyChord, ev: terminal.Event) -> bool
```

Whether `ev` is a press/repeat matching chord `c` (release events never match). Lock bits
(CapsLock/NumLock) are ignored. For unmodified ASCII letters (`c.mods == 0`), matching is
case-sensitive on `code` so legacy unmodified `'K'` stays distinct from `'k'`, while
`chord('K', 0)` also matches Kitty `Shift+K` and `chord('k', MOD_SHIFT)` also matches legacy
unmodified `'K'`. Other modifier chords match ASCII letters case-insensitively and fall back to
`ev.key` under `Ctrl`/`Alt`.

<div class="ref-item" id="tui-node_visible_rect"><a class="ref-name" href="#tui-node_visible_rect">tui.node_visible_rect</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/surface.blood#L270" target="_blank" rel="noopener" title="tui.node_visible_rect on GitHub">pkg/tui/engine/surface.blood ↗</a></div>

```blood sig
pub fn node_visible_rect(d: tui.engine.Decl, l: tui.engine.Laid, node: u64) -> ui.tokens.Area
```

Returns the visible grid rectangle of `node` after applying scroll offsets and ancestor clips.

<div class="ref-item" id="tui-open_host"><a class="ref-name" href="#tui-open_host">tui.open_host</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/host.blood#L560" target="_blank" rel="noopener" title="tui.open_host on GitHub">pkg/tui/engine/host.blood ↗</a></div>

```blood sig
pub fn open_host(config: RunConfig) -> terminal.Host needs { terminal.HostSys, std.os.Libc, std.os.ExitCleanup }
```

Opens the terminal host described by `config`.

<div class="ref-item" id="tui-paint_canvas"><a class="ref-name" href="#tui-paint_canvas">tui.paint_canvas</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/surface.blood#L321" target="_blank" rel="noopener" title="tui.paint_canvas on GitHub">pkg/tui/engine/surface.blood ↗</a></div>

```blood sig
pub fn paint_canvas(d: tui.engine.Decl, l: tui.engine.Laid, target: Id, mut g: terminal.Grid, draw: (ui.tokens.Area, mut terminal.Grid) -> ())
```

Invokes `draw` for canvas `target` when visible, bracketing `g` with its clipped inner area.

<div class="ref-item" id="tui-paint_each_canvas"><a class="ref-name" href="#tui-paint_each_canvas">tui.paint_each_canvas</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/surface.blood#L332" target="_blank" rel="noopener" title="tui.paint_each_canvas on GitHub">pkg/tui/engine/surface.blood ↗</a></div>

```blood sig
pub fn paint_each_canvas(d: tui.engine.Decl, l: tui.engine.Laid, mut g: terminal.Grid, draw: (tui.engine.CanvasSlot, ui.tokens.Area, mut terminal.Grid) -> ())
```

Invokes `draw` once for each active, visible declared canvas, bracketing each call with
`terminal.push_clip` / `terminal.pop_clip` for that canvas's translated visible inner area.

<div class="ref-item" id="tui-run"><a class="ref-name" href="#tui-run">tui.run</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/settle.blood#L782" target="_blank" rel="noopener" title="tui.run on GitHub">pkg/tui/engine/settle.blood ↗</a></div>

```blood sig
pub fn run<S: std.Storable, Msg: std.Portable + std.Clone + std.Storable>(mut rt: Runtime<Msg>, mut state: S, config: RunConfig, wch: terminal.WakeChannel, rx_ch: std.sync.Channel<Msg>, draw: |mut S, mut View<Msg>| -> (), on: |mut S, move Msg| -> Action, on_event: |mut S, terminal.Event, [u8]| -> Action) -> i32 needs { terminal.HostSys, terminal.TermWakeCtlSys, std.os.Libc, std.os.ExitCleanup }
```

Runs the terminal event loop on `rt` until quit or terminal loss, draining messages from
`rx_ch` and input from the terminal. `state` is borrowed mutably so the caller keeps the final
state after exit. `draw` declares the frame directly into `mut View<Msg>` (and may be invoked
multiple times per frame and between batched events while settling focus/hover), `on` updates
`state` from routed widget messages or `rx_ch`, and `on_event` receives decoded events that
produced no widget message (with `rx` borrowed uncompacted so `Event.Paste` spans stay valid).
Returning `Action.None` for Ctrl-C exits cleanly through `terminal.Host.close`. Clears pending
frame-flush state before closing its host; create a fresh `Runtime` for any subsequent `run`
call or replacement `Host`.

<div class="ref-item" id="tui-text_input"><a class="ref-name" href="#tui-text_input">tui.text_input</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/input.blood#L803" target="_blank" rel="noopener" title="tui.text_input on GitHub">pkg/tui/input.blood ↗</a></div>

```blood sig
pub fn text_input<Msg>(mut v: View<Msg>, key: str, mut state: TextInputState, placeholder: str, options: TextInputOptions = TextInputOptions {})
```

Declares a text input box styled and sized by `options`.
If `v.width_method` differs from `state.width_method` and `sync_scroll` ran previously, scroll
offsets are recomputed once under `v.width_method` so scroll and caret agree on the first frame.
Read `v.last_id()` (or `v.child_id(key)`) when you need its identity.

<div class="ref-item" id="tui-text_input_themed"><a class="ref-name" href="#tui-text_input_themed">tui.text_input_themed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/input.blood#L809" target="_blank" rel="noopener" title="tui.text_input_themed on GitHub">pkg/tui/input.blood ↗</a></div>

```blood sig
pub fn text_input_themed<Msg>(mut v: View<Msg>, key: str, mut state: TextInputState, placeholder: str, options: TextInputOptions = TextInputOptions {})
```

Declares a themed text input box for `state`, showing `placeholder` when empty.
Unset colors default to the active `v.theme`.

<div class="ref-item" id="tui-to_term_style"><a class="ref-name" href="#tui-to_term_style">tui.to_term_style</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/color.blood#L86" target="_blank" rel="noopener" title="tui.to_term_style on GitHub">pkg/tui/color.blood ↗</a></div>

```blood sig
pub fn to_term_style(foreground: Color, background: Color, attributes: u16) -> terminal.Style
```

Converts `(foreground, background, attributes)` into a `terminal.Style`
(`attributes` holds `ui.tokens.ATTR_*` bits).


## Constants

<div class="ref-item" id="tui-COLOR_DEFAULT"><a class="ref-name" href="#tui-COLOR_DEFAULT">tui.COLOR_DEFAULT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/color.blood#L13" target="_blank" rel="noopener" title="tui.COLOR_DEFAULT on GitHub">pkg/tui/color.blood ↗</a></div>

```blood sig
pub const COLOR_DEFAULT: Color
```

Sentinel default / inherited terminal color (`Color { raw: 0 }`).

<div class="ref-item" id="tui-engine-ALIGN_CENTER"><a class="ref-name" href="#tui-engine-ALIGN_CENTER">tui.engine.ALIGN_CENTER</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/packed.blood#L31" target="_blank" rel="noopener" title="tui.engine.ALIGN_CENTER on GitHub">pkg/tui/engine/packed.blood ↗</a></div>

```blood sig
pub const ALIGN_CENTER: u8
```

<div class="ref-item" id="tui-engine-ALIGN_END"><a class="ref-name" href="#tui-engine-ALIGN_END">tui.engine.ALIGN_END</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/packed.blood#L32" target="_blank" rel="noopener" title="tui.engine.ALIGN_END on GitHub">pkg/tui/engine/packed.blood ↗</a></div>

```blood sig
pub const ALIGN_END: u8
```

<div class="ref-item" id="tui-engine-ALIGN_START"><a class="ref-name" href="#tui-engine-ALIGN_START">tui.engine.ALIGN_START</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/packed.blood#L30" target="_blank" rel="noopener" title="tui.engine.ALIGN_START on GitHub">pkg/tui/engine/packed.blood ↗</a></div>

```blood sig
pub const ALIGN_START: u8
```

<div class="ref-item" id="tui-engine-ALIGN_STRETCH"><a class="ref-name" href="#tui-engine-ALIGN_STRETCH">tui.engine.ALIGN_STRETCH</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/packed.blood#L29" target="_blank" rel="noopener" title="tui.engine.ALIGN_STRETCH on GitHub">pkg/tui/engine/packed.blood ↗</a></div>

```blood sig
pub const ALIGN_STRETCH: u8
```

Cross-axis alignment packed into the low nibble (`0..3`) of `TuiStyle.align`.

<div class="ref-item" id="tui-engine-BORDER_DOUBLE"><a class="ref-name" href="#tui-engine-BORDER_DOUBLE">tui.engine.BORDER_DOUBLE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/packed.blood#L10" target="_blank" rel="noopener" title="tui.engine.BORDER_DOUBLE on GitHub">pkg/tui/engine/packed.blood ↗</a></div>

```blood sig
pub const BORDER_DOUBLE: u8
```

<div class="ref-item" id="tui-engine-BORDER_LEFT_THICK"><a class="ref-name" href="#tui-engine-BORDER_LEFT_THICK">tui.engine.BORDER_LEFT_THICK</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/packed.blood#L12" target="_blank" rel="noopener" title="tui.engine.BORDER_LEFT_THICK on GitHub">pkg/tui/engine/packed.blood ↗</a></div>

```blood sig
pub const BORDER_LEFT_THICK: u8
```

<div class="ref-item" id="tui-engine-BORDER_LEFT_THIN"><a class="ref-name" href="#tui-engine-BORDER_LEFT_THIN">tui.engine.BORDER_LEFT_THIN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/packed.blood#L13" target="_blank" rel="noopener" title="tui.engine.BORDER_LEFT_THIN on GitHub">pkg/tui/engine/packed.blood ↗</a></div>

```blood sig
pub const BORDER_LEFT_THIN: u8
```

<div class="ref-item" id="tui-engine-BORDER_NONE"><a class="ref-name" href="#tui-engine-BORDER_NONE">tui.engine.BORDER_NONE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/packed.blood#L7" target="_blank" rel="noopener" title="tui.engine.BORDER_NONE on GitHub">pkg/tui/engine/packed.blood ↗</a></div>

```blood sig
pub const BORDER_NONE: u8
```

Border glyph discriminant bytes stored in `TuiStyle.border`.

<div class="ref-item" id="tui-engine-BORDER_ROUNDED"><a class="ref-name" href="#tui-engine-BORDER_ROUNDED">tui.engine.BORDER_ROUNDED</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/packed.blood#L9" target="_blank" rel="noopener" title="tui.engine.BORDER_ROUNDED on GitHub">pkg/tui/engine/packed.blood ↗</a></div>

```blood sig
pub const BORDER_ROUNDED: u8
```

<div class="ref-item" id="tui-engine-BORDER_SINGLE"><a class="ref-name" href="#tui-engine-BORDER_SINGLE">tui.engine.BORDER_SINGLE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/packed.blood#L8" target="_blank" rel="noopener" title="tui.engine.BORDER_SINGLE on GitHub">pkg/tui/engine/packed.blood ↗</a></div>

```blood sig
pub const BORDER_SINGLE: u8
```

<div class="ref-item" id="tui-engine-BORDER_SPLIT_THICK"><a class="ref-name" href="#tui-engine-BORDER_SPLIT_THICK">tui.engine.BORDER_SPLIT_THICK</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/packed.blood#L14" target="_blank" rel="noopener" title="tui.engine.BORDER_SPLIT_THICK on GitHub">pkg/tui/engine/packed.blood ↗</a></div>

```blood sig
pub const BORDER_SPLIT_THICK: u8
```

<div class="ref-item" id="tui-engine-BORDER_THICK"><a class="ref-name" href="#tui-engine-BORDER_THICK">tui.engine.BORDER_THICK</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/packed.blood#L11" target="_blank" rel="noopener" title="tui.engine.BORDER_THICK on GitHub">pkg/tui/engine/packed.blood ↗</a></div>

```blood sig
pub const BORDER_THICK: u8
```

<div class="ref-item" id="tui-engine-BORDER_TOP_THIN"><a class="ref-name" href="#tui-engine-BORDER_TOP_THIN">tui.engine.BORDER_TOP_THIN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/packed.blood#L15" target="_blank" rel="noopener" title="tui.engine.BORDER_TOP_THIN on GitHub">pkg/tui/engine/packed.blood ↗</a></div>

```blood sig
pub const BORDER_TOP_THIN: u8
```

<div class="ref-item" id="tui-engine-FOCUS_ACTIVE"><a class="ref-name" href="#tui-engine-FOCUS_ACTIVE">tui.engine.FOCUS_ACTIVE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/slab.blood#L17" target="_blank" rel="noopener" title="tui.engine.FOCUS_ACTIVE on GitHub">pkg/tui/engine/slab.blood ↗</a></div>

```blood sig
pub const FOCUS_ACTIVE: u8
```

<div class="ref-item" id="tui-engine-FOCUS_CAN"><a class="ref-name" href="#tui-engine-FOCUS_CAN">tui.engine.FOCUS_CAN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/slab.blood#L13" target="_blank" rel="noopener" title="tui.engine.FOCUS_CAN on GitHub">pkg/tui/engine/slab.blood ↗</a></div>

```blood sig
pub const FOCUS_CAN: u8
```

Per-node focus and interaction bitflags stored in `Decl.focus_flags`.

<div class="ref-item" id="tui-engine-FOCUS_COLLAPSED"><a class="ref-name" href="#tui-engine-FOCUS_COLLAPSED">tui.engine.FOCUS_COLLAPSED</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/slab.blood#L20" target="_blank" rel="noopener" title="tui.engine.FOCUS_COLLAPSED on GitHub">pkg/tui/engine/slab.blood ↗</a></div>

```blood sig
pub const FOCUS_COLLAPSED: u8
```

<div class="ref-item" id="tui-engine-FOCUS_DISABLED"><a class="ref-name" href="#tui-engine-FOCUS_DISABLED">tui.engine.FOCUS_DISABLED</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/slab.blood#L14" target="_blank" rel="noopener" title="tui.engine.FOCUS_DISABLED on GitHub">pkg/tui/engine/slab.blood ↗</a></div>

```blood sig
pub const FOCUS_DISABLED: u8
```

<div class="ref-item" id="tui-engine-FOCUS_HOVERED"><a class="ref-name" href="#tui-engine-FOCUS_HOVERED">tui.engine.FOCUS_HOVERED</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/slab.blood#L16" target="_blank" rel="noopener" title="tui.engine.FOCUS_HOVERED on GitHub">pkg/tui/engine/slab.blood ↗</a></div>

```blood sig
pub const FOCUS_HOVERED: u8
```

<div class="ref-item" id="tui-engine-FOCUS_PRIMARY"><a class="ref-name" href="#tui-engine-FOCUS_PRIMARY">tui.engine.FOCUS_PRIMARY</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/slab.blood#L19" target="_blank" rel="noopener" title="tui.engine.FOCUS_PRIMARY on GitHub">pkg/tui/engine/slab.blood ↗</a></div>

```blood sig
pub const FOCUS_PRIMARY: u8
```

<div class="ref-item" id="tui-engine-FOCUS_SELECTED"><a class="ref-name" href="#tui-engine-FOCUS_SELECTED">tui.engine.FOCUS_SELECTED</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/slab.blood#L15" target="_blank" rel="noopener" title="tui.engine.FOCUS_SELECTED on GitHub">pkg/tui/engine/slab.blood ↗</a></div>

```blood sig
pub const FOCUS_SELECTED: u8
```

<div class="ref-item" id="tui-engine-FOCUS_TRAP"><a class="ref-name" href="#tui-engine-FOCUS_TRAP">tui.engine.FOCUS_TRAP</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/slab.blood#L18" target="_blank" rel="noopener" title="tui.engine.FOCUS_TRAP on GitHub">pkg/tui/engine/slab.blood ↗</a></div>

```blood sig
pub const FOCUS_TRAP: u8
```

<div class="ref-item" id="tui-engine-JUSTIFY_AROUND"><a class="ref-name" href="#tui-engine-JUSTIFY_AROUND">tui.engine.JUSTIFY_AROUND</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/packed.blood#L39" target="_blank" rel="noopener" title="tui.engine.JUSTIFY_AROUND on GitHub">pkg/tui/engine/packed.blood ↗</a></div>

```blood sig
pub const JUSTIFY_AROUND: u8
```

<div class="ref-item" id="tui-engine-JUSTIFY_BETWEEN"><a class="ref-name" href="#tui-engine-JUSTIFY_BETWEEN">tui.engine.JUSTIFY_BETWEEN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/packed.blood#L38" target="_blank" rel="noopener" title="tui.engine.JUSTIFY_BETWEEN on GitHub">pkg/tui/engine/packed.blood ↗</a></div>

```blood sig
pub const JUSTIFY_BETWEEN: u8
```

<div class="ref-item" id="tui-engine-JUSTIFY_CENTER"><a class="ref-name" href="#tui-engine-JUSTIFY_CENTER">tui.engine.JUSTIFY_CENTER</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/packed.blood#L36" target="_blank" rel="noopener" title="tui.engine.JUSTIFY_CENTER on GitHub">pkg/tui/engine/packed.blood ↗</a></div>

```blood sig
pub const JUSTIFY_CENTER: u8
```

<div class="ref-item" id="tui-engine-JUSTIFY_END"><a class="ref-name" href="#tui-engine-JUSTIFY_END">tui.engine.JUSTIFY_END</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/packed.blood#L37" target="_blank" rel="noopener" title="tui.engine.JUSTIFY_END on GitHub">pkg/tui/engine/packed.blood ↗</a></div>

```blood sig
pub const JUSTIFY_END: u8
```

<div class="ref-item" id="tui-engine-JUSTIFY_START"><a class="ref-name" href="#tui-engine-JUSTIFY_START">tui.engine.JUSTIFY_START</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/packed.blood#L35" target="_blank" rel="noopener" title="tui.engine.JUSTIFY_START on GitHub">pkg/tui/engine/packed.blood ↗</a></div>

```blood sig
pub const JUSTIFY_START: u8
```

Main-axis justification packed into the high nibble (`0..4 << 4`) of `TuiStyle.align`.

<div class="ref-item" id="tui-engine-KEY_EXTRA_MODS"><a class="ref-name" href="#tui-engine-KEY_EXTRA_MODS">tui.engine.KEY_EXTRA_MODS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/packed.blood#L26" target="_blank" rel="noopener" title="tui.engine.KEY_EXTRA_MODS on GitHub">pkg/tui/engine/packed.blood ↗</a></div>

```blood sig
pub const KEY_EXTRA_MODS: u8
```

<div class="ref-item" id="tui-engine-KEY_MOD_MASK"><a class="ref-name" href="#tui-engine-KEY_MOD_MASK">tui.engine.KEY_MOD_MASK</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/packed.blood#L25" target="_blank" rel="noopener" title="tui.engine.KEY_MOD_MASK on GitHub">pkg/tui/engine/packed.blood ↗</a></div>

```blood sig
pub const KEY_MOD_MASK: u8
```

Full non-lock Kitty modifier mask (ignores CapsLock 64 / NumLock 128).

<div class="ref-item" id="tui-engine-MAX_TREE_DEPTH"><a class="ref-name" href="#tui-engine-MAX_TREE_DEPTH">tui.engine.MAX_TREE_DEPTH</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/slab.blood#L23" target="_blank" rel="noopener" title="tui.engine.MAX_TREE_DEPTH on GitHub">pkg/tui/engine/slab.blood ↗</a></div>

```blood sig
pub const MAX_TREE_DEPTH: u64
```

Maximum tree depth walked by layout, hit testing, painting, and focus traversal.

<div class="ref-item" id="tui-engine-NO_MSG"><a class="ref-name" href="#tui-engine-NO_MSG">tui.engine.NO_MSG</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/slab.blood#L10" target="_blank" rel="noopener" title="tui.engine.NO_MSG on GitHub">pkg/tui/engine/slab.blood ↗</a></div>

```blood sig
pub const NO_MSG: i32
```

Sentinel index when a node has no attached message.

<div class="ref-item" id="tui-engine-NO_NODE"><a class="ref-name" href="#tui-engine-NO_NODE">tui.engine.NO_NODE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/slab.blood#L7" target="_blank" rel="noopener" title="tui.engine.NO_NODE on GitHub">pkg/tui/engine/slab.blood ↗</a></div>

```blood sig
pub const NO_NODE: u32
```

Sentinel index for a missing parent, child, or sibling (`u32.MAX`).

<div class="ref-item" id="tui-engine-OVERLAY_ABS"><a class="ref-name" href="#tui-engine-OVERLAY_ABS">tui.engine.OVERLAY_ABS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/packed.blood#L22" target="_blank" rel="noopener" title="tui.engine.OVERLAY_ABS on GitHub">pkg/tui/engine/packed.blood ↗</a></div>

```blood sig
pub const OVERLAY_ABS: u8
```

<div class="ref-item" id="tui-engine-OVERLAY_CENTER"><a class="ref-name" href="#tui-engine-OVERLAY_CENTER">tui.engine.OVERLAY_CENTER</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/packed.blood#L18" target="_blank" rel="noopener" title="tui.engine.OVERLAY_CENTER on GitHub">pkg/tui/engine/packed.blood ↗</a></div>

```blood sig
pub const OVERLAY_CENTER: u8
```

Overlay anchor discriminant bytes stored in `OverlaySlot.anchor`.

<div class="ref-item" id="tui-engine-OVERLAY_RIGHT"><a class="ref-name" href="#tui-engine-OVERLAY_RIGHT">tui.engine.OVERLAY_RIGHT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/packed.blood#L21" target="_blank" rel="noopener" title="tui.engine.OVERLAY_RIGHT on GitHub">pkg/tui/engine/packed.blood ↗</a></div>

```blood sig
pub const OVERLAY_RIGHT: u8
```

<div class="ref-item" id="tui-engine-OVERLAY_TOP_CENTER"><a class="ref-name" href="#tui-engine-OVERLAY_TOP_CENTER">tui.engine.OVERLAY_TOP_CENTER</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/packed.blood#L19" target="_blank" rel="noopener" title="tui.engine.OVERLAY_TOP_CENTER on GitHub">pkg/tui/engine/packed.blood ↗</a></div>

```blood sig
pub const OVERLAY_TOP_CENTER: u8
```

<div class="ref-item" id="tui-engine-OVERLAY_TOP_RIGHT"><a class="ref-name" href="#tui-engine-OVERLAY_TOP_RIGHT">tui.engine.OVERLAY_TOP_RIGHT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/packed.blood#L20" target="_blank" rel="noopener" title="tui.engine.OVERLAY_TOP_RIGHT on GitHub">pkg/tui/engine/packed.blood ↗</a></div>

```blood sig
pub const OVERLAY_TOP_RIGHT: u8
```

<div class="ref-item" id="tui-engine-SFLAG_BACKDROP"><a class="ref-name" href="#tui-engine-SFLAG_BACKDROP">tui.engine.SFLAG_BACKDROP</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/packed.blood#L45" target="_blank" rel="noopener" title="tui.engine.SFLAG_BACKDROP on GitHub">pkg/tui/engine/packed.blood ↗</a></div>

```blood sig
pub const SFLAG_BACKDROP: u8
```

<div class="ref-item" id="tui-engine-SFLAG_CLIP"><a class="ref-name" href="#tui-engine-SFLAG_CLIP">tui.engine.SFLAG_CLIP</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/packed.blood#L43" target="_blank" rel="noopener" title="tui.engine.SFLAG_CLIP on GitHub">pkg/tui/engine/packed.blood ↗</a></div>

```blood sig
pub const SFLAG_CLIP: u8
```

<div class="ref-item" id="tui-engine-SFLAG_CUT_LEFT"><a class="ref-name" href="#tui-engine-SFLAG_CUT_LEFT">tui.engine.SFLAG_CUT_LEFT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/packed.blood#L46" target="_blank" rel="noopener" title="tui.engine.SFLAG_CUT_LEFT on GitHub">pkg/tui/engine/packed.blood ↗</a></div>

```blood sig
pub const SFLAG_CUT_LEFT: u8
```

<div class="ref-item" id="tui-engine-SFLAG_CUT_MIDDLE"><a class="ref-name" href="#tui-engine-SFLAG_CUT_MIDDLE">tui.engine.SFLAG_CUT_MIDDLE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/packed.blood#L47" target="_blank" rel="noopener" title="tui.engine.SFLAG_CUT_MIDDLE on GitHub">pkg/tui/engine/packed.blood ↗</a></div>

```blood sig
pub const SFLAG_CUT_MIDDLE: u8
```

<div class="ref-item" id="tui-engine-SFLAG_OVERLAY"><a class="ref-name" href="#tui-engine-SFLAG_OVERLAY">tui.engine.SFLAG_OVERLAY</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/packed.blood#L44" target="_blank" rel="noopener" title="tui.engine.SFLAG_OVERLAY on GitHub">pkg/tui/engine/packed.blood ↗</a></div>

```blood sig
pub const SFLAG_OVERLAY: u8
```

<div class="ref-item" id="tui-engine-SFLAG_TEXT_CENTER"><a class="ref-name" href="#tui-engine-SFLAG_TEXT_CENTER">tui.engine.SFLAG_TEXT_CENTER</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/packed.blood#L48" target="_blank" rel="noopener" title="tui.engine.SFLAG_TEXT_CENTER on GitHub">pkg/tui/engine/packed.blood ↗</a></div>

```blood sig
pub const SFLAG_TEXT_CENTER: u8
```

<div class="ref-item" id="tui-engine-SFLAG_TEXT_RIGHT"><a class="ref-name" href="#tui-engine-SFLAG_TEXT_RIGHT">tui.engine.SFLAG_TEXT_RIGHT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/packed.blood#L49" target="_blank" rel="noopener" title="tui.engine.SFLAG_TEXT_RIGHT on GitHub">pkg/tui/engine/packed.blood ↗</a></div>

```blood sig
pub const SFLAG_TEXT_RIGHT: u8
```

<div class="ref-item" id="tui-engine-SFLAG_WRAP"><a class="ref-name" href="#tui-engine-SFLAG_WRAP">tui.engine.SFLAG_WRAP</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/packed.blood#L42" target="_blank" rel="noopener" title="tui.engine.SFLAG_WRAP on GitHub">pkg/tui/engine/packed.blood ↗</a></div>

```blood sig
pub const SFLAG_WRAP: u8
```

Style behavior flags stored in `TuiStyle.flags`.

<div class="ref-item" id="tui-NO_ID"><a class="ref-name" href="#tui-NO_ID">tui.NO_ID</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/id.blood#L11" target="_blank" rel="noopener" title="tui.NO_ID on GitHub">pkg/tui/id.blood ↗</a></div>

```blood sig
pub const NO_ID: Id
```

Unkeyed sentinel identity (`Id { bits: 0 }`).

<div class="ref-item" id="tui-RENDER_PASSES"><a class="ref-name" href="#tui-RENDER_PASSES">tui.RENDER_PASSES</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/settle.blood#L217" target="_blank" rel="noopener" title="tui.RENDER_PASSES on GitHub">pkg/tui/engine/settle.blood ↗</a></div>

```blood sig
pub const RENDER_PASSES: u8
```

Bounded settling pass cap for chained focus/hover layout updates (e.g. focus moves a widget
under a stationary pointer, requiring a third pass to rebuild its hovered label and messages).

<div class="ref-item" id="tui-ROOT_ID"><a class="ref-name" href="#tui-ROOT_ID">tui.ROOT_ID</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/id.blood#L14" target="_blank" rel="noopener" title="tui.ROOT_ID on GitHub">pkg/tui/id.blood ↗</a></div>

```blood sig
pub const ROOT_ID: Id
```

Root basis for hierarchical component keys.


## Trait implementations

<p class="ref-impls"><code id="tui-Default_for_Box">std.Default for tui.Box</code> <code id="tui-Default_for_ButtonOptions">std.Default for tui.ButtonOptions</code> <code id="tui-Default_for_CanvasOptions">std.Default for tui.CanvasOptions</code> <code id="tui-Default_for_Color">std.Default for tui.Color</code> <code id="tui-Default_for_DividerOptions">std.Default for tui.DividerOptions</code> <code id="tui-Default_for_Id">std.Default for tui.Id</code> <code id="tui-Default_for_InputOptions">std.Default for tui.InputOptions</code> <code id="tui-Default_for_Insets">std.Default for tui.Insets</code> <code id="tui-Default_for_Overlay">std.Default for tui.Overlay</code> <code id="tui-Default_for_ProgressOptions">std.Default for tui.ProgressOptions</code> <code id="tui-Default_for_Scroll">std.Default for tui.Scroll</code> <code id="tui-Default_for_Style">std.Default for tui.Style</code> <code id="tui-Default_for_TextInputOptions">std.Default for tui.TextInputOptions</code> <code id="tui-Default_for_TextOptions">std.Default for tui.TextOptions</code> <code id="tui-engine-Eq_for_CanvasSlot">std.Eq for tui.engine.CanvasSlot</code> <code id="tui-engine-Eq_for_Hit">std.Eq for tui.engine.Hit</code> <code id="tui-engine-Eq_for_InputSlot">std.Eq for tui.engine.InputSlot</code> <code id="tui-engine-Eq_for_NodeKind">std.Eq for tui.engine.NodeKind</code> <code id="tui-engine-Eq_for_OverlaySlot">std.Eq for tui.engine.OverlaySlot</code> <code id="tui-engine-Eq_for_RichSpan">std.Eq for tui.engine.RichSpan</code> <code id="tui-engine-Eq_for_ScrollSlot">std.Eq for tui.engine.ScrollSlot</code> <code id="tui-engine-Eq_for_TuiStyle">std.Eq for tui.engine.TuiStyle</code> <code id="tui-engine-Show_for_CanvasSlot">std.Show for tui.engine.CanvasSlot</code> <code id="tui-engine-Show_for_Hit">std.Show for tui.engine.Hit</code> <code id="tui-engine-Show_for_InputSlot">std.Show for tui.engine.InputSlot</code> <code id="tui-engine-Show_for_NodeKind">std.Show for tui.engine.NodeKind</code> <code id="tui-engine-Show_for_OverlaySlot">std.Show for tui.engine.OverlaySlot</code> <code id="tui-engine-Show_for_RichSpan">std.Show for tui.engine.RichSpan</code> <code id="tui-engine-Show_for_ScrollSlot">std.Show for tui.engine.ScrollSlot</code> <code id="tui-engine-Show_for_TuiStyle">std.Show for tui.engine.TuiStyle</code> <code id="tui-Eq_for_Action">std.Eq for tui.Action</code> <code id="tui-Eq_for_Align">std.Eq for tui.Align</code> <code id="tui-Eq_for_Anchor">std.Eq for tui.Anchor</code> <code id="tui-Eq_for_Axis">std.Eq for tui.Axis</code> <code id="tui-Eq_for_Border">std.Eq for tui.Border</code> <code id="tui-Eq_for_Box">std.Eq for tui.Box</code> <code id="tui-Eq_for_ButtonOptions">std.Eq for tui.ButtonOptions</code> <code id="tui-Eq_for_CanvasOptions">std.Eq for tui.CanvasOptions</code> <code id="tui-Eq_for_Color">std.Eq for tui.Color</code> <code id="tui-Eq_for_DividerOptions">std.Eq for tui.DividerOptions</code> <code id="tui-Eq_for_EditKind">std.Eq for tui.EditKind</code> <code id="tui-Eq_for_Emphasis">std.Eq for tui.Emphasis</code> <code id="tui-Eq_for_FlushAction">Eq for tui.FlushAction</code> <code id="tui-Eq_for_Id">std.Eq for tui.Id</code> <code id="tui-Eq_for_InkPen">std.Eq for tui.InkPen</code> <code id="tui-Eq_for_InputAction">std.Eq for tui.InputAction</code> <code id="tui-Eq_for_InputEdit">std.Eq for tui.InputEdit</code> <code id="tui-Eq_for_InputOptions">std.Eq for tui.InputOptions</code> <code id="tui-Eq_for_Insets">std.Eq for tui.Insets</code> <code id="tui-Eq_for_Justify">std.Eq for tui.Justify</code> <code id="tui-Eq_for_KeyChord">std.Eq for tui.KeyChord</code> <code id="tui-Eq_for_KeyEvent">std.Eq for tui.KeyEvent</code> <code id="tui-Eq_for_Overlay">std.Eq for tui.Overlay</code> <code id="tui-Eq_for_ProgressOptions">std.Eq for tui.ProgressOptions</code> <code id="tui-Eq_for_Scroll">std.Eq for tui.Scroll</code> <code id="tui-Eq_for_Seek">std.Eq for tui.Seek</code> <code id="tui-Eq_for_Sizing">std.Eq for tui.Sizing</code> <code id="tui-Eq_for_Style">std.Eq for tui.Style</code> <code id="tui-Eq_for_TextAlign">std.Eq for tui.TextAlign</code> <code id="tui-Eq_for_TextInputOptions">std.Eq for tui.TextInputOptions</code> <code id="tui-Eq_for_TextOptions">std.Eq for tui.TextOptions</code> <code id="tui-Eq_for_VisibleRange">std.Eq for tui.VisibleRange</code> <code id="tui-Hash_for_Align">std.Hash for tui.Align</code> <code id="tui-Hash_for_Anchor">std.Hash for tui.Anchor</code> <code id="tui-Hash_for_Axis">std.Hash for tui.Axis</code> <code id="tui-Hash_for_Border">std.Hash for tui.Border</code> <code id="tui-Hash_for_Color">std.Hash for tui.Color</code> <code id="tui-Hash_for_Emphasis">std.Hash for tui.Emphasis</code> <code id="tui-Hash_for_Id">std.Hash for tui.Id</code> <code id="tui-Hash_for_Insets">std.Hash for tui.Insets</code> <code id="tui-Hash_for_Justify">std.Hash for tui.Justify</code> <code id="tui-Hash_for_Sizing">std.Hash for tui.Sizing</code> <code id="tui-Hash_for_Style">std.Hash for tui.Style</code> <code id="tui-Hash_for_TextAlign">std.Hash for tui.TextAlign</code> <code id="tui-kit-Eq_for_SpinnerStyle">std.Eq for tui.kit.SpinnerStyle</code> <code id="tui-kit-Eq_for_TableSort">std.Eq for tui.kit.TableSort</code> <code id="tui-kit-Eq_for_TableState">std.Eq for tui.kit.TableState</code> <code id="tui-kit-Eq_for_ToastKind">std.Eq for tui.kit.ToastKind</code> <code id="tui-kit-Show_for_SpinnerStyle">std.Show for tui.kit.SpinnerStyle</code> <code id="tui-kit-Show_for_TableSort">std.Show for tui.kit.TableSort</code> <code id="tui-kit-Show_for_TableState">std.Show for tui.kit.TableState</code> <code id="tui-kit-Show_for_ToastKind">std.Show for tui.kit.ToastKind</code> <code id="tui-Ord_for_Color">std.Ord for tui.Color</code> <code id="tui-Ord_for_Id">std.Ord for tui.Id</code> <code id="tui-Show_for_Action">std.Show for tui.Action</code> <code id="tui-Show_for_Align">std.Show for tui.Align</code> <code id="tui-Show_for_Anchor">std.Show for tui.Anchor</code> <code id="tui-Show_for_Axis">std.Show for tui.Axis</code> <code id="tui-Show_for_Border">std.Show for tui.Border</code> <code id="tui-Show_for_Box">std.Show for tui.Box</code> <code id="tui-Show_for_ButtonOptions">std.Show for tui.ButtonOptions</code> <code id="tui-Show_for_CanvasOptions">std.Show for tui.CanvasOptions</code> <code id="tui-Show_for_Color">std.Show for tui.Color</code> <code id="tui-Show_for_DividerOptions">std.Show for tui.DividerOptions</code> <code id="tui-Show_for_EditKind">std.Show for tui.EditKind</code> <code id="tui-Show_for_Emphasis">std.Show for tui.Emphasis</code> <code id="tui-Show_for_Id">std.Show for tui.Id</code> <code id="tui-Show_for_InkPen">std.Show for tui.InkPen</code> <code id="tui-Show_for_InputAction">std.Show for tui.InputAction</code> <code id="tui-Show_for_InputOptions">std.Show for tui.InputOptions</code> <code id="tui-Show_for_Insets">std.Show for tui.Insets</code> <code id="tui-Show_for_Justify">std.Show for tui.Justify</code> <code id="tui-Show_for_KeyChord">std.Show for tui.KeyChord</code> <code id="tui-Show_for_KeyEvent">std.Show for tui.KeyEvent</code> <code id="tui-Show_for_Overlay">std.Show for tui.Overlay</code> <code id="tui-Show_for_ProgressOptions">std.Show for tui.ProgressOptions</code> <code id="tui-Show_for_Scroll">std.Show for tui.Scroll</code> <code id="tui-Show_for_Seek">std.Show for tui.Seek</code> <code id="tui-Show_for_Sizing">std.Show for tui.Sizing</code> <code id="tui-Show_for_Style">std.Show for tui.Style</code> <code id="tui-Show_for_TextAlign">std.Show for tui.TextAlign</code> <code id="tui-Show_for_TextInputOptions">std.Show for tui.TextInputOptions</code> <code id="tui-Show_for_TextOptions">std.Show for tui.TextOptions</code> <code id="tui-Show_for_VisibleRange">std.Show for tui.VisibleRange</code></p>


## Files

| File | Items |
|---|---|
| [pkg/tui/color.blood](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/color.blood) | 13 |
| [pkg/tui/commands.blood](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/commands.blood) | 6 |
| [pkg/tui/engine/flex.blood](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/flex.blood) | 1 |
| [pkg/tui/engine/focus.blood](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/focus.blood) | 16 |
| [pkg/tui/engine/hit.blood](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/hit.blood) | 3 |
| [pkg/tui/engine/host.blood](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/host.blood) | 7 |
| [pkg/tui/engine/metrics.blood](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/metrics.blood) | 4 |
| [pkg/tui/engine/packed.blood](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/packed.blood) | 48 |
| [pkg/tui/engine/place.blood](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/place.blood) | 1 |
| [pkg/tui/engine/raster.blood](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/raster.blood) | 1 |
| [pkg/tui/engine/scratch.blood](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/scratch.blood) | 6 |
| [pkg/tui/engine/settle.blood](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/settle.blood) | 7 |
| [pkg/tui/engine/slab.blood](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/slab.blood) | 28 |
| [pkg/tui/engine/surface.blood](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/surface.blood) | 17 |
| [pkg/tui/engine/text.blood](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/text.blood) | 1 |
| [pkg/tui/engine/widgets.blood](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/engine/widgets.blood) | 1 |
| [pkg/tui/harness.blood](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/harness.blood) | 20 |
| [pkg/tui/id.blood](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/id.blood) | 8 |
| [pkg/tui/input.blood](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/input.blood) | 32 |
| [pkg/tui/kit/chrome.blood](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/kit/chrome.blood) | 10 |
| [pkg/tui/kit/dialog.blood](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/kit/dialog.blood) | 4 |
| [pkg/tui/kit/feedback.blood](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/kit/feedback.blood) | 4 |
| [pkg/tui/kit/table.blood](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/kit/table.blood) | 15 |
| [pkg/tui/leaves.blood](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/leaves.blood) | 15 |
| [pkg/tui/runtime.blood](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/runtime.blood) | 34 |
| [pkg/tui/style.blood](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/style.blood) | 48 |
| [pkg/tui/theme.blood](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/theme.blood) | 8 |
| [pkg/tui/view.blood](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/view.blood) | 53 |
| [pkg/tui/vlist.blood](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/tui/vlist.blood) | 21 |
