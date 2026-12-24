---
title: terminal
description: Terminal screens, input decoding and drawing, under `tui`. 365 public items.
---

```sh
blood pkg add terminal
```

This page has the README from [pkg/terminal](https://github.com/anomalyco/blood/tree/v0.0.21/pkg/terminal) at v0.0.21, then [every public item](#api). Its code samples are upstream's and weren't compiled for this site.

Terminal cell model, diff frame encoder, streaming input decoder, and synchronous host layer (`namespace terminal`; depends on `ansi` and `ui.tokens`). On macOS and Linux, host wait/wake/winsize live in `std/rt/term_exit/host.blood` and abnormal-exit cleanup lives in `std/rt/term_exit/` (zero POSIX C); on Windows, `win_console.blood` calls `kernel32` directly and pairs with `std/rt/term_exit/win_exit.blood` for abnormal-exit cleanup (zero Windows C).

## Key files

- `cell.blood`, `grid.blood`, `draw.blood`, `subcell.blood` — packed two-lane 16-byte cell grid, scissor-clipped drawing, and sub-cell glyphs
- `encode.blood`, `scroll.blood`, `screen.blood` — damaged-row diff encoder, scroll-band detection, and persistent `Screen`
- `color_caps.blood`, `sanitize.blood` — capability probing/fallback, root ground and palette policy, and escape-sequence sanitizer
- `input.blood`, `input/` (`escape.blood`, `replies.blood`, `stream.blood`) — streaming input decoder for Kitty keyboard, CSI/SS3, mouse, bracketed paste, and replies
- `host.blood`, `wake.blood`, `win_console.blood` — synchronous `Host` wait/present edge, cross-thread wake pipe, and Win32 Console backend
- [`AGENTS.md`](https://github.com/anomalyco/blood/blob/v0.0.21/pkg/terminal/AGENTS.md) — package working notes and host-mode invariants
- `*_tests.blood` — unit and conformance tests

## Check & test

```sh
blood check pkg/terminal/
blood test pkg/terminal/
```

## API

Generated with `blood map` and `blood show` from blood 0.0.21. Parameters borrow unless the signature says `mut` or `move`.

| File | Items |
|---|---|
| [pkg/terminal/cell.blood](#pkg-terminal-cell-blood) | 67 |
| [pkg/terminal/color_caps.blood](#pkg-terminal-color-caps-blood) | 29 |
| [pkg/terminal/draw.blood](#pkg-terminal-draw-blood) | 16 |
| [pkg/terminal/encode.blood](#pkg-terminal-encode-blood) | 26 |
| [pkg/terminal/grid.blood](#pkg-terminal-grid-blood) | 37 |
| [pkg/terminal/host.blood](#pkg-terminal-host-blood) | 63 |
| [pkg/terminal/input.blood](#pkg-terminal-input-blood) | 42 |
| [pkg/terminal/input/escape.blood](#pkg-terminal-input-escape-blood) | 4 |
| [pkg/terminal/input/replies.blood](#pkg-terminal-input-replies-blood) | 0 |
| [pkg/terminal/input/stream.blood](#pkg-terminal-input-stream-blood) | 11 |
| [pkg/terminal/sanitize.blood](#pkg-terminal-sanitize-blood) | 6 |
| [pkg/terminal/screen.blood](#pkg-terminal-screen-blood) | 19 |
| [pkg/terminal/subcell.blood](#pkg-terminal-subcell-blood) | 16 |
| [pkg/terminal/wake.blood](#pkg-terminal-wake-blood) | 17 |
| [pkg/terminal/win_console.blood](#pkg-terminal-win-console-blood) | 12 |

## pkg/terminal/cell.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="terminal-Attr"><a class="ref-name" href="#terminal-Attr">terminal.Attr</a></div>

```blood sig
pub struct Attr { bits: u16 }
```

SGR text attribute bitflags stored in bits `32..48` of cell lane `a`.

<div class="ref-item" id="terminal-BorderGlyphs"><a class="ref-name" href="#terminal-BorderGlyphs">terminal.BorderGlyphs</a></div>

```blood sig
pub struct BorderGlyphs { top_left: u32, top_right: u32, bottom_left: u32, bottom_right: u32, horizontal: u32, vertical: u32, tee_left: u32, tee_right: u32, tee_top: u32, tee_bottom: u32, cross: u32 }
```

Unicode box-drawing scalars (`U+2500..U+2570`) for a `Border` variant, including tees and cross.

<div class="ref-item" id="terminal-Cell"><a class="ref-name" href="#terminal-Cell">terminal.Cell</a></div>

```blood sig
pub struct Cell { a: u64, b: u64 }
```

Unpacked two-lane 16-byte cell value (`a = glyph|attr|width|flags`, `b = fg|bg`).

<div class="ref-item" id="terminal-GraphemePool"><a class="ref-name" href="#terminal-GraphemePool">terminal.GraphemePool</a></div>

```blood sig
pub struct GraphemePool { bytes: buf<u8>, spans: buf<u64>, hashes: buf<u64>, slots: buf<u32>, compact_spans: u64, compact_bytes: u64 }
```

Per-grid intern pool for multi-scalar extended grapheme clusters (`spans[i] = off<<32 | len`,
`slots` open-addressed power-of-two table storing `entry_index + 1` and `0` for empty).

<div class="ref-item" id="terminal-Grid"><a class="ref-name" href="#terminal-Grid">terminal.Grid</a></div>

```blood sig
pub struct Grid { cols: u64, rows: u64, front_a: buf<u64>, front_b: buf<u64>, next_a: buf<u64>, next_b: buf<u64>, row_damage: buf<u64>, generation: u64, painted: buf<u64>, front_hashes: buf<u64>, clip: ui.tokens.Area, clips: buf<ui.tokens.Area>, clip_depth: u64, pool: GraphemePool, cursor_col: u64, cursor_row: u64, cursor_visible: bool, glyphs: Glyphs, width_method: ui.tokens.WidthMethod, links: std.Vec<str>, .. }
```

Double-buffered terminal cell grid with SoA `u64` lanes, retained `next` buffer, per-row
damage bitset, pre-allocated scissor clip stack, and shared multi-scalar `GraphemePool`.

- `glyphs: Glyphs`: What sub-cell glyphs `put_octant` and its kin may draw (the runner's environment).
- `width_method: ui.tokens.WidthMethod`: Active grapheme-cluster width model (derived from terminal identity and DEC mode 2027).
- `links: std.Vec<str>`: The URLs cells link to (OSC 8), by slot. A URL keeps its slot from frame to frame, so two equal cells always link to the same place.

<div class="ref-item" id="terminal-Style"><a class="ref-name" href="#terminal-Style">terminal.Style</a></div>

```blood sig
pub struct Style { fg: Color, bg: Color, attr: Attr }
```

Foreground, background, and attribute bundle passed to drawing operations.

<p class="ref-kind">Enums</p>

<div class="ref-item" id="terminal-Border"><a class="ref-name" href="#terminal-Border">terminal.Border</a></div>

```blood sig
pub enum Border { Single, Rounded, Double, Thick }
```

Box-drawing line weight and corner style.

<div class="ref-item" id="terminal-Color"><a class="ref-name" href="#terminal-Color">terminal.Color</a></div>

```blood sig
pub enum Color { Default, Ansi { idx: u8 }, Palette { idx: u8 }, Rgb { r: u8, g: u8, b: u8 } }
```

Terminal cell color: default, 16-color ANSI, 256-color palette, or 24-bit truecolor RGB.

<p class="ref-kind">Constants</p>

<div class="ref-item" id="terminal-ANSI_BLACK"><a class="ref-name" href="#terminal-ANSI_BLACK">terminal.ANSI_BLACK</a></div>

```blood sig
pub const ANSI_BLACK: u8
```

<div class="ref-item" id="terminal-ANSI_BLUE"><a class="ref-name" href="#terminal-ANSI_BLUE">terminal.ANSI_BLUE</a></div>

```blood sig
pub const ANSI_BLUE: u8
```

<div class="ref-item" id="terminal-ANSI_BRIGHT_BLACK"><a class="ref-name" href="#terminal-ANSI_BRIGHT_BLACK">terminal.ANSI_BRIGHT_BLACK</a></div>

```blood sig
pub const ANSI_BRIGHT_BLACK: u8
```

<div class="ref-item" id="terminal-ANSI_BRIGHT_BLUE"><a class="ref-name" href="#terminal-ANSI_BRIGHT_BLUE">terminal.ANSI_BRIGHT_BLUE</a></div>

```blood sig
pub const ANSI_BRIGHT_BLUE: u8
```

<div class="ref-item" id="terminal-ANSI_BRIGHT_CYAN"><a class="ref-name" href="#terminal-ANSI_BRIGHT_CYAN">terminal.ANSI_BRIGHT_CYAN</a></div>

```blood sig
pub const ANSI_BRIGHT_CYAN: u8
```

<div class="ref-item" id="terminal-ANSI_BRIGHT_GREEN"><a class="ref-name" href="#terminal-ANSI_BRIGHT_GREEN">terminal.ANSI_BRIGHT_GREEN</a></div>

```blood sig
pub const ANSI_BRIGHT_GREEN: u8
```

<div class="ref-item" id="terminal-ANSI_BRIGHT_MAGENTA"><a class="ref-name" href="#terminal-ANSI_BRIGHT_MAGENTA">terminal.ANSI_BRIGHT_MAGENTA</a></div>

```blood sig
pub const ANSI_BRIGHT_MAGENTA: u8
```

<div class="ref-item" id="terminal-ANSI_BRIGHT_RED"><a class="ref-name" href="#terminal-ANSI_BRIGHT_RED">terminal.ANSI_BRIGHT_RED</a></div>

```blood sig
pub const ANSI_BRIGHT_RED: u8
```

<div class="ref-item" id="terminal-ANSI_BRIGHT_WHITE"><a class="ref-name" href="#terminal-ANSI_BRIGHT_WHITE">terminal.ANSI_BRIGHT_WHITE</a></div>

```blood sig
pub const ANSI_BRIGHT_WHITE: u8
```

<div class="ref-item" id="terminal-ANSI_BRIGHT_YELLOW"><a class="ref-name" href="#terminal-ANSI_BRIGHT_YELLOW">terminal.ANSI_BRIGHT_YELLOW</a></div>

```blood sig
pub const ANSI_BRIGHT_YELLOW: u8
```

<div class="ref-item" id="terminal-ANSI_CYAN"><a class="ref-name" href="#terminal-ANSI_CYAN">terminal.ANSI_CYAN</a></div>

```blood sig
pub const ANSI_CYAN: u8
```

<div class="ref-item" id="terminal-ANSI_GREEN"><a class="ref-name" href="#terminal-ANSI_GREEN">terminal.ANSI_GREEN</a></div>

```blood sig
pub const ANSI_GREEN: u8
```

<div class="ref-item" id="terminal-ANSI_MAGENTA"><a class="ref-name" href="#terminal-ANSI_MAGENTA">terminal.ANSI_MAGENTA</a></div>

```blood sig
pub const ANSI_MAGENTA: u8
```

<div class="ref-item" id="terminal-ANSI_RED"><a class="ref-name" href="#terminal-ANSI_RED">terminal.ANSI_RED</a></div>

```blood sig
pub const ANSI_RED: u8
```

<div class="ref-item" id="terminal-ANSI_WHITE"><a class="ref-name" href="#terminal-ANSI_WHITE">terminal.ANSI_WHITE</a></div>

```blood sig
pub const ANSI_WHITE: u8
```

<div class="ref-item" id="terminal-ANSI_YELLOW"><a class="ref-name" href="#terminal-ANSI_YELLOW">terminal.ANSI_YELLOW</a></div>

```blood sig
pub const ANSI_YELLOW: u8
```

<div class="ref-item" id="terminal-ATTR_BOLD"><a class="ref-name" href="#terminal-ATTR_BOLD">terminal.ATTR_BOLD</a></div>

```blood sig
pub const ATTR_BOLD: Attr
```

<div class="ref-item" id="terminal-ATTR_DIM"><a class="ref-name" href="#terminal-ATTR_DIM">terminal.ATTR_DIM</a></div>

```blood sig
pub const ATTR_DIM: Attr
```

<div class="ref-item" id="terminal-ATTR_ITALIC"><a class="ref-name" href="#terminal-ATTR_ITALIC">terminal.ATTR_ITALIC</a></div>

```blood sig
pub const ATTR_ITALIC: Attr
```

<div class="ref-item" id="terminal-ATTR_NONE"><a class="ref-name" href="#terminal-ATTR_NONE">terminal.ATTR_NONE</a></div>

```blood sig
pub const ATTR_NONE: Attr
```

<div class="ref-item" id="terminal-ATTR_REVERSE"><a class="ref-name" href="#terminal-ATTR_REVERSE">terminal.ATTR_REVERSE</a></div>

```blood sig
pub const ATTR_REVERSE: Attr
```

<div class="ref-item" id="terminal-ATTR_STRIKE"><a class="ref-name" href="#terminal-ATTR_STRIKE">terminal.ATTR_STRIKE</a></div>

```blood sig
pub const ATTR_STRIKE: Attr
```

<div class="ref-item" id="terminal-ATTR_UNDERCURL"><a class="ref-name" href="#terminal-ATTR_UNDERCURL">terminal.ATTR_UNDERCURL</a></div>

```blood sig
pub const ATTR_UNDERCURL: Attr
```

A curly underline (SGR `4:3`), for diagnostics.

<div class="ref-item" id="terminal-ATTR_UNDERLINE"><a class="ref-name" href="#terminal-ATTR_UNDERLINE">terminal.ATTR_UNDERLINE</a></div>

```blood sig
pub const ATTR_UNDERLINE: Attr
```

<div class="ref-item" id="terminal-BLANK_A"><a class="ref-name" href="#terminal-BLANK_A">terminal.BLANK_A</a></div>

```blood sig
pub const BLANK_A: u64
```

Packed `a` word of a default blank cell (`' '`, no attrs, width 1, flags 0).

<div class="ref-item" id="terminal-BLANK_B"><a class="ref-name" href="#terminal-BLANK_B">terminal.BLANK_B</a></div>

```blood sig
pub const BLANK_B: u64
```

Packed `b` word of a default blank cell (`Color.Default` fg and bg).

<p class="ref-kind">Functions</p>

<div class="ref-item" id="terminal-ansi"><a class="ref-name" href="#terminal-ansi">terminal.ansi</a></div>

```blood sig
pub fn ansi(idx: u8) -> Color
```

<div class="ref-item" id="terminal-attr_has"><a class="ref-name" href="#terminal-attr_has">terminal.attr_has</a></div>

```blood sig
pub fn attr_has(a: Attr, flag: Attr) -> bool
```

<div class="ref-item" id="terminal-attr_with"><a class="ref-name" href="#terminal-attr_with">terminal.attr_with</a></div>

```blood sig
pub fn attr_with(a: Attr, flag: Attr) -> Attr
```

<div class="ref-item" id="terminal-attr_without"><a class="ref-name" href="#terminal-attr_without">terminal.attr_without</a></div>

```blood sig
pub fn attr_without(a: Attr, flag: Attr) -> Attr
```

<div class="ref-item" id="terminal-blank_cell"><a class="ref-name" href="#terminal-blank_cell">terminal.blank_cell</a></div>

```blood sig
pub fn blank_cell() -> Cell
```

<div class="ref-item" id="terminal-border_glyphs"><a class="ref-name" href="#terminal-border_glyphs">terminal.border_glyphs</a></div>

```blood sig
pub fn border_glyphs(b: Border) -> BorderGlyphs
```

Unicode box-drawing code points for `Single`, `Rounded`, `Double`, and `Thick` borders.

<div class="ref-item" id="terminal-default_style"><a class="ref-name" href="#terminal-default_style">terminal.default_style</a></div>

```blood sig
pub fn default_style() -> Style
```

<div class="ref-item" id="terminal-hex_color"><a class="ref-name" href="#terminal-hex_color">terminal.hex_color</a></div>

```blood sig
pub fn hex_color(rgb24: u32) -> Color
```

<div class="ref-item" id="terminal-is_pooled_glyph"><a class="ref-name" href="#terminal-is_pooled_glyph">terminal.is_pooled_glyph</a></div>

```blood sig
pub fn is_pooled_glyph(glyph: u32) -> bool
```

<div class="ref-item" id="terminal-pack_cell_a"><a class="ref-name" href="#terminal-pack_cell_a">terminal.pack_cell_a</a></div>

```blood sig
pub fn pack_cell_a(glyph: u32, attr: Attr, width: u8) -> u64
```

Packs cell lane `a` (`glyph:u32 | attr:u16 | width:2 | flags:14`) with `flags = 0`.
Clamps `width` to `0..=2` so reserved sentinel width `3` cannot be encoded and widths `>= 4`
do not wrap to `0` (continuation).

<div class="ref-item" id="terminal-pack_cell_a_flags"><a class="ref-name" href="#terminal-pack_cell_a_flags">terminal.pack_cell_a_flags</a></div>

```blood sig
pub fn pack_cell_a_flags(glyph: u32, attr: Attr, width: u8, flags: u16) -> u64
```

Packs cell lane `a` including explicit 14-bit `flags`.

<div class="ref-item" id="terminal-pack_cell_b"><a class="ref-name" href="#terminal-pack_cell_b">terminal.pack_cell_b</a></div>

```blood sig
pub fn pack_cell_b(fg: Color, bg: Color) -> u64
```

Packs cell lane `b` (`fg:u32` in low 32 bits, `bg:u32` in high 32 bits).

<div class="ref-item" id="terminal-pack_color"><a class="ref-name" href="#terminal-pack_color">terminal.pack_color</a></div>

```blood sig
pub fn pack_color(c: Color) -> u32
```

Packs `Color` into 32 bits (`tag:8 << 24 | payload:24`); `Color.Default` packs to `0`.

<div class="ref-item" id="terminal-palette"><a class="ref-name" href="#terminal-palette">terminal.palette</a></div>

```blood sig
pub fn palette(idx: u8) -> Color
```

<div class="ref-item" id="terminal-pooled_glyph_index"><a class="ref-name" href="#terminal-pooled_glyph_index">terminal.pooled_glyph_index</a></div>

```blood sig
pub fn pooled_glyph_index(glyph: u32) -> u32
```

<div class="ref-item" id="terminal-rect"><a class="ref-name" href="#terminal-rect">terminal.rect</a></div>

```blood sig
pub fn rect(x: u64, y: u64, w: u64, h: u64) -> ui.tokens.Area
```

A rectangle of cells (`ui.scene.Area`, `x..x + w` and `y..y + h`); `rect` is its
constructor from `u64`s, clamped to the `u16` field range as `ui` clamps its own.

<div class="ref-item" id="terminal-rect_contains"><a class="ref-name" href="#terminal-rect_contains">terminal.rect_contains</a></div>

```blood sig
pub fn rect_contains(r: ui.tokens.Area, col: u64, row: u64) -> bool
```

<div class="ref-item" id="terminal-rect_empty"><a class="ref-name" href="#terminal-rect_empty">terminal.rect_empty</a></div>

```blood sig
pub fn rect_empty(r: ui.tokens.Area) -> bool
```

<div class="ref-item" id="terminal-rect_intersect"><a class="ref-name" href="#terminal-rect_intersect">terminal.rect_intersect</a></div>

```blood sig
pub fn rect_intersect(a: ui.tokens.Area, b: ui.tokens.Area) -> ui.tokens.Area
```

Intersection of two rectangles in cell space; empty rectangles clamp `w` and `h` to `0`.

<div class="ref-item" id="terminal-rgb"><a class="ref-name" href="#terminal-rgb">terminal.rgb</a></div>

```blood sig
pub fn rgb(r: u8, g: u8, b: u8) -> Color
```

<div class="ref-item" id="terminal-style_fg"><a class="ref-name" href="#terminal-style_fg">terminal.style_fg</a></div>

```blood sig
pub fn style_fg(fg: Color) -> Style
```

<div class="ref-item" id="terminal-style_fg_bg"><a class="ref-name" href="#terminal-style_fg_bg">terminal.style_fg_bg</a></div>

```blood sig
pub fn style_fg_bg(fg: Color, bg: Color) -> Style
```

<div class="ref-item" id="terminal-style_full"><a class="ref-name" href="#terminal-style_full">terminal.style_full</a></div>

```blood sig
pub fn style_full(fg: Color, bg: Color, attr: Attr) -> Style
```

<div class="ref-item" id="terminal-unpack_attr"><a class="ref-name" href="#terminal-unpack_attr">terminal.unpack_attr</a></div>

```blood sig
pub fn unpack_attr(a: u64) -> Attr
```

<div class="ref-item" id="terminal-unpack_bg"><a class="ref-name" href="#terminal-unpack_bg">terminal.unpack_bg</a></div>

```blood sig
pub fn unpack_bg(b: u64) -> Color
```

<div class="ref-item" id="terminal-unpack_bg_raw"><a class="ref-name" href="#terminal-unpack_bg_raw">terminal.unpack_bg_raw</a></div>

```blood sig
pub fn unpack_bg_raw(b: u64) -> u32
```

<div class="ref-item" id="terminal-unpack_color"><a class="ref-name" href="#terminal-unpack_color">terminal.unpack_color</a></div>

```blood sig
pub fn unpack_color(raw: u32) -> Color
```

Unpacks a 32-bit color word produced by `pack_color`.

<div class="ref-item" id="terminal-unpack_fg"><a class="ref-name" href="#terminal-unpack_fg">terminal.unpack_fg</a></div>

```blood sig
pub fn unpack_fg(b: u64) -> Color
```

<div class="ref-item" id="terminal-unpack_fg_raw"><a class="ref-name" href="#terminal-unpack_fg_raw">terminal.unpack_fg_raw</a></div>

```blood sig
pub fn unpack_fg_raw(b: u64) -> u32
```

<div class="ref-item" id="terminal-unpack_flags"><a class="ref-name" href="#terminal-unpack_flags">terminal.unpack_flags</a></div>

```blood sig
pub fn unpack_flags(a: u64) -> u16
```

<div class="ref-item" id="terminal-unpack_glyph"><a class="ref-name" href="#terminal-unpack_glyph">terminal.unpack_glyph</a></div>

```blood sig
pub fn unpack_glyph(a: u64) -> u32
```

<div class="ref-item" id="terminal-unpack_style"><a class="ref-name" href="#terminal-unpack_style">terminal.unpack_style</a></div>

```blood sig
pub fn unpack_style(a: u64, b: u64) -> Style
```

<div class="ref-item" id="terminal-unpack_width"><a class="ref-name" href="#terminal-unpack_width">terminal.unpack_width</a></div>

```blood sig
pub fn unpack_width(a: u64) -> u8
```

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="terminal-Default_for_Attr">std.Default for terminal.Attr</code> <code id="terminal-Eq_for_Attr">std.Eq for terminal.Attr</code> <code id="terminal-Eq_for_Border">std.Eq for terminal.Border</code> <code id="terminal-Eq_for_BorderGlyphs">std.Eq for terminal.BorderGlyphs</code> <code id="terminal-Eq_for_Cell">std.Eq for terminal.Cell</code> <code id="terminal-Eq_for_Color">std.Eq for terminal.Color</code> <code id="terminal-Eq_for_Style">std.Eq for terminal.Style</code> <code id="terminal-Hash_for_Attr">std.Hash for terminal.Attr</code> <code id="terminal-Hash_for_Border">std.Hash for terminal.Border</code> <code id="terminal-Hash_for_Cell">std.Hash for terminal.Cell</code> <code id="terminal-Hash_for_Color">std.Hash for terminal.Color</code> <code id="terminal-Hash_for_Style">std.Hash for terminal.Style</code> <code id="terminal-Ord_for_Attr">std.Ord for terminal.Attr</code> <code id="terminal-Ord_for_Border">std.Ord for terminal.Border</code> <code id="terminal-Ord_for_Cell">std.Ord for terminal.Cell</code> <code id="terminal-Ord_for_Color">std.Ord for terminal.Color</code> <code id="terminal-Ord_for_Style">std.Ord for terminal.Style</code> <code id="terminal-Show_for_Attr">std.Show for terminal.Attr</code> <code id="terminal-Show_for_Border">std.Show for terminal.Border</code> <code id="terminal-Show_for_BorderGlyphs">std.Show for terminal.BorderGlyphs</code> <code id="terminal-Show_for_Cell">std.Show for terminal.Cell</code> <code id="terminal-Show_for_Color">std.Show for terminal.Color</code> <code id="terminal-Show_for_Style">std.Show for terminal.Style</code></p>


## pkg/terminal/color_caps.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="terminal-CapLab"><a class="ref-name" href="#terminal-CapLab">terminal.CapLab</a></div>

```blood sig
pub struct CapLab { l: f64, a: f64, b: f64 }
```

<div class="ref-item" id="terminal-CapPalette"><a class="ref-name" href="#terminal-CapPalette">terminal.CapPalette</a></div>

```blood sig
pub struct CapPalette { entries: buf<CapLab> }
```

<div class="ref-item" id="terminal-Caps"><a class="ref-name" href="#terminal-Caps">terminal.Caps</a></div>

```blood sig
pub struct Caps { color: ColorDepth, glyphs: Glyphs, glyph_override: bool, osc8: bool, osc52: bool, rep: bool, bce: bool, grapheme_clusters: bool, mux: Mux, kind: Kind, ver_major: u16, ver_minor: u16, from_xtversion: bool, remote: bool, in_screen: bool, env_tmux_inner: bool, env_wcwidth_hint: bool, env_grapheme_hint: bool, kitty_keyboard: bool, explicit_cursor_pos: bool, mode_2027: u8, force_width: std.Option<ui.tokens.WidthMethod>, width_method: ui.tokens.WidthMethod, notify: NotifyProto, force_truecolor: bool, force_hyperlink: std.Option<bool> }
```

- `rep: bool`: REP repeats the last printed character: true for terminals XTVERSION or `TERM_PROGRAM` names that are known to (Ghostty, kitty, WezTerm).
- `bce: bool`: An erase fills with the pen's background. GNU screen erases to the default background unless told otherwise, so a `screen` terminal turns it off.
- `grapheme_clusters: bool`: The terminal reports DEC 2027 (grapheme clusters) set or settable (1, 2, or 3).
- `mux: Mux`: Active multiplexer wrapping the terminal.
- `kind: Kind`: Classified terminal identity (from XTVERSION when `from_xtversion` is true, else env).
- `from_xtversion: bool`: True when `kind` / `ver_*` came from an XTVERSION reply rather than inherited env vars.
- `remote: bool`: True when running under SSH or mosh (inherited local terminal env vars are untrusted).
- `in_screen: bool`: True when running inside GNU screen without an explicit truecolor override.
- `env_tmux_inner: bool`: True when `STY` or `ZELLIJ` was present in the local environment alongside `TMUX`.
- `env_wcwidth_hint: bool`: True when `TERM`/`VTE`/`XTERM`/`VHS`/`TERMUX`/`ALACRITTY` hint at `wcwidth` layout.
- `env_grapheme_hint: bool`: True when `TERM` or env hints at `unicode` grapheme clustering without DECRPM 2027.
- `kitty_keyboard: bool`: Whether Kitty keyboard protocol should be pushed (disabled for VS Code's terminal).
- `explicit_cursor_pos: bool`: Whether the encoder should emit explicit cursor placement after non-ASCII glyphs.
- `mode_2027: u8`: Last DECRPM 2027 reply value (0..4), or `MODE_2027_UNKNOWN` (255) when unheard.
- `force_width: std.Option<ui.tokens.WidthMethod>`: Explicit override for `width_method` (from `BLOOD_TERM_*` or `OPENTUI_FORCE_*`).
- `width_method: ui.tokens.WidthMethod`: Active grapheme-cluster width calculation model.
- `notify: NotifyProto`: Preferred desktop notification protocol.
- `force_truecolor: bool`: True when truecolor was explicitly forced (allows 24-bit color inside GNU screen).
- `force_hyperlink: std.Option<bool>`: Explicit override for `osc8` hyperlinks (from `FORCE_HYPERLINK`).

<div class="ref-item" id="terminal-Env"><a class="ref-name" href="#terminal-Env">terminal.Env</a></div>

```blood sig
pub struct Env { term_name: str, colorterm: str, glyph: std.Option<str>, program: std.Option<str>, program_version: std.Option<str>, no_color: bool, has_tmux: bool, has_sty: bool, has_zellij: bool, has_wt_session: bool, remote: bool, has_vhs: bool, has_vte: bool, has_xterm: bool, has_konsole: bool, has_termux: bool, has_alacritty: bool, force_hyperlink: std.Option<bool>, force_truecolor: bool, force_width: std.Option<ui.tokens.WidthMethod> }
```

Snapshot of environment variables consulted by `caps_from_term_env`.

<div class="ref-item" id="terminal-Ground"><a class="ref-name" href="#terminal-Ground">terminal.Ground</a></div>

```blood sig
pub struct Ground { follow: bool, rgb: std.Option<u32>, tones: [u32; 5], c256: [u8; 5] }
```

- `rgb: std.Option<u32>`: The terminal's background, once it has said.
- `tones: [u32; 5]`: With `rgb`: each surface by its `ui.Tone.slot`, as sRGB bytes and as an xterm index.

<p class="ref-kind">Enums</p>

<div class="ref-item" id="terminal-ColorDepth"><a class="ref-name" href="#terminal-ColorDepth">terminal.ColorDepth</a></div>

```blood sig
pub enum ColorDepth { Mono, C16, C256, Truecolor }
```

<div class="ref-item" id="terminal-Kind"><a class="ref-name" href="#terminal-Kind">terminal.Kind</a></div>

```blood sig
pub enum Kind { Unknown, Ghostty, Libghostty, Kitty, WezTerm, Foot, ITerm2, Tmux, Screen, Zellij, Alacritty, Vte, XTerm, XTermJs, VSCode, WindowsTerminal, AppleTerminal, Konsole, Rxvt }
```

Known terminal emulators and multiplexers classified from XTVERSION or environment variables.

<div class="ref-item" id="terminal-Mux"><a class="ref-name" href="#terminal-Mux">terminal.Mux</a></div>

```blood sig
pub enum Mux { None, Tmux, Screen, Zellij }
```

Outer terminal multiplexer wrapping the PTY, used for DCS passthrough and quirk selection.

<div class="ref-item" id="terminal-NotifyProto"><a class="ref-name" href="#terminal-NotifyProto">terminal.NotifyProto</a></div>

```blood sig
pub enum NotifyProto { None, Osc9, Osc777, Osc99 }
```

Desktop notification wire protocol supported by the terminal.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="terminal-caps_for"><a class="ref-name" href="#terminal-caps_for">terminal.caps_for</a></div>

```blood sig
pub fn caps_for(term_name: str, colorterm: str, glyph: Option<str>, program: Option<str>) -> Caps
```

<div class="ref-item" id="terminal-caps_for_env"><a class="ref-name" href="#terminal-caps_for_env">terminal.caps_for_env</a></div>

```blood sig
pub fn caps_for_env(term_name: str, colorterm: str, glyph: Option<str>, program: Option<str>, no_color: bool) -> Caps
```

Terminal capabilities from environment values plus whether `NO_COLOR` disables colour.

<div class="ref-item" id="terminal-caps_from_env"><a class="ref-name" href="#terminal-caps_from_env">terminal.caps_from_env</a></div>

```blood sig
pub fn caps_from_env() -> Caps needs { std.sys.Env }
```

Terminal capabilities read from the shell environment (`NO_COLOR` non-empty selects
`ColorDepth.Mono`).

<div class="ref-item" id="terminal-caps_from_term_env"><a class="ref-name" href="#terminal-caps_from_term_env">terminal.caps_from_term_env</a></div>

```blood sig
pub fn caps_from_term_env(env: Env) -> Caps
```

Terminal capabilities resolved from an explicit `Env` snapshot, applying terminal- and
multiplexer-specific quirks (GNU screen 256-color cap, SSH/mosh identity isolation, tmux/Zellij
precedence, VS Code Kitty disable, and initial `WidthMethod`).

<div class="ref-item" id="terminal-Caps-apply_event"><a class="ref-name" href="#terminal-Caps-apply_event">terminal.Caps.apply_event</a></div>

```blood sig
pub fn Caps.apply_event(mut c: Caps, ev: Event) -> bool
```

Updates `c` in place from an inbound terminal capability event (XTVERSION, DECRPM 2027, or Truecolor).
Returns `true` when a visible capability (`color`, `glyphs`, `osc8`, `bce`, `width_method`, or `explicit_cursor_pos`) changed.

<div class="ref-item" id="terminal-Caps-select_width_method"><a class="ref-name" href="#terminal-Caps-select_width_method">terminal.Caps.select_width_method</a></div>

```blood sig
pub fn Caps.select_width_method(c: Caps) -> ui.tokens.WidthMethod
```

Computes the active `WidthMethod` from overrides, multiplexer, DECRPM 2027, and terminal identity.

<div class="ref-item" id="terminal-ghostty_wide_graphemes"><a class="ref-name" href="#terminal-ghostty_wide_graphemes">terminal.ghostty_wide_graphemes</a></div>

```blood sig
pub fn ghostty_wide_graphemes(kind: Kind, major: u16, minor: u16) -> bool
```

Whether Ghostty version `(major, minor)` uses wide grapheme widths (Ghostty >= 1.3 or `libghostty`).

<div class="ref-item" id="terminal-Ground-heard"><a class="ref-name" href="#terminal-Ground-heard">terminal.Ground.heard</a></div>

```blood sig
pub fn Ground.heard(g: Ground, rgb: u32, th: ui.tokens.Theme, p: CapPalette) -> Ground
```

`g` once the terminal has said its background is `rgb`, with the surfaces of theme `th`.

<div class="ref-item" id="terminal-Host-set_palette"><a class="ref-name" href="#terminal-Host-set_palette">terminal.Host.set_palette</a></div>

```blood sig
pub fn Host.set_palette(mut h: Host, mut e: Encoder) -> bool needs { HostSys, std.os.Libc, std.os.ExitCleanup }
```

Sets the terminal's palette slots to `e`'s palette (resetting any retired slots when shrinking
before the tail query so both the wire and `SIGCONT` replay stay consistent) and asks the last
slot back, with each slot it sets reset on every exit, registered before the write. An empty
palette after a previous send retires all live slots via OSC 104, replaces the `SIGCONT` replay
body, resets the quantizer, cache, and `pal_pending_to`, and marks `pal_dirty`. Leaves C256
quantization untouched until `palette_heard` confirms OSC 4 for non-empty palettes. Returns
false when `h` is inactive or the terminal rejects the bytes, latching state only on success.

<div class="ref-item" id="terminal-look_from_caps"><a class="ref-name" href="#terminal-look_from_caps">terminal.look_from_caps</a></div>

```blood sig
pub fn look_from_caps(c: Caps, theme: ui.tokens.Theme) -> Look
```

The look `caps` describes on `theme`: its colour depth, OSC 8 links, background-erase support,
explicit-cursor-position preference, and active grapheme width method.

<div class="ref-item" id="terminal-palette_define"><a class="ref-name" href="#terminal-palette_define">terminal.palette_define</a></div>

```blood sig
pub fn palette_define(mut e: Encoder, colors: [u32]) -> u64
```

Makes `colors` (24-bit RGB, in order) the encoder's palette: the first 240 distinct ones take
slots 16 and up; returns how many slots that is. The encoder writes truecolour until the
terminal confirms the palette (`palette_heard`), and stops using a previous palette now. Call it
before the first frame, or when the colours change (a new scene).

<div class="ref-item" id="terminal-parse_version_triple"><a class="ref-name" href="#terminal-parse_version_triple">terminal.parse_version_triple</a></div>

```blood sig
pub fn parse_version_triple(s: str) -> (u16, u16, u16)
```

Parses `[next-]major[.minor[.patch]]` from a version string, ignoring trailing suffixes such as `a` or `-rc`.
Rejects unrelated prefixes like `openbsd-7.8`.

<div class="ref-item" id="terminal-term_kind_from_name"><a class="ref-name" href="#terminal-term_kind_from_name">terminal.term_kind_from_name</a></div>

```blood sig
pub fn term_kind_from_name(name: str) -> Kind
```

Parses a terminal emulator name (from XTVERSION or `TERM_PROGRAM`, ASCII case-insensitive).

<div class="ref-item" id="terminal-term_kind_notify"><a class="ref-name" href="#terminal-term_kind_notify">terminal.term_kind_notify</a></div>

```blood sig
pub fn term_kind_notify(kind: Kind) -> NotifyProto
```

Default desktop notification wire protocol supported by `kind`.

<div class="ref-item" id="terminal-term_kind_supports_octants"><a class="ref-name" href="#terminal-term_kind_supports_octants">terminal.term_kind_supports_octants</a></div>

```blood sig
pub fn term_kind_supports_octants(kind: Kind) -> bool
```

Whether `kind` renders Unicode 16 octants, OSC 8 links, OSC 52 clipboard, and REP reliably.

<div class="ref-item" id="terminal-tmux_supports_graphemes"><a class="ref-name" href="#terminal-tmux_supports_graphemes">terminal.tmux_supports_graphemes</a></div>

```blood sig
pub fn tmux_supports_graphemes(major: u16, minor: u16) -> bool
```

Whether tmux version `(major, minor)` clusters VS16/keycap/ZWJ/emoji-modifier sequences (>= 3.6).

<div class="ref-item" id="terminal-write_caps_probe"><a class="ref-name" href="#terminal-write_caps_probe">terminal.write_caps_probe</a></div>

```blood sig
pub fn write_caps_probe(mut out: std.bytes.Bytes)
```

No visible probe, every question on: today's behaviour.

<div class="ref-item" id="terminal-write_caps_probe_options"><a class="ref-name" href="#terminal-write_caps_probe_options">terminal.write_caps_probe_options</a></div>

```blood sig
pub fn write_caps_probe_options(mut out: std.bytes.Bytes, opts: HostOptions)
```

No visible probe. The capability queries (XTGETTCAP RGB, XTVERSION, OSC 11, and DECRQM, with
pixel mouse only under `mouse`) under `probes`; the guard's probe (sync under `probes`, Kitty
keyboard flags under `kitty`, then DA1) last.

<div class="ref-item" id="terminal-write_ground"><a class="ref-name" href="#terminal-write_ground">terminal.write_ground</a></div>

```blood sig
pub fn write_ground(mut out: std.bytes.Bytes, rgb: u32)
```

`OSC 11 ; rgb:rr/gg/bb ST`: sets the terminal's background to `rgb`.

<div class="ref-item" id="terminal-write_palette"><a class="ref-name" href="#terminal-write_palette">terminal.write_palette</a></div>

```blood sig
pub fn write_palette(e: Encoder, mut out: std.bytes.Bytes)
```

OSC 4 setting every slot of the palette (`ESC ] 4 ; 16 ; rgb:rr/gg/bb ; 17 ; .. ST`), then
OSC 4 asking for the last slot back. Nothing for an empty palette or on `Mono` / `C16` depth.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="terminal-Eq_for_ColorDepth">std.Eq for terminal.ColorDepth</code> <code id="terminal-Eq_for_Kind">std.Eq for terminal.Kind</code> <code id="terminal-Eq_for_Mux">std.Eq for terminal.Mux</code> <code id="terminal-Eq_for_NotifyProto">std.Eq for terminal.NotifyProto</code> <code id="terminal-Show_for_ColorDepth">std.Show for terminal.ColorDepth</code> <code id="terminal-Show_for_Kind">std.Show for terminal.Kind</code> <code id="terminal-Show_for_Mux">std.Show for terminal.Mux</code> <code id="terminal-Show_for_NotifyProto">std.Show for terminal.NotifyProto</code></p>


## pkg/terminal/draw.blood

<p class="ref-kind">Functions</p>

<div class="ref-item" id="terminal-clear_rect"><a class="ref-name" href="#terminal-clear_rect">terminal.clear_rect</a></div>

```blood sig
pub fn clear_rect(mut g: Grid, r: ui.tokens.Area, style: Style)
```

<div class="ref-item" id="terminal-draw_box"><a class="ref-name" href="#terminal-draw_box">terminal.draw_box</a></div>

```blood sig
pub fn draw_box(mut g: Grid, r: ui.tokens.Area, border: Border, style: Style)
```

Draws a box border around `r` (`Single`, `Rounded`, `Double`, or `Thick`), clipped by `g.clip`.

<div class="ref-item" id="terminal-draw_divider_h"><a class="ref-name" href="#terminal-draw_divider_h">terminal.draw_divider_h</a></div>

```blood sig
pub fn draw_divider_h(mut g: Grid, r: ui.tokens.Area, row: u64, border: Border, style: Style)
```

Draws a horizontal divider across `r` at `row` with `tee_left` and `tee_right` endcaps.

<div class="ref-item" id="terminal-draw_divider_v"><a class="ref-name" href="#terminal-draw_divider_v">terminal.draw_divider_v</a></div>

```blood sig
pub fn draw_divider_v(mut g: Grid, r: ui.tokens.Area, col: u64, border: Border, style: Style)
```

Draws a vertical divider across `r` at `col` with `tee_top` and `tee_bottom` endcaps.

<div class="ref-item" id="terminal-fill_rect"><a class="ref-name" href="#terminal-fill_rect">terminal.fill_rect</a></div>

```blood sig
pub fn fill_rect(mut g: Grid, r: ui.tokens.Area, ch: std.text.Char, style: Style)
```

Fills `r` (clipped to `g.clip`) with `ch` in `style`, preserving wide-glyph invariants at edges.

<div class="ref-item" id="terminal-hline"><a class="ref-name" href="#terminal-hline">terminal.hline</a></div>

```blood sig
pub fn hline(mut g: Grid, col: u64, row: u64, len: u64, border: Border, style: Style)
```

<div class="ref-item" id="terminal-next_cluster_piece"><a class="ref-name" href="#terminal-next_cluster_piece">terminal.next_cluster_piece</a></div>

```blood sig
pub fn next_cluster_piece(s: str, p0: u64, cl_end0: u64, method: ui.tokens.WidthMethod) -> (u64, u64, u64, u64)
```

Yields the next drawable cell piece `(p_start, p_end, p_width, next_p)` inside one already-segmented
grapheme cluster `s[p0..min(cl_end0, s.len)]` under `method`. Keeps trailing zero-width combining
marks attached to their base in `Wcwidth` (stopping before ZWJ), splits `NoZwj` on ZWJ, and keeps
whole clusters intact in `Unicode` / `UnicodeWide`.

<div class="ref-item" id="terminal-put_char"><a class="ref-name" href="#terminal-put_char">terminal.put_char</a></div>

```blood sig
pub fn put_char(mut g: Grid, col: u64, row: u64, ch: std.text.Char, style: Style)
```

Draws Unicode scalar `ch` at `(col, row)`, clipped by `g.clip`.

<div class="ref-item" id="terminal-put_grapheme"><a class="ref-name" href="#terminal-put_grapheme">terminal.put_grapheme</a></div>

```blood sig
pub fn put_grapheme(mut g: Grid, col: u64, row: u64, cluster: str, style: Style)
```

Draws the first extended grapheme cluster of `cluster` at `(col, row)`, obeying `g.width_method`
and interning in `g.pool` when multi-scalar.

<div class="ref-item" id="terminal-put_lanes"><a class="ref-name" href="#terminal-put_lanes">terminal.put_lanes</a></div>

```blood sig
pub fn put_lanes(mut g: Grid, row: u64, x0: u64, a: [u64], b: [u64]) -> u64
```

Writes the cells `a[i]`, `b[i]` to `row` from column `x0` on, as far as the row, the clip and
both slices go, and returns how many it wrote. `a` holds lane words from `pack_cell_a` (glyph,
attributes, width) and `b` from `pack_cell_b` (foreground, background). The row is marked
damaged only when a cell changed. The words are stored as given: a wide glyph is its head
(width 2) followed by a continuation (width 0) in the span. Wide glyphs split at either edge —
whether already in the row or clipped off the written span — and reserved `width == 3` sentinel
words (plus any immediately adjacent split head or trailing `width == 0` continuations) are
blanked while preserving their background word. Cells left of the clip are skipped from the
front of the slices, so `a[0]` always belongs at `x0`.

At `let diff: u64 = 0`: A 4-wide scan over slices checked once detects changes (switching to a
width-3-only scan once a change is seen) and tracks any `width == 3` sentinel bit; the lanes
are bulk-copied only when changed, staying within the budget in `bulk_tests.blood`.

<div class="ref-item" id="terminal-put_str"><a class="ref-name" href="#terminal-put_str">terminal.put_str</a></div>

```blood sig
pub fn put_str(mut g: Grid, col: u64, row: u64, s: str, style: Style) -> u64
```

Draws `s` starting at `(col, row)` clipped by `g.clip` and returns `col + str_width(s)`.

<div class="ref-item" id="terminal-put_str_clipped"><a class="ref-name" href="#terminal-put_str_clipped">terminal.put_str_clipped</a></div>

```blood sig
pub fn put_str_clipped(mut g: Grid, col: u64, row: u64, max_cols: u64, s: str, style: Style) -> u64
```

Draws `s` at `(col, row)` stopping before any cluster whose right edge would exceed `col + max_cols`.

<div class="ref-item" id="terminal-put_str_fit"><a class="ref-name" href="#terminal-put_str_fit">terminal.put_str_fit</a></div>

```blood sig
pub fn put_str_fit(mut g: Grid, col: u64, row: u64, max_cols: u64, s: str, style: Style, cut: ui.tokens.Cut) -> u64
```

Draws `s` at `(col, row)` in at most `max_cols` cells, cut by `ui.fit` with `…` where it doesn't
fit (`put_str_clipped` is the hard clip, for text that scrolls past an edge). Returns the end column.

<div class="ref-item" id="terminal-put_str_range"><a class="ref-name" href="#terminal-put_str_range">terminal.put_str_range</a></div>

```blood sig
pub fn put_str_range(mut g: Grid, col: u64, row: u64, max_cols: u64, s: str, from: u64, to: u64, style: Style) -> u64
```

Draws `s[from..to]` at `(col, row)` in at most `max_cols` cells without heap-allocating `s` (slicing only pooled clusters).
Returns `col` without drawing when `from` or clamped `to` does not lie on a UTF-8 scalar boundary.

<div class="ref-item" id="terminal-put_str_signed"><a class="ref-name" href="#terminal-put_str_signed">terminal.put_str_signed</a></div>

```blood sig
pub fn put_str_signed(mut g: Grid, x: i64, y: i64, s: str, style: Style) -> i64
```

Draws `s` starting at signed `(x, y)` (for negative scroll or slide-transition offsets).

<div class="ref-item" id="terminal-vline"><a class="ref-name" href="#terminal-vline">terminal.vline</a></div>

```blood sig
pub fn vline(mut g: Grid, col: u64, row: u64, len: u64, border: Border, style: Style)
```


## pkg/terminal/encode.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="terminal-Encoder"><a class="ref-name" href="#terminal-Encoder">terminal.Encoder</a></div>

```blood sig
pub struct Encoder { sync: bool, rep: bool, bce: bool, lf: bool, hard_scroll: bool, rows_clamped: bool, explicit_cursor_pos: bool, stats: EncoderStats, depth: ColorDepth, palette: CapPalette, has_frame: bool, pen_known: bool, pen_attr: u64, pen_b: u64, pos_known: bool, col: u64, row: u64, cursor_known: bool, cursor_shown: bool, osc8: bool, pen_link: u64, pal_table: buf<u64>, color_cache: buf<u64>, pal_colors: std.Vec<u32>, pal_on: bool, pal_sent: bool, pal_reset_to: u64, pal_set_to: u64, pal_pending_to: u64, pal_gen: u64, pal_dirty: bool, depth_dirty: bool, pal_wait: std.Vec<u64>, inline: bool, area: u64 }
```

What the terminal holds between frames, as far as the encoder knows: the SGR pen (`attr` bits
`0..8` and the packed `fg|bg` lane), the cursor position and visibility, and whether frames are
bracketed in DEC mode 2026. An unknown part is set once on the next frame, never reset per frame.

What the terminal can do is set by the caller, from the look and the probe's replies:
- `rep`: REP repeats the last printed character. Off until the terminal is known to do it.
- `bce`: an erase fills with the pen's background. When off, only blanks on the default
  background are erased, with the pen on the default background, which is right either way.
- `lf`: LF moves down a row and keeps the column, as it does in raw mode (`OPOST` off), which
  `Host` sets. Turn it off to write frames to a cooked terminal.
- `hard_scroll`: the terminal may scroll a band of rows itself (DECSTBM with SU or SD).
- `palette`: the 256 standard colours, which a colour finds its nearest in below truecolour.

- `rows_clamped: bool`: True when the physical terminal has more rows than `MAX_TERM_ROWS` so row `g.rows - 1` is not the bottom.
- `explicit_cursor_pos: bool`: When true (tmux, GNU screen, Alacritty), emit explicit cursor placement after non-ASCII cells.
- `osc8: bool`: Whether the terminal opens links (OSC 8), and the slot of the link open now (0: none). A frame closes any link it opened before it ends.
- `pal_table: buf<u64>`: Palette mode (`color_caps.blood`): the colours by slot from 16 (`pal_colors`) and the table from colour to slot; `pal_on` once the terminal confirmed them, `pal_sent` once the host set them, and the slot below which the host has registered a reset on exit.
- `pal_set_to: u64`: Exclusive upper slot bound of palette slots currently live on the terminal (drops on shrink or retirement to empty while `pal_reset_to` stays cumulative for exit teardown).
- `pal_pending_to: u64`: Exclusive upper slot bound of palette entries whose OSC 4/104 state is unconfirmed.
- `pal_gen: u64`: Monotonic counter bumped on every successful `Host.set_palette` wire write.
- `inline: bool`: Inline mode (`encoder_inline`): the frame is the `rows` under the shell's prompt, its row 0 where the cursor stood, so every move is relative (never CUP or a scroll band, which are screen rows), and a hidden cursor is parked at its top left between frames. `area`, when not 0, is how many rows the next frame erases and reserves first (after a resize).

<div class="ref-item" id="terminal-EncoderStats"><a class="ref-name" href="#terminal-EncoderStats">terminal.EncoderStats</a></div>

```blood sig
pub struct EncoderStats { frames: u64, frames_skipped: u64, bytes: u64, cells: u64, cell_bytes: u64, move_cup: u64, move_cuf: u64, move_cub: u64, move_cuu: u64, move_cud: u64, move_cr: u64, move_lf: u64, move_bs: u64, move_through: u64, through_cells: u64, move_bytes: u64, sgr: u64, sgr_resets: u64, sgr_bytes: u64, erase_el: u64, erase_ech: u64, erase_cells: u64, erase_bytes: u64, rep: u64, rep_cells: u64, rep_bytes: u64, scrolls: u64, scroll_lines: u64, scroll_bytes: u64, scroll_searches: u64, links: u64, link_bytes: u64, sync_bytes: u64, cursor_bytes: u64 }
```

- `frames: u64`: Calls to `diff`, and those that wrote nothing.
- `bytes: u64`: Every byte appended; the sum of the `*_bytes` fields below.
- `cells: u64`: Changed cells drawn by printing their glyph.
- `move_cup: u64`: Cursor moves by kind. `move_lf` and `move_bs` count bytes (one per row or column); `move_through` counts moves made by printing the unchanged cells in between, and `through_cells` those cells.
- `sgr: u64`: SGR sequences written, and how many of them took the reset form.
- `erase_el: u64`: Erases: EL to the end of a row and ECH over a run, with the cells they covered.
- `rep: u64`: REP sequences, the cells they repeated and their bytes (the repeated glyph itself is a cell).
- `scrolls: u64`: Hardware scrolls, the lines they moved and their bytes (margins, SU or SD, margin reset).
- `scroll_searches: u64`: Frames whose rows were searched for a scroll: the rest were ruled out by their hashes.
- `links: u64`: OSC 8 links opened or closed, and their bytes.
- `sync_bytes: u64`: The mode 2026 bracket, and cursor show or hide.

<p class="ref-kind">Enums</p>

<div class="ref-item" id="terminal-CursorShape"><a class="ref-name" href="#terminal-CursorShape">terminal.CursorShape</a></div>

```blood sig
pub enum CursorShape { Default, BlockBlink, Block, UnderlineBlink, Underline, BarBlink, Bar }
```

DECSCUSR cursor shape (`CSI <0..6> SP q`).

<div class="ref-item" id="terminal-ProgressState"><a class="ref-name" href="#terminal-ProgressState">terminal.ProgressState</a></div>

```blood sig
pub enum ProgressState { Hidden, Normal { pct: u8 }, Error { pct: u8 }, Indeterminate, Paused { pct: u8 } }
```

OSC 9;4 progress state and percentage (`0..100` on the wire).

<p class="ref-kind">Constants</p>

<div class="ref-item" id="terminal-SCREEN_PASSTHROUGH_CHUNK"><a class="ref-name" href="#terminal-SCREEN_PASSTHROUGH_CHUNK">terminal.SCREEN_PASSTHROUGH_CHUNK</a></div>

```blood sig
pub const SCREEN_PASSTHROUGH_CHUNK: u64
```

Maximum raw payload bytes per GNU screen DCS passthrough chunk (matches OpenTUI).

<p class="ref-kind">Functions</p>

<div class="ref-item" id="terminal-diff"><a class="ref-name" href="#terminal-diff">terminal.diff</a></div>

```blood sig
pub fn diff(mut g: Grid, mut e: Encoder, mut out: std.bytes.Bytes) -> u64
```

Appends the bytes that bring the terminal from `front` to `next` (plus the cursor), then
commits `next` into `front`. A frame that scrolls or writes a cell is bracketed in DEC mode
2026 when `e.sync`; one that only moves, shows or hides the cursor is not, and one that changes
nothing appends nothing. Returns the number of bytes appended.

At `let changed: u64 = settle_damage(mut g);`: Rows cleared and painted again the same are
dropped here, once, so a frame that repaints everything and changes nothing reads each row
once and does nothing more.

<div class="ref-item" id="terminal-encoder_follow"><a class="ref-name" href="#terminal-encoder_follow">terminal.encoder_follow</a></div>

```blood sig
pub fn encoder_follow(mut e: Encoder, look: Look)
```

Takes the look's colour depth, links and background-erase support: the encoder never keeps
its own idea of them. `Caps.bce` reaches `Encoder.bce` through `Look.bce`.

<div class="ref-item" id="terminal-encoder_forget"><a class="ref-name" href="#terminal-encoder_forget">terminal.encoder_forget</a></div>

```blood sig
pub fn encoder_forget(mut e: Encoder)
```

Forgets the pen, cursor position and visibility (after a resize, a suspend, or anything else
that wrote to the terminal behind the encoder's back).

<div class="ref-item" id="terminal-encoder_inline"><a class="ref-name" href="#terminal-encoder_inline">terminal.encoder_inline</a></div>

```blood sig
pub fn encoder_inline(mut e: Encoder)
```

Draws from where the cursor stands, at the left edge of the first of the rows
`Host.open_options(HostOptions { inline, .. })` reserved, as their top left (`Encoder.inline`).

<div class="ref-item" id="terminal-encoder_on_mode"><a class="ref-name" href="#terminal-encoder_on_mode">terminal.encoder_on_mode</a></div>

```blood sig
pub fn encoder_on_mode(mut e: Encoder, mode: u64, value: u64)
```

Applies a DECRQM reply (`Event.Mode`): mode 2026 turns frame bracketing on for values
1 (set), 2 (reset) and 3 (permanently set); 0 (unknown) and 4 (permanently reset) turn it off.

<div class="ref-item" id="terminal-Encoder-note_resume"><a class="ref-name" href="#terminal-Encoder-note_resume">terminal.Encoder.note_resume</a></div>

```blood sig
pub fn Encoder.note_resume(mut e: Encoder)
```

Forgets terminal tracking after `SIGTSTP`/`SIGCONT` resume and resets the tracked inline
cursor row to `0`, because `std/rt/term_exit/` replays the inline reservation (`on_bytes`) ending at
row 0 (so `td_area` does not emit `CSI <row> A` upward into scrollback).

<div class="ref-item" id="terminal-frame_capacity"><a class="ref-name" href="#terminal-frame_capacity">terminal.frame_capacity</a></div>

```blood sig
pub fn frame_capacity(cols: u64, rows: u64) -> u64
```

Output capacity that holds a frame rewriting every cell with its own truecolor SGR and a CUP
(64 B a cell), so a preallocated `Bytes` of this size never grows; pooled clusters longer than
4 bytes on most cells can still exceed it.

<div class="ref-item" id="terminal-inline_area"><a class="ref-name" href="#terminal-inline_area">terminal.inline_area</a></div>

```blood sig
pub fn inline_area(mut e: Encoder, rows: u64)
```

Inline mode: the next frame first goes back to the top left, erases everything below and
makes sure `rows` rows are there under it (clamped to `GRID_MAX_DIM`), scrolling the screen up
where they are not. For a new size, which the terminal may have reflowed or cut the frame to.
Direct `Host` callers (outside `Host.show` and `tui.Runtime.flush`) should pair this with
`Host.set_inline_rows` so crash and exit teardown matches the resized height.

<div class="ref-item" id="terminal-new_encoder"><a class="ref-name" href="#terminal-new_encoder">terminal.new_encoder</a></div>

```blood sig
pub fn new_encoder(sync: bool) -> Encoder
```

An encoder that knows nothing about the terminal yet; `sync` comes from the DECRQM reply.

<div class="ref-item" id="terminal-redraw"><a class="ref-name" href="#terminal-redraw">terminal.redraw</a></div>

```blood sig
pub fn redraw(mut g: Grid, mut e: Encoder)
```

Forces a full redraw: every cell is rewritten and the pen and cursor are set again.

<div class="ref-item" id="terminal-stats_accounted"><a class="ref-name" href="#terminal-stats_accounted">terminal.stats_accounted</a></div>

```blood sig
pub fn stats_accounted(s: EncoderStats) -> u64
```

The bytes the mechanisms account for; equal to `s.bytes` after any number of frames.

<div class="ref-item" id="terminal-write_cursor_color"><a class="ref-name" href="#terminal-write_cursor_color">terminal.write_cursor_color</a></div>

```blood sig
pub fn write_cursor_color(mut out: std.bytes.Bytes, r: u8, g: u8, b: u8)
```

Appends OSC 12 cursor color (`ESC ] 12 ; #rrggbb BEL`).

<div class="ref-item" id="terminal-write_cursor_color_reset"><a class="ref-name" href="#terminal-write_cursor_color_reset">terminal.write_cursor_color_reset</a></div>

```blood sig
pub fn write_cursor_color_reset(mut out: std.bytes.Bytes)
```

Appends OSC 112 cursor color reset (`ESC ] 112 BEL`).

<div class="ref-item" id="terminal-write_cursor_shape"><a class="ref-name" href="#terminal-write_cursor_shape">terminal.write_cursor_shape</a></div>

```blood sig
pub fn write_cursor_shape(mut out: std.bytes.Bytes, shape: CursorShape)
```

Appends DECSCUSR (`CSI <code> SP q`), `0..6` in `CursorShape` order.

<div class="ref-item" id="terminal-write_explicit_width"><a class="ref-name" href="#terminal-write_explicit_width">terminal.write_explicit_width</a></div>

```blood sig
pub fn write_explicit_width(mut out: std.bytes.Bytes, width: u32, text: str)
```

Appends OSC 66 explicit-width text (`ESC ] 66 ; w=N ; text ST`), clamping `w` to 7 and padding
with trailing spaces when `width > 7` (kitty/foot contract).

<div class="ref-item" id="terminal-write_notification"><a class="ref-name" href="#terminal-write_notification">terminal.write_notification</a></div>

```blood sig
pub fn write_notification(mut out: std.bytes.Bytes, proto: NotifyProto, mux: Mux, title: str, body: str, id: u64) -> bool
```

Appends a sanitized desktop notification (`OSC 9`, `OSC 777`, or `OSC 99`) wrapped for `mux`.
Replaces C0/DEL/C1 controls (and `;` in OSC 777) with spaces, degrades non-ASCII to spaces
inside GNU screen (which truncates wide scalars to their low byte), and prepends a space when
OSC 9 text starts with an ASCII digit so ConEmu-compatible parsers do not treat it as a command.

<div class="ref-item" id="terminal-write_passthrough"><a class="ref-name" href="#terminal-write_passthrough">terminal.write_passthrough</a></div>

```blood sig
pub fn write_passthrough(mut out: std.bytes.Bytes, raw: [u8], mux: Mux)
```

Wraps `raw` for multiplexer passthrough: unchanged for `Mux.None` / `Mux.Zellij`, one
`ESC P tmux; ... ESC \\` envelope with doubled ESC bytes for `Mux.Tmux`, and
`SCREEN_PASSTHROUGH_CHUNK`-byte `ESC P ... ESC \\` chunks for `Mux.Screen` without splitting a
trailing ESC across a chunk boundary.

<div class="ref-item" id="terminal-write_private_mode"><a class="ref-name" href="#terminal-write_private_mode">terminal.write_private_mode</a></div>

```blood sig
pub fn write_private_mode(mut out: std.bytes.Bytes, mode: u64, on: bool)
```

Appends DEC private mode set (`CSI ? n h`) or reset (`CSI ? n l`).

<div class="ref-item" id="terminal-write_progress"><a class="ref-name" href="#terminal-write_progress">terminal.write_progress</a></div>

```blood sig
pub fn write_progress(mut out: std.bytes.Bytes, state: ProgressState)
```

Appends OSC 9;4 (progress state and percent) terminated by ST, clamping percentages to 100.

<div class="ref-item" id="terminal-write_sgr"><a class="ref-name" href="#terminal-write_sgr">terminal.write_sgr</a></div>

```blood sig
pub fn write_sgr(mut e: Encoder, a: u64, b: u64, mut out: std.bytes.Bytes)
```

Brings the pen to cell `(a, b)` with one merged `CSI ..m`: the reset form when the pen is
unknown, else the shorter of the delta and the reset form (the delta on a tie), the reset
written only when it can be shorter (`td_reset_may_win`).

<div class="ref-item" id="terminal-write_title"><a class="ref-name" href="#terminal-write_title">terminal.write_title</a></div>

```blood sig
pub fn write_title(mut out: std.bytes.Bytes, title: str)
```

Appends OSC 2 (window title) with `title` sanitized through `push_sanitized`, terminated by
ST, so no control or escape can end the string or inject another sequence.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="terminal-Eq_for_CursorShape">std.Eq for terminal.CursorShape</code> <code id="terminal-Eq_for_ProgressState">std.Eq for terminal.ProgressState</code> <code id="terminal-Show_for_CursorShape">std.Show for terminal.CursorShape</code> <code id="terminal-Show_for_ProgressState">std.Show for terminal.ProgressState</code></p>


## pkg/terminal/grid.blood

<p class="ref-kind">Constants</p>

<div class="ref-item" id="terminal-GRID_MAX_DIM"><a class="ref-name" href="#terminal-GRID_MAX_DIM">terminal.GRID_MAX_DIM</a></div>

```blood sig
pub const GRID_MAX_DIM: u64
```

Maximum grid width or height representable by `rect` (`std.u16.MAX`).

<p class="ref-kind">Functions</p>

<div class="ref-item" id="terminal-cell"><a class="ref-name" href="#terminal-cell">terminal.cell</a></div>

```blood sig
pub fn cell(g: Grid, col: u64, row: u64) -> Cell requires col < g.cols && row < g.rows
```

<div class="ref-item" id="terminal-cell_link"><a class="ref-name" href="#terminal-cell_link">terminal.cell_link</a></div>

```blood sig
pub fn cell_link(a: u64) -> u64
```

The link of cell lane `a`: its slot in `Grid.links`, or 0.

<div class="ref-item" id="terminal-cell_style"><a class="ref-name" href="#terminal-cell_style">terminal.cell_style</a></div>

```blood sig
pub fn cell_style(g: Grid, col: u64, row: u64) -> Style requires col < g.cols && row < g.rows
```

<div class="ref-item" id="terminal-cell_text"><a class="ref-name" href="#terminal-cell_text">terminal.cell_text</a></div>

```blood sig
pub fn cell_text(g: Grid, col: u64, row: u64) -> str requires col < g.cols && row < g.rows
```

Owned `str` for the grapheme at `(col, row)` in `next`; `""` on `width == 0` continuation cells,
and `"?"` for a stale pooled glyph index past `pool_len(g.pool)` (matching `write_cell_utf8`).

<div class="ref-item" id="terminal-cell_width"><a class="ref-name" href="#terminal-cell_width">terminal.cell_width</a></div>

```blood sig
pub fn cell_width(g: Grid, col: u64, row: u64) -> u8 requires col < g.cols && row < g.rows
```

<div class="ref-item" id="terminal-clear"><a class="ref-name" href="#terminal-clear">terminal.clear</a></div>

```blood sig
pub fn clear(mut g: Grid)
```

Reset the scissor and clear only rows marked since the previous clear. Raw lane
readers must see blanks immediately; no cell of an untouched row is visited.

Inside the plain block: one slice pair a row: the loop has no bounds checks and
vectorizes, where `buf.get` and `buf.set` cost a call a cell.

<div class="ref-item" id="terminal-clip_rect"><a class="ref-name" href="#terminal-clip_rect">terminal.clip_rect</a></div>

```blood sig
pub fn clip_rect(g: Grid) -> ui.tokens.Area
```

<div class="ref-item" id="terminal-commit"><a class="ref-name" href="#terminal-commit">terminal.commit</a></div>

```blood sig
pub fn commit(mut g: Grid)
```

Copies every damaged row from `next` into `front` and clears `row_damage`.

<div class="ref-item" id="terminal-commit_row"><a class="ref-name" href="#terminal-commit_row">terminal.commit_row</a></div>

```blood sig
pub fn commit_row(mut g: Grid, row: u64)
```

Copies row `row` from `next` into `front` and clears `row`'s damage bit.

<div class="ref-item" id="terminal-compact_pool"><a class="ref-name" href="#terminal-compact_pool">terminal.compact_pool</a></div>

```blood sig
pub fn compact_pool(mut g: Grid)
```

Compacts `g.pool` to only the multi-scalar graphemes still referenced by `next_a` or `front_a`,
rewriting their pooled indices in place and replacing any stale pooled indices (`>= pool_len`)
with 1-column `?` (blanking trailing continuations of wide stale heads and refreshing
`front_hashes` when `front` changed) so later interns cannot alias them. Never called
automatically inside frame drawing.

<div class="ref-item" id="terminal-damaged_row_count"><a class="ref-name" href="#terminal-damaged_row_count">terminal.damaged_row_count</a></div>

```blood sig
pub fn damaged_row_count(g: Grid) -> u64
```

<div class="ref-item" id="terminal-front_cell"><a class="ref-name" href="#terminal-front_cell">terminal.front_cell</a></div>

```blood sig
pub fn front_cell(g: Grid, col: u64, row: u64) -> Cell requires col < g.cols && row < g.rows
```

<div class="ref-item" id="terminal-has_damage"><a class="ref-name" href="#terminal-has_damage">terminal.has_damage</a></div>

```blood sig
pub fn has_damage(g: Grid) -> bool
```

<div class="ref-item" id="terminal-hide_cursor"><a class="ref-name" href="#terminal-hide_cursor">terminal.hide_cursor</a></div>

```blood sig
pub fn hide_cursor(mut g: Grid)
```

<div class="ref-item" id="terminal-invalidate"><a class="ref-name" href="#terminal-invalidate">terminal.invalidate</a></div>

```blood sig
pub fn invalidate(mut g: Grid)
```

Invalidates `front` (`INVALID_CELL_A`) and marks every row damaged while keeping `next` intact.

<div class="ref-item" id="terminal-is_row_damaged"><a class="ref-name" href="#terminal-is_row_damaged">terminal.is_row_damaged</a></div>

```blood sig
pub fn is_row_damaged(g: Grid, row: u64) -> bool
```

<div class="ref-item" id="terminal-link_slot"><a class="ref-name" href="#terminal-link_slot">terminal.link_slot</a></div>

```blood sig
pub fn link_slot(mut g: Grid, url: str) -> u64
```

The slot of `url` in `g.links`, added when new. When every slot is taken the table starts
over and every cell is rewritten, so no cell keeps a slot that now names another URL.
`url` is sanitized when stored: an OSC 8 payload can neither close its opener (`ESC`, `BEL`,
8-bit C1 `0x9B`/`0x9C`) nor carry any other C0/C1 control into the terminal.

<div class="ref-item" id="terminal-mark_all_damaged"><a class="ref-name" href="#terminal-mark_all_damaged">terminal.mark_all_damaged</a></div>

```blood sig
pub fn mark_all_damaged(mut g: Grid)
```

<div class="ref-item" id="terminal-mark_row_damaged"><a class="ref-name" href="#terminal-mark_row_damaged">terminal.mark_row_damaged</a></div>

```blood sig
pub fn mark_row_damaged(mut g: Grid, row: u64)
```

<div class="ref-item" id="terminal-maybe_compact_pool"><a class="ref-name" href="#terminal-maybe_compact_pool">terminal.maybe_compact_pool</a></div>

```blood sig
pub fn maybe_compact_pool(mut g: Grid)
```

<div class="ref-item" id="terminal-new_grid"><a class="ref-name" href="#terminal-new_grid">terminal.new_grid</a></div>

```blood sig
pub fn new_grid(cols: u64, rows: u64) -> Grid
```

Creates a double-buffered `cols x rows` grid (each dimension clamped to `GRID_MAX_DIM`)
initialized to `BLANK` with clean damage bits and 32 pre-allocated scissor stack slots so
steady-state frames never allocate on `push_clip`.

<div class="ref-item" id="terminal-new_pool"><a class="ref-name" href="#terminal-new_pool">terminal.new_pool</a></div>

```blood sig
pub fn new_pool() -> GraphemePool
```

<div class="ref-item" id="terminal-pool_intern"><a class="ref-name" href="#terminal-pool_intern">terminal.pool_intern</a></div>

```blood sig
pub fn pool_intern(mut p: GraphemePool, cluster: str) -> u32
```

Interns `cluster` in `p`, returning `GLYPH_POOL_BIT | idx`. Zero heap allocations on a hit.
Returned indices are invalidated or remapped by `compact_pool`, `maybe_compact_pool`, `resize`,
and amortized compaction during `diff`.

<div class="ref-item" id="terminal-pool_len"><a class="ref-name" href="#terminal-pool_len">terminal.pool_len</a></div>

```blood sig
pub fn pool_len(p: GraphemePool) -> u64
```

<div class="ref-item" id="terminal-pool_str"><a class="ref-name" href="#terminal-pool_str">terminal.pool_str</a></div>

```blood sig
pub fn pool_str(p: GraphemePool, idx: u32) -> str
```

Owned `str` copy of pooled grapheme `idx`, or `""` when `idx` is out of range or its span
exceeds `p.bytes.len()`. Pool indices are invalidated or remapped
by `compact_pool`, `maybe_compact_pool`, `resize`, and amortized compaction during `diff`.
Encoders use `pool_slice` or `write_cell_utf8`.

<div class="ref-item" id="terminal-pop_clip"><a class="ref-name" href="#terminal-pop_clip">terminal.pop_clip</a></div>

```blood sig
pub fn pop_clip(mut g: Grid)
```

<div class="ref-item" id="terminal-push_clip"><a class="ref-name" href="#terminal-push_clip">terminal.push_clip</a></div>

```blood sig
pub fn push_clip(mut g: Grid, r: ui.tokens.Area)
```

Pushes `r` intersected with `g.clip` onto pre-allocated `g.clips` slots (0 allocs up to depth 32).

<div class="ref-item" id="terminal-put_u64"><a class="ref-name" href="#terminal-put_u64">terminal.put_u64</a></div>

```blood sig
pub fn put_u64(mut g: Grid, col: u64, row: u64, w: u64, v: u64, style: Style) -> u64
```

Writes `v` in decimal right-aligned in `w` cells from `(col, row)`, padding with blanks in
`style`; every digit lands even when `v` is wider than `w`. Returns the column after the
last digit. Nothing is allocated: each blank and digit is one `put_char`.

<div class="ref-item" id="terminal-reset_clips"><a class="ref-name" href="#terminal-reset_clips">terminal.reset_clips</a></div>

```blood sig
pub fn reset_clips(mut g: Grid)
```

<div class="ref-item" id="terminal-resize"><a class="ref-name" href="#terminal-resize">terminal.resize</a></div>

```blood sig
pub fn resize(mut g: Grid, cols: u64, rows: u64)
```

Resizes `g` to `cols x rows`, retaining overlapping `next` cells (blanking any wide glyph split
by a narrower right edge), invalidating `front`, resetting clips, clamping cursor, and compacting `pool`.
Reuses the discarded `front` lanes for the new `next` buffer (copying each retained row as one
contiguous slice) and recycles the old `next` lanes into the invalidated `front` buffer.

<div class="ref-item" id="terminal-row_differs"><a class="ref-name" href="#terminal-row_differs">terminal.row_differs</a></div>

```blood sig
pub fn row_differs(g: Grid, row: u64) -> bool
```

Whether row `row` of `next` differs from `front`: one hoisted slice length check, then sixteen
cells at a time folded into `acc = acc | (fa[i] ^ na[i]) | (fb[i] ^ nb[i])` (no bounds or
overflow checks, so LLVM unrolls it), stopping at the first block that differs. A changed row
is usually decided in its first block; an unchanged one is read once.

<div class="ref-item" id="terminal-set_cursor"><a class="ref-name" href="#terminal-set_cursor">terminal.set_cursor</a></div>

```blood sig
pub fn set_cursor(mut g: Grid, col: u64, row: u64, visible: bool)
```

<div class="ref-item" id="terminal-settle_damage"><a class="ref-name" href="#terminal-settle_damage">terminal.settle_damage</a></div>

```blood sig
pub fn settle_damage(mut g: Grid) -> u64
```

Drops the damage bit of every row whose `next` cells equal `front` (a row cleared and painted
again the same) and returns how many rows are left: the rows this frame changes. `diff` runs it
first, so a row that did not change is compared once and then neither searched for a scroll,
encoded, hashed nor copied.

<div class="ref-item" id="terminal-verify_damage"><a class="ref-name" href="#terminal-verify_damage">terminal.verify_damage</a></div>

```blood sig
pub fn verify_damage(g: Grid) -> bool
```

Debug check: every row whose cells differ between `front` and `next` has its damage bit set,
and no out-of-range trailing bits are set in `row_damage`.

<div class="ref-item" id="terminal-verify_invariants"><a class="ref-name" href="#terminal-verify_invariants">terminal.verify_invariants</a></div>

```blood sig
pub fn verify_invariants(g: Grid) -> bool
```

Verifies buffer lengths, `verify_damage`, and the wide-glyph pairing invariant across `next`:
`width` is `0 | 1 | 2`, and `width(c) == 2 <==> (c + 1 < cols && width(c + 1) == 0)`.

<div class="ref-item" id="terminal-write_cell_utf8"><a class="ref-name" href="#terminal-write_cell_utf8">terminal.write_cell_utf8</a></div>

```blood sig
pub fn write_cell_utf8(g: Grid, a: u64, mut out: std.bytes.Bytes)
```

Appends the UTF-8 encoding of cell lane `a` directly into `out` (`0` heap allocations when
`out` has spare capacity; writes nothing for `width == 0` continuation cells).


## pkg/terminal/host.blood

<p class="ref-kind">Services</p>

<div class="ref-item" id="terminal-HostSys"><a class="ref-name" href="#terminal-HostSys">terminal.HostSys</a></div>

```blood sig
pub extern service HostSys
```

<p class="ref-kind">Structs</p>

<div class="ref-item" id="terminal-Host"><a class="ref-name" href="#terminal-Host">terminal.Host</a></div>

```blood sig
pub struct Host
```

Linear via `guard`: entered hosts own raw entry and teardown; borrowed hosts only
interact with a non-raw `std.os.ExitCleanup` registration matching `out_fd`.

<div class="ref-item" id="terminal-HostOptions"><a class="ref-name" href="#terminal-HostOptions">terminal.HostOptions</a></div>

```blood sig
pub struct HostOptions { mouse: bool, kitty: bool, probes: bool, inline: u16 }
```

What the host asks the terminal for at entry, each defaulting to today's behaviour:
`mouse` reporting (off: no mouse mode is ever written, hover included; inline never writes
one), Kitty keyboard negotiation (off: the legacy key form stays; inline keeps its own
limits), and the capability probes (off: nothing is asked, so no stray reply can enable
what was not asked for). `inline` rows draw the page under the prompt instead of the
alternate screen (`HostOptions.inline`). Root ground policy lives solely on `Look.ground`.

<div class="ref-item" id="terminal-Modes"><a class="ref-name" href="#terminal-Modes">terminal.Modes</a></div>

```blood sig
pub struct Modes { want: u8, on: u8, preexisting: u8, tried: u8, kitty: u8, mouse: bool, pixels_ok: bool }
```

`want` is what the terminal's answers allow and is not written yet; `on` is what this host
successfully wrote (and registered a reset for); `preexisting` is what DECRPM reported already
set (1 or 3, kept active without installing a reset); `tried` is what `Host.apply` already
attempted to write (never retried on failure).
`kitty` is the Kitty keyboard flags pushed (31; 7, without 8 and 16, in inline mode unless the
app sets it), and `mouse` whether the mouse is on, without which pixels are never asked for.

<div class="ref-item" id="terminal-RunOptions"><a class="ref-name" href="#terminal-RunOptions">terminal.RunOptions</a></div>

```blood sig
pub struct RunOptions { step_clock: bool }
```

A runner's time source: real time, or app time in frames (`STEP_FRAME_NS`), where input is read
only between bursts so the same input gives the same frames.

- `step_clock: bool`: App time in frames; `run_options` reads `BLOOD_TERM_CLOCK=step` at the shell edge.

<div class="ref-item" id="terminal-StepClock"><a class="ref-name" href="#terminal-StepClock">terminal.StepClock</a></div>

```blood sig
pub struct StepClock { on: bool, k: u64, hold: u64, due: u64, mark: u64, fed: u64, told: u64 }
```

Where the step clock stands. `k` frames have run; a driver's wait has `hold` frames left before
the rest of the input is decoded; the waiting `Cmd.After` fires on frame `due`; `mark` is the
driver's last mark; `fed` input bytes have been read, and the last idle report covered `told`.

<div class="ref-item" id="terminal-Winsize"><a class="ref-name" href="#terminal-Winsize">terminal.Winsize</a></div>

```blood sig
pub struct Winsize { ws_row: u16, ws_col: u16, ws_xpixel: u16, ws_ypixel: u16 }
```

Terminal dimensions in cells and pixels (zero where unknown).

<p class="ref-kind">Constants</p>

<div class="ref-item" id="terminal-CLIPBOARD_MAX_BYTES"><a class="ref-name" href="#terminal-CLIPBOARD_MAX_BYTES">terminal.CLIPBOARD_MAX_BYTES</a></div>

```blood sig
pub const CLIPBOARD_MAX_BYTES: u64
```

Maximum raw clipboard payload size accepted by `clip_seq_for` (16 MiB).

<div class="ref-item" id="terminal-HOST_MIN_READ_BUF"><a class="ref-name" href="#terminal-HOST_MIN_READ_BUF">terminal.HOST_MIN_READ_BUF</a></div>

```blood sig
pub const HOST_MIN_READ_BUF: u64
```

Minimum destination length guaranteed to hold a synthetic host resize report.

<div class="ref-item" id="terminal-HOST_READ_SHORT_BUF"><a class="ref-name" href="#terminal-HOST_READ_SHORT_BUF">terminal.HOST_READ_SHORT_BUF</a></div>

```blood sig
pub const HOST_READ_SHORT_BUF: i64
```

Returned by `Host.read` / `Host.read_from` when a resize is ready to report (no paste open,
no immediate input bytes) and `dest.len < HOST_MIN_READ_BUF`, keeping the host active and
preserving `pending_resize` for the next sufficiently sized read.

<div class="ref-item" id="terminal-STEP_FRAME_NS"><a class="ref-name" href="#terminal-STEP_FRAME_NS">terminal.STEP_FRAME_NS</a></div>

```blood sig
pub const STEP_FRAME_NS: u64
```

One frame of app time on the step clock (60 per second).

<p class="ref-kind">Service operations</p>

<div class="ref-item" id="terminal-HostSys-win_alloc_console"><a class="ref-name" href="#terminal-HostSys-win_alloc_console">terminal.HostSys.win_alloc_console</a></div>

```blood sig
fn terminal.HostSys.win_alloc_console() -> i32 = "AllocConsole"
```

<div class="ref-item" id="terminal-HostSys-win_close_handle"><a class="ref-name" href="#terminal-HostSys-win_close_handle">terminal.HostSys.win_close_handle</a></div>

```blood sig
fn terminal.HostSys.win_close_handle(handle: u64) -> i32 = "CloseHandle"
```

<div class="ref-item" id="terminal-HostSys-win_create_console_screen_buffer"><a class="ref-name" href="#terminal-HostSys-win_create_console_screen_buffer">terminal.HostSys.win_create_console_screen_buffer</a></div>

```blood sig
fn terminal.HostSys.win_create_console_screen_buffer(desired_access: u32, share_mode: u32, sec_attrs: std.Option<TermWinHandle>, flags: u32, reserved: std.Option<TermWinHandle>) -> u64 = "CreateConsoleScreenBuffer"
```

<div class="ref-item" id="terminal-HostSys-win_create_event_a"><a class="ref-name" href="#terminal-HostSys-win_create_event_a">terminal.HostSys.win_create_event_a</a></div>

```blood sig
fn terminal.HostSys.win_create_event_a(sec: std.Option<TermWinHandle>, manual_reset: i32, initial_state: i32, mut name: WinLockName) -> u64 = "CreateEventA"
```

<div class="ref-item" id="terminal-HostSys-win_create_file_w"><a class="ref-name" href="#terminal-HostSys-win_create_file_w">terminal.HostSys.win_create_file_w</a></div>

```blood sig
fn terminal.HostSys.win_create_file_w(mut path: WinWideName8, desired_access: u32, share_mode: u32, sec_attrs: std.Option<TermWinHandle>, creation_disp: u32, flags_and_attrs: u32, template_file: u64) -> u64 = "CreateFileW"
```

<div class="ref-item" id="terminal-HostSys-win_flush_console_input_buffer"><a class="ref-name" href="#terminal-HostSys-win_flush_console_input_buffer">terminal.HostSys.win_flush_console_input_buffer</a></div>

```blood sig
fn terminal.HostSys.win_flush_console_input_buffer(handle: u64) -> i32 = "FlushConsoleInputBuffer"
```

<div class="ref-item" id="terminal-HostSys-win_free_console"><a class="ref-name" href="#terminal-HostSys-win_free_console">terminal.HostSys.win_free_console</a></div>

```blood sig
fn terminal.HostSys.win_free_console() -> i32 = "FreeConsole"
```

<div class="ref-item" id="terminal-HostSys-win_get_console_cp"><a class="ref-name" href="#terminal-HostSys-win_get_console_cp">terminal.HostSys.win_get_console_cp</a></div>

```blood sig
fn terminal.HostSys.win_get_console_cp() -> u32 = "GetConsoleCP"
```

<div class="ref-item" id="terminal-HostSys-win_get_console_mode"><a class="ref-name" href="#terminal-HostSys-win_get_console_mode">terminal.HostSys.win_get_console_mode</a></div>

```blood sig
fn terminal.HostSys.win_get_console_mode(handle: u64, mut mode: u32) -> i32 = "GetConsoleMode"
```

<div class="ref-item" id="terminal-HostSys-win_get_console_output_cp"><a class="ref-name" href="#terminal-HostSys-win_get_console_output_cp">terminal.HostSys.win_get_console_output_cp</a></div>

```blood sig
fn terminal.HostSys.win_get_console_output_cp() -> u32 = "GetConsoleOutputCP"
```

<div class="ref-item" id="terminal-HostSys-win_get_console_screen_buffer_info"><a class="ref-name" href="#terminal-HostSys-win_get_console_screen_buffer_info">terminal.HostSys.win_get_console_screen_buffer_info</a></div>

```blood sig
fn terminal.HostSys.win_get_console_screen_buffer_info(handle: u64, mut info: std.sys.WinConsoleScreenBufferInfo) -> i32 = "GetConsoleScreenBufferInfo"
```

<div class="ref-item" id="terminal-HostSys-win_get_current_process_id"><a class="ref-name" href="#terminal-HostSys-win_get_current_process_id">terminal.HostSys.win_get_current_process_id</a></div>

```blood sig
fn terminal.HostSys.win_get_current_process_id() -> u32 = "GetCurrentProcessId"
```

<div class="ref-item" id="terminal-HostSys-win_get_file_type"><a class="ref-name" href="#terminal-HostSys-win_get_file_type">terminal.HostSys.win_get_file_type</a></div>

```blood sig
fn terminal.HostSys.win_get_file_type(handle: u64) -> u32 = "GetFileType"
```

<div class="ref-item" id="terminal-HostSys-win_get_last_error"><a class="ref-name" href="#terminal-HostSys-win_get_last_error">terminal.HostSys.win_get_last_error</a></div>

```blood sig
fn terminal.HostSys.win_get_last_error() -> u32 = "GetLastError"
```

<div class="ref-item" id="terminal-HostSys-win_get_number_of_console_input_events"><a class="ref-name" href="#terminal-HostSys-win_get_number_of_console_input_events">terminal.HostSys.win_get_number_of_console_input_events</a></div>

```blood sig
fn terminal.HostSys.win_get_number_of_console_input_events(handle: u64, mut count: u32) -> i32 = "GetNumberOfConsoleInputEvents"
```

<div class="ref-item" id="terminal-HostSys-win_get_std_handle"><a class="ref-name" href="#terminal-HostSys-win_get_std_handle">terminal.HostSys.win_get_std_handle</a></div>

```blood sig
fn terminal.HostSys.win_get_std_handle(std_handle: i32) -> std.Option<TermWinHandle> = "GetStdHandle"
```

Windows console ops (`kernel32.dll`), infallible (`GetLastError` translates on failure).

<div class="ref-item" id="terminal-HostSys-win_read_console_input_w"><a class="ref-name" href="#terminal-HostSys-win_read_console_input_w">terminal.HostSys.win_read_console_input_w</a></div>

```blood sig
fn terminal.HostSys.win_read_console_input_w(handle: u64, mut buf: WinInputBatch, len: u32, mut read: u32) -> i32 = "ReadConsoleInputW"
```

<div class="ref-item" id="terminal-HostSys-win_set_console_cp"><a class="ref-name" href="#terminal-HostSys-win_set_console_cp">terminal.HostSys.win_set_console_cp</a></div>

```blood sig
fn terminal.HostSys.win_set_console_cp(cp: u32) -> i32 = "SetConsoleCP"
```

<div class="ref-item" id="terminal-HostSys-win_set_console_mode"><a class="ref-name" href="#terminal-HostSys-win_set_console_mode">terminal.HostSys.win_set_console_mode</a></div>

```blood sig
fn terminal.HostSys.win_set_console_mode(handle: u64, mode: u32) -> i32 = "SetConsoleMode"
```

<div class="ref-item" id="terminal-HostSys-win_set_console_output_cp"><a class="ref-name" href="#terminal-HostSys-win_set_console_output_cp">terminal.HostSys.win_set_console_output_cp</a></div>

```blood sig
fn terminal.HostSys.win_set_console_output_cp(cp: u32) -> i32 = "SetConsoleOutputCP"
```

<div class="ref-item" id="terminal-HostSys-win_set_last_error"><a class="ref-name" href="#terminal-HostSys-win_set_last_error">terminal.HostSys.win_set_last_error</a></div>

```blood sig
fn terminal.HostSys.win_set_last_error(code: u32) = "SetLastError"
```

<div class="ref-item" id="terminal-HostSys-win_set_std_handle"><a class="ref-name" href="#terminal-HostSys-win_set_std_handle">terminal.HostSys.win_set_std_handle</a></div>

```blood sig
fn terminal.HostSys.win_set_std_handle(std_handle: i32, handle: std.Option<TermWinHandle>) -> i32 = "SetStdHandle"
```

<div class="ref-item" id="terminal-HostSys-win_wait_for_single_object"><a class="ref-name" href="#terminal-HostSys-win_wait_for_single_object">terminal.HostSys.win_wait_for_single_object</a></div>

```blood sig
fn terminal.HostSys.win_wait_for_single_object(handle: u64, timeout_ms: u32) -> u32 = "WaitForSingleObject"
```

<p class="ref-kind">Functions</p>

<div class="ref-item" id="terminal-clip_seq"><a class="ref-name" href="#terminal-clip_seq">terminal.clip_seq</a></div>

```blood sig
pub fn clip_seq(text: str) -> str
```

`ESC ] 52 ; c ; <base64 of text> BEL`: the sequence that puts `text` on the terminal's
clipboard without multiplexer passthrough.

<div class="ref-item" id="terminal-clip_seq_for"><a class="ref-name" href="#terminal-clip_seq_for">terminal.clip_seq_for</a></div>

```blood sig
pub fn clip_seq_for(text: str, mux: Mux) -> str
```

`ESC ] 52 ; c ; <base64 of text> BEL` wrapped for `mux` passthrough (tmux doubled-ESC DCS or
GNU screen 252-byte chunked DCS). Returns `""` when `text.len > CLIPBOARD_MAX_BYTES`.

<div class="ref-item" id="terminal-host_open_fds"><a class="ref-name" href="#terminal-host_open_fds">terminal.host_open_fds</a></div>

```blood sig
pub fn host_open_fds(input: i32, output: i32, opts: HostOptions) -> Host needs { HostSys, std.os.Libc, std.os.ExitCleanup }
```

POSIX borrows the two descriptors; Windows opens the standard console handles.

<div class="ref-item" id="terminal-Host-apply"><a class="ref-name" href="#terminal-Host-apply">terminal.Host.apply</a></div>

```blood sig
pub fn Host.apply(mut h: Host, mut m: Modes) -> bool needs { HostSys, std.os.Libc, std.os.ExitCleanup }
```

Writes what `m` wants (filtered by `h.opts` and excluding preexisting mode bits), each mode with
its inverse registered first in line for every exit. Returns `true` when nothing is wanted,
`false` when inactive or a write fails (stopping an entered/slot-owning host with the failing
errno); nothing is asked twice either way.

<div class="ref-item" id="terminal-Host-close"><a class="ref-name" href="#terminal-Host-close">terminal.Host.close</a></div>

```blood sig
pub fn Host.close(move h: Host) -> i32 needs { HostSys, std.os.Libc, std.os.ExitCleanup }
```

<div class="ref-item" id="terminal-Host-from_fds"><a class="ref-name" href="#terminal-Host-from_fds">terminal.Host.from_fds</a></div>

```blood sig
pub fn Host.from_fds(in_fd: i32, out_fd: i32) -> Host
```

Pipe-backed host borrowing caller-owned `in_fd`/`out_fd` (no raw-mode enter; unsupported on
Windows and WASM, where it returns an inactive host with status `std.os.ENOSYS`). Reversible
mode and property transactions (`apply`, `set_cursor_shape`, `set_cursor_color`, `set_palette`)
only succeed against an existing non-raw `std.os.ExitCleanup` registration targeting `out_fd`,
and `Host.close` only flushes that matching slot without touching other descriptors or a live
`SIGWINCH` watcher.

<div class="ref-item" id="terminal-Host-inline_rows"><a class="ref-name" href="#terminal-Host-inline_rows">terminal.Host.inline_rows</a></div>

```blood sig
pub fn Host.inline_rows(h: Host) -> u16
```

Active inline region height (rows) recorded in this host's teardown snapshot (`0` for alt-screen).

<div class="ref-item" id="terminal-Host-is_tty"><a class="ref-name" href="#terminal-Host-is_tty">terminal.Host.is_tty</a></div>

```blood sig
pub fn Host.is_tty(h: Host) -> bool
```

<div class="ref-item" id="terminal-Host-last_read_was_report"><a class="ref-name" href="#terminal-Host-last_read_was_report">terminal.Host.last_read_was_report</a></div>

```blood sig
pub fn Host.last_read_was_report(h: Host) -> bool
```

Whether the most recent `Host.read` or `Host.read_from` call returned a host-synthesized
resize (`CSI = 48 ; ... t`) or resume (`CSI = 49 ; ... t`) report rather than raw terminal
bytes, a timeout (`0`), or an error/short-buffer status (`< 0`).

<div class="ref-item" id="terminal-Host-now"><a class="ref-name" href="#terminal-Host-now">terminal.Host.now</a></div>

```blood sig
pub fn Host.now(h: Host) -> u64
```

<div class="ref-item" id="terminal-Host-open"><a class="ref-name" href="#terminal-Host-open">terminal.Host.open</a></div>

```blood sig
pub fn Host.open() -> Host needs { HostSys, std.os.Libc, std.os.ExitCleanup }
```

<div class="ref-item" id="terminal-Host-open_options"><a class="ref-name" href="#terminal-Host-open_options">terminal.Host.open_options</a></div>

```blood sig
pub fn Host.open_options(opts: HostOptions) -> Host needs { HostSys, std.os.Libc, std.os.ExitCleanup }
```

`Host.open` with the entry options said aloud.

<div class="ref-item" id="terminal-Host-options"><a class="ref-name" href="#terminal-Host-options">terminal.Host.options</a></div>

```blood sig
pub fn Host.options(h: Host) -> HostOptions
```

Entry options this host was opened with.

<div class="ref-item" id="terminal-Host-read"><a class="ref-name" href="#terminal-Host-read">terminal.Host.read</a></div>

```blood sig
pub fn Host.read(mut h: Host, deadline: u64, mut dest: [u8]) -> i64 needs { HostSys, std.os.Libc, std.os.ExitCleanup }
```

Wait until an absolute monotonic deadline; zero means wait for input forever.
A positive return is a byte count; zero a timer; -1 EOF or error (already restored).
A new window size is a positive return too: the host's size report alone, with any input
left for the next read. Call `Screen.keys_from_host` (or check `Host.last_read_was_report`
and call `decode_host_report`) when feeding bytes from `Host.read` so synthesized reports
stay distinct from raw terminal payload.

<div class="ref-item" id="terminal-Host-read_from"><a class="ref-name" href="#terminal-Host-read_from">terminal.Host.read_from</a></div>

```blood sig
pub fn Host.read_from(mut h: Host, fd: i32, deadline: u64, mut dest: [u8]) -> i64 needs { HostSys, std.os.Libc, std.os.ExitCleanup }
```

Same as `Host.read`, reading from `fd` while keeping `h`'s original tty descriptor for teardown.
Returns `HOST_READ_SHORT_BUF` (-2) without stopping `h` when a resize is ready (with no paste
open and no immediate input bytes) and `dest.len < HOST_MIN_READ_BUF`; `dest.len == 0` stops `h`.
Synthetic resize reports are deferred while bracketed paste framing is open.

<div class="ref-item" id="terminal-Host-set_cursor_color"><a class="ref-name" href="#terminal-Host-set_cursor_color">terminal.Host.set_cursor_color</a></div>

```blood sig
pub fn Host.set_cursor_color(mut h: Host, r: u8, g: u8, b: u8) -> bool needs { HostSys, std.os.Libc, std.os.ExitCleanup }
```

Sets OSC 12 cursor color on `h`, registering `OSC 112 BEL` restoration once and updating the `SIGCONT` replay slot.

<div class="ref-item" id="terminal-Host-set_cursor_shape"><a class="ref-name" href="#terminal-Host-set_cursor_shape">terminal.Host.set_cursor_shape</a></div>

```blood sig
pub fn Host.set_cursor_shape(mut h: Host, shape: CursorShape) -> bool needs { HostSys, std.os.Libc, std.os.ExitCleanup }
```

Sets DECSCUSR cursor shape on `h`, registering `CSI 0 SP q` restoration once and updating the `SIGCONT` replay slot.

<div class="ref-item" id="terminal-Host-set_in_paste"><a class="ref-name" href="#terminal-Host-set_in_paste">terminal.Host.set_in_paste</a></div>

```blood sig
pub fn Host.set_in_paste(mut h: Host, active: bool)
```

Synchronizes the host's bracketed-paste framing flag when a caller enters or expires paste.

<div class="ref-item" id="terminal-Host-set_inline_rows"><a class="ref-name" href="#terminal-Host-set_inline_rows">terminal.Host.set_inline_rows</a></div>

```blood sig
pub fn Host.set_inline_rows(mut h: Host, rows: u16) -> bool needs { HostSys, std.os.Libc, std.os.ExitCleanup }
```

Updates the registered inline teardown height (and on POSIX, the `SIGCONT` resume reservation in
`std/rt/term_exit/` `on_bytes`) clamped to `[1, h.opts.inline]` in place without writing bytes to the
terminal, so exits and resumes after a resize match the new height. Returns `true` for
alternate-screen hosts and unchanged heights; `false` when inactive, borrowed, or when updating
the crash-safe cleanup snapshot fails.

<div class="ref-item" id="terminal-Host-set_progress"><a class="ref-name" href="#terminal-Host-set_progress">terminal.Host.set_progress</a></div>

```blood sig
pub fn Host.set_progress(mut h: Host, p: ProgressState) -> bool needs { HostSys, std.os.Libc, std.os.ExitCleanup }
```

Sets OSC 9;4 progress state on `h`, registering `OSC 9;4;0;0 ST` restoration once and updating
the `SIGCONT` replay slot so abnormal exit, suspend, or close clears the terminal indicator.

<div class="ref-item" id="terminal-Host-size"><a class="ref-name" href="#terminal-Host-size">terminal.Host.size</a></div>

```blood sig
pub fn Host.size(h: Host) -> Winsize needs { HostSys, std.os.Libc }
```

Current terminal size in cells (defaulting zero axes to 80x24) and pixels (zero where unknown).

<div class="ref-item" id="terminal-Host-status"><a class="ref-name" href="#terminal-Host-status">terminal.Host.status</a></div>

```blood sig
pub fn Host.status(h: Host) -> i32
```

Non-negative host status (`0` = ok, `> 0` = POSIX errno) from entry, inline setup, I/O, or teardown.

<div class="ref-item" id="terminal-Host-sync_input_deadline"><a class="ref-name" href="#terminal-Host-sync_input_deadline">terminal.Host.sync_input_deadline</a></div>

```blood sig
pub fn Host.sync_input_deadline(mut h: Host, due: u64)
```

Extends the active paste or framing deferral deadline to at least `due` (monotonic
nanoseconds). Callers performing delayed decoding pass the decoder's current wait deadline
(`Screen.wait_deadline(0)` / `InputStream.deadline`) before calling `read_from`. Leaves `h`
untouched when `due == 0` or `h` is not actively deferring.

<div class="ref-item" id="terminal-Host-write"><a class="ref-name" href="#terminal-Host-write">terminal.Host.write</a></div>

```blood sig
pub fn Host.write(mut h: Host, frame: [u8]) -> bool needs { HostSys, std.os.Libc, std.os.ExitCleanup }
```

Frames keep the native Libc slice ABI on POSIX and `WriteConsoleW`/`WriteFile` on Windows. The C
loop on POSIX is reserved for mode transactions and signal cleanup, where a pending signal must
bound the wait.

<div class="ref-item" id="terminal-Modes-hear"><a class="ref-name" href="#terminal-Modes-hear">terminal.Modes.hear</a></div>

```blood sig
pub fn Modes.hear(mut m: Modes, ev: Event, form: InputForm)
```

Notes what `ev`, something the terminal said, allows. `form` is how the decoder counts the
mouse now: pixel-mouse support is remembered if `1016` arrives before cell dimensions and
requested on the first resize that supplies positive cell width and height.

<div class="ref-item" id="terminal-run_options"><a class="ref-name" href="#terminal-run_options">terminal.run_options</a></div>

```blood sig
pub fn run_options() -> RunOptions needs { std.sys.Env }
```

Runner options resolved at the shell edge (`BLOOD_TERM_CLOCK=step` turns on the step clock).

<div class="ref-item" id="terminal-step_clock"><a class="ref-name" href="#terminal-step_clock">terminal.step_clock</a></div>

```blood sig
pub fn step_clock(on: bool) -> StepClock
```

<div class="ref-item" id="terminal-step_clock_wanted"><a class="ref-name" href="#terminal-step_clock_wanted">terminal.step_clock_wanted</a></div>

```blood sig
pub fn step_clock_wanted(opts: RunOptions) -> bool
```

Whether `opts` asks for the step clock (pure; `BLOOD_TERM_CLOCK` is read at the shell edge by `run_options`).

<div class="ref-item" id="terminal-winsize_cells"><a class="ref-name" href="#terminal-winsize_cells">terminal.winsize_cells</a></div>

```blood sig
pub fn winsize_cells(cols: u16, rows: u16) -> Winsize
```

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="terminal-Default_for_Winsize">std.Default for terminal.Winsize</code> <code id="terminal-Eq_for_HostRead">std.Eq for terminal.HostRead</code> <code id="terminal-Eq_for_Modes">std.Eq for terminal.Modes</code> <code id="terminal-Eq_for_RunOptions">std.Eq for terminal.RunOptions</code> <code id="terminal-Eq_for_Winsize">std.Eq for terminal.Winsize</code> <code id="terminal-Show_for_Modes">std.Show for terminal.Modes</code> <code id="terminal-Show_for_RunOptions">std.Show for terminal.RunOptions</code> <code id="terminal-Show_for_Winsize">std.Show for terminal.Winsize</code></p>


## pkg/terminal/input.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="terminal-Decoder"><a class="ref-name" href="#terminal-Decoder">terminal.Decoder</a></div>

```blood sig
pub struct Decoder { at: u64, scan: u64, mode: InputMode, overflow: bool, reply_esc: bool, saved: [u8; 256], saved_len: u64, form: InputForm, text: [u32; 128], text_n: u64, text_i: u64, text_mods: u8, text_kind: u8, pixels_source: u8, resumed: bool }
```

`at` is the start of the live token; `scan` is the next byte to inspect inside a paste or
control string. Only an interrupted key has a prefix outside the caller's live buffer.

- `text: [u32; 128]`: The rest of a Kitty key's text after its first scalar (`CSI key ; mods ; t1 : t2 .. u`), handed out one text key at a time (`Event.Key` with key 0) before the next input: `text[text_i..text_n]`, with the key's mods and kind.
- `pixels_source: u8`: Origin of cached `form.w`/`form.h`: 0 none/manual, 1 synthetic host report, 2 in-band report.
- `resumed: bool`: True when the event just returned came from a synthetic host resume report (`CSI = 49 ; .. t`).

<div class="ref-item" id="terminal-InputForm"><a class="ref-name" href="#terminal-InputForm">terminal.InputForm</a></div>

```blood sig
pub struct InputForm { pixels: bool, w: u32, h: u32, us_keys: bool, kitty_active: bool, expect_cpr: bool, held_buttons: u8 }
```

What form the terminal's reports take, as the stream itself has said. Mouse reports are in
pixels (`pixels`) when it last reported DEC mode 1016 set, the cell being `w` by `h` pixels by
the last size report (0 when unknown). Keys carry where they are on a US layout (`us_keys`)
when its last Kitty flags reply has report-alternate-keys (4) set: then a key with no
base-layout key sits where a US keyboard has it.

<p class="ref-kind">Enums</p>

<div class="ref-item" id="terminal-Event"><a class="ref-name" href="#terminal-Event">terminal.Event</a></div>

```blood sig
pub enum Event { None, Key { code: u32, mods: u8, kind: u8, key: u32, us_key: std.Option<u32> }, Mouse { kind: u8, button: u8, col: u32, row: u32, mods: u8, sub_x: u8, sub_y: u8 }, Paste { span: std.bytes.Span }, Focus { gained: bool }, Mode { mode: u32, value: u8 }, KittyFlags { flags: u32 }, Background { light: bool, rgb: std.Option<u32> }, Foreground { rgb: u32 }, Palette { slot: u8, rgb: u32 }, Truecolor, TermVersion { kind: Kind, major: u16, minor: u16, patch: u16 }, DeviceAttrs, Unknown { span: std.bytes.Span }, Resize { cols: u32, rows: u32, width: u32, height: u32, inband: bool }, Frames { n: u32, mark: u32 } }
```

One decoded input event. `Paste` and `Unknown` point into the input, so they stay valid until
the caller drops those bytes (`decoder_compact`).

- `None`: Nothing complete yet: read more input (or pass `final = true` when no more is coming).
- `Key { code: u32, mods: u8, kind: u8, key: u32, us_key: std.Option<u32> }`: `code` is what the key types, a Unicode scalar (`A` for shift+a), or for a key that types nothing a `KEY_*` code or the key's own scalar (`a` for ctrl+a). `key` is the key itself, unshifted (Kitty's key code: `a` for both a and A, 0 for text with no key), so a release, which types nothing, is matched to its press by `key`. `mods` is `MOD_*` bits without the lock keys; `kind` is `KEY_PRESS`, `KEY_REPEAT` or `KEY_RELEASE` (only the Kitty protocol reports the last two, with its event-type flag). `us_key` is the key at the same place on a US layout, whatever this layout types there (Kitty's base-layout key: `w` for the key that types `,` on Dvorak), when the terminal reports it (`InputForm.us_keys`), else `None`. Match a key by what it types with `Event.types` and by where it is with `Event.at_us_key`. A literal may leave out `key` (0) and `us_key` (`None`), and a mouse literal `sub_x` and `sub_y` (128), so an app's events written before those fields still build.
- `Mouse { kind: u8, button: u8, col: u32, row: u32, mods: u8, sub_x: u8, sub_y: u8 }`: `kind` is `MOUSE_*`; `button` is 0 left, 1 middle, 2 right, 4.. extra buttons (unused for move and wheel); `col` and `row` are 0-based cells; `sub_x` and `sub_y` where in the cell, in 256ths, which the pixel form (DEC mode 1016) gives and the cell form puts at the middle (128), so a canvas of `n` dots a cell takes dot `col * n + sub_x * n / 256` either way.
- `Mode { mode: u32, value: u8 }`: A DECRQM reply: DEC private `mode` is 0 unknown, 1 set, 2 reset, 3 always set, 4 always reset.
- `KittyFlags { flags: u32 }`: The Kitty keyboard flags in effect (reply to `CSI ? u`): the protocol is supported.
- `Background { light: bool, rgb: std.Option<u32> }`: The terminal's ground: `rgb` is its colour (the reply to `OSC 11 ; ?`), or `None` when the terminal said only light or dark (`CSI ? 997 ; 1|2 n`, DEC mode 2031).
- `Foreground { rgb: u32 }`: The terminal's default foreground colour (`OSC 10 ; rgb:...`).
- `Palette { slot: u8, rgb: u32 }`: What palette slot `slot` holds, 24-bit `rgb` (the reply to `OSC 4 ; slot ; ?`).
- `TermVersion { kind: Kind, major: u16, minor: u16, patch: u16 }`: Parsed XTVERSION reply (`DCS >| name version ST`).
- `DeviceAttrs`: A DA1 reply (`CSI ? .. c`): every terminal answers, so it ends a capability probe.
- `Unknown { span: std.bytes.Span }`: A sequence or byte the decoder does not know, skipped whole.
- `Resize { cols: u32, rows: u32, width: u32, height: u32, inband: bool }`: The text area is now `cols` by `rows` cells, `width` by `height` pixels (0 when unknown). `inband` when the terminal reported it in the input stream itself (DEC mode 2048), which puts it in order with the keys around it; else the host read it at the window-size signal.
- `Frames { n: u32, mark: u32 }`: `CSI = n ; mark w`: under the step clock (`host.blood`), run `n` frames before decoding the rest of the input; a nonzero `mark` names the input so far in the next idle report.

<div class="ref-item" id="terminal-InputMode"><a class="ref-name" href="#terminal-InputMode">terminal.InputMode</a></div>

```blood sig
pub enum InputMode { Key, Paste { body: u64, deadline: u64, seen: u64 }, String { kind: ReplyKind, deadline: u64 }, CsiDrain { deadline: u64 } }
```

<p class="ref-kind">Constants</p>

<div class="ref-item" id="terminal-KEY_BACKSPACE"><a class="ref-name" href="#terminal-KEY_BACKSPACE">terminal.KEY_BACKSPACE</a></div>

```blood sig
pub const KEY_BACKSPACE: u32
```

<div class="ref-item" id="terminal-KEY_DELETE"><a class="ref-name" href="#terminal-KEY_DELETE">terminal.KEY_DELETE</a></div>

```blood sig
pub const KEY_DELETE: u32
```

<div class="ref-item" id="terminal-KEY_DOWN"><a class="ref-name" href="#terminal-KEY_DOWN">terminal.KEY_DOWN</a></div>

```blood sig
pub const KEY_DOWN: u32
```

<div class="ref-item" id="terminal-KEY_END"><a class="ref-name" href="#terminal-KEY_END">terminal.KEY_END</a></div>

```blood sig
pub const KEY_END: u32
```

<div class="ref-item" id="terminal-KEY_ENTER"><a class="ref-name" href="#terminal-KEY_ENTER">terminal.KEY_ENTER</a></div>

```blood sig
pub const KEY_ENTER: u32
```

<div class="ref-item" id="terminal-KEY_ESCAPE"><a class="ref-name" href="#terminal-KEY_ESCAPE">terminal.KEY_ESCAPE</a></div>

```blood sig
pub const KEY_ESCAPE: u32
```

<div class="ref-item" id="terminal-KEY_F1"><a class="ref-name" href="#terminal-KEY_F1">terminal.KEY_F1</a></div>

```blood sig
pub const KEY_F1: u32
```

F1; F2..F35 follow in order.

<div class="ref-item" id="terminal-KEY_HOME"><a class="ref-name" href="#terminal-KEY_HOME">terminal.KEY_HOME</a></div>

```blood sig
pub const KEY_HOME: u32
```

<div class="ref-item" id="terminal-KEY_INSERT"><a class="ref-name" href="#terminal-KEY_INSERT">terminal.KEY_INSERT</a></div>

```blood sig
pub const KEY_INSERT: u32
```

<div class="ref-item" id="terminal-KEY_LEFT"><a class="ref-name" href="#terminal-KEY_LEFT">terminal.KEY_LEFT</a></div>

```blood sig
pub const KEY_LEFT: u32
```

<div class="ref-item" id="terminal-KEY_PAGE_DOWN"><a class="ref-name" href="#terminal-KEY_PAGE_DOWN">terminal.KEY_PAGE_DOWN</a></div>

```blood sig
pub const KEY_PAGE_DOWN: u32
```

<div class="ref-item" id="terminal-KEY_PAGE_UP"><a class="ref-name" href="#terminal-KEY_PAGE_UP">terminal.KEY_PAGE_UP</a></div>

```blood sig
pub const KEY_PAGE_UP: u32
```

<div class="ref-item" id="terminal-KEY_PRESS"><a class="ref-name" href="#terminal-KEY_PRESS">terminal.KEY_PRESS</a></div>

```blood sig
pub const KEY_PRESS: u8
```

<div class="ref-item" id="terminal-KEY_RELEASE"><a class="ref-name" href="#terminal-KEY_RELEASE">terminal.KEY_RELEASE</a></div>

```blood sig
pub const KEY_RELEASE: u8
```

<div class="ref-item" id="terminal-KEY_REPEAT"><a class="ref-name" href="#terminal-KEY_REPEAT">terminal.KEY_REPEAT</a></div>

```blood sig
pub const KEY_REPEAT: u8
```

<div class="ref-item" id="terminal-KEY_RIGHT"><a class="ref-name" href="#terminal-KEY_RIGHT">terminal.KEY_RIGHT</a></div>

```blood sig
pub const KEY_RIGHT: u32
```

<div class="ref-item" id="terminal-KEY_TAB"><a class="ref-name" href="#terminal-KEY_TAB">terminal.KEY_TAB</a></div>

```blood sig
pub const KEY_TAB: u32
```

<div class="ref-item" id="terminal-KEY_UP"><a class="ref-name" href="#terminal-KEY_UP">terminal.KEY_UP</a></div>

```blood sig
pub const KEY_UP: u32
```

<div class="ref-item" id="terminal-MAX_TERM_COLS"><a class="ref-name" href="#terminal-MAX_TERM_COLS">terminal.MAX_TERM_COLS</a></div>

```blood sig
pub const MAX_TERM_COLS: u32
```

Maximum terminal dimensions accepted from size reports so untrusted stdin cannot trigger
multi-gigabyte grid/frame-buffer allocations.

<div class="ref-item" id="terminal-MAX_TERM_ROWS"><a class="ref-name" href="#terminal-MAX_TERM_ROWS">terminal.MAX_TERM_ROWS</a></div>

```blood sig
pub const MAX_TERM_ROWS: u32
```

<div class="ref-item" id="terminal-MOD_ALT"><a class="ref-name" href="#terminal-MOD_ALT">terminal.MOD_ALT</a></div>

```blood sig
pub const MOD_ALT: u8
```

<div class="ref-item" id="terminal-MOD_CTRL"><a class="ref-name" href="#terminal-MOD_CTRL">terminal.MOD_CTRL</a></div>

```blood sig
pub const MOD_CTRL: u8
```

<div class="ref-item" id="terminal-MOD_SHIFT"><a class="ref-name" href="#terminal-MOD_SHIFT">terminal.MOD_SHIFT</a></div>

```blood sig
pub const MOD_SHIFT: u8
```

<div class="ref-item" id="terminal-MOD_SUPER"><a class="ref-name" href="#terminal-MOD_SUPER">terminal.MOD_SUPER</a></div>

```blood sig
pub const MOD_SUPER: u8
```

<div class="ref-item" id="terminal-MOUSE_DRAG"><a class="ref-name" href="#terminal-MOUSE_DRAG">terminal.MOUSE_DRAG</a></div>

```blood sig
pub const MOUSE_DRAG: u8
```

<div class="ref-item" id="terminal-MOUSE_LEAVE"><a class="ref-name" href="#terminal-MOUSE_LEAVE">terminal.MOUSE_LEAVE</a></div>

```blood sig
pub const MOUSE_LEAVE: u8
```

The pointer left the window (kitty, in the pixel form only).

<div class="ref-item" id="terminal-MOUSE_MOVE"><a class="ref-name" href="#terminal-MOUSE_MOVE">terminal.MOUSE_MOVE</a></div>

```blood sig
pub const MOUSE_MOVE: u8
```

<div class="ref-item" id="terminal-MOUSE_PRESS"><a class="ref-name" href="#terminal-MOUSE_PRESS">terminal.MOUSE_PRESS</a></div>

```blood sig
pub const MOUSE_PRESS: u8
```

<div class="ref-item" id="terminal-MOUSE_RELEASE"><a class="ref-name" href="#terminal-MOUSE_RELEASE">terminal.MOUSE_RELEASE</a></div>

```blood sig
pub const MOUSE_RELEASE: u8
```

<div class="ref-item" id="terminal-MOUSE_SCROLL_DOWN"><a class="ref-name" href="#terminal-MOUSE_SCROLL_DOWN">terminal.MOUSE_SCROLL_DOWN</a></div>

```blood sig
pub const MOUSE_SCROLL_DOWN: u8
```

<div class="ref-item" id="terminal-MOUSE_SCROLL_LEFT"><a class="ref-name" href="#terminal-MOUSE_SCROLL_LEFT">terminal.MOUSE_SCROLL_LEFT</a></div>

```blood sig
pub const MOUSE_SCROLL_LEFT: u8
```

<div class="ref-item" id="terminal-MOUSE_SCROLL_RIGHT"><a class="ref-name" href="#terminal-MOUSE_SCROLL_RIGHT">terminal.MOUSE_SCROLL_RIGHT</a></div>

```blood sig
pub const MOUSE_SCROLL_RIGHT: u8
```

<div class="ref-item" id="terminal-MOUSE_SCROLL_UP"><a class="ref-name" href="#terminal-MOUSE_SCROLL_UP">terminal.MOUSE_SCROLL_UP</a></div>

```blood sig
pub const MOUSE_SCROLL_UP: u8
```

<p class="ref-kind">Functions</p>

<div class="ref-item" id="terminal-decoder"><a class="ref-name" href="#terminal-decoder">terminal.decoder</a></div>

```blood sig
pub fn decoder() -> Decoder
```

<div class="ref-item" id="terminal-decoder_compact"><a class="ref-name" href="#terminal-decoder_compact">terminal.decoder_compact</a></div>

```blood sig
pub fn decoder_compact(mut d: Decoder, mut buf: std.bytes.Bytes)
```

Drops the bytes the decoder has read from `buf` and rebases it to the start.

<div class="ref-item" id="terminal-write_kitty_keyboard"><a class="ref-name" href="#terminal-write_kitty_keyboard">terminal.write_kitty_keyboard</a></div>

```blood sig
pub fn write_kitty_keyboard(mut out: std.bytes.Bytes, flags: u64)
```

Appends `CSI > flags u` (push Kitty keyboard flags; 1 disambiguates escape codes) or, with
`flags == 0`, `CSI < u` (pop them on exit).

<div class="ref-item" id="terminal-write_probe"><a class="ref-name" href="#terminal-write_probe">terminal.write_probe</a></div>

```blood sig
pub fn write_probe(mut out: std.bytes.Bytes)
```

Appends the startup probe: DECRQM for synchronized output (`CSI ? 2026 $ p`), the Kitty flags
query (`CSI ? u`) and DA1 (`CSI c`). Replies arrive as `Event.Mode`, `Event.KittyFlags` and
`Event.DeviceAttrs {}`; DA1 comes last, so a terminal that skipped the others doesn't support them.
The guard's startup probe with every question on: today's behaviour.

<div class="ref-item" id="terminal-write_probe_options"><a class="ref-name" href="#terminal-write_probe_options">terminal.write_probe_options</a></div>

```blood sig
pub fn write_probe_options(mut out: std.bytes.Bytes, opts: HostOptions)
```

`opts` gates the mode and flags questions; DA1 always ends whatever was asked.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="terminal-Eq_for_Event">std.Eq for terminal.Event</code> <code id="terminal-Eq_for_InputForm">std.Eq for terminal.InputForm</code> <code id="terminal-Show_for_Event">std.Show for terminal.Event</code> <code id="terminal-Show_for_InputForm">std.Show for terminal.InputForm</code></p>


## pkg/terminal/input/escape.blood

<p class="ref-kind">Enums</p>

<div class="ref-item" id="terminal-KeyBind"><a class="ref-name" href="#terminal-KeyBind">terminal.KeyBind</a></div>

```blood sig
pub enum KeyBind { Types { c: u32 }, AtUsKey { at: u32 } }
```

One key binding: by the character a key types (`Event.types`), or by its place on a US layout
(`Event.at_us_key`), for keys that move or look, where the layout should not matter.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="terminal-Event-at_us_key"><a class="ref-name" href="#terminal-Event-at_us_key">terminal.Event.at_us_key</a></div>

```blood sig
pub fn Event.at_us_key(ev: Event, at: u32) -> bool
```

Whether `ev` is the key at the place `at` has on a US layout, whatever the active layout types
there (`w` for forward also on Dvorak, where that key types `,`). `at` is the unshifted key:
a small letter, a digit, `;` and so on, or a `KEY_*` code. Where the terminal does not say
where keys are (`InputForm.us_keys` false), the key's own unshifted character stands in.

<div class="ref-item" id="terminal-Event-binding"><a class="ref-name" href="#terminal-Event-binding">terminal.Event.binding</a></div>

```blood sig
pub fn Event.binding(ev: Event, binds: Vec<KeyBind>) -> Option<u64>
```

The index of the binding in `binds` that `ev` takes, `None` for none. Bindings by place come
first, and a key one of them takes is never also its character: on Dvorak the key at US `d`
types `e`, so where `d` is bound by place it strafes and never counts as `e`.

<div class="ref-item" id="terminal-Event-types"><a class="ref-name" href="#terminal-Event-types">terminal.Event.types</a></div>

```blood sig
pub fn Event.types(ev: Event, c: u32) -> bool
```

Whether `ev` is a key that types `c` in the active layout (`q` for quit): a press or repeat
typing it, or the release of the key that does (a release types nothing, so its key, without
shift, is matched). Any modifiers; check `mods` for a chord.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="terminal-Eq_for_KeyBind">std.Eq for terminal.KeyBind</code> <code id="terminal-Show_for_KeyBind">std.Show for terminal.KeyBind</code></p>


## pkg/terminal/input/replies.blood

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="terminal-Eq_for_ReplyKind">std.Eq for terminal.ReplyKind</code> <code id="terminal-Show_for_ReplyKind">std.Show for terminal.ReplyKind</code></p>


## pkg/terminal/input/stream.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="terminal-InputStream"><a class="ref-name" href="#terminal-InputStream">terminal.InputStream</a></div>

```blood sig
pub struct InputStream { cursor: Decoder, observed: u64, deadline: u64 }
```

<p class="ref-kind">Functions</p>

<div class="ref-item" id="terminal-compact_input"><a class="ref-name" href="#terminal-compact_input">terminal.compact_input</a></div>

```blood sig
pub fn compact_input(mut s: InputStream, mut buf: std.bytes.Bytes)
```

<div class="ref-item" id="terminal-decode"><a class="ref-name" href="#terminal-decode">terminal.decode</a></div>

```blood sig
pub fn decode(mut s: InputStream, bytes: [u8], now: u64) -> Event
```

Decodes the next event from raw terminal `bytes` at monotonic `now`. For a chunk where
`Host.last_read_was_report` is `true`, call `decode_host_report` while draining that
chunk (before appending any subsequent raw bytes).

<div class="ref-item" id="terminal-decode_host_report"><a class="ref-name" href="#terminal-decode_host_report">terminal.decode_host_report</a></div>

```blood sig
pub fn decode_host_report(mut s: InputStream, bytes: [u8], now: u64) -> Event
```

Same as `decode` when the newly appended bytes in `bytes` begin with a host-synthesized
resize or resume report (`Host.last_read_was_report` returned `true`), flushing any open
control string, bracketed paste, CSI drain, or incomplete escape prefix before it despite Host/decoder clock skew.

<div class="ref-item" id="terminal-decoder_deadline"><a class="ref-name" href="#terminal-decoder_deadline">terminal.decoder_deadline</a></div>

```blood sig
pub fn decoder_deadline(d: Decoder, len: u64, final: bool, now: u64) -> u64
```

The single wakeup the decoder needs. Partial key ambiguity restarts on input; a committed
reply's absolute expiry never moves. Paste payload has no ESC timeout.

<div class="ref-item" id="terminal-decoder_expire"><a class="ref-name" href="#terminal-decoder_expire">terminal.decoder_expire</a></div>

```blood sig
pub fn decoder_expire(mut d: Decoder, now: u64)
```

Pull one event at monotonic `now`. `final` resolves ambiguous key prefixes only. At the
separate string deadline discard bytes already scanned, never bytes from the next read.

<div class="ref-item" id="terminal-input_stream"><a class="ref-name" href="#terminal-input_stream">terminal.input_stream</a></div>

```blood sig
pub fn input_stream() -> InputStream
```

<div class="ref-item" id="terminal-InputStream-wait_deadline"><a class="ref-name" href="#terminal-InputStream-wait_deadline">terminal.InputStream.wait_deadline</a></div>

```blood sig
pub fn InputStream.wait_deadline(s: InputStream, deadline: u64) -> u64
```

Caps an event loop's poll deadline (`0` = wait forever) to any pending escape/reply/paste
deadline so a lone `Esc` flushes promptly within `ESC_TIMEOUT_NS` (25 ms).

<div class="ref-item" id="terminal-next_event"><a class="ref-name" href="#terminal-next_event">terminal.next_event</a></div>

```blood sig
pub fn next_event(input: [u8], mut d: Decoder, final: bool) -> Event
```

<div class="ref-item" id="terminal-next_event_at"><a class="ref-name" href="#terminal-next_event_at">terminal.next_event_at</a></div>

```blood sig
pub fn next_event_at(input: [u8], mut d: Decoder, final: bool, now: u64) -> Event
```

The next event from untrusted wire `input` at time `now`. Host-synthesized `CSI = 48/49 t`
resize/resume reports are treated as `Event.Unknown` here; use `decode_host_report` or
`Screen.keys_from_host` for reports produced by `Host.read`.

<div class="ref-item" id="terminal-note_host_resize"><a class="ref-name" href="#terminal-note_host_resize">terminal.note_host_resize</a></div>

```blood sig
pub fn note_host_resize(mut s: InputStream, ws: Winsize) -> Event
```

Applies a host-queried window size (for example `Host.size()` after `WakeChannel.wait_host`
returns `WAIT_RESIZE`) to the decoder's cached cell-pixel geometry using the same
`inband = false` rules as a synthetic `CSI = 48 t` report, returning the clamped
`Event.Resize` for `Modes.hear`.


## pkg/terminal/sanitize.blood

<p class="ref-kind">Functions</p>

<div class="ref-item" id="terminal-has_term_hazard"><a class="ref-name" href="#terminal-has_term_hazard">terminal.has_term_hazard</a></div>

```blood sig
pub fn has_term_hazard(s: str) -> bool
```

Whether s holds any is_term_hazard scalar or invalid UTF-8. Scans without allocating so
display paths can copy only when this is true.

<div class="ref-item" id="terminal-is_term_hazard"><a class="ref-name" href="#terminal-is_term_hazard">terminal.is_term_hazard</a></div>

```blood sig
pub fn is_term_hazard(c: u32) -> bool
```

True for controls a terminal could act on or a reader could hide: C0, DEL, C1, line and
paragraph separators, and the BiDi controls.

<div class="ref-item" id="terminal-push_sanitized"><a class="ref-name" href="#terminal-push_sanitized">terminal.push_sanitized</a></div>

```blood sig
pub fn push_sanitized(mut out: std.bytes.Bytes, s: str, allow_newlines: bool)
```

Appends s for untrusted TUI text or an OSC 2 title: complete CSI/OSC/DCS/SOS/PM/APC and
two-byte ESC sequences are stripped, CR is dropped, tab becomes a space, and when
allow_newlines is false newline becomes a space too (true keeps it). Other is_term_hazard
scalars are dropped; invalid UTF-8 bytes become U+FFFD.

<div class="ref-item" id="terminal-push_visible"><a class="ref-name" href="#terminal-push_visible">terminal.push_visible</a></div>

```blood sig
pub fn push_visible(mut out: std.bytes.Bytes, s: str)
```

Appends s visibly: doubled backslash for a backslash, literal \n, \t, \r and \e for those
controls, \xNN for other C0, DEL and invalid raw bytes, and \u{NNNN} for the rest of
is_term_hazard.

<div class="ref-item" id="terminal-sanitize"><a class="ref-name" href="#terminal-sanitize">terminal.sanitize</a></div>

```blood sig
pub fn sanitize(s: str) -> str
```

push_sanitized with newlines kept, into a new string. Hot callers should check
`has_term_hazard(s)` first to stay borrowed; otherwise this clones `s` on the clean path.

<div class="ref-item" id="terminal-sanitize_visible"><a class="ref-name" href="#terminal-sanitize_visible">terminal.sanitize_visible</a></div>

```blood sig
pub fn sanitize_visible(s: str) -> str
```

push_visible into a new string.


## pkg/terminal/screen.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="terminal-Drawn"><a class="ref-name" href="#terminal-Drawn">terminal.Drawn</a></div>

```blood sig
pub struct Drawn { rev: u64, look: u64, hover: std.Option<Spot>, ground: u32 }
```

The last frame's app revision, look and size key, hover cell and ground stamp.
`Screen.present` also checks repaint requests and the encoder's palette and depth flags.

<div class="ref-item" id="terminal-Look"><a class="ref-name" href="#terminal-Look">terminal.Look</a></div>

```blood sig
pub struct Look { theme: ui.tokens.Theme, depth: ColorDepth, undercurl: bool, links: bool, bce: bool, glyphs: Glyphs, glyph_override: bool, explicit_cursor_pos: bool, width_method: ui.tokens.WidthMethod, block_truecolor: bool, force_truecolor: bool, force_hyperlink: std.Option<bool>, hover: std.Option<Spot>, ground: Ground }
```

How this terminal is drawn on: dark or light, its colour depth, whether it draws undercurl
(else undercurl falls back to a plain underline), whether it opens links (OSC 8; else a link is
only its ink and underline), where the pointer is, and whose colour the root surface is
(`Ground`: the theme's unless it follows the terminal's).

<div class="ref-item" id="terminal-Pen"><a class="ref-name" href="#terminal-Pen">terminal.Pen</a></div>

```blood sig
pub struct Pen { fg: Color, attr: Attr }
```

A foreground and the attributes an ink draws with.

<div class="ref-item" id="terminal-Screen"><a class="ref-name" href="#terminal-Screen">terminal.Screen</a></div>

```blood sig
pub struct Screen { dirty: bool, grid: Grid, enc: Encoder, look: Look, caps: Caps, keys: Decoder, out: std.bytes.Bytes, cols: u16, rows: u16, drawn: std.Option<Drawn>, rx: std.bytes.Bytes, fresh: bool, esc_due: u64, inband: bool, modes: Modes, focused: bool, inline: u16, trows: u16, .. }
```

- `dirty: bool`: Whether the caller requested a repaint on the next `present`.
- `rx: std.bytes.Bytes`: Input not yet decoded. `read_event` adds each read's bytes, so a sequence a read cut in two is whole when its rest arrives; the spans in events index this buffer.
- `esc_due: u64`: When a pending incomplete escape, reply, or paste expires; 0 for none.
- `inband: bool`: The terminal itself has reported the size the screen has (DEC mode 2048), so the host's report of that size is the same change and not another.
- `modes: Modes`: The modes the terminal's answers allow (`Host.show` writes them), and whether it has the focus (DEC mode 1004; `Event.Focus`), true until it says otherwise.
- `inline: u16`: The rows of an inline screen (`HostOptions.inline`), 0 for the alternate screen, and the terminal's own rows, which an inline screen may have fewer of.

<div class="ref-item" id="terminal-Spot"><a class="ref-name" href="#terminal-Spot">terminal.Spot</a></div>

```blood sig
pub struct Spot { col: u16, row: u16 }
```

A cell the pointer is over.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="terminal-Host-show"><a class="ref-name" href="#terminal-Host-show">terminal.Host.show</a></div>

```blood sig
pub fn Host.show(mut h: Host, mut u: Screen, bytes: u64) -> bool needs { HostSys, std.os.Libc, std.os.ExitCleanup }
```

Sets the modes the terminal's answers allow, then writes the frame `present` made: `bytes` of
`u.out`, none for 0. Call it every turn, frame or not, so a late answer is acted on at once.
Returns false when the terminal is gone or an inline-row shrink update fails (after any already-written frame bytes).

<div class="ref-item" id="terminal-ink_pen"><a class="ref-name" href="#terminal-ink_pen">terminal.ink_pen</a></div>

```blood sig
pub fn ink_pen(look: Look, ink: ui.tokens.Ink, flags: u16) -> Pen
```

An ink's colour and weight at the look's depth, with a run's `flags` on top. At 256 colours
returns `Color.Rgb` so the encoder quantizes against the active/pending palette.

<div class="ref-item" id="terminal-lift"><a class="ref-name" href="#terminal-lift">terminal.lift</a></div>

```blood sig
pub fn lift(t: ui.tokens.Tone) -> ui.tokens.Tone
```

One step up the surface ladder, for a hovered box.

<div class="ref-item" id="terminal-Screen-fit"><a class="ref-name" href="#terminal-Screen-fit">terminal.Screen.fit</a></div>

```blood sig
pub fn Screen.fit(mut u: Screen, cols: u16, rows: u16)
```

Follows the terminal to `cols` by `rows`; the next frame lays out at the new size and repaints
every cell (clamping grid height to `u.inline` and reserving `inline_area` when inline).

<div class="ref-item" id="terminal-Screen-from_caps"><a class="ref-name" href="#terminal-Screen-from_caps">terminal.Screen.from_caps</a></div>

```blood sig
pub fn Screen.from_caps(caps: Caps, theme: ui.tokens.Theme, cols: u16, rows: u16) -> Screen
```

Builds a `Screen` retaining full `Caps` (multiplexer, remote isolation, version, and width/color overrides).

<div class="ref-item" id="terminal-Screen-keys_from_host"><a class="ref-name" href="#terminal-Screen-keys_from_host">terminal.Screen.keys_from_host</a></div>

```blood sig
pub fn Screen.keys_from_host(mut u: Screen, h: Host)
```

Starts a read returned by `h.read`, preserving whether `h` synthesized a host report so
an in-band resize/resume emitted after `Host` expired a string cannot be swallowed by
clock skew, while raw terminal bytes containing the same escape stay untrusted.

<div class="ref-item" id="terminal-Screen-keys_from_start"><a class="ref-name" href="#terminal-Screen-keys_from_start">terminal.Screen.keys_from_start</a></div>

```blood sig
pub fn Screen.keys_from_start(mut u: Screen)
```

Starts a read: the next `read_event` takes its `input` as newly arrived. For bytes returned
by `Host.read` or `Host.read_from`, call `Screen.keys_from_host` instead so synthesized
host reports stay distinct from raw terminal payload.

<div class="ref-item" id="terminal-Screen-new"><a class="ref-name" href="#terminal-Screen-new">terminal.Screen.new</a></div>

```blood sig
pub fn Screen.new(look: Look, cols: u16, rows: u16) -> Screen
```

<div class="ref-item" id="terminal-Screen-present"><a class="ref-name" href="#terminal-Screen-present">terminal.Screen.present</a></div>

```blood sig
pub fn Screen.present(mut u: Screen, rev: u64) -> u64
```

Encodes `u.grid` into `u.out` when stale (revision, look, capability, resize, `dirty`, or
palette/depth invalidation), returning the bytes written (`0` when unchanged).

<div class="ref-item" id="terminal-Screen-read_event"><a class="ref-name" href="#terminal-Screen-read_event">terminal.Screen.read_event</a></div>

```blood sig
pub fn Screen.read_event(mut u: Screen, input: [u8]) -> Event
```

Same as `Screen.read_event_at` using the monotonic clock (`std.perf.now_ns()`).

<div class="ref-item" id="terminal-Screen-read_event_at"><a class="ref-name" href="#terminal-Screen-read_event_at">terminal.Screen.read_event_at</a></div>

```blood sig
pub fn Screen.read_event_at(mut u: Screen, input: [u8], now: u64) -> Event
```

The next key, click or report in what has arrived, `input` being the bytes of this read;
`None` when it is used up. Call `keys_from_start` before each read's first call (or
`Screen.keys_from_host` when `input` came from `Host.read`).

What the terminal says about itself is acted on here before the event is returned (a new
size, its colours, what it can do), so an app that ignores those events
still follows the terminal. A sequence cut short by the end of a read waits for its rest,
and is taken as it stands when its deadline passes.

<div class="ref-item" id="terminal-Screen-stale"><a class="ref-name" href="#terminal-Screen-stale">terminal.Screen.stale</a></div>

```blood sig
pub fn Screen.stale(u: Screen, rev: u64) -> bool
```

Whether the frame stamp changed or the screen or encoder needs a repaint.

<div class="ref-item" id="terminal-Screen-wait_deadline"><a class="ref-name" href="#terminal-Screen-wait_deadline">terminal.Screen.wait_deadline</a></div>

```blood sig
pub fn Screen.wait_deadline(u: Screen, deadline: u64) -> u64
```

Earliest deadline the event loop's poll wait must wake by: the earlier of `deadline`
(`0` = wait forever) and any pending ambiguous-escape, reply, or paste deadline (`u.esc_due`).

<div class="ref-item" id="terminal-tone_color"><a class="ref-name" href="#terminal-tone_color">terminal.tone_color</a></div>

```blood sig
pub fn tone_color(look: Look, t: ui.tokens.Tone) -> Color
```

A surface's colour at the look's depth; at 16 colours the terminal's own ground, as `Base`
is at every depth on a ground that follows the terminal. At 256 colours returns `Color.Rgb`
so the encoder quantizes against the active/pending palette while leaving literal
`Color.Palette` indices untouched.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="terminal-Eq_for_Drawn">Eq for terminal.Drawn</code> <code id="terminal-Eq_for_Spot">Eq for terminal.Spot</code> <code id="terminal-Show_for_Drawn">Show for terminal.Drawn</code> <code id="terminal-Show_for_Spot">Show for terminal.Spot</code></p>


## pkg/terminal/subcell.blood

<p class="ref-kind">Enums</p>

<div class="ref-item" id="terminal-Glyphs"><a class="ref-name" href="#terminal-Glyphs">terminal.Glyphs</a></div>

```blood sig
pub enum Glyphs { Octant, Block, Ascii }
```

What a terminal can draw below a cell. `BLOOD_TERM_GLYPHS=octant|block|ascii` picks one; without it
a terminal that draws octants itself (Ghostty, libghostty, kitty, WezTerm, by `TERM_PROGRAM`) gets
`Octant`, and every other terminal `Block`.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="terminal-ascii_dots_char"><a class="ref-name" href="#terminal-ascii_dots_char">terminal.ascii_dots_char</a></div>

```blood sig
pub fn ascii_dots_char(mask: u8) -> u32
```

`mask` in one ASCII character: `#` nearly full, `:` ink above and below, `'` above only,
`.` below only, space for none.

<div class="ref-item" id="terminal-braille_char"><a class="ref-name" href="#terminal-braille_char">terminal.braille_char</a></div>

```blood sig
pub fn braille_char(mask: u8) -> u32
```

The braille cell (U+2800..U+28FF) whose dots are `mask`.
Braille numbers its dots down the left column (0,1,2 -> bits 0,2,4), then the right
(3,4,5 -> bits 1,3,5), then the bottom row (6,7 -> bits 6,7).

<div class="ref-item" id="terminal-braille_mask"><a class="ref-name" href="#terminal-braille_mask">terminal.braille_mask</a></div>

```blood sig
pub fn braille_mask(scalar: u32) -> Option<u8>
```

The mask of braille cell `scalar`, or `None` outside U+2800..U+28FF.

<div class="ref-item" id="terminal-dots_char"><a class="ref-name" href="#terminal-dots_char">terminal.dots_char</a></div>

```blood sig
pub fn dots_char(glyphs: Glyphs, mask: u8, braille: bool) -> u32
```

The scalar a 2 x 4 `mask` draws as in `glyphs`, with braille or octants at full fidelity.

<div class="ref-item" id="terminal-eighth_h_char"><a class="ref-name" href="#terminal-eighth_h_char">terminal.eighth_h_char</a></div>

```blood sig
pub fn eighth_h_char(glyphs: Glyphs, n: u8) -> u32
```

The block filled from the left to `n` eighths of the cell (`▏` .. `█`; `n` past 8 is 8), or in
`Ascii` `-` from half and `=` for full. `Block` draws it as `Octant` does.

<div class="ref-item" id="terminal-eighth_v_char"><a class="ref-name" href="#terminal-eighth_v_char">terminal.eighth_v_char</a></div>

```blood sig
pub fn eighth_v_char(glyphs: Glyphs, n: u8) -> u32
```

The block filled from the bottom to `n` eighths of the cell (`▁` .. `█`; `n` past 8 is 8), or
in `Ascii` a level mark `_ . - '` and `#` for full. `Block` draws it as `Octant` does.

<div class="ref-item" id="terminal-glyphs_for"><a class="ref-name" href="#terminal-glyphs_for">terminal.glyphs_for</a></div>

```blood sig
pub fn glyphs_for(glyph_override: Option<str>, term_program: Option<str>) -> Glyphs
```

The glyphs for `BLOOD_TERM_GLYPHS` and `TERM_PROGRAM`: a known `BLOOD_TERM_GLYPHS` wins, then `Octant` for
terminals supported by `term_kind_supports_octants` (Ghostty, libghostty, kitty and WezTerm), then `Block`.

<div class="ref-item" id="terminal-glyphs_named"><a class="ref-name" href="#terminal-glyphs_named">terminal.glyphs_named</a></div>

```blood sig
pub fn glyphs_named(s: str) -> Option<Glyphs>
```

`octant`, `block` or `ascii` (any case), or `None`.

<div class="ref-item" id="terminal-octant_char"><a class="ref-name" href="#terminal-octant_char">terminal.octant_char</a></div>

```blood sig
pub fn octant_char(mask: u8) -> u32
```

The octant that draws `mask`: one of 256 distinct width-1 scalars (`OCTANTS`).

<div class="ref-item" id="terminal-octant_mask"><a class="ref-name" href="#terminal-octant_mask">terminal.octant_mask</a></div>

```blood sig
pub fn octant_mask(scalar: u32) -> Option<u8>
```

The mask `scalar` draws as an octant, or `None` when no mask draws as it.

<div class="ref-item" id="terminal-put_braille"><a class="ref-name" href="#terminal-put_braille">terminal.put_braille</a></div>

```blood sig
pub fn put_braille(mut g: Grid, col: u64, row: u64, mask: u8, style: Style)
```

Draws the 2 x 4 dots of `mask` at `(col, row)` as braille, the same mask as `put_octant`:
dots, not filled blocks, for a wire or a light trace. Falls back as `put_octant` does.

<div class="ref-item" id="terminal-put_eighth_h"><a class="ref-name" href="#terminal-put_eighth_h">terminal.put_eighth_h</a></div>

```blood sig
pub fn put_eighth_h(mut g: Grid, col: u64, row: u64, n: u8, style: Style)
```

Draws a cell filled from the left to `n` eighths (a bar's end, a ruler's fill).

<div class="ref-item" id="terminal-put_eighth_v"><a class="ref-name" href="#terminal-put_eighth_v">terminal.put_eighth_v</a></div>

```blood sig
pub fn put_eighth_v(mut g: Grid, col: u64, row: u64, n: u8, style: Style)
```

Draws a cell filled from the bottom to `n` eighths (a level, a bar chart's top).

<div class="ref-item" id="terminal-put_octant"><a class="ref-name" href="#terminal-put_octant">terminal.put_octant</a></div>

```blood sig
pub fn put_octant(mut g: Grid, col: u64, row: u64, mask: u8, style: Style)
```

Draws the 2 x 4 dots of `mask` at `(col, row)` as an octant: `style.fg` inks the set dots and
`style.bg` the rest. In `Block` the dots round to quadrants, in `Ascii` to one character.

<div class="ref-item" id="terminal-quadrant_char"><a class="ref-name" href="#terminal-quadrant_char">terminal.quadrant_char</a></div>

```blood sig
pub fn quadrant_char(mask: u8) -> u32
```

`mask` in quadrants: a quarter is inked when either of its two dots is, so a one-dot line
stays visible. Every result is a quadrant, a half, a full block or a space.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="terminal-Eq_for_Glyphs">std.Eq for terminal.Glyphs</code> <code id="terminal-Show_for_Glyphs">std.Show for terminal.Glyphs</code></p>


## pkg/terminal/wake.blood

<p class="ref-kind">Services</p>

<div class="ref-item" id="terminal-TermWakeCtlSys"><a class="ref-name" href="#terminal-TermWakeCtlSys">terminal.TermWakeCtlSys</a></div>

```blood sig
pub extern service TermWakeCtlSys
```

UI-thread owner capability token for the user-wake channel (POSIX wait/open/close live in
`std.os.term_*`; Windows binds the `kernel32` event and console-wait primitives here).

<div class="ref-item" id="terminal-TermWakeSys"><a class="ref-name" href="#terminal-TermWakeSys">terminal.TermWakeSys</a></div>

```blood sig
pub shareable extern service TermWakeSys
```

Thread-safe, lock-free, 1-bit coalesced wake operation (`blood_term_wake` in
`std/rt/term_exit/host.blood` on POSIX; `SetEvent` behind a generation-checked `std.hot` slot
on Windows). Because `TermWakeSys` is a non-`std` `extern service`, holding it grants `0`
ambient capabilities under Law S1 (no escalation to `std.os.Libc` or `std.sys.Poll.Live`), and
providing it outside a root costs `Cap.Ffi | Cap.Unsafe` (so `std.os.Libc` holders cannot
conjure `TermWakeSys`). Every op is `priv` so callers outside this package route through
`Waker.wake` (keeping `blood_term_wake` rooted and blocking raw-`u64` calls).

<p class="ref-kind">Structs</p>

<div class="ref-item" id="terminal-WakeChannel"><a class="ref-name" href="#terminal-WakeChannel">terminal.WakeChannel</a></div>

```blood sig
pub struct WakeChannel
```

Single-owner wake channel isolated from `SIGWINCH`. Always consume via
`WakeChannel.close(move ch)`.

<div class="ref-item" id="terminal-Waker"><a class="ref-name" href="#terminal-Waker">terminal.Waker</a></div>

```blood sig
pub struct Waker
```

Copyable handle given to background workers to interrupt `WakeChannel.wait` or `WakeChannel.wait_host`.
Bound to a single channel generation; stale or inert handles are no-ops.

<p class="ref-kind">Constants</p>

<div class="ref-item" id="terminal-WAIT_EXTRA"><a class="ref-name" href="#terminal-WAIT_EXTRA">terminal.WAIT_EXTRA</a></div>

```blood sig
pub const WAIT_EXTRA: i32
```

Wait bitmask: the caller-supplied `extra_fd` is readable (or at EOF/hangup).

<div class="ref-item" id="terminal-WAIT_INPUT"><a class="ref-name" href="#terminal-WAIT_INPUT">terminal.WAIT_INPUT</a></div>

```blood sig
pub const WAIT_INPUT: i32
```

Wait bitmask: terminal input descriptor is readable (or at EOF).

<div class="ref-item" id="terminal-WAIT_RESIZE"><a class="ref-name" href="#terminal-WAIT_RESIZE">terminal.WAIT_RESIZE</a></div>

```blood sig
pub const WAIT_RESIZE: i32
```

Wait bitmask: a window-size change arrived (already drained).

<div class="ref-item" id="terminal-WAIT_RESUMED"><a class="ref-name" href="#terminal-WAIT_RESUMED">terminal.WAIT_RESUMED</a></div>

```blood sig
pub const WAIT_RESUMED: i32
```

Wait bitmask: the process resumed from `SIGTSTP`/`SIGCONT` (paired with `WAIT_RESIZE`).

<div class="ref-item" id="terminal-WAIT_WAKE"><a class="ref-name" href="#terminal-WAIT_WAKE">terminal.WAIT_WAKE</a></div>

```blood sig
pub const WAIT_WAKE: i32
```

Wait bitmask: one or more `Waker.wake()` calls arrived (coalesced and drained).

<p class="ref-kind">Functions</p>

<div class="ref-item" id="terminal-WakeChannel-close"><a class="ref-name" href="#terminal-WakeChannel-close">terminal.WakeChannel.close</a></div>

```blood sig
pub fn WakeChannel.close(move ch: WakeChannel) needs { TermWakeCtlSys, std.os.Libc }
```

Closes the wake channel after waiting for any in-flight `Waker.wake()` calls to finish.

<div class="ref-item" id="terminal-WakeChannel-is_open"><a class="ref-name" href="#terminal-WakeChannel-is_open">terminal.WakeChannel.is_open</a></div>

```blood sig
pub fn WakeChannel.is_open(ch: WakeChannel) -> bool
```

Whether this channel opened cleanly and has not been closed.

<div class="ref-item" id="terminal-WakeChannel-open"><a class="ref-name" href="#terminal-WakeChannel-open">terminal.WakeChannel.open</a></div>

```blood sig
pub fn WakeChannel.open() -> WakeChannel needs { TermWakeCtlSys, std.os.Libc }
```

Opens the process's user-wake channel. Returns an inactive channel (`!is_open()`) if one is
already open (`-EBUSY`) or on unsupported targets (`-ENOSYS` on Wasm).

<div class="ref-item" id="terminal-WakeChannel-status"><a class="ref-name" href="#terminal-WakeChannel-status">terminal.WakeChannel.status</a></div>

```blood sig
pub fn WakeChannel.status(ch: WakeChannel) -> i32
```

Zero on open, or `-errno` (for example `-EBUSY` when another channel is already open or
`-ENOSYS` on unsupported targets). Unlike `Host.status()`, which returns `0` or positive
`+errno`, `WakeChannel` consistently reports negative `-errno` across `status`, `wait`, and
`wait_host`.

<div class="ref-item" id="terminal-WakeChannel-wait"><a class="ref-name" href="#terminal-WakeChannel-wait">terminal.WakeChannel.wait</a></div>

```blood sig
pub fn WakeChannel.wait(ch: WakeChannel, fd: i32, extra_fd: i32, ns: i64) -> i32 needs { TermWakeCtlSys, std.os.Libc }
```

Waits up to `ns` nanoseconds (`< 0` forever, `0` poll once) for input on `fd` (pass `-1` to
omit; on Windows only `-1` or console `0` is accepted), `SIGWINCH`, a `Waker.wake()`, or
`extra_fd` (pass `-1` to omit; POSIX-only). When a terminal host owns the active TTY cleanup
slot on POSIX, `SIGWINCH`/`WAIT_RESUMED` are watched only when `fd` or `extra_fd` matches that
terminal, or both are `-1`; use `WakeChannel.wait_host` for an owned `Host`. Retries `-EINTR`
internally against the remaining monotonic deadline. Returns a bitmask of `WAIT_*`, `0` on
timeout, `-EBADF` when closed/unopened, `-ENOSYS` on unsupported targets/descriptors, or
another negative `-errno`.

Each `target_os` check stands in its own `if` so target pruning removes foreign OS externs.

<div class="ref-item" id="terminal-WakeChannel-wait_host"><a class="ref-name" href="#terminal-WakeChannel-wait_host">terminal.WakeChannel.wait_host</a></div>

```blood sig
pub fn WakeChannel.wait_host(ch: WakeChannel, mut h: Host, extra_fd: i32, ns: i64) -> i32 needs { TermWakeCtlSys, std.os.Libc }
```

Waits on `h`'s terminal input descriptor/handle, window resize (plus `WAIT_RESUMED` on POSIX
`SIGCONT`), this wake channel, and optional POSIX `extra_fd`. Buffered resize/resume flags are
held back while `h` is deferring a synthetic report (open paste, control string, or incomplete
escape); when ready, they are combined with a non-blocking poll so already-ready input, wake,
extra, or resume bits are never masked. Note: when `WAIT_RESIZE` is returned, the resize signal
or console record has already been drained, so the caller must query `h.size()` directly rather
than expecting `Host.read` to rediscover it. Retries `-EINTR` internally against the remaining
monotonic deadline. Returns a bitmask of `WAIT_*`, `0` on timeout, `-EBADF` when
closed/unopened, `-ENOSYS` on unsupported targets, or another negative `-errno`.

<div class="ref-item" id="terminal-WakeChannel-waker"><a class="ref-name" href="#terminal-WakeChannel-waker">terminal.WakeChannel.waker</a></div>

```blood sig
pub fn WakeChannel.waker(ch: WakeChannel) -> Waker
```

Returns a copyable `Waker` bound to this channel's generation (inert when `!is_open()`).

<div class="ref-item" id="terminal-Waker-wake"><a class="ref-name" href="#terminal-Waker-wake">terminal.Waker.wake</a></div>

```blood sig
pub fn Waker.wake(w: Waker) -> i32 needs { TermWakeSys }
```

Wakes the matching `WakeChannel.wait` or `WakeChannel.wait_host` (or records one pending wake
for the next wait). Returns 0 on POSIX, Windows, and inert/stale handles; coalesces redundant wakes.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="terminal-Eq_for_Waker">std.Eq for terminal.Waker</code> <code id="terminal-Show_for_Waker">std.Show for terminal.Waker</code></p>


## pkg/terminal/win_console.blood

<p class="ref-kind">Services</p>

<div class="ref-item" id="terminal-WinTestConsoleSys"><a class="ref-name" href="#terminal-WinTestConsoleSys">terminal.WinTestConsoleSys</a></div>

```blood sig
pub shareable extern service WinTestConsoleSys
```

Shareable console-input injection service for `WinTestInput` so background worker tasks in
Windows host and `tui.run` integration tests can synthesize `INPUT_RECORD` events without
holding non-shareable `HostSys` or widening `TermWakeSys`.

<p class="ref-kind">Structs</p>

<div class="ref-item" id="terminal-WinInputBatch"><a class="ref-name" href="#terminal-WinInputBatch">terminal.WinInputBatch</a></div>

```blood sig
pub struct WinInputBatch { items: [std.sys.WinInputRecord; 32] }
```

Contiguous 32-record `INPUT_RECORD` batch (640 bytes, 4-aligned) for stack-allocated
`ReadConsoleInputW` drains with zero heap churn.

<div class="ref-item" id="terminal-WinLockName"><a class="ref-name" href="#terminal-WinLockName">terminal.WinLockName</a></div>

```blood sig
pub struct WinLockName { bytes: [u8; 40] }
```

NUL-terminated ASCII name buffer for the per-process named event guarding single-owner Windows
console entry (`Local\blood_term_host_<u32 pid>\0`, at most 33 bytes).

<div class="ref-item" id="terminal-WinTestConsole"><a class="ref-name" href="#terminal-WinTestConsole">terminal.WinTestConsole</a></div>

```blood sig
pub struct WinTestConsole
```

<div class="ref-item" id="terminal-WinTestInput"><a class="ref-name" href="#terminal-WinTestInput">terminal.WinTestInput</a></div>

```blood sig
pub struct WinTestInput
```

Copyable handle for injecting synthetic Win32 console input records into an open
`WinTestConsole` from background worker tasks.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="terminal-WinTestConsole-close"><a class="ref-name" href="#terminal-WinTestConsole-close">terminal.WinTestConsole.close</a></div>

```blood sig
pub fn WinTestConsole.close(move tc: WinTestConsole) needs { HostSys }
```

Restores the original `STD_INPUT_HANDLE`, `STD_OUTPUT_HANDLE`, and `STD_ERROR_HANDLE`,
flushes and closes the test handles, and detaches the console if `WinTestConsole.open`
allocated one.

<div class="ref-item" id="terminal-WinTestConsole-input"><a class="ref-name" href="#terminal-WinTestConsole-input">terminal.WinTestConsole.input</a></div>

```blood sig
pub fn WinTestConsole.input(tc: WinTestConsole) -> WinTestInput
```

Returns a copyable `WinTestInput` handle for injecting console events from worker tasks.

<div class="ref-item" id="terminal-WinTestConsole-is_open"><a class="ref-name" href="#terminal-WinTestConsole-is_open">terminal.WinTestConsole.is_open</a></div>

```blood sig
pub fn WinTestConsole.is_open(tc: WinTestConsole) -> bool
```

Whether this test console opened and bound `STD_INPUT_HANDLE` / `STD_OUTPUT_HANDLE` cleanly.

<div class="ref-item" id="terminal-WinTestConsole-open"><a class="ref-name" href="#terminal-WinTestConsole-open">terminal.WinTestConsole.open</a></div>

```blood sig
pub fn WinTestConsole.open() -> WinTestConsole needs { HostSys }
```

Opens an isolated off-screen Win32 test console and binds `STD_INPUT_HANDLE` / `STD_OUTPUT_HANDLE`
(also saving `STD_ERROR_HANDLE` because `AllocConsole` may overwrite all three handles).
Returns an inactive handle (`!is_open()`) on non-Windows targets or when console creation fails.

<div class="ref-item" id="terminal-WinTestInput-write_ascii"><a class="ref-name" href="#terminal-WinTestInput-write_ascii">terminal.WinTestInput.write_ascii</a></div>

```blood sig
pub fn WinTestInput.write_ascii(inp: WinTestInput, bytes: [u8]) -> bool needs { WinTestConsoleSys }
```

Writes each ASCII byte in `bytes` as a paired key-down + key-up `KEY_EVENT` into the test
console's input buffer. Returns `false` on non-Windows targets or when `inp` is inactive.

<div class="ref-item" id="terminal-WinTestInput-write_key_up"><a class="ref-name" href="#terminal-WinTestInput-write_key_up">terminal.WinTestInput.write_key_up</a></div>

```blood sig
pub fn WinTestInput.write_key_up(inp: WinTestInput) -> bool needs { WinTestConsoleSys }
```

Writes a single key-up `KEY_EVENT` record (ignored by `win_decode_input_records`) into `inp`.

<div class="ref-item" id="terminal-WinTestInput-write_resize"><a class="ref-name" href="#terminal-WinTestInput-write_resize">terminal.WinTestInput.write_resize</a></div>

```blood sig
pub fn WinTestInput.write_resize(inp: WinTestInput, cols: i16, rows: i16) -> bool needs { WinTestConsoleSys }
```

Writes a `WINDOW_BUFFER_SIZE_EVENT` record into `inp`.

