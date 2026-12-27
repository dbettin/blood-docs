---
title: vt
description: A terminal emulator without a window. 671 public items.
---

```sh
blood pkg add vt
```

This page has the README from [pkg/vt](https://github.com/anomalyco/blood/tree/v0.0.24/pkg/vt) at v0.0.24, then [every public item](#api). The README's code samples are upstream's and weren't compiled for this site.

A pure-Blood VT500/xterm terminal emulator (`namespace vt`, `caps: []`, zero FFI, zero `unsafe`) that depends only on `std` and `ui.tokens`.

It is kept separate from [`pkg/terminal`](pkg-terminal), the TUI client and host library, so headless tests and CLI binaries pay no emulator overhead and no FFI capability is granted to untrusted PTY byte streams. It is consumed by [`pkg/ui/terminal`](https://github.com/anomalyco/blood/tree/v0.0.24/pkg/ui/terminal), which backs the [`apps/bterm`](https://github.com/anomalyco/blood/tree/v0.0.24/apps/bterm) application.

## Capabilities

- **Compact cells:** 8-byte `Cell` values and 16-byte `RowMeta` headers hold Unicode scalars, wide cells, styles, colors, hyperlinks, and semantic tags.
- **Paged scrollback:** fixed 256 KiB cell pages with byte-capped retention and zero-allocation warm page reuse; side tables stay lazy on plain ASCII pages.
- **Fast, strict parsing:** a `u8x32` SIMD printable-ASCII path plus inline CSI fast paths, backed by a Paul Williams VT500 state machine and strict RFC 3629 UTF-8 decoding. Feeds are chunk-boundary invariant.
- **Terminal behavior:** SGR (`;` and `:`, 16/256/RGB, BCE, underline styles), cursor/erase/insert/delete/scroll operations, margins, tab stops, DEC Special Graphics, alternate screens, `DECSC`/`DECRC`, extended modes and replies, soft-wrap resize reflow, and `DECSWL`/`DECDWL`/`DECDHL` line sizes.
- **Renderer support:** dirty-row tracking, monotonic wrapping generations, and incremental renderer-ready `Snapshot` data with merged background, cell, and link runs.
- **Protocols and encoding:** extended OSC and `OSC 133` prompt marks, `XTGETTCAP`/`DECRQSS` and streaming `tmux -CC` DCS, Kitty graphics and Unicode placeholders, custom PUA glyphs (`ESC _ 25a1`), and outbound key, mouse, paste, focus, resize, and color-scheme encoders.
- **Text tools:** character/word/line/block selection with sanitized HTML, budgeted literal search across soft wraps, and replayable VT, plain-text, and HTML export.
- **Optional scrollback compression:** incremental idle compression of cold pages using a versioned `BVTP` v1 layout over `std.compress.zstd`, exposed through `Terminal.compress_cold_scrollback`, `Terminal.decompress_all_scrollback`, and `Terminal.scrollback_stats`.

## Quick start

```blood show
let t = vt.Terminal.new(24u64, 80u64)
t.feed_str("hello \x1b[1;32mworld\x1b[0m\r\n")
let line = t.row_text(0u64)
let bold_green = t.style_at(0u64, 6u64)
t.clear_dirty()
```

## Limits and contract

- Scrollback defaults to 10,000 lines (2,000 on `wasm32`; width multiplier clamped to `80..=240`, line cap `10,000,000`), and caps at 1 GiB of cell storage; the cap excludes row metadata and per-page side tables.
- OSC payloads are capped at 16 KiB; queued events are capped at 1,024 entries (256 reserved for replies), plus a separate 65,536-entry bucket for all `tmux -CC` control-mode frames (whose `Enter`/`Exit` lifecycle events are never dropped).
- Plain `Terminal.feed` rejects external Kitty `t=f/t/s` transfers with `ENOTSUP`; hosts handle them through `Terminal.feed_until_kitty_transfer` and `Terminal.complete_kitty_transfer`.
- Hosts can call `std.mem.trim_heap()` after an idle compression pass or when a background tab detaches to return freed heap pages promptly, as `pkg/ui/terminal` does.
- `pkg/vt` itself has `caps: []` and no FFI (`test_caps: [.Env]` is used only for `test_deps` round-trip checks against `pkg/terminal`). See [`INTERFACE.md`](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/INTERFACE.md) for full invariants, coordinate conventions, and behavioral contracts.

## API

Generated with `blood map` and `blood show` from blood 0.0.24. Parameters borrow unless the signature says `mut` or `move`.

<div class="ref-start"></div>

## Structs

<div class="ref-item" id="vt-AbsPoint"><a class="ref-name" href="#vt-AbsPoint">vt.AbsPoint</a><a class="ref-of" href="#of-vt-AbsPoint">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/screen/select.blood#L6" target="_blank" rel="noopener" title="vt.AbsPoint on GitHub">pkg/vt/screen/select.blood ↗</a></div>

```blood sig
pub struct AbsPoint { abs_row: u64, col: u64 }
```

0-based grid coordinate in absolute `PageList` row space.

<div class="ref-members" id="of-vt-AbsPoint">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="vt-AbsPoint-new" data-of="vt.AbsPoint"><a class="ref-name" href="#vt-AbsPoint-new">vt.AbsPoint.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/screen/select.blood#L12" target="_blank" rel="noopener" title="vt.AbsPoint.new on GitHub">pkg/vt/screen/select.blood ↗</a></div>

```blood sig
pub fn AbsPoint.new(abs_row: u64, col: u64) -> AbsPoint
```

</div>

<div class="ref-item" id="vt-BgSpan"><a class="ref-name" href="#vt-BgSpan">vt.BgSpan</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/snapshot.blood#L22" target="_blank" rel="noopener" title="vt.BgSpan on GitHub">pkg/vt/snapshot.blood ↗</a></div>

```blood sig
pub struct BgSpan { start_col: u64, end_col: u64, color: Color }
```

Contiguous half-open `[start_col, end_col)` background color span on a row.

<div class="ref-item" id="vt-Cell"><a class="ref-name" href="#vt-Cell">vt.Cell</a><a class="ref-of" href="#of-vt-Cell">21 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/cell.blood#L104" target="_blank" rel="noopener" title="vt.Cell on GitHub">pkg/vt/cell.blood ↗</a></div>

```blood sig
pub struct Cell
```

Packed 8-byte cell. `raw == 0` is an empty cell with the default style.

<div class="ref-members" id="of-vt-Cell">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="vt-Cell-bg_palette" data-of="vt.Cell"><a class="ref-name" href="#vt-Cell-bg_palette">vt.Cell.bg_palette</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/cell.blood#L152" target="_blank" rel="noopener" title="vt.Cell.bg_palette on GitHub">pkg/vt/cell.blood ↗</a></div>

```blood sig
pub fn Cell.bg_palette(idx: u8) -> Cell
```

<div class="ref-item" id="vt-Cell-bg_rgb" data-of="vt.Cell"><a class="ref-name" href="#vt-Cell-bg_rgb">vt.Cell.bg_rgb</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/cell.blood#L157" target="_blank" rel="noopener" title="vt.Cell.bg_rgb on GitHub">pkg/vt/cell.blood ↗</a></div>

```blood sig
pub fn Cell.bg_rgb(r: u8, g: u8, b: u8) -> Cell
```

<div class="ref-item" id="vt-Cell-codepoint" data-of="vt.Cell"><a class="ref-name" href="#vt-Cell-codepoint">vt.Cell.codepoint</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/cell.blood#L228" target="_blank" rel="noopener" title="vt.Cell.codepoint on GitHub">pkg/vt/cell.blood ↗</a></div>

```blood sig
pub fn Cell.codepoint(c: Cell) -> u32
```

Unicode scalar for `Codepoint` cells, or `0` for empty and non-codepoint cells.

<div class="ref-item" id="vt-Cell-codepoint_styled" data-of="vt.Cell"><a class="ref-name" href="#vt-Cell-codepoint_styled">vt.Cell.codepoint_styled</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/cell.blood#L142" target="_blank" rel="noopener" title="vt.Cell.codepoint_styled on GitHub">pkg/vt/cell.blood ↗</a></div>

```blood sig
pub fn Cell.codepoint_styled(cp: u32, width: CellWidth, style_id: u16, has_link: bool) -> Cell
```

Packs a codepoint cell; non-scalar values (surrogates or `> 0x10FFFF`) become `U+FFFD`.

<div class="ref-item" id="vt-Cell-content" data-of="vt.Cell"><a class="ref-name" href="#vt-Cell-content">vt.Cell.content</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/cell.blood#L195" target="_blank" rel="noopener" title="vt.Cell.content on GitHub">pkg/vt/cell.blood ↗</a></div>

```blood sig
pub fn Cell.content(c: Cell) -> CellContent
```

<div class="ref-item" id="vt-Cell-empty" data-of="vt.Cell"><a class="ref-name" href="#vt-Cell-empty">vt.Cell.empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/cell.blood#L109" target="_blank" rel="noopener" title="vt.Cell.empty on GitHub">pkg/vt/cell.blood ↗</a></div>

```blood sig
pub fn Cell.empty() -> Cell
```

<div class="ref-item" id="vt-Cell-from_raw" data-of="vt.Cell"><a class="ref-name" href="#vt-Cell-from_raw">vt.Cell.from_raw</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/cell.blood#L114" target="_blank" rel="noopener" title="vt.Cell.from_raw on GitHub">pkg/vt/cell.blood ↗</a></div>

```blood sig
pub fn Cell.from_raw(raw: u64) -> Cell
```

<div class="ref-item" id="vt-Cell-grapheme_index" data-of="vt.Cell"><a class="ref-name" href="#vt-Cell-grapheme_index">vt.Cell.grapheme_index</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/cell.blood#L238" target="_blank" rel="noopener" title="vt.Cell.grapheme_index on GitHub">pkg/vt/cell.blood ↗</a></div>

```blood sig
pub fn Cell.grapheme_index(c: Cell) -> u32
```

Per-page grapheme pool index for `Grapheme` cells, or `0` otherwise.

<div class="ref-item" id="vt-Cell-grapheme_styled" data-of="vt.Cell"><a class="ref-name" href="#vt-Cell-grapheme_styled">vt.Cell.grapheme_styled</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/cell.blood#L147" target="_blank" rel="noopener" title="vt.Cell.grapheme_styled on GitHub">pkg/vt/cell.blood ↗</a></div>

```blood sig
pub fn Cell.grapheme_styled(idx: u32, width: CellWidth, style_id: u16, has_link: bool) -> Cell
```

<div class="ref-item" id="vt-Cell-has_hyperlink" data-of="vt.Cell"><a class="ref-name" href="#vt-Cell-has_hyperlink">vt.Cell.has_hyperlink</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/cell.blood#L258" target="_blank" rel="noopener" title="vt.Cell.has_hyperlink on GitHub">pkg/vt/cell.blood ↗</a></div>

```blood sig
pub fn Cell.has_hyperlink(c: Cell) -> bool
```

<div class="ref-item" id="vt-Cell-is_empty" data-of="vt.Cell"><a class="ref-name" href="#vt-Cell-is_empty">vt.Cell.is_empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/cell.blood#L268" target="_blank" rel="noopener" title="vt.Cell.is_empty on GitHub">pkg/vt/cell.blood ↗</a></div>

```blood sig
pub fn Cell.is_empty(c: Cell) -> bool
```

<div class="ref-item" id="vt-Cell-is_protected" data-of="vt.Cell"><a class="ref-name" href="#vt-Cell-is_protected">vt.Cell.is_protected</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/cell.blood#L263" target="_blank" rel="noopener" title="vt.Cell.is_protected on GitHub">pkg/vt/cell.blood ↗</a></div>

```blood sig
pub fn Cell.is_protected(c: Cell) -> bool
```

<div class="ref-item" id="vt-Cell-payload" data-of="vt.Cell"><a class="ref-name" href="#vt-Cell-payload">vt.Cell.payload</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/cell.blood#L248" target="_blank" rel="noopener" title="vt.Cell.payload on GitHub">pkg/vt/cell.blood ↗</a></div>

```blood sig
pub fn Cell.payload(c: Cell) -> u32
```

Raw 24-bit payload (`0..=255` palette index for `BgPalette`, `0xRRGGBB` for `BgRgb`).

<div class="ref-item" id="vt-Cell-raw" data-of="vt.Cell"><a class="ref-name" href="#vt-Cell-raw">vt.Cell.raw</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/cell.blood#L175" target="_blank" rel="noopener" title="vt.Cell.raw on GitHub">pkg/vt/cell.blood ↗</a></div>

```blood sig
pub fn Cell.raw(c: Cell) -> u64
```

<div class="ref-item" id="vt-Cell-semantic" data-of="vt.Cell"><a class="ref-name" href="#vt-Cell-semantic">vt.Cell.semantic</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/cell.blood#L278" target="_blank" rel="noopener" title="vt.Cell.semantic on GitHub">pkg/vt/cell.blood ↗</a></div>

```blood sig
pub fn Cell.semantic(c: Cell) -> SemanticKind
```

<div class="ref-item" id="vt-Cell-style_id" data-of="vt.Cell"><a class="ref-name" href="#vt-Cell-style_id">vt.Cell.style_id</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/cell.blood#L253" target="_blank" rel="noopener" title="vt.Cell.style_id on GitHub">pkg/vt/cell.blood ↗</a></div>

```blood sig
pub fn Cell.style_id(c: Cell) -> u16
```

<div class="ref-item" id="vt-Cell-tag" data-of="vt.Cell"><a class="ref-name" href="#vt-Cell-tag">vt.Cell.tag</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/cell.blood#L185" target="_blank" rel="noopener" title="vt.Cell.tag on GitHub">pkg/vt/cell.blood ↗</a></div>

```blood sig
pub fn Cell.tag(c: Cell) -> ContentTag
```

<div class="ref-item" id="vt-Cell-tag_bits" data-of="vt.Cell"><a class="ref-name" href="#vt-Cell-tag_bits">vt.Cell.tag_bits</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/cell.blood#L180" target="_blank" rel="noopener" title="vt.Cell.tag_bits on GitHub">pkg/vt/cell.blood ↗</a></div>

```blood sig
pub fn Cell.tag_bits(c: Cell) -> u64
```

<div class="ref-item" id="vt-Cell-width" data-of="vt.Cell"><a class="ref-name" href="#vt-Cell-width">vt.Cell.width</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/cell.blood#L217" target="_blank" rel="noopener" title="vt.Cell.width on GitHub">pkg/vt/cell.blood ↗</a></div>

```blood sig
pub fn Cell.width(c: Cell) -> CellWidth
```

<div class="ref-item" id="vt-Cell-width_bits" data-of="vt.Cell"><a class="ref-name" href="#vt-Cell-width_bits">vt.Cell.width_bits</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/cell.blood#L212" target="_blank" rel="noopener" title="vt.Cell.width_bits on GitHub">pkg/vt/cell.blood ↗</a></div>

```blood sig
pub fn Cell.width_bits(c: Cell) -> u64
```

<div class="ref-item" id="vt-Cell-with_semantic" data-of="vt.Cell"><a class="ref-name" href="#vt-Cell-with_semantic">vt.Cell.with_semantic</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/cell.blood#L163" target="_blank" rel="noopener" title="vt.Cell.with_semantic on GitHub">pkg/vt/cell.blood ↗</a></div>

```blood sig
pub fn Cell.with_semantic(c: Cell, kind: SemanticKind) -> Cell
```

</div>

<div class="ref-item" id="vt-CellRun"><a class="ref-name" href="#vt-CellRun">vt.CellRun</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/snapshot.blood#L39" target="_blank" rel="noopener" title="vt.CellRun on GitHub">pkg/vt/snapshot.blood ↗</a></div>

```blood sig
pub struct CellRun { start_col: u64, end_col: u64, text: str, style: Style, pinned: bool }
```

Contiguous half-open `[start_col, end_col)` styled text run (`pinned` when non-ASCII/wide/grapheme).

<div class="ref-item" id="vt-ColdPage"><a class="ref-name" href="#vt-ColdPage">vt.ColdPage</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/page/compress.blood#L66" target="_blank" rel="noopener" title="vt.ColdPage on GitHub">pkg/vt/page/compress.blood ↗</a></div>

```blood sig
pub struct ColdPage { row_count: u64, cols: u64, rows_cap: u64, live_bytes: u64, data: std.bytes.Bytes }
```

Compressed backing payload for a single cold scrollback `Page`.

The compressed page keeps its slot in `PageList.pages` / `PageList.ring` (so `max_pages`
and `max_total_rows` scrollback eviction stay unchanged regardless of compression), while
`live_bytes` records the exact uncompressed serialized `BVTP` v1 payload byte count before
compression for stats and bounded Zstd decoding.

<div class="ref-item" id="vt-CompressReport"><a class="ref-name" href="#vt-CompressReport">vt.CompressReport</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/page/compress.blood#L88" target="_blank" rel="noopener" title="vt.CompressReport on GitHub">pkg/vt/page/compress.blood ↗</a></div>

```blood sig
pub struct CompressReport { pages_compressed: u64, pages_skipped: u64, bytes_before: u64, bytes_after: u64, has_more: bool }
```

Outcome of one budgeted `Terminal.compress_cold_scrollback` call.

<div class="ref-item" id="vt-Config"><a class="ref-name" href="#vt-Config">vt.Config</a><a class="ref-of" href="#of-vt-Config">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/terminal.blood#L48" target="_blank" rel="noopener" title="vt.Config on GitHub">pkg/vt/terminal.blood ↗</a></div>

```blood sig
pub struct Config { size: GridSize, scrollback: Scrollback, color_scheme: ColorScheme }
```

Terminal creation parameters (defaults to 24 rows x 80 cols, `Scrollback.Lines(default_scrollback_lines())`, and `ColorScheme.Dark`).

<div class="ref-members" id="of-vt-Config">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="vt-Config-new" data-of="vt.Config"><a class="ref-name" href="#vt-Config-new">vt.Config.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/terminal.blood#L54" target="_blank" rel="noopener" title="vt.Config.new on GitHub">pkg/vt/terminal.blood ↗</a></div>

```blood sig
pub fn Config.new(rows: u64, cols: u64) -> Config
```

</div>

<div class="ref-item" id="vt-ContextSignal"><a class="ref-name" href="#vt-ContextSignal">vt.ContextSignal</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/protocol/osc_ext.blood#L177" target="_blank" rel="noopener" title="vt.ContextSignal on GitHub">pkg/vt/protocol/osc_ext.blood ↗</a></div>

```blood sig
pub struct ContextSignal { id: str, fields: std.Vec<KittyKv> }
```

Parsed OSC 3008 (UAPI hierarchical context signalling) record.

The leading `start=`/`end=` action is recorded as `KittyKv { key: "action", value: "start" | "end" }`
followed by each remaining `;`-separated metadata pair with unescaped values.

<div class="ref-item" id="vt-CsiParams"><a class="ref-name" href="#vt-CsiParams">vt.CsiParams</a><a class="ref-of" href="#of-vt-CsiParams">11 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/parser.blood#L39" target="_blank" rel="noopener" title="vt.CsiParams on GitHub">pkg/vt/parser.blood ↗</a></div>

```blood sig
pub struct CsiParams { params: [u16; 32], len: u8, sub_mask: u32, has_val_mask: u32, private_prefix: u8, intermediates: [u8; 4], inter_len: u8, overflow: bool }
```

Fixed-size, zero-allocation CSI parameter and intermediate accumulator.

- `sub_mask: u32`: Bit `k` is 1 when `params[k]` was preceded by `:` (a subparameter).
- `has_val_mask: u32`: Bit `k` is 1 when at least one digit was seen for `params[k]`.
- `private_prefix: u8`: Leading private marker (`?`, `>`, `=`, `<`), or `0` when absent.

<div class="ref-members" id="of-vt-CsiParams">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="vt-CsiParams-clear" data-of="vt.CsiParams"><a class="ref-name" href="#vt-CsiParams-clear">vt.CsiParams.clear</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/parser.blood#L67" target="_blank" rel="noopener" title="vt.CsiParams.clear on GitHub">pkg/vt/parser.blood ↗</a></div>

```blood sig
pub fn CsiParams.clear(mut p: CsiParams)
```

<div class="ref-item" id="vt-CsiParams-empty" data-of="vt.CsiParams"><a class="ref-name" href="#vt-CsiParams-empty">vt.CsiParams.empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/parser.blood#L53" target="_blank" rel="noopener" title="vt.CsiParams.empty on GitHub">pkg/vt/parser.blood ↗</a></div>

```blood sig
pub fn CsiParams.empty() -> CsiParams
```

<div class="ref-item" id="vt-CsiParams-has_value" data-of="vt.CsiParams"><a class="ref-name" href="#vt-CsiParams-has_value">vt.CsiParams.has_value</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/parser.blood#L128" target="_blank" rel="noopener" title="vt.CsiParams.has_value on GitHub">pkg/vt/parser.blood ↗</a></div>

```blood sig
pub fn CsiParams.has_value(p: CsiParams, idx: u64) -> bool
```

<div class="ref-item" id="vt-CsiParams-is_sub" data-of="vt.CsiParams"><a class="ref-name" href="#vt-CsiParams-is_sub">vt.CsiParams.is_sub</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/parser.blood#L123" target="_blank" rel="noopener" title="vt.CsiParams.is_sub on GitHub">pkg/vt/parser.blood ↗</a></div>

```blood sig
pub fn CsiParams.is_sub(p: CsiParams, idx: u64) -> bool
```

<div class="ref-item" id="vt-CsiParams-param" data-of="vt.CsiParams"><a class="ref-name" href="#vt-CsiParams-param">vt.CsiParams.param</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/parser.blood#L134" target="_blank" rel="noopener" title="vt.CsiParams.param on GitHub">pkg/vt/parser.blood ↗</a></div>

```blood sig
pub fn CsiParams.param(p: CsiParams, idx: u64, default_val: u64) -> u64
```

Return parameter `idx`, or `default_val` when omitted (or `0` when `zero_is_default`).

<div class="ref-item" id="vt-CsiParams-param_nz" data-of="vt.CsiParams"><a class="ref-name" href="#vt-CsiParams-param_nz">vt.CsiParams.param_nz</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/parser.blood#L143" target="_blank" rel="noopener" title="vt.CsiParams.param_nz on GitHub">pkg/vt/parser.blood ↗</a></div>

```blood sig
pub fn CsiParams.param_nz(p: CsiParams, idx: u64, default_val: u64) -> u64
```

<div class="ref-item" id="vt-CsiParams-primary_nz" data-of="vt.CsiParams"><a class="ref-name" href="#vt-CsiParams-primary_nz">vt.CsiParams.primary_nz</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/parser.blood#L166" target="_blank" rel="noopener" title="vt.CsiParams.primary_nz on GitHub">pkg/vt/parser.blood ↗</a></div>

```blood sig
pub fn CsiParams.primary_nz(p: CsiParams, nth: u64, default_val: u64) -> u64
```

<div class="ref-item" id="vt-CsiParams-primary_val" data-of="vt.CsiParams"><a class="ref-name" href="#vt-CsiParams-primary_val">vt.CsiParams.primary_val</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/parser.blood#L149" target="_blank" rel="noopener" title="vt.CsiParams.primary_val on GitHub">pkg/vt/parser.blood ↗</a></div>

```blood sig
pub fn CsiParams.primary_val(p: CsiParams, nth: u64, default_val: u64) -> u64
```

Return the `n`-th `;`-delimited top-level parameter index, skipping `:` subparameters.

<div class="ref-item" id="vt-CsiParams-push_digit" data-of="vt.CsiParams"><a class="ref-name" href="#vt-CsiParams-push_digit">vt.CsiParams.push_digit</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/parser.blood#L77" target="_blank" rel="noopener" title="vt.CsiParams.push_digit on GitHub">pkg/vt/parser.blood ↗</a></div>

```blood sig
pub fn CsiParams.push_digit(mut p: CsiParams, d: u8)
```

<div class="ref-item" id="vt-CsiParams-push_intermediate" data-of="vt.CsiParams"><a class="ref-name" href="#vt-CsiParams-push_intermediate">vt.CsiParams.push_intermediate</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/parser.blood#L114" target="_blank" rel="noopener" title="vt.CsiParams.push_intermediate on GitHub">pkg/vt/parser.blood ↗</a></div>

```blood sig
pub fn CsiParams.push_intermediate(mut p: CsiParams, b: u8)
```

<div class="ref-item" id="vt-CsiParams-push_sep" data-of="vt.CsiParams"><a class="ref-name" href="#vt-CsiParams-push_sep">vt.CsiParams.push_sep</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/parser.blood#L92" target="_blank" rel="noopener" title="vt.CsiParams.push_sep on GitHub">pkg/vt/parser.blood ↗</a></div>

```blood sig
pub fn CsiParams.push_sep(mut p: CsiParams, is_sub: bool)
```

</div>

<div class="ref-item" id="vt-Cursor"><a class="ref-name" href="#vt-Cursor">vt.Cursor</a><a class="ref-of" href="#of-vt-Cursor">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/screen.blood#L33" target="_blank" rel="noopener" title="vt.Cursor on GitHub">pkg/vt/screen.blood ↗</a></div>

```blood sig
pub struct Cursor { row: u64, col: u64, shape: CursorShape, pending_wrap: bool, visible: bool, blink: bool }
```

<div class="ref-members" id="of-vt-Cursor">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="vt-Cursor-default" data-of="vt.Cursor"><a class="ref-name" href="#vt-Cursor-default">vt.Cursor.default</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/screen.blood#L42" target="_blank" rel="noopener" title="vt.Cursor.default on GitHub">pkg/vt/screen.blood ↗</a></div>

```blood sig
pub fn Cursor.default() -> Cursor
```

</div>

<div class="ref-item" id="vt-DcsHeader"><a class="ref-name" href="#vt-DcsHeader">vt.DcsHeader</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/protocol/dcs.blood#L29" target="_blank" rel="noopener" title="vt.DcsHeader on GitHub">pkg/vt/protocol/dcs.blood ↗</a></div>

```blood sig
pub struct DcsHeader { param0: u16, param_len: u8, inter0: u8, inter_len: u8, final_b: u8 }
```

Summary of the leading parameter, intermediate, and final bytes of a DCS hook.

<div class="ref-item" id="vt-DcsStateSnapshot"><a class="ref-name" href="#vt-DcsStateSnapshot">vt.DcsStateSnapshot</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/protocol/dcs.blood#L482" target="_blank" rel="noopener" title="vt.DcsStateSnapshot on GitHub">pkg/vt/protocol/dcs.blood ↗</a></div>

```blood sig
pub struct DcsStateSnapshot { style: Style, scroll_top: u64, scroll_bottom: u64, scroll_left: u64, scroll_right: u64, left_right_margin: bool, cursor_shape: CursorShape, cursor_blink: bool, modify_other_keys: ModifyOtherKeys }
```

Terminal state snapshot queried by `DECRQSS` (`DCS $ q <Pt> ST`).

<div class="ref-item" id="vt-GlyphCoverage"><a class="ref-name" href="#vt-GlyphCoverage">vt.GlyphCoverage</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/protocol/glyph.blood#L142" target="_blank" rel="noopener" title="vt.GlyphCoverage on GitHub">pkg/vt/protocol/glyph.blood ↗</a></div>

```blood sig
pub struct GlyphCoverage { system: bool, glossary: bool }
```

Coverage sources reported in a `q` query response.

<div class="ref-item" id="vt-GlyphEntry"><a class="ref-name" href="#vt-GlyphEntry">vt.GlyphEntry</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/protocol/glyph.blood#L160" target="_blank" rel="noopener" title="vt.GlyphEntry on GitHub">pkg/vt/protocol/glyph.blood ↗</a></div>

```blood sig
pub struct GlyphEntry { cp: u32, format: GlyphFormat, upm: u32, advance_width: u32, line_height: u32, cell_width: u8, size: GlyphSizeMode, align_x: GlyphAlignX, align_y: GlyphAlignY, pad: GlyphPad, outline: GlyphOutline, gen: u64 }
```

Stored glyph registration with authored metrics and validated outline.

<div class="ref-item" id="vt-GlyphGlossary"><a class="ref-name" href="#vt-GlyphGlossary">vt.GlyphGlossary</a><a class="ref-of" href="#of-vt-GlyphGlossary">7 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/protocol/glyph.blood#L178" target="_blank" rel="noopener" title="vt.GlyphGlossary on GitHub">pkg/vt/protocol/glyph.blood ↗</a></div>

```blood sig
pub struct GlyphGlossary { entries: std.Vec<GlyphEntry>, .. }
```

Per-terminal glyph glossary capped at `GLYPH_MAX_ENTRIES` with FIFO eviction.
Allocates no heap memory when constructed empty. Overwriting an existing codepoint
replaces its entry and moves it to the newest FIFO slot (matching Ghostty `Glossary`).

<div class="ref-members" id="of-vt-GlyphGlossary">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="vt-GlyphGlossary-clear_all" data-of="vt.GlyphGlossary"><a class="ref-name" href="#vt-GlyphGlossary-clear_all">vt.GlyphGlossary.clear_all</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/protocol/glyph.blood#L255" target="_blank" rel="noopener" title="vt.GlyphGlossary.clear_all on GitHub">pkg/vt/protocol/glyph.blood ↗</a></div>

```blood sig
pub fn GlyphGlossary.clear_all(mut g: GlyphGlossary)
```

Removes all registrations and releases backing storage.

<div class="ref-item" id="vt-GlyphGlossary-clear_one" data-of="vt.GlyphGlossary"><a class="ref-name" href="#vt-GlyphGlossary-clear_one">vt.GlyphGlossary.clear_one</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/protocol/glyph.blood#L244" target="_blank" rel="noopener" title="vt.GlyphGlossary.clear_one on GitHub">pkg/vt/protocol/glyph.blood ↗</a></div>

```blood sig
pub fn GlyphGlossary.clear_one(mut g: GlyphGlossary, cp: u32) -> bool
```

Removes the registration for `cp` if present, returning `true` when an entry was removed.

<div class="ref-item" id="vt-GlyphGlossary-contains" data-of="vt.GlyphGlossary"><a class="ref-name" href="#vt-GlyphGlossary-contains">vt.GlyphGlossary.contains</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/protocol/glyph.blood#L230" target="_blank" rel="noopener" title="vt.GlyphGlossary.contains on GitHub">pkg/vt/protocol/glyph.blood ↗</a></div>

```blood sig
pub fn GlyphGlossary.contains(g: GlyphGlossary, cp: u32) -> bool
```

Returns `true` when `cp` has a registered glyph in `g`.

<div class="ref-item" id="vt-GlyphGlossary-len" data-of="vt.GlyphGlossary"><a class="ref-name" href="#vt-GlyphGlossary-len">vt.GlyphGlossary.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/protocol/glyph.blood#L225" target="_blank" rel="noopener" title="vt.GlyphGlossary.len on GitHub">pkg/vt/protocol/glyph.blood ↗</a></div>

```blood sig
pub fn GlyphGlossary.len(g: GlyphGlossary) -> u64
```

Returns the number of registered glyphs currently stored.

<div class="ref-item" id="vt-GlyphGlossary-new" data-of="vt.GlyphGlossary"><a class="ref-name" href="#vt-GlyphGlossary-new">vt.GlyphGlossary.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/protocol/glyph.blood#L213" target="_blank" rel="noopener" title="vt.GlyphGlossary.new on GitHub">pkg/vt/protocol/glyph.blood ↗</a></div>

```blood sig
pub fn GlyphGlossary.new() -> GlyphGlossary
```

Creates an empty glossary with zero heap allocations.

<div class="ref-item" id="vt-GlyphGlossary-revision" data-of="vt.GlyphGlossary"><a class="ref-name" href="#vt-GlyphGlossary-revision">vt.GlyphGlossary.revision</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/protocol/glyph.blood#L219" target="_blank" rel="noopener" title="vt.GlyphGlossary.revision on GitHub">pkg/vt/protocol/glyph.blood ↗</a></div>

```blood sig
pub fn GlyphGlossary.revision(g: GlyphGlossary) -> u64
```

Monotonic revision incremented on any glyph registration or removal.

<div class="ref-item" id="vt-GlyphGlossary-width_override" data-of="vt.GlyphGlossary"><a class="ref-name" href="#vt-GlyphGlossary-width_override">vt.GlyphGlossary.width_override</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/protocol/glyph.blood#L235" target="_blank" rel="noopener" title="vt.GlyphGlossary.width_override on GitHub">pkg/vt/protocol/glyph.blood ↗</a></div>

```blood sig
pub fn GlyphGlossary.width_override(g: GlyphGlossary, cp: u32) -> Option<u8>
```

Returns the registered cell width (`1` or `2`) for `cp`, or `.None` if absent.

</div>

<div class="ref-item" id="vt-GlyphOutline"><a class="ref-name" href="#vt-GlyphOutline">vt.GlyphOutline</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/protocol/glyph.blood#L81" target="_blank" rel="noopener" title="vt.GlyphOutline on GitHub">pkg/vt/protocol/glyph.blood ↗</a></div>

```blood sig
pub struct GlyphOutline { x_min: i16, y_min: i16, x_max: i16, y_max: i16, contour_ends: std.Vec<u16>, points: std.Vec<GlyphPoint> }
```

Decoded TrueType simple-glyph outline and header bounding box.

<div class="ref-item" id="vt-GlyphPad"><a class="ref-name" href="#vt-GlyphPad">vt.GlyphPad</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/protocol/glyph.blood#L92" target="_blank" rel="noopener" title="vt.GlyphPad on GitHub">pkg/vt/protocol/glyph.blood ↗</a></div>

```blood sig
pub struct GlyphPad { top: f32, right: f32, bottom: f32, left: f32 }
```

Fractional insets from the render span edges (`top,right,bottom,left`, each in `0.0..=1.0`).

<div class="ref-item" id="vt-GlyphPoint"><a class="ref-name" href="#vt-GlyphPoint">vt.GlyphPoint</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/protocol/glyph.blood#L73" target="_blank" rel="noopener" title="vt.GlyphPoint on GitHub">pkg/vt/protocol/glyph.blood ↗</a></div>

```blood sig
pub struct GlyphPoint { x: i32, y: i32, on_curve: bool }
```

One decoded point of a TrueType simple-glyph contour in `upm` coordinates (Y-up).

<div class="ref-item" id="vt-GlyphRegister"><a class="ref-name" href="#vt-GlyphRegister">vt.GlyphRegister</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/protocol/glyph.blood#L105" target="_blank" rel="noopener" title="vt.GlyphRegister on GitHub">pkg/vt/protocol/glyph.blood ↗</a></div>

```blood sig
pub struct GlyphRegister { cp: std.Option<u32>, format: GlyphFormat, reply: GlyphReplyMode, upm: u32, advance_width: u32, line_height: u32, cell_width: u8, size: GlyphSizeMode, align_x: GlyphAlignX, align_y: GlyphAlignY, pad: GlyphPad, invalid_options: bool, raw_payload: std.bytes.Bytes }
```

Parsed glyph registration request (`r;...;<base64-payload>`).

Any syntactically framed `r;...;<payload>` request parses so `glyph_execute` can
reply `malformed_payload` while honoring `reply=`. When `cp` is `.None` or
`invalid_options` is `true`, `glyph_execute` fails with `malformed_payload` and
echoes `cp` or `0`.

<div class="ref-item" id="vt-GraphemePool"><a class="ref-name" href="#vt-GraphemePool">vt.GraphemePool</a><a class="ref-of" href="#of-vt-GraphemePool">7 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/page/pool.blood#L21" target="_blank" rel="noopener" title="vt.GraphemePool on GitHub">pkg/vt/page/pool.blood ↗</a></div>

```blood sig
pub struct GraphemePool { scalars: std.Vec<u32>, spans: std.Vec<GraphemeSpan> }
```

Per-page storage for multi-scalar grapheme clusters referenced by `TAG_GRAPHEME` cells.

<div class="ref-members" id="of-vt-GraphemePool">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="vt-GraphemePool-append" data-of="vt.GraphemePool"><a class="ref-name" href="#vt-GraphemePool-append">vt.GraphemePool.append</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/page/pool.blood#L59" target="_blank" rel="noopener" title="vt.GraphemePool.append on GitHub">pkg/vt/page/pool.blood ↗</a></div>

```blood sig
pub fn GraphemePool.append(mut p: GraphemePool, idx: u32, extra: u32) -> u32
```

Append one scalar to an existing grapheme entry, returning the new index (or the same
index unchanged if already at `MAX_GRAPHEME_SCALARS` or if the pool is full).

<div class="ref-item" id="vt-GraphemePool-clear" data-of="vt.GraphemePool"><a class="ref-name" href="#vt-GraphemePool-clear">vt.GraphemePool.clear</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/page/pool.blood#L33" target="_blank" rel="noopener" title="vt.GraphemePool.clear on GitHub">pkg/vt/page/pool.blood ↗</a></div>

```blood sig
pub fn GraphemePool.clear(mut p: GraphemePool)
```

<div class="ref-item" id="vt-GraphemePool-get" data-of="vt.GraphemePool"><a class="ref-name" href="#vt-GraphemePool-get">vt.GraphemePool.get</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/page/pool.blood#L101" target="_blank" rel="noopener" title="vt.GraphemePool.get on GitHub">pkg/vt/page/pool.blood ↗</a></div>

```blood sig
pub fn GraphemePool.get(p: GraphemePool, idx: u32) -> [u32]
```

Return the scalars for entry `idx` as a view (empty if out of bounds).

<div class="ref-item" id="vt-GraphemePool-len" data-of="vt.GraphemePool"><a class="ref-name" href="#vt-GraphemePool-len">vt.GraphemePool.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/page/pool.blood#L38" target="_blank" rel="noopener" title="vt.GraphemePool.len on GitHub">pkg/vt/page/pool.blood ↗</a></div>

```blood sig
pub fn GraphemePool.len(p: GraphemePool) -> u64
```

<div class="ref-item" id="vt-GraphemePool-new" data-of="vt.GraphemePool"><a class="ref-name" href="#vt-GraphemePool-new">vt.GraphemePool.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/page/pool.blood#L26" target="_blank" rel="noopener" title="vt.GraphemePool.new on GitHub">pkg/vt/page/pool.blood ↗</a></div>

```blood sig
pub fn GraphemePool.new() -> GraphemePool
```

<div class="ref-item" id="vt-GraphemePool-push_pair" data-of="vt.GraphemePool"><a class="ref-name" href="#vt-GraphemePool-push_pair">vt.GraphemePool.push_pair</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/page/pool.blood#L44" target="_blank" rel="noopener" title="vt.GraphemePool.push_pair on GitHub">pkg/vt/page/pool.blood ↗</a></div>

```blood sig
pub fn GraphemePool.push_pair(mut p: GraphemePool, base: u32, extra: u32) -> Option<u32>
```

Allocate a new 2-scalar grapheme entry `(base, extra)`. Returns `Option.None` if full.

<div class="ref-item" id="vt-GraphemePool-push_slice" data-of="vt.GraphemePool"><a class="ref-name" href="#vt-GraphemePool-push_slice">vt.GraphemePool.push_slice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/page/pool.blood#L84" target="_blank" rel="noopener" title="vt.GraphemePool.push_slice on GitHub">pkg/vt/page/pool.blood ↗</a></div>

```blood sig
pub fn GraphemePool.push_slice(mut p: GraphemePool, src: [u32]) -> Option<u32>
```

Copy a slice of scalars into this pool (used when copying rows across pages).

</div>

<div class="ref-item" id="vt-GridSize"><a class="ref-name" href="#vt-GridSize">vt.GridSize</a><a class="ref-of" href="#of-vt-GridSize">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/terminal.blood#L14" target="_blank" rel="noopener" title="vt.GridSize on GitHub">pkg/vt/terminal.blood ↗</a></div>

```blood sig
pub struct GridSize { rows: u64, cols: u64 }
```

Terminal viewport dimensions in cells.

<div class="ref-members" id="of-vt-GridSize">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="vt-GridSize-new" data-of="vt.GridSize"><a class="ref-name" href="#vt-GridSize-new">vt.GridSize.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/terminal.blood#L20" target="_blank" rel="noopener" title="vt.GridSize.new on GitHub">pkg/vt/terminal.blood ↗</a></div>

```blood sig
pub fn GridSize.new(rows: u64, cols: u64) -> GridSize
```

</div>

<div class="ref-item" id="vt-HtmlFormatOptions"><a class="ref-name" href="#vt-HtmlFormatOptions">vt.HtmlFormatOptions</a><a class="ref-of" href="#of-vt-HtmlFormatOptions">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/format/html.blood#L12" target="_blank" rel="noopener" title="vt.HtmlFormatOptions on GitHub">pkg/vt/format/html.blood ↗</a></div>

```blood sig
pub struct HtmlFormatOptions { max_scrollback: u64, include_palette_css: bool, inline_styles: bool, wrap_screen: bool, trim_trailing_spaces: bool, reverse_video: bool }
```

Options controlling full-screen and scrollback HTML serialization.

<div class="ref-members" id="of-vt-HtmlFormatOptions">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="vt-HtmlFormatOptions-default" data-of="vt.HtmlFormatOptions"><a class="ref-name" href="#vt-HtmlFormatOptions-default">vt.HtmlFormatOptions.default</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/format/html.blood#L22" target="_blank" rel="noopener" title="vt.HtmlFormatOptions.default on GitHub">pkg/vt/format/html.blood ↗</a></div>

```blood sig
pub fn HtmlFormatOptions.default(max_scrollback: u64) -> HtmlFormatOptions
```

Default HTML options with inline styles, outer screen wrapper, and trailing-space trimming.

</div>

<div class="ref-item" id="vt-Hyperlink"><a class="ref-name" href="#vt-Hyperlink">vt.Hyperlink</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/page/pool.blood#L113" target="_blank" rel="noopener" title="vt.Hyperlink on GitHub">pkg/vt/page/pool.blood ↗</a></div>

```blood sig
pub struct Hyperlink { id: str, uri: str }
```

An OSC 8 hyperlink (`id` is empty when omitted).

<div class="ref-item" id="vt-KeyEncodeConfig"><a class="ref-name" href="#vt-KeyEncodeConfig">vt.KeyEncodeConfig</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/encode.blood#L168" target="_blank" rel="noopener" title="vt.KeyEncodeConfig on GitHub">pkg/vt/encode.blood ↗</a></div>

```blood sig
pub struct KeyEncodeConfig { modes: Modes, kitty: KittyFlags, option_as_alt: OptionAsAlt }
```

Snapshot of terminal mode inputs governing key serialization.

<div class="ref-item" id="vt-KeyEvent"><a class="ref-name" href="#vt-KeyEvent">vt.KeyEvent</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/encode.blood#L157" target="_blank" rel="noopener" title="vt.KeyEvent on GitHub">pkg/vt/encode.blood ↗</a></div>

```blood sig
pub struct KeyEvent { key: Key, mods: KeyMods, action: KeyAction, text: str, shifted_key: std.Option<u32>, base_layout_key: std.Option<u32> }
```

Host keyboard event to serialize for a PTY.

<div class="ref-item" id="vt-KeyMods"><a class="ref-name" href="#vt-KeyMods">vt.KeyMods</a><a class="ref-of" href="#of-vt-KeyMods">5 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/encode.blood#L33" target="_blank" rel="noopener" title="vt.KeyMods on GitHub">pkg/vt/encode.blood ↗</a></div>

```blood sig
pub struct KeyMods { shift: bool, alt: bool, ctrl: bool, super_key: bool, caps_lock: bool, num_lock: bool, alt_side: KeySide }
```

Active keyboard modifier flags.

<div class="ref-members" id="of-vt-KeyMods">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="vt-KeyMods-from_ui_bits" data-of="vt.KeyMods"><a class="ref-name" href="#vt-KeyMods-from_ui_bits">vt.KeyMods.from_ui_bits</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/encode.blood#L87" target="_blank" rel="noopener" title="vt.KeyMods.from_ui_bits on GitHub">pkg/vt/encode.blood ↗</a></div>

```blood sig
pub fn KeyMods.from_ui_bits(bits: u8) -> KeyMods
```

Construct `KeyMods` from `ui.tokens.MOD_*` bits (lock flags default to `false`).

<div class="ref-item" id="vt-KeyMods-none" data-of="vt.KeyMods"><a class="ref-name" href="#vt-KeyMods-none">vt.KeyMods.none</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/encode.blood#L43" target="_blank" rel="noopener" title="vt.KeyMods.none on GitHub">pkg/vt/encode.blood ↗</a></div>

```blood sig
pub fn KeyMods.none() -> KeyMods
```

<div class="ref-item" id="vt-KeyMods-to_kitty_bits" data-of="vt.KeyMods"><a class="ref-name" href="#vt-KeyMods-to_kitty_bits">vt.KeyMods.to_kitty_bits</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/encode.blood#L63" target="_blank" rel="noopener" title="vt.KeyMods.to_kitty_bits on GitHub">pkg/vt/encode.blood ↗</a></div>

```blood sig
pub fn KeyMods.to_kitty_bits(m: KeyMods) -> u8
```

Encode modifiers to the Kitty keyboard protocol bitmask (0-based, before adding 1).

<div class="ref-item" id="vt-KeyMods-to_ui_bits" data-of="vt.KeyMods"><a class="ref-name" href="#vt-KeyMods-to_ui_bits">vt.KeyMods.to_ui_bits</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/encode.blood#L76" target="_blank" rel="noopener" title="vt.KeyMods.to_ui_bits on GitHub">pkg/vt/encode.blood ↗</a></div>

```blood sig
pub fn KeyMods.to_ui_bits(m: KeyMods) -> u8
```

Convert the four core modifiers to `ui.tokens.MOD_*` bits.

<div class="ref-item" id="vt-KeyMods-with_alt_side" data-of="vt.KeyMods"><a class="ref-name" href="#vt-KeyMods-with_alt_side">vt.KeyMods.with_alt_side</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/encode.blood#L57" target="_blank" rel="noopener" title="vt.KeyMods.with_alt_side on GitHub">pkg/vt/encode.blood ↗</a></div>

```blood sig
pub fn KeyMods.with_alt_side(m: KeyMods, side: KeySide) -> KeyMods
```

Return a copy of `m` with its Alt/Option side set to `side`.

</div>

<div class="ref-item" id="vt-KittyClipboard"><a class="ref-name" href="#vt-KittyClipboard">vt.KittyClipboard</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/protocol/osc_ext.blood#L187" target="_blank" rel="noopener" title="vt.KittyClipboard on GitHub">pkg/vt/protocol/osc_ext.blood ↗</a></div>

```blood sig
pub struct KittyClipboard { kind: str, metadata: std.Vec<KittyKv>, payload: std.Option<std.bytes.Bytes> }
```

Parsed OSC 5522 (Kitty multi-MIME clipboard) packet.

`payload` is `.None` when no `;` delimiter was present and `.Some(bytes)`
(including empty, preserving raw non-UTF-8 bytes) when `;` was present,
matching `kitty_clipboard_protocol.zig`.

<div class="ref-item" id="vt-KittyCommand"><a class="ref-name" href="#vt-KittyCommand">vt.KittyCommand</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/kitty/graphics.blood#L116" target="_blank" rel="noopener" title="vt.KittyCommand on GitHub">pkg/vt/kitty/graphics.blood ↗</a></div>

```blood sig
pub struct KittyCommand { action: KittyAction, format: KittyFormat, format_unknown: bool, medium: KittyMedium, zlib: bool, more: bool, quiet: KittyQuiet, image_id: u32, image_number: u32, placement_id: u32, width: u32, height: u32, src_x: u32, src_y: u32, src_w: u32, src_h: u32, cell_x_off: u32, cell_y_off: u32, cols: u32, rows: u32, no_cursor_move: bool, is_virtual: bool, z_index: i32, delete: KittyDeleteSpec, parent_image_id: u32, parent_placement_id: u32, rel_col: i32, rel_row: i32, data_size: u64, data_offset: u64, base_frame: u32, edit_frame: u32, root_frame: u32, gap_ms: i32, bg_rgba: u32, composition: KittyComposition, anim_state: std.Option<KittyAnimState>, loops: std.Option<u32>, has_format: bool, has_zlib: bool, has_delete: bool, payload_start: u64 }
```

Parsed Kitty graphics APC command (`ESC _ G <control>;<payload> ST`, slice starting after `G`).

Key mapping follows `graphics_command.zig`:
- `a=f`: `s/v` -> `width/height`, `x/y` -> `src_x/src_y`, `c` -> `base_frame`, `r` -> `edit_frame`,
  `z` -> `gap_ms`, `X` -> `composition`, `Y` -> `bg_rgba`.
- `a=a`: `s` -> `anim_state`, `v` -> `loops`, `r` -> `edit_frame`, `z` -> `gap_ms`, `c` -> `root_frame`.
- `a=c`: `c` -> `base_frame` (dest), `r` -> `edit_frame` (src), `w/h` -> `src_w/src_h`,
  `x/y` -> `src_x/src_y` (dest offset), `X/Y` -> `cell_x_off/cell_y_off` (src offset), `C` -> `composition`.
- `a=d`: `x/y` -> `src_x/src_y`, `z` -> `z_index`, `r` -> `edit_frame`.

<div class="ref-item" id="vt-KittyDeleteSpec"><a class="ref-name" href="#vt-KittyDeleteSpec">vt.KittyDeleteSpec</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/kitty/graphics.blood#L78" target="_blank" rel="noopener" title="vt.KittyDeleteSpec on GitHub">pkg/vt/kitty/graphics.blood ↗</a></div>

```blood sig
pub struct KittyDeleteSpec { target: KittyDeleteTarget, free_data: bool }
```

Deletion selector paired with whether an uppercase code requests freeing unreferenced images.

<div class="ref-item" id="vt-KittyExecResult"><a class="ref-name" href="#vt-KittyExecResult">vt.KittyExecResult</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/kitty/graphics.blood#L240" target="_blank" rel="noopener" title="vt.KittyExecResult on GitHub">pkg/vt/kitty/graphics.blood ↗</a></div>

```blood sig
pub struct KittyExecResult { reply: std.Option<std.bytes.Bytes>, cursor_dx: u32, cursor_dy: u32, dirty: bool }
```

Outcome of executing one Kitty graphics APC payload against a `KittyGraphicsStore`.

<div class="ref-item" id="vt-KittyFeedStep"><a class="ref-name" href="#vt-KittyFeedStep">vt.KittyFeedStep</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/kitty/graphics.blood#L272" target="_blank" rel="noopener" title="vt.KittyFeedStep on GitHub">pkg/vt/kitty/graphics.blood ↗</a></div>

```blood sig
pub struct KittyFeedStep { consumed: u64, request: std.Option<KittyTransferRequest> }
```

Result of `Terminal.feed_until_kitty_transfer`.

<div class="ref-item" id="vt-KittyFlags"><a class="ref-name" href="#vt-KittyFlags">vt.KittyFlags</a><a class="ref-of" href="#of-vt-KittyFlags">11 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/modes.blood#L96" target="_blank" rel="noopener" title="vt.KittyFlags on GitHub">pkg/vt/modes.blood ↗</a></div>

```blood sig
pub struct KittyFlags
```

Sealed 5-bit Kitty keyboard protocol progressive-enhancement mask.

<div class="ref-members" id="of-vt-KittyFlags">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="vt-KittyFlags-alternate_keys" data-of="vt.KittyFlags"><a class="ref-name" href="#vt-KittyFlags-alternate_keys">vt.KittyFlags.alternate_keys</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/modes.blood#L136" target="_blank" rel="noopener" title="vt.KittyFlags.alternate_keys on GitHub">pkg/vt/modes.blood ↗</a></div>

```blood sig
pub fn KittyFlags.alternate_keys(f: KittyFlags) -> bool
```

<div class="ref-item" id="vt-KittyFlags-apply" data-of="vt.KittyFlags"><a class="ref-name" href="#vt-KittyFlags-apply">vt.KittyFlags.apply</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/modes.blood#L151" target="_blank" rel="noopener" title="vt.KittyFlags.apply on GitHub">pkg/vt/modes.blood ↗</a></div>

```blood sig
pub fn KittyFlags.apply(f: KittyFlags, op: KittyModeOp, other: KittyFlags) -> KittyFlags
```

<div class="ref-item" id="vt-KittyFlags-bits" data-of="vt.KittyFlags"><a class="ref-name" href="#vt-KittyFlags-bits">vt.KittyFlags.bits</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/modes.blood#L111" target="_blank" rel="noopener" title="vt.KittyFlags.bits on GitHub">pkg/vt/modes.blood ↗</a></div>

```blood sig
pub fn KittyFlags.bits(f: KittyFlags) -> u8
```

<div class="ref-item" id="vt-KittyFlags-disambiguate" data-of="vt.KittyFlags"><a class="ref-name" href="#vt-KittyFlags-disambiguate">vt.KittyFlags.disambiguate</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/modes.blood#L126" target="_blank" rel="noopener" title="vt.KittyFlags.disambiguate on GitHub">pkg/vt/modes.blood ↗</a></div>

```blood sig
pub fn KittyFlags.disambiguate(f: KittyFlags) -> bool
```

<div class="ref-item" id="vt-KittyFlags-empty" data-of="vt.KittyFlags"><a class="ref-name" href="#vt-KittyFlags-empty">vt.KittyFlags.empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/modes.blood#L101" target="_blank" rel="noopener" title="vt.KittyFlags.empty on GitHub">pkg/vt/modes.blood ↗</a></div>

```blood sig
pub fn KittyFlags.empty() -> KittyFlags
```

<div class="ref-item" id="vt-KittyFlags-event_types" data-of="vt.KittyFlags"><a class="ref-name" href="#vt-KittyFlags-event_types">vt.KittyFlags.event_types</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/modes.blood#L131" target="_blank" rel="noopener" title="vt.KittyFlags.event_types on GitHub">pkg/vt/modes.blood ↗</a></div>

```blood sig
pub fn KittyFlags.event_types(f: KittyFlags) -> bool
```

<div class="ref-item" id="vt-KittyFlags-from_bits" data-of="vt.KittyFlags"><a class="ref-name" href="#vt-KittyFlags-from_bits">vt.KittyFlags.from_bits</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/modes.blood#L106" target="_blank" rel="noopener" title="vt.KittyFlags.from_bits on GitHub">pkg/vt/modes.blood ↗</a></div>

```blood sig
pub fn KittyFlags.from_bits(bits: u8) -> KittyFlags
```

<div class="ref-item" id="vt-KittyFlags-has" data-of="vt.KittyFlags"><a class="ref-name" href="#vt-KittyFlags-has">vt.KittyFlags.has</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/modes.blood#L121" target="_blank" rel="noopener" title="vt.KittyFlags.has on GitHub">pkg/vt/modes.blood ↗</a></div>

```blood sig
pub fn KittyFlags.has(f: KittyFlags, mask: u8) -> bool
```

<div class="ref-item" id="vt-KittyFlags-is_empty" data-of="vt.KittyFlags"><a class="ref-name" href="#vt-KittyFlags-is_empty">vt.KittyFlags.is_empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/modes.blood#L116" target="_blank" rel="noopener" title="vt.KittyFlags.is_empty on GitHub">pkg/vt/modes.blood ↗</a></div>

```blood sig
pub fn KittyFlags.is_empty(f: KittyFlags) -> bool
```

<div class="ref-item" id="vt-KittyFlags-report_all" data-of="vt.KittyFlags"><a class="ref-name" href="#vt-KittyFlags-report_all">vt.KittyFlags.report_all</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/modes.blood#L141" target="_blank" rel="noopener" title="vt.KittyFlags.report_all on GitHub">pkg/vt/modes.blood ↗</a></div>

```blood sig
pub fn KittyFlags.report_all(f: KittyFlags) -> bool
```

<div class="ref-item" id="vt-KittyFlags-report_text" data-of="vt.KittyFlags"><a class="ref-name" href="#vt-KittyFlags-report_text">vt.KittyFlags.report_text</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/modes.blood#L146" target="_blank" rel="noopener" title="vt.KittyFlags.report_text on GitHub">pkg/vt/modes.blood ↗</a></div>

```blood sig
pub fn KittyFlags.report_text(f: KittyFlags) -> bool
```

</div>

<div class="ref-item" id="vt-KittyFrame"><a class="ref-name" href="#vt-KittyFrame">vt.KittyFrame</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/kitty/graphics.blood#L169" target="_blank" rel="noopener" title="vt.KittyFrame on GitHub">pkg/vt/kitty/graphics.blood ↗</a></div>

```blood sig
pub struct KittyFrame { number: u32, width: u32, height: u32, x: u32, y: u32, gap_ms: i32, base_frame: u32, composition: KittyComposition, bg_rgba: u32, data: KittyImageData, data_gen: u64 }
```

One extra animation frame (`number` is 1-based, starting at `2`; root frame is `1`).

<div class="ref-item" id="vt-KittyGraphicsStore"><a class="ref-name" href="#vt-KittyGraphicsStore">vt.KittyGraphicsStore</a><a class="ref-of" href="#of-vt-KittyGraphicsStore">20 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/kitty/graphics.blood#L296" target="_blank" rel="noopener" title="vt.KittyGraphicsStore on GitHub">pkg/vt/kitty/graphics.blood ↗</a></div>

```blood sig
pub struct KittyGraphicsStore { images: std.Vec<KittyImage>, placements: std.Vec<KittyPlacement>, max_bytes: u64, .. }
```

Bounded pure-Blood Kitty graphics store (zero heap allocations when empty).
`images` are shared across primary and alternate screens in ascending insertion/replacement
order so index `0` is oldest for FIFO eviction; `placements` are keyed per `alt_screen`.

<div class="ref-members" id="of-vt-KittyGraphicsStore">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="vt-KittyGraphicsStore-advance_frame" data-of="vt.KittyGraphicsStore"><a class="ref-name" href="#vt-KittyGraphicsStore-advance_frame">vt.KittyGraphicsStore.advance_frame</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/kitty/graphics.blood#L3796" target="_blank" rel="noopener" title="vt.KittyGraphicsStore.advance_frame on GitHub">pkg/vt/kitty/graphics.blood ↗</a></div>

```blood sig
pub fn KittyGraphicsStore.advance_frame(mut st: KittyGraphicsStore, image_id: u32) -> Option<u32>
```

Advances `current_frame` to the next non-gapless (`gap_ms > 0`) frame when `image_id` is
`.Running` or `.Loading`, returning the new 1-based frame number. In `.Loading` mode,
playback parks on the last frame instead of wrapping or counting a loop.

<div class="ref-item" id="vt-KittyGraphicsStore-advance_frame_at" data-of="vt.KittyGraphicsStore"><a class="ref-name" href="#vt-KittyGraphicsStore-advance_frame_at">vt.KittyGraphicsStore.advance_frame_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/kitty/graphics.blood#L3805" target="_blank" rel="noopener" title="vt.KittyGraphicsStore.advance_frame_at on GitHub">pkg/vt/kitty/graphics.blood ↗</a></div>

```blood sig
pub fn KittyGraphicsStore.advance_frame_at(mut st: KittyGraphicsStore, idx: u64) -> Option<u32>
```

Same as `advance_frame`, addressed directly by index into `st.images` to avoid linear lookup.

<div class="ref-item" id="vt-KittyGraphicsStore-apply_remapped_anchors" data-of="vt.KittyGraphicsStore"><a class="ref-name" href="#vt-KittyGraphicsStore-apply_remapped_anchors">vt.KittyGraphicsStore.apply_remapped_anchors</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/kitty/graphics.blood#L3701" target="_blank" rel="noopener" title="vt.KittyGraphicsStore.apply_remapped_anchors on GitHub">pkg/vt/kitty/graphics.blood ↗</a></div>

```blood sig
pub fn KittyGraphicsStore.apply_remapped_anchors(mut st: KittyGraphicsStore, alt_screen: bool, placement_indices: [u64], new_abs_rows: [u64], new_row_ids: [RowId], new_cols: [u32], alive: [bool])
```

Applies remapped `.Absolute` anchor coordinates on `alt_screen` and removes entries with
`alive[k] == false`, cascading removal to `.Relative` descendants while preserving stored images.
Allocates no heap memory when `st` holds no placements or no entries are removed.

<div class="ref-item" id="vt-KittyGraphicsStore-clear_all" data-of="vt.KittyGraphicsStore"><a class="ref-name" href="#vt-KittyGraphicsStore-clear_all">vt.KittyGraphicsStore.clear_all</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/kitty/graphics.blood#L3635" target="_blank" rel="noopener" title="vt.KittyGraphicsStore.clear_all on GitHub">pkg/vt/kitty/graphics.blood ↗</a></div>

```blood sig
pub fn KittyGraphicsStore.clear_all(mut st: KittyGraphicsStore)
```

Drops all images, placements, and pending chunk state.

<div class="ref-item" id="vt-KittyGraphicsStore-clear_screen" data-of="vt.KittyGraphicsStore"><a class="ref-name" href="#vt-KittyGraphicsStore-clear_screen">vt.KittyGraphicsStore.clear_screen</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/kitty/graphics.blood#L3591" target="_blank" rel="noopener" title="vt.KittyGraphicsStore.clear_screen on GitHub">pkg/vt/kitty/graphics.blood ↗</a></div>

```blood sig
pub fn KittyGraphicsStore.clear_screen(mut st: KittyGraphicsStore, alt_screen: bool)
```

Removes all placements belonging to `alt_screen`, preserving stored images and the other screen.

<div class="ref-item" id="vt-KittyGraphicsStore-collect_absolute_anchors" data-of="vt.KittyGraphicsStore"><a class="ref-name" href="#vt-KittyGraphicsStore-collect_absolute_anchors">vt.KittyGraphicsStore.collect_absolute_anchors</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/kitty/graphics.blood#L3680" target="_blank" rel="noopener" title="vt.KittyGraphicsStore.collect_absolute_anchors on GitHub">pkg/vt/kitty/graphics.blood ↗</a></div>

```blood sig
pub fn KittyGraphicsStore.collect_absolute_anchors(st: KittyGraphicsStore, alt_screen: bool) -> Vec<(u64, u64, u32)>
```

Collects `(placement_idx, abs_row, col)` for every `.Absolute` placement on `alt_screen`.
Allocates no heap memory when `st` holds no placements.

<div class="ref-item" id="vt-KittyGraphicsStore-execute" data-of="vt.KittyGraphicsStore"><a class="ref-name" href="#vt-KittyGraphicsStore-execute">vt.KittyGraphicsStore.execute</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/kitty/graphics.blood#L3352" target="_blank" rel="noopener" title="vt.KittyGraphicsStore.execute on GitHub">pkg/vt/kitty/graphics.blood ↗</a></div>

```blood sig
pub fn KittyGraphicsStore.execute(mut st: KittyGraphicsStore, payload: [u8], cursor_row: u32, cursor_col: u32, abs_row: u64, row_id: RowId, alt_screen: bool, grid: GridSize, pixel_size: Option<PixelSize>) -> KittyExecResult
```

Executes one Kitty graphics APC payload (bytes immediately after `ESC _ G`).

<div class="ref-item" id="vt-KittyGraphicsStore-find_by_number" data-of="vt.KittyGraphicsStore"><a class="ref-name" href="#vt-KittyGraphicsStore-find_by_number">vt.KittyGraphicsStore.find_by_number</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/kitty/graphics.blood#L3556" target="_blank" rel="noopener" title="vt.KittyGraphicsStore.find_by_number on GitHub">pkg/vt/kitty/graphics.blood ↗</a></div>

```blood sig
pub fn KittyGraphicsStore.find_by_number(st: KittyGraphicsStore, num: u32) -> Option<u32>
```

Returns the image ID of the newest image carrying `number == num`, or `.None` if absent.

<div class="ref-item" id="vt-KittyGraphicsStore-get_image" data-of="vt.KittyGraphicsStore"><a class="ref-name" href="#vt-KittyGraphicsStore-get_image">vt.KittyGraphicsStore.get_image</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/kitty/graphics.blood#L3544" target="_blank" rel="noopener" title="vt.KittyGraphicsStore.get_image on GitHub">pkg/vt/kitty/graphics.blood ↗</a></div>

```blood sig
pub fn KittyGraphicsStore.get_image(st: KittyGraphicsStore, id: u32) -> Option<u64>
```

Returns the index in `st.images` of the image with `id`, or `.None` if absent.

<div class="ref-item" id="vt-KittyGraphicsStore-has_pending_transmission" data-of="vt.KittyGraphicsStore"><a class="ref-name" href="#vt-KittyGraphicsStore-has_pending_transmission">vt.KittyGraphicsStore.has_pending_transmission</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/kitty/graphics.blood#L3521" target="_blank" rel="noopener" title="vt.KittyGraphicsStore.has_pending_transmission on GitHub">pkg/vt/kitty/graphics.blood ↗</a></div>

```blood sig
pub fn KittyGraphicsStore.has_pending_transmission(st: KittyGraphicsStore) -> bool
```

Returns `true` when an incomplete multi-chunk (`m=1`) transmission is buffered in `st`.

<div class="ref-item" id="vt-KittyGraphicsStore-image_count" data-of="vt.KittyGraphicsStore"><a class="ref-name" href="#vt-KittyGraphicsStore-image_count">vt.KittyGraphicsStore.image_count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/kitty/graphics.blood#L3527" target="_blank" rel="noopener" title="vt.KittyGraphicsStore.image_count on GitHub">pkg/vt/kitty/graphics.blood ↗</a></div>

```blood sig
pub fn KittyGraphicsStore.image_count(st: KittyGraphicsStore) -> u64
```

Number of currently stored images.

<div class="ref-item" id="vt-KittyGraphicsStore-new" data-of="vt.KittyGraphicsStore"><a class="ref-name" href="#vt-KittyGraphicsStore-new">vt.KittyGraphicsStore.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/kitty/graphics.blood#L3330" target="_blank" rel="noopener" title="vt.KittyGraphicsStore.new on GitHub">pkg/vt/kitty/graphics.blood ↗</a></div>

```blood sig
pub fn KittyGraphicsStore.new() -> KittyGraphicsStore
```

Creates an empty `KittyGraphicsStore` capped at `KITTY_DEFAULT_MAX_BYTES` (zero heap allocations).

<div class="ref-item" id="vt-KittyGraphicsStore-place_rgba" data-of="vt.KittyGraphicsStore"><a class="ref-name" href="#vt-KittyGraphicsStore-place_rgba">vt.KittyGraphicsStore.place_rgba</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/kitty/graphics.blood#L3446" target="_blank" rel="noopener" title="vt.KittyGraphicsStore.place_rgba on GitHub">pkg/vt/kitty/graphics.blood ↗</a></div>

```blood sig
pub fn KittyGraphicsStore.place_rgba(mut st: KittyGraphicsStore, width: u32, height: u32, move rgba: Vec<u8>, cursor_col: u32, abs_row: u64, row_id: RowId, alt_screen: bool, grid: GridSize, pixel_size: Option<PixelSize>) -> KittyExecResult
```

Stores and places a decoded RGBA8888 image (such as a DEC Sixel bitmap) without emitting a
Kitty APC reply or disturbing any in-progress chunked Kitty transmission.

Allocated images share this store's image ID space (skipping any pending chunked Kitty
explicit `image_id`) and FIFO eviction queue with Kitty images, so subsequent Kitty explicit-ID
replacements or deletions apply uniformly. Honors `st.max_bytes` and `KITTY_MAX_PLACEMENTS`;
if validation fails or the store has no room, the store is left unchanged and an empty result
is returned.

<div class="ref-item" id="vt-KittyGraphicsStore-placement_count" data-of="vt.KittyGraphicsStore"><a class="ref-name" href="#vt-KittyGraphicsStore-placement_count">vt.KittyGraphicsStore.placement_count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/kitty/graphics.blood#L3533" target="_blank" rel="noopener" title="vt.KittyGraphicsStore.placement_count on GitHub">pkg/vt/kitty/graphics.blood ↗</a></div>

```blood sig
pub fn KittyGraphicsStore.placement_count(st: KittyGraphicsStore) -> u64
```

Number of currently stored placements across both screens.

<div class="ref-item" id="vt-KittyGraphicsStore-placements_sorted" data-of="vt.KittyGraphicsStore"><a class="ref-name" href="#vt-KittyGraphicsStore-placements_sorted">vt.KittyGraphicsStore.placements_sorted</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/kitty/graphics.blood#L3567" target="_blank" rel="noopener" title="vt.KittyGraphicsStore.placements_sorted on GitHub">pkg/vt/kitty/graphics.blood ↗</a></div>

```blood sig
pub fn KittyGraphicsStore.placements_sorted(st: KittyGraphicsStore, alt_screen: bool) -> Vec<KittyPlacement>
```

Returns all placements on `alt_screen` sorted by ascending `(z_index, image_id, placement_id)`.

<div class="ref-item" id="vt-KittyGraphicsStore-prune_before_abs_row" data-of="vt.KittyGraphicsStore"><a class="ref-name" href="#vt-KittyGraphicsStore-prune_before_abs_row">vt.KittyGraphicsStore.prune_before_abs_row</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/kitty/graphics.blood#L3650" target="_blank" rel="noopener" title="vt.KittyGraphicsStore.prune_before_abs_row on GitHub">pkg/vt/kitty/graphics.blood ↗</a></div>

```blood sig
pub fn KittyGraphicsStore.prune_before_abs_row(mut st: KittyGraphicsStore, min_abs_row: u64)
```

Removes primary-screen `.Absolute` placements with `abs_row < min_abs_row` and cascades
removal to primary-screen `.Relative` descendants whose parent was removed, keeping
virtual, surviving relative, alternate-screen placements, and stored images intact.

<div class="ref-item" id="vt-KittyGraphicsStore-remap_crop_pad" data-of="vt.KittyGraphicsStore"><a class="ref-name" href="#vt-KittyGraphicsStore-remap_crop_pad">vt.KittyGraphicsStore.remap_crop_pad</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/kitty/graphics.blood#L3756" target="_blank" rel="noopener" title="vt.KittyGraphicsStore.remap_crop_pad on GitHub">pkg/vt/kitty/graphics.blood ↗</a></div>

```blood sig
pub fn KittyGraphicsStore.remap_crop_pad(mut st: KittyGraphicsStore, alt_screen: bool, min_abs_row: u64, max_cols: u32)
```

Removes `.Absolute` placements on `alt_screen` with `abs_row < min_abs_row` or
`col >= max_cols`, cascading removal to `.Relative` descendants while keeping virtual,
surviving relative, other-screen placements, and stored images intact.
Allocates no heap memory when `st` holds no placements or nothing is removed.

<div class="ref-item" id="vt-KittyGraphicsStore-revision" data-of="vt.KittyGraphicsStore"><a class="ref-name" href="#vt-KittyGraphicsStore-revision">vt.KittyGraphicsStore.revision</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/kitty/graphics.blood#L3515" target="_blank" rel="noopener" title="vt.KittyGraphicsStore.revision on GitHub">pkg/vt/kitty/graphics.blood ↗</a></div>

```blood sig
pub fn KittyGraphicsStore.revision(st: KittyGraphicsStore) -> u64
```

Monotonic revision incremented on any image, placement, or animation-frame mutation.

<div class="ref-item" id="vt-KittyGraphicsStore-used_bytes" data-of="vt.KittyGraphicsStore"><a class="ref-name" href="#vt-KittyGraphicsStore-used_bytes">vt.KittyGraphicsStore.used_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/kitty/graphics.blood#L3539" target="_blank" rel="noopener" title="vt.KittyGraphicsStore.used_bytes on GitHub">pkg/vt/kitty/graphics.blood ↗</a></div>

```blood sig
pub fn KittyGraphicsStore.used_bytes(st: KittyGraphicsStore) -> u64
```

Total payload bytes across all stored images and animation frames.

<div class="ref-item" id="vt-KittyGraphicsStore-with_limit" data-of="vt.KittyGraphicsStore"><a class="ref-name" href="#vt-KittyGraphicsStore-with_limit">vt.KittyGraphicsStore.with_limit</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/kitty/graphics.blood#L3335" target="_blank" rel="noopener" title="vt.KittyGraphicsStore.with_limit on GitHub">pkg/vt/kitty/graphics.blood ↗</a></div>

```blood sig
pub fn KittyGraphicsStore.with_limit(max_bytes: u64) -> KittyGraphicsStore
```

Creates an empty `KittyGraphicsStore` capped at `max_bytes` (zero heap allocations).

</div>

<div class="ref-item" id="vt-KittyImage"><a class="ref-name" href="#vt-KittyImage">vt.KittyImage</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/kitty/graphics.blood#L184" target="_blank" rel="noopener" title="vt.KittyImage on GitHub">pkg/vt/kitty/graphics.blood ↗</a></div>

```blood sig
pub struct KittyImage { id: u32, number: u32, width: u32, height: u32, root: KittyImageData, root_gen: u64, root_gap_ms: i32, frames: std.Vec<KittyFrame>, anim_state: KittyAnimState, anim_gen: u64, loops: u32, current_frame: u32, byte_size: u64 }
```

Stored Kitty image plus its animation frames and playback state.

<div class="ref-item" id="vt-KittyKv"><a class="ref-name" href="#vt-KittyKv">vt.KittyKv</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/protocol/osc_ext.blood#L118" target="_blank" rel="noopener" title="vt.KittyKv on GitHub">pkg/vt/protocol/osc_ext.blood ↗</a></div>

```blood sig
pub struct KittyKv { key: str, value: str }
```

Generic owned `key=value` metadata pair shared across extended OSC payloads.

<div class="ref-item" id="vt-KittyNotification"><a class="ref-name" href="#vt-KittyNotification">vt.KittyNotification</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/protocol/osc_ext.blood#L125" target="_blank" rel="noopener" title="vt.KittyNotification on GitHub">pkg/vt/protocol/osc_ext.blood ↗</a></div>

```blood sig
pub struct KittyNotification { done: bool, id: str, payload_type: str, encoding_base64: bool, urgency: KittyNotifUrgency, close_event: bool, app_name: str, icon_name: str, group: str, occasion: str, sound: str, actions: str, timeout_ms: i32, payload: str, extras: std.Vec<KittyKv> }
```

Parsed OSC 99 (Kitty desktop notification) chunk.

<div class="ref-item" id="vt-KittyPlaceholderCell"><a class="ref-name" href="#vt-KittyPlaceholderCell">vt.KittyPlaceholderCell</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/kitty/unicode.blood#L13" target="_blank" rel="noopener" title="vt.KittyPlaceholderCell on GitHub">pkg/vt/kitty/unicode.blood ↗</a></div>

```blood sig
pub struct KittyPlaceholderCell { image_id: u32, placement_id: u32, row: std.Option<u16>, col: std.Option<u16>, msb_byte: std.Option<u8> }
```

Decoded placement metadata carried by a single `U+10EEEE` placeholder cell.
`image_id` already incorporates `msb_byte` shifted into bits 24..31 when present.

<div class="ref-item" id="vt-KittyPlacement"><a class="ref-name" href="#vt-KittyPlacement">vt.KittyPlacement</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/kitty/graphics.blood#L210" target="_blank" rel="noopener" title="vt.KittyPlacement on GitHub">pkg/vt/kitty/graphics.blood ↗</a></div>

```blood sig
pub struct KittyPlacement { image_id: u32, placement_id: u32, alt_screen: bool, anchor: KittyPlacementAnchor, src_x: u32, src_y: u32, src_w: u32, src_h: u32, cell_x_off: u32, cell_y_off: u32, cols: u32, rows: u32, req_cols: u32, req_rows: u32, z_index: i32 }
```

One active placement of a stored `KittyImage` on either the primary or alternate screen.

<div class="ref-item" id="vt-KittyReply"><a class="ref-name" href="#vt-KittyReply">vt.KittyReply</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/kitty/graphics.blood#L229" target="_blank" rel="noopener" title="vt.KittyReply on GitHub">pkg/vt/kitty/graphics.blood ↗</a></div>

```blood sig
pub struct KittyReply { image_id: u32, image_number: u32, placement_id: u32, frame: u32, ok: bool, code: str, message: str }
```

Structured terminal-to-application APC response.

<div class="ref-item" id="vt-KittyStack"><a class="ref-name" href="#vt-KittyStack">vt.KittyStack</a><a class="ref-of" href="#of-vt-KittyStack">7 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/modes.blood#L166" target="_blank" rel="noopener" title="vt.KittyStack on GitHub">pkg/vt/modes.blood ↗</a></div>

```blood sig
pub struct KittyStack
```

Fixed-depth per-screen Kitty keyboard protocol flag stack (zero heap allocation).
Pushing onto a full stack drops the oldest entry at index `0`.
Inactive slots (`entries[len..]`) stay `0` so derived `Eq` and `Hash` remain canonical.

<div class="ref-members" id="of-vt-KittyStack">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="vt-KittyStack-current" data-of="vt.KittyStack"><a class="ref-name" href="#vt-KittyStack-current">vt.KittyStack.current</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/modes.blood#L184" target="_blank" rel="noopener" title="vt.KittyStack.current on GitHub">pkg/vt/modes.blood ↗</a></div>

```blood sig
pub fn KittyStack.current(s: KittyStack) -> KittyFlags
```

<div class="ref-item" id="vt-KittyStack-len" data-of="vt.KittyStack"><a class="ref-name" href="#vt-KittyStack-len">vt.KittyStack.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/modes.blood#L181" target="_blank" rel="noopener" title="vt.KittyStack.len on GitHub">pkg/vt/modes.blood ↗</a></div>

```blood sig
pub fn KittyStack.len(s: KittyStack) -> u8
```

Number of saved keyboard-protocol flag sets.

<div class="ref-item" id="vt-KittyStack-new" data-of="vt.KittyStack"><a class="ref-name" href="#vt-KittyStack-new">vt.KittyStack.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/modes.blood#L172" target="_blank" rel="noopener" title="vt.KittyStack.new on GitHub">pkg/vt/modes.blood ↗</a></div>

```blood sig
pub fn KittyStack.new() -> KittyStack
```

<div class="ref-item" id="vt-KittyStack-pop" data-of="vt.KittyStack"><a class="ref-name" href="#vt-KittyStack-pop">vt.KittyStack.pop</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/modes.blood#L207" target="_blank" rel="noopener" title="vt.KittyStack.pop on GitHub">pkg/vt/modes.blood ↗</a></div>

```blood sig
pub fn KittyStack.pop(mut s: KittyStack, count: u64)
```

<div class="ref-item" id="vt-KittyStack-push" data-of="vt.KittyStack"><a class="ref-name" href="#vt-KittyStack-push">vt.KittyStack.push</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/modes.blood#L192" target="_blank" rel="noopener" title="vt.KittyStack.push on GitHub">pkg/vt/modes.blood ↗</a></div>

```blood sig
pub fn KittyStack.push(mut s: KittyStack, flags: KittyFlags)
```

<div class="ref-item" id="vt-KittyStack-reset" data-of="vt.KittyStack"><a class="ref-name" href="#vt-KittyStack-reset">vt.KittyStack.reset</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/modes.blood#L234" target="_blank" rel="noopener" title="vt.KittyStack.reset on GitHub">pkg/vt/modes.blood ↗</a></div>

```blood sig
pub fn KittyStack.reset(mut s: KittyStack)
```

<div class="ref-item" id="vt-KittyStack-set" data-of="vt.KittyStack"><a class="ref-name" href="#vt-KittyStack-set">vt.KittyStack.set</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/modes.blood#L222" target="_blank" rel="noopener" title="vt.KittyStack.set on GitHub">pkg/vt/modes.blood ↗</a></div>

```blood sig
pub fn KittyStack.set(mut s: KittyStack, flags: KittyFlags, op: KittyModeOp)
```

</div>

<div class="ref-item" id="vt-KittyTransferRequest"><a class="ref-name" href="#vt-KittyTransferRequest">vt.KittyTransferRequest</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/kitty/graphics.blood#L261" target="_blank" rel="noopener" title="vt.KittyTransferRequest on GitHub">pkg/vt/kitty/graphics.blood ↗</a></div>

```blood sig
pub struct KittyTransferRequest { medium: KittyMedium, path: str, offset: u64, size: u64, max_bytes: u64, is_query: bool }
```

Decoded request for an external Kitty graphics payload (`t=f`, `t=t`, or `t=s`).

<div class="ref-item" id="vt-KittyVirtualRun"><a class="ref-name" href="#vt-KittyVirtualRun">vt.KittyVirtualRun</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/kitty/unicode.blood#L23" target="_blank" rel="noopener" title="vt.KittyVirtualRun on GitHub">pkg/vt/kitty/unicode.blood ↗</a></div>

```blood sig
pub struct KittyVirtualRun { image_id: u32, placement_id: u32, row: u64, col: u64, src_row: u32, src_col: u32, width_cols: u32, height_rows: u32 }
```

A contiguous horizontal run of compatible `U+10EEEE` placeholder cells on one viewport row.

<div class="ref-item" id="vt-LinkPool"><a class="ref-name" href="#vt-LinkPool">vt.LinkPool</a><a class="ref-of" href="#of-vt-LinkPool">10 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/page/pool.blood#L140" target="_blank" rel="noopener" title="vt.LinkPool on GitHub">pkg/vt/page/pool.blood ↗</a></div>

```blood sig
pub struct LinkPool { links: std.Vec<Hyperlink>, refcounts: std.Vec<u32>, free_ids: std.Vec<u16>, buckets: std.Vec<u16>, bucket_used: u64, cell_links: std.Vec<u16>, live_links: u64, total_bytes: u64, has_bindings: bool, epoch: u64 }
```

Per-page reference-counted OSC 8 hyperlink pool and lazy `O(1)` per-cell 1-based ID map.
Slot `0` is an unused sentinel so `0` means unbound/empty, `0xFFFF` is a hash tombstone,
and live IDs occupy `1..=MAX_PAGE_LINKS`. Dropping the final binding of a link immediately
frees its slot and string bytes in `O(1)` amortized time and bumps `epoch` (skipping `0`).
All buffers stay empty on unlinked pages.

<div class="ref-members" id="of-vt-LinkPool">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="vt-LinkPool-bind" data-of="vt.LinkPool"><a class="ref-name" href="#vt-LinkPool-bind">vt.LinkPool.bind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/page/pool.blood#L280" target="_blank" rel="noopener" title="vt.LinkPool.bind on GitHub">pkg/vt/page/pool.blood ↗</a></div>

```blood sig
pub fn LinkPool.bind(mut p: LinkPool, cell_off: u32, link_id: u16)
```

Bind `cell_off` to an existing live 1-based `link_id` (`0` unbinds).

<div class="ref-item" id="vt-LinkPool-clear" data-of="vt.LinkPool"><a class="ref-name" href="#vt-LinkPool-clear">vt.LinkPool.clear</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/page/pool.blood#L168" target="_blank" rel="noopener" title="vt.LinkPool.clear on GitHub">pkg/vt/page/pool.blood ↗</a></div>

```blood sig
pub fn LinkPool.clear(mut p: LinkPool)
```

<div class="ref-item" id="vt-LinkPool-copy_range" data-of="vt.LinkPool"><a class="ref-name" href="#vt-LinkPool-copy_range">vt.LinkPool.copy_range</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/page/pool.blood#L432" target="_blank" rel="noopener" title="vt.LinkPool.copy_range on GitHub">pkg/vt/page/pool.blood ↗</a></div>

```blood sig
pub fn LinkPool.copy_range(mut p: LinkPool, dst_off: u64, src_off: u64, count: u64)
```

Shift/copy `count` cell link IDs from `src_off` to `dst_off` (handles overlap).

<div class="ref-item" id="vt-LinkPool-get_for_cell" data-of="vt.LinkPool"><a class="ref-name" href="#vt-LinkPool-get_for_cell">vt.LinkPool.get_for_cell</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/page/pool.blood#L468" target="_blank" rel="noopener" title="vt.LinkPool.get_for_cell on GitHub">pkg/vt/page/pool.blood ↗</a></div>

```blood sig
pub fn LinkPool.get_for_cell(p: LinkPool, cell_off: u32) -> Option<Hyperlink>
```

<div class="ref-item" id="vt-LinkPool-get_id_for_cell" data-of="vt.LinkPool"><a class="ref-name" href="#vt-LinkPool-get_id_for_cell">vt.LinkPool.get_id_for_cell</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/page/pool.blood#L462" target="_blank" rel="noopener" title="vt.LinkPool.get_id_for_cell on GitHub">pkg/vt/page/pool.blood ↗</a></div>

```blood sig
pub fn LinkPool.get_id_for_cell(p: LinkPool, cell_off: u32) -> u16
```

<div class="ref-item" id="vt-LinkPool-intern_and_bind" data-of="vt.LinkPool"><a class="ref-name" href="#vt-LinkPool-intern_and_bind">vt.LinkPool.intern_and_bind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/page/pool.blood#L319" target="_blank" rel="noopener" title="vt.LinkPool.intern_and_bind on GitHub">pkg/vt/page/pool.blood ↗</a></div>

```blood sig
pub fn LinkPool.intern_and_bind(mut p: LinkPool, cell_off: u32, id: str, uri: str) -> Option<u16>
```

Atomically intern `(id, uri)` and bind it to `cell_off`, returning the 1-based ID or
`Option.None` if `MAX_PAGE_LINKS` or `MAX_PAGE_LINK_BYTES` is full with live links.

<div class="ref-item" id="vt-LinkPool-new" data-of="vt.LinkPool"><a class="ref-name" href="#vt-LinkPool-new">vt.LinkPool.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/page/pool.blood#L153" target="_blank" rel="noopener" title="vt.LinkPool.new on GitHub">pkg/vt/page/pool.blood ↗</a></div>

```blood sig
pub fn LinkPool.new() -> LinkPool
```

<div class="ref-item" id="vt-LinkPool-rebuild_buckets" data-of="vt.LinkPool"><a class="ref-name" href="#vt-LinkPool-rebuild_buckets">vt.LinkPool.rebuild_buckets</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/page/pool.blood#L232" target="_blank" rel="noopener" title="vt.LinkPool.rebuild_buckets on GitHub">pkg/vt/page/pool.blood ↗</a></div>

```blood sig
pub fn LinkPool.rebuild_buckets(mut p: LinkPool) -> bool
```

Rebuild the open-addressed lookup buckets from `p.links` / `p.refcounts` (used after decode).
Returns `false` without modifying `p.buckets` or `p.bucket_used` if any two live entries
(`refcounts[i] > 0` for `i >= 1`) share the same `(id, uri)`.

<div class="ref-item" id="vt-LinkPool-unbind" data-of="vt.LinkPool"><a class="ref-name" href="#vt-LinkPool-unbind">vt.LinkPool.unbind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/page/pool.blood#L404" target="_blank" rel="noopener" title="vt.LinkPool.unbind on GitHub">pkg/vt/page/pool.blood ↗</a></div>

```blood sig
pub fn LinkPool.unbind(mut p: LinkPool, cell_off: u32)
```

<div class="ref-item" id="vt-LinkPool-unbind_range" data-of="vt.LinkPool"><a class="ref-name" href="#vt-LinkPool-unbind_range">vt.LinkPool.unbind_range</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/page/pool.blood#L416" target="_blank" rel="noopener" title="vt.LinkPool.unbind_range on GitHub">pkg/vt/page/pool.blood ↗</a></div>

```blood sig
pub fn LinkPool.unbind_range(mut p: LinkPool, start_off: u32, end_off: u32)
```

</div>

<div class="ref-item" id="vt-LinkSpan"><a class="ref-name" href="#vt-LinkSpan">vt.LinkSpan</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/snapshot.blood#L30" target="_blank" rel="noopener" title="vt.LinkSpan on GitHub">pkg/vt/snapshot.blood ↗</a></div>

```blood sig
pub struct LinkSpan { start_col: u64, end_col: u64, id: str, uri: str }
```

Contiguous half-open `[start_col, end_col)` OSC 8 hyperlink span on a row.

<div class="ref-item" id="vt-MarkTarget"><a class="ref-name" href="#vt-MarkTarget">vt.MarkTarget</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/protocol/marks.blood#L35" target="_blank" rel="noopener" title="vt.MarkTarget on GitHub">pkg/vt/protocol/marks.blood ↗</a></div>

```blood sig
pub struct MarkTarget { abs_row: u64, col: u64, row_id: RowId }
```

Destination coordinates supplied by reflow when remapping an existing `PromptMark`.

<div class="ref-item" id="vt-Modes"><a class="ref-name" href="#vt-Modes">vt.Modes</a><a class="ref-of" href="#of-vt-Modes">6 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/modes.blood#L255" target="_blank" rel="noopener" title="vt.Modes on GitHub">pkg/vt/modes.blood ↗</a></div>

```blood sig
pub struct Modes { screen: ActiveScreen, mouse_tracking: MouseTracking, mouse_encoding: MouseEncoding, color_scheme: ColorScheme, modify_other_keys: ModifyOtherKeys, autowrap: bool, origin: bool, left_right_margin: bool, cursor_visible: bool, cursor_blink: bool, app_cursor: bool, app_keypad: bool, insert_mode: bool, bidi_implicit: bool, sixel_display: bool, newline_mode: bool, bracketed_paste: bool, focus_events: bool, sync_output: bool, grapheme_cluster: bool, alt_scroll: bool, color_scheme_reports: bool, in_band_resize: bool, win32_input: bool, reverse_video: bool, .. }
```

Active ANSI/DEC and protocol mode state. Multi-way modes are typed enums;
booleans are strictly independent switches. Mouse DEC modes (`?9`/`?1000`/`?1002`/`?1003`
and `?1005`/`?1006`/`?1015`/`?1016`) are stored as independent bits alongside the
resolved `mouse_tracking` / `mouse_encoding` enums via `set_mouse_tracking_bit` and
`set_mouse_encoding_bit` so `DECRQM` and the resolved enum never disagree.

- `bidi_implicit: bool`: ECMA-48 BDSM (mode 8): `true` = implicit (`CSI 8 h`, default), `false` = explicit (`CSI 8 l`).
- `sixel_display: bool`: DEC Sixel Display Mode (DECSDM, `?80`, VT382 / xterm >= 369 polarity): `false` = sixel scrolling enabled (`CSI ? 80 l`, default), `true` = anchor at top-left `(0, 0)` without scrolling or moving the cursor (`CSI ? 80 h`).

<div class="ref-members" id="of-vt-Modes">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="vt-Modes-default" data-of="vt.Modes"><a class="ref-name" href="#vt-Modes-default">vt.Modes.default</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/modes.blood#L289" target="_blank" rel="noopener" title="vt.Modes.default on GitHub">pkg/vt/modes.blood ↗</a></div>

```blood sig
pub fn Modes.default() -> Modes
```

<div class="ref-item" id="vt-Modes-has_mouse_encoding_bit" data-of="vt.Modes"><a class="ref-name" href="#vt-Modes-has_mouse_encoding_bit">vt.Modes.has_mouse_encoding_bit</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/modes.blood#L406" target="_blank" rel="noopener" title="vt.Modes.has_mouse_encoding_bit on GitHub">pkg/vt/modes.blood ↗</a></div>

```blood sig
pub fn Modes.has_mouse_encoding_bit(m: Modes, mode: u64) -> bool
```

Return whether one DEC mouse encoding mode bit (`1005`, `1006`, `1015`, `1016`) is set.

<div class="ref-item" id="vt-Modes-has_mouse_tracking_bit" data-of="vt.Modes"><a class="ref-name" href="#vt-Modes-has_mouse_tracking_bit">vt.Modes.has_mouse_tracking_bit</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/modes.blood#L361" target="_blank" rel="noopener" title="vt.Modes.has_mouse_tracking_bit on GitHub">pkg/vt/modes.blood ↗</a></div>

```blood sig
pub fn Modes.has_mouse_tracking_bit(m: Modes, mode: u64) -> bool
```

Return whether one DEC mouse tracking mode bit (`9`, `1000`, `1002`, `1003`) is set.

<div class="ref-item" id="vt-Modes-set_mouse_encoding_bit" data-of="vt.Modes"><a class="ref-name" href="#vt-Modes-set_mouse_encoding_bit">vt.Modes.set_mouse_encoding_bit</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/modes.blood#L393" target="_blank" rel="noopener" title="vt.Modes.set_mouse_encoding_bit on GitHub">pkg/vt/modes.blood ↗</a></div>

```blood sig
pub fn Modes.set_mouse_encoding_bit(mut m: Modes, mode: u64, on: bool)
```

Toggle one DEC mouse encoding mode bit (`1005`, `1006`, `1015`, `1016`) and refresh `mouse_encoding`.

<div class="ref-item" id="vt-Modes-set_mouse_tracking_bit" data-of="vt.Modes"><a class="ref-name" href="#vt-Modes-set_mouse_tracking_bit">vt.Modes.set_mouse_tracking_bit</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/modes.blood#L348" target="_blank" rel="noopener" title="vt.Modes.set_mouse_tracking_bit on GitHub">pkg/vt/modes.blood ↗</a></div>

```blood sig
pub fn Modes.set_mouse_tracking_bit(mut m: Modes, mode: u64, on: bool)
```

Toggle one DEC mouse tracking mode bit (`9`, `1000`, `1002`, `1003`) and refresh `mouse_tracking`.

<div class="ref-item" id="vt-Modes-width_method" data-of="vt.Modes"><a class="ref-name" href="#vt-Modes-width_method">vt.Modes.width_method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/modes.blood#L413" target="_blank" rel="noopener" title="vt.Modes.width_method on GitHub">pkg/vt/modes.blood ↗</a></div>

```blood sig
pub fn Modes.width_method(m: Modes) -> ui.tokens.WidthMethod
```

Effective display-width method derived from DEC mode 2027 (`grapheme_cluster`).

</div>

<div class="ref-item" id="vt-MouseEvent"><a class="ref-name" href="#vt-MouseEvent">vt.MouseEvent</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/encode.blood#L198" target="_blank" rel="noopener" title="vt.MouseEvent on GitHub">pkg/vt/encode.blood ↗</a></div>

```blood sig
pub struct MouseEvent { button: MouseButton, action: MouseAction, mods: KeyMods, col: u64, row: u64, px_x: u32, px_y: u32 }
```

Host pointer event (`col`/`row` are 0-based viewport cell coords; `px_x`/`px_y` are 0-based pixels).

<div class="ref-item" id="vt-Osc133Meta"><a class="ref-name" href="#vt-Osc133Meta">vt.Osc133Meta</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/protocol/osc_ext.blood#L269" target="_blank" rel="noopener" title="vt.Osc133Meta on GitHub">pkg/vt/protocol/osc_ext.blood ↗</a></div>

```blood sig
pub struct Osc133Meta { kind: str, aid: str, cl: str, redraw: std.Option<Osc133Redraw>, special_key: std.Option<bool>, click_events: std.Option<Osc133ClickEvents>, cmdline: str, cmdline_url: str, err: str, exit_code: std.Option<i32> }
```

Optional metadata fields parsed from an OSC 133 semantic prompt sequence.

`cmdline` and `cmdline_url` each retain their first raw occurrence; callers
decoding a command line prefer `cmdline` over `cmdline_url`, matching
`semantic_prompt.zig:writeCommandLine`.

<div class="ref-item" id="vt-PackedColor"><a class="ref-name" href="#vt-PackedColor">vt.PackedColor</a><a class="ref-of" href="#of-vt-PackedColor">8 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/style.blood#L86" target="_blank" rel="noopener" title="vt.PackedColor on GitHub">pkg/vt/style.blood ↗</a></div>

```blood sig
pub struct PackedColor
```

Terminal color packed into a `u32` (high byte = tag, low 24 bits = index or RGB).

<div class="ref-members" id="of-vt-PackedColor">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="vt-PackedColor-default" data-of="vt.PackedColor"><a class="ref-name" href="#vt-PackedColor-default">vt.PackedColor.default</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/style.blood#L99" target="_blank" rel="noopener" title="vt.PackedColor.default on GitHub">pkg/vt/style.blood ↗</a></div>

```blood sig
pub fn PackedColor.default() -> PackedColor
```

<div class="ref-item" id="vt-PackedColor-from_color" data-of="vt.PackedColor"><a class="ref-name" href="#vt-PackedColor-from_color">vt.PackedColor.from_color</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/style.blood#L126" target="_blank" rel="noopener" title="vt.PackedColor.from_color on GitHub">pkg/vt/style.blood ↗</a></div>

```blood sig
pub fn PackedColor.from_color(c: Color) -> PackedColor
```

<div class="ref-item" id="vt-PackedColor-from_raw" data-of="vt.PackedColor"><a class="ref-name" href="#vt-PackedColor-from_raw">vt.PackedColor.from_raw</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/style.blood#L104" target="_blank" rel="noopener" title="vt.PackedColor.from_raw on GitHub">pkg/vt/style.blood ↗</a></div>

```blood sig
pub fn PackedColor.from_raw(raw: u32) -> PackedColor
```

<div class="ref-item" id="vt-PackedColor-indexed" data-of="vt.PackedColor"><a class="ref-name" href="#vt-PackedColor-indexed">vt.PackedColor.indexed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/style.blood#L114" target="_blank" rel="noopener" title="vt.PackedColor.indexed on GitHub">pkg/vt/style.blood ↗</a></div>

```blood sig
pub fn PackedColor.indexed(idx: u8) -> PackedColor
```

<div class="ref-item" id="vt-PackedColor-is_default" data-of="vt.PackedColor"><a class="ref-name" href="#vt-PackedColor-is_default">vt.PackedColor.is_default</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/style.blood#L135" target="_blank" rel="noopener" title="vt.PackedColor.is_default on GitHub">pkg/vt/style.blood ↗</a></div>

```blood sig
pub fn PackedColor.is_default(c: PackedColor) -> bool
```

<div class="ref-item" id="vt-PackedColor-raw" data-of="vt.PackedColor"><a class="ref-name" href="#vt-PackedColor-raw">vt.PackedColor.raw</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/style.blood#L109" target="_blank" rel="noopener" title="vt.PackedColor.raw on GitHub">pkg/vt/style.blood ↗</a></div>

```blood sig
pub fn PackedColor.raw(c: PackedColor) -> u32
```

<div class="ref-item" id="vt-PackedColor-rgb" data-of="vt.PackedColor"><a class="ref-name" href="#vt-PackedColor-rgb">vt.PackedColor.rgb</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/style.blood#L120" target="_blank" rel="noopener" title="vt.PackedColor.rgb on GitHub">pkg/vt/style.blood ↗</a></div>

```blood sig
pub fn PackedColor.rgb(r: u8, g: u8, b: u8) -> PackedColor
```

<div class="ref-item" id="vt-PackedColor-to_color" data-of="vt.PackedColor"><a class="ref-name" href="#vt-PackedColor-to_color">vt.PackedColor.to_color</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/style.blood#L140" target="_blank" rel="noopener" title="vt.PackedColor.to_color on GitHub">pkg/vt/style.blood ↗</a></div>

```blood sig
pub fn PackedColor.to_color(c: PackedColor) -> Color
```

</div>

<div class="ref-item" id="vt-Page"><a class="ref-name" href="#vt-Page">vt.Page</a><a class="ref-of" href="#of-vt-Page">17 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/page.blood#L97" target="_blank" rel="noopener" title="vt.Page on GitHub">pkg/vt/page.blood ↗</a></div>

```blood sig
pub struct Page { cells: buf<u64>, meta: buf<RowMeta>, start_row: u64, row_count: u64, styles: StyleTable, graphemes: GraphemePool, links: LinkPool, epoch: u64, storage: PageStorage, .. }
```

One 256 KiB cell slab with row headers and per-page side tables.

- `epoch: u64`: Generation counter bumped (skipping `0` to `1`) by `Page.reset`, cold-page retirement, and style or grapheme compaction; `reset_for_foreign_reuse` starts it at `1`.

<div class="ref-members" id="of-vt-Page">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="vt-Page-append_grapheme" data-of="vt.Page"><a class="ref-name" href="#vt-Page-append_grapheme">vt.Page.append_grapheme</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/page.blood#L602" target="_blank" rel="noopener" title="vt.Page.append_grapheme on GitHub">pkg/vt/page.blood ↗</a></div>

```blood sig
pub fn Page.append_grapheme(mut p: Page, idx: u32, extra: u32, cols: u64) -> u32
```

Append one scalar to an existing grapheme entry on `p`, compacting if full.

<div class="ref-item" id="vt-Page-empty" data-of="vt.Page"><a class="ref-name" href="#vt-Page-empty">vt.Page.empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/page.blood#L140" target="_blank" rel="noopener" title="vt.Page.empty on GitHub">pkg/vt/page.blood ↗</a></div>

```blood sig
pub fn Page.empty() -> Page
```

Zero-capacity hollow `Page` performing zero heap allocations.

<div class="ref-item" id="vt-Page-ensure_row_slots" data-of="vt.Page"><a class="ref-name" href="#vt-Page-ensure_row_slots">vt.Page.ensure_row_slots</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/page.blood#L187" target="_blank" rel="noopener" title="vt.Page.ensure_row_slots on GitHub">pkg/vt/page.blood ↗</a></div>

```blood sig
pub fn Page.ensure_row_slots(mut p: Page, rows_cap: u64)
```

Materialize the identity `row_slots` permutation on first in-page scroll rotation.

<div class="ref-item" id="vt-Page-has_row_slots" data-of="vt.Page"><a class="ref-name" href="#vt-Page-has_row_slots">vt.Page.has_row_slots</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/page.blood#L164" target="_blank" rel="noopener" title="vt.Page.has_row_slots on GitHub">pkg/vt/page.blood ↗</a></div>

```blood sig
pub fn Page.has_row_slots(p: Page) -> bool
```

<div class="ref-item" id="vt-Page-intern_style" data-of="vt.Page"><a class="ref-name" href="#vt-Page-intern_style">vt.Page.intern_style</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/page.blood#L525" target="_blank" rel="noopener" title="vt.Page.intern_style on GitHub">pkg/vt/page.blood ↗</a></div>

```blood sig
pub fn Page.intern_style(mut p: Page, s: Style, cols: u64) -> u16
```

Intern `s` into `p.styles`, compacting live cell style ids on this single page if
all 65,535 entries were exhausted by repeated in-place overwrites.

<div class="ref-item" id="vt-Page-is_cold" data-of="vt.Page"><a class="ref-name" href="#vt-Page-is_cold">vt.Page.is_cold</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/page.blood#L159" target="_blank" rel="noopener" title="vt.Page.is_cold on GitHub">pkg/vt/page.blood ↗</a></div>

```blood sig
pub fn Page.is_cold(p: Page) -> bool
```

<div class="ref-item" id="vt-Page-is_live_used_trusted" data-of="vt.Page"><a class="ref-name" href="#vt-Page-is_live_used_trusted">vt.Page.is_live_used_trusted</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/page.blood#L174" target="_blank" rel="noopener" title="vt.Page.is_live_used_trusted on GitHub">pkg/vt/page.blood ↗</a></div>

```blood sig
pub fn Page.is_live_used_trusted(p: Page) -> bool
```

<div class="ref-item" id="vt-Page-mark_used_untrusted" data-of="vt.Page"><a class="ref-name" href="#vt-Page-mark_used_untrusted">vt.Page.mark_used_untrusted</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/page.blood#L179" target="_blank" rel="noopener" title="vt.Page.mark_used_untrusted on GitHub">pkg/vt/page.blood ↗</a></div>

```blood sig
pub fn Page.mark_used_untrusted(mut p: Page)
```

<div class="ref-item" id="vt-Page-new" data-of="vt.Page"><a class="ref-name" href="#vt-Page-new">vt.Page.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/page.blood#L121" target="_blank" rel="noopener" title="vt.Page.new on GitHub">pkg/vt/page.blood ↗</a></div>

```blood sig
pub fn Page.new(rows_cap: u64) -> Page
```

<div class="ref-item" id="vt-Page-push_grapheme_pair" data-of="vt.Page"><a class="ref-name" href="#vt-Page-push_grapheme_pair">vt.Page.push_grapheme_pair</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/page.blood#L587" target="_blank" rel="noopener" title="vt.Page.push_grapheme_pair on GitHub">pkg/vt/page.blood ↗</a></div>

```blood sig
pub fn Page.push_grapheme_pair(mut p: Page, base: u32, extra: u32, cols: u64) -> Option<u32>
```

Insert a 2-scalar grapheme on `p`, compacting live entries if `MAX_PAGE_GRAPHEMES` is full.

<div class="ref-item" id="vt-Page-push_grapheme_slice" data-of="vt.Page"><a class="ref-name" href="#vt-Page-push_grapheme_slice">vt.Page.push_grapheme_slice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/page.blood#L574" target="_blank" rel="noopener" title="vt.Page.push_grapheme_slice on GitHub">pkg/vt/page.blood ↗</a></div>

```blood sig
pub fn Page.push_grapheme_slice(mut p: Page, src: [u32], cols: u64) -> Option<u32>
```

Insert a scalar slice on `p`, compacting live entries if `MAX_PAGE_GRAPHEMES` is full.

<div class="ref-item" id="vt-Page-release_buffers" data-of="vt.Page"><a class="ref-name" href="#vt-Page-release_buffers">vt.Page.release_buffers</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/page.blood#L426" target="_blank" rel="noopener" title="vt.Page.release_buffers on GitHub">pkg/vt/page.blood ↗</a></div>

```blood sig
pub fn Page.release_buffers(mut p: Page)
```

Replace all resident cell, metadata, and side-table buffers with empty zero-capacity
buffers so their backing allocations return to the runtime allocator immediately.
Preserves `epoch` and monotonically bumps `links.epoch` (matching `LinkPool.clear`)
so cached link bindings cannot ABA-collide when a pruned page slot is reacquired.

<div class="ref-item" id="vt-Page-reset" data-of="vt.Page"><a class="ref-name" href="#vt-Page-reset">vt.Page.reset</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/page.blood#L440" target="_blank" rel="noopener" title="vt.Page.reset on GitHub">pkg/vt/page.blood ↗</a></div>

```blood sig
pub fn Page.reset(mut p: Page)
```

<div class="ref-item" id="vt-Page-reset_for_cap" data-of="vt.Page"><a class="ref-name" href="#vt-Page-reset_for_cap">vt.Page.reset_for_cap</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/page.blood#L463" target="_blank" rel="noopener" title="vt.Page.reset_for_cap on GitHub">pkg/vt/page.blood ↗</a></div>

```blood sig
pub fn Page.reset_for_cap(mut p: Page, rows_cap: u64)
```

Reset `p` for reuse, dropping any `ColdPage` payload and reallocating `cells`/`meta`
only when `p` was previously released (zero heap allocations on warm live pages).

<div class="ref-item" id="vt-Page-row_slot" data-of="vt.Page"><a class="ref-name" href="#vt-Page-row_slot">vt.Page.row_slot</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/page.blood#L169" target="_blank" rel="noopener" title="vt.Page.row_slot on GitHub">pkg/vt/page.blood ↗</a></div>

```blood sig
pub fn Page.row_slot(p: Page, rip: u64) -> u64
```

<div class="ref-item" id="vt-Page-scroll_general_meta" data-of="vt.Page"><a class="ref-name" href="#vt-Page-scroll_general_meta">vt.Page.scroll_general_meta</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/page.blood#L364" target="_blank" rel="noopener" title="vt.Page.scroll_general_meta on GitHub">pkg/vt/page.blood ↗</a></div>

```blood sig
pub fn Page.scroll_general_meta(mut p: Page, rows_cap: u64, cols: u64, trip: u64, n: u64, shift: u64, fill_raw: u64, bf: u16, bu: u16, up: bool, cursor_rel: u64) -> (u64, u16)
```

General in-page scroll for `n > 1`, `!up`, or `shift == 0`. Rotates `row_slots`, shifts `meta`
with a single hoisted `slice_mut`, clears evicted slots, and returns `(cur_slot, prev_flags)`.

<div class="ref-item" id="vt-Page-scroll_up_one_meta" data-of="vt.Page"><a class="ref-name" href="#vt-Page-scroll_up_one_meta">vt.Page.scroll_up_one_meta</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/page.blood#L232" target="_blank" rel="noopener" title="vt.Page.scroll_up_one_meta on GitHub">pkg/vt/page.blood ↗</a></div>

```blood sig
pub fn Page.scroll_up_one_meta(mut p: Page, rows_cap: u64, cols: u64, trip: u64, shift: u64, fill_raw: u64, bf: u16, bu: u16, cursor_rel: u64) -> (u64, u16)
```

Fast in-page upward scroll by 1 row (`shift > 0`): rotates `row_slots` and shifts `meta`
with single hoisted `slice_mut` borrows, clears the evicted slot, and returns
`(cur_slot, prev_flags)` where `prev_flags` is the new `flags` of `trip + shift - 1`.

</div>

<div class="ref-item" id="vt-PageList"><a class="ref-name" href="#vt-PageList">vt.PageList</a><a class="ref-of" href="#of-vt-PageList">10 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/page.blood#L661" target="_blank" rel="noopener" title="vt.PageList on GitHub">pkg/vt/page.blood ↗</a></div>

```blood sig
pub struct PageList { pages: std.Vec<Page>, ring: std.Vec<u32>, free: std.Vec<u32>, ring_head: u64, ring_count: u64, ring_mask: u64, cols: u64, rows_cap: u64, max_pages: u64, max_total_rows: u64, head_skip: u64, total_rows: u64, next_row_id: u64, row_id_stride: u64, cold_count: u64, decode_failures: u64, has_permuted: bool, deferred_scroll: u64, defer_top: u64, defer_len: u64, .. }
```

Ordered ring of fixed-size `Page`s holding contiguous logical lines
(`0` = oldest retained scrollback line, `total_rows - 1` = newest line).

- `max_total_rows: u64`: When non-zero, enforces a logical total-row limit smaller than `max_pages * rows_cap`.

<div class="ref-members" id="of-vt-PageList">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="vt-PageList-append_blank_row" data-of="vt.PageList"><a class="ref-name" href="#vt-PageList-append_blank_row">vt.PageList.append_blank_row</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/page.blood#L1065" target="_blank" rel="noopener" title="vt.PageList.append_blank_row on GitHub">pkg/vt/page.blood ↗</a></div>

```blood sig
pub fn PageList.append_blank_row(mut pl: PageList, fill_raw: u64) -> u64
```

Append one freshly blanked row (filled with `fill_raw`) at the end of `pl`.
Returns the number of oldest rows evicted if a page was recycled (else `0`).

<div class="ref-item" id="vt-PageList-copy_row_within" data-of="vt.PageList"><a class="ref-name" href="#vt-PageList-copy_row_within">vt.PageList.copy_row_within</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/page.blood#L1346" target="_blank" rel="noopener" title="vt.PageList.copy_row_within on GitHub">pkg/vt/page.blood ↗</a></div>

```blood sig
pub fn PageList.copy_row_within(mut pl: PageList, dst_abs: u64, src_abs: u64)
```

Copy row `src_abs` to `dst_abs` within the same `PageList` (`src_abs != dst_abs`).

<div class="ref-item" id="vt-PageList-drop_oldest" data-of="vt.PageList"><a class="ref-name" href="#vt-PageList-drop_oldest">vt.PageList.drop_oldest</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/page.blood#L1137" target="_blank" rel="noopener" title="vt.PageList.drop_oldest on GitHub">pkg/vt/page.blood ↗</a></div>

```blood sig
pub fn PageList.drop_oldest(mut pl: PageList, keep_rows: u64)
```

Discard all rows before the last `keep_rows` rows (used by `ED 3` and same-width resize).

<div class="ref-item" id="vt-PageList-flush_sb0_ring" data-of="vt.PageList"><a class="ref-name" href="#vt-PageList-flush_sb0_ring">vt.PageList.flush_sb0_ring</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/page.blood#L853" target="_blank" rel="noopener" title="vt.PageList.flush_sb0_ring on GitHub">pkg/vt/page.blood ↗</a></div>

```blood sig
pub fn PageList.flush_sb0_ring(mut pl: PageList)
```

Compact deferred single-page non-scrollback ring scrolls in place over `[top .. top + len)`,
rotating `row_slots[top..end]` left by `defer_head` and restoring saved `RowMeta.id`s with
bumped `RowMeta.gen`s. `start_row` and `row_count` stay untouched.

<div class="ref-item" id="vt-PageList-locate" data-of="vt.PageList"><a class="ref-name" href="#vt-PageList-locate">vt.PageList.locate</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/page.blood#L760" target="_blank" rel="noopener" title="vt.PageList.locate on GitHub">pkg/vt/page.blood ↗</a></div>

```blood sig
pub fn PageList.locate(pl: PageList, abs_row: u64) -> RowLoc
```

<div class="ref-item" id="vt-PageList-materialize_all" data-of="vt.PageList"><a class="ref-name" href="#vt-PageList-materialize_all">vt.PageList.materialize_all</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/page/compress.blood#L995" target="_blank" rel="noopener" title="vt.PageList.materialize_all on GitHub">pkg/vt/page/compress.blood ↗</a></div>

```blood sig
pub fn PageList.materialize_all(mut pl: PageList)
```

Materialize every active `Cold` page in `pl` back to `Live`, reusing one scratch workspace.

<div class="ref-item" id="vt-PageList-materialize_page" data-of="vt.PageList"><a class="ref-name" href="#vt-PageList-materialize_page">vt.PageList.materialize_page</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/page/compress.blood#L985" target="_blank" rel="noopener" title="vt.PageList.materialize_page on GitHub">pkg/vt/page/compress.blood ↗</a></div>

```blood sig
pub fn PageList.materialize_page(mut pl: PageList, pid: u64)
```

Materialize a single `Cold` page `pid` in place.

<div class="ref-item" id="vt-PageList-materialize_page_with" data-of="vt.PageList"><a class="ref-name" href="#vt-PageList-materialize_page_with">vt.PageList.materialize_page_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/page/compress.blood#L931" target="_blank" rel="noopener" title="vt.PageList.materialize_page_with on GitHub">pkg/vt/page/compress.blood ↗</a></div>

```blood sig
pub fn PageList.materialize_page_with(mut pl: PageList, pid: u64, mut scratch: std.compress.zstd.DecompressScratch, mut raw_buf: Vec<u8>)
```

Materialize `pl.pages[pid]` in place if it is `Cold`, reusing `scratch` and `raw_buf`.

<div class="ref-item" id="vt-PageList-new" data-of="vt.PageList"><a class="ref-name" href="#vt-PageList-new">vt.PageList.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/page.blood#L712" target="_blank" rel="noopener" title="vt.PageList.new on GitHub">pkg/vt/page.blood ↗</a></div>

```blood sig
pub fn PageList.new(viewport_rows: u64, cols: u64, max_bytes: u64, has_scrollback: bool, initial_row_id: u64) -> PageList
```

<div class="ref-item" id="vt-PageList-sb0_defer_scroll_up_one" data-of="vt.PageList"><a class="ref-name" href="#vt-PageList-sb0_defer_scroll_up_one">vt.PageList.sb0_defer_scroll_up_one</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/page.blood#L874" target="_blank" rel="noopener" title="vt.PageList.sb0_defer_scroll_up_one on GitHub">pkg/vt/page.blood ↗</a></div>

```blood sig
pub fn PageList.sb0_defer_scroll_up_one(mut pl: PageList, top: u64, len: u64, fill_raw: u64, bf: u16, bu: u16) -> (u32, u32, u64, u16)
```

Amortized O(1) in-place modulo scroll by 1 row over `[top .. top + len)` on a single-page
non-scrollback screen. Returns `(page_id, evicted_row_in_page, evicted_cell_off, prev_flags)`.

</div>

<div class="ref-item" id="vt-Palette"><a class="ref-name" href="#vt-Palette">vt.Palette</a><a class="ref-of" href="#of-vt-Palette">5 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/style.blood#L310" target="_blank" rel="noopener" title="vt.Palette on GitHub">pkg/vt/style.blood ↗</a></div>

```blood sig
pub struct Palette { base_ansi: [Rgb; 16], base_fg: Rgb, base_bg: Rgb, base_cursor: Rgb, overrides: std.Vec<std.Option<Rgb>>, fg_override: std.Option<Rgb>, bg_override: std.Option<Rgb>, cursor_override: std.Option<Rgb> }
```

Dynamic 256-color + foreground/background/cursor palette with lazy override storage.
Stays heap-allocation-free until `Palette.set(.Palette(_), _)` is called.

<div class="ref-members" id="of-vt-Palette">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="vt-Palette-default_dark" data-of="vt.Palette"><a class="ref-name" href="#vt-Palette-default_dark">vt.Palette.default_dark</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/style.blood#L321" target="_blank" rel="noopener" title="vt.Palette.default_dark on GitHub">pkg/vt/style.blood ↗</a></div>

```blood sig
pub fn Palette.default_dark() -> Palette
```

<div class="ref-item" id="vt-Palette-get" data-of="vt.Palette"><a class="ref-name" href="#vt-Palette-get">vt.Palette.get</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/style.blood#L334" target="_blank" rel="noopener" title="vt.Palette.get on GitHub">pkg/vt/style.blood ↗</a></div>

```blood sig
pub fn Palette.get(p: Palette, target: ColorTarget) -> Rgb
```

<div class="ref-item" id="vt-Palette-reset" data-of="vt.Palette"><a class="ref-name" href="#vt-Palette-reset">vt.Palette.reset</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/style.blood#L365" target="_blank" rel="noopener" title="vt.Palette.reset on GitHub">pkg/vt/style.blood ↗</a></div>

```blood sig
pub fn Palette.reset(mut p: Palette, target: ColorTarget)
```

<div class="ref-item" id="vt-Palette-reset_all" data-of="vt.Palette"><a class="ref-name" href="#vt-Palette-reset_all">vt.Palette.reset_all</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/style.blood#L379" target="_blank" rel="noopener" title="vt.Palette.reset_all on GitHub">pkg/vt/style.blood ↗</a></div>

```blood sig
pub fn Palette.reset_all(mut p: Palette)
```

<div class="ref-item" id="vt-Palette-set" data-of="vt.Palette"><a class="ref-name" href="#vt-Palette-set">vt.Palette.set</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/style.blood#L351" target="_blank" rel="noopener" title="vt.Palette.set on GitHub">pkg/vt/style.blood ↗</a></div>

```blood sig
pub fn Palette.set(mut p: Palette, target: ColorTarget, color: Rgb)
```

</div>

<div class="ref-item" id="vt-Parser"><a class="ref-name" href="#vt-Parser">vt.Parser</a><a class="ref-of" href="#of-vt-Parser">5 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/parser.blood#L172" target="_blank" rel="noopener" title="vt.Parser on GitHub">pkg/vt/parser.blood ↗</a></div>

```blood sig
pub struct Parser { state: ParserState, csi: CsiParams, osc_buf: std.bytes.Bytes, osc_overflow: bool, str_buf: std.bytes.Bytes, str_overflow: bool, str_kind: u8, dcs_kind: DcsKind, tmux_exited: bool, utf8_cp: u32, utf8_need: u8, utf8_lo: u8, utf8_hi: u8 }
```

Persistent parser state carried across arbitrary `feed()` chunk boundaries.

- `str_buf: std.bytes.Bytes`: Shared lazy payload buffer for active DCS/APC sequences (zero allocation when idle).
- `str_kind: u8`: APC dispatch state: `0`=ignore, `1`=await byte 0, `2`=Kitty `G`, `3..=6`=`5a1;`, `7`=Glyph.
- `utf8_cp: u32`: In-flight UTF-8 multibyte accumulator (`utf8_need == 0` when idle).

<div class="ref-members" id="of-vt-Parser">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="vt-Parser-new" data-of="vt.Parser"><a class="ref-name" href="#vt-Parser-new">vt.Parser.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/parser.blood#L191" target="_blank" rel="noopener" title="vt.Parser.new on GitHub">pkg/vt/parser.blood ↗</a></div>

```blood sig
pub fn Parser.new() -> Parser
```

<div class="ref-item" id="vt-Parser-osc_push" data-of="vt.Parser"><a class="ref-name" href="#vt-Parser-osc_push">vt.Parser.osc_push</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/parser.blood#L224" target="_blank" rel="noopener" title="vt.Parser.osc_push on GitHub">pkg/vt/parser.blood ↗</a></div>

```blood sig
pub fn Parser.osc_push(mut p: Parser, b: u8)
```

Push one byte into the capped OSC buffer; oversized payloads remain synchronized
until `BEL`/`ST` and mark `osc_overflow` so truncated payloads are ignored.

<div class="ref-item" id="vt-Parser-reset" data-of="vt.Parser"><a class="ref-name" href="#vt-Parser-reset">vt.Parser.reset</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/parser.blood#L209" target="_blank" rel="noopener" title="vt.Parser.reset on GitHub">pkg/vt/parser.blood ↗</a></div>

```blood sig
pub fn Parser.reset(mut p: Parser)
```

<div class="ref-item" id="vt-Parser-str_clear" data-of="vt.Parser"><a class="ref-name" href="#vt-Parser-str_clear">vt.Parser.str_clear</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/parser.blood#L254" target="_blank" rel="noopener" title="vt.Parser.str_clear on GitHub">pkg/vt/parser.blood ↗</a></div>

```blood sig
pub fn Parser.str_clear(mut p: Parser)
```

Reset shared DCS/APC capture state, releasing backing storage above 64 KiB.

<div class="ref-item" id="vt-Parser-str_push" data-of="vt.Parser"><a class="ref-name" href="#vt-Parser-str_push">vt.Parser.str_push</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/parser.blood#L264" target="_blank" rel="noopener" title="vt.Parser.str_push on GitHub">pkg/vt/parser.blood ↗</a></div>

```blood sig
pub fn Parser.str_push(mut p: Parser, b: u8, limit: u64)
```

Append one byte into the shared DCS/APC buffer, latching `str_overflow` at `limit`.

</div>

<div class="ref-item" id="vt-PixelSize"><a class="ref-name" href="#vt-PixelSize">vt.PixelSize</a><a class="ref-of" href="#of-vt-PixelSize">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/terminal.blood#L26" target="_blank" rel="noopener" title="vt.PixelSize on GitHub">pkg/vt/terminal.blood ↗</a></div>

```blood sig
pub struct PixelSize { width: u32, height: u32 }
```

Terminal viewport dimensions in physical or logical pixels (for `CSI ? 2048` / `CSI 14 t`).

<div class="ref-members" id="of-vt-PixelSize">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="vt-PixelSize-new" data-of="vt.PixelSize"><a class="ref-name" href="#vt-PixelSize-new">vt.PixelSize.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/terminal.blood#L32" target="_blank" rel="noopener" title="vt.PixelSize.new on GitHub">pkg/vt/terminal.blood ↗</a></div>

```blood sig
pub fn PixelSize.new(width: u32, height: u32) -> PixelSize
```

</div>

<div class="ref-item" id="vt-PromptMark"><a class="ref-name" href="#vt-PromptMark">vt.PromptMark</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/protocol/marks.blood#L26" target="_blank" rel="noopener" title="vt.PromptMark on GitHub">pkg/vt/protocol/marks.blood ↗</a></div>

```blood sig
pub struct PromptMark { row_id: RowId, abs_row: u64, col: u64, phase: PromptPhase }
```

One recorded semantic prompt mark anchored in absolute row coordinates.

<div class="ref-item" id="vt-PromptMarks"><a class="ref-name" href="#vt-PromptMarks">vt.PromptMarks</a><a class="ref-of" href="#of-vt-PromptMarks">11 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/protocol/marks.blood#L47" target="_blank" rel="noopener" title="vt.PromptMarks on GitHub">pkg/vt/protocol/marks.blood ↗</a></div>

```blood sig
pub struct PromptMarks
```

Chronological, bounded list of `PromptMark` entries (zero heap allocation when empty).
Entries live in a lazily-allocated power-of-two ring buffer kept sorted in ascending
`(abs_row, col, seq)` order so prompt navigation stays exact after backward cursor motion
(`CUP` / Ctrl-L), while `seqs` tracks insertion order so capacity eviction drops the
chronologically oldest entry. `mono` is true iff `seqs` is strictly increasing in logical
order, making chronological eviction O(1) on the common ascending-append path.

<div class="ref-members" id="of-vt-PromptMarks">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="vt-PromptMarks-clear" data-of="vt.PromptMarks"><a class="ref-name" href="#vt-PromptMarks-clear">vt.PromptMarks.clear</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/protocol/marks.blood#L78" target="_blank" rel="noopener" title="vt.PromptMarks.clear on GitHub">pkg/vt/protocol/marks.blood ↗</a></div>

```blood sig
pub fn PromptMarks.clear(mut m: PromptMarks)
```

<div class="ref-item" id="vt-PromptMarks-evict_before" data-of="vt.PromptMarks"><a class="ref-name" href="#vt-PromptMarks-evict_before">vt.PromptMarks.evict_before</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/protocol/marks.blood#L473" target="_blank" rel="noopener" title="vt.PromptMarks.evict_before on GitHub">pkg/vt/protocol/marks.blood ↗</a></div>

```blood sig
pub fn PromptMarks.evict_before(mut m: PromptMarks, evicted_rows: u64)
```

Shift marks down by `evicted_rows` and drop any mark with `abs_row < evicted_rows`.

<div class="ref-item" id="vt-PromptMarks-exit_code_at" data-of="vt.PromptMarks"><a class="ref-name" href="#vt-PromptMarks-exit_code_at">vt.PromptMarks.exit_code_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/protocol/marks.blood#L621" target="_blank" rel="noopener" title="vt.PromptMarks.exit_code_at on GitHub">pkg/vt/protocol/marks.blood ↗</a></div>

```blood sig
pub fn PromptMarks.exit_code_at(m: PromptMarks, index: u64) -> Option<i32>
```

Return the latest explicit `OSC 133 ; D ; <code>` exit code associated chronologically with
the `.Prompt` entry at sorted `index`. Returns `.None` for non-`.Prompt` entries (including
`.Output`, whose own code lives on `PromptPhase.Output`), unfinished prompts, and out-of-bounds
`index`.

<div class="ref-item" id="vt-PromptMarks-get" data-of="vt.PromptMarks"><a class="ref-name" href="#vt-PromptMarks-get">vt.PromptMarks.get</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/protocol/marks.blood#L612" target="_blank" rel="noopener" title="vt.PromptMarks.get on GitHub">pkg/vt/protocol/marks.blood ↗</a></div>

```blood sig
pub fn PromptMarks.get(m: PromptMarks, idx: u64) -> Option<PromptMark>
```

Return the mark at sorted `(abs_row, col, seq)` index `idx`, or `.None` if out of bounds.

<div class="ref-item" id="vt-PromptMarks-len" data-of="vt.PromptMarks"><a class="ref-name" href="#vt-PromptMarks-len">vt.PromptMarks.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/protocol/marks.blood#L88" target="_blank" rel="noopener" title="vt.PromptMarks.len on GitHub">pkg/vt/protocol/marks.blood ↗</a></div>

```blood sig
pub fn PromptMarks.len(m: PromptMarks) -> u64
```

<div class="ref-item" id="vt-PromptMarks-new" data-of="vt.PromptMarks"><a class="ref-name" href="#vt-PromptMarks-new">vt.PromptMarks.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/protocol/marks.blood#L63" target="_blank" rel="noopener" title="vt.PromptMarks.new on GitHub">pkg/vt/protocol/marks.blood ↗</a></div>

```blood sig
pub fn PromptMarks.new() -> PromptMarks
```

<div class="ref-item" id="vt-PromptMarks-next_prompt" data-of="vt.PromptMarks"><a class="ref-name" href="#vt-PromptMarks-next_prompt">vt.PromptMarks.next_prompt</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/protocol/marks.blood#L646" target="_blank" rel="noopener" title="vt.PromptMarks.next_prompt on GitHub">pkg/vt/protocol/marks.blood ↗</a></div>

```blood sig
pub fn PromptMarks.next_prompt(m: PromptMarks, abs_row: u64) -> Option<u64>
```

Return the smallest `abs_row` strictly greater than `abs_row` carrying a `Prompt` mark.

<div class="ref-item" id="vt-PromptMarks-prev_prompt" data-of="vt.PromptMarks"><a class="ref-name" href="#vt-PromptMarks-prev_prompt">vt.PromptMarks.prev_prompt</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/protocol/marks.blood#L633" target="_blank" rel="noopener" title="vt.PromptMarks.prev_prompt on GitHub">pkg/vt/protocol/marks.blood ↗</a></div>

```blood sig
pub fn PromptMarks.prev_prompt(m: PromptMarks, abs_row: u64) -> Option<u64>
```

Return the largest `abs_row` strictly less than `abs_row` carrying a `Prompt` mark.

<div class="ref-item" id="vt-PromptMarks-record" data-of="vt.PromptMarks"><a class="ref-name" href="#vt-PromptMarks-record">vt.PromptMarks.record</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/protocol/marks.blood#L353" target="_blank" rel="noopener" title="vt.PromptMarks.record on GitHub">pkg/vt/protocol/marks.blood ↗</a></div>

```blood sig
pub fn PromptMarks.record(mut m: PromptMarks, mark: PromptMark)
```

Insert `mark` in ascending `(abs_row, col, seq)` order, replacing an existing mark with the
same `(abs_row, col)` and phase kind in place, and dropping the chronologically oldest entry
when `len() == MAX_PROMPT_MARKS`.

<div class="ref-item" id="vt-PromptMarks-remap" data-of="vt.PromptMarks"><a class="ref-name" href="#vt-PromptMarks-remap">vt.PromptMarks.remap</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/protocol/marks.blood#L555" target="_blank" rel="noopener" title="vt.PromptMarks.remap on GitHub">pkg/vt/protocol/marks.blood ↗</a></div>

```blood sig
pub fn PromptMarks.remap(mut m: PromptMarks, targets: [Option<MarkTarget>])
```

Update every entry in place from `targets` (1:1 with `0..len()`), dropping `.None` entries,
and restore ascending `(abs_row, col, seq)` order if remapping reordered any entries.

<div class="ref-item" id="vt-PromptMarks-sequence_at" data-of="vt.PromptMarks"><a class="ref-name" href="#vt-PromptMarks-sequence_at">vt.PromptMarks.sequence_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/protocol/marks.blood#L627" target="_blank" rel="noopener" title="vt.PromptMarks.sequence_at on GitHub">pkg/vt/protocol/marks.blood ↗</a></div>

```blood sig
pub fn PromptMarks.sequence_at(m: PromptMarks, index: u64) -> Option<u64>
```

Return the emission sequence number of the mark at sorted `index`, or `.None` if out of bounds.

</div>

<div class="ref-item" id="vt-ResizeMap"><a class="ref-name" href="#vt-ResizeMap">vt.ResizeMap</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/ops.blood#L19" target="_blank" rel="noopener" title="vt.ResizeMap on GitHub">pkg/vt/ops.blood ↗</a></div>

```blood sig
pub struct ResizeMap { old_sb: u64, src_start: u64, new_sb: u64, old_cols: u64 }
```

Row-index mapping returned by `screen_resize` so saved cursors shift with scrollback.

<div class="ref-item" id="vt-Rgb"><a class="ref-name" href="#vt-Rgb">vt.Rgb</a><a class="ref-of" href="#of-vt-Rgb">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/style.blood#L36" target="_blank" rel="noopener" title="vt.Rgb on GitHub">pkg/vt/style.blood ↗</a></div>

```blood sig
pub struct Rgb { r: u8, g: u8, b: u8 }
```

24-bit sRGB color triplet.

<div class="ref-members" id="of-vt-Rgb">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="vt-Rgb-new" data-of="vt.Rgb"><a class="ref-name" href="#vt-Rgb-new">vt.Rgb.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/style.blood#L43" target="_blank" rel="noopener" title="vt.Rgb.new on GitHub">pkg/vt/style.blood ↗</a></div>

```blood sig
pub fn Rgb.new(r: u8, g: u8, b: u8) -> Rgb
```

</div>

<div class="ref-item" id="vt-RowGen"><a class="ref-name" href="#vt-RowGen">vt.RowGen</a><a class="ref-of" href="#of-vt-RowGen">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/cell.blood#L318" target="_blank" rel="noopener" title="vt.RowGen on GitHub">pkg/vt/cell.blood ↗</a></div>

```blood sig
pub struct RowGen
```

Wrapping per-row mutation counter paired with `RowId` for row-cache invalidation.

<div class="ref-members" id="of-vt-RowGen">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="vt-RowGen-new" data-of="vt.RowGen"><a class="ref-name" href="#vt-RowGen-new">vt.RowGen.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/cell.blood#L323" target="_blank" rel="noopener" title="vt.RowGen.new on GitHub">pkg/vt/cell.blood ↗</a></div>

```blood sig
pub fn RowGen.new(raw: u32) -> RowGen
```

<div class="ref-item" id="vt-RowGen-raw" data-of="vt.RowGen"><a class="ref-name" href="#vt-RowGen-raw">vt.RowGen.raw</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/cell.blood#L328" target="_blank" rel="noopener" title="vt.RowGen.raw on GitHub">pkg/vt/cell.blood ↗</a></div>

```blood sig
pub fn RowGen.raw(g: RowGen) -> u32
```

</div>

<div class="ref-item" id="vt-RowId"><a class="ref-name" href="#vt-RowId">vt.RowId</a><a class="ref-of" href="#of-vt-RowId">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/cell.blood#L302" target="_blank" rel="noopener" title="vt.RowId on GitHub">pkg/vt/cell.blood ↗</a></div>

```blood sig
pub struct RowId
```

Monotonic logical row identifier (disjoint between primary/alternate screens and resets).

<div class="ref-members" id="of-vt-RowId">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="vt-RowId-new" data-of="vt.RowId"><a class="ref-name" href="#vt-RowId-new">vt.RowId.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/cell.blood#L307" target="_blank" rel="noopener" title="vt.RowId.new on GitHub">pkg/vt/cell.blood ↗</a></div>

```blood sig
pub fn RowId.new(raw: u64) -> RowId
```

<div class="ref-item" id="vt-RowId-raw" data-of="vt.RowId"><a class="ref-name" href="#vt-RowId-raw">vt.RowId.raw</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/cell.blood#L312" target="_blank" rel="noopener" title="vt.RowId.raw on GitHub">pkg/vt/cell.blood ↗</a></div>

```blood sig
pub fn RowId.raw(id: RowId) -> u64
```

</div>

<div class="ref-item" id="vt-RowKey"><a class="ref-name" href="#vt-RowKey">vt.RowKey</a><a class="ref-of" href="#of-vt-RowKey">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/cell.blood#L334" target="_blank" rel="noopener" title="vt.RowKey on GitHub">pkg/vt/cell.blood ↗</a></div>

```blood sig
pub struct RowKey { id: RowId, gen: RowGen }
```

Stable `(RowId, RowGen)` key for caching rendered row geometry and glyph runs.

<div class="ref-members" id="of-vt-RowKey">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="vt-RowKey-new" data-of="vt.RowKey"><a class="ref-name" href="#vt-RowKey-new">vt.RowKey.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/cell.blood#L340" target="_blank" rel="noopener" title="vt.RowKey.new on GitHub">pkg/vt/cell.blood ↗</a></div>

```blood sig
pub fn RowKey.new(id: RowId, gen: RowGen) -> RowKey
```

</div>

<div class="ref-item" id="vt-RowLoc"><a class="ref-name" href="#vt-RowLoc">vt.RowLoc</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/page.blood#L90" target="_blank" rel="noopener" title="vt.RowLoc on GitHub">pkg/vt/page.blood ↗</a></div>

```blood sig
pub struct RowLoc { page_id: u32, row_in_page: u32, cell_off: u64 }
```

Address of a single row inside `PageList`.

<div class="ref-item" id="vt-RowMeta"><a class="ref-name" href="#vt-RowMeta">vt.RowMeta</a><a class="ref-of" href="#of-vt-RowMeta">7 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/cell.blood#L353" target="_blank" rel="noopener" title="vt.RowMeta on GitHub">pkg/vt/cell.blood ↗</a></div>

```blood sig
pub struct RowMeta { id: u64, gen: u32, flags: u16, used_cols: u16 }
```

16-byte per-row header stored alongside each page's cell slab.

<div class="ref-members" id="of-vt-RowMeta">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="vt-RowMeta-empty" data-of="vt.RowMeta"><a class="ref-name" href="#vt-RowMeta-empty">vt.RowMeta.empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/cell.blood#L361" target="_blank" rel="noopener" title="vt.RowMeta.empty on GitHub">pkg/vt/cell.blood ↗</a></div>

```blood sig
pub fn RowMeta.empty(id: u64) -> RowMeta
```

<div class="ref-item" id="vt-RowMeta-is_double_width" data-of="vt.RowMeta"><a class="ref-name" href="#vt-RowMeta-is_double_width">vt.RowMeta.is_double_width</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/screen/line_size.blood#L59" target="_blank" rel="noopener" title="vt.RowMeta.is_double_width on GitHub">pkg/vt/screen/line_size.blood ↗</a></div>

```blood sig
pub fn RowMeta.is_double_width(m: RowMeta) -> bool
```

Return `true` when `m.flags` carries a double-width or double-height `LineSize`.

<div class="ref-item" id="vt-RowMeta-is_wrapped" data-of="vt.RowMeta"><a class="ref-name" href="#vt-RowMeta-is_wrapped">vt.RowMeta.is_wrapped</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/cell.blood#L366" target="_blank" rel="noopener" title="vt.RowMeta.is_wrapped on GitHub">pkg/vt/cell.blood ↗</a></div>

```blood sig
pub fn RowMeta.is_wrapped(m: RowMeta) -> bool
```

<div class="ref-item" id="vt-RowMeta-key" data-of="vt.RowMeta"><a class="ref-name" href="#vt-RowMeta-key">vt.RowMeta.key</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/cell.blood#L381" target="_blank" rel="noopener" title="vt.RowMeta.key on GitHub">pkg/vt/cell.blood ↗</a></div>

```blood sig
pub fn RowMeta.key(m: RowMeta) -> RowKey
```

<div class="ref-item" id="vt-RowMeta-line_size" data-of="vt.RowMeta"><a class="ref-name" href="#vt-RowMeta-line_size">vt.RowMeta.line_size</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/screen/line_size.blood#L53" target="_blank" rel="noopener" title="vt.RowMeta.line_size on GitHub">pkg/vt/screen/line_size.blood ↗</a></div>

```blood sig
pub fn RowMeta.line_size(m: RowMeta) -> LineSize
```

Decode the `LineSize` stored in `m.flags`.

<div class="ref-item" id="vt-RowMeta-row_gen" data-of="vt.RowMeta"><a class="ref-name" href="#vt-RowMeta-row_gen">vt.RowMeta.row_gen</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/cell.blood#L376" target="_blank" rel="noopener" title="vt.RowMeta.row_gen on GitHub">pkg/vt/cell.blood ↗</a></div>

```blood sig
pub fn RowMeta.row_gen(m: RowMeta) -> RowGen
```

<div class="ref-item" id="vt-RowMeta-row_id" data-of="vt.RowMeta"><a class="ref-name" href="#vt-RowMeta-row_id">vt.RowMeta.row_id</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/cell.blood#L371" target="_blank" rel="noopener" title="vt.RowMeta.row_id on GitHub">pkg/vt/cell.blood ↗</a></div>

```blood sig
pub fn RowMeta.row_id(m: RowMeta) -> RowId
```

</div>

<div class="ref-item" id="vt-RowSnapshot"><a class="ref-name" href="#vt-RowSnapshot">vt.RowSnapshot</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/snapshot.blood#L49" target="_blank" rel="noopener" title="vt.RowSnapshot on GitHub">pkg/vt/snapshot.blood ↗</a></div>

```blood sig
pub struct RowSnapshot { key: RowKey, wrapped: bool, line_size: LineSize, dirty: bool, bg_spans: std.Vec<BgSpan>, runs: std.Vec<CellRun>, links: std.Vec<LinkSpan> }
```

Rendered representation of one visible viewport row.

- `bg_spans: std.Vec<BgSpan>`: Merged non-default background spans; `ATTR_REVERSE` cells with default foreground are signaled via `CellRun.style` so renderers swap against theme foreground/background colors.

<div class="ref-item" id="vt-SavedCursor"><a class="ref-name" href="#vt-SavedCursor">vt.SavedCursor</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/screen.blood#L56" target="_blank" rel="noopener" title="vt.SavedCursor on GitHub">pkg/vt/screen.blood ↗</a></div>

```blood sig
pub struct SavedCursor { row: u64, col: u64, style: Style, protected: bool, origin: bool, pending_wrap: bool, g0: Charset, g1: Charset, g2: Charset, g3: Charset, active_charset: CharsetSlot, single_shift: std.Option<SingleShift> }
```

Cursor snapshot captured by `DECSC` / `CSI ? 1048 h` / `CSI ? 1049 h`.
Stored inside `Option<SavedCursor>` so an unsaved state is `.None`.

<div class="ref-item" id="vt-Screen"><a class="ref-name" href="#vt-Screen">vt.Screen</a><a class="ref-of" href="#of-vt-Screen">32 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/screen.blood#L83" target="_blank" rel="noopener" title="vt.Screen on GitHub">pkg/vt/screen.blood ↗</a></div>

```blood sig
pub struct Screen { pages: PageList, rows: u64, cols: u64, max_bytes: u64, has_scrollback: bool, cursor: Cursor, saved: std.Option<SavedCursor>, scroll_top: u64, scroll_bottom: u64, scroll_left: u64, scroll_right: u64, scroll_offset: u64, dirty: std.Vec<u64>, dirty_any: bool, all_dirty: bool, generation: u64, evicted_rows: u64, reflow_gen: u64, tabs: std.Vec<u64>, style: Style, semantic: SemanticKind, protected: bool, cached_style_id: u16, cached_page_id: u32, cached_page_epoch: u64, cached_ascii_base: u64, cached_erase_raw: u64, active_link: std.Option<Hyperlink>, cached_link: LinkCache, cached_link_page_id: u32, cached_link_epoch: u64, g0: Charset, g1: Charset, g2: Charset, g3: Charset, active_charset: CharsetSlot, single_shift: std.Option<SingleShift>, last_cp: u32, cached_row: std.Option<RowLoc>, kitty: KittyStack, marks: PromptMarks, selection: std.Option<Selection>, in_feed_batch: bool, has_double_width: bool, .. }
```

One terminal screen buffer (primary with scrollback, or alternate with zero scrollback).

- `protected: bool`: `DECSCA` pen state: printed cells carry `CELL_PROTECTED_BIT`, which `DECSED`/`DECSEL` skip.
- `cached_style_id: u16`: Cached `style_id` for `(cached_page_id, cached_page_epoch)` so repeated ASCII writes skip `StyleTable.try_intern`.
- `cached_ascii_base: u64`: Cached ASCII cell base word (`style_id << 32 | pen_bits | hyperlink_bit`).
- `cached_erase_raw: u64`: Cached BCE fill word for `style`.
- `cached_row: std.Option<RowLoc>`: Cached location of the current cursor row (cleared on row move/scroll).
- `has_double_width: bool`: Conservative flag set whenever any row is marked double-width/double-height.

<div class="ref-members" id="of-vt-Screen">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="vt-Screen-active_is_dec_graphics" data-of="vt.Screen"><a class="ref-name" href="#vt-Screen-active_is_dec_graphics">vt.Screen.active_is_dec_graphics</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/screen.blood#L281" target="_blank" rel="noopener" title="vt.Screen.active_is_dec_graphics on GitHub">pkg/vt/screen.blood ↗</a></div>

```blood sig
pub fn Screen.active_is_dec_graphics(s: Screen) -> bool
```

<div class="ref-item" id="vt-Screen-bind_active_link_at" data-of="vt.Screen"><a class="ref-name" href="#vt-Screen-bind_active_link_at">vt.Screen.bind_active_link_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/screen.blood#L391" target="_blank" rel="noopener" title="vt.Screen.bind_active_link_at on GitHub">pkg/vt/screen.blood ↗</a></div>

```blood sig
pub fn Screen.bind_active_link_at(mut s: Screen, page_id: u32, cell_off: u32) -> bool
```

Atomically bind `s.active_link` to `cell_off` on `page_id`, caching positive and negative
lookups against `(page_id, links.epoch)` (which bumps whenever a link slot is freed or cleared).

<div class="ref-item" id="vt-Screen-clear_all_tabs" data-of="vt.Screen"><a class="ref-name" href="#vt-Screen-clear_all_tabs">vt.Screen.clear_all_tabs</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/screen.blood#L533" target="_blank" rel="noopener" title="vt.Screen.clear_all_tabs on GitHub">pkg/vt/screen.blood ↗</a></div>

```blood sig
pub fn Screen.clear_all_tabs(mut s: Screen)
```

<div class="ref-item" id="vt-Screen-clear_dirty" data-of="vt.Screen"><a class="ref-name" href="#vt-Screen-clear_dirty">vt.Screen.clear_dirty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/screen.blood#L512" target="_blank" rel="noopener" title="vt.Screen.clear_dirty on GitHub">pkg/vt/screen.blood ↗</a></div>

```blood sig
pub fn Screen.clear_dirty(mut s: Screen)
```

<div class="ref-item" id="vt-Screen-clear_tab" data-of="vt.Screen"><a class="ref-name" href="#vt-Screen-clear_tab">vt.Screen.clear_tab</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/screen.blood#L546" target="_blank" rel="noopener" title="vt.Screen.clear_tab on GitHub">pkg/vt/screen.blood ↗</a></div>

```blood sig
pub fn Screen.clear_tab(mut s: Screen, col: u64)
```

<div class="ref-item" id="vt-Screen-compress_cold_scrollback" data-of="vt.Screen"><a class="ref-name" href="#vt-Screen-compress_cold_scrollback">vt.Screen.compress_cold_scrollback</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/page/compress.blood#L1184" target="_blank" rel="noopener" title="vt.Screen.compress_cold_scrollback on GitHub">pkg/vt/page/compress.blood ↗</a></div>

```blood sig
pub fn Screen.compress_cold_scrollback(mut s: Screen, max_pages: u64) -> CompressReport
```

Incrementally compress up to `max_pages` oldest eligible cold scrollback pages on `s`.
When `max_pages == 0`, performs no compression or pruning and reports `has_more` only
(including whether excess resident pages beyond `CM_FREE_LIST_KEEP` remain on `s.pages.free`).

<div class="ref-item" id="vt-Screen-cursor_row_loc" data-of="vt.Screen"><a class="ref-name" href="#vt-Screen-cursor_row_loc">vt.Screen.cursor_row_loc</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/screen.blood#L311" target="_blank" rel="noopener" title="vt.Screen.cursor_row_loc on GitHub">pkg/vt/screen.blood ↗</a></div>

```blood sig
pub fn Screen.cursor_row_loc(mut s: Screen) -> RowLoc
```

<div class="ref-item" id="vt-Screen-dirty_state" data-of="vt.Screen"><a class="ref-name" href="#vt-Screen-dirty_state">vt.Screen.dirty_state</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/screen.blood#L223" target="_blank" rel="noopener" title="vt.Screen.dirty_state on GitHub">pkg/vt/screen.blood ↗</a></div>

```blood sig
pub fn Screen.dirty_state(s: Screen) -> DirtyState
```

Coarse dirty summary for snapshot builders.

<div class="ref-item" id="vt-Screen-effective_left" data-of="vt.Screen"><a class="ref-name" href="#vt-Screen-effective_left">vt.Screen.effective_left</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/screen.blood#L211" target="_blank" rel="noopener" title="vt.Screen.effective_left on GitHub">pkg/vt/screen.blood ↗</a></div>

```blood sig
pub fn Screen.effective_left(s: Screen, modes: Modes) -> u64
```

Active left column margin (`0` unless `DECLRMM` is enabled).

<div class="ref-item" id="vt-Screen-effective_right" data-of="vt.Screen"><a class="ref-name" href="#vt-Screen-effective_right">vt.Screen.effective_right</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/screen.blood#L217" target="_blank" rel="noopener" title="vt.Screen.effective_right on GitHub">pkg/vt/screen.blood ↗</a></div>

```blood sig
pub fn Screen.effective_right(s: Screen, modes: Modes) -> u64
```

Active inclusive right column margin (`cols - 1` unless `DECLRMM` is enabled).

<div class="ref-item" id="vt-Screen-flush_sb0_ring" data-of="vt.Screen"><a class="ref-name" href="#vt-Screen-flush_sb0_ring">vt.Screen.flush_sb0_ring</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/screen.blood#L324" target="_blank" rel="noopener" title="vt.Screen.flush_sb0_ring on GitHub">pkg/vt/screen.blood ↗</a></div>

```blood sig
pub fn Screen.flush_sb0_ring(mut s: Screen)
```

Flush any deferred single-page non-scrollback ring scrolls back into slot order,
restoring stable `RowId`s, advancing `RowGen`s, and clearing `cached_row`.

<div class="ref-item" id="vt-Screen-has_active_link" data-of="vt.Screen"><a class="ref-name" href="#vt-Screen-has_active_link">vt.Screen.has_active_link</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/screen.blood#L299" target="_blank" rel="noopener" title="vt.Screen.has_active_link on GitHub">pkg/vt/screen.blood ↗</a></div>

```blood sig
pub fn Screen.has_active_link(s: Screen) -> bool
```

<div class="ref-item" id="vt-Screen-has_single_shift" data-of="vt.Screen"><a class="ref-name" href="#vt-Screen-has_single_shift">vt.Screen.has_single_shift</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/screen.blood#L294" target="_blank" rel="noopener" title="vt.Screen.has_single_shift on GitHub">pkg/vt/screen.blood ↗</a></div>

```blood sig
pub fn Screen.has_single_shift(s: Screen) -> bool
```

Reports whether a one-shot `SS2` or `SS3` charset override is pending.

<div class="ref-item" id="vt-Screen-has_tab" data-of="vt.Screen"><a class="ref-name" href="#vt-Screen-has_tab">vt.Screen.has_tab</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/screen.blood#L551" target="_blank" rel="noopener" title="vt.Screen.has_tab on GitHub">pkg/vt/screen.blood ↗</a></div>

```blood sig
pub fn Screen.has_tab(s: Screen, col: u64) -> bool
```

<div class="ref-item" id="vt-Screen-invalidate_row_cache" data-of="vt.Screen"><a class="ref-name" href="#vt-Screen-invalidate_row_cache">vt.Screen.invalidate_row_cache</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/screen.blood#L263" target="_blank" rel="noopener" title="vt.Screen.invalidate_row_cache on GitHub">pkg/vt/screen.blood ↗</a></div>

```blood sig
pub fn Screen.invalidate_row_cache(mut s: Screen)
```

<div class="ref-item" id="vt-Screen-invalidate_style_cache" data-of="vt.Screen"><a class="ref-name" href="#vt-Screen-invalidate_style_cache">vt.Screen.invalidate_style_cache</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/screen.blood#L268" target="_blank" rel="noopener" title="vt.Screen.invalidate_style_cache on GitHub">pkg/vt/screen.blood ↗</a></div>

```blood sig
pub fn Screen.invalidate_style_cache(mut s: Screen)
```

<div class="ref-item" id="vt-Screen-is_dirty" data-of="vt.Screen"><a class="ref-name" href="#vt-Screen-is_dirty">vt.Screen.is_dirty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/screen.blood#L524" target="_blank" rel="noopener" title="vt.Screen.is_dirty on GitHub">pkg/vt/screen.blood ↗</a></div>

```blood sig
pub fn Screen.is_dirty(s: Screen, row: u64) -> bool
```

<div class="ref-item" id="vt-Screen-live_abs_row" data-of="vt.Screen"><a class="ref-name" href="#vt-Screen-live_abs_row">vt.Screen.live_abs_row</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/screen.blood#L256" target="_blank" rel="noopener" title="vt.Screen.live_abs_row on GitHub">pkg/vt/screen.blood ↗</a></div>

```blood sig
pub fn Screen.live_abs_row(s: Screen, row: u64) -> u64
```

Convert a live active-screen row `0..s.rows` (ignoring `scroll_offset`) to absolute row.

<div class="ref-item" id="vt-Screen-mark_all_dirty" data-of="vt.Screen"><a class="ref-name" href="#vt-Screen-mark_all_dirty">vt.Screen.mark_all_dirty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/screen.blood#L495" target="_blank" rel="noopener" title="vt.Screen.mark_all_dirty on GitHub">pkg/vt/screen.blood ↗</a></div>

```blood sig
pub fn Screen.mark_all_dirty(mut s: Screen)
```

<div class="ref-item" id="vt-Screen-mark_dirty" data-of="vt.Screen"><a class="ref-name" href="#vt-Screen-mark_dirty">vt.Screen.mark_dirty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/screen.blood#L451" target="_blank" rel="noopener" title="vt.Screen.mark_dirty on GitHub">pkg/vt/screen.blood ↗</a></div>

```blood sig
pub fn Screen.mark_dirty(mut s: Screen, row: u64)
```

<div class="ref-item" id="vt-Screen-mark_dirty_loc" data-of="vt.Screen"><a class="ref-name" href="#vt-Screen-mark_dirty_loc">vt.Screen.mark_dirty_loc</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/screen.blood#L489" target="_blank" rel="noopener" title="vt.Screen.mark_dirty_loc on GitHub">pkg/vt/screen.blood ↗</a></div>

```blood sig
pub fn Screen.mark_dirty_loc(mut s: Screen, row: u64, loc: RowLoc, extra_flags: u16, end_col: u64)
```

<div class="ref-item" id="vt-Screen-mark_dirty_loc_n" data-of="vt.Screen"><a class="ref-name" href="#vt-Screen-mark_dirty_loc_n">vt.Screen.mark_dirty_loc_n</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/screen.blood#L481" target="_blank" rel="noopener" title="vt.Screen.mark_dirty_loc_n on GitHub">pkg/vt/screen.blood ↗</a></div>

```blood sig
pub fn Screen.mark_dirty_loc_n(mut s: Screen, row: u64, loc: RowLoc, extra_flags: u16, end_col: u64, steps: u64)
```

<div class="ref-item" id="vt-Screen-materialize_viewport" data-of="vt.Screen"><a class="ref-name" href="#vt-Screen-materialize_viewport">vt.Screen.materialize_viewport</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/page/compress.blood#L1073" target="_blank" rel="noopener" title="vt.Screen.materialize_viewport on GitHub">pkg/vt/page/compress.blood ↗</a></div>

```blood sig
pub fn Screen.materialize_viewport(mut s: Screen)
```

Materialize any `Cold` page in the compression-protected band: the visible viewport plus one
guard page above it, and the live viewport plus one guard page above it (`cm_protected_ranges`).
Performs zero heap allocation when every protected page is already live.

<div class="ref-item" id="vt-Screen-new" data-of="vt.Screen"><a class="ref-name" href="#vt-Screen-new">vt.Screen.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/screen.blood#L143" target="_blank" rel="noopener" title="vt.Screen.new on GitHub">pkg/vt/screen.blood ↗</a></div>

```blood sig
pub fn Screen.new(rows: u64, cols: u64, max_bytes: u64, has_scrollback: bool, initial_row_id: u64) -> Screen
```

<div class="ref-item" id="vt-Screen-reset_tabs" data-of="vt.Screen"><a class="ref-name" href="#vt-Screen-reset_tabs">vt.Screen.reset_tabs</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/screen.blood#L529" target="_blank" rel="noopener" title="vt.Screen.reset_tabs on GitHub">pkg/vt/screen.blood ↗</a></div>

```blood sig
pub fn Screen.reset_tabs(mut s: Screen)
```

<div class="ref-item" id="vt-Screen-resolve_style_for_page" data-of="vt.Screen"><a class="ref-name" href="#vt-Screen-resolve_style_for_page">vt.Screen.resolve_style_for_page</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/screen.blood#L366" target="_blank" rel="noopener" title="vt.Screen.resolve_style_for_page on GitHub">pkg/vt/screen.blood ↗</a></div>

```blood sig
pub fn Screen.resolve_style_for_page(mut s: Screen, page_id: u32) -> u16
```

Ensure `cached_style_id` and `cached_ascii_base` are valid for `page_id`.

<div class="ref-item" id="vt-Screen-row_meta" data-of="vt.Screen"><a class="ref-name" href="#vt-Screen-row_meta">vt.Screen.row_meta</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/screen.blood#L235" target="_blank" rel="noopener" title="vt.Screen.row_meta on GitHub">pkg/vt/screen.blood ↗</a></div>

```blood sig
pub fn Screen.row_meta(s: Screen, abs_row: u64) -> RowMeta
```

Read the `RowMeta` header for an in-bounds `abs_row`; on a cold page this decodes the page per call, so scan large cold ranges with `format_terminal_plain`/`format_terminal_vt`/`search_step` or call `decompress_all_scrollback` first.

<div class="ref-item" id="vt-Screen-scrollback_len" data-of="vt.Screen"><a class="ref-name" href="#vt-Screen-scrollback_len">vt.Screen.scrollback_len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/screen.blood#L205" target="_blank" rel="noopener" title="vt.Screen.scrollback_len on GitHub">pkg/vt/screen.blood ↗</a></div>

```blood sig
pub fn Screen.scrollback_len(s: Screen) -> u64
```

<div class="ref-item" id="vt-Screen-scrollback_stats" data-of="vt.Screen"><a class="ref-name" href="#vt-Screen-scrollback_stats">vt.Screen.scrollback_stats</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/page/compress.blood#L1282" target="_blank" rel="noopener" title="vt.Screen.scrollback_stats on GitHub">pkg/vt/page/compress.blood ↗</a></div>

```blood sig
pub fn Screen.scrollback_stats(s: Screen) -> ScrollbackStats
```

Compute residency and compression statistics across `s`'s active page ring.

<div class="ref-item" id="vt-Screen-selection_line_range" data-of="vt.Screen"><a class="ref-name" href="#vt-Screen-selection_line_range">vt.Screen.selection_line_range</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/screen/select.blood#L175" target="_blank" rel="noopener" title="vt.Screen.selection_line_range on GitHub">pkg/vt/screen/select.blood ↗</a></div>

```blood sig
pub fn Screen.selection_line_range(s: Screen, sel: Selection) -> Option<(u64, u64)>
```

Return the inclusive `(lo, hi)` absolute row range of the soft-wrapped logical lines
covering `sel`, regardless of `sel.kind` (endpoint columns are ignored).

Orders `sel` via `Selection.ordered`, returns `.None` when `s.pages.total_rows == 0` or
the ordered start row is `>= s.pages.total_rows`, and clamps the ordered end row to
`s.pages.total_rows - 1` before expanding across `ROW_WRAP` through a single-entry
`PageReadCache` (zero heap allocation when `s.pages.cold_count == 0`).

<div class="ref-item" id="vt-Screen-set_tab" data-of="vt.Screen"><a class="ref-name" href="#vt-Screen-set_tab">vt.Screen.set_tab</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/screen.blood#L541" target="_blank" rel="noopener" title="vt.Screen.set_tab on GitHub">pkg/vt/screen.blood ↗</a></div>

```blood sig
pub fn Screen.set_tab(mut s: Screen, col: u64)
```

<div class="ref-item" id="vt-Screen-viewport_abs_row" data-of="vt.Screen"><a class="ref-name" href="#vt-Screen-viewport_abs_row">vt.Screen.viewport_abs_row</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/screen.blood#L247" target="_blank" rel="noopener" title="vt.Screen.viewport_abs_row on GitHub">pkg/vt/screen.blood ↗</a></div>

```blood sig
pub fn Screen.viewport_abs_row(s: Screen, row: u64) -> u64
```

Convert a visible viewport row `0..s.rows` (accounting for `scroll_offset`) into an
absolute row index in `s.pages`.

</div>

<div class="ref-item" id="vt-ScrollbackStats"><a class="ref-name" href="#vt-ScrollbackStats">vt.ScrollbackStats</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/page/compress.blood#L104" target="_blank" rel="noopener" title="vt.ScrollbackStats on GitHub">pkg/vt/page/compress.blood ↗</a></div>

```blood sig
pub struct ScrollbackStats { live_pages: u64, cold_pages: u64, live_bytes: u64, compressed_bytes: u64, saved_bytes: u64, decode_failures: u64 }
```

Active primary-screen page residency and scrollback compression statistics.

`live_bytes`, `compressed_bytes`, and `saved_bytes` report the currently compressed
(`cold_pages`) cohort so `compressed_bytes` is `0` when nothing is compressed and
`saved_bytes == live_bytes - compressed_bytes` always equals the exact bytes reclaimed.
`decode_failures` counts cold-page materialization failures (`PageList.materialize_page_with`)
and is preserved monotonically across the `Terminal` lifetime (including resize, reflow, and `RIS`).

<div class="ref-item" id="vt-ScrollInfo"><a class="ref-name" href="#vt-ScrollInfo">vt.ScrollInfo</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/snapshot.blood#L63" target="_blank" rel="noopener" title="vt.ScrollInfo on GitHub">pkg/vt/snapshot.blood ↗</a></div>

```blood sig
pub struct ScrollInfo { scrollback_len: u64, viewport_offset: u64, viewport_rows: u64 }
```

Scrollbar geometry of the active screen at snapshot time.

<div class="ref-item" id="vt-SearchMatch"><a class="ref-name" href="#vt-SearchMatch">vt.SearchMatch</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/screen/search.blood#L8" target="_blank" rel="noopener" title="vt.SearchMatch on GitHub">pkg/vt/screen/search.blood ↗</a></div>

```blood sig
pub struct SearchMatch { abs_row: u64, start_col: u64, end_col: u64 }
```

One literal match on `abs_row` covering half-open display columns `[start_col, end_col)`.

<div class="ref-item" id="vt-SearchState"><a class="ref-name" href="#vt-SearchState">vt.SearchState</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/screen/search.blood#L22" target="_blank" rel="noopener" title="vt.SearchState on GitHub">pkg/vt/screen/search.blood ↗</a></div>

```blood sig
pub struct SearchState
```

Opaque resumable cursor for budgeted viewport/scrollback search.

<div class="ref-item" id="vt-Selection"><a class="ref-name" href="#vt-Selection">vt.Selection</a><a class="ref-of" href="#of-vt-Selection">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/screen/select.blood#L27" target="_blank" rel="noopener" title="vt.Selection on GitHub">pkg/vt/screen/select.blood ↗</a></div>

```blood sig
pub struct Selection { anchor: AbsPoint, focus: AbsPoint, kind: SelectionKind }
```

Active inclusive-endpoint selection spanning `anchor` to `focus`.

<div class="ref-members" id="of-vt-Selection">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="vt-Selection-ordered" data-of="vt.Selection"><a class="ref-name" href="#vt-Selection-ordered">vt.Selection.ordered</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/screen/select.blood#L35" target="_blank" rel="noopener" title="vt.Selection.ordered on GitHub">pkg/vt/screen/select.blood ↗</a></div>

```blood sig
pub fn Selection.ordered(s: Selection) -> (AbsPoint, AbsPoint)
```

Return `(start, end)` ordered lexicographically by `(abs_row, col)`.

</div>

<div class="ref-item" id="vt-SixelImage"><a class="ref-name" href="#vt-SixelImage">vt.SixelImage</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/protocol/sixel.blood#L87" target="_blank" rel="noopener" title="vt.SixelImage on GitHub">pkg/vt/protocol/sixel.blood ↗</a></div>

```blood sig
pub struct SixelImage { width: u32, height: u32, aspect_num: u16, aspect_den: u16, rgba: std.Vec<u8> }
```

Decoded Sixel image stored as tightly packed `width * height * 4` row-major RGBA8888.

<div class="ref-item" id="vt-SixelOptions"><a class="ref-name" href="#vt-SixelOptions">vt.SixelOptions</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/protocol/sixel.blood#L77" target="_blank" rel="noopener" title="vt.SixelOptions on GitHub">pkg/vt/protocol/sixel.blood ↗</a></div>

```blood sig
pub struct SixelOptions { max_width: u32, max_height: u32, max_bytes: u64, bg_mode: SixelBgMode, aspect_pad: u16, aspect_pan: u16 }
```

Caller-supplied bounds, background mode, and default pixel aspect ratio for
`sixel_decode`.

`max_width` and `max_height` are capped at `MAX_SIXEL_DIM`. When both `aspect_pan`
(numerator) and `aspect_pad` (denominator) are non-zero, they seed
`SixelImage.aspect_num` and `SixelImage.aspect_den` before any raster attributes
(`" Pan ; Pad ; Ph ; Pv`) override them; leaving `aspect_pan`/`aspect_pad` as `0/0`
defaults to `1:1` (matching xterm) unless the caller sets them from
`sixel_aspect_from_p1`. When `max_bytes` is non-zero, decoding also fails with
`SixelTooLarge` before allocating the RGBA buffer whenever `width * height * 4 > max_bytes`.

<div class="ref-item" id="vt-SixelTooLarge"><a class="ref-name" href="#vt-SixelTooLarge">vt.SixelTooLarge</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/protocol/sixel.blood#L99" target="_blank" rel="noopener" title="vt.SixelTooLarge on GitHub">pkg/vt/protocol/sixel.blood ↗</a></div>

```blood sig
pub struct SixelTooLarge { have: u64, max: u64 }
```

Failure raised by `sixel_decode` when declared dimensions, zero bounds on non-empty
input, decoded RGBA byte size (`options.max_bytes`), or cumulative visible pixel writes
exceed the allowed limit.

<div class="ref-item" id="vt-Snapshot"><a class="ref-name" href="#vt-Snapshot">vt.Snapshot</a><a class="ref-of" href="#of-vt-Snapshot">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/snapshot.blood#L71" target="_blank" rel="noopener" title="vt.Snapshot on GitHub">pkg/vt/snapshot.blood ↗</a></div>

```blood sig
pub struct Snapshot { size: GridSize, generation: u64, screen: ActiveScreen, cursor: CursorSnapshot, sync_output: bool, dirty: DirtyState, scroll: ScrollInfo, rows: std.Vec<RowSnapshot>, .. }
```

Reusable snapshot of the active viewport; pass back to `Terminal.snapshot_into` to reuse unchanged rows.
Callers reusing a `Snapshot` must leave cached `RowSnapshot` contents unmodified (or pass `Snapshot.empty()`).

<div class="ref-members" id="of-vt-Snapshot">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="vt-Snapshot-empty" data-of="vt.Snapshot"><a class="ref-name" href="#vt-Snapshot-empty">vt.Snapshot.empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/snapshot.blood#L83" target="_blank" rel="noopener" title="vt.Snapshot.empty on GitHub">pkg/vt/snapshot.blood ↗</a></div>

```blood sig
pub fn Snapshot.empty() -> Snapshot
```

</div>

<div class="ref-item" id="vt-Style"><a class="ref-name" href="#vt-Style">vt.Style</a><a class="ref-of" href="#of-vt-Style">10 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/style.blood#L159" target="_blank" rel="noopener" title="vt.Style on GitHub">pkg/vt/style.blood ↗</a></div>

```blood sig
pub struct Style { fg: PackedColor, bg: PackedColor, underline_color: PackedColor, attrs: u16, underline: Underline }
```

Complete 16-byte SGR cell style stored in a per-page `StyleTable` (index `0` is default).

`attrs` holds only bold/dim/italic/blink/reverse/hidden/strike/overline (`STYLE_ATTR_MASK`);
`underline` is the sole source of truth for underline state.

<div class="ref-members" id="of-vt-Style">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="vt-Style-bg" data-of="vt.Style"><a class="ref-name" href="#vt-Style-bg">vt.Style.bg</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/style.blood#L189" target="_blank" rel="noopener" title="vt.Style.bg on GitHub">pkg/vt/style.blood ↗</a></div>

```blood sig
pub fn Style.bg(s: Style) -> Color
```

<div class="ref-item" id="vt-Style-default" data-of="vt.Style"><a class="ref-name" href="#vt-Style-default">vt.Style.default</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/style.blood#L168" target="_blank" rel="noopener" title="vt.Style.default on GitHub">pkg/vt/style.blood ↗</a></div>

```blood sig
pub fn Style.default() -> Style
```

<div class="ref-item" id="vt-Style-erase_cell_raw" data-of="vt.Style"><a class="ref-name" href="#vt-Style-erase_cell_raw">vt.Style.erase_cell_raw</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/style.blood#L220" target="_blank" rel="noopener" title="vt.Style.erase_cell_raw on GitHub">pkg/vt/style.blood ↗</a></div>

```blood sig
pub fn Style.erase_cell_raw(s: Style) -> u64
```

Raw `Cell` word used to fill erased cells under background color erase (BCE).

<div class="ref-item" id="vt-Style-fg" data-of="vt.Style"><a class="ref-name" href="#vt-Style-fg">vt.Style.fg</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/style.blood#L184" target="_blank" rel="noopener" title="vt.Style.fg on GitHub">pkg/vt/style.blood ↗</a></div>

```blood sig
pub fn Style.fg(s: Style) -> Color
```

<div class="ref-item" id="vt-Style-has_attr" data-of="vt.Style"><a class="ref-name" href="#vt-Style-has_attr">vt.Style.has_attr</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/style.blood#L214" target="_blank" rel="noopener" title="vt.Style.has_attr on GitHub">pkg/vt/style.blood ↗</a></div>

```blood sig
pub fn Style.has_attr(s: Style, bit: u16) -> bool
```

<div class="ref-item" id="vt-Style-is_default" data-of="vt.Style"><a class="ref-name" href="#vt-Style-is_default">vt.Style.is_default</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/style.blood#L179" target="_blank" rel="noopener" title="vt.Style.is_default on GitHub">pkg/vt/style.blood ↗</a></div>

```blood sig
pub fn Style.is_default(s: Style) -> bool
```

<div class="ref-item" id="vt-Style-set_underline" data-of="vt.Style"><a class="ref-name" href="#vt-Style-set_underline">vt.Style.set_underline</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/style.blood#L204" target="_blank" rel="noopener" title="vt.Style.set_underline on GitHub">pkg/vt/style.blood ↗</a></div>

```blood sig
pub fn Style.set_underline(mut s: Style, kind: Underline)
```

<div class="ref-item" id="vt-Style-underline" data-of="vt.Style"><a class="ref-name" href="#vt-Style-underline">vt.Style.underline</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/style.blood#L199" target="_blank" rel="noopener" title="vt.Style.underline on GitHub">pkg/vt/style.blood ↗</a></div>

```blood sig
pub fn Style.underline(s: Style) -> Underline
```

<div class="ref-item" id="vt-Style-underline_color" data-of="vt.Style"><a class="ref-name" href="#vt-Style-underline_color">vt.Style.underline_color</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/style.blood#L194" target="_blank" rel="noopener" title="vt.Style.underline_color on GitHub">pkg/vt/style.blood ↗</a></div>

```blood sig
pub fn Style.underline_color(s: Style) -> Color
```

<div class="ref-item" id="vt-Style-with_underline" data-of="vt.Style"><a class="ref-name" href="#vt-Style-with_underline">vt.Style.with_underline</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/style.blood#L209" target="_blank" rel="noopener" title="vt.Style.with_underline on GitHub">pkg/vt/style.blood ↗</a></div>

```blood sig
pub fn Style.with_underline(s: Style, kind: Underline) -> Style
```

</div>

<div class="ref-item" id="vt-StyleTable"><a class="ref-name" href="#vt-StyleTable">vt.StyleTable</a><a class="ref-of" href="#of-vt-StyleTable">6 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/style.blood#L402" target="_blank" rel="noopener" title="vt.StyleTable on GitHub">pkg/vt/style.blood ↗</a></div>

```blood sig
pub struct StyleTable { entries: std.Vec<Style>, buckets: std.Vec<u16> }
```

Per-page deduplicated style table. Slot `0` is always `Style.default()` and is stored
implicitly when `entries` is empty so plain-ASCII pages perform zero heap allocations.
Open-addressed hash table maps `Style -> style_id` (`1..=65535`).

<div class="ref-members" id="of-vt-StyleTable">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="vt-StyleTable-clear" data-of="vt.StyleTable"><a class="ref-name" href="#vt-StyleTable-clear">vt.StyleTable.clear</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/style.blood#L418" target="_blank" rel="noopener" title="vt.StyleTable.clear on GitHub">pkg/vt/style.blood ↗</a></div>

```blood sig
pub fn StyleTable.clear(mut t: StyleTable)
```

<div class="ref-item" id="vt-StyleTable-get" data-of="vt.StyleTable"><a class="ref-name" href="#vt-StyleTable-get">vt.StyleTable.get</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/style.blood#L433" target="_blank" rel="noopener" title="vt.StyleTable.get on GitHub">pkg/vt/style.blood ↗</a></div>

```blood sig
pub fn StyleTable.get(t: StyleTable, id: u16) -> Style
```

<div class="ref-item" id="vt-StyleTable-len" data-of="vt.StyleTable"><a class="ref-name" href="#vt-StyleTable-len">vt.StyleTable.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/style.blood#L414" target="_blank" rel="noopener" title="vt.StyleTable.len on GitHub">pkg/vt/style.blood ↗</a></div>

```blood sig
pub fn StyleTable.len(t: StyleTable) -> u64
```

<div class="ref-item" id="vt-StyleTable-new" data-of="vt.StyleTable"><a class="ref-name" href="#vt-StyleTable-new">vt.StyleTable.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/style.blood#L407" target="_blank" rel="noopener" title="vt.StyleTable.new on GitHub">pkg/vt/style.blood ↗</a></div>

```blood sig
pub fn StyleTable.new() -> StyleTable
```

<div class="ref-item" id="vt-StyleTable-rebuild_buckets" data-of="vt.StyleTable"><a class="ref-name" href="#vt-StyleTable-rebuild_buckets">vt.StyleTable.rebuild_buckets</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/style.blood#L474" target="_blank" rel="noopener" title="vt.StyleTable.rebuild_buckets on GitHub">pkg/vt/style.blood ↗</a></div>

```blood sig
pub fn StyleTable.rebuild_buckets(mut t: StyleTable) -> bool
```

Rebuild the open-addressed lookup buckets from `t.entries` (used after deserializing a page).
Returns `false` without modifying `t.buckets` if any two entries in `1..t.entries.len()` are equal.

<div class="ref-item" id="vt-StyleTable-try_intern" data-of="vt.StyleTable"><a class="ref-name" href="#vt-StyleTable-try_intern">vt.StyleTable.try_intern</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/style.blood#L514" target="_blank" rel="noopener" title="vt.StyleTable.try_intern on GitHub">pkg/vt/style.blood ↗</a></div>

```blood sig
pub fn StyleTable.try_intern(mut t: StyleTable, s: Style) -> Option<u16>
```

Look up `s` or insert it. Returns `Option.None` only if all `65535` slots are full
(callers then compact live styles on the page and retry).

</div>

<div class="ref-item" id="vt-Terminal"><a class="ref-name" href="#vt-Terminal">vt.Terminal</a><a class="ref-of" href="#of-vt-Terminal">93 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/terminal.blood#L235" target="_blank" rel="noopener" title="vt.Terminal on GitHub">pkg/vt/terminal.blood ↗</a></div>

```blood sig
pub struct Terminal { primary: Screen, alt: Screen, modes: Modes, parser: Parser, sink: TermSink, palette: Palette, pixel_size: std.Option<PixelSize>, scrollback_bytes: u64, generation: u64, .. }
```

Pure-Blood VT500/xterm terminal emulator.

<div class="ref-members" id="of-vt-Terminal">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="vt-Terminal-allocated_cell_bytes" data-of="vt.Terminal"><a class="ref-name" href="#vt-Terminal-allocated_cell_bytes">vt.Terminal.allocated_cell_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/terminal.blood#L774" target="_blank" rel="noopener" title="vt.Terminal.allocated_cell_bytes on GitHub">pkg/vt/terminal.blood ↗</a></div>

```blood sig
pub fn Terminal.allocated_cell_bytes(t: Terminal) -> u64
```

<div class="ref-item" id="vt-Terminal-cell" data-of="vt.Terminal"><a class="ref-name" href="#vt-Terminal-cell">vt.Terminal.cell</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/terminal.blood#L671" target="_blank" rel="noopener" title="vt.Terminal.cell on GitHub">pkg/vt/terminal.blood ↗</a></div>

```blood sig
pub fn Terminal.cell(t: Terminal, row: u64, col: u64) -> Cell
```

<div class="ref-item" id="vt-Terminal-check_paste" data-of="vt.Terminal"><a class="ref-name" href="#vt-Terminal-check_paste">vt.Terminal.check_paste</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/terminal.blood#L839" target="_blank" rel="noopener" title="vt.Terminal.check_paste on GitHub">pkg/vt/terminal.blood ↗</a></div>

```blood sig
pub fn Terminal.check_paste(t: Terminal, text: str) -> PasteCheck
```

<div class="ref-item" id="vt-Terminal-clear_dirty" data-of="vt.Terminal"><a class="ref-name" href="#vt-Terminal-clear_dirty">vt.Terminal.clear_dirty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/terminal.blood#L752" target="_blank" rel="noopener" title="vt.Terminal.clear_dirty on GitHub">pkg/vt/terminal.blood ↗</a></div>

```blood sig
pub fn Terminal.clear_dirty(mut t: Terminal)
```

<div class="ref-item" id="vt-Terminal-clear_scrollback" data-of="vt.Terminal"><a class="ref-name" href="#vt-Terminal-clear_scrollback">vt.Terminal.clear_scrollback</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/terminal.blood#L403" target="_blank" rel="noopener" title="vt.Terminal.clear_scrollback on GitHub">pkg/vt/terminal.blood ↗</a></div>

```blood sig
pub fn Terminal.clear_scrollback(mut t: Terminal)
```

<div class="ref-item" id="vt-Terminal-clear_selection" data-of="vt.Terminal"><a class="ref-name" href="#vt-Terminal-clear_selection">vt.Terminal.clear_selection</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/terminal.blood#L863" target="_blank" rel="noopener" title="vt.Terminal.clear_selection on GitHub">pkg/vt/terminal.blood ↗</a></div>

```blood sig
pub fn Terminal.clear_selection(mut t: Terminal)
```

<div class="ref-item" id="vt-Terminal-cols" data-of="vt.Terminal"><a class="ref-name" href="#vt-Terminal-cols">vt.Terminal.cols</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/terminal.blood#L448" target="_blank" rel="noopener" title="vt.Terminal.cols on GitHub">pkg/vt/terminal.blood ↗</a></div>

```blood sig
pub fn Terminal.cols(t: Terminal) -> u64
```

<div class="ref-item" id="vt-Terminal-complete_kitty_transfer" data-of="vt.Terminal"><a class="ref-name" href="#vt-Terminal-complete_kitty_transfer">vt.Terminal.complete_kitty_transfer</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/terminal.blood#L309" target="_blank" rel="noopener" title="vt.Terminal.complete_kitty_transfer on GitHub">pkg/vt/terminal.blood ↗</a></div>

```blood sig
pub fn Terminal.complete_kitty_transfer(mut t: Terminal, move payload: Result<Vec<u8>, KittyTransferError>)
```

Complete the paused external Kitty transfer returned by `Terminal.feed_until_kitty_transfer`.

<div class="ref-item" id="vt-Terminal-compress_cold_scrollback" data-of="vt.Terminal"><a class="ref-name" href="#vt-Terminal-compress_cold_scrollback">vt.Terminal.compress_cold_scrollback</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/terminal.blood#L796" target="_blank" rel="noopener" title="vt.Terminal.compress_cold_scrollback on GitHub">pkg/vt/terminal.blood ↗</a></div>

```blood sig
pub fn Terminal.compress_cold_scrollback(mut t: Terminal, max_pages: u64) -> CompressReport
```

Incrementally compress up to `max_pages` oldest eligible cold scrollback pages on the
primary screen (leaving the alternate screen, live viewport, visible viewport, and their
immediate guard pages hot). Pass `max_pages == 0` to query `has_more` (including excess resident free-list pages beyond 2) without modifying state.

<div class="ref-item" id="vt-Terminal-cursor" data-of="vt.Terminal"><a class="ref-name" href="#vt-Terminal-cursor">vt.Terminal.cursor</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/terminal.blood#L476" target="_blank" rel="noopener" title="vt.Terminal.cursor on GitHub">pkg/vt/terminal.blood ↗</a></div>

```blood sig
pub fn Terminal.cursor(t: Terminal) -> Cursor
```

<div class="ref-item" id="vt-Terminal-cwd" data-of="vt.Terminal"><a class="ref-name" href="#vt-Terminal-cwd">vt.Terminal.cwd</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/terminal.blood#L491" target="_blank" rel="noopener" title="vt.Terminal.cwd on GitHub">pkg/vt/terminal.blood ↗</a></div>

```blood sig
pub fn Terminal.cwd(t: Terminal) -> str
```

<div class="ref-item" id="vt-Terminal-decompress_all_scrollback" data-of="vt.Terminal"><a class="ref-name" href="#vt-Terminal-decompress_all_scrollback">vt.Terminal.decompress_all_scrollback</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/terminal.blood#L801" target="_blank" rel="noopener" title="vt.Terminal.decompress_all_scrollback on GitHub">pkg/vt/terminal.blood ↗</a></div>

```blood sig
pub fn Terminal.decompress_all_scrollback(mut t: Terminal)
```

Materialize every cold primary-screen scrollback page back into uncompressed `Live` storage.

<div class="ref-item" id="vt-Terminal-dirty_words" data-of="vt.Terminal"><a class="ref-name" href="#vt-Terminal-dirty_words">vt.Terminal.dirty_words</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/terminal.blood#L759" target="_blank" rel="noopener" title="vt.Terminal.dirty_words on GitHub">pkg/vt/terminal.blood ↗</a></div>

```blood sig
pub fn Terminal.dirty_words(t: Terminal) -> [u64]
```

<div class="ref-item" id="vt-Terminal-drain_events" data-of="vt.Terminal"><a class="ref-name" href="#vt-Terminal-drain_events">vt.Terminal.drain_events</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/terminal.blood#L495" target="_blank" rel="noopener" title="vt.Terminal.drain_events on GitHub">pkg/vt/terminal.blood ↗</a></div>

```blood sig
pub fn Terminal.drain_events(mut t: Terminal, mut out: Vec<Event>)
```

<div class="ref-item" id="vt-Terminal-encode_color_scheme_report" data-of="vt.Terminal"><a class="ref-name" href="#vt-Terminal-encode_color_scheme_report">vt.Terminal.encode_color_scheme_report</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/terminal.blood#L850" target="_blank" rel="noopener" title="vt.Terminal.encode_color_scheme_report on GitHub">pkg/vt/terminal.blood ↗</a></div>

```blood sig
pub fn Terminal.encode_color_scheme_report(t: Terminal) -> std.bytes.Bytes
```

<div class="ref-item" id="vt-Terminal-encode_focus" data-of="vt.Terminal"><a class="ref-name" href="#vt-Terminal-encode_focus">vt.Terminal.encode_focus</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/terminal.blood#L833" target="_blank" rel="noopener" title="vt.Terminal.encode_focus on GitHub">pkg/vt/terminal.blood ↗</a></div>

```blood sig
pub fn Terminal.encode_focus(t: Terminal, focused: bool) -> std.bytes.Bytes
```

<div class="ref-item" id="vt-Terminal-encode_key" data-of="vt.Terminal"><a class="ref-name" href="#vt-Terminal-encode_key">vt.Terminal.encode_key</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/terminal.blood#L810" target="_blank" rel="noopener" title="vt.Terminal.encode_key on GitHub">pkg/vt/terminal.blood ↗</a></div>

```blood sig
pub fn Terminal.encode_key(t: Terminal, ev: KeyEvent, option_as_alt: OptionAsAlt) -> std.bytes.Bytes
```

<div class="ref-item" id="vt-Terminal-encode_mouse" data-of="vt.Terminal"><a class="ref-name" href="#vt-Terminal-encode_mouse">vt.Terminal.encode_mouse</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/terminal.blood#L821" target="_blank" rel="noopener" title="vt.Terminal.encode_mouse on GitHub">pkg/vt/terminal.blood ↗</a></div>

```blood sig
pub fn Terminal.encode_mouse(t: Terminal, ev: MouseEvent) -> std.bytes.Bytes
```

<div class="ref-item" id="vt-Terminal-encode_paste" data-of="vt.Terminal"><a class="ref-name" href="#vt-Terminal-encode_paste">vt.Terminal.encode_paste</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/terminal.blood#L827" target="_blank" rel="noopener" title="vt.Terminal.encode_paste on GitHub">pkg/vt/terminal.blood ↗</a></div>

```blood sig
pub fn Terminal.encode_paste(t: Terminal, text: str) -> std.bytes.Bytes
```

<div class="ref-item" id="vt-Terminal-encode_resize_report" data-of="vt.Terminal"><a class="ref-name" href="#vt-Terminal-encode_resize_report">vt.Terminal.encode_resize_report</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/terminal.blood#L844" target="_blank" rel="noopener" title="vt.Terminal.encode_resize_report on GitHub">pkg/vt/terminal.blood ↗</a></div>

```blood sig
pub fn Terminal.encode_resize_report(t: Terminal) -> std.bytes.Bytes
```

<div class="ref-item" id="vt-Terminal-feed" data-of="vt.Terminal"><a class="ref-name" href="#vt-Terminal-feed">vt.Terminal.feed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/terminal.blood#L297" target="_blank" rel="noopener" title="vt.Terminal.feed on GitHub">pkg/vt/terminal.blood ↗</a></div>

```blood sig
pub fn Terminal.feed(mut t: Terminal, data: [u8])
```

<div class="ref-item" id="vt-Terminal-feed_str" data-of="vt.Terminal"><a class="ref-name" href="#vt-Terminal-feed_str">vt.Terminal.feed_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/terminal.blood#L313" target="_blank" rel="noopener" title="vt.Terminal.feed_str on GitHub">pkg/vt/terminal.blood ↗</a></div>

```blood sig
pub fn Terminal.feed_str(mut t: Terminal, s: str)
```

<div class="ref-item" id="vt-Terminal-feed_until_kitty_transfer" data-of="vt.Terminal"><a class="ref-name" href="#vt-Terminal-feed_until_kitty_transfer">vt.Terminal.feed_until_kitty_transfer</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/terminal.blood#L304" target="_blank" rel="noopener" title="vt.Terminal.feed_until_kitty_transfer on GitHub">pkg/vt/terminal.blood ↗</a></div>

```blood sig
pub fn Terminal.feed_until_kitty_transfer(mut t: Terminal, data: [u8]) -> KittyFeedStep
```

Feed `data` like `Terminal.feed`, pausing immediately after the terminator of the first
non-direct Kitty transmission command (`t=f`, `t=t`, or `t=s`) so a local host can safely load
the referenced bytes and call `Terminal.complete_kitty_transfer` before resuming from `consumed`.

<div class="ref-item" id="vt-Terminal-find_all" data-of="vt.Terminal"><a class="ref-name" href="#vt-Terminal-find_all">vt.Terminal.find_all</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/terminal.blood#L891" target="_blank" rel="noopener" title="vt.Terminal.find_all on GitHub">pkg/vt/terminal.blood ↗</a></div>

```blood sig
pub fn Terminal.find_all(t: Terminal, needle: str) -> Vec<SearchMatch>
```

<div class="ref-item" id="vt-Terminal-format_html" data-of="vt.Terminal"><a class="ref-name" href="#vt-Terminal-format_html">vt.Terminal.format_html</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/format/html.blood#L590" target="_blank" rel="noopener" title="vt.Terminal.format_html on GitHub">pkg/vt/format/html.blood ↗</a></div>

```blood sig
pub fn Terminal.format_html(t: Terminal, max_scrollback: u64) -> str
```

Serialize up to `max_scrollback` scrollback rows plus the active viewport as HTML.

<div class="ref-item" id="vt-Terminal-format_html_with" data-of="vt.Terminal"><a class="ref-name" href="#vt-Terminal-format_html_with">vt.Terminal.format_html_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/format/html.blood#L595" target="_blank" rel="noopener" title="vt.Terminal.format_html_with on GitHub">pkg/vt/format/html.blood ↗</a></div>

```blood sig
pub fn Terminal.format_html_with(t: Terminal, options: HtmlFormatOptions) -> str
```

Serialize the active screen and optional scrollback as HTML using `options`.

<div class="ref-item" id="vt-Terminal-format_plain" data-of="vt.Terminal"><a class="ref-name" href="#vt-Terminal-format_plain">vt.Terminal.format_plain</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/terminal.blood#L916" target="_blank" rel="noopener" title="vt.Terminal.format_plain on GitHub">pkg/vt/terminal.blood ↗</a></div>

```blood sig
pub fn Terminal.format_plain(t: Terminal, max_scrollback_rows: u64) -> str
```

<div class="ref-item" id="vt-Terminal-format_vt" data-of="vt.Terminal"><a class="ref-name" href="#vt-Terminal-format_vt">vt.Terminal.format_vt</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/terminal.blood#L912" target="_blank" rel="noopener" title="vt.Terminal.format_vt on GitHub">pkg/vt/terminal.blood ↗</a></div>

```blood sig
pub fn Terminal.format_vt(t: Terminal, max_scrollback_rows: u64) -> str
```

<div class="ref-item" id="vt-Terminal-generation" data-of="vt.Terminal"><a class="ref-name" href="#vt-Terminal-generation">vt.Terminal.generation</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/terminal.blood#L766" target="_blank" rel="noopener" title="vt.Terminal.generation on GitHub">pkg/vt/terminal.blood ↗</a></div>

```blood sig
pub fn Terminal.generation(t: Terminal) -> u64
```

<div class="ref-item" id="vt-Terminal-glyph_contains" data-of="vt.Terminal"><a class="ref-name" href="#vt-Terminal-glyph_contains">vt.Terminal.glyph_contains</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/terminal.blood#L1024" target="_blank" rel="noopener" title="vt.Terminal.glyph_contains on GitHub">pkg/vt/terminal.blood ↗</a></div>

```blood sig
pub fn Terminal.glyph_contains(t: Terminal, cp: u32) -> bool
```

Return `true` when PUA scalar `cp` has a registered custom glyph in the terminal's glossary.

<div class="ref-item" id="vt-Terminal-glyph_count" data-of="vt.Terminal"><a class="ref-name" href="#vt-Terminal-glyph_count">vt.Terminal.glyph_count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/terminal.blood#L1019" target="_blank" rel="noopener" title="vt.Terminal.glyph_count on GitHub">pkg/vt/terminal.blood ↗</a></div>

```blood sig
pub fn Terminal.glyph_count(t: Terminal) -> u64
```

Return the number of custom glyphs currently registered in the terminal's glossary.

<div class="ref-item" id="vt-Terminal-glyph_revision" data-of="vt.Terminal"><a class="ref-name" href="#vt-Terminal-glyph_revision">vt.Terminal.glyph_revision</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/terminal.blood#L1013" target="_blank" rel="noopener" title="vt.Terminal.glyph_revision on GitHub">pkg/vt/terminal.blood ↗</a></div>

```blood sig
pub fn Terminal.glyph_revision(t: Terminal) -> u64
```

Return the monotonic custom-glyph glossary revision counter.

<div class="ref-item" id="vt-Terminal-glyph_width_override" data-of="vt.Terminal"><a class="ref-name" href="#vt-Terminal-glyph_width_override">vt.Terminal.glyph_width_override</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/terminal.blood#L1029" target="_blank" rel="noopener" title="vt.Terminal.glyph_width_override on GitHub">pkg/vt/terminal.blood ↗</a></div>

```blood sig
pub fn Terminal.glyph_width_override(t: Terminal, cp: u32) -> Option<u8>
```

Return the registered cell-width override (`1` or `2`) for PUA scalar `cp`, or `.None` if absent.

<div class="ref-item" id="vt-Terminal-grapheme_at" data-of="vt.Terminal"><a class="ref-name" href="#vt-Terminal-grapheme_at">vt.Terminal.grapheme_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/terminal.blood#L700" target="_blank" rel="noopener" title="vt.Terminal.grapheme_at on GitHub">pkg/vt/terminal.blood ↗</a></div>

```blood sig
pub fn Terminal.grapheme_at(t: Terminal, row: u64, col: u64) -> str
```

<div class="ref-item" id="vt-Terminal-has_dirty" data-of="vt.Terminal"><a class="ref-name" href="#vt-Terminal-has_dirty">vt.Terminal.has_dirty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/terminal.blood#L745" target="_blank" rel="noopener" title="vt.Terminal.has_dirty on GitHub">pkg/vt/terminal.blood ↗</a></div>

```blood sig
pub fn Terminal.has_dirty(t: Terminal) -> bool
```

<div class="ref-item" id="vt-Terminal-has_double_width" data-of="vt.Terminal"><a class="ref-name" href="#vt-Terminal-has_double_width">vt.Terminal.has_double_width</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/terminal.blood#L1035" target="_blank" rel="noopener" title="vt.Terminal.has_double_width on GitHub">pkg/vt/terminal.blood ↗</a></div>

```blood sig
pub fn Terminal.has_double_width(t: Terminal) -> bool
```

Return `true` when the active screen may contain double-width or double-height rows.

<div class="ref-item" id="vt-Terminal-hyperlink_at" data-of="vt.Terminal"><a class="ref-name" href="#vt-Terminal-hyperlink_at">vt.Terminal.hyperlink_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/terminal.blood#L693" target="_blank" rel="noopener" title="vt.Terminal.hyperlink_at on GitHub">pkg/vt/terminal.blood ↗</a></div>

```blood sig
pub fn Terminal.hyperlink_at(t: Terminal, row: u64, col: u64) -> Option<Hyperlink>
```

<div class="ref-item" id="vt-Terminal-icon_title" data-of="vt.Terminal"><a class="ref-name" href="#vt-Terminal-icon_title">vt.Terminal.icon_title</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/terminal.blood#L487" target="_blank" rel="noopener" title="vt.Terminal.icon_title on GitHub">pkg/vt/terminal.blood ↗</a></div>

```blood sig
pub fn Terminal.icon_title(t: Terminal) -> str
```

<div class="ref-item" id="vt-Terminal-instance_id" data-of="vt.Terminal"><a class="ref-name" href="#vt-Terminal-instance_id">vt.Terminal.instance_id</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/terminal.blood#L428" target="_blank" rel="noopener" title="vt.Terminal.instance_id on GitHub">pkg/vt/terminal.blood ↗</a></div>

```blood sig
pub fn Terminal.instance_id(t: Terminal) -> u64
```

Process-unique nonzero identifier for this `Terminal` instance (preserved across `RIS`).

<div class="ref-item" id="vt-Terminal-is_alt_screen" data-of="vt.Terminal"><a class="ref-name" href="#vt-Terminal-is_alt_screen">vt.Terminal.is_alt_screen</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/terminal.blood#L453" target="_blank" rel="noopener" title="vt.Terminal.is_alt_screen on GitHub">pkg/vt/terminal.blood ↗</a></div>

```blood sig
pub fn Terminal.is_alt_screen(t: Terminal) -> bool
```

<div class="ref-item" id="vt-Terminal-is_dirty" data-of="vt.Terminal"><a class="ref-name" href="#vt-Terminal-is_dirty">vt.Terminal.is_dirty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/terminal.blood#L738" target="_blank" rel="noopener" title="vt.Terminal.is_dirty on GitHub">pkg/vt/terminal.blood ↗</a></div>

```blood sig
pub fn Terminal.is_dirty(t: Terminal, row: u64) -> bool
```

<div class="ref-item" id="vt-Terminal-kitty_advance_frame" data-of="vt.Terminal"><a class="ref-name" href="#vt-Terminal-kitty_advance_frame">vt.Terminal.kitty_advance_frame</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/terminal.blood#L1002" target="_blank" rel="noopener" title="vt.Terminal.kitty_advance_frame on GitHub">pkg/vt/terminal.blood ↗</a></div>

```blood sig
pub fn Terminal.kitty_advance_frame(mut t: Terminal, image_id: u32) -> Option<u32>
```

Advance the active animation frame for Kitty `image_id`, returning the new 1-based frame number if changed.

<div class="ref-item" id="vt-Terminal-kitty_flags" data-of="vt.Terminal"><a class="ref-name" href="#vt-Terminal-kitty_flags">vt.Terminal.kitty_flags</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/terminal.blood#L463" target="_blank" rel="noopener" title="vt.Terminal.kitty_flags on GitHub">pkg/vt/terminal.blood ↗</a></div>

```blood sig
pub fn Terminal.kitty_flags(t: Terminal) -> KittyFlags
```

<div class="ref-item" id="vt-Terminal-kitty_has_pending" data-of="vt.Terminal"><a class="ref-name" href="#vt-Terminal-kitty_has_pending">vt.Terminal.kitty_has_pending</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/terminal.blood#L973" target="_blank" rel="noopener" title="vt.Terminal.kitty_has_pending on GitHub">pkg/vt/terminal.blood ↗</a></div>

```blood sig
pub fn Terminal.kitty_has_pending(t: Terminal) -> bool
```

Returns `true` while an incomplete multi-chunk (`m=1`) Kitty graphics upload is pending.

<div class="ref-item" id="vt-Terminal-kitty_image_count" data-of="vt.Terminal"><a class="ref-name" href="#vt-Terminal-kitty_image_count">vt.Terminal.kitty_image_count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/terminal.blood#L979" target="_blank" rel="noopener" title="vt.Terminal.kitty_image_count on GitHub">pkg/vt/terminal.blood ↗</a></div>

```blood sig
pub fn Terminal.kitty_image_count(t: Terminal) -> u64
```

Return the number of stored Kitty graphics images across primary and alternate screens.

<div class="ref-item" id="vt-Terminal-kitty_placement_count" data-of="vt.Terminal"><a class="ref-name" href="#vt-Terminal-kitty_placement_count">vt.Terminal.kitty_placement_count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/terminal.blood#L985" target="_blank" rel="noopener" title="vt.Terminal.kitty_placement_count on GitHub">pkg/vt/terminal.blood ↗</a></div>

```blood sig
pub fn Terminal.kitty_placement_count(t: Terminal) -> u64
```

Return the number of active Kitty graphics placements across primary and alternate screens.

<div class="ref-item" id="vt-Terminal-kitty_placements_sorted" data-of="vt.Terminal"><a class="ref-name" href="#vt-Terminal-kitty_placements_sorted">vt.Terminal.kitty_placements_sorted</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/terminal.blood#L997" target="_blank" rel="noopener" title="vt.Terminal.kitty_placements_sorted on GitHub">pkg/vt/terminal.blood ↗</a></div>

```blood sig
pub fn Terminal.kitty_placements_sorted(t: Terminal, alt_screen: bool) -> Vec<KittyPlacement>
```

Return all Kitty graphics placements on `alt_screen` sorted by `(z_index, image_id, placement_id)`.
Primary-screen `.Absolute.abs_row` anchors record the monotonic lifetime row (`evicted_rows + live_abs_row`).

<div class="ref-item" id="vt-Terminal-kitty_revision" data-of="vt.Terminal"><a class="ref-name" href="#vt-Terminal-kitty_revision">vt.Terminal.kitty_revision</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/terminal.blood#L968" target="_blank" rel="noopener" title="vt.Terminal.kitty_revision on GitHub">pkg/vt/terminal.blood ↗</a></div>

```blood sig
pub fn Terminal.kitty_revision(t: Terminal) -> u64
```

Return the monotonic Kitty graphics revision counter (bumped on image/placement/frame mutations).

<div class="ref-item" id="vt-Terminal-kitty_used_bytes" data-of="vt.Terminal"><a class="ref-name" href="#vt-Terminal-kitty_used_bytes">vt.Terminal.kitty_used_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/terminal.blood#L991" target="_blank" rel="noopener" title="vt.Terminal.kitty_used_bytes on GitHub">pkg/vt/terminal.blood ↗</a></div>

```blood sig
pub fn Terminal.kitty_used_bytes(t: Terminal) -> u64
```

Return total retained payload bytes across all Kitty graphics images and animation frames.

<div class="ref-item" id="vt-Terminal-kitty_viewport_placeholders" data-of="vt.Terminal"><a class="ref-name" href="#vt-Terminal-kitty_viewport_placeholders">vt.Terminal.kitty_viewport_placeholders</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/terminal.blood#L1007" target="_blank" rel="noopener" title="vt.Terminal.kitty_viewport_placeholders on GitHub">pkg/vt/terminal.blood ↗</a></div>

```blood sig
pub fn Terminal.kitty_viewport_placeholders(t: Terminal) -> Vec<KittyVirtualRun>
```

Scan the active viewport for coalesced Kitty Unicode placeholder (`U+10EEEE`) runs.

<div class="ref-item" id="vt-Terminal-max_pages" data-of="vt.Terminal"><a class="ref-name" href="#vt-Terminal-max_pages">vt.Terminal.max_pages</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/terminal.blood#L789" target="_blank" rel="noopener" title="vt.Terminal.max_pages on GitHub">pkg/vt/terminal.blood ↗</a></div>

```blood sig
pub fn Terminal.max_pages(t: Terminal) -> u64
```

<div class="ref-item" id="vt-Terminal-modes" data-of="vt.Terminal"><a class="ref-name" href="#vt-Terminal-modes">vt.Terminal.modes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/terminal.blood#L458" target="_blank" rel="noopener" title="vt.Terminal.modes on GitHub">pkg/vt/terminal.blood ↗</a></div>

```blood sig
pub fn Terminal.modes(t: Terminal) -> Modes
```

<div class="ref-item" id="vt-Terminal-new" data-of="vt.Terminal"><a class="ref-name" href="#vt-Terminal-new">vt.Terminal.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/terminal.blood#L248" target="_blank" rel="noopener" title="vt.Terminal.new on GitHub">pkg/vt/terminal.blood ↗</a></div>

```blood sig
pub fn Terminal.new(rows: u64, cols: u64) -> Terminal
```

<div class="ref-item" id="vt-Terminal-next_prompt_row" data-of="vt.Terminal"><a class="ref-name" href="#vt-Terminal-next_prompt_row">vt.Terminal.next_prompt_row</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/terminal.blood#L949" target="_blank" rel="noopener" title="vt.Terminal.next_prompt_row on GitHub">pkg/vt/terminal.blood ↗</a></div>

```blood sig
pub fn Terminal.next_prompt_row(t: Terminal, abs_row: u64) -> Option<u64>
```

<div class="ref-item" id="vt-Terminal-page_count" data-of="vt.Terminal"><a class="ref-name" href="#vt-Terminal-page_count">vt.Terminal.page_count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/terminal.blood#L770" target="_blank" rel="noopener" title="vt.Terminal.page_count on GitHub">pkg/vt/terminal.blood ↗</a></div>

```blood sig
pub fn Terminal.page_count(t: Terminal) -> u64
```

<div class="ref-item" id="vt-Terminal-palette_color" data-of="vt.Terminal"><a class="ref-name" href="#vt-Terminal-palette_color">vt.Terminal.palette_color</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/terminal.blood#L280" target="_blank" rel="noopener" title="vt.Terminal.palette_color on GitHub">pkg/vt/terminal.blood ↗</a></div>

```blood sig
pub fn Terminal.palette_color(t: Terminal, target: ColorTarget) -> Rgb
```

<div class="ref-item" id="vt-Terminal-pixel_size" data-of="vt.Terminal"><a class="ref-name" href="#vt-Terminal-pixel_size">vt.Terminal.pixel_size</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/terminal.blood#L438" target="_blank" rel="noopener" title="vt.Terminal.pixel_size on GitHub">pkg/vt/terminal.blood ↗</a></div>

```blood sig
pub fn Terminal.pixel_size(t: Terminal) -> Option<PixelSize>
```

<div class="ref-item" id="vt-Terminal-prev_prompt_row" data-of="vt.Terminal"><a class="ref-name" href="#vt-Terminal-prev_prompt_row">vt.Terminal.prev_prompt_row</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/terminal.blood#L942" target="_blank" rel="noopener" title="vt.Terminal.prev_prompt_row on GitHub">pkg/vt/terminal.blood ↗</a></div>

```blood sig
pub fn Terminal.prev_prompt_row(t: Terminal, abs_row: u64) -> Option<u64>
```

<div class="ref-item" id="vt-Terminal-prompt_mark_at" data-of="vt.Terminal"><a class="ref-name" href="#vt-Terminal-prompt_mark_at">vt.Terminal.prompt_mark_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/terminal.blood#L935" target="_blank" rel="noopener" title="vt.Terminal.prompt_mark_at on GitHub">pkg/vt/terminal.blood ↗</a></div>

```blood sig
pub fn Terminal.prompt_mark_at(t: Terminal, idx: u64) -> Option<PromptMark>
```

<div class="ref-item" id="vt-Terminal-prompt_marks" data-of="vt.Terminal"><a class="ref-name" href="#vt-Terminal-prompt_marks">vt.Terminal.prompt_marks</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/terminal.blood#L921" target="_blank" rel="noopener" title="vt.Terminal.prompt_marks on GitHub">pkg/vt/terminal.blood ↗</a></div>

```blood sig
pub fn Terminal.prompt_marks(t: Terminal) -> view PromptMarks from { t }
```

Borrow the active screen's OSC 133 prompt marks in sorted `(abs_row, col, seq)` order.

<div class="ref-item" id="vt-Terminal-prompt_marks_len" data-of="vt.Terminal"><a class="ref-name" href="#vt-Terminal-prompt_marks_len">vt.Terminal.prompt_marks_len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/terminal.blood#L928" target="_blank" rel="noopener" title="vt.Terminal.prompt_marks_len on GitHub">pkg/vt/terminal.blood ↗</a></div>

```blood sig
pub fn Terminal.prompt_marks_len(t: Terminal) -> u64
```

<div class="ref-item" id="vt-Terminal-reset" data-of="vt.Terminal"><a class="ref-name" href="#vt-Terminal-reset">vt.Terminal.reset</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/terminal.blood#L399" target="_blank" rel="noopener" title="vt.Terminal.reset on GitHub">pkg/vt/terminal.blood ↗</a></div>

```blood sig
pub fn Terminal.reset(mut t: Terminal)
```

<div class="ref-item" id="vt-Terminal-resize" data-of="vt.Terminal"><a class="ref-name" href="#vt-Terminal-resize">vt.Terminal.resize</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/terminal.blood#L317" target="_blank" rel="noopener" title="vt.Terminal.resize on GitHub">pkg/vt/terminal.blood ↗</a></div>

```blood sig
pub fn Terminal.resize(mut t: Terminal, rows: u64, cols: u64)
```

<div class="ref-item" id="vt-Terminal-resize_with_pixels" data-of="vt.Terminal"><a class="ref-name" href="#vt-Terminal-resize_with_pixels">vt.Terminal.resize_with_pixels</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/terminal.blood#L368" target="_blank" rel="noopener" title="vt.Terminal.resize_with_pixels on GitHub">pkg/vt/terminal.blood ↗</a></div>

```blood sig
pub fn Terminal.resize_with_pixels(mut t: Terminal, size: GridSize, pixel_size: Option<PixelSize>)
```

Resize the terminal grid (reflowing `primary`, cropping/padding `alt`) and update `pixel_size`.
Queues an in-band resize report (`CSI 48 ; ... t`) when mode `?2048` is enabled.

<div class="ref-item" id="vt-Terminal-row_gen" data-of="vt.Terminal"><a class="ref-name" href="#vt-Terminal-row_gen">vt.Terminal.row_gen</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/terminal.blood#L726" target="_blank" rel="noopener" title="vt.Terminal.row_gen on GitHub">pkg/vt/terminal.blood ↗</a></div>

```blood sig
pub fn Terminal.row_gen(t: Terminal, row: u64) -> RowGen
```

<div class="ref-item" id="vt-Terminal-row_id" data-of="vt.Terminal"><a class="ref-name" href="#vt-Terminal-row_id">vt.Terminal.row_id</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/terminal.blood#L722" target="_blank" rel="noopener" title="vt.Terminal.row_id on GitHub">pkg/vt/terminal.blood ↗</a></div>

```blood sig
pub fn Terminal.row_id(t: Terminal, row: u64) -> RowId
```

<div class="ref-item" id="vt-Terminal-row_key" data-of="vt.Terminal"><a class="ref-name" href="#vt-Terminal-row_key">vt.Terminal.row_key</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/terminal.blood#L730" target="_blank" rel="noopener" title="vt.Terminal.row_key on GitHub">pkg/vt/terminal.blood ↗</a></div>

```blood sig
pub fn Terminal.row_key(t: Terminal, row: u64) -> RowKey
```

<div class="ref-item" id="vt-Terminal-row_line_size" data-of="vt.Terminal"><a class="ref-name" href="#vt-Terminal-row_line_size">vt.Terminal.row_line_size</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/screen/line_size.blood#L190" target="_blank" rel="noopener" title="vt.Terminal.row_line_size on GitHub">pkg/vt/screen/line_size.blood ↗</a></div>

```blood sig
pub fn Terminal.row_line_size(t: Terminal, row: u64) -> LineSize
```

Return the `LineSize` of visible viewport row `row` on the active screen, honoring `scroll_offset`.

<div class="ref-item" id="vt-Terminal-row_text" data-of="vt.Terminal"><a class="ref-name" href="#vt-Terminal-row_text">vt.Terminal.row_text</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/terminal.blood#L707" target="_blank" rel="noopener" title="vt.Terminal.row_text on GitHub">pkg/vt/terminal.blood ↗</a></div>

```blood sig
pub fn Terminal.row_text(t: Terminal, row: u64) -> str
```

<div class="ref-item" id="vt-Terminal-row_wrapped" data-of="vt.Terminal"><a class="ref-name" href="#vt-Terminal-row_wrapped">vt.Terminal.row_wrapped</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/terminal.blood#L734" target="_blank" rel="noopener" title="vt.Terminal.row_wrapped on GitHub">pkg/vt/terminal.blood ↗</a></div>

```blood sig
pub fn Terminal.row_wrapped(t: Terminal, row: u64) -> bool
```

<div class="ref-item" id="vt-Terminal-rows" data-of="vt.Terminal"><a class="ref-name" href="#vt-Terminal-rows">vt.Terminal.rows</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/terminal.blood#L443" target="_blank" rel="noopener" title="vt.Terminal.rows on GitHub">pkg/vt/terminal.blood ↗</a></div>

```blood sig
pub fn Terminal.rows(t: Terminal) -> u64
```

<div class="ref-item" id="vt-Terminal-scroll" data-of="vt.Terminal"><a class="ref-name" href="#vt-Terminal-scroll">vt.Terminal.scroll</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/terminal.blood#L529" target="_blank" rel="noopener" title="vt.Terminal.scroll on GitHub">pkg/vt/terminal.blood ↗</a></div>

```blood sig
pub fn Terminal.scroll(mut t: Terminal, target: ScrollTarget)
```

Adjust the primary viewport scroll offset (no-op on the alternate screen).

<div class="ref-item" id="vt-Terminal-scrollback_cell" data-of="vt.Terminal"><a class="ref-name" href="#vt-Terminal-scrollback_cell">vt.Terminal.scrollback_cell</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/terminal.blood#L679" target="_blank" rel="noopener" title="vt.Terminal.scrollback_cell on GitHub">pkg/vt/terminal.blood ↗</a></div>

```blood sig
pub fn Terminal.scrollback_cell(t: Terminal, sb_row: u64, col: u64) -> Cell
```

Read one scrollback cell; on a cold page this decodes the page per call, so scan large cold ranges with `format_terminal_plain`/`format_terminal_vt`/`search_step` or call `decompress_all_scrollback` first.

<div class="ref-item" id="vt-Terminal-scrollback_len" data-of="vt.Terminal"><a class="ref-name" href="#vt-Terminal-scrollback_len">vt.Terminal.scrollback_len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/terminal.blood#L507" target="_blank" rel="noopener" title="vt.Terminal.scrollback_len on GitHub">pkg/vt/terminal.blood ↗</a></div>

```blood sig
pub fn Terminal.scrollback_len(t: Terminal) -> u64
```

<div class="ref-item" id="vt-Terminal-scrollback_row_text" data-of="vt.Terminal"><a class="ref-name" href="#vt-Terminal-scrollback_row_text">vt.Terminal.scrollback_row_text</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/terminal.blood#L715" target="_blank" rel="noopener" title="vt.Terminal.scrollback_row_text on GitHub">pkg/vt/terminal.blood ↗</a></div>

```blood sig
pub fn Terminal.scrollback_row_text(t: Terminal, sb_row: u64) -> str
```

Read one trimmed scrollback row; on a cold page this decodes the page per call, so scan large cold ranges with `format_terminal_plain`/`format_terminal_vt`/`search_step` or call `decompress_all_scrollback` first.

<div class="ref-item" id="vt-Terminal-scrollback_stats" data-of="vt.Terminal"><a class="ref-name" href="#vt-Terminal-scrollback_stats">vt.Terminal.scrollback_stats</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/terminal.blood#L806" target="_blank" rel="noopener" title="vt.Terminal.scrollback_stats on GitHub">pkg/vt/terminal.blood ↗</a></div>

```blood sig
pub fn Terminal.scrollback_stats(t: Terminal) -> ScrollbackStats
```

Return active primary-screen page counts and cold-scrollback compression byte totals.

<div class="ref-item" id="vt-Terminal-search_start" data-of="vt.Terminal"><a class="ref-name" href="#vt-Terminal-search_start">vt.Terminal.search_start</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/terminal.blood#L898" target="_blank" rel="noopener" title="vt.Terminal.search_start on GitHub">pkg/vt/terminal.blood ↗</a></div>

```blood sig
pub fn Terminal.search_start(t: Terminal, needle: str) -> SearchState
```

<div class="ref-item" id="vt-Terminal-search_step" data-of="vt.Terminal"><a class="ref-name" href="#vt-Terminal-search_step">vt.Terminal.search_step</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/terminal.blood#L905" target="_blank" rel="noopener" title="vt.Terminal.search_step on GitHub">pkg/vt/terminal.blood ↗</a></div>

```blood sig
pub fn Terminal.search_step(t: Terminal, mut state: SearchState, max_rows: u64, mut out: Vec<SearchMatch>) -> SearchStep
```

<div class="ref-item" id="vt-Terminal-selected_html" data-of="vt.Terminal"><a class="ref-name" href="#vt-Terminal-selected_html">vt.Terminal.selected_html</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/terminal.blood#L884" target="_blank" rel="noopener" title="vt.Terminal.selected_html on GitHub">pkg/vt/terminal.blood ↗</a></div>

```blood sig
pub fn Terminal.selected_html(t: Terminal) -> str
```

<div class="ref-item" id="vt-Terminal-selected_text" data-of="vt.Terminal"><a class="ref-name" href="#vt-Terminal-selected_text">vt.Terminal.selected_text</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/terminal.blood#L877" target="_blank" rel="noopener" title="vt.Terminal.selected_text on GitHub">pkg/vt/terminal.blood ↗</a></div>

```blood sig
pub fn Terminal.selected_text(t: Terminal) -> str
```

<div class="ref-item" id="vt-Terminal-selection" data-of="vt.Terminal"><a class="ref-name" href="#vt-Terminal-selection">vt.Terminal.selection</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/terminal.blood#L870" target="_blank" rel="noopener" title="vt.Terminal.selection on GitHub">pkg/vt/terminal.blood ↗</a></div>

```blood sig
pub fn Terminal.selection(t: Terminal) -> Option<Selection>
```

<div class="ref-item" id="vt-Terminal-set_color_scheme" data-of="vt.Terminal"><a class="ref-name" href="#vt-Terminal-set_color_scheme">vt.Terminal.set_color_scheme</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/terminal.blood#L285" target="_blank" rel="noopener" title="vt.Terminal.set_color_scheme on GitHub">pkg/vt/terminal.blood ↗</a></div>

```blood sig
pub fn Terminal.set_color_scheme(mut t: Terminal, scheme: ColorScheme)
```

Update the host color scheme; queues a `CSI ? 997` reply when mode `?2031` is enabled.

<div class="ref-item" id="vt-Terminal-set_palette" data-of="vt.Terminal"><a class="ref-name" href="#vt-Terminal-set_palette">vt.Terminal.set_palette</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/terminal.blood#L276" target="_blank" rel="noopener" title="vt.Terminal.set_palette on GitHub">pkg/vt/terminal.blood ↗</a></div>

```blood sig
pub fn Terminal.set_palette(mut t: Terminal, move palette: Palette)
```

Replace the terminal's active palette (both base theme and any dynamic overrides).

<div class="ref-item" id="vt-Terminal-set_selection" data-of="vt.Terminal"><a class="ref-name" href="#vt-Terminal-set_selection">vt.Terminal.set_selection</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/terminal.blood#L856" target="_blank" rel="noopener" title="vt.Terminal.set_selection on GitHub">pkg/vt/terminal.blood ↗</a></div>

```blood sig
pub fn Terminal.set_selection(mut t: Terminal, sel: Selection)
```

<div class="ref-item" id="vt-Terminal-size" data-of="vt.Terminal"><a class="ref-name" href="#vt-Terminal-size">vt.Terminal.size</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/terminal.blood#L433" target="_blank" rel="noopener" title="vt.Terminal.size on GitHub">pkg/vt/terminal.blood ↗</a></div>

```blood sig
pub fn Terminal.size(t: Terminal) -> GridSize
```

<div class="ref-item" id="vt-Terminal-snapshot" data-of="vt.Terminal"><a class="ref-name" href="#vt-Terminal-snapshot">vt.Terminal.snapshot</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/terminal.blood#L956" target="_blank" rel="noopener" title="vt.Terminal.snapshot on GitHub">pkg/vt/terminal.blood ↗</a></div>

```blood sig
pub fn Terminal.snapshot(t: Terminal) -> Snapshot
```

<div class="ref-item" id="vt-Terminal-snapshot_into" data-of="vt.Terminal"><a class="ref-name" href="#vt-Terminal-snapshot_into">vt.Terminal.snapshot_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/terminal.blood#L962" target="_blank" rel="noopener" title="vt.Terminal.snapshot_into on GitHub">pkg/vt/terminal.blood ↗</a></div>

```blood sig
pub fn Terminal.snapshot_into(t: Terminal, mut out: Snapshot)
```

<div class="ref-item" id="vt-Terminal-style_at" data-of="vt.Terminal"><a class="ref-name" href="#vt-Terminal-style_at">vt.Terminal.style_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/terminal.blood#L686" target="_blank" rel="noopener" title="vt.Terminal.style_at on GitHub">pkg/vt/terminal.blood ↗</a></div>

```blood sig
pub fn Terminal.style_at(t: Terminal, row: u64, col: u64) -> Style
```

<div class="ref-item" id="vt-Terminal-title" data-of="vt.Terminal"><a class="ref-name" href="#vt-Terminal-title">vt.Terminal.title</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/terminal.blood#L483" target="_blank" rel="noopener" title="vt.Terminal.title on GitHub">pkg/vt/terminal.blood ↗</a></div>

```blood sig
pub fn Terminal.title(t: Terminal) -> str
```

<div class="ref-item" id="vt-Terminal-total_rows" data-of="vt.Terminal"><a class="ref-name" href="#vt-Terminal-total_rows">vt.Terminal.total_rows</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/terminal.blood#L514" target="_blank" rel="noopener" title="vt.Terminal.total_rows on GitHub">pkg/vt/terminal.blood ↗</a></div>

```blood sig
pub fn Terminal.total_rows(t: Terminal) -> u64
```

<div class="ref-item" id="vt-Terminal-viewport_offset" data-of="vt.Terminal"><a class="ref-name" href="#vt-Terminal-viewport_offset">vt.Terminal.viewport_offset</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/terminal.blood#L521" target="_blank" rel="noopener" title="vt.Terminal.viewport_offset on GitHub">pkg/vt/terminal.blood ↗</a></div>

```blood sig
pub fn Terminal.viewport_offset(t: Terminal) -> u64
```

<div class="ref-item" id="vt-Terminal-width_method" data-of="vt.Terminal"><a class="ref-name" href="#vt-Terminal-width_method">vt.Terminal.width_method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/terminal.blood#L471" target="_blank" rel="noopener" title="vt.Terminal.width_method on GitHub">pkg/vt/terminal.blood ↗</a></div>

```blood sig
pub fn Terminal.width_method(t: Terminal) -> ui.tokens.WidthMethod
```

<div class="ref-item" id="vt-Terminal-with_config" data-of="vt.Terminal"><a class="ref-name" href="#vt-Terminal-with_config">vt.Terminal.with_config</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/terminal.blood#L252" target="_blank" rel="noopener" title="vt.Terminal.with_config on GitHub">pkg/vt/terminal.blood ↗</a></div>

```blood sig
pub fn Terminal.with_config(config: Config) -> Terminal
```

</div>

<div class="ref-item" id="vt-TermSink"><a class="ref-name" href="#vt-TermSink">vt.TermSink</a><a class="ref-of" href="#of-vt-TermSink">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/terminal.blood#L145" target="_blank" rel="noopener" title="vt.TermSink on GitHub">pkg/vt/terminal.blood ↗</a></div>

```blood sig
pub struct TermSink { title_str: str, icon_str: str, cwd_str: str, events: std.Vec<Event>, reply_count: u64, other_count: u64, tmux_count: u64, kitty_last_pruned: u64, action: ScreenAction, pending_dec: [u16; 32], pending_dec_len: u8, pending_dec_on: bool, kitty: KittyGraphicsStore, glyphs: GlyphGlossary, .. }
```

Shared non-screen terminal state passed alongside the active `Screen` during `feed`.

- `pending_dec: [u16; 32]`: Trailing DEC private mode params deferred until `action` swaps screens.

<div class="ref-members" id="of-vt-TermSink">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="vt-TermSink-new" data-of="vt.TermSink"><a class="ref-name" href="#vt-TermSink-new">vt.TermSink.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/terminal.blood#L169" target="_blank" rel="noopener" title="vt.TermSink.new on GitHub">pkg/vt/terminal.blood ↗</a></div>

```blood sig
pub fn TermSink.new() -> TermSink
```

<div class="ref-item" id="vt-TermSink-push_event" data-of="vt.TermSink"><a class="ref-name" href="#vt-TermSink-push_event">vt.TermSink.push_event</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/terminal.blood#L203" target="_blank" rel="noopener" title="vt.TermSink.push_event on GitHub">pkg/vt/terminal.blood ↗</a></div>

```blood sig
pub fn TermSink.push_event(mut sink: TermSink, move ev: Event)
```

Queue an event with reserved capacity for `Reply` and `TmuxControl` so bursts of bells
or titles cannot crowd out protocol responses (`CPR`, `DA`, `DECRQM`, `XTVERSION`) or
`tmux -CC` control-mode frames (`Enter`/`Exit` lifecycle events are never dropped).
Queued `Reply` events are capped at `MAX_QUEUED_REPLIES` and 1 MiB of payload bytes.

</div>

<div class="ref-item" id="vt-TextSizing"><a class="ref-name" href="#vt-TextSizing">vt.TextSizing</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/protocol/osc_ext.blood#L98" target="_blank" rel="noopener" title="vt.TextSizing on GitHub">pkg/vt/protocol/osc_ext.blood ↗</a></div>

```blood sig
pub struct TextSizing { scale: u8, width: u8, numerator: u8, denominator: u8, valign: TextVAlign, halign: TextHAlign, text: str }
```

Parsed OSC 66 (Kitty text sizing) payload and sizing metadata.


## Enums

<div class="ref-item" id="vt-ActiveScreen"><a class="ref-name" href="#vt-ActiveScreen">vt.ActiveScreen</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/modes.blood#L6" target="_blank" rel="noopener" title="vt.ActiveScreen on GitHub">pkg/vt/modes.blood ↗</a></div>

```blood sig
pub enum ActiveScreen { Primary, Alternate }
```

Which screen buffer currently receives output and input queries.

<div class="ref-item" id="vt-BidiBase"><a class="ref-name" href="#vt-BidiBase">vt.BidiBase</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/protocol/bidi.blood#L39" target="_blank" rel="noopener" title="vt.BidiBase on GitHub">pkg/vt/protocol/bidi.blood ↗</a></div>

```blood sig
pub enum BidiBase { Ltr, Rtl }
```

Resolved paragraph base direction (`Ltr` = level `0`, `Rtl` = level `1`).

<div class="ref-item" id="vt-BidiDirection"><a class="ref-name" href="#vt-BidiDirection">vt.BidiDirection</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/protocol/bidi.blood#L28" target="_blank" rel="noopener" title="vt.BidiDirection on GitHub">pkg/vt/protocol/bidi.blood ↗</a></div>

```blood sig
pub enum BidiDirection { Ltr, Rtl, Auto }
```

Requested base direction for bidirectional line resolution.

- `Ltr`: Force a left-to-right base paragraph level (`0`).
- `Rtl`: Force a right-to-left base paragraph level (`1`).
- `Auto`: Infer the base paragraph level from the first strong character (UAX #9 `P2`/`P3`).

<div class="ref-item" id="vt-CellContent"><a class="ref-name" href="#vt-CellContent">vt.CellContent</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/cell.blood#L56" target="_blank" rel="noopener" title="vt.CellContent on GitHub">pkg/vt/cell.blood ↗</a></div>

```blood sig
pub enum CellContent { Empty, Scalar (u32), Grapheme (u32), BgPalette (u8), BgRgb { r: u8, g: u8, b: u8 } }
```

Typed decoded payload of a `Cell`.

<div class="ref-item" id="vt-CellWidth"><a class="ref-name" href="#vt-CellWidth">vt.CellWidth</a><a class="ref-of" href="#of-vt-CellWidth">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/cell.blood#L66" target="_blank" rel="noopener" title="vt.CellWidth on GitHub">pkg/vt/cell.blood ↗</a></div>

```blood sig
pub enum CellWidth { Narrow, Wide, WideTail, WideHead }
```

Column span kind stored in each cell.

<div class="ref-members" id="of-vt-CellWidth">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="vt-CellWidth-to_bits" data-of="vt.CellWidth"><a class="ref-name" href="#vt-CellWidth-to_bits">vt.CellWidth.to_bits</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/cell.blood#L74" target="_blank" rel="noopener" title="vt.CellWidth.to_bits on GitHub">pkg/vt/cell.blood ↗</a></div>

```blood sig
pub fn CellWidth.to_bits(w: CellWidth) -> u64
```

</div>

<div class="ref-item" id="vt-Charset"><a class="ref-name" href="#vt-Charset">vt.Charset</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/screen.blood#L12" target="_blank" rel="noopener" title="vt.Charset on GitHub">pkg/vt/screen.blood ↗</a></div>

```blood sig
pub enum Charset { Ascii, DecSpecial }
```

<div class="ref-item" id="vt-CharsetSlot"><a class="ref-name" href="#vt-CharsetSlot">vt.CharsetSlot</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/modes.blood#L40" target="_blank" rel="noopener" title="vt.CharsetSlot on GitHub">pkg/vt/modes.blood ↗</a></div>

```blood sig
pub enum CharsetSlot { G0, G1 }
```

Active GL character-set slot switched by `SO` (`0x0E`) and `SI` (`0x0F`).

<div class="ref-item" id="vt-Color"><a class="ref-name" href="#vt-Color">vt.Color</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/style.blood#L92" target="_blank" rel="noopener" title="vt.Color on GitHub">pkg/vt/style.blood ↗</a></div>

```blood sig
pub enum Color { Default, Indexed (u8), Rgb { r: u8, g: u8, b: u8 } }
```

Unpacked color representation for callers inspecting styles.

<div class="ref-item" id="vt-ColorScheme"><a class="ref-name" href="#vt-ColorScheme">vt.ColorScheme</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/modes.blood#L33" target="_blank" rel="noopener" title="vt.ColorScheme on GitHub">pkg/vt/modes.blood ↗</a></div>

```blood sig
pub enum ColorScheme { Light, Dark }
```

Host color scheme reported via `CSI ? 997 ; 1/2 n` and `CSI ? 2031`.

<div class="ref-item" id="vt-ColorTarget"><a class="ref-name" href="#vt-ColorTarget">vt.ColorTarget</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/style.blood#L301" target="_blank" rel="noopener" title="vt.ColorTarget on GitHub">pkg/vt/style.blood ↗</a></div>

```blood sig
pub enum ColorTarget { Palette (u8), Foreground, Background, Cursor }
```

Target color slot addressed by `OSC 4/10/11/12` and `OSC 104/110/111/112`.

<div class="ref-item" id="vt-ContentTag"><a class="ref-name" href="#vt-ContentTag">vt.ContentTag</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/cell.blood#L47" target="_blank" rel="noopener" title="vt.ContentTag on GitHub">pkg/vt/cell.blood ↗</a></div>

```blood sig
pub enum ContentTag { Codepoint, Grapheme, BgPalette, BgRgb }
```

Discriminant for the payload lane of a `Cell`.

<div class="ref-item" id="vt-CursorShape"><a class="ref-name" href="#vt-CursorShape">vt.CursorShape</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/screen.blood#L5" target="_blank" rel="noopener" title="vt.CursorShape on GitHub">pkg/vt/screen.blood ↗</a></div>

```blood sig
pub enum CursorShape { Block, Underline, Bar }
```

<div class="ref-item" id="vt-CursorSnapshot"><a class="ref-name" href="#vt-CursorSnapshot">vt.CursorSnapshot</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/snapshot.blood#L14" target="_blank" rel="noopener" title="vt.CursorSnapshot on GitHub">pkg/vt/snapshot.blood ↗</a></div>

```blood sig
pub enum CursorSnapshot { Hidden, ScrolledAway, Visible { row: u64, col: u64, shape: CursorShape, blink: bool } }
```

Visibility and viewport-relative location of the cursor in a rendered frame.

<div class="ref-item" id="vt-DcsKind"><a class="ref-name" href="#vt-DcsKind">vt.DcsKind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/protocol/dcs.blood#L19" target="_blank" rel="noopener" title="vt.DcsKind on GitHub">pkg/vt/protocol/dcs.blood ↗</a></div>

```blood sig
pub enum DcsKind { Ignore, Xtgettcap, Decrqss, TmuxControl, Sixel }
```

Classified DCS command kind returned by `dcs_classify`.

<div class="ref-item" id="vt-DecrqmStatus"><a class="ref-name" href="#vt-DecrqmStatus">vt.DecrqmStatus</a><a class="ref-of" href="#of-vt-DecrqmStatus">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/modes.blood#L55" target="_blank" rel="noopener" title="vt.DecrqmStatus on GitHub">pkg/vt/modes.blood ↗</a></div>

```blood sig
pub enum DecrqmStatus { Unknown, Set, Reset, PermanentlySet, PermanentlyReset }
```

`DECRQM` (`CSI ? Pm $ p`) reply status (`CSI ? Pm ; Ps $ y`).

<div class="ref-members" id="of-vt-DecrqmStatus">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="vt-DecrqmStatus-code" data-of="vt.DecrqmStatus"><a class="ref-name" href="#vt-DecrqmStatus-code">vt.DecrqmStatus.code</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/modes.blood#L64" target="_blank" rel="noopener" title="vt.DecrqmStatus.code on GitHub">pkg/vt/modes.blood ↗</a></div>

```blood sig
pub fn DecrqmStatus.code(s: DecrqmStatus) -> u64
```

<div class="ref-item" id="vt-DecrqmStatus-from_bool" data-of="vt.DecrqmStatus"><a class="ref-name" href="#vt-DecrqmStatus-from_bool">vt.DecrqmStatus.from_bool</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/modes.blood#L75" target="_blank" rel="noopener" title="vt.DecrqmStatus.from_bool on GitHub">pkg/vt/modes.blood ↗</a></div>

```blood sig
pub fn DecrqmStatus.from_bool(on: bool) -> DecrqmStatus
```

</div>

<div class="ref-item" id="vt-DirtyState"><a class="ref-name" href="#vt-DirtyState">vt.DirtyState</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/snapshot.blood#L6" target="_blank" rel="noopener" title="vt.DirtyState on GitHub">pkg/vt/snapshot.blood ↗</a></div>

```blood sig
pub enum DirtyState { Clean, Partial, Full }
```

Coarse viewport dirty classification for incremental rendering.

<div class="ref-item" id="vt-Event"><a class="ref-name" href="#vt-Event">vt.Event</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/terminal.blood#L63" target="_blank" rel="noopener" title="vt.Event on GitHub">pkg/vt/terminal.blood ↗</a></div>

```blood sig
pub enum Event { Bell, Title (str), IconTitle (str), Cwd (str), Reply (std.bytes.Bytes), PromptMark (PromptEvent), PaletteChanged { target: ColorTarget, color: std.Option<Rgb> }, OscExt (OscExtEvent), TmuxControl (TmuxCcEvent) }
```

Outbound events produced while feeding VT bytes or updating host state.

<div class="ref-item" id="vt-FontOp"><a class="ref-name" href="#vt-FontOp">vt.FontOp</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/protocol/osc_ext.blood#L243" target="_blank" rel="noopener" title="vt.FontOp on GitHub">pkg/vt/protocol/osc_ext.blood ↗</a></div>

```blood sig
pub enum FontOp { Query, Set (str) }
```

Parsed OSC 50 font query or font-change request.

<div class="ref-item" id="vt-GlyphAlignX"><a class="ref-name" href="#vt-GlyphAlignX">vt.GlyphAlignX</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/protocol/glyph.blood#L48" target="_blank" rel="noopener" title="vt.GlyphAlignX on GitHub">pkg/vt/protocol/glyph.blood ↗</a></div>

```blood sig
pub enum GlyphAlignX { Start, Center, End }
```

Horizontal placement within the render span declared by `align=<x>,<y>`.

<div class="ref-item" id="vt-GlyphAlignY"><a class="ref-name" href="#vt-GlyphAlignY">vt.GlyphAlignY</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/protocol/glyph.blood#L56" target="_blank" rel="noopener" title="vt.GlyphAlignY on GitHub">pkg/vt/protocol/glyph.blood ↗</a></div>

```blood sig
pub enum GlyphAlignY { Start, Center, End, Baseline }
```

Vertical placement within the render span declared by `align=<x>,<y>`.

<div class="ref-item" id="vt-GlyphClear"><a class="ref-name" href="#vt-GlyphClear">vt.GlyphClear</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/protocol/glyph.blood#L123" target="_blank" rel="noopener" title="vt.GlyphClear on GitHub">pkg/vt/protocol/glyph.blood ↗</a></div>

```blood sig
pub enum GlyphClear { All, One { cp: u32 }, Malformed }
```

Target of a glyph clear request (`c` or `c;cp=<hex>`).

- `All`: Clear all registered glyphs (`c` without a `cp=` option).
- `One { cp: u32 }`: Clear a single codepoint (`c;cp=<hex>`).
- `Malformed`: A `cp=` option was present but could not be parsed as a 21-bit hex codepoint.

<div class="ref-item" id="vt-GlyphFormat"><a class="ref-name" href="#vt-GlyphFormat">vt.GlyphFormat</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/protocol/glyph.blood#L30" target="_blank" rel="noopener" title="vt.GlyphFormat on GitHub">pkg/vt/protocol/glyph.blood ↗</a></div>

```blood sig
pub enum GlyphFormat { Glyf, ColrV0, ColrV1 }
```

Payload format declared by `fmt=` in a glyph protocol request.

<div class="ref-item" id="vt-GlyphReplyMode"><a class="ref-name" href="#vt-GlyphReplyMode">vt.GlyphReplyMode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/protocol/glyph.blood#L65" target="_blank" rel="noopener" title="vt.GlyphReplyMode on GitHub">pkg/vt/protocol/glyph.blood ↗</a></div>

```blood sig
pub enum GlyphReplyMode { None, All, ErrorsOnly }
```

Register reply verbosity declared by `reply=` (`0` = `None`, `1` = `All`, `2` = `ErrorsOnly`).

<div class="ref-item" id="vt-GlyphRequest"><a class="ref-name" href="#vt-GlyphRequest">vt.GlyphRequest</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/protocol/glyph.blood#L133" target="_blank" rel="noopener" title="vt.GlyphRequest on GitHub">pkg/vt/protocol/glyph.blood ↗</a></div>

```blood sig
pub enum GlyphRequest { Support, Query { cp: u32 }, Register (GlyphRegister), Clear (GlyphClear) }
```

Parsed glyph protocol APC request.

<div class="ref-item" id="vt-GlyphResponse"><a class="ref-name" href="#vt-GlyphResponse">vt.GlyphResponse</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/protocol/glyph.blood#L149" target="_blank" rel="noopener" title="vt.GlyphResponse on GitHub">pkg/vt/protocol/glyph.blood ↗</a></div>

```blood sig
pub enum GlyphResponse { Support { glyf: bool, colrv0: bool, colrv1: bool }, Query { cp: u32, coverage: GlyphCoverage }, RegisterOk { cp: u32 }, RegisterErr { cp: u32, status: u8, reason: str }, ClearOk, ClearErr { status: u8, reason: str } }
```

Glyph protocol response ready to serialize with `glyph_format_response`.

<div class="ref-item" id="vt-GlyphSizeMode"><a class="ref-name" href="#vt-GlyphSizeMode">vt.GlyphSizeMode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/protocol/glyph.blood#L38" target="_blank" rel="noopener" title="vt.GlyphSizeMode on GitHub">pkg/vt/protocol/glyph.blood ↗</a></div>

```blood sig
pub enum GlyphSizeMode { Height, Advance, Contain, Cover, Stretch }
```

Scale policy declared by `size=`.

<div class="ref-item" id="vt-Iterm2Command"><a class="ref-name" href="#vt-Iterm2Command">vt.Iterm2Command</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/protocol/osc_ext.blood#L148" target="_blank" rel="noopener" title="vt.Iterm2Command on GitHub">pkg/vt/protocol/osc_ext.blood ↗</a></div>

```blood sig
pub enum Iterm2Command { Copy (str), CurrentDir (str) }
```

Parsed OSC 1337 (iTerm2 proprietary extension) command matching `iterm2.zig`.

`Copy` stores the raw base64 payload following `:` (for clipboard selection `'c'`).
Unimplemented keys return `.None` from `osc_ext_parse_iterm2`.

<div class="ref-item" id="vt-Key"><a class="ref-name" href="#vt-Key">vt.Key</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/encode.blood#L135" target="_blank" rel="noopener" title="vt.Key on GitHub">pkg/vt/encode.blood ↗</a></div>

```blood sig
pub enum Key { Char (u32), Enter, Tab, Backspace, Escape, Insert, Delete, Left, Right, Up, Down, Home, End, PageUp, PageDown, F (u8), Keypad (KeypadKey) }
```

Logical key identity (`Char` holds a Unicode scalar; `F` holds `1..=35`).

<div class="ref-item" id="vt-KeyAction"><a class="ref-name" href="#vt-KeyAction">vt.KeyAction</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/encode.blood#L15" target="_blank" rel="noopener" title="vt.KeyAction on GitHub">pkg/vt/encode.blood ↗</a></div>

```blood sig
pub enum KeyAction { Press, Repeat, Release }
```

Physical key transition kind (used when Kitty `KITTY_EVENT_TYPES` is active).

<div class="ref-item" id="vt-KeypadKey"><a class="ref-name" href="#vt-KeypadKey">vt.KeypadKey</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/encode.blood#L101" target="_blank" rel="noopener" title="vt.KeypadKey on GitHub">pkg/vt/encode.blood ↗</a></div>

```blood sig
pub enum KeypadKey { Digit0, Digit1, Digit2, Digit3, Digit4, Digit5, Digit6, Digit7, Digit8, Digit9, Decimal, Divide, Multiply, Subtract, Add, Enter, Equal, Separator, Left, Right, Up, Down, PageUp, PageDown, Home, End, Insert, Delete, Begin }
```

Numeric keypad keys (for DECPAM/DECPNM and Kitty PUA functional codes).

<div class="ref-item" id="vt-KeySide"><a class="ref-name" href="#vt-KeySide">vt.KeySide</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/encode.blood#L25" target="_blank" rel="noopener" title="vt.KeySide on GitHub">pkg/vt/encode.blood ↗</a></div>

```blood sig
pub enum KeySide { Either, Left, Right }
```

Physical side of a paired modifier key (used for `OptionAsAlt.Left` / `.Right` and win32 alt bits).
`Either` indicates the host did not distinguish left vs right and matches both `OptionAsAlt.Left`
and `OptionAsAlt.Right` (and maps to `LEFT_ALT_PRESSED` in win32-input-mode).

<div class="ref-item" id="vt-KittyAction"><a class="ref-name" href="#vt-KittyAction">vt.KittyAction</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/kitty/graphics.blood#L31" target="_blank" rel="noopener" title="vt.KittyAction on GitHub">pkg/vt/kitty/graphics.blood ↗</a></div>

```blood sig
pub enum KittyAction { Transmit, TransmitAndDisplay, Query, Place, Delete, Frame, Animate, Compose }
```

Primary action selected by the `a=` key (`t` when omitted).

<div class="ref-item" id="vt-KittyAnimState"><a class="ref-name" href="#vt-KittyAnimState">vt.KittyAnimState</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/kitty/graphics.blood#L92" target="_blank" rel="noopener" title="vt.KittyAnimState on GitHub">pkg/vt/kitty/graphics.blood ↗</a></div>

```blood sig
pub enum KittyAnimState { Stopped, Loading, Running }
```

Animation playback state set by `s=1|2|3` on `a=a`.

<div class="ref-item" id="vt-KittyColorKey"><a class="ref-name" href="#vt-KittyColorKey">vt.KittyColorKey</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/protocol/osc_ext.blood#L67" target="_blank" rel="noopener" title="vt.KittyColorKey on GitHub">pkg/vt/protocol/osc_ext.blood ↗</a></div>

```blood sig
pub enum KittyColorKey { Palette (u8), Special (KittyColorSpecial) }
```

Key addressed by an OSC 21 entry (palette index `0..=255` or a special slot).

<div class="ref-item" id="vt-KittyColorOp"><a class="ref-name" href="#vt-KittyColorOp">vt.KittyColorOp</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/protocol/osc_ext.blood#L74" target="_blank" rel="noopener" title="vt.KittyColorOp on GitHub">pkg/vt/protocol/osc_ext.blood ↗</a></div>

```blood sig
pub enum KittyColorOp { Query (KittyColorKey), Set { key: KittyColorKey, color: Rgb }, Reset (KittyColorKey) }
```

Single parsed operation inside an OSC 21 sequence.

<div class="ref-item" id="vt-KittyColorSpecial"><a class="ref-name" href="#vt-KittyColorSpecial">vt.KittyColorSpecial</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/protocol/osc_ext.blood#L54" target="_blank" rel="noopener" title="vt.KittyColorSpecial on GitHub">pkg/vt/protocol/osc_ext.blood ↗</a></div>

```blood sig
pub enum KittyColorSpecial { Foreground, Background, SelectionForeground, SelectionBackground, Cursor, CursorText, VisualBell, SecondTransparentBackground }
```

Named special color slots defined by the Kitty color protocol (OSC 21).

<div class="ref-item" id="vt-KittyComposition"><a class="ref-name" href="#vt-KittyComposition">vt.KittyComposition</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/kitty/graphics.blood#L85" target="_blank" rel="noopener" title="vt.KittyComposition on GitHub">pkg/vt/kitty/graphics.blood ↗</a></div>

```blood sig
pub enum KittyComposition { AlphaBlend, Overwrite }
```

Pixel composition mode for animation frame loading (`X=0|1` on `a=f`) and compose (`C=0|1` on `a=c`).

<div class="ref-item" id="vt-KittyDeleteTarget"><a class="ref-name" href="#vt-KittyDeleteTarget">vt.KittyDeleteTarget</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/kitty/graphics.blood#L62" target="_blank" rel="noopener" title="vt.KittyDeleteTarget on GitHub">pkg/vt/kitty/graphics.blood ↗</a></div>

```blood sig
pub enum KittyDeleteTarget { All, ById, ByNumber, AtCursor, Frames, AtCell, AtCellZ, ByRange, ByCol, ByRow, ByZIndex }
```

Deletion selector parsed from `d=` on `a=d` (`a/A, i/I, n/N, c/C, f/F, p/P, q/Q, r/R, x/X, y/Y, z/Z`).

<div class="ref-item" id="vt-KittyFormat"><a class="ref-name" href="#vt-KittyFormat">vt.KittyFormat</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/kitty/graphics.blood#L44" target="_blank" rel="noopener" title="vt.KittyFormat on GitHub">pkg/vt/kitty/graphics.blood ↗</a></div>

```blood sig
pub enum KittyFormat { Rgb24, Rgba32, Png }
```

Wire pixel/container format selected by `f=` (`24`, `32`, `100`; `0` aliases `32`).

<div class="ref-item" id="vt-KittyImageData"><a class="ref-name" href="#vt-KittyImageData">vt.KittyImageData</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/kitty/graphics.blood#L162" target="_blank" rel="noopener" title="vt.KittyImageData on GitHub">pkg/vt/kitty/graphics.blood ↗</a></div>

```blood sig
pub enum KittyImageData { Rgb (std.bytes.Bytes), Rgba (std.bytes.Bytes), Png { width: u32, height: u32, bytes: std.bytes.Bytes } }
```

Owned pixel or compressed PNG payload for an image root frame or animation frame.

<div class="ref-item" id="vt-KittyMedium"><a class="ref-name" href="#vt-KittyMedium">vt.KittyMedium</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/kitty/graphics.blood#L53" target="_blank" rel="noopener" title="vt.KittyMedium on GitHub">pkg/vt/kitty/graphics.blood ↗</a></div>

```blood sig
pub enum KittyMedium { Direct, File, TempFile, SharedMem }
```

Transmission medium selected by `t=` (`d`, `f`, `t`, `s`). `Direct` executes inline;
non-direct media pause for host loading in `Terminal.feed_until_kitty_transfer`.

<div class="ref-item" id="vt-KittyModeOp"><a class="ref-name" href="#vt-KittyModeOp">vt.KittyModeOp</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/modes.blood#L81" target="_blank" rel="noopener" title="vt.KittyModeOp on GitHub">pkg/vt/modes.blood ↗</a></div>

```blood sig
pub enum KittyModeOp { Replace, Set, Clear }
```

Update operation for `CSI = flags ; mode u` in the Kitty keyboard protocol.

<div class="ref-item" id="vt-KittyNotifUrgency"><a class="ref-name" href="#vt-KittyNotifUrgency">vt.KittyNotifUrgency</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/protocol/osc_ext.blood#L110" target="_blank" rel="noopener" title="vt.KittyNotifUrgency on GitHub">pkg/vt/protocol/osc_ext.blood ↗</a></div>

```blood sig
pub enum KittyNotifUrgency { Low, Normal, Critical }
```

Urgency level for OSC 99 (Kitty desktop notifications).

<div class="ref-item" id="vt-KittyPlacementAnchor"><a class="ref-name" href="#vt-KittyPlacementAnchor">vt.KittyPlacementAnchor</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/kitty/graphics.blood#L202" target="_blank" rel="noopener" title="vt.KittyPlacementAnchor on GitHub">pkg/vt/kitty/graphics.blood ↗</a></div>

```blood sig
pub enum KittyPlacementAnchor { Absolute { row_id: RowId, abs_row: u64, col: u32 }, Virtual, Relative { parent_image_id: u32, parent_placement_id: u32, offset_col: i32, offset_row: i32 } }
```

Positioning anchor for a `KittyPlacement`.

<div class="ref-item" id="vt-KittyQuiet"><a class="ref-name" href="#vt-KittyQuiet">vt.KittyQuiet</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/kitty/graphics.blood#L100" target="_blank" rel="noopener" title="vt.KittyQuiet on GitHub">pkg/vt/kitty/graphics.blood ↗</a></div>

```blood sig
pub enum KittyQuiet { All, ErrorsOnly, Silent }
```

Reply suppression mode set by `q=0|1|2` (values `> 2` also map to `Silent`).

<div class="ref-item" id="vt-KittyTransferError"><a class="ref-name" href="#vt-KittyTransferError">vt.KittyTransferError</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/kitty/graphics.blood#L249" target="_blank" rel="noopener" title="vt.KittyTransferError on GitHub">pkg/vt/kitty/graphics.blood ↗</a></div>

```blood sig
pub enum KittyTransferError { Unsupported, NotFound, AccessDenied, TooLarge, InvalidPath, InvalidOffset, IoFailed }
```

Failure reported by a host loader when fulfilling a non-direct Kitty transfer (`t=f`, `t=t`, `t=s`).

<div class="ref-item" id="vt-LineSize"><a class="ref-name" href="#vt-LineSize">vt.LineSize</a><a class="ref-of" href="#of-vt-LineSize">3 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/screen/line_size.blood#L16" target="_blank" rel="noopener" title="vt.LineSize on GitHub">pkg/vt/screen/line_size.blood ↗</a></div>

```blood sig
pub enum LineSize { Single, DoubleWidth, DoubleHeightTop, DoubleHeightBottom }
```

Per-row VT100 character width/height attribute (`ESC # 3` / `4` / `5` / `6`).

<div class="ref-members" id="of-vt-LineSize">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="vt-LineSize-from_bits" data-of="vt.LineSize"><a class="ref-name" href="#vt-LineSize-from_bits">vt.LineSize.from_bits</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/screen/line_size.blood#L36" target="_blank" rel="noopener" title="vt.LineSize.from_bits on GitHub">pkg/vt/screen/line_size.blood ↗</a></div>

```blood sig
pub fn LineSize.from_bits(bits: u16) -> LineSize
```

Decode a 2-bit `LineSize` value (any value outside `1..=3` maps to `.Single`).

<div class="ref-item" id="vt-LineSize-is_double_width" data-of="vt.LineSize"><a class="ref-name" href="#vt-LineSize-is_double_width">vt.LineSize.is_double_width</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/screen/line_size.blood#L47" target="_blank" rel="noopener" title="vt.LineSize.is_double_width on GitHub">pkg/vt/screen/line_size.blood ↗</a></div>

```blood sig
pub fn LineSize.is_double_width(sz: LineSize) -> bool
```

Return `true` when `sz` renders glyphs at double column width (`DECDWL` or `DECDHL`).

<div class="ref-item" id="vt-LineSize-to_bits" data-of="vt.LineSize"><a class="ref-name" href="#vt-LineSize-to_bits">vt.LineSize.to_bits</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/screen/line_size.blood#L25" target="_blank" rel="noopener" title="vt.LineSize.to_bits on GitHub">pkg/vt/screen/line_size.blood ↗</a></div>

```blood sig
pub fn LineSize.to_bits(sz: LineSize) -> u16
```

Encode `sz` as a 2-bit integer in `0..=3`.

</div>

<div class="ref-item" id="vt-LinkCache"><a class="ref-name" href="#vt-LinkCache">vt.LinkCache</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/screen.blood#L26" target="_blank" rel="noopener" title="vt.LinkCache on GitHub">pkg/vt/screen.blood ↗</a></div>

```blood sig
pub enum LinkCache { Empty, Bound (u16), Full }
```

Cached outcome of binding `Screen.active_link` onto `(cached_link_page_id, cached_link_epoch)`.

<div class="ref-item" id="vt-ModifyOtherKeys"><a class="ref-name" href="#vt-ModifyOtherKeys">vt.ModifyOtherKeys</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/modes.blood#L47" target="_blank" rel="noopener" title="vt.ModifyOtherKeys on GitHub">pkg/vt/modes.blood ↗</a></div>

```blood sig
pub enum ModifyOtherKeys { Off, Other, All }
```

Xterm `modifyOtherKeys` level (`CSI > 4 ; m m`).

<div class="ref-item" id="vt-MouseAction"><a class="ref-name" href="#vt-MouseAction">vt.MouseAction</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/encode.blood#L190" target="_blank" rel="noopener" title="vt.MouseAction on GitHub">pkg/vt/encode.blood ↗</a></div>

```blood sig
pub enum MouseAction { Press, Release, Move }
```

Mouse event transition kind.

<div class="ref-item" id="vt-MouseButton"><a class="ref-name" href="#vt-MouseButton">vt.MouseButton</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/encode.blood#L176" target="_blank" rel="noopener" title="vt.MouseButton on GitHub">pkg/vt/encode.blood ↗</a></div>

```blood sig
pub enum MouseButton { Left, Middle, Right, None, WheelUp, WheelDown, WheelLeft, WheelRight, Extra (u8) }
```

Mouse button or wheel direction (`Extra` holds 0-based button index beyond standard 3).

<div class="ref-item" id="vt-MouseEncoding"><a class="ref-name" href="#vt-MouseEncoding">vt.MouseEncoding</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/modes.blood#L23" target="_blank" rel="noopener" title="vt.MouseEncoding on GitHub">pkg/vt/modes.blood ↗</a></div>

```blood sig
pub enum MouseEncoding { X10, Utf8, Sgr, Urxvt, SgrPixel }
```

Wire encoding for outbound mouse reports (`?1005`, `?1006`, `?1015`, `?1016`).

<div class="ref-item" id="vt-MouseTracking"><a class="ref-name" href="#vt-MouseTracking">vt.MouseTracking</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/modes.blood#L13" target="_blank" rel="noopener" title="vt.MouseTracking on GitHub">pkg/vt/modes.blood ↗</a></div>

```blood sig
pub enum MouseTracking { None, X10, Normal, Button, Any }
```

Mouse event reporting filter (`?9`, `?1000`, `?1002`, `?1003`).

<div class="ref-item" id="vt-OptionAsAlt"><a class="ref-name" href="#vt-OptionAsAlt">vt.OptionAsAlt</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/encode.blood#L6" target="_blank" rel="noopener" title="vt.OptionAsAlt on GitHub">pkg/vt/encode.blood ↗</a></div>

```blood sig
pub enum OptionAsAlt { None, Left, Right, Both }
```

How macOS Option / Alt modifies printable keys during encoding.

<div class="ref-item" id="vt-Osc133ClickEvents"><a class="ref-name" href="#vt-Osc133ClickEvents">vt.Osc133ClickEvents</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/protocol/osc_ext.blood#L258" target="_blank" rel="noopener" title="vt.Osc133ClickEvents on GitHub">pkg/vt/protocol/osc_ext.blood ↗</a></div>

```blood sig
pub enum Osc133ClickEvents { Absolute, Relative }
```

Mouse click reporting mode requested by OSC 133 `click_events=` (`1` or `2`).

<div class="ref-item" id="vt-Osc133Redraw"><a class="ref-name" href="#vt-Osc133Redraw">vt.Osc133Redraw</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/protocol/osc_ext.blood#L250" target="_blank" rel="noopener" title="vt.Osc133Redraw on GitHub">pkg/vt/protocol/osc_ext.blood ↗</a></div>

```blood sig
pub enum Osc133Redraw { True, False, Last }
```

Prompt redraw policy reported by OSC 133 `redraw=` (`0`, `1`, or `last`).

<div class="ref-item" id="vt-OscExtEvent"><a class="ref-name" href="#vt-OscExtEvent">vt.OscExtEvent</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/protocol/osc_ext.blood#L298" target="_blank" rel="noopener" title="vt.OscExtEvent on GitHub">pkg/vt/protocol/osc_ext.blood ↗</a></div>

```blood sig
pub enum OscExtEvent { KittyColor { ops: std.Vec<KittyColorOp>, term: OscTerminator }, TextSizing (TextSizing), KittyNotification { notification: KittyNotification, term: OscTerminator }, Iterm2 (Iterm2Command), ProgramStatus { status: ProgramStatus, term: OscTerminator }, ContextSignal (ContextSignal), KittyClipboard { clipboard: KittyClipboard, term: OscTerminator }, SelectionColor { op: SelectionColorOp, term: OscTerminator }, Font { op: FontOp, term: OscTerminator }, Clipboard { selection: str, data: std.Option<std.bytes.Bytes>, term: OscTerminator }, Progress { state: ProgressState, progress: std.Option<u8> }, Notification { title: str, body: str }, PointerShape (std.Option<str>) }
```

Unified event returned by `osc_ext_parse` (and by `Terminal` dispatch for `OSC 9;4` /
`OSC 9;<body>`) for extended OSC commands.

- `Clipboard { selection: str, data: std.Option<std.bytes.Bytes>, term: OscTerminator }`: `OSC 52 ; Pc ; Pd` clipboard write or query. `selection` is empty (default) or up to 12 xterm selection bytes (`c`, `p`, `q`, `s`, `0`..`7`). `data` is `.None` for a `?` query, or `.Some(raw)` containing validated strict RFC 4648 standard base64 bytes (empty `.Some` represents an explicit `OSC 52;Pc;` clear; bounded by `MAX_OSC_BYTES`).
- `Progress { state: ProgressState, progress: std.Option<u8> }`: `OSC 9 ; 4 ; state [; progress]` progress indicator (emitted via `Terminal` dispatch). `progress` is clamped to `0..=100`, `.None` when omitted or empty (`9;4;st` / `9;4;st;`), and normalized to `.None` for `Hidden` and `Indeterminate` after validating any digits.
- `Notification { title: str, body: str }`: `OSC 9 ; <body>` (via `Terminal` dispatch, excluding ConEmu numeric subcommands) or `OSC 777 ; notify ; <title> ; <body>`. Each field is control-free UTF-8 up to 2048 bytes, and all-empty notifications are ignored.
- `PointerShape (std.Option<str>)`: `OSC 22 ; <name>` requested mouse pointer shape: `.None` resets to the host default (empty `OSC 22;`), and `.Some(name)` is 1..=64 ASCII `[a-zA-Z0-9_-]` bytes.

<div class="ref-item" id="vt-OscTerminator"><a class="ref-name" href="#vt-OscTerminator">vt.OscTerminator</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/parser.blood#L11" target="_blank" rel="noopener" title="vt.OscTerminator on GitHub">pkg/vt/parser.blood ↗</a></div>

```blood sig
pub enum OscTerminator { Bel, St }
```

Terminator that ended an OSC sequence (used when echoing color-query replies).

<div class="ref-item" id="vt-PageDecodeError"><a class="ref-name" href="#vt-PageDecodeError">vt.PageDecodeError</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/page/compress.blood#L115" target="_blank" rel="noopener" title="vt.PageDecodeError on GitHub">pkg/vt/page/compress.blood ↗</a></div>

```blood sig
pub enum PageDecodeError { BadMagic, UnsupportedVersion, CorruptHeader, CorruptPayload, TrailingBytes, DecompressFailed (std.compress.zstd.Error) }
```

Failure reason when decoding a `ColdPage` (`BVTP` v1 over Zstd).

<div class="ref-item" id="vt-PageStorage"><a class="ref-name" href="#vt-PageStorage">vt.PageStorage</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/page/compress.blood#L75" target="_blank" rel="noopener" title="vt.PageStorage on GitHub">pkg/vt/page/compress.blood ↗</a></div>

```blood sig
pub enum PageStorage { Live, Incompressible, Cold (ColdPage) }
```

Backing storage state of a `Page`.

- `Live`: Uncompressed cell slab, row metadata, and side tables are resident on the `Page`.
- `Incompressible`: Resident on the `Page`; a prior compression pass saved zero bytes, so future idle passes skip it until `Page.reset` recycles the slot.
- `Cold (ColdPage)`: Resident buffers were replaced with empty zero-capacity buffers and stored as a bounded checksummed Zstd-compressed `BVTP` v1 payload.

<div class="ref-item" id="vt-ParserState"><a class="ref-name" href="#vt-ParserState">vt.ParserState</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/parser.blood#L19" target="_blank" rel="noopener" title="vt.ParserState on GitHub">pkg/vt/parser.blood ↗</a></div>

```blood sig
pub enum ParserState { Ground, Escape, EscapeIntermediate, CsiEntry, CsiParam, CsiIntermediate, CsiIgnore, OscString, DcsEntry, DcsParam, DcsIntermediate, DcsPassthrough, DcsIgnore, DcsEsc, SosPmApcString, SosPmApcEsc }
```

Parser states matching Paul Williams' VT500 model (OSC dispatches on `BEL` or
exit via `ESC`, matching `libghostty-vt` 1.1.0; `CAN`/`SUB` cancels without dispatch).

<div class="ref-item" id="vt-PasteCheck"><a class="ref-name" href="#vt-PasteCheck">vt.PasteCheck</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/encode.blood#L210" target="_blank" rel="noopener" title="vt.PasteCheck on GitHub">pkg/vt/encode.blood ↗</a></div>

```blood sig
pub enum PasteCheck { Safe, Unsafe { has_newline: bool, has_control: bool, has_bracket_end: bool } }
```

Safety classification for clipboard paste payloads.

<div class="ref-item" id="vt-ProgramState"><a class="ref-name" href="#vt-ProgramState">vt.ProgramState</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/protocol/osc_ext.blood#L156" target="_blank" rel="noopener" title="vt.ProgramState on GitHub">pkg/vt/protocol/osc_ext.blood ↗</a></div>

```blood sig
pub enum ProgramState { Idle, Working, Done, Waiting, Failed, Clear }
```

Reported program state for OSC 7501 (`blocked` -> `Waiting`, `error` -> `Failed`,
`clear` -> `Clear`).

<div class="ref-item" id="vt-ProgramStatus"><a class="ref-name" href="#vt-ProgramStatus">vt.ProgramStatus</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/protocol/osc_ext.blood#L167" target="_blank" rel="noopener" title="vt.ProgramStatus on GitHub">pkg/vt/protocol/osc_ext.blood ↗</a></div>

```blood sig
pub enum ProgramStatus { Query, Report { state: ProgramState, fields: std.Vec<KittyKv> } }
```

Parsed OSC 7501 (program status protocol) query or validated status report.

<div class="ref-item" id="vt-ProgressState"><a class="ref-name" href="#vt-ProgressState">vt.ProgressState</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/protocol/osc_ext.blood#L288" target="_blank" rel="noopener" title="vt.ProgressState on GitHub">pkg/vt/protocol/osc_ext.blood ↗</a></div>

```blood sig
pub enum ProgressState { Hidden, Normal, Error, Indeterminate, Paused }
```

ConEmu / Windows Terminal / Ghostty `OSC 9;4` progress bar state.

Variant names match `terminal.ProgressState`; `progress` stays a separate `Option<u8>` on
`OscExtEvent.Progress` because `OSC 9;4` lets senders omit the percentage on `Normal`,
`Error`, and `Paused`.

<div class="ref-item" id="vt-PromptEvent"><a class="ref-name" href="#vt-PromptEvent">vt.PromptEvent</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/protocol/marks.blood#L17" target="_blank" rel="noopener" title="vt.PromptEvent on GitHub">pkg/vt/protocol/marks.blood ↗</a></div>

```blood sig
pub enum PromptEvent { PromptStart, CommandStart, CommandExecuted, CommandEnd { exit_code: std.Option<i32> } }
```

Outbound `Event.PromptMark` payload corresponding to `OSC 133 ; A/B/C/D`.

<div class="ref-item" id="vt-PromptPhase"><a class="ref-name" href="#vt-PromptPhase">vt.PromptPhase</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/protocol/marks.blood#L9" target="_blank" rel="noopener" title="vt.PromptPhase on GitHub">pkg/vt/protocol/marks.blood ↗</a></div>

```blood sig
pub enum PromptPhase { Prompt, Input, Output { exit_code: std.Option<i32> } }
```

Semantic region introduced by an OSC 133 mark.

<div class="ref-item" id="vt-ScreenAction"><a class="ref-name" href="#vt-ScreenAction">vt.ScreenAction</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/terminal.blood#L135" target="_blank" rel="noopener" title="vt.ScreenAction on GitHub">pkg/vt/terminal.blood ↗</a></div>

```blood sig
pub enum ScreenAction { None, EnterAlt { save_cursor: bool, clear_alt: bool }, LeaveAlt { restore_cursor: bool, clear_alt: bool }, HardReset, ResetInactiveMargins { include_vertical: bool }, PauseForKittyTransfer }
```

Control transfer requested by an active-screen sequence (screen swap or hard reset).

<div class="ref-item" id="vt-Scrollback"><a class="ref-name" href="#vt-Scrollback">vt.Scrollback</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/terminal.blood#L6" target="_blank" rel="noopener" title="vt.Scrollback on GitHub">pkg/vt/terminal.blood ↗</a></div>

```blood sig
pub enum Scrollback { Disabled, Lines (u64), Bytes (u64) }
```

Scrollback retention policy for the primary screen buffer.

<div class="ref-item" id="vt-ScrollTarget"><a class="ref-name" href="#vt-ScrollTarget">vt.ScrollTarget</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/terminal.blood#L38" target="_blank" rel="noopener" title="vt.ScrollTarget on GitHub">pkg/vt/terminal.blood ↗</a></div>

```blood sig
pub enum ScrollTarget { Delta (i64), Top, Bottom, PageUp, PageDown }
```

Viewport scroll command applied to the primary screen (`Delta` > 0 scrolls up into history).

<div class="ref-item" id="vt-SearchStep"><a class="ref-name" href="#vt-SearchStep">vt.SearchStep</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/screen/search.blood#L16" target="_blank" rel="noopener" title="vt.SearchStep on GitHub">pkg/vt/screen/search.blood ↗</a></div>

```blood sig
pub enum SearchStep { Continue, Done }
```

Progress outcome of one incremental `search_step` call.

<div class="ref-item" id="vt-SelectionColorOp"><a class="ref-name" href="#vt-SelectionColorOp">vt.SelectionColorOp</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/protocol/osc_ext.blood#L235" target="_blank" rel="noopener" title="vt.SelectionColorOp on GitHub">pkg/vt/protocol/osc_ext.blood ↗</a></div>

```blood sig
pub enum SelectionColorOp { Query (SelectionColorSlot), Set { slot: SelectionColorSlot, color: Rgb }, Reset (SelectionColorSlot) }
```

Parsed OSC 17/19 (query/set) or OSC 117/119 (reset) selection color operation.

<div class="ref-item" id="vt-SelectionColorSlot"><a class="ref-name" href="#vt-SelectionColorSlot">vt.SelectionColorSlot</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/protocol/osc_ext.blood#L228" target="_blank" rel="noopener" title="vt.SelectionColorSlot on GitHub">pkg/vt/protocol/osc_ext.blood ↗</a></div>

```blood sig
pub enum SelectionColorSlot { Background, Foreground }
```

Selection highlight color slot addressed by OSC 17/19/117/119.

<div class="ref-item" id="vt-SelectionKind"><a class="ref-name" href="#vt-SelectionKind">vt.SelectionKind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/screen/select.blood#L18" target="_blank" rel="noopener" title="vt.SelectionKind on GitHub">pkg/vt/screen/select.blood ↗</a></div>

```blood sig
pub enum SelectionKind { Char, Word, Line, Block }
```

Selection granularity/shape.

<div class="ref-item" id="vt-SemanticKind"><a class="ref-name" href="#vt-SemanticKind">vt.SemanticKind</a><a class="ref-of" href="#of-vt-SemanticKind">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/cell.blood#L85" target="_blank" rel="noopener" title="vt.SemanticKind on GitHub">pkg/vt/cell.blood ↗</a></div>

```blood sig
pub enum SemanticKind { None, Prompt, Input, Output }
```

Optional semantic prompt/input/output classification (for OSC 133).

<div class="ref-members" id="of-vt-SemanticKind">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="vt-SemanticKind-to_bits" data-of="vt.SemanticKind"><a class="ref-name" href="#vt-SemanticKind-to_bits">vt.SemanticKind.to_bits</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/cell.blood#L93" target="_blank" rel="noopener" title="vt.SemanticKind.to_bits on GitHub">pkg/vt/cell.blood ↗</a></div>

```blood sig
pub fn SemanticKind.to_bits(k: SemanticKind) -> u64
```

</div>

<div class="ref-item" id="vt-SingleShift"><a class="ref-name" href="#vt-SingleShift">vt.SingleShift</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/screen.blood#L19" target="_blank" rel="noopener" title="vt.SingleShift on GitHub">pkg/vt/screen.blood ↗</a></div>

```blood sig
pub enum SingleShift { G2, G3 }
```

Pending single-shift (`SS2` / `SS3`) charset override consumed by the next printable scalar.

<div class="ref-item" id="vt-SixelBgMode"><a class="ref-name" href="#vt-SixelBgMode">vt.SixelBgMode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/protocol/sixel.blood#L61" target="_blank" rel="noopener" title="vt.SixelBgMode on GitHub">pkg/vt/protocol/sixel.blood ↗</a></div>

```blood sig
pub enum SixelBgMode { Opaque, Transparent }
```

Background fill policy selected by DCS parameter `P2`.

- `Opaque` (`P2 == 0`, `2`, or omitted): unset pixels are filled with register `0`
  at alpha `255`.
- `Transparent` (`P2 == 1`): unset pixels remain `rgba(0, 0, 0, 0)`.

<div class="ref-item" id="vt-TextHAlign"><a class="ref-name" href="#vt-TextHAlign">vt.TextHAlign</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/protocol/osc_ext.blood#L90" target="_blank" rel="noopener" title="vt.TextHAlign on GitHub">pkg/vt/protocol/osc_ext.blood ↗</a></div>

```blood sig
pub enum TextHAlign { Left, Right, Center }
```

Horizontal alignment mode for OSC 66 (Kitty text sizing).

<div class="ref-item" id="vt-TextVAlign"><a class="ref-name" href="#vt-TextVAlign">vt.TextVAlign</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/protocol/osc_ext.blood#L82" target="_blank" rel="noopener" title="vt.TextVAlign on GitHub">pkg/vt/protocol/osc_ext.blood ↗</a></div>

```blood sig
pub enum TextVAlign { Top, Bottom, Center }
```

Vertical alignment mode for OSC 66 (Kitty text sizing).

<div class="ref-item" id="vt-TmuxCcEvent"><a class="ref-name" href="#vt-TmuxCcEvent">vt.TmuxCcEvent</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/protocol/dcs.blood#L625" target="_blank" rel="noopener" title="vt.TmuxCcEvent on GitHub">pkg/vt/protocol/dcs.blood ↗</a></div>

```blood sig
pub enum TmuxCcEvent { Enter, Exit (str), Begin { time: u64, number: u64, flags: u64 }, End { time: u64, number: u64, flags: u64 }, Error { time: u64, number: u64, flags: u64 }, Output { pane_id: u64, data: std.bytes.Bytes }, ExtendedOutput { pane_id: u64, age_ms: u64, data: std.bytes.Bytes }, LayoutChange { window_id: u64, layout: str, visible_layout: str, raw_flags: str }, WindowAdd (u64), WindowClose (u64), UnlinkedWindowAdd (u64), UnlinkedWindowClose (u64), WindowRenamed { window_id: u64, name: str }, WindowPaneChanged { window_id: u64, pane_id: u64 }, SessionChanged { id: u64, name: str }, SessionRenamed (str), SessionWindowChanged { session_id: u64, window_id: u64 }, SessionsChanged, ClientDetached (str), ClientSessionChanged { client: str, session_id: u64, name: str }, Pause (u64), Continue (u64), Line (str) }
```

Parsed `tmux -CC` control-mode notification or raw command-output line.

<div class="ref-item" id="vt-Underline"><a class="ref-name" href="#vt-Underline">vt.Underline</a><a class="ref-of" href="#of-vt-Underline">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/style.blood#L49" target="_blank" rel="noopener" title="vt.Underline on GitHub">pkg/vt/style.blood ↗</a></div>

```blood sig
pub enum Underline { None, Single, Double, Curly, Dotted, Dashed }
```

Underline variant (including SGR `4:0`..`4:5` subparameters).

<div class="ref-members" id="of-vt-Underline">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="vt-Underline-from_sgr" data-of="vt.Underline"><a class="ref-name" href="#vt-Underline-from_sgr">vt.Underline.from_sgr</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/style.blood#L72" target="_blank" rel="noopener" title="vt.Underline.from_sgr on GitHub">pkg/vt/style.blood ↗</a></div>

```blood sig
pub fn Underline.from_sgr(code: u64) -> Underline
```

Map an SGR `4:<subparam>` code (`0..=5`) to `Underline` (unknown codes fall back to `Single`).

<div class="ref-item" id="vt-Underline-to_u64" data-of="vt.Underline"><a class="ref-name" href="#vt-Underline-to_u64">vt.Underline.to_u64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/style.blood#L59" target="_blank" rel="noopener" title="vt.Underline.to_u64 on GitHub">pkg/vt/style.blood ↗</a></div>

```blood sig
pub fn Underline.to_u64(u: Underline) -> u64
```

</div>


## Functions

<div class="ref-item" id="vt-ascii_cell_base"><a class="ref-name" href="#vt-ascii_cell_base">vt.ascii_cell_base</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/cell.blood#L289" target="_blank" rel="noopener" title="vt.ascii_cell_base on GitHub">pkg/vt/cell.blood ↗</a></div>

```blood sig
pub fn ascii_cell_base(style_id: u16, has_link: bool) -> u64
```

Precomputed high bits for writing a printable ASCII byte as `base | byte.to_u64()`.

<div class="ref-item" id="vt-bidi_detect_base"><a class="ref-name" href="#vt-bidi_detect_base">vt.bidi_detect_base</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/protocol/bidi.blood#L81" target="_blank" rel="noopener" title="vt.bidi_detect_base on GitHub">pkg/vt/protocol/bidi.blood ↗</a></div>

```blood sig
pub fn bidi_detect_base(codepoints: [u32], direction: BidiDirection) -> BidiBase
```

Determine the paragraph base direction according to `direction` (UAX #9 `P2`/`P3`).
Under `.Auto`, returns `.Rtl` on the first `BIDI_R` or `BIDI_AL`, `.Ltr` on the first
`BIDI_L`, and `.Ltr` when no strong character is present.

<div class="ref-item" id="vt-bidi_has_rtl"><a class="ref-name" href="#vt-bidi_has_rtl">vt.bidi_has_rtl</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/protocol/bidi.blood#L90" target="_blank" rel="noopener" title="vt.bidi_has_rtl on GitHub">pkg/vt/protocol/bidi.blood ↗</a></div>

```blood sig
pub fn bidi_has_rtl(codepoints: [u32]) -> bool
```

Return `true` when `codepoints` contains any strong right-to-left letter or mark (`BIDI_R`
or `BIDI_AL`, including `U+200F` RLM and `U+061C` ALM). Does **not** match Arabic-Indic
digits (`BIDI_AN`); callers looking for an LTR skip guard should call `bidi_needs_reorder`
instead because expressions such as `١+٢` reorder under `.Ltr`.

<div class="ref-item" id="vt-bidi_logical_to_visual"><a class="ref-name" href="#vt-bidi_logical_to_visual">vt.bidi_logical_to_visual</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/protocol/bidi.blood#L381" target="_blank" rel="noopener" title="vt.bidi_logical_to_visual on GitHub">pkg/vt/protocol/bidi.blood ↗</a></div>

```blood sig
pub fn bidi_logical_to_visual(visual_cols: [u64], logical_col: u64) -> Option<u64>
```

Find the visual column holding `logical_col` in a map produced by `bidi_reorder_line`.
Returns `.None` when `logical_col` is absent from `visual_cols`.

<div class="ref-item" id="vt-bidi_mirror_bracket"><a class="ref-name" href="#vt-bidi_mirror_bracket">vt.bidi_mirror_bracket</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/protocol/bidi.blood#L146" target="_blank" rel="noopener" title="vt.bidi_mirror_bracket on GitHub">pkg/vt/protocol/bidi.blood ↗</a></div>

```blood sig
pub fn bidi_mirror_bracket(cp: u32) -> u32
```

Mirror a curated subset of UAX #9 `BidiMirroring.txt` (22 common paired ASCII and Unicode
brackets, delimiters, and inequalities) for characters rendered inside RTL runs (UAX #9
`L4`). Returns `cp` unchanged for all other codepoints.

<div class="ref-item" id="vt-bidi_needs_reorder"><a class="ref-name" href="#vt-bidi_needs_reorder">vt.bidi_needs_reorder</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/protocol/bidi.blood#L138" target="_blank" rel="noopener" title="vt.bidi_needs_reorder on GitHub">pkg/vt/protocol/bidi.blood ↗</a></div>

```blood sig
pub fn bidi_needs_reorder(codepoints: [u32], direction: BidiDirection) -> bool
```

Return `true` when `codepoints` cannot skip bidirectional reordering under `direction`
(either `direction` is `.Rtl`, or `codepoints` contains any `BIDI_R`, `BIDI_AL`, or
`BIDI_AN` scalar).

Use this as an LTR skip guard instead of `bidi_has_rtl`, because Arabic-Indic digits
(`BIDI_AN`, such as `١+٢`) reorder under `.Ltr` without any strong RTL letter or mark.

<div class="ref-item" id="vt-bidi_reorder_line"><a class="ref-name" href="#vt-bidi_reorder_line">vt.bidi_reorder_line</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/protocol/bidi.blood#L293" target="_blank" rel="noopener" title="vt.bidi_reorder_line on GitHub">pkg/vt/protocol/bidi.blood ↗</a></div>

```blood sig
pub fn bidi_reorder_line(codepoints: [u32], widths: [u8], direction: BidiDirection, mut levels: Vec<u8>, mut runs: Vec<ui.tokens.BidiRun>, mut visual_cols: Vec<u64>) -> BidiBase
```

Clear `runs` and `visual_cols`, write the logical cell index for each visual column `v`
(`0..n`), and return the resolved `BidiBase` over the
`n = min(codepoints.len(), widths.len())` prefix, using caller-owned `levels` and `runs`
as scratch storage. Any extra trailing elements beyond `n` are ignored.

`runs` and `visual_cols` are always cleared; `levels` is cleared and populated when full
resolution runs (left untouched on empty input or the pure left-to-right fast path).
Reusing pre-reserved `levels` (capacity `>= n`), `runs` (capacity `>=` emitted run count,
at most `n`), and `visual_cols` (capacity `>= n`) performs zero heap allocations on both
LTR and RTL lines.

Each `widths[i]` entry follows `Cell.width_bits()` (`0` = `WIDE_NARROW`, `1` = `WIDE_PRIMARY`,
`2` = `WIDE_TAIL`, `3` = `WIDE_HEAD`). A `WIDE_TAIL` cell immediately preceded by
`WIDE_PRIMARY` is skipped during base detection and the LTR fast path, treated as
transparent `BIDI_BN` (with `L1` reset) during resolution, assigned its primary cell's
embedding level after `L1`, and kept in `(i - 1, i)` order when an RTL run is reversed.
Orphaned `WIDE_TAIL` cells (at index `0` or not preceded by `WIDE_PRIMARY`, including
consecutive `WIDE_TAIL` cells) are resolved and emitted as single cells.

<div class="ref-item" id="vt-bidi_reorder_runs"><a class="ref-name" href="#vt-bidi_reorder_runs">vt.bidi_reorder_runs</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/protocol/bidi.blood#L251" target="_blank" rel="noopener" title="vt.bidi_reorder_runs on GitHub">pkg/vt/protocol/bidi.blood ↗</a></div>

```blood sig
pub fn bidi_reorder_runs(codepoints: [u32], direction: BidiDirection, mut levels: Vec<u8>, mut runs: Vec<ui.tokens.BidiRun>) -> BidiBase
```

Clear `runs`, append visual left-to-right `BidiRun` slices for `codepoints`, and return
the resolved `BidiBase`, using caller-owned `levels` as scratch storage.

<div class="ref-item" id="vt-bidi_resolve_levels"><a class="ref-name" href="#vt-bidi_resolve_levels">vt.bidi_resolve_levels</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/protocol/bidi.blood#L230" target="_blank" rel="noopener" title="vt.bidi_resolve_levels on GitHub">pkg/vt/protocol/bidi.blood ↗</a></div>

```blood sig
pub fn bidi_resolve_levels(codepoints: [u32], base: BidiBase, mut levels: Vec<u8>)
```

Clear `levels` and fill it with the resolved UAX #9 implicit embedding level for every
entry in `codepoints` (`levels.len() == codepoints.len()`).

Pure left-to-right lines (`.Ltr` base with no `BIDI_R`, `BIDI_AL`, or `BIDI_AN` scalars)
take a tight fill-zero fast path. All work happens in-place inside `levels`, so reusing a
buffer with capacity `>= codepoints.len()` performs zero heap allocations.

<div class="ref-item" id="vt-bidi_visual_to_logical"><a class="ref-name" href="#vt-bidi_visual_to_logical">vt.bidi_visual_to_logical</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/protocol/bidi.blood#L371" target="_blank" rel="noopener" title="vt.bidi_visual_to_logical on GitHub">pkg/vt/protocol/bidi.blood ↗</a></div>

```blood sig
pub fn bidi_visual_to_logical(visual_cols: [u64], visual_col: u64) -> Option<u64>
```

Look up the logical cell index at `visual_col` in a map produced by `bidi_reorder_line`.
Returns `.None` when `visual_col >= visual_cols.len()`.

<div class="ref-item" id="vt-build_snapshot_into"><a class="ref-name" href="#vt-build_snapshot_into">vt.build_snapshot_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/snapshot.blood#L104" target="_blank" rel="noopener" title="vt.build_snapshot_into on GitHub">pkg/vt/snapshot.blood ↗</a></div>

```blood sig
pub fn build_snapshot_into(t: Terminal, mut out: Snapshot)
```

Populate `out` from `t`'s active viewport, reusing unchanged `RowSnapshot`s when `key` matches.

Callers reusing `out` must leave its cached `RowSnapshot` rows unmodified. When a full-viewport
live scroll matches an exact retained first- or last-row `RowKey` and every slot changed
`RowKey`, `out.rows` is rotated in place so retained rows reuse their decoded runs, spans, and
links by `RowKey`, while still refreshing `wrapped` and `line_size` and reporting `dirty = true`
(`out.dirty = .Full`). Scrolls with no matching endpoint key rebuild in place.

<div class="ref-item" id="vt-check_paste"><a class="ref-name" href="#vt-check_paste">vt.check_paste</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/encode.blood#L462" target="_blank" rel="noopener" title="vt.check_paste on GitHub">pkg/vt/encode.blood ↗</a></div>

```blood sig
pub fn check_paste(text: str) -> PasteCheck
```

Inspect `text` for newlines, C0/C1 control bytes, or embedded `ESC[201~` terminators.

<div class="ref-item" id="vt-copy_row_between"><a class="ref-name" href="#vt-copy_row_between">vt.copy_row_between</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/page.blood#L1321" target="_blank" rel="noopener" title="vt.copy_row_between on GitHub">pkg/vt/page.blood ↗</a></div>

```blood sig
pub fn copy_row_between(mut dst: PageList, dst_abs: u64, src: PageList, src_abs: u64, copy_cols: u64, fill_raw: u64, bump_gen: bool)
```

Copy one row `src_abs` from `src` into `dst_abs` of `dst`, re-interning styles,
graphemes, and hyperlinks when `src` and `dst` are on different pages or lists.

<div class="ref-item" id="vt-dcs_classify"><a class="ref-name" href="#vt-dcs_classify">vt.dcs_classify</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/protocol/dcs.blood#L39" target="_blank" rel="noopener" title="vt.dcs_classify on GitHub">pkg/vt/protocol/dcs.blood ↗</a></div>

```blood sig
pub fn dcs_classify(h: DcsHeader) -> DcsKind
```

Classify a DCS introducer into `TmuxControl` (`DCS 1000 p`), `Xtgettcap`
(`DCS + q`), `Decrqss` (`DCS $ q`), `Sixel` (`DCS [P1;P2;P3] q`, `inter_len == 0`), or `Ignore`.

<div class="ref-item" id="vt-dcs_handle_decrqss"><a class="ref-name" href="#vt-dcs_handle_decrqss">vt.dcs_handle_decrqss</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/protocol/dcs.blood#L529" target="_blank" rel="noopener" title="vt.dcs_handle_decrqss on GitHub">pkg/vt/protocol/dcs.blood ↗</a></div>

```blood sig
pub fn dcs_handle_decrqss(body: [u8], st: DcsStateSnapshot) -> std.bytes.Bytes
```

Encode the `DECRPSS` response for a `DECRQSS` payload (`m`, `r`, `s`, ` q`,
and `>4m`), returning `ESC P 0 $ r ESC \` for unsupported queries or for `s`
when `DECLRMM` (`left_right_margin`) is disabled.

SGR formatting matches `Terminal.printAttributes` in `libghostty-vt` 1.1.0, and
`>4m` matches `Terminal.modifyOtherKeysReport` (`>4;2m` for `.All`, `>4;1m`
otherwise).

<div class="ref-item" id="vt-dcs_handle_xtgettcap"><a class="ref-name" href="#vt-dcs_handle_xtgettcap">vt.dcs_handle_xtgettcap</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/protocol/dcs.blood#L458" target="_blank" rel="noopener" title="vt.dcs_handle_xtgettcap on GitHub">pkg/vt/protocol/dcs.blood ↗</a></div>

```blood sig
pub fn dcs_handle_xtgettcap(body: [u8]) -> std.bytes.Bytes
```

Handle an `XTGETTCAP` payload (`<hex>[;<hex>]*`), emitting one `ESC P 1 + r ... ESC \`
reply per known capability with uppercased hex keys and uppercase hex values.

Boolean capabilities (empty value from `dcs_xtgettcap_lookup`) omit `=<VAL_HEX>`.
Odd-length, non-hex, non-ASCII, empty, and unknown entries are skipped without emitting
`0+r`, matching `terminal/stream_terminal.zig`. Empty payloads and payloads exceeding
`DCS_MAX_BYTES` return an empty buffer, and emitted output stops cleanly before
exceeding 1024 replies or 65,536 bytes. Embedders that override `TN` or omit it when
unconfigured should intercept `544E` before delegating here.

<div class="ref-item" id="vt-dcs_xtgettcap_lookup"><a class="ref-name" href="#vt-dcs_xtgettcap_lookup">vt.dcs_xtgettcap_lookup</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/protocol/dcs.blood#L365" target="_blank" rel="noopener" title="vt.dcs_xtgettcap_lookup on GitHub">pkg/vt/protocol/dcs.blood ↗</a></div>

```blood sig
pub fn dcs_xtgettcap_lookup(name: str) -> Option<str>
```

Look up a Ghostty terminfo capability for `XTGETTCAP`.

Matches `terminfo.ghostty.xtgettcapMap()` in `libghostty-vt` 1.1.0 (270 entries
from `terminfo/ghostty.zig` plus `TN`, `Co`, and `RGB`): boolean capabilities return
`.Some("")` so `dcs_handle_xtgettcap` omits `=<VAL_HEX>`, numeric capabilities
return decimal ASCII, parameterized strings (containing `%`) remain unescaped
terminfo source format, and non-parameterized strings expand `\E` and `^X`.

<div class="ref-item" id="vt-default_palette_rgb"><a class="ref-name" href="#vt-default_palette_rgb">vt.default_palette_rgb</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/style.blood#L280" target="_blank" rel="noopener" title="vt.default_palette_rgb on GitHub">pkg/vt/style.blood ↗</a></div>

```blood sig
pub fn default_palette_rgb(ansi: [Rgb; 16], idx: u8) -> Rgb
```

Derive the default xterm 256-color entry for `idx` (using `ansi` for `0..16`).

<div class="ref-item" id="vt-default_scrollback_bytes"><a class="ref-name" href="#vt-default_scrollback_bytes">vt.default_scrollback_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/page.blood#L70" target="_blank" rel="noopener" title="vt.default_scrollback_bytes on GitHub">pkg/vt/page.blood ↗</a></div>

```blood sig
pub fn default_scrollback_bytes(rows: u64, cols: u64, scrollback_lines: u64) -> u64
```

Compute the scrollback byte budget from `rows`, `cols`, and desired `scrollback_lines`
(clamping width multiplier to `80..=240` and total budget to `MAX_SCROLLBACK_BYTES`).

<div class="ref-item" id="vt-default_scrollback_lines"><a class="ref-name" href="#vt-default_scrollback_lines">vt.default_scrollback_lines</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/page.blood#L24" target="_blank" rel="noopener" title="vt.default_scrollback_lines on GitHub">pkg/vt/page.blood ↗</a></div>

```blood sig
pub fn default_scrollback_lines() -> u64
```

Default primary-screen scrollback line target (`2,000` on `wasm32`, `10,000` elsewhere).

<div class="ref-item" id="vt-encode_color_scheme_report_into"><a class="ref-name" href="#vt-encode_color_scheme_report_into">vt.encode_color_scheme_report_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/encode.blood#L454" target="_blank" rel="noopener" title="vt.encode_color_scheme_report_into on GitHub">pkg/vt/encode.blood ↗</a></div>

```blood sig
pub fn encode_color_scheme_report_into(scheme: ColorScheme, mut out: std.bytes.Bytes)
```

Append `ESC[?997;1n` (dark) or `ESC[?997;2n` (light) into `out`.

<div class="ref-item" id="vt-encode_focus_into"><a class="ref-name" href="#vt-encode_focus_into">vt.encode_focus_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/encode.blood#L423" target="_blank" rel="noopener" title="vt.encode_focus_into on GitHub">pkg/vt/encode.blood ↗</a></div>

```blood sig
pub fn encode_focus_into(focused: bool, modes: Modes, mut out: std.bytes.Bytes)
```

Append `ESC[I` (focused) or `ESC[O` (unfocused) into `out` when `modes.focus_events` is true.

<div class="ref-item" id="vt-encode_key_into"><a class="ref-name" href="#vt-encode_key_into">vt.encode_key_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/encode.blood#L216" target="_blank" rel="noopener" title="vt.encode_key_into on GitHub">pkg/vt/encode.blood ↗</a></div>

```blood sig
pub fn encode_key_into(ev: KeyEvent, config: KeyEncodeConfig, mut out: std.bytes.Bytes)
```

Append encoded bytes for `ev` into `out` (appends nothing when the event is suppressed).

<div class="ref-item" id="vt-encode_mouse_into"><a class="ref-name" href="#vt-encode_mouse_into">vt.encode_mouse_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/encode.blood#L266" target="_blank" rel="noopener" title="vt.encode_mouse_into on GitHub">pkg/vt/encode.blood ↗</a></div>

```blood sig
pub fn encode_mouse_into(ev: MouseEvent, modes: Modes, mut out: std.bytes.Bytes)
```

Append encoded mouse report bytes for `ev` into `out` according to `modes`.

<div class="ref-item" id="vt-encode_paste_into"><a class="ref-name" href="#vt-encode_paste_into">vt.encode_paste_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/encode.blood#L372" target="_blank" rel="noopener" title="vt.encode_paste_into on GitHub">pkg/vt/encode.blood ↗</a></div>

```blood sig
pub fn encode_paste_into(text: str, bracketed: bool, mut out: std.bytes.Bytes)
```

Append `text` into `out`, replacing unsafe control bytes and UTF-8 C1 controls
(`U+0080..=U+009F`) with spaces, normalizing `\r\n` and `\n` to `\r` when unbracketed,
and wrapping in `ESC[200~`..`ESC[201~` when `bracketed` is true.

<div class="ref-item" id="vt-encode_resize_report_into"><a class="ref-name" href="#vt-encode_resize_report_into">vt.encode_resize_report_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/encode.blood#L435" target="_blank" rel="noopener" title="vt.encode_resize_report_into on GitHub">pkg/vt/encode.blood ↗</a></div>

```blood sig
pub fn encode_resize_report_into(size: GridSize, pixel_size: Option<PixelSize>, mut out: std.bytes.Bytes)
```

Append an in-band resize report `ESC[48;rows;cols;height_px;width_px t` into `out`.

<div class="ref-item" id="vt-format_screen_html"><a class="ref-name" href="#vt-format_screen_html">vt.format_screen_html</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/format/html.blood#L516" target="_blank" rel="noopener" title="vt.format_screen_html on GitHub">pkg/vt/format/html.blood ↗</a></div>

```blood sig
pub fn format_screen_html(s: Screen, palette: Palette, options: HtmlFormatOptions) -> str
```

Serialize `s` (up to `options.max_scrollback` scrollback rows plus the live viewport) as HTML.

<div class="ref-item" id="vt-format_terminal_html"><a class="ref-name" href="#vt-format_terminal_html">vt.format_terminal_html</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/format/html.blood#L573" target="_blank" rel="noopener" title="vt.format_terminal_html on GitHub">pkg/vt/format/html.blood ↗</a></div>

```blood sig
pub fn format_terminal_html(t: Terminal, max_scrollback: u64) -> str
```

Serialize up to `max_scrollback` scrollback rows plus the active viewport of `t` as HTML.

<div class="ref-item" id="vt-format_terminal_html_with"><a class="ref-name" href="#vt-format_terminal_html_with">vt.format_terminal_html_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/format/html.blood#L578" target="_blank" rel="noopener" title="vt.format_terminal_html_with on GitHub">pkg/vt/format/html.blood ↗</a></div>

```blood sig
pub fn format_terminal_html_with(t: Terminal, options: HtmlFormatOptions) -> str
```

Serialize the active screen of `t` and optional scrollback as HTML using `options`.

<div class="ref-item" id="vt-format_terminal_plain"><a class="ref-name" href="#vt-format_terminal_plain">vt.format_terminal_plain</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/format.blood#L1413" target="_blank" rel="noopener" title="vt.format_terminal_plain on GitHub">pkg/vt/format.blood ↗</a></div>

```blood sig
pub fn format_terminal_plain(t: Terminal, max_scrollback_rows: u64) -> str
```

Serialize up to `max_scrollback_rows` of scrollback plus the active viewport as plain UTF-8 text.

<div class="ref-item" id="vt-format_terminal_vt"><a class="ref-name" href="#vt-format_terminal_vt">vt.format_terminal_vt</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/format.blood#L1403" target="_blank" rel="noopener" title="vt.format_terminal_vt on GitHub">pkg/vt/format.blood ↗</a></div>

```blood sig
pub fn format_terminal_vt(t: Terminal, max_scrollback_rows: u64) -> str
```

Serialize up to `max_scrollback_rows` of scrollback plus the active viewport as replayable VT bytes.

Restores `g0`..`g3`, `active_charset`, and live `single_shift`. A `SavedCursor` with a pending
`single_shift` is preserved only when the live screen also has a pending `single_shift`, because
VT has no non-printing sequence that clears `SS2`/`SS3` without `DECSTR` (which clears `saved`);
callers requiring lossless snapshots (such as `ui.terminal`'s idle-tab detach) should skip
detaching in that state.

<div class="ref-item" id="vt-glyph_decode_glyf"><a class="ref-name" href="#vt-glyph_decode_glyf">vt.glyph_decode_glyf</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/protocol/glyph.blood#L276" target="_blank" rel="noopener" title="vt.glyph_decode_glyf on GitHub">pkg/vt/protocol/glyph.blood ↗</a></div>

```blood sig
pub fn glyph_decode_glyf(bytes: [u8]) -> Option<GlyphOutline>
```

Decodes a TrueType simple-glyph `glyf` record into a `GlyphOutline`.
Rejects composite glyphs (`numberOfContours < 0`), non-zero `instructionLength`,
non-monotonic `endPtsOfContours`, out-of-range flag repeats, truncated payloads,
`i32` coordinate overflow, and outlines whose per-allocation size (using the
spec's 12-byte point) exceeds `GLYPH_MAX_PAYLOAD_BYTES`.

<div class="ref-item" id="vt-glyph_execute"><a class="ref-name" href="#vt-glyph_execute">vt.glyph_execute</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/protocol/glyph.blood#L330" target="_blank" rel="noopener" title="vt.glyph_execute on GitHub">pkg/vt/protocol/glyph.blood ↗</a></div>

```blood sig
pub fn glyph_execute(mut g: GlyphGlossary, req: GlyphRequest, system_covered: bool) -> Option<GlyphResponse>
```

Executes a parsed glyph protocol request against `g`.
Returns `.None` when a `Register` request's `reply` mode suppresses the response.

<div class="ref-item" id="vt-glyph_format_response"><a class="ref-name" href="#vt-glyph_format_response">vt.glyph_format_response</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/protocol/glyph.blood#L353" target="_blank" rel="noopener" title="vt.glyph_format_response on GitHub">pkg/vt/protocol/glyph.blood ↗</a></div>

```blood sig
pub fn glyph_format_response(resp: GlyphResponse) -> std.bytes.Bytes
```

Formats `resp` in the wire APC framing `ESC _ 25a1 ; ... ESC \`.

<div class="ref-item" id="vt-glyph_is_pua"><a class="ref-name" href="#vt-glyph_is_pua">vt.glyph_is_pua</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/protocol/glyph.blood#L265" target="_blank" rel="noopener" title="vt.glyph_is_pua on GitHub">pkg/vt/protocol/glyph.blood ↗</a></div>

```blood sig
pub fn glyph_is_pua(cp: u32) -> bool
```

Returns `true` if `cp` lies in one of the three Unicode Private Use Areas
(`U+E000..=U+F8FF`, `U+F0000..=U+FFFFD`, `U+100000..=U+10FFFD`), excluding noncharacters.

<div class="ref-item" id="vt-glyph_parse_apc"><a class="ref-name" href="#vt-glyph_parse_apc">vt.glyph_parse_apc</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/protocol/glyph.blood#L320" target="_blank" rel="noopener" title="vt.glyph_parse_apc on GitHub">pkg/vt/protocol/glyph.blood ↗</a></div>

```blood sig
pub fn glyph_parse_apc(apc_body: [u8]) -> Option<GlyphRequest>
```

Parses a full APC body beginning with `25a1;` (without the enclosing `ESC _` / `ESC \`).

<div class="ref-item" id="vt-glyph_parse_request"><a class="ref-name" href="#vt-glyph_parse_request">vt.glyph_parse_request</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/protocol/glyph.blood#L289" target="_blank" rel="noopener" title="vt.glyph_parse_request on GitHub">pkg/vt/protocol/glyph.blood ↗</a></div>

```blood sig
pub fn glyph_parse_request(after_prefix: [u8]) -> Option<GlyphRequest>
```

Parses a glyph protocol APC payload after stripping the leading `25a1;` prefix.

<div class="ref-item" id="vt-kitty_decode_placeholder"><a class="ref-name" href="#vt-kitty_decode_placeholder">vt.kitty_decode_placeholder</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/kitty/unicode.blood#L62" target="_blank" rel="noopener" title="vt.kitty_decode_placeholder on GitHub">pkg/vt/kitty/unicode.blood ↗</a></div>

```blood sig
pub fn kitty_decode_placeholder(fg: Color, ul: Color, extras: [u32]) -> KittyPlaceholderCell
```

Decode a single `U+10EEEE` placeholder cell from its foreground color (`fg`),
underline color (`ul`), and trailing combining scalars (`extras`) after `U+10EEEE`.

`fg` supplies bits 0..23 of `image_id` and `ul` supplies `placement_id` (indexed colors
encode their index directly; `.Default` yields `0`). `extras[0]` decodes `row`,
`extras[1]` decodes `col`, and `extras[2]` decodes `msb_byte` when its index is
`<= 255` (OR'd into bits 24..31 of `image_id`). Unrecognized diacritics yield `.None`
for their respective slot and extra scalars beyond the third are ignored.

<div class="ref-item" id="vt-kitty_format_reply"><a class="ref-name" href="#vt-kitty_format_reply">vt.kitty_format_reply</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/kitty/graphics.blood#L929" target="_blank" rel="noopener" title="vt.kitty_format_reply on GitHub">pkg/vt/kitty/graphics.blood ↗</a></div>

```blood sig
pub fn kitty_format_reply(r: KittyReply) -> std.bytes.Bytes
```

Encodes `r` as `\x1b_G[i=...][,I=...][,p=...][,r=...];(OK|CODE[:MESSAGE])\x1b\\`,
returning an empty buffer when both `image_id` and `image_number` are zero.

<div class="ref-item" id="vt-kitty_parse_command"><a class="ref-name" href="#vt-kitty_parse_command">vt.kitty_parse_command</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/kitty/graphics.blood#L664" target="_blank" rel="noopener" title="vt.kitty_parse_command on GitHub">pkg/vt/kitty/graphics.blood ↗</a></div>

```blood sig
pub fn kitty_parse_command(raw: [u8]) -> Option<KittyCommand>
```

Parses a Kitty graphics APC command starting immediately after `ESC _ G`.

Strictly rejects empty input without `;`, malformed `k=v` pairs, integer overflow on known
numeric keys, unknown `a=`, `t=`, `o=`, or `d=` (on `a=d`) values, and simultaneous
non-zero `i=` and `I=`. Unknown `f=` integers set `format_unknown` so execution replies
`EINVAL` carrying `i=`/`I=`. Unknown single-letter ASCII keys (such as `N=`) are ignored.

<div class="ref-item" id="vt-kitty_parse_png_dims"><a class="ref-name" href="#vt-kitty_parse_png_dims">vt.kitty_parse_png_dims</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/kitty/graphics.blood#L903" target="_blank" rel="noopener" title="vt.kitty_parse_png_dims on GitHub">pkg/vt/kitty/graphics.blood ↗</a></div>

```blood sig
pub fn kitty_parse_png_dims(bytes: [u8]) -> Option<(u32, u32)>
```

Validates the 8-byte PNG signature and leading `IHDR` header, returning non-zero `(width, height)`.

<div class="ref-item" id="vt-kitty_row_has_placeholder"><a class="ref-name" href="#vt-kitty_row_has_placeholder">vt.kitty_row_has_placeholder</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/kitty/unicode.blood#L271" target="_blank" rel="noopener" title="vt.kitty_row_has_placeholder on GitHub">pkg/vt/kitty/unicode.blood ↗</a></div>

```blood sig
pub fn kitty_row_has_placeholder(p: Page, cell_off: u64, cols: u64) -> bool
```

Fast single-pass check for whether the slice `[cell_off, cell_off + cols)` on `p`
contains any `U+10EEEE` placeholder cell (bare codepoint or multi-scalar grapheme).

<div class="ref-item" id="vt-kitty_scan_screen_placeholders"><a class="ref-name" href="#vt-kitty_scan_screen_placeholders">vt.kitty_scan_screen_placeholders</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/kitty/unicode.blood#L309" target="_blank" rel="noopener" title="vt.kitty_scan_screen_placeholders on GitHub">pkg/vt/kitty/unicode.blood ↗</a></div>

```blood sig
pub fn kitty_scan_screen_placeholders(s: Screen, palette: Palette) -> Vec<KittyVirtualRun>
```

Scan the visible viewport rows of `s` (honoring `s.scroll_offset` and decoding cold
scrollback pages via `PageReadCache` when `s.pages.cold_count > 0`) and return coalesced
horizontal `KittyVirtualRun` spans.

Indexed colors encode their palette index directly rather than resolving through `palette`.
Returns an empty `Vec` with zero heap allocations when visited pages are live and contain
no `U+10EEEE` placeholder cells.

<div class="ref-item" id="vt-kitty_scan_viewport_placeholders"><a class="ref-name" href="#vt-kitty_scan_viewport_placeholders">vt.kitty_scan_viewport_placeholders</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/kitty/unicode.blood#L353" target="_blank" rel="noopener" title="vt.kitty_scan_viewport_placeholders on GitHub">pkg/vt/kitty/unicode.blood ↗</a></div>

```blood sig
pub fn kitty_scan_viewport_placeholders(t: Terminal) -> Vec<KittyVirtualRun>
```

Scan the visible viewport rows of `t`'s active screen (primary or alternate) and return
coalesced horizontal `KittyVirtualRun` spans.

<div class="ref-item" id="vt-line_size_effective_cols"><a class="ref-name" href="#vt-line_size_effective_cols">vt.line_size_effective_cols</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/screen/line_size.blood#L71" target="_blank" rel="noopener" title="vt.line_size_effective_cols on GitHub">pkg/vt/screen/line_size.blood ↗</a></div>

```blood sig
pub fn line_size_effective_cols(cols: u64, sz: LineSize) -> u64
```

Usable cell-column count for a row of physical width `cols` and line attribute `sz`.

<div class="ref-item" id="vt-map_dec_graphics"><a class="ref-name" href="#vt-map_dec_graphics">vt.map_dec_graphics</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/parser.blood#L286" target="_blank" rel="noopener" title="vt.map_dec_graphics on GitHub">pkg/vt/parser.blood ↗</a></div>

```blood sig
pub fn map_dec_graphics(cp: u32) -> u32
```

Map a byte in `0x60..=0x7E` through DEC Special Graphics when active.

<div class="ref-item" id="vt-osc_ext_apply_kitty_color"><a class="ref-name" href="#vt-osc_ext_apply_kitty_color">vt.osc_ext_apply_kitty_color</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/protocol/osc_ext.blood#L937" target="_blank" rel="noopener" title="vt.osc_ext_apply_kitty_color on GitHub">pkg/vt/protocol/osc_ext.blood ↗</a></div>

```blood sig
pub fn osc_ext_apply_kitty_color(mut pal: Palette, ops: [KittyColorOp], term: OscTerminator) -> (Option<std.bytes.Bytes>, Vec<KittyColorOp>)
```

Apply `ops` for palette/foreground/background/cursor directly to `pal`, format a
single combined reply for queries against those slots, and return all `Set`/`Reset`
operations plus unhandled special-slot queries for the host.

<div class="ref-item" id="vt-osc_ext_format_kitty_color_reply"><a class="ref-name" href="#vt-osc_ext_format_kitty_color_reply">vt.osc_ext_format_kitty_color_reply</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/protocol/osc_ext.blood#L894" target="_blank" rel="noopener" title="vt.osc_ext_format_kitty_color_reply on GitHub">pkg/vt/protocol/osc_ext.blood ↗</a></div>

```blood sig
pub fn osc_ext_format_kitty_color_reply(entries: [KittyColorOp], term: OscTerminator) -> std.bytes.Bytes
```

Format an OSC 21 reply (`ESC ] 21 ; key=rgb:rrrr/gggg/bbbb ; ... ST|BEL`).

Returns an empty `Bytes` buffer (zero heap allocation) when `entries` holds no
`.Set` or `.Reset` items. `.Reset` formats as `key=`.

<div class="ref-item" id="vt-osc_ext_format_program_status_reply"><a class="ref-name" href="#vt-osc_ext_format_program_status_reply">vt.osc_ext_format_program_status_reply</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/protocol/osc_ext.blood#L1453" target="_blank" rel="noopener" title="vt.osc_ext_format_program_status_reply on GitHub">pkg/vt/protocol/osc_ext.blood ↗</a></div>

```blood sig
pub fn osc_ext_format_program_status_reply(term: OscTerminator) -> std.bytes.Bytes
```

Format the OSC 7501 support-query reply using `term`.

<div class="ref-item" id="vt-osc_ext_handles_cmd"><a class="ref-name" href="#vt-osc_ext_handles_cmd">vt.osc_ext_handles_cmd</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/protocol/osc_ext.blood#L1929" target="_blank" rel="noopener" title="vt.osc_ext_handles_cmd on GitHub">pkg/vt/protocol/osc_ext.blood ↗</a></div>

```blood sig
pub fn osc_ext_handles_cmd(cmd: u64) -> bool
```

Fast predicate reporting whether `osc_ext_parse` handles OSC number `cmd`.

<div class="ref-item" id="vt-osc_ext_parse"><a class="ref-name" href="#vt-osc_ext_parse">vt.osc_ext_parse</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/protocol/osc_ext.blood#L1940" target="_blank" rel="noopener" title="vt.osc_ext_parse on GitHub">pkg/vt/protocol/osc_ext.blood ↗</a></div>

```blood sig
pub fn osc_ext_parse(cmd: u64, rest: [u8], term: OscTerminator) -> Option<OscExtEvent>
```

Dispatch an extended OSC command (`rest` is the slice after the leading `cmd;`).
Rejects `rest` longer than `MAX_OSC_BYTES` before allocating so direct callers share
the `Terminal` parser's ceiling.

<div class="ref-item" id="vt-osc_ext_parse_133_meta"><a class="ref-name" href="#vt-osc_ext_parse_133_meta">vt.osc_ext_parse_133_meta</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/protocol/osc_ext.blood#L1655" target="_blank" rel="noopener" title="vt.osc_ext_parse_133_meta on GitHub">pkg/vt/protocol/osc_ext.blood ↗</a></div>

```blood sig
pub fn osc_ext_parse_133_meta(rest: [u8]) -> Osc133Meta
```

Parse optional metadata from an OSC 133 body (everything after `133;`), e.g.
`A;aid=14;cl=line;k=i;redraw=last;special_key=1;click_events=2` or `D;0;err=msg`.

Matches `semantic_prompt.zig` first-occurrence semantics and option validation
(including `redraw=0|1|last`, `click_events=1|2`, `cmdline`, and `cmdline_url`).

<div class="ref-item" id="vt-osc_ext_parse_color"><a class="ref-name" href="#vt-osc_ext_parse_color">vt.osc_ext_parse_color</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/protocol/osc_ext.blood#L790" target="_blank" rel="noopener" title="vt.osc_ext_parse_color on GitHub">pkg/vt/protocol/osc_ext.blood ↗</a></div>

```blood sig
pub fn osc_ext_parse_color(raw: [u8]) -> Option<Rgb>
```

Parse a color specification matching `terminal/color.zig:RGB.parse` and
`terminal/x11_color.zig`:
- `#rgb`, `#rrggbb`, `#rrrgggbbb`, `#rrrrggggbbbb`, and `rgb:r/g/b` (via `op_parse_osc_color`),
- X11 named colors (all 782 `rgb.txt` entries, ASCII case-insensitive),
- bare 3- or 6-hex-digit RGB values (`FFF`, `0A0B0C`), and
- `rgbi:r/g/b` floating-point intensity triples in `[0.0, 1.0]`.

Leading and trailing ASCII spaces and tabs are trimmed.

<div class="ref-item" id="vt-osc_ext_parse_context"><a class="ref-name" href="#vt-osc_ext_parse_context">vt.osc_ext_parse_context</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/protocol/osc_ext.blood#L1500" target="_blank" rel="noopener" title="vt.osc_ext_parse_context on GitHub">pkg/vt/protocol/osc_ext.blood ↗</a></div>

```blood sig
pub fn osc_ext_parse_context(rest: [u8]) -> Option<ContextSignal>
```

Parse the body of OSC 3008 (`start=<id>[;<k>=<v>]*` or `end=<id>[;<k>=<v>]*`).

Validates that `id` is 1..=64 printable ASCII bytes (`0x20..=0x7E`), records
`action` = `"start"`/`"end"` first in `fields`, and unescapes each value.

<div class="ref-item" id="vt-osc_ext_parse_iterm2"><a class="ref-name" href="#vt-osc_ext_parse_iterm2">vt.osc_ext_parse_iterm2</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/protocol/osc_ext.blood#L1241" target="_blank" rel="noopener" title="vt.osc_ext_parse_iterm2 on GitHub">pkg/vt/protocol/osc_ext.blood ↗</a></div>

```blood sig
pub fn osc_ext_parse_iterm2(rest: [u8]) -> Option<Iterm2Command>
```

Parse the body of OSC 1337 (everything after `1337;`).

Command names are matched ASCII case-insensitively (matching `iterm2.zig`).
Only `Copy=:<b64>` (colon-prefixed, non-empty, not `?`) and non-empty
`CurrentDir=<value>` are accepted; all other keys return `.None`.

<div class="ref-item" id="vt-osc_ext_parse_kitty_clipboard"><a class="ref-name" href="#vt-osc_ext_parse_kitty_clipboard">vt.osc_ext_parse_kitty_clipboard</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/protocol/osc_ext.blood#L1543" target="_blank" rel="noopener" title="vt.osc_ext_parse_kitty_clipboard on GitHub">pkg/vt/protocol/osc_ext.blood ↗</a></div>

```blood sig
pub fn osc_ext_parse_kitty_clipboard(rest: [u8]) -> Option<KittyClipboard>
```

Parse the body of OSC 5522 (`type=...:mime=...[;payload]`).

The `;payload` suffix is optional: absent `;` yields `payload = .None`, while a
present `;` yields `.Some(bytes)` (including empty and arbitrary non-UTF-8 bytes).
The first `type=...` pair populates `kind`; remaining `k=v` pairs populate `metadata`.

<div class="ref-item" id="vt-osc_ext_parse_kitty_color"><a class="ref-name" href="#vt-osc_ext_parse_kitty_color">vt.osc_ext_parse_kitty_color</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/protocol/osc_ext.blood#L856" target="_blank" rel="noopener" title="vt.osc_ext_parse_kitty_color on GitHub">pkg/vt/protocol/osc_ext.blood ↗</a></div>

```blood sig
pub fn osc_ext_parse_kitty_color(rest: [u8]) -> Option<Vec<KittyColorOp>>
```

Parse the body of OSC 21 (everything after `21;`).

Unknown keys and invalid color values are skipped; exceeding `526` entries
(`(255 + 8) * 2`) invalidates the whole sequence and returns `.None`.

<div class="ref-item" id="vt-osc_ext_parse_kitty_notif"><a class="ref-name" href="#vt-osc_ext_parse_kitty_notif">vt.osc_ext_parse_kitty_notif</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/protocol/osc_ext.blood#L1069" target="_blank" rel="noopener" title="vt.osc_ext_parse_kitty_notif on GitHub">pkg/vt/protocol/osc_ext.blood ↗</a></div>

```blood sig
pub fn osc_ext_parse_kitty_notif(rest: [u8]) -> Option<KittyNotification>
```

Parse the body of OSC 99 (everything after `99;`).

Matches `kitty_desktop_notification.zig` defaults (`done = true`, `payload_type = "title"`,
`encoding_base64 = false`, `urgency = .Normal`, `occasion = "always"`, `sound = "system"`,
`timeout_ms = -1`), first-occurrence-wins semantics for single-valued keys, and payload
limits (2048 B plain, 4096 B base64-encoded).

<div class="ref-item" id="vt-osc_ext_parse_program_status"><a class="ref-name" href="#vt-osc_ext_parse_program_status">vt.osc_ext_parse_program_status</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/protocol/osc_ext.blood#L1343" target="_blank" rel="noopener" title="vt.osc_ext_parse_program_status on GitHub">pkg/vt/protocol/osc_ext.blood ↗</a></div>

```blood sig
pub fn osc_ext_parse_program_status(rest: [u8]) -> Option<ProgramStatus>
```

Parse the body of OSC 7501 (everything after `7501;`).

Enforces the 4087-byte body limit, `?` support queries, per-field size/id limits
across all occurrences (even before later overwrites), base64 + safe-UTF-8 checks
on the winning `title`/`msg`, and a required valid `state`. Any limit or format
violation discards the entire report.

<div class="ref-item" id="vt-osc_ext_parse_text_sizing"><a class="ref-name" href="#vt-osc_ext_parse_text_sizing">vt.osc_ext_parse_text_sizing</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/protocol/osc_ext.blood#L987" target="_blank" rel="noopener" title="vt.osc_ext_parse_text_sizing on GitHub">pkg/vt/protocol/osc_ext.blood ↗</a></div>

```blood sig
pub fn osc_ext_parse_text_sizing(rest: [u8]) -> Option<TextSizing>
```

Parse the body of OSC 66 (everything after `66;`).

Rejects missing `;`, payloads over 4096 bytes, and non-escape-safe UTF-8.
Out-of-range or unknown numeric parameters are ignored, leaving defaults intact.

<div class="ref-item" id="vt-osc_ext_unescape_3008"><a class="ref-name" href="#vt-osc_ext_unescape_3008">vt.osc_ext_unescape_3008</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/protocol/osc_ext.blood#L1469" target="_blank" rel="noopener" title="vt.osc_ext_unescape_3008 on GitHub">pkg/vt/protocol/osc_ext.blood ↗</a></div>

```blood sig
pub fn osc_ext_unescape_3008(raw: [u8]) -> str
```

Decode OSC 3008 `\x3b` (`;`) and `\x5c` (`\`) escape sequences.

Other escapes and incomplete trailing sequences are preserved verbatim.

<div class="ref-item" id="vt-resolve_cell_style"><a class="ref-name" href="#vt-resolve_cell_style">vt.resolve_cell_style</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/style.blood#L234" target="_blank" rel="noopener" title="vt.resolve_cell_style on GitHub">pkg/vt/style.blood ↗</a></div>

```blood sig
pub fn resolve_cell_style(c: Cell, base: Style) -> Style
```

Resolve an effective `Style` for any cell, including inline `BgPalette`/`BgRgb` cells.

<div class="ref-item" id="vt-row_budget_bytes"><a class="ref-name" href="#vt-row_budget_bytes">vt.row_budget_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/page.blood#L63" target="_blank" rel="noopener" title="vt.row_budget_bytes on GitHub">pkg/vt/page.blood ↗</a></div>

```blood sig
pub fn row_budget_bytes(cols: u64) -> u64
```

Exact per-row byte budget (`size_of<RowMeta>() + size_of<Cell>() * cols`), with `cols`
clamped to `MAX_COLS` to avoid overflow.

<div class="ref-item" id="vt-screen_reflow_resize"><a class="ref-name" href="#vt-screen_reflow_resize">vt.screen_reflow_resize</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/screen/reflow.blood#L1809" target="_blank" rel="noopener" title="vt.screen_reflow_resize on GitHub">pkg/vt/screen/reflow.blood ↗</a></div>

```blood sig
pub fn screen_reflow_resize(mut s: Screen, new_rows: u64, new_cols: u64, modes: Modes, mut saved_ext: Option<SavedCursor>)
```

Resize `s` to `(new_rows, new_cols)` using soft-wrap reflow when the width changes.
Remaps `s.cursor`, `s.saved`, `saved_ext`, `s.marks`, and `s.selection`.

<div class="ref-item" id="vt-screen_reflow_resize_with_kitty"><a class="ref-name" href="#vt-screen_reflow_resize_with_kitty">vt.screen_reflow_resize_with_kitty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/screen/reflow.blood#L1822" target="_blank" rel="noopener" title="vt.screen_reflow_resize_with_kitty on GitHub">pkg/vt/screen/reflow.blood ↗</a></div>

```blood sig
pub fn screen_reflow_resize_with_kitty(mut s: Screen, new_rows: u64, new_cols: u64, modes: Modes, mut saved_ext: Option<SavedCursor>, mut kitty: KittyGraphicsStore)
```

Resize `s` to `(new_rows, new_cols)` using soft-wrap reflow when the width changes,
also remapping (or pruning) primary-screen `.Absolute` anchors in `kitty`.

<div class="ref-item" id="vt-screen_resize"><a class="ref-name" href="#vt-screen_resize">vt.screen_resize</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/ops.blood#L3801" target="_blank" rel="noopener" title="vt.screen_resize on GitHub">pkg/vt/ops.blood ↗</a></div>

```blood sig
pub fn screen_resize(mut s: Screen, new_rows_in: u64, new_cols_in: u64, modes: Modes) -> ResizeMap
```

Resize `s` to `(new_rows, new_cols)` preserving recent rows (crop/pad; soft-wrap reflow lives
in `screen_reflow_resize`). Same-width resizes adjust `s.pages` in place when `max_pages` is
unchanged, screens with `!has_scrollback` keep `head_skip == 0`, and appended rows fit without
changing eviction, keeping older cold pages compressed.

<div class="ref-item" id="vt-search_find_all"><a class="ref-name" href="#vt-search_find_all">vt.search_find_all</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/screen/search.blood#L416" target="_blank" rel="noopener" title="vt.search_find_all on GitHub">pkg/vt/screen/search.blood ↗</a></div>

```blood sig
pub fn search_find_all(s: Screen, needle: str) -> Vec<SearchMatch>
```

Return every literal match of `needle` in `s` in ascending `(abs_row, start_col)` order.

<div class="ref-item" id="vt-search_find_all_icase"><a class="ref-name" href="#vt-search_find_all_icase">vt.search_find_all_icase</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/screen/search.blood#L429" target="_blank" rel="noopener" title="vt.search_find_all_icase on GitHub">pkg/vt/screen/search.blood ↗</a></div>

```blood sig
pub fn search_find_all_icase(s: Screen, needle: str) -> Vec<SearchMatch>
```

ASCII case-insensitive literal search; non-ASCII scalars still compare exactly.

<div class="ref-item" id="vt-search_start"><a class="ref-name" href="#vt-search_start">vt.search_start</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/screen/search.blood#L139" target="_blank" rel="noopener" title="vt.search_start on GitHub">pkg/vt/screen/search.blood ↗</a></div>

```blood sig
pub fn search_start(s: Screen, needle: str) -> SearchState
```

Create a resumable search cursor scanning `s` for literal `needle`.

<div class="ref-item" id="vt-search_step"><a class="ref-name" href="#vt-search_step">vt.search_step</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/screen/search.blood#L318" target="_blank" rel="noopener" title="vt.search_step on GitHub">pkg/vt/screen/search.blood ↗</a></div>

```blood sig
pub fn search_step(s: Screen, mut state: SearchState, max_rows: u64, mut out: Vec<SearchMatch>) -> SearchStep
```

Advance `state` by up to `max_rows` rows (minimum 1 when `max_rows == 0`), appending matches
into `out`. Any caller-owned entries already in `out` on the first `search_step` call are
preserved across eviction rebasing and reflow/reset truncation (clamped if the caller shrinks `out`).

If `s` is mutated between calls (detected via `s.generation` or `s.reflow_gen`), pending cross-row
KMP/ring state is reset, reflow/reset restarts scanning from row 0, and front scrollback eviction
rebases row indices using the exact `s.evicted_rows` counter so scanning never goes out of bounds.
Callers should restart search via `search_start` after mutation if a line may have been edited mid-search.

<div class="ref-item" id="vt-selection_evict_before"><a class="ref-name" href="#vt-selection_evict_before">vt.selection_evict_before</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/screen/select.blood#L416" target="_blank" rel="noopener" title="vt.selection_evict_before on GitHub">pkg/vt/screen/select.blood ↗</a></div>

```blood sig
pub fn selection_evict_before(sel: Selection, evicted_rows: u64) -> Option<Selection>
```

Adjust `sel` after `evicted_rows` are dropped from the top of `PageList`; returns `.None` if evicted.

<div class="ref-item" id="vt-selection_extract_html"><a class="ref-name" href="#vt-selection_extract_html">vt.selection_extract_html</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/screen/select.blood#L411" target="_blank" rel="noopener" title="vt.selection_extract_html on GitHub">pkg/vt/screen/select.blood ↗</a></div>

```blood sig
pub fn selection_extract_html(s: Screen, sel: Selection, palette: Palette) -> str
```

Extract styled HTML fragment covered by `sel`, resolving indexed/default colors via `palette`.
Escapes `&`, `<`, `>`, `"`, `'` and encodes scalars `>= 0x80` as decimal numeric entities
(`&#65533;` for invalid scalars), sharing inline CSS formatting with `format/html.blood`.

<div class="ref-item" id="vt-selection_extract_text"><a class="ref-name" href="#vt-selection_extract_text">vt.selection_extract_text</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/screen/select.blood#L404" target="_blank" rel="noopener" title="vt.selection_extract_text on GitHub">pkg/vt/screen/select.blood ↗</a></div>

```blood sig
pub fn selection_extract_text(s: Screen, sel: Selection) -> str
```

Extract plain UTF-8 text covered by `sel`, joining soft-wrapped rows without newlines.

<div class="ref-item" id="vt-selection_remap"><a class="ref-name" href="#vt-selection_remap">vt.selection_remap</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/screen/select.blood#L431" target="_blank" rel="noopener" title="vt.selection_remap on GitHub">pkg/vt/screen/select.blood ↗</a></div>

```blood sig
pub fn selection_remap(sel: Selection, new_anchor: Option<AbsPoint>, new_focus: Option<AbsPoint>) -> Option<Selection>
```

Remap `sel` across a reflow resize; returns `.None` when either endpoint is `.None`.

<div class="ref-item" id="vt-sixel_aspect_from_p1"><a class="ref-name" href="#vt-sixel_aspect_from_p1">vt.sixel_aspect_from_p1</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/protocol/sixel.blood#L110" target="_blank" rel="noopener" title="vt.sixel_aspect_from_p1 on GitHub">pkg/vt/protocol/sixel.blood ↗</a></div>

```blood sig
pub fn sixel_aspect_from_p1(p1: u16) -> (u16, u16)
```

Map the DCS `P1` macro (pixel aspect ratio) parameter to `(pan, pad)` using the
DEC VT340 table.

Returns `(2, 1)` for `0`, `1`, `5`, or `6`; `(5, 1)` for `2`; `(3, 1)` for `3` or
`4`; and `(1, 1)` for any other value.

<div class="ref-item" id="vt-sixel_bg_mode_from_p2"><a class="ref-name" href="#vt-sixel_bg_mode_from_p2">vt.sixel_bg_mode_from_p2</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/protocol/sixel.blood#L124" target="_blank" rel="noopener" title="vt.sixel_bg_mode_from_p2 on GitHub">pkg/vt/protocol/sixel.blood ↗</a></div>

```blood sig
pub fn sixel_bg_mode_from_p2(p2: u16) -> SixelBgMode
```

Map the DCS `P2` background-select parameter to `SixelBgMode`.

Returns `.Transparent` when `p2 == 1`, and `.Opaque` for `0`, `2`, or any other value.

<div class="ref-item" id="vt-sixel_decode"><a class="ref-name" href="#vt-sixel_decode">vt.sixel_decode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/protocol/sixel.blood#L193" target="_blank" rel="noopener" title="vt.sixel_decode on GitHub">pkg/vt/protocol/sixel.blood ↗</a></div>

```blood sig
pub fn sixel_decode(payload: [u8], options: SixelOptions) -> SixelImage fails { SixelTooLarge }
```

Decode a raw DEC Sixel `payload` (the bytes after `DCS ... q` and before `ST`).

- Pass 1 scans the stream without allocating to determine raster attributes (only the
  first `"` encountered before any sixel data byte takes effect), aspect ratio,
  drawn extents, and cumulative visible non-empty pixel writes.
- Returns a `0x0` image with an empty `rgba` buffer when the payload contains neither
  sixel data bytes nor non-zero declared raster dimensions.
- Fails with `SixelTooLarge` before allocating `rgba` when a non-empty payload has
  `max_width == 0` or `max_height == 0`, when declared raster attributes `Ph`/`Pv`
  exceed the capped bounds, when `options.max_bytes > 0` and
  `width * height * 4 > options.max_bytes`, or when cumulative visible pixel writes exceed
  `MAX_SIXEL_PIXEL_WRITES`.
- Drawn sixels extending past the capped bounds are clipped cleanly.
- The active foreground color register starts at `3` (matching xterm) so uncolored
  sixel data is not invisible against an opaque register `0` background.
- In `Opaque` mode, the background color is captured from register `0` immediately
  before the first sixel data byte is emitted (or from register `0` at end of input
  when raster dimensions were declared without sixel bytes).

<div class="ref-item" id="vt-sixel_default_palette"><a class="ref-name" href="#vt-sixel_default_palette">vt.sixel_default_palette</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/protocol/sixel.blood#L133" target="_blank" rel="noopener" title="vt.sixel_default_palette on GitHub">pkg/vt/protocol/sixel.blood ↗</a></div>

```blood sig
pub fn sixel_default_palette() -> [u32; 16]
```

Return the standard DEC VT340 16-color palette as packed `0x00RRGGBB` entries.

<div class="ref-item" id="vt-sixel_hls_to_rgb"><a class="ref-name" href="#vt-sixel_hls_to_rgb">vt.sixel_hls_to_rgb</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/protocol/sixel.blood#L143" target="_blank" rel="noopener" title="vt.sixel_hls_to_rgb on GitHub">pkg/vt/protocol/sixel.blood ↗</a></div>

```blood sig
pub fn sixel_hls_to_rgb(h_deg: u32, l_pct: u32, s_pct: u32) -> (u8, u8, u8)
```

Convert a DEC VT340 HLS triple `(h_deg, l_pct, s_pct)` to 8-bit `(r, g, b)`.

DEC Sixel rotates hue by `+240` degrees relative to standard CSS HSL:
`H=0` is blue, `H=120` is red, and `H=240` is green. `h_deg` wraps modulo `360`
without overflow; `l_pct` and `s_pct` are clamped to `0..=100`. Computed with exact
integer arithmetic and half-up rounding.

<div class="ref-item" id="vt-tmux_cc_parse_line"><a class="ref-name" href="#vt-tmux_cc_parse_line">vt.tmux_cc_parse_line</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/protocol/dcs.blood#L1006" target="_blank" rel="noopener" title="vt.tmux_cc_parse_line on GitHub">pkg/vt/protocol/dcs.blood ↗</a></div>

```blood sig
pub fn tmux_cc_parse_line(line: [u8]) -> TmuxCcEvent
```

Parse one `\n`-delimited `tmux -CC` line (stripping a single trailing `\r`).

Strips `%` on pane IDs, `@` on window IDs, and `$` on session IDs, octal-unescapes
`%output` and `%extended-output` payloads via `tmux_cc_unescape_octal`, and returns
`.Line(...)` for command output lines, unknown `%...` notifications, or malformed lines.

<div class="ref-item" id="vt-tmux_cc_unescape_octal"><a class="ref-name" href="#vt-tmux_cc_unescape_octal">vt.tmux_cc_unescape_octal</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/protocol/dcs.blood#L596" target="_blank" rel="noopener" title="vt.tmux_cc_unescape_octal on GitHub">pkg/vt/protocol/dcs.blood ↗</a></div>

```blood sig
pub fn tmux_cc_unescape_octal(raw: [u8]) -> std.bytes.Bytes
```

Decode `tmux -CC` 3-digit octal escapes (`\000`..`\377`) in `raw`.

Trailing backslashes, truncated runs, non-octal digits, and octal values
above `377` are copied verbatim, and raw non-UTF-8 bytes pass through untouched.
Returns an empty buffer with zero heap allocations when `raw` is empty.

<div class="ref-item" id="vt-wrap_add_u64"><a class="ref-name" href="#vt-wrap_add_u64">vt.wrap_add_u64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/page.blood#L43" target="_blank" rel="noopener" title="vt.wrap_add_u64 on GitHub">pkg/vt/page.blood ↗</a></div>

```blood sig
pub fn wrap_add_u64(a: u64, b: u64) -> u64
```

<div class="ref-item" id="vt-wrap_sub_u64"><a class="ref-name" href="#vt-wrap_sub_u64">vt.wrap_sub_u64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/page.blood#L49" target="_blank" rel="noopener" title="vt.wrap_sub_u64 on GitHub">pkg/vt/page.blood ↗</a></div>

```blood sig
pub fn wrap_sub_u64(a: u64, b: u64) -> u64
```


## Constants

<div class="ref-item" id="vt-ATTR_BLINK"><a class="ref-name" href="#vt-ATTR_BLINK">vt.ATTR_BLINK</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/style.blood#L17" target="_blank" rel="noopener" title="vt.ATTR_BLINK on GitHub">pkg/vt/style.blood ↗</a></div>

```blood sig
pub const ATTR_BLINK: u16
```

<div class="ref-item" id="vt-ATTR_BOLD"><a class="ref-name" href="#vt-ATTR_BOLD">vt.ATTR_BOLD</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/style.blood#L13" target="_blank" rel="noopener" title="vt.ATTR_BOLD on GitHub">pkg/vt/style.blood ↗</a></div>

```blood sig
pub const ATTR_BOLD: u16
```

<div class="ref-item" id="vt-ATTR_DIM"><a class="ref-name" href="#vt-ATTR_DIM">vt.ATTR_DIM</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/style.blood#L14" target="_blank" rel="noopener" title="vt.ATTR_DIM on GitHub">pkg/vt/style.blood ↗</a></div>

```blood sig
pub const ATTR_DIM: u16
```

<div class="ref-item" id="vt-ATTR_HIDDEN"><a class="ref-name" href="#vt-ATTR_HIDDEN">vt.ATTR_HIDDEN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/style.blood#L19" target="_blank" rel="noopener" title="vt.ATTR_HIDDEN on GitHub">pkg/vt/style.blood ↗</a></div>

```blood sig
pub const ATTR_HIDDEN: u16
```

<div class="ref-item" id="vt-ATTR_ITALIC"><a class="ref-name" href="#vt-ATTR_ITALIC">vt.ATTR_ITALIC</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/style.blood#L15" target="_blank" rel="noopener" title="vt.ATTR_ITALIC on GitHub">pkg/vt/style.blood ↗</a></div>

```blood sig
pub const ATTR_ITALIC: u16
```

<div class="ref-item" id="vt-ATTR_OVERLINE"><a class="ref-name" href="#vt-ATTR_OVERLINE">vt.ATTR_OVERLINE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/style.blood#L22" target="_blank" rel="noopener" title="vt.ATTR_OVERLINE on GitHub">pkg/vt/style.blood ↗</a></div>

```blood sig
pub const ATTR_OVERLINE: u16
```

<div class="ref-item" id="vt-ATTR_REVERSE"><a class="ref-name" href="#vt-ATTR_REVERSE">vt.ATTR_REVERSE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/style.blood#L18" target="_blank" rel="noopener" title="vt.ATTR_REVERSE on GitHub">pkg/vt/style.blood ↗</a></div>

```blood sig
pub const ATTR_REVERSE: u16
```

<div class="ref-item" id="vt-ATTR_STRIKE"><a class="ref-name" href="#vt-ATTR_STRIKE">vt.ATTR_STRIKE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/style.blood#L20" target="_blank" rel="noopener" title="vt.ATTR_STRIKE on GitHub">pkg/vt/style.blood ↗</a></div>

```blood sig
pub const ATTR_STRIKE: u16
```

<div class="ref-item" id="vt-ATTR_UNDERCURL"><a class="ref-name" href="#vt-ATTR_UNDERCURL">vt.ATTR_UNDERCURL</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/style.blood#L21" target="_blank" rel="noopener" title="vt.ATTR_UNDERCURL on GitHub">pkg/vt/style.blood ↗</a></div>

```blood sig
pub const ATTR_UNDERCURL: u16
```

<div class="ref-item" id="vt-ATTR_UNDERLINE"><a class="ref-name" href="#vt-ATTR_UNDERLINE">vt.ATTR_UNDERLINE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/style.blood#L16" target="_blank" rel="noopener" title="vt.ATTR_UNDERLINE on GitHub">pkg/vt/style.blood ↗</a></div>

```blood sig
pub const ATTR_UNDERLINE: u16
```

<div class="ref-item" id="vt-CELL_HYPERLINK_BIT"><a class="ref-name" href="#vt-CELL_HYPERLINK_BIT">vt.CELL_HYPERLINK_BIT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/cell.blood#L25" target="_blank" rel="noopener" title="vt.CELL_HYPERLINK_BIT on GitHub">pkg/vt/cell.blood ↗</a></div>

```blood sig
pub const CELL_HYPERLINK_BIT: u64
```

<div class="ref-item" id="vt-CELL_PAYLOAD_MASK"><a class="ref-name" href="#vt-CELL_PAYLOAD_MASK">vt.CELL_PAYLOAD_MASK</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/cell.blood#L19" target="_blank" rel="noopener" title="vt.CELL_PAYLOAD_MASK on GitHub">pkg/vt/cell.blood ↗</a></div>

```blood sig
pub const CELL_PAYLOAD_MASK: u64
```

<div class="ref-item" id="vt-CELL_PROTECTED_BIT"><a class="ref-name" href="#vt-CELL_PROTECTED_BIT">vt.CELL_PROTECTED_BIT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/cell.blood#L26" target="_blank" rel="noopener" title="vt.CELL_PROTECTED_BIT on GitHub">pkg/vt/cell.blood ↗</a></div>

```blood sig
pub const CELL_PROTECTED_BIT: u64
```

<div class="ref-item" id="vt-CELL_SCALAR_MASK"><a class="ref-name" href="#vt-CELL_SCALAR_MASK">vt.CELL_SCALAR_MASK</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/cell.blood#L20" target="_blank" rel="noopener" title="vt.CELL_SCALAR_MASK on GitHub">pkg/vt/cell.blood ↗</a></div>

```blood sig
pub const CELL_SCALAR_MASK: u64
```

<div class="ref-item" id="vt-CELL_SEMANTIC_MASK"><a class="ref-name" href="#vt-CELL_SEMANTIC_MASK">vt.CELL_SEMANTIC_MASK</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/cell.blood#L28" target="_blank" rel="noopener" title="vt.CELL_SEMANTIC_MASK on GitHub">pkg/vt/cell.blood ↗</a></div>

```blood sig
pub const CELL_SEMANTIC_MASK: u64
```

<div class="ref-item" id="vt-CELL_SEMANTIC_SHIFT"><a class="ref-name" href="#vt-CELL_SEMANTIC_SHIFT">vt.CELL_SEMANTIC_SHIFT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/cell.blood#L27" target="_blank" rel="noopener" title="vt.CELL_SEMANTIC_SHIFT on GitHub">pkg/vt/cell.blood ↗</a></div>

```blood sig
pub const CELL_SEMANTIC_SHIFT: u64
```

<div class="ref-item" id="vt-CELL_STYLE_MASK"><a class="ref-name" href="#vt-CELL_STYLE_MASK">vt.CELL_STYLE_MASK</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/cell.blood#L30" target="_blank" rel="noopener" title="vt.CELL_STYLE_MASK on GitHub">pkg/vt/cell.blood ↗</a></div>

```blood sig
pub const CELL_STYLE_MASK: u64
```

<div class="ref-item" id="vt-CELL_STYLE_SHIFT"><a class="ref-name" href="#vt-CELL_STYLE_SHIFT">vt.CELL_STYLE_SHIFT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/cell.blood#L29" target="_blank" rel="noopener" title="vt.CELL_STYLE_SHIFT on GitHub">pkg/vt/cell.blood ↗</a></div>

```blood sig
pub const CELL_STYLE_SHIFT: u64
```

<div class="ref-item" id="vt-CELL_TAG_MASK"><a class="ref-name" href="#vt-CELL_TAG_MASK">vt.CELL_TAG_MASK</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/cell.blood#L22" target="_blank" rel="noopener" title="vt.CELL_TAG_MASK on GitHub">pkg/vt/cell.blood ↗</a></div>

```blood sig
pub const CELL_TAG_MASK: u64
```

<div class="ref-item" id="vt-CELL_TAG_SHIFT"><a class="ref-name" href="#vt-CELL_TAG_SHIFT">vt.CELL_TAG_SHIFT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/cell.blood#L21" target="_blank" rel="noopener" title="vt.CELL_TAG_SHIFT on GitHub">pkg/vt/cell.blood ↗</a></div>

```blood sig
pub const CELL_TAG_SHIFT: u64
```

<div class="ref-item" id="vt-CELL_WIDTH_MASK"><a class="ref-name" href="#vt-CELL_WIDTH_MASK">vt.CELL_WIDTH_MASK</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/cell.blood#L24" target="_blank" rel="noopener" title="vt.CELL_WIDTH_MASK on GitHub">pkg/vt/cell.blood ↗</a></div>

```blood sig
pub const CELL_WIDTH_MASK: u64
```

<div class="ref-item" id="vt-CELL_WIDTH_SHIFT"><a class="ref-name" href="#vt-CELL_WIDTH_SHIFT">vt.CELL_WIDTH_SHIFT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/cell.blood#L23" target="_blank" rel="noopener" title="vt.CELL_WIDTH_SHIFT on GitHub">pkg/vt/cell.blood ↗</a></div>

```blood sig
pub const CELL_WIDTH_SHIFT: u64
```

<div class="ref-item" id="vt-COLOR_TAG_ANSI"><a class="ref-name" href="#vt-COLOR_TAG_ANSI">vt.COLOR_TAG_ANSI</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/style.blood#L9" target="_blank" rel="noopener" title="vt.COLOR_TAG_ANSI on GitHub">pkg/vt/style.blood ↗</a></div>

```blood sig
pub const COLOR_TAG_ANSI: u32
```

<div class="ref-item" id="vt-COLOR_TAG_DEFAULT"><a class="ref-name" href="#vt-COLOR_TAG_DEFAULT">vt.COLOR_TAG_DEFAULT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/style.blood#L8" target="_blank" rel="noopener" title="vt.COLOR_TAG_DEFAULT on GitHub">pkg/vt/style.blood ↗</a></div>

```blood sig
pub const COLOR_TAG_DEFAULT: u32
```

<div class="ref-item" id="vt-COLOR_TAG_PALETTE"><a class="ref-name" href="#vt-COLOR_TAG_PALETTE">vt.COLOR_TAG_PALETTE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/style.blood#L10" target="_blank" rel="noopener" title="vt.COLOR_TAG_PALETTE on GitHub">pkg/vt/style.blood ↗</a></div>

```blood sig
pub const COLOR_TAG_PALETTE: u32
```

<div class="ref-item" id="vt-COLOR_TAG_RGB"><a class="ref-name" href="#vt-COLOR_TAG_RGB">vt.COLOR_TAG_RGB</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/style.blood#L11" target="_blank" rel="noopener" title="vt.COLOR_TAG_RGB on GitHub">pkg/vt/style.blood ↗</a></div>

```blood sig
pub const COLOR_TAG_RGB: u32
```

<div class="ref-item" id="vt-DCS_MAX_BYTES"><a class="ref-name" href="#vt-DCS_MAX_BYTES">vt.DCS_MAX_BYTES</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/protocol/dcs.blood#L11" target="_blank" rel="noopener" title="vt.DCS_MAX_BYTES on GitHub">pkg/vt/protocol/dcs.blood ↗</a></div>

```blood sig
pub const DCS_MAX_BYTES: u64
```

Maximum byte budget for a buffered non-Sixel DCS payload (1 MiB, matching `libghostty-vt`).
DEC Sixel payloads use `MAX_SIXEL_DCS_BYTES` in `feed_dcs_passthrough`.

<div class="ref-item" id="vt-DEFAULT_ANSI_COLORS"><a class="ref-name" href="#vt-DEFAULT_ANSI_COLORS">vt.DEFAULT_ANSI_COLORS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/style.blood#L251" target="_blank" rel="noopener" title="vt.DEFAULT_ANSI_COLORS on GitHub">pkg/vt/style.blood ↗</a></div>

```blood sig
pub const DEFAULT_ANSI_COLORS: [Rgb; 16]
```

Standard 16 xterm ANSI palette entries (0..=15).

<div class="ref-item" id="vt-DEFAULT_BG_DARK"><a class="ref-name" href="#vt-DEFAULT_BG_DARK">vt.DEFAULT_BG_DARK</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/style.blood#L271" target="_blank" rel="noopener" title="vt.DEFAULT_BG_DARK on GitHub">pkg/vt/style.blood ↗</a></div>

```blood sig
pub const DEFAULT_BG_DARK: Rgb
```

<div class="ref-item" id="vt-DEFAULT_CURSOR_DARK"><a class="ref-name" href="#vt-DEFAULT_CURSOR_DARK">vt.DEFAULT_CURSOR_DARK</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/style.blood#L272" target="_blank" rel="noopener" title="vt.DEFAULT_CURSOR_DARK on GitHub">pkg/vt/style.blood ↗</a></div>

```blood sig
pub const DEFAULT_CURSOR_DARK: Rgb
```

<div class="ref-item" id="vt-DEFAULT_FG_DARK"><a class="ref-name" href="#vt-DEFAULT_FG_DARK">vt.DEFAULT_FG_DARK</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/style.blood#L270" target="_blank" rel="noopener" title="vt.DEFAULT_FG_DARK on GitHub">pkg/vt/style.blood ↗</a></div>

```blood sig
pub const DEFAULT_FG_DARK: Rgb
```

<div class="ref-item" id="vt-DEFAULT_PERSIST_ROWS"><a class="ref-name" href="#vt-DEFAULT_PERSIST_ROWS">vt.DEFAULT_PERSIST_ROWS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/format.blood#L5" target="_blank" rel="noopener" title="vt.DEFAULT_PERSIST_ROWS on GitHub">pkg/vt/format.blood ↗</a></div>

```blood sig
pub const DEFAULT_PERSIST_ROWS: u64
```

Default maximum number of scrollback rows included when persisting terminal history.

<div class="ref-item" id="vt-DEFAULT_SCROLLBACK_LINES"><a class="ref-name" href="#vt-DEFAULT_SCROLLBACK_LINES">vt.DEFAULT_SCROLLBACK_LINES</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/page.blood#L15" target="_blank" rel="noopener" title="vt.DEFAULT_SCROLLBACK_LINES on GitHub">pkg/vt/page.blood ↗</a></div>

```blood sig
pub const DEFAULT_SCROLLBACK_LINES: u64
```

<div class="ref-item" id="vt-DEFAULT_SCROLLBACK_LINES_WASM"><a class="ref-name" href="#vt-DEFAULT_SCROLLBACK_LINES_WASM">vt.DEFAULT_SCROLLBACK_LINES_WASM</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/page.blood#L16" target="_blank" rel="noopener" title="vt.DEFAULT_SCROLLBACK_LINES_WASM on GitHub">pkg/vt/page.blood ↗</a></div>

```blood sig
pub const DEFAULT_SCROLLBACK_LINES_WASM: u64
```

<div class="ref-item" id="vt-GLYPH_APC_PREFIX"><a class="ref-name" href="#vt-GLYPH_APC_PREFIX">vt.GLYPH_APC_PREFIX</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/protocol/glyph.blood#L8" target="_blank" rel="noopener" title="vt.GLYPH_APC_PREFIX on GitHub">pkg/vt/protocol/glyph.blood ↗</a></div>

```blood sig
pub const GLYPH_APC_PREFIX: str
```

APC identifier prefix (`U+25A1` WHITE SQUARE, lowercase hex).

<div class="ref-item" id="vt-GLYPH_MAX_ENTRIES"><a class="ref-name" href="#vt-GLYPH_MAX_ENTRIES">vt.GLYPH_MAX_ENTRIES</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/protocol/glyph.blood#L11" target="_blank" rel="noopener" title="vt.GLYPH_MAX_ENTRIES on GitHub">pkg/vt/protocol/glyph.blood ↗</a></div>

```blood sig
pub const GLYPH_MAX_ENTRIES: u64
```

Maximum retained glyph registrations per session glossary (oldest evicted first).

<div class="ref-item" id="vt-GLYPH_MAX_PAYLOAD_BYTES"><a class="ref-name" href="#vt-GLYPH_MAX_PAYLOAD_BYTES">vt.GLYPH_MAX_PAYLOAD_BYTES</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/protocol/glyph.blood#L14" target="_blank" rel="noopener" title="vt.GLYPH_MAX_PAYLOAD_BYTES on GitHub">pkg/vt/protocol/glyph.blood ↗</a></div>

```blood sig
pub const GLYPH_MAX_PAYLOAD_BYTES: u64
```

Maximum decoded glyph payload and per-allocation outline size (64 KiB).

<div class="ref-item" id="vt-KITTY_ALL_MASK"><a class="ref-name" href="#vt-KITTY_ALL_MASK">vt.KITTY_ALL_MASK</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/modes.blood#L92" target="_blank" rel="noopener" title="vt.KITTY_ALL_MASK on GitHub">pkg/vt/modes.blood ↗</a></div>

```blood sig
pub const KITTY_ALL_MASK: u8
```

<div class="ref-item" id="vt-KITTY_ALTERNATE_KEYS"><a class="ref-name" href="#vt-KITTY_ALTERNATE_KEYS">vt.KITTY_ALTERNATE_KEYS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/modes.blood#L89" target="_blank" rel="noopener" title="vt.KITTY_ALTERNATE_KEYS on GitHub">pkg/vt/modes.blood ↗</a></div>

```blood sig
pub const KITTY_ALTERNATE_KEYS: u8
```

<div class="ref-item" id="vt-KITTY_DEFAULT_MAX_BYTES"><a class="ref-name" href="#vt-KITTY_DEFAULT_MAX_BYTES">vt.KITTY_DEFAULT_MAX_BYTES</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/kitty/graphics.blood#L11" target="_blank" rel="noopener" title="vt.KITTY_DEFAULT_MAX_BYTES on GitHub">pkg/vt/kitty/graphics.blood ↗</a></div>

```blood sig
pub const KITTY_DEFAULT_MAX_BYTES: u64
```

Default maximum total pixel/frame payload bytes retained by `KittyGraphicsStore` (64 MiB).

<div class="ref-item" id="vt-KITTY_DISAMBIGUATE"><a class="ref-name" href="#vt-KITTY_DISAMBIGUATE">vt.KITTY_DISAMBIGUATE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/modes.blood#L87" target="_blank" rel="noopener" title="vt.KITTY_DISAMBIGUATE on GitHub">pkg/vt/modes.blood ↗</a></div>

```blood sig
pub const KITTY_DISAMBIGUATE: u8
```

<div class="ref-item" id="vt-KITTY_EVENT_TYPES"><a class="ref-name" href="#vt-KITTY_EVENT_TYPES">vt.KITTY_EVENT_TYPES</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/modes.blood#L88" target="_blank" rel="noopener" title="vt.KITTY_EVENT_TYPES on GitHub">pkg/vt/modes.blood ↗</a></div>

```blood sig
pub const KITTY_EVENT_TYPES: u8
```

<div class="ref-item" id="vt-KITTY_MAX_CHUNK_BYTES"><a class="ref-name" href="#vt-KITTY_MAX_CHUNK_BYTES">vt.KITTY_MAX_CHUNK_BYTES</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/kitty/graphics.blood#L20" target="_blank" rel="noopener" title="vt.KITTY_MAX_CHUNK_BYTES on GitHub">pkg/vt/kitty/graphics.blood ↗</a></div>

```blood sig
pub const KITTY_MAX_CHUNK_BYTES: u64
```

Maximum buffered base64 bytes accepted across a single chunked (`m=1`) transmission (32 MiB).

<div class="ref-item" id="vt-KITTY_MAX_FRAMES"><a class="ref-name" href="#vt-KITTY_MAX_FRAMES">vt.KITTY_MAX_FRAMES</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/kitty/graphics.blood#L17" target="_blank" rel="noopener" title="vt.KITTY_MAX_FRAMES on GitHub">pkg/vt/kitty/graphics.blood ↗</a></div>

```blood sig
pub const KITTY_MAX_FRAMES: u64
```

Maximum number of frames per image including the root frame.

<div class="ref-item" id="vt-KITTY_MAX_PIXELS"><a class="ref-name" href="#vt-KITTY_MAX_PIXELS">vt.KITTY_MAX_PIXELS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/kitty/graphics.blood#L14" target="_blank" rel="noopener" title="vt.KITTY_MAX_PIXELS on GitHub">pkg/vt/kitty/graphics.blood ↗</a></div>

```blood sig
pub const KITTY_MAX_PIXELS: u64
```

Hard upper bound on pixels (`width * height`) per transmitted image or frame (64M pixels).

<div class="ref-item" id="vt-KITTY_MAX_PLACEMENTS"><a class="ref-name" href="#vt-KITTY_MAX_PLACEMENTS">vt.KITTY_MAX_PLACEMENTS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/kitty/graphics.blood#L23" target="_blank" rel="noopener" title="vt.KITTY_MAX_PLACEMENTS on GitHub">pkg/vt/kitty/graphics.blood ↗</a></div>

```blood sig
pub const KITTY_MAX_PLACEMENTS: u64
```

Maximum concurrent Kitty placements stored per `KittyGraphicsStore`.

<div class="ref-item" id="vt-KITTY_REPORT_ALL"><a class="ref-name" href="#vt-KITTY_REPORT_ALL">vt.KITTY_REPORT_ALL</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/modes.blood#L90" target="_blank" rel="noopener" title="vt.KITTY_REPORT_ALL on GitHub">pkg/vt/modes.blood ↗</a></div>

```blood sig
pub const KITTY_REPORT_ALL: u8
```

<div class="ref-item" id="vt-KITTY_REPORT_TEXT"><a class="ref-name" href="#vt-KITTY_REPORT_TEXT">vt.KITTY_REPORT_TEXT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/modes.blood#L91" target="_blank" rel="noopener" title="vt.KITTY_REPORT_TEXT on GitHub">pkg/vt/modes.blood ↗</a></div>

```blood sig
pub const KITTY_REPORT_TEXT: u8
```

<div class="ref-item" id="vt-KITTY_STACK_CAP"><a class="ref-name" href="#vt-KITTY_STACK_CAP">vt.KITTY_STACK_CAP</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/modes.blood#L160" target="_blank" rel="noopener" title="vt.KITTY_STACK_CAP on GitHub">pkg/vt/modes.blood ↗</a></div>

```blood sig
pub const KITTY_STACK_CAP: u64
```

<div class="ref-item" id="vt-MAX_BIDI_LEVEL"><a class="ref-name" href="#vt-MAX_BIDI_LEVEL">vt.MAX_BIDI_LEVEL</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/protocol/bidi.blood#L24" target="_blank" rel="noopener" title="vt.MAX_BIDI_LEVEL on GitHub">pkg/vt/protocol/bidi.blood ↗</a></div>

```blood sig
pub const MAX_BIDI_LEVEL: u8
```

Maximum implicit embedding level produced by `bidi_resolve_levels` (UAX #9 `I1`/`I2`
without explicit embeddings, overrides, or isolates).

<div class="ref-item" id="vt-MAX_COLS"><a class="ref-name" href="#vt-MAX_COLS">vt.MAX_COLS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/page.blood#L13" target="_blank" rel="noopener" title="vt.MAX_COLS on GitHub">pkg/vt/page.blood ↗</a></div>

```blood sig
pub const MAX_COLS: u64
```

<div class="ref-item" id="vt-MAX_CSI_PARAMS"><a class="ref-name" href="#vt-MAX_CSI_PARAMS">vt.MAX_CSI_PARAMS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/parser.blood#L5" target="_blank" rel="noopener" title="vt.MAX_CSI_PARAMS on GitHub">pkg/vt/parser.blood ↗</a></div>

```blood sig
pub const MAX_CSI_PARAMS: u64
```

<div class="ref-item" id="vt-MAX_GRAPHEME_SCALARS"><a class="ref-name" href="#vt-MAX_GRAPHEME_SCALARS">vt.MAX_GRAPHEME_SCALARS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/page/pool.blood#L8" target="_blank" rel="noopener" title="vt.MAX_GRAPHEME_SCALARS on GitHub">pkg/vt/page/pool.blood ↗</a></div>

```blood sig
pub const MAX_GRAPHEME_SCALARS: u64
```

<div class="ref-item" id="vt-MAX_HYPERLINK_ID_BYTES"><a class="ref-name" href="#vt-MAX_HYPERLINK_ID_BYTES">vt.MAX_HYPERLINK_ID_BYTES</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/page/pool.blood#L7" target="_blank" rel="noopener" title="vt.MAX_HYPERLINK_ID_BYTES on GitHub">pkg/vt/page/pool.blood ↗</a></div>

```blood sig
pub const MAX_HYPERLINK_ID_BYTES: u64
```

<div class="ref-item" id="vt-MAX_INTERMEDIATES"><a class="ref-name" href="#vt-MAX_INTERMEDIATES">vt.MAX_INTERMEDIATES</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/parser.blood#L6" target="_blank" rel="noopener" title="vt.MAX_INTERMEDIATES on GitHub">pkg/vt/parser.blood ↗</a></div>

```blood sig
pub const MAX_INTERMEDIATES: u64
```

<div class="ref-item" id="vt-MAX_OSC_BYTES"><a class="ref-name" href="#vt-MAX_OSC_BYTES">vt.MAX_OSC_BYTES</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/page/pool.blood#L6" target="_blank" rel="noopener" title="vt.MAX_OSC_BYTES on GitHub">pkg/vt/page/pool.blood ↗</a></div>

```blood sig
pub const MAX_OSC_BYTES: u64
```

Maximum OSC payload / hyperlink URI length accepted (matches 16 KiB cap).

<div class="ref-item" id="vt-MAX_PAGE_GRAPHEMES"><a class="ref-name" href="#vt-MAX_PAGE_GRAPHEMES">vt.MAX_PAGE_GRAPHEMES</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/page/pool.blood#L9" target="_blank" rel="noopener" title="vt.MAX_PAGE_GRAPHEMES on GitHub">pkg/vt/page/pool.blood ↗</a></div>

```blood sig
pub const MAX_PAGE_GRAPHEMES: u64
```

<div class="ref-item" id="vt-MAX_PAGE_LINK_BYTES"><a class="ref-name" href="#vt-MAX_PAGE_LINK_BYTES">vt.MAX_PAGE_LINK_BYTES</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/page/pool.blood#L11" target="_blank" rel="noopener" title="vt.MAX_PAGE_LINK_BYTES on GitHub">pkg/vt/page/pool.blood ↗</a></div>

```blood sig
pub const MAX_PAGE_LINK_BYTES: u64
```

<div class="ref-item" id="vt-MAX_PAGE_LINKS"><a class="ref-name" href="#vt-MAX_PAGE_LINKS">vt.MAX_PAGE_LINKS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/page/pool.blood#L10" target="_blank" rel="noopener" title="vt.MAX_PAGE_LINKS on GitHub">pkg/vt/page/pool.blood ↗</a></div>

```blood sig
pub const MAX_PAGE_LINKS: u64
```

<div class="ref-item" id="vt-MAX_PARAM_VALUE"><a class="ref-name" href="#vt-MAX_PARAM_VALUE">vt.MAX_PARAM_VALUE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/parser.blood#L7" target="_blank" rel="noopener" title="vt.MAX_PARAM_VALUE on GitHub">pkg/vt/parser.blood ↗</a></div>

```blood sig
pub const MAX_PARAM_VALUE: u16
```

<div class="ref-item" id="vt-MAX_PROMPT_MARKS"><a class="ref-name" href="#vt-MAX_PROMPT_MARKS">vt.MAX_PROMPT_MARKS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/protocol/marks.blood#L5" target="_blank" rel="noopener" title="vt.MAX_PROMPT_MARKS on GitHub">pkg/vt/protocol/marks.blood ↗</a></div>

```blood sig
pub const MAX_PROMPT_MARKS: u64
```

Maximum number of retained semantic prompt marks per screen (oldest evicted first).

<div class="ref-item" id="vt-MAX_QUEUED_EVENTS"><a class="ref-name" href="#vt-MAX_QUEUED_EVENTS">vt.MAX_QUEUED_EVENTS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/terminal.blood#L125" target="_blank" rel="noopener" title="vt.MAX_QUEUED_EVENTS on GitHub">pkg/vt/terminal.blood ↗</a></div>

```blood sig
pub const MAX_QUEUED_EVENTS: u64
```

<div class="ref-item" id="vt-MAX_QUEUED_REPLIES"><a class="ref-name" href="#vt-MAX_QUEUED_REPLIES">vt.MAX_QUEUED_REPLIES</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/terminal.blood#L126" target="_blank" rel="noopener" title="vt.MAX_QUEUED_REPLIES on GitHub">pkg/vt/terminal.blood ↗</a></div>

```blood sig
pub const MAX_QUEUED_REPLIES: u64
```

<div class="ref-item" id="vt-MAX_QUEUED_TMUX"><a class="ref-name" href="#vt-MAX_QUEUED_TMUX">vt.MAX_QUEUED_TMUX</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/terminal.blood#L127" target="_blank" rel="noopener" title="vt.MAX_QUEUED_TMUX on GitHub">pkg/vt/terminal.blood ↗</a></div>

```blood sig
pub const MAX_QUEUED_TMUX: u64
```

<div class="ref-item" id="vt-MAX_ROWS"><a class="ref-name" href="#vt-MAX_ROWS">vt.MAX_ROWS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/page.blood#L14" target="_blank" rel="noopener" title="vt.MAX_ROWS on GitHub">pkg/vt/page.blood ↗</a></div>

```blood sig
pub const MAX_ROWS: u64
```

<div class="ref-item" id="vt-MAX_SCROLLBACK_BYTES"><a class="ref-name" href="#vt-MAX_SCROLLBACK_BYTES">vt.MAX_SCROLLBACK_BYTES</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/page.blood#L28" target="_blank" rel="noopener" title="vt.MAX_SCROLLBACK_BYTES on GitHub">pkg/vt/page.blood ↗</a></div>

```blood sig
pub const MAX_SCROLLBACK_BYTES: u64
```

<div class="ref-item" id="vt-MAX_SCROLLBACK_LINES"><a class="ref-name" href="#vt-MAX_SCROLLBACK_LINES">vt.MAX_SCROLLBACK_LINES</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/page.blood#L27" target="_blank" rel="noopener" title="vt.MAX_SCROLLBACK_LINES on GitHub">pkg/vt/page.blood ↗</a></div>

```blood sig
pub const MAX_SCROLLBACK_LINES: u64
```

<div class="ref-item" id="vt-MAX_SIXEL_COLORS"><a class="ref-name" href="#vt-MAX_SIXEL_COLORS">vt.MAX_SIXEL_COLORS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/protocol/sixel.blood#L20" target="_blank" rel="noopener" title="vt.MAX_SIXEL_COLORS on GitHub">pkg/vt/protocol/sixel.blood ↗</a></div>

```blood sig
pub const MAX_SIXEL_COLORS: u64
```

Number of addressable color registers (indices wrap modulo `MAX_SIXEL_COLORS`).

<div class="ref-item" id="vt-MAX_SIXEL_DCS_BYTES"><a class="ref-name" href="#vt-MAX_SIXEL_DCS_BYTES">vt.MAX_SIXEL_DCS_BYTES</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/protocol/sixel.blood#L30" target="_blank" rel="noopener" title="vt.MAX_SIXEL_DCS_BYTES on GitHub">pkg/vt/protocol/sixel.blood ↗</a></div>

```blood sig
pub const MAX_SIXEL_DCS_BYTES: u64
```

Maximum buffered raw byte budget for a single `DCS ... q` Sixel payload (32 MiB; larger than
`DCS_MAX_BYTES` to leave room for large Sixel payloads, which can exceed 1 MiB).

<div class="ref-item" id="vt-MAX_SIXEL_DIM"><a class="ref-name" href="#vt-MAX_SIXEL_DIM">vt.MAX_SIXEL_DIM</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/protocol/sixel.blood#L17" target="_blank" rel="noopener" title="vt.MAX_SIXEL_DIM on GitHub">pkg/vt/protocol/sixel.blood ↗</a></div>

```blood sig
pub const MAX_SIXEL_DIM: u32
```

Maximum supported image width or height in pixels (`4096`).

<div class="ref-item" id="vt-MAX_SIXEL_PIXEL_WRITES"><a class="ref-name" href="#vt-MAX_SIXEL_PIXEL_WRITES">vt.MAX_SIXEL_PIXEL_WRITES</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/protocol/sixel.blood#L26" target="_blank" rel="noopener" title="vt.MAX_SIXEL_PIXEL_WRITES on GitHub">pkg/vt/protocol/sixel.blood ↗</a></div>

```blood sig
pub const MAX_SIXEL_PIXEL_WRITES: u64
```

Maximum cumulative visible pixel writes permitted across a single decoded stream.

<div class="ref-item" id="vt-MAX_SIXEL_REPEAT"><a class="ref-name" href="#vt-MAX_SIXEL_REPEAT">vt.MAX_SIXEL_REPEAT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/protocol/sixel.blood#L23" target="_blank" rel="noopener" title="vt.MAX_SIXEL_REPEAT on GitHub">pkg/vt/protocol/sixel.blood ↗</a></div>

```blood sig
pub const MAX_SIXEL_REPEAT: u32
```

Maximum per-command repeat count honored for `!Pn` graphics repeat introducers.

<div class="ref-item" id="vt-MAX_STYLE_ID"><a class="ref-name" href="#vt-MAX_STYLE_ID">vt.MAX_STYLE_ID</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/style.blood#L386" target="_blank" rel="noopener" title="vt.MAX_STYLE_ID on GitHub">pkg/vt/style.blood ↗</a></div>

```blood sig
pub const MAX_STYLE_ID: u64
```

<div class="ref-item" id="vt-MIN_DIM"><a class="ref-name" href="#vt-MIN_DIM">vt.MIN_DIM</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/page.blood#L12" target="_blank" rel="noopener" title="vt.MIN_DIM on GitHub">pkg/vt/page.blood ↗</a></div>

```blood sig
pub const MIN_DIM: u64
```

<div class="ref-item" id="vt-PAGE_CELL_BYTES"><a class="ref-name" href="#vt-PAGE_CELL_BYTES">vt.PAGE_CELL_BYTES</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/page.blood#L11" target="_blank" rel="noopener" title="vt.PAGE_CELL_BYTES on GitHub">pkg/vt/page.blood ↗</a></div>

```blood sig
pub const PAGE_CELL_BYTES: u64
```

<div class="ref-item" id="vt-PAGE_CELLS"><a class="ref-name" href="#vt-PAGE_CELLS">vt.PAGE_CELLS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/page.blood#L10" target="_blank" rel="noopener" title="vt.PAGE_CELLS on GitHub">pkg/vt/page.blood ↗</a></div>

```blood sig
pub const PAGE_CELLS: u64
```

<div class="ref-item" id="vt-ROW_HAS_GRAPHEME"><a class="ref-name" href="#vt-ROW_HAS_GRAPHEME">vt.ROW_HAS_GRAPHEME</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/cell.blood#L346" target="_blank" rel="noopener" title="vt.ROW_HAS_GRAPHEME on GitHub">pkg/vt/cell.blood ↗</a></div>

```blood sig
pub const ROW_HAS_GRAPHEME: u16
```

<div class="ref-item" id="vt-ROW_HAS_HYPERLINK"><a class="ref-name" href="#vt-ROW_HAS_HYPERLINK">vt.ROW_HAS_HYPERLINK</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/cell.blood#L347" target="_blank" rel="noopener" title="vt.ROW_HAS_HYPERLINK on GitHub">pkg/vt/cell.blood ↗</a></div>

```blood sig
pub const ROW_HAS_HYPERLINK: u16
```

<div class="ref-item" id="vt-ROW_HAS_WIDE"><a class="ref-name" href="#vt-ROW_HAS_WIDE">vt.ROW_HAS_WIDE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/cell.blood#L349" target="_blank" rel="noopener" title="vt.ROW_HAS_WIDE on GitHub">pkg/vt/cell.blood ↗</a></div>

```blood sig
pub const ROW_HAS_WIDE: u16
```

<div class="ref-item" id="vt-ROW_SIZE_MASK"><a class="ref-name" href="#vt-ROW_SIZE_MASK">vt.ROW_SIZE_MASK</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/screen/line_size.blood#L12" target="_blank" rel="noopener" title="vt.ROW_SIZE_MASK on GitHub">pkg/vt/screen/line_size.blood ↗</a></div>

```blood sig
pub const ROW_SIZE_MASK: u16
```

Bit mask covering the 2-bit `LineSize` field (bits `5..=6`, `0x0060`) inside `RowMeta.flags`.

<div class="ref-item" id="vt-ROW_SIZE_SHIFT"><a class="ref-name" href="#vt-ROW_SIZE_SHIFT">vt.ROW_SIZE_SHIFT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/screen/line_size.blood#L9" target="_blank" rel="noopener" title="vt.ROW_SIZE_SHIFT on GitHub">pkg/vt/screen/line_size.blood ↗</a></div>

```blood sig
pub const ROW_SIZE_SHIFT: u16
```

Bit offset of the 2-bit `LineSize` field inside `RowMeta.flags`.

<div class="ref-item" id="vt-ROW_STYLED"><a class="ref-name" href="#vt-ROW_STYLED">vt.ROW_STYLED</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/cell.blood#L348" target="_blank" rel="noopener" title="vt.ROW_STYLED on GitHub">pkg/vt/cell.blood ↗</a></div>

```blood sig
pub const ROW_STYLED: u16
```

<div class="ref-item" id="vt-ROW_WRAP"><a class="ref-name" href="#vt-ROW_WRAP">vt.ROW_WRAP</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/cell.blood#L345" target="_blank" rel="noopener" title="vt.ROW_WRAP on GitHub">pkg/vt/cell.blood ↗</a></div>

```blood sig
pub const ROW_WRAP: u16
```

Row metadata flags stored in `RowMeta.flags`.

<div class="ref-item" id="vt-STYLE_ATTR_MASK"><a class="ref-name" href="#vt-STYLE_ATTR_MASK">vt.STYLE_ATTR_MASK</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/style.blood#L25" target="_blank" rel="noopener" title="vt.STYLE_ATTR_MASK on GitHub">pkg/vt/style.blood ↗</a></div>

```blood sig
pub const STYLE_ATTR_MASK: u16
```

Attribute bits stored in `Style.attrs` (underline lives exclusively in `Style.underline`).

<div class="ref-item" id="vt-TAG_BG_PALETTE"><a class="ref-name" href="#vt-TAG_BG_PALETTE">vt.TAG_BG_PALETTE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/cell.blood#L37" target="_blank" rel="noopener" title="vt.TAG_BG_PALETTE on GitHub">pkg/vt/cell.blood ↗</a></div>

```blood sig
pub const TAG_BG_PALETTE: u64
```

<div class="ref-item" id="vt-TAG_BG_RGB"><a class="ref-name" href="#vt-TAG_BG_RGB">vt.TAG_BG_RGB</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/cell.blood#L38" target="_blank" rel="noopener" title="vt.TAG_BG_RGB on GitHub">pkg/vt/cell.blood ↗</a></div>

```blood sig
pub const TAG_BG_RGB: u64
```

<div class="ref-item" id="vt-TAG_CODEPOINT"><a class="ref-name" href="#vt-TAG_CODEPOINT">vt.TAG_CODEPOINT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/cell.blood#L35" target="_blank" rel="noopener" title="vt.TAG_CODEPOINT on GitHub">pkg/vt/cell.blood ↗</a></div>

```blood sig
pub const TAG_CODEPOINT: u64
```

<div class="ref-item" id="vt-TAG_GRAPHEME"><a class="ref-name" href="#vt-TAG_GRAPHEME">vt.TAG_GRAPHEME</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/cell.blood#L36" target="_blank" rel="noopener" title="vt.TAG_GRAPHEME on GitHub">pkg/vt/cell.blood ↗</a></div>

```blood sig
pub const TAG_GRAPHEME: u64
```

<div class="ref-item" id="vt-WIDE_HEAD"><a class="ref-name" href="#vt-WIDE_HEAD">vt.WIDE_HEAD</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/cell.blood#L43" target="_blank" rel="noopener" title="vt.WIDE_HEAD on GitHub">pkg/vt/cell.blood ↗</a></div>

```blood sig
pub const WIDE_HEAD: u64
```

<div class="ref-item" id="vt-WIDE_NARROW"><a class="ref-name" href="#vt-WIDE_NARROW">vt.WIDE_NARROW</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/cell.blood#L40" target="_blank" rel="noopener" title="vt.WIDE_NARROW on GitHub">pkg/vt/cell.blood ↗</a></div>

```blood sig
pub const WIDE_NARROW: u64
```

<div class="ref-item" id="vt-WIDE_PRIMARY"><a class="ref-name" href="#vt-WIDE_PRIMARY">vt.WIDE_PRIMARY</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/cell.blood#L41" target="_blank" rel="noopener" title="vt.WIDE_PRIMARY on GitHub">pkg/vt/cell.blood ↗</a></div>

```blood sig
pub const WIDE_PRIMARY: u64
```

<div class="ref-item" id="vt-WIDE_TAIL"><a class="ref-name" href="#vt-WIDE_TAIL">vt.WIDE_TAIL</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/cell.blood#L42" target="_blank" rel="noopener" title="vt.WIDE_TAIL on GitHub">pkg/vt/cell.blood ↗</a></div>

```blood sig
pub const WIDE_TAIL: u64
```


## Trait implementations

<p class="ref-impls"><code id="vt-Eq_for_AbsPoint">Eq for vt.AbsPoint</code> <code id="vt-Eq_for_ActiveScreen">Eq for vt.ActiveScreen</code> <code id="vt-Eq_for_BgSpan">Eq for vt.BgSpan</code> <code id="vt-Eq_for_BidiBase">Eq for vt.BidiBase</code> <code id="vt-Eq_for_BidiDirection">Eq for vt.BidiDirection</code> <code id="vt-Eq_for_Cell">Eq for vt.Cell</code> <code id="vt-Eq_for_CellContent">Eq for vt.CellContent</code> <code id="vt-Eq_for_CellRun">Eq for vt.CellRun</code> <code id="vt-Eq_for_CellWidth">Eq for vt.CellWidth</code> <code id="vt-Eq_for_Charset">Eq for vt.Charset</code> <code id="vt-Eq_for_CharsetSlot">Eq for vt.CharsetSlot</code> <code id="vt-Eq_for_Color">Eq for vt.Color</code> <code id="vt-Eq_for_ColorScheme">Eq for vt.ColorScheme</code> <code id="vt-Eq_for_ColorTarget">Eq for vt.ColorTarget</code> <code id="vt-Eq_for_CompressReport">Eq for vt.CompressReport</code> <code id="vt-Eq_for_Config">Eq for vt.Config</code> <code id="vt-Eq_for_ContentTag">Eq for vt.ContentTag</code> <code id="vt-Eq_for_ContextSignal">Eq for vt.ContextSignal</code> <code id="vt-Eq_for_Cursor">Eq for vt.Cursor</code> <code id="vt-Eq_for_CursorArm">Eq for vt.CursorArm</code> <code id="vt-Eq_for_CursorShape">Eq for vt.CursorShape</code> <code id="vt-Eq_for_CursorSnapshot">Eq for vt.CursorSnapshot</code> <code id="vt-Eq_for_DcIdSplit">Eq for vt.DcIdSplit</code> <code id="vt-Eq_for_DcsHeader">Eq for vt.DcsHeader</code> <code id="vt-Eq_for_DcsKind">Eq for vt.DcsKind</code> <code id="vt-Eq_for_DcsStateSnapshot">Eq for vt.DcsStateSnapshot</code> <code id="vt-Eq_for_DcThreeU64">Eq for vt.DcThreeU64</code> <code id="vt-Eq_for_DcXtgettcapStep">Eq for vt.DcXtgettcapStep</code> <code id="vt-Eq_for_DecrqmStatus">Eq for vt.DecrqmStatus</code> <code id="vt-Eq_for_DirtyState">Eq for vt.DirtyState</code> <code id="vt-Eq_for_EraseKind">Eq for vt.EraseKind</code> <code id="vt-Eq_for_EraseWrap">Eq for vt.EraseWrap</code> <code id="vt-Eq_for_Event">std.Eq for vt.Event</code> <code id="vt-Eq_for_FontOp">Eq for vt.FontOp</code> <code id="vt-Eq_for_GlyphAlignX">Eq for vt.GlyphAlignX</code> <code id="vt-Eq_for_GlyphAlignY">Eq for vt.GlyphAlignY</code> <code id="vt-Eq_for_GlyphClear">Eq for vt.GlyphClear</code> <code id="vt-Eq_for_GlyphCoverage">Eq for vt.GlyphCoverage</code> <code id="vt-Eq_for_GlyphEntry">Eq for vt.GlyphEntry</code> <code id="vt-Eq_for_GlyphFormat">Eq for vt.GlyphFormat</code> <code id="vt-Eq_for_GlyphOutline">Eq for vt.GlyphOutline</code> <code id="vt-Eq_for_GlyphPad">Eq for vt.GlyphPad</code> <code id="vt-Eq_for_GlyphPoint">Eq for vt.GlyphPoint</code> <code id="vt-Eq_for_GlyphReplyMode">Eq for vt.GlyphReplyMode</code> <code id="vt-Eq_for_GlyphResponse">Eq for vt.GlyphResponse</code> <code id="vt-Eq_for_GlyphSizeMode">Eq for vt.GlyphSizeMode</code> <code id="vt-Eq_for_GpGlyfError">Eq for vt.GpGlyfError</code> <code id="vt-Eq_for_GraphemeSpan">Eq for vt.GraphemeSpan</code> <code id="vt-Eq_for_GridSize">Eq for vt.GridSize</code> <code id="vt-Eq_for_HtmlFormatOptions">Eq for vt.HtmlFormatOptions</code> <code id="vt-Eq_for_Hyperlink">Eq for vt.Hyperlink</code> <code id="vt-Eq_for_Iterm2Command">Eq for vt.Iterm2Command</code> <code id="vt-Eq_for_Key">Eq for vt.Key</code> <code id="vt-Eq_for_KeyAction">Eq for vt.KeyAction</code> <code id="vt-Eq_for_KeyEncodeConfig">Eq for vt.KeyEncodeConfig</code> <code id="vt-Eq_for_KeyEvent">Eq for vt.KeyEvent</code> <code id="vt-Eq_for_KeyMods">Eq for vt.KeyMods</code> <code id="vt-Eq_for_KeypadKey">Eq for vt.KeypadKey</code> <code id="vt-Eq_for_KeySide">Eq for vt.KeySide</code> <code id="vt-Eq_for_KgError">Eq for vt.KgError</code> <code id="vt-Eq_for_KittyAction">Eq for vt.KittyAction</code> <code id="vt-Eq_for_KittyAnimState">Eq for vt.KittyAnimState</code> <code id="vt-Eq_for_KittyClipboard">std.Eq for vt.KittyClipboard</code> <code id="vt-Eq_for_KittyColorKey">Eq for vt.KittyColorKey</code> <code id="vt-Eq_for_KittyColorOp">Eq for vt.KittyColorOp</code> <code id="vt-Eq_for_KittyColorSpecial">Eq for vt.KittyColorSpecial</code> <code id="vt-Eq_for_KittyCommand">Eq for vt.KittyCommand</code> <code id="vt-Eq_for_KittyComposition">Eq for vt.KittyComposition</code> <code id="vt-Eq_for_KittyDeleteSpec">Eq for vt.KittyDeleteSpec</code> <code id="vt-Eq_for_KittyDeleteTarget">Eq for vt.KittyDeleteTarget</code> <code id="vt-Eq_for_KittyFeedStep">Eq for vt.KittyFeedStep</code> <code id="vt-Eq_for_KittyFlags">Eq for vt.KittyFlags</code> <code id="vt-Eq_for_KittyFormat">Eq for vt.KittyFormat</code> <code id="vt-Eq_for_KittyKv">Eq for vt.KittyKv</code> <code id="vt-Eq_for_KittyMedium">Eq for vt.KittyMedium</code> <code id="vt-Eq_for_KittyModeOp">Eq for vt.KittyModeOp</code> <code id="vt-Eq_for_KittyNotification">Eq for vt.KittyNotification</code> <code id="vt-Eq_for_KittyNotifUrgency">Eq for vt.KittyNotifUrgency</code> <code id="vt-Eq_for_KittyPlaceholderCell">Eq for vt.KittyPlaceholderCell</code> <code id="vt-Eq_for_KittyPlacement">Eq for vt.KittyPlacement</code> <code id="vt-Eq_for_KittyPlacementAnchor">Eq for vt.KittyPlacementAnchor</code> <code id="vt-Eq_for_KittyQuiet">Eq for vt.KittyQuiet</code> <code id="vt-Eq_for_KittyStack">Eq for vt.KittyStack</code> <code id="vt-Eq_for_KittyTransferError">Eq for vt.KittyTransferError</code> <code id="vt-Eq_for_KittyTransferRequest">Eq for vt.KittyTransferRequest</code> <code id="vt-Eq_for_KittyVirtualRun">Eq for vt.KittyVirtualRun</code> <code id="vt-Eq_for_KuRun">Eq for vt.KuRun</code> <code id="vt-Eq_for_LineSize">Eq for vt.LineSize</code> <code id="vt-Eq_for_LinkCache">Eq for vt.LinkCache</code> <code id="vt-Eq_for_LinkSpan">Eq for vt.LinkSpan</code> <code id="vt-Eq_for_MarkTarget">Eq for vt.MarkTarget</code> <code id="vt-Eq_for_Modes">Eq for vt.Modes</code> <code id="vt-Eq_for_ModifyOtherKeys">Eq for vt.ModifyOtherKeys</code> <code id="vt-Eq_for_MouseAction">Eq for vt.MouseAction</code> <code id="vt-Eq_for_MouseButton">Eq for vt.MouseButton</code> <code id="vt-Eq_for_MouseEncoding">Eq for vt.MouseEncoding</code> <code id="vt-Eq_for_MouseEvent">Eq for vt.MouseEvent</code> <code id="vt-Eq_for_MouseTracking">Eq for vt.MouseTracking</code> <code id="vt-Eq_for_OptionAsAlt">Eq for vt.OptionAsAlt</code> <code id="vt-Eq_for_Osc133ClickEvents">Eq for vt.Osc133ClickEvents</code> <code id="vt-Eq_for_Osc133Meta">Eq for vt.Osc133Meta</code> <code id="vt-Eq_for_Osc133Redraw">Eq for vt.Osc133Redraw</code> <code id="vt-Eq_for_OscExtEvent">std.Eq for vt.OscExtEvent</code> <code id="vt-Eq_for_OscTerminator">Eq for vt.OscTerminator</code> <code id="vt-Eq_for_PackedColor">Eq for vt.PackedColor</code> <code id="vt-Eq_for_PageDecodeError">Eq for vt.PageDecodeError</code> <code id="vt-Eq_for_ParserState">Eq for vt.ParserState</code> <code id="vt-Eq_for_PasteCheck">Eq for vt.PasteCheck</code> <code id="vt-Eq_for_PendingProbe">Eq for vt.PendingProbe</code> <code id="vt-Eq_for_PixelSize">Eq for vt.PixelSize</code> <code id="vt-Eq_for_ProgramState">Eq for vt.ProgramState</code> <code id="vt-Eq_for_ProgramStatus">Eq for vt.ProgramStatus</code> <code id="vt-Eq_for_ProgressState">Eq for vt.ProgressState</code> <code id="vt-Eq_for_PromptEvent">Eq for vt.PromptEvent</code> <code id="vt-Eq_for_PromptMark">Eq for vt.PromptMark</code> <code id="vt-Eq_for_PromptPhase">Eq for vt.PromptPhase</code> <code id="vt-Eq_for_ResizeMap">Eq for vt.ResizeMap</code> <code id="vt-Eq_for_ResizeResult">Eq for vt.ResizeResult</code> <code id="vt-Eq_for_ResizeScrollPolicy">Eq for vt.ResizeScrollPolicy</code> <code id="vt-Eq_for_RfCursorPos">Eq for vt.RfCursorPos</code> <code id="vt-Eq_for_RfLineEnd">Eq for vt.RfLineEnd</code> <code id="vt-Eq_for_RfMapped">Eq for vt.RfMapped</code> <code id="vt-Eq_for_RfPin">Eq for vt.RfPin</code> <code id="vt-Eq_for_Rgb">Eq for vt.Rgb</code> <code id="vt-Eq_for_RowGen">Eq for vt.RowGen</code> <code id="vt-Eq_for_RowId">Eq for vt.RowId</code> <code id="vt-Eq_for_RowKey">Eq for vt.RowKey</code> <code id="vt-Eq_for_RowLoc">Eq for vt.RowLoc</code> <code id="vt-Eq_for_RowMeta">Eq for vt.RowMeta</code> <code id="vt-Eq_for_RowReuse">Eq for vt.RowReuse</code> <code id="vt-Eq_for_RowSnapshot">Eq for vt.RowSnapshot</code> <code id="vt-Eq_for_RunEncoding">Eq for vt.RunEncoding</code> <code id="vt-Eq_for_SavedCursor">Eq for vt.SavedCursor</code> <code id="vt-Eq_for_ScreenAction">Eq for vt.ScreenAction</code> <code id="vt-Eq_for_Scrollback">Eq for vt.Scrollback</code> <code id="vt-Eq_for_ScrollbackStats">Eq for vt.ScrollbackStats</code> <code id="vt-Eq_for_ScrollInfo">Eq for vt.ScrollInfo</code> <code id="vt-Eq_for_ScrollTarget">Eq for vt.ScrollTarget</code> <code id="vt-Eq_for_SearchMatch">Eq for vt.SearchMatch</code> <code id="vt-Eq_for_SearchStep">Eq for vt.SearchStep</code> <code id="vt-Eq_for_Selection">Eq for vt.Selection</code> <code id="vt-Eq_for_SelectionColorOp">Eq for vt.SelectionColorOp</code> <code id="vt-Eq_for_SelectionColorSlot">Eq for vt.SelectionColorSlot</code> <code id="vt-Eq_for_SelectionKind">Eq for vt.SelectionKind</code> <code id="vt-Eq_for_SemanticKind">Eq for vt.SemanticKind</code> <code id="vt-Eq_for_SingleShift">Eq for vt.SingleShift</code> <code id="vt-Eq_for_SixelBgMode">Eq for vt.SixelBgMode</code> <code id="vt-Eq_for_SixelOptions">Eq for vt.SixelOptions</code> <code id="vt-Eq_for_SixelTooLarge">Eq for vt.SixelTooLarge</code> <code id="vt-Eq_for_SnapshotPageChunk">Eq for vt.SnapshotPageChunk</code> <code id="vt-Eq_for_StrCapture">Eq for vt.StrCapture</code> <code id="vt-Eq_for_Style">Eq for vt.Style</code> <code id="vt-Eq_for_SxParams">Eq for vt.SxParams</code> <code id="vt-Eq_for_SxRepeat">Eq for vt.SxRepeat</code> <code id="vt-Eq_for_SxScan">Eq for vt.SxScan</code> <code id="vt-Eq_for_TextHAlign">Eq for vt.TextHAlign</code> <code id="vt-Eq_for_TextSizing">Eq for vt.TextSizing</code> <code id="vt-Eq_for_TextVAlign">Eq for vt.TextVAlign</code> <code id="vt-Eq_for_TmuxCcEvent">std.Eq for vt.TmuxCcEvent</code> <code id="vt-Eq_for_Underline">Eq for vt.Underline</code> <code id="vt-Eq_for_WideHeadProtection">Eq for vt.WideHeadProtection</code> <code id="vt-Hash_for_AbsPoint">Hash for vt.AbsPoint</code> <code id="vt-Hash_for_ActiveScreen">Hash for vt.ActiveScreen</code> <code id="vt-Hash_for_BgSpan">Hash for vt.BgSpan</code> <code id="vt-Hash_for_BidiBase">Hash for vt.BidiBase</code> <code id="vt-Hash_for_BidiDirection">Hash for vt.BidiDirection</code> <code id="vt-Hash_for_Cell">Hash for vt.Cell</code> <code id="vt-Hash_for_CellContent">Hash for vt.CellContent</code> <code id="vt-Hash_for_CellWidth">Hash for vt.CellWidth</code> <code id="vt-Hash_for_Charset">Hash for vt.Charset</code> <code id="vt-Hash_for_CharsetSlot">Hash for vt.CharsetSlot</code> <code id="vt-Hash_for_Color">Hash for vt.Color</code> <code id="vt-Hash_for_ColorScheme">Hash for vt.ColorScheme</code> <code id="vt-Hash_for_ColorTarget">Hash for vt.ColorTarget</code> <code id="vt-Hash_for_Config">Hash for vt.Config</code> <code id="vt-Hash_for_ContentTag">Hash for vt.ContentTag</code> <code id="vt-Hash_for_Cursor">Hash for vt.Cursor</code> <code id="vt-Hash_for_CursorShape">Hash for vt.CursorShape</code> <code id="vt-Hash_for_CursorSnapshot">Hash for vt.CursorSnapshot</code> <code id="vt-Hash_for_DcsHeader">Hash for vt.DcsHeader</code> <code id="vt-Hash_for_DcsKind">Hash for vt.DcsKind</code> <code id="vt-Hash_for_DcsStateSnapshot">Hash for vt.DcsStateSnapshot</code> <code id="vt-Hash_for_DecrqmStatus">Hash for vt.DecrqmStatus</code> <code id="vt-Hash_for_DirtyState">Hash for vt.DirtyState</code> <code id="vt-Hash_for_GlyphAlignX">Hash for vt.GlyphAlignX</code> <code id="vt-Hash_for_GlyphAlignY">Hash for vt.GlyphAlignY</code> <code id="vt-Hash_for_GlyphClear">Hash for vt.GlyphClear</code> <code id="vt-Hash_for_GlyphCoverage">Hash for vt.GlyphCoverage</code> <code id="vt-Hash_for_GlyphFormat">Hash for vt.GlyphFormat</code> <code id="vt-Hash_for_GlyphPad">Hash for vt.GlyphPad</code> <code id="vt-Hash_for_GlyphPoint">Hash for vt.GlyphPoint</code> <code id="vt-Hash_for_GlyphReplyMode">Hash for vt.GlyphReplyMode</code> <code id="vt-Hash_for_GlyphSizeMode">Hash for vt.GlyphSizeMode</code> <code id="vt-Hash_for_GpGlyfError">Hash for vt.GpGlyfError</code> <code id="vt-Hash_for_GridSize">Hash for vt.GridSize</code> <code id="vt-Hash_for_HtmlFormatOptions">Hash for vt.HtmlFormatOptions</code> <code id="vt-Hash_for_Key">Hash for vt.Key</code> <code id="vt-Hash_for_KeyAction">Hash for vt.KeyAction</code> <code id="vt-Hash_for_KeyEncodeConfig">Hash for vt.KeyEncodeConfig</code> <code id="vt-Hash_for_KeyMods">Hash for vt.KeyMods</code> <code id="vt-Hash_for_KeypadKey">Hash for vt.KeypadKey</code> <code id="vt-Hash_for_KeySide">Hash for vt.KeySide</code> <code id="vt-Hash_for_KittyAction">Hash for vt.KittyAction</code> <code id="vt-Hash_for_KittyAnimState">Hash for vt.KittyAnimState</code> <code id="vt-Hash_for_KittyColorKey">Hash for vt.KittyColorKey</code> <code id="vt-Hash_for_KittyColorOp">Hash for vt.KittyColorOp</code> <code id="vt-Hash_for_KittyColorSpecial">Hash for vt.KittyColorSpecial</code> <code id="vt-Hash_for_KittyCommand">Hash for vt.KittyCommand</code> <code id="vt-Hash_for_KittyComposition">Hash for vt.KittyComposition</code> <code id="vt-Hash_for_KittyDeleteSpec">Hash for vt.KittyDeleteSpec</code> <code id="vt-Hash_for_KittyDeleteTarget">Hash for vt.KittyDeleteTarget</code> <code id="vt-Hash_for_KittyFlags">Hash for vt.KittyFlags</code> <code id="vt-Hash_for_KittyFormat">Hash for vt.KittyFormat</code> <code id="vt-Hash_for_KittyMedium">Hash for vt.KittyMedium</code> <code id="vt-Hash_for_KittyModeOp">Hash for vt.KittyModeOp</code> <code id="vt-Hash_for_KittyNotifUrgency">Hash for vt.KittyNotifUrgency</code> <code id="vt-Hash_for_KittyPlaceholderCell">Hash for vt.KittyPlaceholderCell</code> <code id="vt-Hash_for_KittyPlacement">Hash for vt.KittyPlacement</code> <code id="vt-Hash_for_KittyPlacementAnchor">Hash for vt.KittyPlacementAnchor</code> <code id="vt-Hash_for_KittyQuiet">Hash for vt.KittyQuiet</code> <code id="vt-Hash_for_KittyStack">Hash for vt.KittyStack</code> <code id="vt-Hash_for_KittyTransferError">Hash for vt.KittyTransferError</code> <code id="vt-Hash_for_KittyVirtualRun">Hash for vt.KittyVirtualRun</code> <code id="vt-Hash_for_LineSize">Hash for vt.LineSize</code> <code id="vt-Hash_for_LinkCache">Hash for vt.LinkCache</code> <code id="vt-Hash_for_MarkTarget">Hash for vt.MarkTarget</code> <code id="vt-Hash_for_Modes">Hash for vt.Modes</code> <code id="vt-Hash_for_ModifyOtherKeys">Hash for vt.ModifyOtherKeys</code> <code id="vt-Hash_for_MouseAction">Hash for vt.MouseAction</code> <code id="vt-Hash_for_MouseButton">Hash for vt.MouseButton</code> <code id="vt-Hash_for_MouseEncoding">Hash for vt.MouseEncoding</code> <code id="vt-Hash_for_MouseEvent">Hash for vt.MouseEvent</code> <code id="vt-Hash_for_MouseTracking">Hash for vt.MouseTracking</code> <code id="vt-Hash_for_OptionAsAlt">Hash for vt.OptionAsAlt</code> <code id="vt-Hash_for_Osc133ClickEvents">Hash for vt.Osc133ClickEvents</code> <code id="vt-Hash_for_Osc133Redraw">Hash for vt.Osc133Redraw</code> <code id="vt-Hash_for_OscTerminator">Hash for vt.OscTerminator</code> <code id="vt-Hash_for_PackedColor">Hash for vt.PackedColor</code> <code id="vt-Hash_for_ParserState">Hash for vt.ParserState</code> <code id="vt-Hash_for_PasteCheck">Hash for vt.PasteCheck</code> <code id="vt-Hash_for_PixelSize">Hash for vt.PixelSize</code> <code id="vt-Hash_for_ProgramState">Hash for vt.ProgramState</code> <code id="vt-Hash_for_ProgressState">Hash for vt.ProgressState</code> <code id="vt-Hash_for_PromptEvent">Hash for vt.PromptEvent</code> <code id="vt-Hash_for_PromptMark">Hash for vt.PromptMark</code> <code id="vt-Hash_for_PromptPhase">Hash for vt.PromptPhase</code> <code id="vt-Hash_for_Rgb">Hash for vt.Rgb</code> <code id="vt-Hash_for_RowGen">Hash for vt.RowGen</code> <code id="vt-Hash_for_RowId">Hash for vt.RowId</code> <code id="vt-Hash_for_RowKey">Hash for vt.RowKey</code> <code id="vt-Hash_for_SavedCursor">Hash for vt.SavedCursor</code> <code id="vt-Hash_for_ScreenAction">Hash for vt.ScreenAction</code> <code id="vt-Hash_for_Scrollback">Hash for vt.Scrollback</code> <code id="vt-Hash_for_ScrollInfo">Hash for vt.ScrollInfo</code> <code id="vt-Hash_for_ScrollTarget">Hash for vt.ScrollTarget</code> <code id="vt-Hash_for_SearchMatch">Hash for vt.SearchMatch</code> <code id="vt-Hash_for_SearchStep">Hash for vt.SearchStep</code> <code id="vt-Hash_for_Selection">Hash for vt.Selection</code> <code id="vt-Hash_for_SelectionColorOp">Hash for vt.SelectionColorOp</code> <code id="vt-Hash_for_SelectionColorSlot">Hash for vt.SelectionColorSlot</code> <code id="vt-Hash_for_SelectionKind">Hash for vt.SelectionKind</code> <code id="vt-Hash_for_SemanticKind">Hash for vt.SemanticKind</code> <code id="vt-Hash_for_SingleShift">Hash for vt.SingleShift</code> <code id="vt-Hash_for_Style">Hash for vt.Style</code> <code id="vt-Hash_for_TextHAlign">Hash for vt.TextHAlign</code> <code id="vt-Hash_for_TextVAlign">Hash for vt.TextVAlign</code> <code id="vt-Hash_for_Underline">Hash for vt.Underline</code> <code id="vt-Show_for_AbsPoint">Show for vt.AbsPoint</code> <code id="vt-Show_for_ActiveScreen">Show for vt.ActiveScreen</code> <code id="vt-Show_for_BgSpan">Show for vt.BgSpan</code> <code id="vt-Show_for_BidiBase">Show for vt.BidiBase</code> <code id="vt-Show_for_BidiDirection">Show for vt.BidiDirection</code> <code id="vt-Show_for_Cell">Show for vt.Cell</code> <code id="vt-Show_for_CellContent">Show for vt.CellContent</code> <code id="vt-Show_for_CellRun">Show for vt.CellRun</code> <code id="vt-Show_for_CellWidth">Show for vt.CellWidth</code> <code id="vt-Show_for_Charset">Show for vt.Charset</code> <code id="vt-Show_for_CharsetSlot">Show for vt.CharsetSlot</code> <code id="vt-Show_for_Color">Show for vt.Color</code> <code id="vt-Show_for_ColorScheme">Show for vt.ColorScheme</code> <code id="vt-Show_for_ColorTarget">Show for vt.ColorTarget</code> <code id="vt-Show_for_CompressReport">Show for vt.CompressReport</code> <code id="vt-Show_for_Config">Show for vt.Config</code> <code id="vt-Show_for_ContentTag">Show for vt.ContentTag</code> <code id="vt-Show_for_ContextSignal">Show for vt.ContextSignal</code> <code id="vt-Show_for_Cursor">Show for vt.Cursor</code> <code id="vt-Show_for_CursorShape">Show for vt.CursorShape</code> <code id="vt-Show_for_CursorSnapshot">Show for vt.CursorSnapshot</code> <code id="vt-Show_for_DcsHeader">Show for vt.DcsHeader</code> <code id="vt-Show_for_DcsKind">Show for vt.DcsKind</code> <code id="vt-Show_for_DcsStateSnapshot">Show for vt.DcsStateSnapshot</code> <code id="vt-Show_for_DecrqmStatus">Show for vt.DecrqmStatus</code> <code id="vt-Show_for_DirtyState">Show for vt.DirtyState</code> <code id="vt-Show_for_Event">std.Show for vt.Event</code> <code id="vt-Show_for_FontOp">Show for vt.FontOp</code> <code id="vt-Show_for_GlyphAlignX">Show for vt.GlyphAlignX</code> <code id="vt-Show_for_GlyphAlignY">Show for vt.GlyphAlignY</code> <code id="vt-Show_for_GlyphClear">Show for vt.GlyphClear</code> <code id="vt-Show_for_GlyphCoverage">Show for vt.GlyphCoverage</code> <code id="vt-Show_for_GlyphEntry">Show for vt.GlyphEntry</code> <code id="vt-Show_for_GlyphFormat">Show for vt.GlyphFormat</code> <code id="vt-Show_for_GlyphOutline">Show for vt.GlyphOutline</code> <code id="vt-Show_for_GlyphPad">Show for vt.GlyphPad</code> <code id="vt-Show_for_GlyphPoint">Show for vt.GlyphPoint</code> <code id="vt-Show_for_GlyphReplyMode">Show for vt.GlyphReplyMode</code> <code id="vt-Show_for_GlyphResponse">Show for vt.GlyphResponse</code> <code id="vt-Show_for_GlyphSizeMode">Show for vt.GlyphSizeMode</code> <code id="vt-Show_for_GpGlyfError">Show for vt.GpGlyfError</code> <code id="vt-Show_for_GridSize">Show for vt.GridSize</code> <code id="vt-Show_for_HtmlFormatOptions">Show for vt.HtmlFormatOptions</code> <code id="vt-Show_for_Iterm2Command">Show for vt.Iterm2Command</code> <code id="vt-Show_for_Key">Show for vt.Key</code> <code id="vt-Show_for_KeyAction">Show for vt.KeyAction</code> <code id="vt-Show_for_KeyEncodeConfig">Show for vt.KeyEncodeConfig</code> <code id="vt-Show_for_KeyEvent">Show for vt.KeyEvent</code> <code id="vt-Show_for_KeyMods">Show for vt.KeyMods</code> <code id="vt-Show_for_KeypadKey">Show for vt.KeypadKey</code> <code id="vt-Show_for_KeySide">Show for vt.KeySide</code> <code id="vt-Show_for_KgError">Show for vt.KgError</code> <code id="vt-Show_for_KittyAction">Show for vt.KittyAction</code> <code id="vt-Show_for_KittyAnimState">Show for vt.KittyAnimState</code> <code id="vt-Show_for_KittyClipboard">std.Show for vt.KittyClipboard</code> <code id="vt-Show_for_KittyColorKey">Show for vt.KittyColorKey</code> <code id="vt-Show_for_KittyColorOp">Show for vt.KittyColorOp</code> <code id="vt-Show_for_KittyColorSpecial">Show for vt.KittyColorSpecial</code> <code id="vt-Show_for_KittyCommand">Show for vt.KittyCommand</code> <code id="vt-Show_for_KittyComposition">Show for vt.KittyComposition</code> <code id="vt-Show_for_KittyDeleteSpec">Show for vt.KittyDeleteSpec</code> <code id="vt-Show_for_KittyDeleteTarget">Show for vt.KittyDeleteTarget</code> <code id="vt-Show_for_KittyFeedStep">Show for vt.KittyFeedStep</code> <code id="vt-Show_for_KittyFlags">Show for vt.KittyFlags</code> <code id="vt-Show_for_KittyFormat">Show for vt.KittyFormat</code> <code id="vt-Show_for_KittyKv">Show for vt.KittyKv</code> <code id="vt-Show_for_KittyMedium">Show for vt.KittyMedium</code> <code id="vt-Show_for_KittyModeOp">Show for vt.KittyModeOp</code> <code id="vt-Show_for_KittyNotification">Show for vt.KittyNotification</code> <code id="vt-Show_for_KittyNotifUrgency">Show for vt.KittyNotifUrgency</code> <code id="vt-Show_for_KittyPlaceholderCell">Show for vt.KittyPlaceholderCell</code> <code id="vt-Show_for_KittyPlacement">Show for vt.KittyPlacement</code> <code id="vt-Show_for_KittyPlacementAnchor">Show for vt.KittyPlacementAnchor</code> <code id="vt-Show_for_KittyQuiet">Show for vt.KittyQuiet</code> <code id="vt-Show_for_KittyTransferError">Show for vt.KittyTransferError</code> <code id="vt-Show_for_KittyTransferRequest">Show for vt.KittyTransferRequest</code> <code id="vt-Show_for_KittyVirtualRun">Show for vt.KittyVirtualRun</code> <code id="vt-Show_for_LineSize">Show for vt.LineSize</code> <code id="vt-Show_for_LinkCache">Show for vt.LinkCache</code> <code id="vt-Show_for_LinkSpan">Show for vt.LinkSpan</code> <code id="vt-Show_for_MarkTarget">Show for vt.MarkTarget</code> <code id="vt-Show_for_Modes">Show for vt.Modes</code> <code id="vt-Show_for_ModifyOtherKeys">Show for vt.ModifyOtherKeys</code> <code id="vt-Show_for_MouseAction">Show for vt.MouseAction</code> <code id="vt-Show_for_MouseButton">Show for vt.MouseButton</code> <code id="vt-Show_for_MouseEncoding">Show for vt.MouseEncoding</code> <code id="vt-Show_for_MouseEvent">Show for vt.MouseEvent</code> <code id="vt-Show_for_MouseTracking">Show for vt.MouseTracking</code> <code id="vt-Show_for_OptionAsAlt">Show for vt.OptionAsAlt</code> <code id="vt-Show_for_Osc133ClickEvents">Show for vt.Osc133ClickEvents</code> <code id="vt-Show_for_Osc133Meta">Show for vt.Osc133Meta</code> <code id="vt-Show_for_Osc133Redraw">Show for vt.Osc133Redraw</code> <code id="vt-Show_for_OscExtEvent">std.Show for vt.OscExtEvent</code> <code id="vt-Show_for_OscTerminator">Show for vt.OscTerminator</code> <code id="vt-Show_for_PackedColor">Show for vt.PackedColor</code> <code id="vt-Show_for_PageDecodeError">Show for vt.PageDecodeError</code> <code id="vt-Show_for_ParserState">Show for vt.ParserState</code> <code id="vt-Show_for_PasteCheck">Show for vt.PasteCheck</code> <code id="vt-Show_for_PixelSize">Show for vt.PixelSize</code> <code id="vt-Show_for_ProgramState">Show for vt.ProgramState</code> <code id="vt-Show_for_ProgramStatus">Show for vt.ProgramStatus</code> <code id="vt-Show_for_ProgressState">Show for vt.ProgressState</code> <code id="vt-Show_for_PromptEvent">Show for vt.PromptEvent</code> <code id="vt-Show_for_PromptMark">Show for vt.PromptMark</code> <code id="vt-Show_for_PromptPhase">Show for vt.PromptPhase</code> <code id="vt-Show_for_Rgb">Show for vt.Rgb</code> <code id="vt-Show_for_RowGen">Show for vt.RowGen</code> <code id="vt-Show_for_RowId">Show for vt.RowId</code> <code id="vt-Show_for_RowKey">Show for vt.RowKey</code> <code id="vt-Show_for_RowSnapshot">Show for vt.RowSnapshot</code> <code id="vt-Show_for_SavedCursor">Show for vt.SavedCursor</code> <code id="vt-Show_for_ScreenAction">Show for vt.ScreenAction</code> <code id="vt-Show_for_Scrollback">Show for vt.Scrollback</code> <code id="vt-Show_for_ScrollbackStats">Show for vt.ScrollbackStats</code> <code id="vt-Show_for_ScrollInfo">Show for vt.ScrollInfo</code> <code id="vt-Show_for_ScrollTarget">Show for vt.ScrollTarget</code> <code id="vt-Show_for_SearchMatch">Show for vt.SearchMatch</code> <code id="vt-Show_for_SearchStep">Show for vt.SearchStep</code> <code id="vt-Show_for_Selection">Show for vt.Selection</code> <code id="vt-Show_for_SelectionColorOp">Show for vt.SelectionColorOp</code> <code id="vt-Show_for_SelectionColorSlot">Show for vt.SelectionColorSlot</code> <code id="vt-Show_for_SelectionKind">Show for vt.SelectionKind</code> <code id="vt-Show_for_SemanticKind">Show for vt.SemanticKind</code> <code id="vt-Show_for_SingleShift">Show for vt.SingleShift</code> <code id="vt-Show_for_SixelBgMode">Show for vt.SixelBgMode</code> <code id="vt-Show_for_SixelOptions">Show for vt.SixelOptions</code> <code id="vt-Show_for_SixelTooLarge">Show for vt.SixelTooLarge</code> <code id="vt-Show_for_Style">Show for vt.Style</code> <code id="vt-Show_for_TextHAlign">Show for vt.TextHAlign</code> <code id="vt-Show_for_TextSizing">Show for vt.TextSizing</code> <code id="vt-Show_for_TextVAlign">Show for vt.TextVAlign</code> <code id="vt-Show_for_TmuxCcEvent">std.Show for vt.TmuxCcEvent</code> <code id="vt-Show_for_Underline">Show for vt.Underline</code></p>


## Files

| File | Items |
|---|---|
| [pkg/vt/cell.blood](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/cell.blood) | 68 |
| [pkg/vt/encode.blood](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/encode.blood) | 24 |
| [pkg/vt/feed.blood](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/feed.blood) | 0 |
| [pkg/vt/format.blood](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/format.blood) | 3 |
| [pkg/vt/format/html.blood](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/format/html.blood) | 7 |
| [pkg/vt/kitty/graphics.blood](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/kitty/graphics.blood) | 48 |
| [pkg/vt/kitty/unicode.blood](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/kitty/unicode.blood) | 6 |
| [pkg/vt/modes.blood](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/modes.blood) | 44 |
| [pkg/vt/ops.blood](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/ops.blood) | 2 |
| [pkg/vt/page.blood](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/page.blood) | 42 |
| [pkg/vt/page/compress.blood](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/page/compress.blood) | 11 |
| [pkg/vt/page/pool.blood](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/page/pool.blood) | 26 |
| [pkg/vt/parser.blood](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/parser.blood) | 24 |
| [pkg/vt/protocol/bidi.blood](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/protocol/bidi.blood) | 12 |
| [pkg/vt/protocol/dcs.blood](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/protocol/dcs.blood) | 11 |
| [pkg/vt/protocol/glyph.blood](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/protocol/glyph.blood) | 31 |
| [pkg/vt/protocol/marks.blood](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/protocol/marks.blood) | 17 |
| [pkg/vt/protocol/osc_ext.blood](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/protocol/osc_ext.blood) | 37 |
| [pkg/vt/protocol/sixel.blood](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/protocol/sixel.blood) | 14 |
| [pkg/vt/screen.blood](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/screen.blood) | 36 |
| [pkg/vt/screen/line_size.blood](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/screen/line_size.blood) | 10 |
| [pkg/vt/screen/reflow.blood](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/screen/reflow.blood) | 2 |
| [pkg/vt/screen/search.blood](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/screen/search.blood) | 7 |
| [pkg/vt/screen/select.blood](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/screen/select.blood) | 10 |
| [pkg/vt/snapshot.blood](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/snapshot.blood) | 10 |
| [pkg/vt/style.blood](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/style.blood) | 62 |
| [pkg/vt/terminal.blood](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/vt/terminal.blood) | 107 |
