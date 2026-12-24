# blood-ink

A structured rich-text editing toolkit for [Blood](https://github.com/anomalyco/blood) `0.0.19`,
released as a plain Git repository (no central registry).

```text
pkg/ink/            ink            pure core: document model, edits, layout cache, measurement
pkg/ink/markdown/   ink.markdown   Markdown <-> Document adapter
pkg/ink/ui/         ink.ui         native pkg/ui widget, input binding and IME helper
```

- **`ink`** has `caps: []` and no FFI. It depends only on the pure `ui.tokens` package
  (`.Blood`, pinned to the compiler's release tag) for `layout_rich` and text measurement.
- **`ink.ui`** paints through `ui.View.paint_rect` / `ui.View.paint_text`, handles
  `ui.View.on_input`, measures glyph advances through `ui.WindowHost`, and talks to
  `ui.WindowHost` for the clipboard and IME candidate window. It has no dependency on any
  application shell, theme or storage layer.
- **`ink.markdown`** converts between Markdown and `ink.Doc`. Markdown is an adapter, not
  the document model.

## Status: `v0.2.0`

Working today:

- Block model: paragraph, heading, quote, bullet list, numbered list, code block.
- Inline marks: bold, italic, underline, strike, inline code. Marks can span blocks;
  selection and edits split runs as needed, and identical adjacent runs merge.
- Edits: insert (including multi-line paste), delete selection, backspace/forward delete
  across blocks, newline splits blocks, UTF-8 scalar-boundary caret steps.
- Undo/redo with a configurable snapshot limit, caret motions by scalar/word/block,
  shift selection, select all, plain-text cut/copy/paste.
- Layout via `ui.tokens.rich_text.layout_rich`: wrapping, block spacing, list/quote
  indentation, hit testing and caret geometry.
- **Incremental layout cache** (`ink.LayoutCache`): `State` keeps the layout for the current
  document and width; unchanged blocks keep their measured geometry by content hash, and
  `view` paints the cached layout without laying out every frame.
- **Real host font measurement**: `ink.MeasureTable` implements `ui.tokens.RichMeasurer`.
  `State.new_hosted` / `State.remeasure` / `apply` ask `ui.WindowHost` for per-scalar
  advances and per-face font metrics (regular, bold, mono) and relayout when new entries
  appear. Missing entries fall back to the deterministic scalar model; headless tests and
  `apply_editing` use that fallback.
- **Visual caret navigation**: `Editor.move_visual` (used by the UI binding) moves Up/Down by
  visual lines, preserves the desired x across short or wrapped lines, and makes Home/End go
  to the start/end of the wrapped line. Cmd+arrows jump to document edges.
- **IME support**: `Event.Composing` carries the IME caret byte offset; `Editor.set_preedit`
  stores preedit text plus caret; `State.ime_cursor` / `sync_ime_cursor` / `clear_ime_cursor`
  place the host candidate window using the cached caret geometry and UTF-16 preedit offset.
- `ink.markdown`: paragraphs, ATX headings, quotes, bullet/numbered lists, fenced code,
  bold/italic/bold+italic/strike/code inline marks, backslash escapes; round-trips cleanly.
- `ink.ui`: headless-tested editor widget with selection highlight, caret, list markers,
  quote bars, code backgrounds, underline/strike decorations, preedit display, pointer
  click/drag selection, keyboard shortcuts (⌘/Ctrl+A/B/I/U/C/X/V/Z/Shift+Z/Y, arrows with
  Shift/Option/Cmd, Home/End, Backspace/Delete, Enter, Tab, Escape), and IME composition
  events.

Not implemented yet (known gaps):

- Tables, images, links, horizontal rules, task lists, math atoms; lists are flat.
- Rich clipboard (HTML / fragment copy and paste); clipboard is plain text only.
- Host measurement sums per-scalar advances (no inter-scalar kerning/shaping), and the app
  must call `State.new_hosted` or `State.remeasure(mut state, host)` (and pass the live host
  handle to `apply`) for it to take effect.
- Italic is not visually slanted in the widget (the `ui.PaintText` face has no italic slot).
- Double/triple-click word/line selection, auto-scroll while dragging, internal scrolling,
  and accessibility descriptions. Call `State.set_width` when the host content width changes.
- Multi-pane shared documents, collaboration, find/replace, spellcheck.
- Markdown adapter drops underline marks and ignores nested lists/tables by design.

## Using it in a project

Add packages with the CLI:

```sh
blood pkg add github:Yunshiro/blood-ink@v0.2.0 --path pkg/ink
blood pkg add github:Yunshiro/blood-ink@v0.2.0 --path pkg/ink/markdown --name ink.markdown
blood pkg add github:Yunshiro/blood-ink@v0.2.0 --path pkg/ink/ui --name ink.ui
blood pkg lock
```

Nested packages need `--name` because the folder basename differs from the package name.
For a non-GitHub host use the full `https://...` URL with `--tag v0.2.0` (`@ref` shorthand is
only for `github:owner/repo@ref`).

Or write the manifest entries yourself (the grant is what the UI package needs to reach `ui`):

```blood
Package {
    name: "notes"
    entry: "notes.main"
    deps: [
        Dep { name: "ink", source: .Git { url: "https://github.com/Yunshiro/blood-ink.git", tag: "v0.2.0", path: "pkg/ink" } }
        Dep { name: "ink.markdown", source: .Git { url: "https://github.com/Yunshiro/blood-ink.git", tag: "v0.2.0", path: "pkg/ink/markdown" } }
        Dep { name: "ink.ui", source: .Git { url: "https://github.com/Yunshiro/blood-ink.git", tag: "v0.2.0", path: "pkg/ink/ui" } }
    ]
    grants: [
        Grant { via: ["ink.ui", "ui"], allow_ffi: true, allow_callbacks: ["blood_ui_live_relayout_cb"] }
    ]
}
```

`ink.ui` itself declares the `ui` `.Blood` dependency with `allow_ffi` and
`allow_callbacks: ["blood_ui_live_relayout_cb"]`. Because `ui`'s C code is transitive for the
app, the CLI asks for the `Grant` above (usually it prints the exact line to paste into your
manifest or workspace file during `blood pkg add`). Apps still build with Clang 16+ as any
`pkg/ui` app does. The `ink` and `ink.markdown` packages alone need no grant.

### Core without a window

```blood
let ed = ink.Editor.new_doc(ink.markdown.parse("# Notes\n\nHello **world**"))
let _ = ed.move_caret(.End, false)
let _ = ed.toggle_mark(.Bold)

let md = ink.markdown.serialize(ed.doc)
let layout = ink.layout_doc(ed.doc, 720i64 * 64i64, ink.LayoutOptions.default())
let caret = ink.caret_box(layout, ed.doc, ed.caret)
```

For reusable incremental layout, hold an `ink.LayoutCache` and call
`cache.refresh(doc, width_raw, options, measurer)`; read the result from `cache.layout`.

Units in `ink.LayoutOptions` and layout results are `Pt64` raw units (1/64 point).

### In a `pkg/ui` window

The host owns an `ink.ui.State`, draws it each frame with `ink.ui.view`, and forwards the
emitted `Event` messages back into `ink.ui.apply` from its update function. `State.new`
takes the content width in `Pt64` units; use `State.new_hosted` (or call
`State.remeasure(mut state, host_handle)`) to pick up real host glyph measurements, and
pass the live host handle to `apply` so edits re-measure new scalars and clipboard works.

```blood
enum Msg {
    Ed { ev: ink.ui.Event }
}

fn to_msg(e: ink.ui.Event) -> Msg {
    .Ed { ev: e.clone() }
}

fn draw(app: App, mut v: ui.View<Msg>) {
    // state was created with State.new_hosted(editor, 720i64 * 64i64, host_handle)
    ink.ui.view(mut v, "editor", app.ed, ink.ui.Skin.dark(), to_msg)
}

fn on(mut app: App, move msg: Msg, move cmds: ui.Cmds<Msg>) -> ui.Cmds<Msg> needs { ui.WindowHost } {
    match msg {
        .Ed { ev } => {
            let _ = ink.ui.apply(mut app.ed, move ev, app.host_handle)
            // Place the IME candidate window at the editor's on-screen origin
            // (for example after a focus or caret message):
            // let r = scene.rect_of(ui.Id.root().child("editor")) ?? ui.Rect.zero()
            // let _ = app.ed.sync_ime_cursor(app.host_handle, r.x, r.y)
        }
    }
    move cmds
}
```

- Call `State.set_width(mut state, width_raw)` when the host's content width changes.
- Call `State.sync_ime_cursor(state, host, origin_x, origin_y)` (or
  `ink.ui.clear_ime_cursor(host)` on blur) so the IME candidate window follows the caret.
- Put the `view` call inside `v.scroll` for long documents; the widget sizes itself to the
  cached layout height and paints into its own node.
- `apply_editing(mut state, event)` is the clipboard-free variant, useful in headless tests.

See `pkg/ink/ui/editor_tests.blood` for a complete headless example that paints a rich
document, drives pointer/keyboard/IME input, and checks cached layout and visual motion.

## Develop

Requirements: Blood `0.0.19` on `$PATH`, Clang 16+ for `pkg/ui` native builds.

```sh
blood check
blood test
blood lint pkg/ink pkg/ink/markdown pkg/ink/ui
```

`package.lock` pins `ui` and `ui.tokens` to the Blood release matching the compiler tag.

## Release (Git, no registry)

```sh
git tag -a v0.2.0 -m "blood-ink v0.2.0"
git push -u origin main
git push origin v0.2.0
```

Consumers pin `v0.2.0` (or a 40-hex commit SHA) as above. Future versions: bump the
`version:` field in the three `package.blood` manifests, tag, and push.
