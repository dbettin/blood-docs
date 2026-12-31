---
title: terminal
description: Terminal screens, input decoding and drawing, under `tui`. 444 public items.
---

```sh
blood pkg add terminal
```

This page has the README from [pkg/terminal](https://github.com/anomalyco/blood/tree/v0.0.29/pkg/terminal) at v0.0.29, then [every public item](#api). The README's code samples are upstream's and weren't compiled for this site.

Terminal cell model, diff frame encoder, streaming input decoder, and synchronous host layer (`namespace terminal`; depends on `ansi` and `ui.tokens`). On macOS and Linux, host wait/wake/winsize live in `std/rt/term_exit/host.blood` and abnormal-exit cleanup lives in `std/rt/term_exit/` (zero POSIX C); on Windows, `win_console.blood` calls `kernel32` directly and pairs with `std/rt/term_exit/win_exit.blood` for abnormal-exit cleanup (zero Windows C).

## Key files

- `cell.blood`, `grid.blood`, `draw.blood`, `subcell.blood` — packed two-lane 16-byte cell grid, scissor-clipped drawing, and sub-cell glyphs
- `encode.blood`, `scroll.blood`, `screen.blood` — damaged-row diff encoder, scroll-band detection, and persistent `Screen`
- `color_caps.blood`, `sanitize.blood` — capability probing/fallback, root ground and palette policy, and escape-sequence sanitizer
- `input.blood`, `input/` (`escape.blood`, `replies.blood`, `stream.blood`) — streaming input decoder for Kitty keyboard, CSI/SS3, mouse, bracketed paste, and replies
- `host.blood`, `wake.blood`, `win_console.blood` — synchronous `Host` wait/present edge, cross-thread wake pipe, and Win32 Console backend
- [`AGENTS.md`](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/AGENTS.md) — package working notes and host-mode invariants
- `*_tests.blood` — unit and conformance tests

## Check & test

```sh
blood check pkg/terminal/
blood test pkg/terminal/
```

## API

Generated with `blood map` and `blood show` from blood 0.0.29. Parameters borrow unless the signature says `mut` or `move`.

<div class="ref-start"></div>

## Structs

<div class="ref-item" id="terminal-Attr"><a class="ref-name" href="#terminal-Attr">terminal.Attr</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/cell.blood#L57" target="_blank" rel="noopener" title="terminal.Attr on GitHub">pkg/terminal/cell.blood ↗</a></div>

```blood sig
pub struct terminal.Attr { bits: u16 }
```

SGR text attribute bitflags stored in bits `32..48` of cell lane `a`.

<div class="ref-item" id="terminal-BorderGlyphs"><a class="ref-name" href="#terminal-BorderGlyphs">terminal.BorderGlyphs</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/cell.blood#L122" target="_blank" rel="noopener" title="terminal.BorderGlyphs on GitHub">pkg/terminal/cell.blood ↗</a></div>

```blood sig
pub struct terminal.BorderGlyphs { top_left: u32, top_right: u32, bottom_left: u32, bottom_right: u32, horizontal: u32, vertical: u32, tee_left: u32, tee_right: u32, tee_top: u32, tee_bottom: u32, cross: u32 }
```

Unicode box-drawing scalars (`U+2500..U+2570`) for a `Border` variant, including tees and cross.

<div class="ref-item" id="terminal-CapLab"><a class="ref-name" href="#terminal-CapLab">terminal.CapLab</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/color_caps.blood#L1229" target="_blank" rel="noopener" title="terminal.CapLab on GitHub">pkg/terminal/color_caps.blood ↗</a></div>

```blood sig
pub struct terminal.CapLab { l: f64, a: f64, b: f64 }
```

<div class="ref-item" id="terminal-CapPalette"><a class="ref-name" href="#terminal-CapPalette">terminal.CapPalette</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/color_caps.blood#L1230" target="_blank" rel="noopener" title="terminal.CapPalette on GitHub">pkg/terminal/color_caps.blood ↗</a></div>

```blood sig
pub struct terminal.CapPalette { entries: buf<CapLab> }
```

<div class="ref-item" id="terminal-Caps"><a class="ref-name" href="#terminal-Caps">terminal.Caps</a><a class="ref-of" href="#of-terminal-Caps">11 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/color_caps.blood#L187" target="_blank" rel="noopener" title="terminal.Caps on GitHub">pkg/terminal/color_caps.blood ↗</a></div>

```blood sig
pub struct terminal.Caps { color: std.sys.ColorDepth, glyphs: Glyphs, glyph_override: bool, osc8: bool, osc52: bool, rep: bool, bce: bool, grapheme_clusters: bool, mux: Mux, kind: Kind, ver_major: u16, ver_minor: u16, ver_patch: u16, from_xtversion: bool, remote: bool, in_screen: bool, env_tmux_inner: bool, env_wcwidth_hint: bool, env_grapheme_hint: bool, kitty_keyboard: bool, explicit_cursor_pos: bool, mode_2027: u8, force_width: std.Option<ui.tokens.WidthMethod>, width_method: ui.tokens.WidthMethod, notify: NotifyProto, force_truecolor: bool, force_hyperlink: std.Option<bool>, explicit_width: bool, scaled_text: bool, sgr_pixels: bool, kitty_graphics: bool, sixel: bool, sync: bool, bracketed_paste: bool, focus_tracking: bool, color_scheme_updates: bool, program_status: bool, osc52_support: Support, image_protocol: ImageProtocol, graphics_disabled: bool, kitty_graphics_queried: bool, sixel_queried: bool, reply_settled: bool, term_name: str, term_version: str, sync_mode: SyncOutputMode, notify_override: std.Option<NotifyProto>, force_explicit_width: std.Option<bool>, explicit_width_probed: bool, bracketed_paste_queried: bool, notify_queried: bool, kitty_keyboard_queried: bool, cpr_startup_seen: bool, explicit_width_probe_first_col: u16, xt_hyperlink: bool, xt_sixel: bool, probed_explicit_width: bool, probed_scaled_text: bool, probed_notify: NotifyProto }
```

Terminal capability snapshot. Owns `term_name` and `term_version` strings (not `Copy`; clone explicitly).

- `rep: bool`: REP repeats the last printed character: true for terminals XTVERSION or `TERM_PROGRAM` names that are known to (Ghostty, kitty, WezTerm).
- `bce: bool`: An erase fills with the pen's background. GNU screen erases to the default background unless told otherwise, so a `screen` terminal turns it off.
- `grapheme_clusters: bool`: The terminal reports DEC 2027 (grapheme clusters) set or settable (1, 2, or 3).
- `mux: Mux`: Active multiplexer wrapping the terminal.
- `kind: Kind`: Classified terminal identity (from XTVERSION when `from_xtversion` is true, else env).
- `from_xtversion: bool`: True when `kind` / `ver_*` came from an XTVERSION reply rather than inherited env vars.
- `remote: bool`: True when running under SSH or mosh (inherited local terminal env vars are untrusted).
- `in_screen: bool`: True when running inside GNU screen. `caps_from_env`, `caps_from_term_env`, and XTVERSION handling keep this true even when `force_truecolor` is set; `force_truecolor` and `Look.block_truecolor` (`in_screen && !force_truecolor`) control the 24-bit color override. `Screen.new` seeds `Screen.caps.in_screen` from `Look.block_truecolor` (which `look_from_caps` clears when `force_truecolor` is set), whereas `Screen.from_caps` preserves the full `Caps`.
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
- `explicit_width: bool`: OSC 66 explicit-width text support was detected or forced.
- `scaled_text: bool`: Scaled text (OSC 66 `s=2`) support was detected.
- `sgr_pixels: bool`: SGR pixel-coordinate mouse mode (DEC 1016) was reported.
- `kitty_graphics: bool`: Kitty graphics protocol support was detected or inferred.
- `sixel: bool`: Sixel graphics support was detected or inferred.
- `sync: bool`: Synchronized output (DEC 2026) is supported.
- `bracketed_paste: bool`: Bracketed paste mode is available or assumed.
- `focus_tracking: bool`: Focus reporting is available or assumed.
- `color_scheme_updates: bool`: Color-scheme update notifications (DEC 2031) are supported.
- `program_status: bool`: The terminal answered the OSC 7501 program status query.
- `osc52_support: Support`: Result of the XTGETTCAP `Ms` clipboard query.
- `image_protocol: ImageProtocol`: Image protocol selected by override or auto-detection.
- `graphics_disabled: bool`: Graphics queries are disabled by `OPENTUI_GRAPHICS`.
- `kitty_graphics_queried: bool`: The Kitty graphics query received a matching `OK` reply (survives XTVERSION identity resets).
- `sixel_queried: bool`: Sixel support was directly confirmed by DA1 parameter 4 or XTSMGRAPHICS (survives XTVERSION resets).
- `reply_settled: bool`: The startup probe batch reached its DA1 sentinel.
- `term_name: str`: Terminal name retained from an XTVERSION reply or environment identity (capped at 64 bytes).
- `term_version: str`: Terminal version retained from an XTVERSION reply or environment identity (capped at 64 bytes).
- `sync_mode: SyncOutputMode`: Synchronized-output bracketing policy.
- `notify_override: std.Option<NotifyProto>`: Explicit notification protocol override from the environment (`.Some(.None)` disables notifications).
- `force_explicit_width: std.Option<bool>`: Explicit-width override from `OPENTUI_FORCE_EXPLICIT_WIDTH` (`.Some(false)` suppresses, `.Some(true)` forces).
- `explicit_width_probed: bool`: An OSC 66 CPR probe pair was sent or produced a conclusive result, suppressing version-based inference; `probed_explicit_width` and `probed_scaled_text` record the outcome once received. DA1 settlement does not clear this flag, so an unanswered or inconclusive probe remains indistinguishable from `(1, 1)` and permanently suppresses version-based inference.
- `bracketed_paste_queried: bool`: Bracketed paste (DEC 2004) received an explicit DECRPM reply.
- `notify_queried: bool`: Notification protocol received an explicit OSC 99 / 1337 query reply.
- `kitty_keyboard_queried: bool`: Kitty keyboard flags received an explicit `CSI ? ... u` reply.
- `cpr_startup_seen: bool`: The startup cursor report was consumed before OSC 66 probe reports.
- `explicit_width_probe_first_col: u16`: First row-2 column of the two-probe OSC 66 CPR pair.
- `xt_hyperlink: bool`: Unforced OSC 8 hyperlink result inferred by the latest XTVERSION identity.
- `xt_sixel: bool`: Unforced Sixel result inferred by the latest XTVERSION identity (Foot / WezTerm).
- `probed_explicit_width: bool`: Measured OSC 66 explicit-width result from a CPR probe pair (`false` until a conclusive pair completes).
- `probed_scaled_text: bool`: Measured OSC 66 scaled-text result from a CPR probe pair (`false` until a conclusive pair completes).
- `probed_notify: NotifyProto`: Measured notification protocol from an OSC 99 / 1337 reply (valid when `notify_queried`).

<div class="ref-members" id="of-terminal-Caps">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="terminal-Caps-apply_decoded" data-of="terminal.Caps"><a class="ref-name" href="#terminal-Caps-apply_decoded">terminal.Caps.apply_decoded</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/caps_replies.blood#L911" target="_blank" rel="noopener" title="terminal.Caps.apply_decoded on GitHub">pkg/terminal/caps_replies.blood ↗</a></div>

```blood sig
pub fn terminal.Caps.apply_decoded(mut c: Caps, d: Decoder, ev: Event, input: [u8]) -> bool
```

Applies one complete, non-overflowed terminal reply event produced by `Decoder` / `InputStream`
to `c`; returns `true` when any field changed (same contract as `Caps.apply_reply_raw`).
`input` must be the same uncompacted (or `decoder_compact`-rebased) slice `ev` came from, before
compaction drops `d.last_span`.

Returns `false` without modifying `c` for `Event.None`, non-reply events (including `Event.Key`
such as modified F3 `CSI 1;2R`, and `Event.Paste`), events with `d.last_overflow` set,
out-of-bounds or empty `d.last_span`, `d.last_raw_protocol` outside `Csi`/`Osc`/`Dcs`/`Apc` or
mismatching the frame introducer byte, and non-private `CSI ... R` frames without
`d.last_is_cpr`.

<div class="ref-item" id="terminal-Caps-apply_event" data-of="terminal.Caps"><a class="ref-name" href="#terminal-Caps-apply_event">terminal.Caps.apply_event</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/caps_replies.blood#L432" target="_blank" rel="noopener" title="terminal.Caps.apply_event on GitHub">pkg/terminal/caps_replies.blood ↗</a></div>

```blood sig
pub fn terminal.Caps.apply_event(mut c: Caps, ev: Event) -> bool
```

Updates `c` in place from an inbound terminal capability event (XTVERSION, DECRPM, KittyFlags,
Truecolor, or DA1). Returns `true` when a visible rendering capability (`color`, `glyphs`,
`osc8`, `bce`, `rep`, `width_method`, `explicit_cursor_pos`, `explicit_width`, or `scaled_text`)
changed. Use `apply_reply_raw` on decoder-framed XTVERSION replies when raw build strings such
as WezTerm dates, prerelease suffixes, or bare-integer VTE versions < 100 (which decode to
`(major, 0, 0)` identically to `major.0.0`) are available; `apply_event(.TermVersion)` preserves
an already-settled raw XTVERSION identity when `(kind, major, minor, patch)` matches.

<div class="ref-item" id="terminal-Caps-apply_explicit_width_cpr" data-of="terminal.Caps"><a class="ref-name" href="#terminal-Caps-apply_explicit_width_cpr">terminal.Caps.apply_explicit_width_cpr</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/color_caps.blood#L567" target="_blank" rel="noopener" title="terminal.Caps.apply_explicit_width_cpr on GitHub">pkg/terminal/color_caps.blood ↗</a></div>

```blood sig
pub fn terminal.Caps.apply_explicit_width_cpr(mut c: Caps, first_col: u16, second_col: u16) -> bool
```

Records the result of the two-probe OSC 66 CPR pair; returns true when either flag changed.
Positive `(2, 2|3)` enables explicit width (and scaled text at `3`); conclusive negative
`(1, 1)` clears inferred support. Reconciles both flags against `force_explicit_width`
(`.Some(false)` clears both; `.Some(true)` forces `explicit_width = true`).

<div class="ref-item" id="terminal-Caps-apply_reply_raw" data-of="terminal.Caps"><a class="ref-name" href="#terminal-Caps-apply_reply_raw">terminal.Caps.apply_reply_raw</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/caps_replies.blood#L813" target="_blank" rel="noopener" title="terminal.Caps.apply_reply_raw on GitHub">pkg/terminal/caps_replies.blood ↗</a></div>

```blood sig
pub fn terminal.Caps.apply_reply_raw(mut c: Caps, frame: [u8]) -> bool
```

Applies one complete, decoder-delimited terminal reply frame (`XTVERSION`, `DA1`/Sixel,
`XTSMGRAPHICS`, `DECRPM`, `XTGETTCAP`, `CPR` explicit-width probes, Kitty graphics `APC`,
`OSC 99`/`1337`/`7501`, or Kitty keyboard flags) to `c`; returns `true` when any field changed.
`frame` must start at byte 0 with `ESC` and end cleanly at its terminator with no leading,
trailing, or concatenated bytes. Prefer `Caps.apply_decoded` when consuming `Decoder` /
`InputStream` output: callers invoking `apply_reply_raw` directly must gate on reply/`.Unknown`
events (excluding `.Key` and `.Paste`), `!d.last_overflow`, matching `d.last_raw_protocol`, and
`d.last_is_cpr` for non-private `CSI ... R`, and raise `Decoder.Options.max_string_bytes` (for
example to `4096`) to retain control-string replies longer than the 128-byte default.

<div class="ref-item" id="terminal-Caps-apply_term_width" data-of="terminal.Caps"><a class="ref-name" href="#terminal-Caps-apply_term_width">terminal.Caps.apply_term_width</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/color_caps.blood#L587" target="_blank" rel="noopener" title="terminal.Caps.apply_term_width on GitHub">pkg/terminal/color_caps.blood ↗</a></div>

```blood sig
pub fn terminal.Caps.apply_term_width(mut c: Caps, name: str, version: str) -> bool
```

Applies version-based explicit-width inference for `name` / `version`.
Requires `mux is .None && !in_screen` and respects `force_explicit_width == .Some(false)`
as well as sent or completed CPR probes (`explicit_width_probed`).

<div class="ref-item" id="terminal-Caps-can_write_clipboard" data-of="terminal.Caps"><a class="ref-name" href="#terminal-Caps-can_write_clipboard">terminal.Caps.can_write_clipboard</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/color_caps.blood#L726" target="_blank" rel="noopener" title="terminal.Caps.can_write_clipboard on GitHub">pkg/terminal/color_caps.blood ↗</a></div>

```blood sig
pub fn terminal.Caps.can_write_clipboard(c: Caps) -> bool
```

Missing or inconclusive clipboard replies stay optimistic; only Unsupported blocks OSC 52 writes.

<div class="ref-item" id="terminal-Caps-has_notifications" data-of="terminal.Caps"><a class="ref-name" href="#terminal-Caps-has_notifications">terminal.Caps.has_notifications</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/color_caps.blood#L609" target="_blank" rel="noopener" title="terminal.Caps.has_notifications on GitHub">pkg/terminal/color_caps.blood ↗</a></div>

```blood sig
pub fn terminal.Caps.has_notifications(c: Caps) -> bool
```

Whether desktop notifications are enabled (`notify` is not `.None`).

<div class="ref-item" id="terminal-Caps-infer_explicit_width" data-of="terminal.Caps"><a class="ref-name" href="#terminal-Caps-infer_explicit_width">terminal.Caps.infer_explicit_width</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/color_caps.blood#L604" target="_blank" rel="noopener" title="terminal.Caps.infer_explicit_width on GitHub">pkg/terminal/color_caps.blood ↗</a></div>

```blood sig
pub fn terminal.Caps.infer_explicit_width(mut c: Caps) -> bool
```

Applies version-based explicit-width inference from `term_name` / `term_version`.

<div class="ref-item" id="terminal-Caps-resolve_image_protocol" data-of="terminal.Caps"><a class="ref-name" href="#terminal-Caps-resolve_image_protocol">terminal.Caps.resolve_image_protocol</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/color_caps.blood#L700" target="_blank" rel="noopener" title="terminal.Caps.resolve_image_protocol on GitHub">pkg/terminal/color_caps.blood ↗</a></div>

```blood sig
pub fn terminal.Caps.resolve_image_protocol(c: Caps) -> ImageProtocol
```

Resolves `image_protocol` against terminal capabilities, overrides, and multiplexer policy.
GNU Screen and Zellij block both Kitty and Sixel graphics; tmux blocks Kitty and Auto while
permitting an explicit `.Sixel` override (which uses tmux DCS passthrough).

<div class="ref-item" id="terminal-Caps-select_width_method" data-of="terminal.Caps"><a class="ref-name" href="#terminal-Caps-select_width_method">terminal.Caps.select_width_method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/color_caps.blood#L654" target="_blank" rel="noopener" title="terminal.Caps.select_width_method on GitHub">pkg/terminal/color_caps.blood ↗</a></div>

```blood sig
pub fn terminal.Caps.select_width_method(c: Caps) -> ui.tokens.WidthMethod
```

Computes the active `WidthMethod` from overrides, multiplexer, DECRPM 2027, and terminal identity.

<div class="ref-item" id="terminal-Caps-should_sync_output" data-of="terminal.Caps"><a class="ref-name" href="#terminal-Caps-should_sync_output">terminal.Caps.should_sync_output</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/color_caps.blood#L682" target="_blank" rel="noopener" title="terminal.Caps.should_sync_output on GitHub">pkg/terminal/color_caps.blood ↗</a></div>

```blood sig
pub fn terminal.Caps.should_sync_output(c: Caps, frame: SyncFrame) -> bool
```

Whether a frame should be bracketed in DEC mode 2026 according to the synchronized-output policy.
In `.Auto` mode, local sessions stay optimistic (returning `true` even when `reply_settled && !sync`,
except tmux + `.Sixel`), while settled remote sessions require `!in_screen`, `mux is .None`, and `sync`.

</div>

<div class="ref-item" id="terminal-Cell"><a class="ref-name" href="#terminal-Cell">terminal.Cell</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/cell.blood#L106" target="_blank" rel="noopener" title="terminal.Cell on GitHub">pkg/terminal/cell.blood ↗</a></div>

```blood sig
pub struct terminal.Cell { a: u64, b: u64 }
```

Unpacked two-lane 16-byte cell value (`a = glyph|attr|width|flags`, `b = fg|bg`).

<div class="ref-item" id="terminal-Decoder"><a class="ref-name" href="#terminal-Decoder">terminal.Decoder</a><a class="ref-of" href="#of-terminal-Decoder">3 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/input.blood#L259" target="_blank" rel="noopener" title="terminal.Decoder on GitHub">pkg/terminal/input.blood ↗</a></div>

```blood sig
pub struct terminal.Decoder { at: u64, scan: u64, mode: InputMode, overflow: bool, reply_esc: bool, saved: [u8; 256], saved_len: u64, form: InputForm, text: [u32; 128], text_n: u64, text_i: u64, text_mods: u8, text_kind: u8, pixels_source: u8, resumed: bool, options: terminal.Decoder.Options, last_span: std.bytes.Span, last_raw_protocol: std.Option<RawProtocol>, last_is_cpr: bool, last_overflow: bool, discarded_count: u64, paste_flags: u8, last_text: std.bytes.Span, .. }
```

`at` is the start of the live token; `scan` is the next byte to inspect inside a paste or
control string. Only an interrupted key prefix is stored outside the caller's live buffer;
partial `CSI 201 ~` fragments held across out-of-band host reports during streaming paste stay
live in the caller's buffer (packed down to at most 5 bytes by `decoder_compact`).

- `text: [u32; 128]`: Queued Kitty associated text scalars (`CSI key ; mods ; t1 : t2 .. u`), handed out one text key at a time (`Event.Key` with key 0) before the next input (`text[text_i..text_n]`, with the key's mods and kind): by default, scalars after the first (`t2..`); when `preserve_kitty_code` is set and a terminal reply splits the text field, all scalars (`t1..`) are queued because the text is no longer one contiguous `last_text` span.
- `pixels_source: u8`: Origin of cached `form.w`/`form.h`: 0 none/manual, 1 synthetic host report, 2 in-band report.
- `resumed: bool`: True when the event just returned came from a synthetic host resume report (`CSI = 49 ; .. t`).
- `options: terminal.Decoder.Options`: Decode options; see `Decoder.Options`.
- `last_span: std.bytes.Span`: Span of the most recently decoded event in the caller's input slice. On interrupted, segmented-paste, post-timeout recovered, or overflowing events this covers only the live tail span in the caller's buffer (not saved, flushed, or discarded prefix bytes). Returning `Event.None` leaves `last_*` and `paste_flags` intact, and queued Kitty text events (`key == 0`) keep the parent key's `last_*` metadata.
- `last_raw_protocol: std.Option<RawProtocol>`: Escape sequence family of the most recently decoded event, or `.None` for plain keys, legacy two-byte Alt keys, ETX aborts, and streaming paste continuations.
- `last_is_cpr: bool`: Whether the most recently decoded event is a cursor-position report (`CSI row ; col R`).
- `last_overflow: bool`: Whether the most recently decoded event is a discarded/overflowed `Event.Unknown` from a control string exceeding `Decoder.Options.max_string_bytes`, an oversized or ETX-aborted bounded paste, or an overlong CSI/SS3 drain. Unlike `overflow` (cleared when the frame finishes), this stays set for that event until the next decoded event or `Decoder.reset`; `last_raw_protocol` stays intact, and `last_span` may cover only a truncated tail.
- `discarded_count: u64`: Overlong CSI or oversized/malformed SS3 drain entries, overflowing control strings/pastes, or ETX-aborted bounded pastes discarded (cumulative).
- `paste_flags: u8`: Paste chunk flags (`PASTE_START` / `PASTE_END`) for the most recently decoded streaming paste event (`0` otherwise).
- `last_text: std.bytes.Span`: Span of unvalidated raw ASCII decimal/colon bytes from field 2 of a Kitty key sequence when `preserve_kitty_code` is enabled and the text field is contiguous; empty when no text field exists or when a reply interrupted the text field (in which case scalars are queued as `Event.Key` events with `key == 0`).

<div class="ref-members" id="of-terminal-Decoder">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="terminal-Decoder-needs_compact" data-of="terminal.Decoder"><a class="ref-name" href="#terminal-Decoder-needs_compact">terminal.Decoder.needs_compact</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/input.blood#L360" target="_blank" rel="noopener" title="terminal.Decoder.needs_compact on GitHub">pkg/terminal/input.blood ↗</a></div>

```blood sig
pub fn terminal.Decoder.needs_compact(d: Decoder) -> bool
```

Whether `d`'s live cursor offsets are too close to or past `std.u32.MAX` to represent a
`std.bytes.Span`, so decoding returns `Event.None` until the caller compacts with
`decoder_compact` / `compact_input` and retries.

<div class="ref-item" id="terminal-Decoder-reset" data-of="terminal.Decoder"><a class="ref-name" href="#terminal-Decoder-reset">terminal.Decoder.reset</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/input.blood#L380" target="_blank" rel="noopener" title="terminal.Decoder.reset on GitHub">pkg/terminal/input.blood ↗</a></div>

```blood sig
pub fn terminal.Decoder.reset(mut d: Decoder, mode: ResetMode)
```

Drops pending input and held mouse state; keeps `options`, `form` (except `held_buttons`),
`pixels_source`, and cumulative `discarded_count`.

Buffer-retention contract:
- `ResetMode.ClearAll`: resets `at = 0`, `scan = 0`, and `mode = InputMode.Key`. The caller
  must discard all buffered pending bytes (dropping only through the prior `d.at` is not
  enough when held streaming-paste fragments precede already-delivered out-of-band host
  reports, as those intervening reports would otherwise be reinterpreted as fresh input).
- `ResetMode.KeepPendingReply`: when `d.mode` is `InputMode.String { .. }` or
  `InputMode.CsiDrain { .. }`, retains `mode`, `at`, `scan`, `overflow`, and `reply_esc` so
  the in-progress reply can finish; the caller must keep `0..d.at` and unread bytes intact
  (so `d.at`/`d.scan` remain valid offsets) or rebase via `decoder_compact` / `compact_input`
  until the reply completes or expires. In `InputMode.Key` and `InputMode.Paste`, resets
  `at = 0` and behaves like `ResetMode.ClearAll`, so callers using `KeepPendingReply` must
  inspect `d.mode` afterward (`d.mode is .Key`) to know whether to discard their buffer or
  retain it for the pending reply.

<div class="ref-item" id="terminal-Decoder-with_options" data-of="terminal.Decoder"><a class="ref-name" href="#terminal-Decoder-with_options">terminal.Decoder.with_options</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/input.blood#L353" target="_blank" rel="noopener" title="terminal.Decoder.with_options on GitHub">pkg/terminal/input.blood ↗</a></div>

```blood sig
pub fn terminal.Decoder.with_options(options: Decoder.Options) -> Decoder
```

A fresh decoder configured with `options`.

</div>

<div class="ref-item" id="terminal-Decoder-Options"><a class="ref-name" href="#terminal-Decoder-Options">terminal.Decoder.Options</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/input.blood#L208" target="_blank" rel="noopener" title="terminal.Decoder.Options on GitHub">pkg/terminal/input.blood ↗</a></div>

```blood sig
pub struct terminal.Decoder.Options { esc_timeout_ns: u64, max_string_bytes: u64, streaming_paste: bool, eight_bit_meta: bool, preserve_kitty_code: bool, keep_lock_mods: bool, menu_on_29: bool }
```

Optional decode behavior. Defaults keep bounded paste, stripped lock modifiers, associated
text in `code`, and CSI 29~ as F16.

- `esc_timeout_ns: u64`: Ambiguity timeout before finalizing an incomplete Escape or short escape prefix (including 2-byte `ESC [`/`ESC ]`/`ESC O`, parameterized SS3 such as `ESC O 1;`, `ESC [[`, and `ESC [M`). Defaults to `25_000_000` ns (25 ms; clamped >= 1 ns when active). Valid incomplete UTF-8 sequences (including `ESC` + UTF-8) and 3+ byte parameterized/private CSI prefixes wait for at least the 250 ms reply timeout, anchored when first observed; once `esc_timeout_ns` passes, a deferred CSI cuts before an unexpected final or intermediate byte. When an unheld short prefix waits on a trailing `ESC` sequence, or a held prefix waits on a trailing non-CSI or 1-2 byte `ESC` sequence, one `esc_timeout_ns` grace deadline is anchored on first sight and does not restart on appended bytes (unless raised by a caller-extended stream deadline). After a lone `ESC` flushes on timeout, a bare SGR mouse (`[<...M/m`), X10 mouse (`[M...`), or focus (`[I`/`[O`) tail arriving within `max(esc_timeout_ns, 250 ms)` of the expired `ESC` deadline (not a delayed flush timestamp) is recovered (lone `[` and partial `[M` wait `esc_timeout_ns`; valid partial `[<` waits the anchored reply timeout; mismatches and timeouts emit literal `[`). Callers pairing with `Host` should keep `Host.sync_input_deadline` synced with the stream's deadline; `Host`'s internal framing stream always uses the default 25 ms timeout.
- `max_string_bytes: u64`: Maximum total byte length (including introducer and terminator) retained for a single OSC/DCS/APC/PM/SOS control string before marking it overflowed and draining only its framing. Defaults to `128` bytes; clamped to `std.u32.MAX` so `Decoder.last_span` cannot truncate. `0` is never unlimited: it overflows and discards every control string. Set to `4096` to retain full Kitty graphics APC, `OSC 99`/`1337`/`7501`, and `XTVERSION` replies across split reads (for example when feeding `Caps.apply_decoded` or `parse_kitty_apc_reply`).
- `streaming_paste: bool`: Stream bracketed paste chunks without the bounded 4 MiB cap, 5 s timeout, or ETX abort. Latched when `CSI 200 ~` opens a paste. If `CSI 201 ~` never arrives, recover via `Decoder.reset(.ClearAll)` / `InputStream.reset(.ClearAll)` or by decoding with `final = true`. Both `Span.len` and `Span.off` fit in `u32`, so if `Decoder.needs_compact` is `true` decoding returns `Event.None` (even with `final = true`) until the caller compacts consumed bytes (`decoder_compact` / `compact_input`) and retries.
- `eight_bit_meta: bool`: Decode invalid UTF-8 and standalone high-bit bytes as Alt+ASCII while preserving valid UTF-8.
- `preserve_kitty_code: bool`: Keep the raw Kitty codepoint in `Event.Key.code` (0 for text-only keys) and expose contiguous associated text bytes in `Decoder.last_text`. When a terminal reply interrupts the text field so the text is non-contiguous, `Decoder.last_text` is empty and text scalars are queued as follow-up `Event.Key` events with `key == 0`.
- `keep_lock_mods: bool`: Keep Kitty caps-lock and num-lock modifier bits.
- `menu_on_29: bool`: Decode CSI 29~ as Menu (57363) instead of F16.

<div class="ref-item" id="terminal-Drawn"><a class="ref-name" href="#terminal-Drawn">terminal.Drawn</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/screen.blood#L11" target="_blank" rel="noopener" title="terminal.Drawn on GitHub">pkg/terminal/screen.blood ↗</a></div>

```blood sig
pub struct terminal.Drawn { rev: u64, look: u64, hover: std.Option<Spot>, ground: u32 }
```

The last frame's app revision, look and size key, hover cell and ground stamp.
`Screen.present` also checks repaint requests and the encoder's palette and depth flags.

<div class="ref-item" id="terminal-Encoder"><a class="ref-name" href="#terminal-Encoder">terminal.Encoder</a><a class="ref-of" href="#of-terminal-Encoder">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/encode.blood#L33" target="_blank" rel="noopener" title="terminal.Encoder on GitHub">pkg/terminal/encode.blood ↗</a></div>

```blood sig
pub struct terminal.Encoder { sync: bool, rep: bool, bce: bool, lf: bool, hard_scroll: bool, rows_clamped: bool, explicit_cursor_pos: bool, explicit_width: bool, stats: EncoderStats, depth: std.sys.ColorDepth, palette: CapPalette, has_frame: bool, pen_known: bool, pen_attr: u64, pen_b: u64, pos_known: bool, col: u64, row: u64, cursor_known: bool, cursor_shown: bool, osc8: bool, pen_link: u64, emit_link_ids: bool, pal_table: buf<u64>, color_cache: buf<u64>, pal_colors: std.Vec<u32>, pal_on: bool, pal_sent: bool, pal_reset_to: u64, pal_set_to: u64, pal_pending_to: u64, pal_gen: u64, pal_dirty: bool, depth_dirty: bool, pal_wait: std.Vec<u64>, inline: bool, area: u64 }
```

What the terminal holds between frames, as far as the encoder knows: the SGR pen (`attr` bits
`0..=9` and the packed `fg|bg` lane), the cursor position and visibility, and whether frames are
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
- `explicit_width: bool`: Wrap non-ASCII, wide, or pooled glyphs in OSC 66 explicit width, bypassing it for width-1 Kitty placeholders. `explicit_cursor_pos` remains a hard guard for non-ASCII cells when both are enabled. Toggling this field mid-session requires `redraw`.
- `osc8: bool`: Whether the terminal opens links (OSC 8), and the slot of the link open now (0: none). A frame closes any link it opened before it ends.
- `emit_link_ids: bool`: Add the link slot as `id=<slot>` in OSC 8 openers for link-pool grouping. Toggling this field mid-session requires `redraw`.
- `pal_table: buf<u64>`: Palette mode (`color_caps.blood`): the colours by slot from 16 (`pal_colors`) and the table from colour to slot; `pal_on` once the terminal confirmed them, `pal_sent` once the host set them, and the slot below which the host has registered a reset on exit.
- `pal_set_to: u64`: Exclusive upper slot bound of palette slots currently live on the terminal (drops on shrink or retirement to empty while `pal_reset_to` stays cumulative for exit teardown).
- `pal_pending_to: u64`: Exclusive upper slot bound of palette entries whose OSC 4/104 state is unconfirmed.
- `pal_gen: u64`: Monotonic counter bumped on every successful `Host.set_palette` wire write.
- `inline: bool`: Inline mode (`encoder_inline`): the frame is the `rows` under the shell's prompt, its row 0 where the cursor stood, so every move is relative (never CUP or a scroll band, which are screen rows), and a hidden cursor is parked at its top left between frames. `area`, when not 0, is how many rows the next frame erases and reserves first (after a resize).

<div class="ref-members" id="of-terminal-Encoder">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="terminal-Encoder-note_resume" data-of="terminal.Encoder"><a class="ref-name" href="#terminal-Encoder-note_resume">terminal.Encoder.note_resume</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/encode.blood#L173" target="_blank" rel="noopener" title="terminal.Encoder.note_resume on GitHub">pkg/terminal/encode.blood ↗</a></div>

```blood sig
pub fn terminal.Encoder.note_resume(mut e: Encoder)
```

Forgets terminal tracking after `SIGTSTP`/`SIGCONT` resume and resets the tracked inline
cursor row to `0`, because `std/rt/term_exit/` replays the inline reservation (`on_bytes`) ending at
row 0 (so `td_area` does not emit `CSI <row> A` upward into scrollback).

</div>

<div class="ref-item" id="terminal-EncoderStats"><a class="ref-name" href="#terminal-EncoderStats">terminal.EncoderStats</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/encode.blood#L2042" target="_blank" rel="noopener" title="terminal.EncoderStats on GitHub">pkg/terminal/encode.blood ↗</a></div>

```blood sig
pub struct terminal.EncoderStats { frames: u64, frames_skipped: u64, bytes: u64, cells: u64, cell_bytes: u64, move_cup: u64, move_cuf: u64, move_cub: u64, move_cuu: u64, move_cud: u64, move_cr: u64, move_lf: u64, move_bs: u64, move_through: u64, through_cells: u64, move_bytes: u64, sgr: u64, sgr_resets: u64, sgr_bytes: u64, erase_el: u64, erase_ech: u64, erase_cells: u64, erase_bytes: u64, rep: u64, rep_cells: u64, rep_bytes: u64, scrolls: u64, scroll_lines: u64, scroll_bytes: u64, scroll_searches: u64, links: u64, link_bytes: u64, sync_bytes: u64, cursor_bytes: u64 }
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

<div class="ref-item" id="terminal-Env"><a class="ref-name" href="#terminal-Env">terminal.Env</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/color_caps.blood#L146" target="_blank" rel="noopener" title="terminal.Env on GitHub">pkg/terminal/color_caps.blood ↗</a></div>

```blood sig
pub struct terminal.Env { term_name: str, colorterm: str, glyph: std.Option<str>, program: std.Option<str>, program_version: std.Option<str>, no_color: bool, has_tmux: bool, has_sty: bool, has_zellij: bool, has_wt_session: bool, remote: bool, has_vhs: bool, has_vte: bool, has_xterm: bool, has_konsole: bool, has_termux: bool, has_alacritty: bool, force_hyperlink: std.Option<bool>, force_truecolor: bool, force_width: std.Option<ui.tokens.WidthMethod>, force_explicit_width: std.Option<bool>, graphics: std.Option<str>, image_protocol: std.Option<str>, notification_protocol: std.Option<str>, notifications: std.Option<str>, term_features: std.Option<str>, vte_version: std.Option<str> }
```

Snapshot of environment variables consulted by `caps_from_term_env`.

- `force_explicit_width: std.Option<bool>`: Explicit width override from `OPENTUI_FORCE_EXPLICIT_WIDTH`.
- `graphics: std.Option<str>`: Raw `OPENTUI_GRAPHICS` value.
- `image_protocol: std.Option<str>`: Raw `OPENTUI_IMAGE_PROTOCOL` value (`auto`, `kitty`, `sixel`, `blocks`; unknown values default to `.Auto`).
- `notification_protocol: std.Option<str>`: Raw `OPENTUI_NOTIFICATION_PROTOCOL` value.
- `notifications: std.Option<str>`: Raw `OPENTUI_NOTIFICATIONS` value.
- `term_features: std.Option<str>`: Raw `TERM_FEATURES` value.
- `vte_version: std.Option<str>`: Raw `VTE_VERSION` value (used for the VTE >= 0.52.2 hyperlink check).

<div class="ref-item" id="terminal-ExtendedProbeOptions"><a class="ref-name" href="#terminal-ExtendedProbeOptions">terminal.ExtendedProbeOptions</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/color_caps.blood#L1160" target="_blank" rel="noopener" title="terminal.ExtendedProbeOptions on GitHub">pkg/terminal/color_caps.blood ↗</a></div>

```blood sig
pub struct terminal.ExtendedProbeOptions { probes: bool, osc10: bool, osc11: bool, cursor_position: bool, decrqm: bool, mouse: bool, xtgettcap: bool, truecolor: bool, xtversion: bool, graphics: bool, sixel: bool, explicit_width: bool, notifications: bool, program_status: bool, kitty: bool, da1: bool }
```

Options for `write_caps_probe_extended`. `probes` gates every query group except `kitty` and
`da1`; `mouse` is gated under `decrqm` (`CSI ? 1016 $ p`), and `truecolor` is gated under
`xtgettcap` (`RGB` and `Tc`). Set `xtgettcap: false` when `Caps.in_screen` is true (from
`caps_from_env`, `caps_from_term_env`, or `Screen.from_caps`; `Screen.new` seeds
`caps.in_screen` from `Look.block_truecolor`, which `look_from_caps` clears when
`force_truecolor` is set) so GNU screen does not print raw DCS bodies as visible text. Callers
disabling `cursor_position` while keeping `explicit_width` enabled should set
`Caps.cpr_startup_seen = true` before feeding replies to `Caps.apply_reply_raw`. Callers
enabling `explicit_width` (with `probes: true`) should also set
`Caps.explicit_width_probed = true` before feeding replies so XTVERSION does not infer
OSC 66 support ahead of the CPR pair; once set, an unanswered or inconclusive probe remains
indistinguishable from `(1, 1)` and permanently suppresses version-based inference (DA1
settlement does not clear it).

<div class="ref-item" id="terminal-GraphemePool"><a class="ref-name" href="#terminal-GraphemePool">terminal.GraphemePool</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/cell.blood#L138" target="_blank" rel="noopener" title="terminal.GraphemePool on GitHub">pkg/terminal/cell.blood ↗</a></div>

```blood sig
pub struct terminal.GraphemePool { bytes: buf<u8>, spans: buf<u64>, hashes: buf<u64>, slots: buf<u32>, compact_spans: u64, compact_bytes: u64 }
```

Per-grid intern pool for multi-scalar extended grapheme clusters (`spans[i] = off<<32 | len`,
`slots` open-addressed power-of-two table storing `entry_index + 1` and `0` for empty).

<div class="ref-item" id="terminal-Grid"><a class="ref-name" href="#terminal-Grid">terminal.Grid</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/cell.blood#L149" target="_blank" rel="noopener" title="terminal.Grid on GitHub">pkg/terminal/cell.blood ↗</a></div>

```blood sig
pub struct terminal.Grid { cols: u64, rows: u64, front_a: buf<u64>, front_b: buf<u64>, next_a: buf<u64>, next_b: buf<u64>, row_damage: buf<u64>, generation: u64, painted: buf<u64>, front_hashes: buf<u64>, clip: ui.tokens.Area, clips: buf<ui.tokens.Area>, clip_depth: u64, pool: GraphemePool, cursor_col: u64, cursor_row: u64, cursor_visible: bool, glyphs: Glyphs, width_method: ui.tokens.WidthMethod, links: std.Vec<str>, .. }
```

Double-buffered terminal cell grid with SoA `u64` lanes, retained `next` buffer, per-row
damage bitset, pre-allocated scissor clip stack, and shared multi-scalar `GraphemePool`.

- `glyphs: Glyphs`: What sub-cell glyphs `put_octant` and its kin may draw (the runner's environment).
- `width_method: ui.tokens.WidthMethod`: Active grapheme-cluster width model (derived from terminal identity and DEC mode 2027).
- `links: std.Vec<str>`: The URLs cells link to (OSC 8), by slot. A URL keeps its slot from frame to frame, so two equal cells always link to the same place.

<div class="ref-item" id="terminal-Ground"><a class="ref-name" href="#terminal-Ground">terminal.Ground</a><a class="ref-of" href="#of-terminal-Ground">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/color_caps.blood#L1313" target="_blank" rel="noopener" title="terminal.Ground on GitHub">pkg/terminal/color_caps.blood ↗</a></div>

```blood sig
pub struct terminal.Ground { follow: bool, rgb: std.Option<u32>, tones: [u32; 5], c256: [u8; 5] }
```

- `rgb: std.Option<u32>`: The terminal's background, once it has said.
- `tones: [u32; 5]`: With `rgb`: each surface by its `ui.Tone.slot`, as sRGB bytes and as an xterm index.

<div class="ref-members" id="of-terminal-Ground">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="terminal-Ground-heard" data-of="terminal.Ground"><a class="ref-name" href="#terminal-Ground-heard">terminal.Ground.heard</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/color_caps.blood#L1377" target="_blank" rel="noopener" title="terminal.Ground.heard on GitHub">pkg/terminal/color_caps.blood ↗</a></div>

```blood sig
pub fn terminal.Ground.heard(g: Ground, rgb: u32, th: ui.tokens.Theme, p: CapPalette) -> Ground
```

`g` once the terminal has said its background is `rgb`, with the surfaces of theme `th`.

</div>

<div class="ref-item" id="terminal-Host"><a class="ref-name" href="#terminal-Host">terminal.Host</a><a class="ref-of" href="#of-terminal-Host">23 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/host.blood#L39" target="_blank" rel="noopener" title="terminal.Host on GitHub">pkg/terminal/host.blood ↗</a></div>

```blood sig
pub struct terminal.Host
```

Linear via `guard`: entered hosts own raw entry and teardown; borrowed hosts only
interact with a non-raw `std.os.ExitCleanup` registration matching `out_fd`.

<div class="ref-members" id="of-terminal-Host">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="terminal-Host-apply" data-of="terminal.Host"><a class="ref-name" href="#terminal-Host-apply">terminal.Host.apply</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/host.blood#L1301" target="_blank" rel="noopener" title="terminal.Host.apply on GitHub">pkg/terminal/host.blood ↗</a></div>

```blood sig
pub fn terminal.Host.apply(mut h: Host, mut m: Modes) -> bool needs { HostSys, std.os.Libc, std.os.ExitCleanup }
```

Writes what `m` wants (filtered by `h.opts` and excluding preexisting mode bits), each mode with
its inverse registered first in line for every exit. Returns `true` when nothing is wanted,
`false` when inactive or a write fails (stopping an entered/slot-owning host with the failing
errno); nothing is asked twice either way.

<div class="ref-item" id="terminal-Host-close" data-of="terminal.Host"><a class="ref-name" href="#terminal-Host-close">terminal.Host.close</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/host.blood#L765" target="_blank" rel="noopener" title="terminal.Host.close on GitHub">pkg/terminal/host.blood ↗</a></div>

```blood sig
pub fn terminal.Host.close(move h: Host) -> i32 needs { HostSys, std.os.Libc, std.os.ExitCleanup }
```

<div class="ref-item" id="terminal-Host-from_fds" data-of="terminal.Host"><a class="ref-name" href="#terminal-Host-from_fds">terminal.Host.from_fds</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/host.blood#L383" target="_blank" rel="noopener" title="terminal.Host.from_fds on GitHub">pkg/terminal/host.blood ↗</a></div>

```blood sig
pub fn terminal.Host.from_fds(in_fd: i32, out_fd: i32) -> Host
```

Pipe-backed host borrowing caller-owned `in_fd`/`out_fd` (no raw-mode enter; unsupported on
Windows and WASM, where it returns an inactive host with status `std.os.ENOSYS`). Reversible
mode and property transactions (`apply`, `set_cursor_shape`, `set_cursor_color`, `set_palette`)
only succeed against an existing non-raw `std.os.ExitCleanup` registration targeting `out_fd`,
and `Host.close` only flushes that matching slot without touching other descriptors or a live
`SIGWINCH` watcher.

<div class="ref-item" id="terminal-Host-inline_rows" data-of="terminal.Host"><a class="ref-name" href="#terminal-Host-inline_rows">terminal.Host.inline_rows</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/host.blood#L572" target="_blank" rel="noopener" title="terminal.Host.inline_rows on GitHub">pkg/terminal/host.blood ↗</a></div>

```blood sig
pub fn terminal.Host.inline_rows(h: Host) -> u16
```

Active inline region height (rows) recorded in this host's teardown snapshot (`0` for alt-screen).

<div class="ref-item" id="terminal-Host-is_tty" data-of="terminal.Host"><a class="ref-name" href="#terminal-Host-is_tty">terminal.Host.is_tty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/host.blood#L607" target="_blank" rel="noopener" title="terminal.Host.is_tty on GitHub">pkg/terminal/host.blood ↗</a></div>

```blood sig
pub fn terminal.Host.is_tty(h: Host) -> bool
```

<div class="ref-item" id="terminal-Host-last_read_was_report" data-of="terminal.Host"><a class="ref-name" href="#terminal-Host-last_read_was_report">terminal.Host.last_read_was_report</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/host.blood#L915" target="_blank" rel="noopener" title="terminal.Host.last_read_was_report on GitHub">pkg/terminal/host.blood ↗</a></div>

```blood sig
pub fn terminal.Host.last_read_was_report(h: Host) -> bool
```

Whether the most recent `Host.read` or `Host.read_from` call returned a host-synthesized
resize (`CSI = 48 ; ... t`) or resume (`CSI = 49 ; ... t`) report rather than raw terminal
bytes, a timeout (`0`), or an error/short-buffer status (`< 0`).

<div class="ref-item" id="terminal-Host-now" data-of="terminal.Host"><a class="ref-name" href="#terminal-Host-now">terminal.Host.now</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/host.blood#L641" target="_blank" rel="noopener" title="terminal.Host.now on GitHub">pkg/terminal/host.blood ↗</a></div>

```blood sig
pub fn terminal.Host.now(h: Host) -> u64
```

<div class="ref-item" id="terminal-Host-open" data-of="terminal.Host"><a class="ref-name" href="#terminal-Host-open">terminal.Host.open</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/host.blood#L394" target="_blank" rel="noopener" title="terminal.Host.open on GitHub">pkg/terminal/host.blood ↗</a></div>

```blood sig
pub fn terminal.Host.open() -> Host needs { HostSys, std.os.Libc, std.os.ExitCleanup, std.sys.Env }
```

<div class="ref-item" id="terminal-Host-open_options" data-of="terminal.Host"><a class="ref-name" href="#terminal-Host-open_options">terminal.Host.open_options</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/host.blood#L397" target="_blank" rel="noopener" title="terminal.Host.open_options on GitHub">pkg/terminal/host.blood ↗</a></div>

```blood sig
pub fn terminal.Host.open_options(opts: HostOptions) -> Host needs { HostSys, std.os.Libc, std.os.ExitCleanup, std.sys.Env }
```

`Host.open` with the entry options said aloud.

<div class="ref-item" id="terminal-Host-options" data-of="terminal.Host"><a class="ref-name" href="#terminal-Host-options">terminal.Host.options</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/host.blood#L610" target="_blank" rel="noopener" title="terminal.Host.options on GitHub">pkg/terminal/host.blood ↗</a></div>

```blood sig
pub fn terminal.Host.options(h: Host) -> HostOptions
```

Entry options this host was opened with.

<div class="ref-item" id="terminal-Host-read" data-of="terminal.Host"><a class="ref-name" href="#terminal-Host-read">terminal.Host.read</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/host.blood#L908" target="_blank" rel="noopener" title="terminal.Host.read on GitHub">pkg/terminal/host.blood ↗</a></div>

```blood sig
pub fn terminal.Host.read(mut h: Host, deadline: u64, mut dest: [u8]) -> i64 needs { HostSys, std.os.Libc, std.os.ExitCleanup }
```

Wait until an absolute monotonic deadline; zero means wait for input forever.
A positive return is a byte count; zero a timer; -1 EOF or error (already restored).
A new window size is a positive return too: the host's size report alone, with any input
left for the next read. Call `Screen.keys_from_host` (or check `Host.last_read_was_report`
and call `decode_host_report`) when feeding bytes from `Host.read` so synthesized reports
stay distinct from raw terminal payload.

<div class="ref-item" id="terminal-Host-read_from" data-of="terminal.Host"><a class="ref-name" href="#terminal-Host-read_from">terminal.Host.read_from</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/host.blood#L1006" target="_blank" rel="noopener" title="terminal.Host.read_from on GitHub">pkg/terminal/host.blood ↗</a></div>

```blood sig
pub fn terminal.Host.read_from(mut h: Host, fd: i32, deadline: u64, mut dest: [u8]) -> i64 needs { HostSys, std.os.Libc, std.os.ExitCleanup }
```

Same as `Host.read`, reading from `fd` while keeping `h`'s original tty descriptor for teardown.
Returns `HOST_READ_SHORT_BUF` (-2) without stopping `h` when a resize is ready (with no paste
open and no immediate input bytes) and `dest.len < HOST_MIN_READ_BUF`; `dest.len == 0` stops `h`.
Synthetic resize reports are deferred while bracketed paste framing is open.

<div class="ref-item" id="terminal-Host-set_cursor_color" data-of="terminal.Host"><a class="ref-name" href="#terminal-Host-set_cursor_color">terminal.Host.set_cursor_color</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/host.blood#L1387" target="_blank" rel="noopener" title="terminal.Host.set_cursor_color on GitHub">pkg/terminal/host.blood ↗</a></div>

```blood sig
pub fn terminal.Host.set_cursor_color(mut h: Host, r: u8, g: u8, b: u8) -> bool needs { HostSys, std.os.Libc, std.os.ExitCleanup }
```

Sets OSC 12 cursor color on `h`, registering `OSC 112 BEL` restoration once and updating the `SIGCONT` replay slot.

<div class="ref-item" id="terminal-Host-set_cursor_shape" data-of="terminal.Host"><a class="ref-name" href="#terminal-Host-set_cursor_shape">terminal.Host.set_cursor_shape</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/host.blood#L1378" target="_blank" rel="noopener" title="terminal.Host.set_cursor_shape on GitHub">pkg/terminal/host.blood ↗</a></div>

```blood sig
pub fn terminal.Host.set_cursor_shape(mut h: Host, shape: CursorShape) -> bool needs { HostSys, std.os.Libc, std.os.ExitCleanup }
```

Sets DECSCUSR cursor shape on `h`, registering `CSI 0 SP q` restoration once and updating the `SIGCONT` replay slot.

<div class="ref-item" id="terminal-Host-set_in_paste" data-of="terminal.Host"><a class="ref-name" href="#terminal-Host-set_in_paste">terminal.Host.set_in_paste</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/host.blood#L323" target="_blank" rel="noopener" title="terminal.Host.set_in_paste on GitHub">pkg/terminal/host.blood ↗</a></div>

```blood sig
pub fn terminal.Host.set_in_paste(mut h: Host, active: bool)
```

Synchronizes the host's bracketed-paste framing flag when a caller enters or expires paste.

<div class="ref-item" id="terminal-Host-set_inline_rows" data-of="terminal.Host"><a class="ref-name" href="#terminal-Host-set_inline_rows">terminal.Host.set_inline_rows</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/host.blood#L579" target="_blank" rel="noopener" title="terminal.Host.set_inline_rows on GitHub">pkg/terminal/host.blood ↗</a></div>

```blood sig
pub fn terminal.Host.set_inline_rows(mut h: Host, rows: u16) -> bool needs { HostSys, std.os.Libc, std.os.ExitCleanup }
```

Updates the registered inline teardown height (and on POSIX, the `SIGCONT` resume reservation in
`std/rt/term_exit/` `on_bytes`) clamped to `[1, h.opts.inline]` in place without writing bytes to the
terminal, so exits and resumes after a resize match the new height. Returns `true` for
alternate-screen hosts and unchanged heights; `false` when inactive, borrowed, or when updating
the crash-safe cleanup snapshot fails.

<div class="ref-item" id="terminal-Host-set_palette" data-of="terminal.Host"><a class="ref-name" href="#terminal-Host-set_palette">terminal.Host.set_palette</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/color_caps.blood#L1663" target="_blank" rel="noopener" title="terminal.Host.set_palette on GitHub">pkg/terminal/color_caps.blood ↗</a></div>

```blood sig
pub fn terminal.Host.set_palette(mut h: Host, mut e: Encoder) -> bool needs { HostSys, std.os.Libc, std.os.ExitCleanup }
```

Sets the terminal's palette slots to `e`'s palette (resetting any retired slots when shrinking
before the tail query so both the wire and `SIGCONT` replay stay consistent) and asks the last
slot back, with each slot it sets reset on every exit, registered before the write. An empty
palette after a previous send retires all live slots via OSC 104, replaces the `SIGCONT` replay
body, resets the quantizer, cache, and `pal_pending_to`, and marks `pal_dirty`. Leaves C256
quantization untouched until `palette_heard` confirms OSC 4 for non-empty palettes. Returns
false when `h` is inactive or the terminal rejects the bytes, latching state only on success.

<div class="ref-item" id="terminal-Host-set_progress" data-of="terminal.Host"><a class="ref-name" href="#terminal-Host-set_progress">terminal.Host.set_progress</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/host.blood#L1397" target="_blank" rel="noopener" title="terminal.Host.set_progress on GitHub">pkg/terminal/host.blood ↗</a></div>

```blood sig
pub fn terminal.Host.set_progress(mut h: Host, p: ProgressState) -> bool needs { HostSys, std.os.Libc, std.os.ExitCleanup }
```

Sets OSC 9;4 progress state on `h`, registering `OSC 9;4;0;0 ST` restoration once and updating
the `SIGCONT` replay slot so abnormal exit, suspend, or close clears the terminal indicator.

<div class="ref-item" id="terminal-Host-show" data-of="terminal.Host"><a class="ref-name" href="#terminal-Host-show">terminal.Host.show</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/screen.blood#L351" target="_blank" rel="noopener" title="terminal.Host.show on GitHub">pkg/terminal/screen.blood ↗</a></div>

```blood sig
pub fn terminal.Host.show(mut h: Host, mut u: Screen, bytes: u64) -> bool needs { HostSys, std.os.Libc, std.os.ExitCleanup }
```

Sets the modes the terminal's answers allow, then writes the frame `present` made: `bytes` of
`u.out`, none for 0. Call it every turn, frame or not, so a late answer is acted on at once.
Returns false when the terminal is gone or an inline-row shrink update fails (after any already-written frame bytes).

<div class="ref-item" id="terminal-Host-size" data-of="terminal.Host"><a class="ref-name" href="#terminal-Host-size">terminal.Host.size</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/host.blood#L712" target="_blank" rel="noopener" title="terminal.Host.size on GitHub">pkg/terminal/host.blood ↗</a></div>

```blood sig
pub fn terminal.Host.size(h: Host) -> Winsize needs { HostSys, std.os.Libc }
```

Current terminal size in cells (defaulting zero axes to the cached size, initially 80x24) and
pixels (zero where unknown). On POSIX, queries `out_fd`, falls back to `in_fd` when `out_fd`
fails or has a zero axis, and falls back to the last cached size (refreshed at entry, on resize
or resume delivery, and on the first `read_from` or `WakeChannel.wait_host` for borrowed hosts).

<div class="ref-item" id="terminal-Host-status" data-of="terminal.Host"><a class="ref-name" href="#terminal-Host-status">terminal.Host.status</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/host.blood#L639" target="_blank" rel="noopener" title="terminal.Host.status on GitHub">pkg/terminal/host.blood ↗</a></div>

```blood sig
pub fn terminal.Host.status(h: Host) -> i32
```

Non-negative host status (`0` = ok, `> 0` = POSIX errno) from entry, inline setup, I/O, or teardown.

<div class="ref-item" id="terminal-Host-sync_input_deadline" data-of="terminal.Host"><a class="ref-name" href="#terminal-Host-sync_input_deadline">terminal.Host.sync_input_deadline</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/host.blood#L350" target="_blank" rel="noopener" title="terminal.Host.sync_input_deadline on GitHub">pkg/terminal/host.blood ↗</a></div>

```blood sig
pub fn terminal.Host.sync_input_deadline(mut h: Host, due: u64)
```

Extends the active paste or framing deferral deadline to at least `due` (monotonic
nanoseconds). Callers performing delayed decoding pass the decoder's current wait deadline
(`Screen.wait_deadline(0)` / `InputStream.deadline`) before calling `read_from`. Leaves `h`
untouched when `due == 0` or `h` is not actively deferring.

<div class="ref-item" id="terminal-Host-write" data-of="terminal.Host"><a class="ref-name" href="#terminal-Host-write">terminal.Host.write</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/host.blood#L1135" target="_blank" rel="noopener" title="terminal.Host.write on GitHub">pkg/terminal/host.blood ↗</a></div>

```blood sig
pub fn terminal.Host.write(mut h: Host, frame: [u8]) -> bool needs { HostSys, std.os.Libc, std.os.ExitCleanup }
```

Frames keep the native Libc slice ABI on POSIX and `WriteConsoleW`/`WriteFile` on Windows. The C
loop on POSIX is reserved for mode transactions and signal cleanup, where a pending signal must
bound the wait.

</div>

<div class="ref-item" id="terminal-HostOptions"><a class="ref-name" href="#terminal-HostOptions">terminal.HostOptions</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/host.blood#L69" target="_blank" rel="noopener" title="terminal.HostOptions on GitHub">pkg/terminal/host.blood ↗</a></div>

```blood sig
pub struct terminal.HostOptions { mouse: bool, kitty: bool, probes: bool, inline: u16 }
```

What the host asks the terminal for at entry, each defaulting to today's behaviour:
`mouse` reporting (off: no mouse mode is ever written, hover included; inline never writes
one), Kitty keyboard negotiation (off: the legacy key form stays; inline keeps its own
limits), and the capability probes (off: nothing is asked, so no stray reply can enable
what was not asked for). `inline` rows draw the page under the prompt instead of the
alternate screen (`HostOptions.inline`). Root ground policy lives solely on `Look.ground`.

<div class="ref-item" id="terminal-InputForm"><a class="ref-name" href="#terminal-InputForm">terminal.InputForm</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/input.blood#L178" target="_blank" rel="noopener" title="terminal.InputForm on GitHub">pkg/terminal/input.blood ↗</a></div>

```blood sig
pub struct terminal.InputForm { pixels: bool, w: u32, h: u32, us_keys: bool, kitty_active: bool, expect_cpr: bool, held_buttons: u8 }
```

What form the terminal's reports take, as the stream itself has said. Mouse reports are in
pixels (`pixels`) when it last reported DEC mode 1016 set, the cell being `w` by `h` pixels by
the last size report (0 when unknown). Keys carry where they are on a US layout (`us_keys`)
when its last Kitty flags reply has report-alternate-keys (4) set: then a key with no
base-layout key sits where a US keyboard has it.

<div class="ref-item" id="terminal-InputStream"><a class="ref-name" href="#terminal-InputStream">terminal.InputStream</a><a class="ref-of" href="#of-terminal-InputStream">3 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/input/stream.blood#L915" target="_blank" rel="noopener" title="terminal.InputStream on GitHub">pkg/terminal/input/stream.blood ↗</a></div>

```blood sig
pub struct terminal.InputStream { cursor: Decoder, observed: u64, deadline: u64 }
```

<div class="ref-members" id="of-terminal-InputStream">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="terminal-InputStream-reset" data-of="terminal.InputStream"><a class="ref-name" href="#terminal-InputStream-reset">terminal.InputStream.reset</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/input/stream.blood#L941" target="_blank" rel="noopener" title="terminal.InputStream.reset on GitHub">pkg/terminal/input/stream.blood ↗</a></div>

```blood sig
pub fn terminal.InputStream.reset(mut s: InputStream, mode: ResetMode)
```

Drops pending input in the stream cursor and resets its observed clock/deadline state.

Follows `Decoder.reset`'s buffer-retention contract:
- `ResetMode.ClearAll`: resets `cursor`, `observed`, and `deadline`; the caller must discard
  the entire buffered pending frame (including any intervening already-delivered host reports
  following held streaming-paste fragments).
- `ResetMode.KeepPendingReply`: preserves an unfinished `InputMode.String` or
  `InputMode.CsiDrain` along with `observed` and its active `deadline`, so the caller must
  keep `0..s.cursor.at` and unread reply bytes intact (or rebase via `compact_input`) until
  the reply completes or expires (any subsequent `decode_host_report` still finds the prior
  buffer boundary). In `InputMode.Key` and `InputMode.Paste`, resets to `.Key` with
  `observed = 0` and `deadline = 0`; inspect `s.cursor.mode is .Key` to determine whether to
  discard or retain the buffer.

<div class="ref-item" id="terminal-InputStream-wait_deadline" data-of="terminal.InputStream"><a class="ref-name" href="#terminal-InputStream-wait_deadline">terminal.InputStream.wait_deadline</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/input/stream.blood#L953" target="_blank" rel="noopener" title="terminal.InputStream.wait_deadline on GitHub">pkg/terminal/input/stream.blood ↗</a></div>

```blood sig
pub fn terminal.InputStream.wait_deadline(s: InputStream, deadline: u64) -> u64
```

Caps an event loop's poll deadline (`0` = wait forever) to any pending escape/reply/paste
deadline so a lone `Esc` flushes promptly within `Decoder.Options.esc_timeout_ns` (default 25 ms).

<div class="ref-item" id="terminal-InputStream-with_options" data-of="terminal.InputStream"><a class="ref-name" href="#terminal-InputStream-with_options">terminal.InputStream.with_options</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/input/stream.blood#L924" target="_blank" rel="noopener" title="terminal.InputStream.with_options on GitHub">pkg/terminal/input/stream.blood ↗</a></div>

```blood sig
pub fn terminal.InputStream.with_options(options: Decoder.Options) -> InputStream
```

A fresh clock-free input stream configured with `options`.

</div>

<div class="ref-item" id="terminal-KittyApcReply"><a class="ref-name" href="#terminal-KittyApcReply">terminal.KittyApcReply</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/caps_replies.blood#L11" target="_blank" rel="noopener" title="terminal.KittyApcReply on GitHub">pkg/terminal/caps_replies.blood ↗</a></div>

```blood sig
pub struct terminal.KittyApcReply { image_id: u32, placement_id: std.Option<u32>, image_number: std.Option<u32>, status: terminal.KittyApcReply.Status }
```

Parsed Kitty graphics APC reply (`ESC _ G <control> ; <status> ESC \`).

<div class="ref-item" id="terminal-Look"><a class="ref-name" href="#terminal-Look">terminal.Look</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/screen.blood#L535" target="_blank" rel="noopener" title="terminal.Look on GitHub">pkg/terminal/screen.blood ↗</a></div>

```blood sig
pub struct terminal.Look { theme: ui.tokens.Theme, depth: std.sys.ColorDepth, undercurl: bool, links: bool, bce: bool, glyphs: Glyphs, glyph_override: bool, explicit_cursor_pos: bool, width_method: ui.tokens.WidthMethod, block_truecolor: bool, force_truecolor: bool, force_hyperlink: std.Option<bool>, hover: std.Option<Spot>, ground: Ground }
```

How this terminal is drawn on: dark or light, its colour depth, whether it draws undercurl
(else undercurl falls back to a plain underline), whether it opens links (OSC 8; else a link is
only its ink and underline), where the pointer is, and whose colour the root surface is
(`Ground`: the theme's unless it follows the terminal's).

<div class="ref-item" id="terminal-Modes"><a class="ref-name" href="#terminal-Modes">terminal.Modes</a><a class="ref-of" href="#of-terminal-Modes">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/host.blood#L1232" target="_blank" rel="noopener" title="terminal.Modes on GitHub">pkg/terminal/host.blood ↗</a></div>

```blood sig
pub struct terminal.Modes { want: u8, on: u8, preexisting: u8, tried: u8, kitty: u8, mouse: bool, pixels_ok: bool }
```

`want` is what the terminal's answers allow and is not written yet; `on` is what this host
successfully wrote (and registered a reset for); `preexisting` is what DECRPM reported already
set (1 or 3, kept active without installing a reset); `tried` is what `Host.apply` already
attempted to write (never retried on failure).
`kitty` is the Kitty keyboard flags pushed (31; 7, without 8 and 16, in inline mode unless the
app sets it), and `mouse` whether the mouse is on, without which pixels are never asked for.

<div class="ref-members" id="of-terminal-Modes">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="terminal-Modes-hear" data-of="terminal.Modes"><a class="ref-name" href="#terminal-Modes-hear">terminal.Modes.hear</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/host.blood#L1254" target="_blank" rel="noopener" title="terminal.Modes.hear on GitHub">pkg/terminal/host.blood ↗</a></div>

```blood sig
pub fn terminal.Modes.hear(mut m: Modes, ev: Event, form: InputForm)
```

Notes what `ev`, something the terminal said, allows. `form` is how the decoder counts the
mouse now: pixel-mouse support is remembered if `1016` arrives before cell dimensions and
requested on the first resize that supplies positive cell width and height.

</div>

<div class="ref-item" id="terminal-Pen"><a class="ref-name" href="#terminal-Pen">terminal.Pen</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/screen.blood#L539" target="_blank" rel="noopener" title="terminal.Pen on GitHub">pkg/terminal/screen.blood ↗</a></div>

```blood sig
pub struct terminal.Pen { fg: Color, attr: Attr }
```

A foreground and the attributes an ink draws with.

<div class="ref-item" id="terminal-ProgramStatus"><a class="ref-name" href="#terminal-ProgramStatus">terminal.ProgramStatus</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/encode.blood#L701" target="_blank" rel="noopener" title="terminal.ProgramStatus on GitHub">pkg/terminal/encode.blood ↗</a></div>

```blood sig
pub struct terminal.ProgramStatus { state: terminal.ProgramStatus.State, id: std.Option<str>, kind: std.Option<terminal.ProgramStatus.BlockedKind>, progress: std.Option<u8>, app: std.Option<str>, title: std.Option<str>, message: std.Option<str> }
```

Fields for an OSC 7501 program status report (`write_program_status`).
Optional string fields use `.None` to omit; `.Some("")` is rejected.

<div class="ref-item" id="terminal-RunOptions"><a class="ref-name" href="#terminal-RunOptions">terminal.RunOptions</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/host.blood#L1450" target="_blank" rel="noopener" title="terminal.RunOptions on GitHub">pkg/terminal/host.blood ↗</a></div>

```blood sig
pub struct terminal.RunOptions { step_clock: bool }
```

A runner's time source: real time, or app time in frames (`STEP_FRAME_NS`), where input is read
only between bursts so the same input gives the same frames.

- `step_clock: bool`: App time in frames; `run_options` reads `BLOOD_TERM_CLOCK=step` at the shell edge.

<div class="ref-item" id="terminal-Screen"><a class="ref-name" href="#terminal-Screen">terminal.Screen</a><a class="ref-of" href="#of-terminal-Screen">10 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/screen.blood#L80" target="_blank" rel="noopener" title="terminal.Screen on GitHub">pkg/terminal/screen.blood ↗</a></div>

```blood sig
pub struct terminal.Screen { dirty: bool, grid: Grid, enc: Encoder, look: Look, caps: Caps, keys: Decoder, out: std.bytes.Bytes, cols: u16, rows: u16, drawn: std.Option<Drawn>, rx: std.bytes.Bytes, fresh: bool, esc_due: u64, inband: bool, modes: Modes, focused: bool, inline: u16, trows: u16, .. }
```

- `dirty: bool`: Whether the caller requested a repaint on the next `present`.
- `rx: std.bytes.Bytes`: Input not yet decoded. `read_event` adds each read's bytes, so a sequence a read cut in two is whole when its rest arrives; the spans in events index this buffer.
- `esc_due: u64`: When a pending incomplete escape, reply, or paste expires; 0 for none.
- `inband: bool`: The terminal itself has reported the size the screen has (DEC mode 2048), so the host's report of that size is the same change and not another.
- `modes: Modes`: The modes the terminal's answers allow (`Host.show` writes them), and whether it has the focus (DEC mode 1004; `Event.Focus`), true until it says otherwise.
- `inline: u16`: The rows of an inline screen (`HostOptions.inline`), 0 for the alternate screen, and the terminal's own rows, which an inline screen may have fewer of.

<div class="ref-members" id="of-terminal-Screen">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="terminal-Screen-fit" data-of="terminal.Screen"><a class="ref-name" href="#terminal-Screen-fit">terminal.Screen.fit</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/screen.blood#L221" target="_blank" rel="noopener" title="terminal.Screen.fit on GitHub">pkg/terminal/screen.blood ↗</a></div>

```blood sig
pub fn terminal.Screen.fit(mut u: Screen, cols: u16, rows: u16)
```

Follows the terminal to `cols` by `rows`; the next frame lays out at the new size and repaints
every cell (clamping grid height to `u.inline` and reserving `inline_area` when inline).

<div class="ref-item" id="terminal-Screen-from_caps" data-of="terminal.Screen"><a class="ref-name" href="#terminal-Screen-from_caps">terminal.Screen.from_caps</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/screen.blood#L166" target="_blank" rel="noopener" title="terminal.Screen.from_caps on GitHub">pkg/terminal/screen.blood ↗</a></div>

```blood sig
pub fn terminal.Screen.from_caps(caps: Caps, theme: ui.tokens.Theme, cols: u16, rows: u16) -> Screen
```

Builds a `Screen` retaining full `Caps` (multiplexer, remote isolation, version, and width/color overrides).

<div class="ref-item" id="terminal-Screen-keys_from_host" data-of="terminal.Screen"><a class="ref-name" href="#terminal-Screen-keys_from_host">terminal.Screen.keys_from_host</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/screen.blood#L300" target="_blank" rel="noopener" title="terminal.Screen.keys_from_host on GitHub">pkg/terminal/screen.blood ↗</a></div>

```blood sig
pub fn terminal.Screen.keys_from_host(mut u: Screen, h: Host)
```

Starts a read returned by `h.read`, preserving whether `h` synthesized a host report so
an in-band resize/resume emitted after `Host` expired a string cannot be swallowed by
clock skew, while raw terminal bytes containing the same escape stay untrusted.

<div class="ref-item" id="terminal-Screen-keys_from_start" data-of="terminal.Screen"><a class="ref-name" href="#terminal-Screen-keys_from_start">terminal.Screen.keys_from_start</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/screen.blood#L292" target="_blank" rel="noopener" title="terminal.Screen.keys_from_start on GitHub">pkg/terminal/screen.blood ↗</a></div>

```blood sig
pub fn terminal.Screen.keys_from_start(mut u: Screen)
```

Starts a read: the next `read_event` takes its `input` as newly arrived. For bytes returned
by `Host.read` or `Host.read_from`, call `Screen.keys_from_host` instead so synthesized
host reports stay distinct from raw terminal payload.

<div class="ref-item" id="terminal-Screen-new" data-of="terminal.Screen"><a class="ref-name" href="#terminal-Screen-new">terminal.Screen.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/screen.blood#L146" target="_blank" rel="noopener" title="terminal.Screen.new on GitHub">pkg/terminal/screen.blood ↗</a></div>

```blood sig
pub fn terminal.Screen.new(look: Look, cols: u16, rows: u16) -> Screen
```

<div class="ref-item" id="terminal-Screen-present" data-of="terminal.Screen"><a class="ref-name" href="#terminal-Screen-present">terminal.Screen.present</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/screen.blood#L230" target="_blank" rel="noopener" title="terminal.Screen.present on GitHub">pkg/terminal/screen.blood ↗</a></div>

```blood sig
pub fn terminal.Screen.present(mut u: Screen, rev: u64) -> u64
```

Encodes `u.grid` into `u.out` when stale (revision, look, capability, resize, `dirty`, or
palette/depth invalidation), returning the bytes written (`0` when unchanged).

<div class="ref-item" id="terminal-Screen-read_event" data-of="terminal.Screen"><a class="ref-name" href="#terminal-Screen-read_event">terminal.Screen.read_event</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/screen.blood#L285" target="_blank" rel="noopener" title="terminal.Screen.read_event on GitHub">pkg/terminal/screen.blood ↗</a></div>

```blood sig
pub fn terminal.Screen.read_event(mut u: Screen, input: [u8]) -> Event
```

Same as `Screen.read_event_at` using the monotonic clock (`std.perf.now_ns()`).

<div class="ref-item" id="terminal-Screen-read_event_at" data-of="terminal.Screen"><a class="ref-name" href="#terminal-Screen-read_event_at">terminal.Screen.read_event_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/screen.blood#L265" target="_blank" rel="noopener" title="terminal.Screen.read_event_at on GitHub">pkg/terminal/screen.blood ↗</a></div>

```blood sig
pub fn terminal.Screen.read_event_at(mut u: Screen, input: [u8], now: u64) -> Event
```

The next key, click or report in what has arrived, `input` being the bytes of this read;
`None` when it is used up. Call `keys_from_start` before each read's first call (or
`Screen.keys_from_host` when `input` came from `Host.read`).

What the terminal says about itself is acted on here before the event is returned (a new
size, its colours, what it can do), so an app that ignores those events
still follows the terminal. A sequence cut short by the end of a read waits for its rest,
and is taken as it stands when its deadline passes.

<div class="ref-item" id="terminal-Screen-stale" data-of="terminal.Screen"><a class="ref-name" href="#terminal-Screen-stale">terminal.Screen.stale</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/screen.blood#L179" target="_blank" rel="noopener" title="terminal.Screen.stale on GitHub">pkg/terminal/screen.blood ↗</a></div>

```blood sig
pub fn terminal.Screen.stale(u: Screen, rev: u64) -> bool
```

Whether the frame stamp changed or the screen or encoder needs a repaint.

<div class="ref-item" id="terminal-Screen-wait_deadline" data-of="terminal.Screen"><a class="ref-name" href="#terminal-Screen-wait_deadline">terminal.Screen.wait_deadline</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/screen.blood#L253" target="_blank" rel="noopener" title="terminal.Screen.wait_deadline on GitHub">pkg/terminal/screen.blood ↗</a></div>

```blood sig
pub fn terminal.Screen.wait_deadline(u: Screen, deadline: u64) -> u64
```

Earliest deadline the event loop's poll wait must wake by: the earlier of `deadline`
(`0` = wait forever) and any pending ambiguous-escape, reply, or paste deadline (`u.esc_due`).

</div>

<div class="ref-item" id="terminal-SplitScrollback"><a class="ref-name" href="#terminal-SplitScrollback">terminal.SplitScrollback</a><a class="ref-of" href="#of-terminal-SplitScrollback">9 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/split_scrollback.blood#L22" target="_blank" rel="noopener" title="terminal.SplitScrollback on GitHub">pkg/terminal/split_scrollback.blood ↗</a></div>

```blood sig
pub struct terminal.SplitScrollback { published_rows: u32, tail_column: u32 }
```

Scrollback state for a split footer: `published_rows` counts rows published above the footer,
seeded with the pinned surface rows, and `tail_column` is the occupied cell count on the last
published row (`0` at a line start). The last row wraps only on the next printed cell, not on
an explicit newline or viewport scroll.

- `published_rows: u32`: Rows published into scrollback above the footer, including rows seeded by `reset`.
- `tail_column: u32`: Occupied cells on the last published row, `0` when the tail is at a line start.

<div class="ref-members" id="of-terminal-SplitScrollback">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="terminal-SplitScrollback-new" data-of="terminal.SplitScrollback"><a class="ref-name" href="#terminal-SplitScrollback-new">terminal.SplitScrollback.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/split_scrollback.blood#L30" target="_blank" rel="noopener" title="terminal.SplitScrollback.new on GitHub">pkg/terminal/split_scrollback.blood ↗</a></div>

```blood sig
pub fn terminal.SplitScrollback.new() -> SplitScrollback
```

Returns empty split scrollback state with no published rows and no tail column.

<div class="ref-item" id="terminal-SplitScrollback-note_newline" data-of="terminal.SplitScrollback"><a class="ref-name" href="#terminal-SplitScrollback-note_newline">terminal.SplitScrollback.note_newline</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/split_scrollback.blood#L69" target="_blank" rel="noopener" title="terminal.SplitScrollback.note_newline on GitHub">pkg/terminal/split_scrollback.blood ↗</a></div>

```blood sig
pub fn terminal.SplitScrollback.note_newline(mut s: SplitScrollback)
```

Advances to a new line. Starting from empty first seeds one published row and then adds the new
row, yielding two published rows with a clear tail column. Saturates at `std.u32.MAX`.

<div class="ref-item" id="terminal-SplitScrollback-note_viewport_scroll" data-of="terminal.SplitScrollback"><a class="ref-name" href="#terminal-SplitScrollback-note_viewport_scroll">terminal.SplitScrollback.note_viewport_scroll</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/split_scrollback.blood#L60" target="_blank" rel="noopener" title="terminal.SplitScrollback.note_viewport_scroll on GitHub">pkg/terminal/split_scrollback.blood ↗</a></div>

```blood sig
pub fn terminal.SplitScrollback.note_viewport_scroll(mut s: SplitScrollback, lines: u32)
```

Removes up to `lines` published rows after a viewport scroll and clears the tail column when
no published rows remain.

<div class="ref-item" id="terminal-SplitScrollback-publish_columns" data-of="terminal.SplitScrollback"><a class="ref-name" href="#terminal-SplitScrollback-publish_columns">terminal.SplitScrollback.publish_columns</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/split_scrollback.blood#L131" target="_blank" rel="noopener" title="terminal.SplitScrollback.publish_columns on GitHub">pkg/terminal/split_scrollback.blood ↗</a></div>

```blood sig
pub fn terminal.SplitScrollback.publish_columns(mut s: SplitScrollback, columns: u32, width: u32)
```

Publishes `columns` cells against `width`, wrapping to the next row only when another cell
still needs publishing. Starting from empty seeds `published_rows` from `0` to `1`; if a prior
width shrink left `tail_column >= max(width, 1)`, this performs one non-reflowing entry wrap
before placing the new cells. A zero `width` is treated as `1`, and zero `columns` does
nothing. `published_rows` saturates at `std.u32.MAX`.

<div class="ref-item" id="terminal-SplitScrollback-publish_row" data-of="terminal.SplitScrollback"><a class="ref-name" href="#terminal-SplitScrollback-publish_row">terminal.SplitScrollback.publish_row</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/split_scrollback.blood#L113" target="_blank" rel="noopener" title="terminal.SplitScrollback.publish_row on GitHub">pkg/terminal/split_scrollback.blood ↗</a></div>

```blood sig
pub fn terminal.SplitScrollback.publish_row(mut s: SplitScrollback, columns: u32, width: u32, ending: SplitScrollback.RowEnd)
```

Publishes one row of `columns` cells against `width`, then emits a newline when `ending` is
`.Newline`. `published_rows` saturates at `std.u32.MAX`.

<div class="ref-item" id="terminal-SplitScrollback-publish_snapshot_rows" data-of="terminal.SplitScrollback"><a class="ref-name" href="#terminal-SplitScrollback-publish_snapshot_rows">terminal.SplitScrollback.publish_snapshot_rows</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/split_scrollback.blood#L77" target="_blank" rel="noopener" title="terminal.SplitScrollback.publish_snapshot_rows on GitHub">pkg/terminal/split_scrollback.blood ↗</a></div>

```blood sig
pub fn terminal.SplitScrollback.publish_snapshot_rows(mut s: SplitScrollback, row_count: u32, columns: u32, width: u32, ending: SplitScrollback.RowEnd)
```

Publishes `row_count` snapshot rows of `columns` cells against `width`. Every row except the
last ends in a newline; the last row ends in a newline only when `ending` is `.Newline`. A zero
`row_count` does nothing. `published_rows` saturates at `std.u32.MAX`.

<div class="ref-item" id="terminal-SplitScrollback-render_offset" data-of="terminal.SplitScrollback"><a class="ref-name" href="#terminal-SplitScrollback-render_offset">terminal.SplitScrollback.render_offset</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/split_scrollback.blood#L43" target="_blank" rel="noopener" title="terminal.SplitScrollback.render_offset on GitHub">pkg/terminal/split_scrollback.blood ↗</a></div>

```blood sig
pub fn terminal.SplitScrollback.render_offset(s: SplitScrollback, surface_offset: u32) -> u32
```

Returns the split output offset for `surface_offset`: the lesser of `published_rows` and
`surface_offset` (`0` when `surface_offset` is `0`). A gap created by growth is preserved until
output fills it.

<div class="ref-item" id="terminal-SplitScrollback-render_offset_for_viewport" data-of="terminal.SplitScrollback"><a class="ref-name" href="#terminal-SplitScrollback-render_offset_for_viewport">terminal.SplitScrollback.render_offset_for_viewport</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/split_scrollback.blood#L50" target="_blank" rel="noopener" title="terminal.SplitScrollback.render_offset_for_viewport on GitHub">pkg/terminal/split_scrollback.blood ↗</a></div>

```blood sig
pub fn terminal.SplitScrollback.render_offset_for_viewport(s: SplitScrollback, viewport_height: u32, footer_height: u32) -> u32
```

Returns the split output offset for a terminal of `viewport_height` rows with a footer of
`footer_height` rows. Subtracts `footer_height` from `viewport_height` (saturating at `0`)
before clamping `published_rows`.

<div class="ref-item" id="terminal-SplitScrollback-reset" data-of="terminal.SplitScrollback"><a class="ref-name" href="#terminal-SplitScrollback-reset">terminal.SplitScrollback.reset</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/split_scrollback.blood#L35" target="_blank" rel="noopener" title="terminal.SplitScrollback.reset on GitHub">pkg/terminal/split_scrollback.blood ↗</a></div>

```blood sig
pub fn terminal.SplitScrollback.reset(mut s: SplitScrollback, seed_rows: u32)
```

Resets the state to `seed_rows` published rows and a clear tail column.

</div>

<div class="ref-item" id="terminal-Spot"><a class="ref-name" href="#terminal-Spot">terminal.Spot</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/screen.blood#L528" target="_blank" rel="noopener" title="terminal.Spot on GitHub">pkg/terminal/screen.blood ↗</a></div>

```blood sig
pub struct terminal.Spot { col: u16, row: u16 }
```

A cell the pointer is over.

<div class="ref-item" id="terminal-StepClock"><a class="ref-name" href="#terminal-StepClock">terminal.StepClock</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/host.blood#L1433" target="_blank" rel="noopener" title="terminal.StepClock on GitHub">pkg/terminal/host.blood ↗</a></div>

```blood sig
pub struct terminal.StepClock { on: bool, k: u64, hold: u64, due: u64, mark: u64, fed: u64, told: u64 }
```

Where the step clock stands. `k` frames have run; a driver's wait has `hold` frames left before
the rest of the input is decoded; the waiting `Cmd.After` fires on frame `due`; `mark` is the
driver's last mark; `fed` input bytes have been read, and the last idle report covered `told`.

<div class="ref-item" id="terminal-Style"><a class="ref-name" href="#terminal-Style">terminal.Style</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/cell.blood#L98" target="_blank" rel="noopener" title="terminal.Style on GitHub">pkg/terminal/cell.blood ↗</a></div>

```blood sig
pub struct terminal.Style { fg: Color, bg: Color, attr: Attr }
```

Foreground, background, and attribute bundle passed to drawing operations.

<div class="ref-item" id="terminal-WakeChannel"><a class="ref-name" href="#terminal-WakeChannel">terminal.WakeChannel</a><a class="ref-of" href="#of-terminal-WakeChannel">7 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/wake.blood#L154" target="_blank" rel="noopener" title="terminal.WakeChannel on GitHub">pkg/terminal/wake.blood ↗</a></div>

```blood sig
pub struct terminal.WakeChannel
```

Single-owner wake channel isolated from `SIGWINCH`. Always consume via
`WakeChannel.close(move ch)`.

<div class="ref-members" id="of-terminal-WakeChannel">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="terminal-WakeChannel-close" data-of="terminal.WakeChannel"><a class="ref-name" href="#terminal-WakeChannel-close">terminal.WakeChannel.close</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/wake.blood#L627" target="_blank" rel="noopener" title="terminal.WakeChannel.close on GitHub">pkg/terminal/wake.blood ↗</a></div>

```blood sig
pub fn terminal.WakeChannel.close(move ch: WakeChannel) needs { TermWakeCtlSys, std.os.Libc }
```

Closes the wake channel after waiting for any in-flight `Waker.wake()` calls to finish.

<div class="ref-item" id="terminal-WakeChannel-is_open" data-of="terminal.WakeChannel"><a class="ref-name" href="#terminal-WakeChannel-is_open">terminal.WakeChannel.is_open</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/wake.blood#L486" target="_blank" rel="noopener" title="terminal.WakeChannel.is_open on GitHub">pkg/terminal/wake.blood ↗</a></div>

```blood sig
pub fn terminal.WakeChannel.is_open(ch: WakeChannel) -> bool
```

Whether this channel opened cleanly and has not been closed.

<div class="ref-item" id="terminal-WakeChannel-open" data-of="terminal.WakeChannel"><a class="ref-name" href="#terminal-WakeChannel-open">terminal.WakeChannel.open</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/wake.blood#L470" target="_blank" rel="noopener" title="terminal.WakeChannel.open on GitHub">pkg/terminal/wake.blood ↗</a></div>

```blood sig
pub fn terminal.WakeChannel.open() -> WakeChannel needs { TermWakeCtlSys, std.os.Libc }
```

Opens the process's user-wake channel. Returns an inactive channel (`!is_open()`) if one is
already open (`-EBUSY`) or on unsupported targets (`-ENOSYS` on Wasm).

<div class="ref-item" id="terminal-WakeChannel-status" data-of="terminal.WakeChannel"><a class="ref-name" href="#terminal-WakeChannel-status">terminal.WakeChannel.status</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/wake.blood#L494" target="_blank" rel="noopener" title="terminal.WakeChannel.status on GitHub">pkg/terminal/wake.blood ↗</a></div>

```blood sig
pub fn terminal.WakeChannel.status(ch: WakeChannel) -> i32
```

Zero on open, or `-errno` (for example `-EBUSY` when another channel is already open or
`-ENOSYS` on unsupported targets). Unlike `Host.status()`, which returns `0` or positive
`+errno`, `WakeChannel` consistently reports negative `-errno` across `status`, `wait`, and
`wait_host`.

<div class="ref-item" id="terminal-WakeChannel-wait" data-of="terminal.WakeChannel"><a class="ref-name" href="#terminal-WakeChannel-wait">terminal.WakeChannel.wait</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/wake.blood#L511" target="_blank" rel="noopener" title="terminal.WakeChannel.wait on GitHub">pkg/terminal/wake.blood ↗</a></div>

```blood sig
pub fn terminal.WakeChannel.wait(ch: WakeChannel, fd: i32, extra_fd: i32, ns: i64) -> i32 needs { TermWakeCtlSys, std.os.Libc }
```

Waits up to `ns` nanoseconds (`< 0` forever, `0` poll once) for input on `fd` (pass `-1` to
omit; on Windows only `-1` or console `0` is accepted), `SIGWINCH`, a `Waker.wake()`, or
`extra_fd` (pass `-1` to omit; POSIX-only). When a terminal host owns the active TTY cleanup
slot on POSIX, `SIGWINCH`/`WAIT_RESUMED` are watched only when `fd` or `extra_fd` matches that
terminal, or both are `-1`; use `WakeChannel.wait_host` for an owned `Host`. Retries `-EINTR`
internally against the remaining monotonic deadline. Returns a bitmask of `WAIT_*`, `0` on
timeout, `-EBADF` when closed/unopened, `-ENOSYS` on unsupported targets/descriptors, or
another negative `-errno`.

Each `std.os.target()` check stands in its own `if` so target pruning removes foreign OS externs.

<div class="ref-item" id="terminal-WakeChannel-wait_host" data-of="terminal.WakeChannel"><a class="ref-name" href="#terminal-WakeChannel-wait_host">terminal.WakeChannel.wait_host</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/wake.blood#L535" target="_blank" rel="noopener" title="terminal.WakeChannel.wait_host on GitHub">pkg/terminal/wake.blood ↗</a></div>

```blood sig
pub fn terminal.WakeChannel.wait_host(ch: WakeChannel, mut h: Host, extra_fd: i32, ns: i64) -> i32 needs { TermWakeCtlSys, std.os.Libc }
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

<div class="ref-item" id="terminal-WakeChannel-waker" data-of="terminal.WakeChannel"><a class="ref-name" href="#terminal-WakeChannel-waker">terminal.WakeChannel.waker</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/wake.blood#L497" target="_blank" rel="noopener" title="terminal.WakeChannel.waker on GitHub">pkg/terminal/wake.blood ↗</a></div>

```blood sig
pub fn terminal.WakeChannel.waker(ch: WakeChannel) -> Waker
```

Returns a copyable `Waker` bound to this channel's generation (inert when `!is_open()`).

</div>

<div class="ref-item" id="terminal-Waker"><a class="ref-name" href="#terminal-Waker">terminal.Waker</a><a class="ref-of" href="#of-terminal-Waker">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/wake.blood#L115" target="_blank" rel="noopener" title="terminal.Waker on GitHub">pkg/terminal/wake.blood ↗</a></div>

```blood sig
pub struct terminal.Waker
```

Copyable handle given to background workers to interrupt `WakeChannel.wait` or `WakeChannel.wait_host`.
Bound to a single channel generation; stale or inert handles are no-ops.

<div class="ref-members" id="of-terminal-Waker">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="terminal-Waker-wake" data-of="terminal.Waker"><a class="ref-name" href="#terminal-Waker-wake">terminal.Waker.wake</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/wake.blood#L126" target="_blank" rel="noopener" title="terminal.Waker.wake on GitHub">pkg/terminal/wake.blood ↗</a></div>

```blood sig
pub fn terminal.Waker.wake(w: Waker) -> i32 needs { TermWakeSys }
```

Wakes the matching `WakeChannel.wait` or `WakeChannel.wait_host` (or records one pending wake
for the next wait). Returns 0 on POSIX, Windows, and inert/stale handles; coalesces redundant wakes.

</div>

<div class="ref-item" id="terminal-WinInputBatch"><a class="ref-name" href="#terminal-WinInputBatch">terminal.WinInputBatch</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/win_console.blood#L84" target="_blank" rel="noopener" title="terminal.WinInputBatch on GitHub">pkg/terminal/win_console.blood ↗</a></div>

```blood sig
pub struct terminal.WinInputBatch { items: [std.sys.WinInputRecord; 32] }
```

Contiguous 32-record `INPUT_RECORD` batch (640 bytes, 4-aligned) for stack-allocated
`ReadConsoleInputW` drains with zero heap churn.

<div class="ref-item" id="terminal-WinLockName"><a class="ref-name" href="#terminal-WinLockName">terminal.WinLockName</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/win_console.blood#L76" target="_blank" rel="noopener" title="terminal.WinLockName on GitHub">pkg/terminal/win_console.blood ↗</a></div>

```blood sig
pub struct terminal.WinLockName { bytes: [u8; 40] }
```

NUL-terminated ASCII name buffer for the per-process named event guarding single-owner Windows
console entry (`Local\blood_term_host_<u32 pid>\0`, at most 33 bytes).

<div class="ref-item" id="terminal-Winsize"><a class="ref-name" href="#terminal-Winsize">terminal.Winsize</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/host.blood#L19" target="_blank" rel="noopener" title="terminal.Winsize on GitHub">pkg/terminal/host.blood ↗</a></div>

```blood sig
pub struct terminal.Winsize { ws_row: u16, ws_col: u16, ws_xpixel: u16, ws_ypixel: u16 }
```

Terminal dimensions in cells and pixels (zero where unknown).

<div class="ref-item" id="terminal-WinTestConsole"><a class="ref-name" href="#terminal-WinTestConsole">terminal.WinTestConsole</a><a class="ref-of" href="#of-terminal-WinTestConsole">4 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/win_console.blood#L1172" target="_blank" rel="noopener" title="terminal.WinTestConsole on GitHub">pkg/terminal/win_console.blood ↗</a></div>

```blood sig
pub struct terminal.WinTestConsole
```

<div class="ref-members" id="of-terminal-WinTestConsole">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="terminal-WinTestConsole-close" data-of="terminal.WinTestConsole"><a class="ref-name" href="#terminal-WinTestConsole-close">terminal.WinTestConsole.close</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/win_console.blood#L1278" target="_blank" rel="noopener" title="terminal.WinTestConsole.close on GitHub">pkg/terminal/win_console.blood ↗</a></div>

```blood sig
pub fn terminal.WinTestConsole.close(move tc: WinTestConsole) needs { HostSys }
```

Restores the original `STD_INPUT_HANDLE`, `STD_OUTPUT_HANDLE`, and `STD_ERROR_HANDLE`,
flushes and closes the test handles, and detaches the console if `WinTestConsole.open`
allocated one.

<div class="ref-item" id="terminal-WinTestConsole-input" data-of="terminal.WinTestConsole"><a class="ref-name" href="#terminal-WinTestConsole-input">terminal.WinTestConsole.input</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/win_console.blood#L1271" target="_blank" rel="noopener" title="terminal.WinTestConsole.input on GitHub">pkg/terminal/win_console.blood ↗</a></div>

```blood sig
pub fn terminal.WinTestConsole.input(tc: WinTestConsole) -> WinTestInput
```

Returns a copyable `WinTestInput` handle for injecting console events from worker tasks.

<div class="ref-item" id="terminal-WinTestConsole-is_open" data-of="terminal.WinTestConsole"><a class="ref-name" href="#terminal-WinTestConsole-is_open">terminal.WinTestConsole.is_open</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/win_console.blood#L1266" target="_blank" rel="noopener" title="terminal.WinTestConsole.is_open on GitHub">pkg/terminal/win_console.blood ↗</a></div>

```blood sig
pub fn terminal.WinTestConsole.is_open(tc: WinTestConsole) -> bool
```

Whether this test console opened and bound `STD_INPUT_HANDLE` / `STD_OUTPUT_HANDLE` cleanly.

<div class="ref-item" id="terminal-WinTestConsole-open" data-of="terminal.WinTestConsole"><a class="ref-name" href="#terminal-WinTestConsole-open">terminal.WinTestConsole.open</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/win_console.blood#L1199" target="_blank" rel="noopener" title="terminal.WinTestConsole.open on GitHub">pkg/terminal/win_console.blood ↗</a></div>

```blood sig
pub fn terminal.WinTestConsole.open() -> WinTestConsole needs { HostSys }
```

Opens an isolated off-screen Win32 test console and binds `STD_INPUT_HANDLE` / `STD_OUTPUT_HANDLE`
(also saving `STD_ERROR_HANDLE` because `AllocConsole` may overwrite all three handles).
Returns an inactive handle (`!is_open()`) on non-Windows targets or when console creation fails.

</div>

<div class="ref-item" id="terminal-WinTestInput"><a class="ref-name" href="#terminal-WinTestInput">terminal.WinTestInput</a><a class="ref-of" href="#of-terminal-WinTestInput">3 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/win_console.blood#L1093" target="_blank" rel="noopener" title="terminal.WinTestInput on GitHub">pkg/terminal/win_console.blood ↗</a></div>

```blood sig
pub struct terminal.WinTestInput
```

Copyable handle for injecting synthetic Win32 console input records into an open
`WinTestConsole` from background worker tasks.

<div class="ref-members" id="of-terminal-WinTestInput">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="terminal-WinTestInput-write_ascii" data-of="terminal.WinTestInput"><a class="ref-name" href="#terminal-WinTestInput-write_ascii">terminal.WinTestInput.write_ascii</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/win_console.blood#L1099" target="_blank" rel="noopener" title="terminal.WinTestInput.write_ascii on GitHub">pkg/terminal/win_console.blood ↗</a></div>

```blood sig
pub fn terminal.WinTestInput.write_ascii(inp: WinTestInput, bytes: [u8]) -> bool needs { WinTestConsoleSys }
```

Writes each ASCII byte in `bytes` as a paired key-down + key-up `KEY_EVENT` into the test
console's input buffer. Returns `false` on non-Windows targets or when `inp` is inactive.

<div class="ref-item" id="terminal-WinTestInput-write_key_up" data-of="terminal.WinTestInput"><a class="ref-name" href="#terminal-WinTestInput-write_key_up">terminal.WinTestInput.write_key_up</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/win_console.blood#L1122" target="_blank" rel="noopener" title="terminal.WinTestInput.write_key_up on GitHub">pkg/terminal/win_console.blood ↗</a></div>

```blood sig
pub fn terminal.WinTestInput.write_key_up(inp: WinTestInput) -> bool needs { WinTestConsoleSys }
```

Writes a single key-up `KEY_EVENT` record (ignored by `win_decode_input_records`) into `inp`.

<div class="ref-item" id="terminal-WinTestInput-write_resize" data-of="terminal.WinTestInput"><a class="ref-name" href="#terminal-WinTestInput-write_resize">terminal.WinTestInput.write_resize</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/win_console.blood#L1132" target="_blank" rel="noopener" title="terminal.WinTestInput.write_resize on GitHub">pkg/terminal/win_console.blood ↗</a></div>

```blood sig
pub fn terminal.WinTestInput.write_resize(inp: WinTestInput, cols: i16, rows: i16) -> bool needs { WinTestConsoleSys }
```

Writes a `WINDOW_BUFFER_SIZE_EVENT` record into `inp`.

</div>


## Enums

<div class="ref-item" id="terminal-Border"><a class="ref-name" href="#terminal-Border">terminal.Border</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/cell.blood#L113" target="_blank" rel="noopener" title="terminal.Border on GitHub">pkg/terminal/cell.blood ↗</a></div>

```blood sig
pub enum terminal.Border { Single, Rounded, Double, Thick }
```

Box-drawing line weight and corner style.

<div class="ref-item" id="terminal-ClipboardTarget"><a class="ref-name" href="#terminal-ClipboardTarget">terminal.ClipboardTarget</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/encode.blood#L941" target="_blank" rel="noopener" title="terminal.ClipboardTarget on GitHub">pkg/terminal/encode.blood ↗</a></div>

```blood sig
pub enum terminal.ClipboardTarget { Clipboard, Primary, Secondary, Select }
```

XTerm OSC 52 clipboard selection target and wire letter: `Clipboard` (`'c'`), `Primary` (`'p'`),
`Secondary` (`'q'`), or `Select` (`'s'`).

<div class="ref-item" id="terminal-Color"><a class="ref-name" href="#terminal-Color">terminal.Color</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/cell.blood#L48" target="_blank" rel="noopener" title="terminal.Color on GitHub">pkg/terminal/cell.blood ↗</a></div>

```blood sig
pub enum terminal.Color { Default, Ansi { idx: u8 }, Palette { idx: u8 }, Rgb { r: u8, g: u8, b: u8 } }
```

Terminal cell color: default, 16-color ANSI, 256-color palette, or 24-bit truecolor RGB.

<div class="ref-item" id="terminal-CursorShape"><a class="ref-name" href="#terminal-CursorShape">terminal.CursorShape</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/encode.blood#L233" target="_blank" rel="noopener" title="terminal.CursorShape on GitHub">pkg/terminal/encode.blood ↗</a></div>

```blood sig
pub enum terminal.CursorShape { Default, BlockBlink, Block, UnderlineBlink, Underline, BarBlink, Bar }
```

DECSCUSR cursor shape (`CSI <0..6> SP q`).

<div class="ref-item" id="terminal-Event"><a class="ref-name" href="#terminal-Event">terminal.Event</a><a class="ref-of" href="#of-terminal-Event">3 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/input.blood#L100" target="_blank" rel="noopener" title="terminal.Event on GitHub">pkg/terminal/input.blood ↗</a></div>

```blood sig
pub enum terminal.Event { None, Key { code: u32, mods: u8, kind: u8, key: u32, us_key: std.Option<u32> }, Mouse { kind: u8, button: u8, col: u32, row: u32, mods: u8, sub_x: u8, sub_y: u8 }, Paste { span: std.bytes.Span }, Focus { gained: bool }, Mode { mode: u32, value: u8 }, KittyFlags { flags: u32 }, Background { light: bool, rgb: std.Option<u32> }, Foreground { rgb: u32 }, Palette { slot: u8, rgb: u32 }, Truecolor, TermVersion { kind: Kind, major: u16, minor: u16, patch: u16 }, DeviceAttrs, Unknown { span: std.bytes.Span }, Resize { cols: u32, rows: u32, width: u32, height: u32, inband: bool }, Frames { n: u32, mark: u32 } }
```

One decoded input event. `Paste` and `Unknown` point into the input, so they stay valid until
the caller drops those bytes (`decoder_compact`).

- `None`: Nothing complete yet: read more input (or pass `final = true` when no more is coming), or compact consumed bytes (`decoder_compact` / `compact_input`) and retry when `Decoder.needs_compact` returns `true` (live offsets approaching or past `std.u32.MAX`).
- `Key { code: u32, mods: u8, kind: u8, key: u32, us_key: std.Option<u32> }`: `code` is what the key types, a Unicode scalar (`A` for shift+a), or for a key that types nothing a `KEY_*` code or the key's own scalar (`a` for ctrl+a); with `Decoder.Options.preserve_kitty_code`, Kitty keys keep their raw codepoint in `code` and expose associated text via `Decoder.last_text` (or queued `key == 0` events if a reply splits the text field). `key` is the key itself, unshifted (Kitty's key code: `a` for both a and A, 0 for text with no key), so a release, which types nothing, is matched to its press by `key`. `mods` is `MOD_*` bits (lock keys stripped unless `Decoder.Options.keep_lock_mods` is set); `kind` is `KEY_PRESS`, `KEY_REPEAT` or `KEY_RELEASE` (only the Kitty protocol reports the last two, with its event-type flag). `us_key` is the key at the same place on a US layout, whatever this layout types there (Kitty's base-layout key: `w` for the key that types `,` on Dvorak), when the terminal reports it (`InputForm.us_keys`), else `None`. Match a key by what it types with `Event.types` and by where it is with `Event.at_us_key`. A literal may leave out `key` (0) and `us_key` (`None`), and a mouse literal `sub_x` and `sub_y` (128), so an app's events written before those fields still build.
- `Mouse { kind: u8, button: u8, col: u32, row: u32, mods: u8, sub_x: u8, sub_y: u8 }`: `kind` is `MOUSE_*`; `button` is 0 left, 1 middle, 2 right, 4.. extra buttons (unused for move and wheel); `col` and `row` are 0-based cells; `sub_x` and `sub_y` where in the cell, in 256ths, which the pixel form (DEC mode 1016) gives and the cell form puts at the middle (128), so a canvas of `n` dots a cell takes dot `col * n + sub_x * n / 256` either way.
- `Paste { span: std.bytes.Span }`: Bracketed paste bytes (`CSI 200 ~` .. `CSI 201 ~`). Bounded mode emits one span for the whole paste; with `Decoder.Options.streaming_paste`, emits one or more incremental chunks whose `Decoder.paste_flags` mark the first (`PASTE_START`) and final (`PASTE_END`, on `CSI 201 ~` or `final = true`) chunks. Streaming chunks may be empty and may split a multi-byte UTF-8 scalar. Both `Span.len` and `Span.off` are `u32` (at most `std.u32.MAX`): chunks are capped slightly below `std.u32.MAX` bytes so `Decoder.last_span` can also cover the paste delimiters, and if a live buffer offset approaches or exceeds `std.u32.MAX` decoding returns `Event.None` (even with `final = true`) until the caller compacts (`decoder_compact` / `compact_input`) and retries.
- `Mode { mode: u32, value: u8 }`: A DECRQM reply: DEC private `mode` is 0 unknown, 1 set, 2 reset, 3 always set, 4 always reset.
- `KittyFlags { flags: u32 }`: The Kitty keyboard flags in effect (reply to `CSI ? u`): the protocol is supported.
- `Background { light: bool, rgb: std.Option<u32> }`: The terminal's ground: `rgb` is its colour (the reply to `OSC 11 ; ?`), or `None` when the terminal said only light or dark (`CSI ? 997 ; 1|2 n`, DEC mode 2031).
- `Foreground { rgb: u32 }`: The terminal's default foreground colour (the reply to `OSC 10 ; ?`).
- `Palette { slot: u8, rgb: u32 }`: What palette slot `slot` holds, 24-bit `rgb` (the reply to `OSC 4 ; slot ; ?`).
- `TermVersion { kind: Kind, major: u16, minor: u16, patch: u16 }`: Parsed XTVERSION reply (`DCS >| name version ST`).
- `DeviceAttrs`: A DA1 reply (`CSI ? .. c`): every terminal answers, so it ends a capability probe.
- `Unknown { span: std.bytes.Span }`: A sequence or byte the decoder does not know, skipped whole.
- `Resize { cols: u32, rows: u32, width: u32, height: u32, inband: bool }`: The text area is now `cols` by `rows` cells, `width` by `height` pixels (0 when unknown). `inband` when the terminal reported it in the input stream itself (DEC mode 2048), which puts it in order with the keys around it; else the host read it at the window-size signal.
- `Frames { n: u32, mark: u32 }`: `CSI = n ; mark w`: under the step clock (`host.blood`), run `n` frames before decoding the rest of the input; a nonzero `mark` names the input so far in the next idle report.

<div class="ref-members" id="of-terminal-Event">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="terminal-Event-at_us_key" data-of="terminal.Event"><a class="ref-name" href="#terminal-Event-at_us_key">terminal.Event.at_us_key</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/input/escape.blood#L263" target="_blank" rel="noopener" title="terminal.Event.at_us_key on GitHub">pkg/terminal/input/escape.blood ↗</a></div>

```blood sig
pub fn terminal.Event.at_us_key(ev: Event, at: u32) -> bool
```

Whether `ev` is the key at the place `at` has on a US layout, whatever the active layout types
there (`w` for forward also on Dvorak, where that key types `,`). `at` is the unshifted key:
a small letter, a digit, `;` and so on, or a `KEY_*` code. Where the terminal does not say
where keys are (`InputForm.us_keys` false), the key's own unshifted character stands in.

<div class="ref-item" id="terminal-Event-binding" data-of="terminal.Event"><a class="ref-name" href="#terminal-Event-binding">terminal.Event.binding</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/input/escape.blood#L277" target="_blank" rel="noopener" title="terminal.Event.binding on GitHub">pkg/terminal/input/escape.blood ↗</a></div>

```blood sig
pub fn terminal.Event.binding(ev: Event, binds: Vec<KeyBind>) -> Option<u64>
```

The index of the binding in `binds` that `ev` takes, `None` for none. Bindings by place come
first, and a key one of them takes is never also its character: on Dvorak the key at US `d`
types `e`, so where `d` is bound by place it strafes and never counts as `e`.

<div class="ref-item" id="terminal-Event-types" data-of="terminal.Event"><a class="ref-name" href="#terminal-Event-types">terminal.Event.types</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/input/escape.blood#L250" target="_blank" rel="noopener" title="terminal.Event.types on GitHub">pkg/terminal/input/escape.blood ↗</a></div>

```blood sig
pub fn terminal.Event.types(ev: Event, c: u32) -> bool
```

Whether `ev` is a key that types `c` in the active layout (`q` for quit): a press or repeat
typing it, or the release of the key that does (a release types nothing, so its key, without
shift, is matched). Any modifiers; check `mods` for a chord. With
`Decoder.Options.preserve_kitty_code`, `Event.Key.code` holds the raw Kitty codepoint rather
than associated text, so inspect `Decoder.last_text` (or queued `key == 0` events) for typed text.

</div>

<div class="ref-item" id="terminal-Glyphs"><a class="ref-name" href="#terminal-Glyphs">terminal.Glyphs</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/subcell.blood#L13" target="_blank" rel="noopener" title="terminal.Glyphs on GitHub">pkg/terminal/subcell.blood ↗</a></div>

```blood sig
pub enum terminal.Glyphs { Octant, Block, Ascii }
```

What a terminal can draw below a cell. `BLOOD_TERM_GLYPHS=octant|block|ascii` picks one; without it
a terminal that draws octants itself (Ghostty, libghostty, kitty, WezTerm, by `TERM_PROGRAM`) gets
`Octant`, and every other terminal `Block`.

<div class="ref-item" id="terminal-ImageProtocol"><a class="ref-name" href="#terminal-ImageProtocol">terminal.ImageProtocol</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/color_caps.blood#L45" target="_blank" rel="noopener" title="terminal.ImageProtocol on GitHub">pkg/terminal/color_caps.blood ↗</a></div>

```blood sig
pub enum terminal.ImageProtocol { Auto, Kitty, Sixel, Blocks }
```

Image rendering protocol requested or resolved for the terminal.

<div class="ref-item" id="terminal-InputMode"><a class="ref-name" href="#terminal-InputMode">terminal.InputMode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/input.blood#L165" target="_blank" rel="noopener" title="terminal.InputMode on GitHub">pkg/terminal/input.blood ↗</a></div>

```blood sig
pub enum terminal.InputMode { Key, Paste { body: u64, deadline: u64, seen: u64 }, String { kind: ReplyKind, deadline: u64 }, CsiDrain { deadline: u64 } }
```

<div class="ref-item" id="terminal-KeyBind"><a class="ref-name" href="#terminal-KeyBind">terminal.KeyBind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/input/escape.blood#L272" target="_blank" rel="noopener" title="terminal.KeyBind on GitHub">pkg/terminal/input/escape.blood ↗</a></div>

```blood sig
pub enum terminal.KeyBind { Types { c: u32 }, AtUsKey { at: u32 } }
```

One key binding: by the character a key types (`Event.types`), or by its place on a US layout
(`Event.at_us_key`), for keys that move or look, where the layout should not matter.

<div class="ref-item" id="terminal-Kind"><a class="ref-name" href="#terminal-Kind">terminal.Kind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/color_caps.blood#L9" target="_blank" rel="noopener" title="terminal.Kind on GitHub">pkg/terminal/color_caps.blood ↗</a></div>

```blood sig
pub enum terminal.Kind { Unknown, Ghostty, Libghostty, Kitty, WezTerm, Foot, ITerm2, Tmux, Screen, Zellij, Alacritty, Vte, XTerm, XTermJs, VSCode, WindowsTerminal, AppleTerminal, Konsole, Rxvt }
```

Known terminal emulators and multiplexers classified from XTVERSION or environment variables.

<div class="ref-item" id="terminal-KittyApcReply-Status"><a class="ref-name" href="#terminal-KittyApcReply-Status">terminal.KittyApcReply.Status</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/caps_replies.blood#L7" target="_blank" rel="noopener" title="terminal.KittyApcReply.Status on GitHub">pkg/terminal/caps_replies.blood ↗</a></div>

```blood sig
pub enum terminal.KittyApcReply.Status { Ok, Error }
```

Status carried by a validated Kitty graphics APC reply (`OK` vs structured error).

<div class="ref-item" id="terminal-Mux"><a class="ref-name" href="#terminal-Mux">terminal.Mux</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/color_caps.blood#L33" target="_blank" rel="noopener" title="terminal.Mux on GitHub">pkg/terminal/color_caps.blood ↗</a></div>

```blood sig
pub enum terminal.Mux { None, Tmux, Screen, Zellij }
```

Outer terminal multiplexer wrapping the PTY, used for DCS passthrough and quirk selection.

<div class="ref-item" id="terminal-NotifyProto"><a class="ref-name" href="#terminal-NotifyProto">terminal.NotifyProto</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/color_caps.blood#L37" target="_blank" rel="noopener" title="terminal.NotifyProto on GitHub">pkg/terminal/color_caps.blood ↗</a></div>

```blood sig
pub enum terminal.NotifyProto { None, Osc9, Osc777, Osc99 }
```

Desktop notification wire protocol supported by the terminal.

<div class="ref-item" id="terminal-ProgramResume"><a class="ref-name" href="#terminal-ProgramResume">terminal.ProgramResume</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/encode.blood#L792" target="_blank" rel="noopener" title="terminal.ProgramResume on GitHub">pkg/terminal/encode.blood ↗</a></div>

```blood sig
pub enum terminal.ProgramResume { Clear, Resume { cwd: str, argv: [str] } }
```

Payload for an OSC 7577 program resume report (`write_program_resume_body` /
`write_program_resume`).

<div class="ref-item" id="terminal-ProgramStatus-BlockedKind"><a class="ref-name" href="#terminal-ProgramStatus-BlockedKind">terminal.ProgramStatus.BlockedKind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/encode.blood#L697" target="_blank" rel="noopener" title="terminal.ProgramStatus.BlockedKind on GitHub">pkg/terminal/encode.blood ↗</a></div>

```blood sig
pub enum terminal.ProgramStatus.BlockedKind { Permission, Question, Auth }
```

Closed OSC 7501 `kind` values for `ProgramStatus.State.Blocked`. Wire spellings are
`permission`, `question`, and `auth`.

<div class="ref-item" id="terminal-ProgramStatus-State"><a class="ref-name" href="#terminal-ProgramStatus-State">terminal.ProgramStatus.State</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/encode.blood#L692" target="_blank" rel="noopener" title="terminal.ProgramStatus.State on GitHub">pkg/terminal/encode.blood ↗</a></div>

```blood sig
pub enum terminal.ProgramStatus.State { Idle, Working, Done, Blocked, Error, Clear }
```

Closed OSC 7501 `state` values. Wire spellings are `idle`, `working`, `done`, `blocked`,
`error`, and `clear` (note `vt.ProgramState` decodes `blocked` as `.Waiting` and `error` as
`.Failed`).

<div class="ref-item" id="terminal-ProgressState"><a class="ref-name" href="#terminal-ProgressState">terminal.ProgressState</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/encode.blood#L908" target="_blank" rel="noopener" title="terminal.ProgressState on GitHub">pkg/terminal/encode.blood ↗</a></div>

```blood sig
pub enum terminal.ProgressState { Hidden, Normal { pct: u8 }, Error { pct: u8 }, Indeterminate, Paused { pct: u8 } }
```

OSC 9;4 progress state and percentage (`0..100` on the wire).

<div class="ref-item" id="terminal-RawProtocol"><a class="ref-name" href="#terminal-RawProtocol">terminal.RawProtocol</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/input.blood#L182" target="_blank" rel="noopener" title="terminal.RawProtocol on GitHub">pkg/terminal/input.blood ↗</a></div>

```blood sig
pub enum terminal.RawProtocol { Csi, Ss3, Osc, Dcs, Apc }
```

Escape sequence family that produced the most recently decoded event (`Decoder.last_raw_protocol`).

- `Csi`: Control Sequence Introducer (`ESC [`).
- `Ss3`: Single Shift Three (`ESC O`).
- `Osc`: Operating System Command (`ESC ]`).
- `Dcs`: Device Control String (`ESC P`).
- `Apc`: Application Program Command / Privacy Message / Start of String (`ESC _`, `ESC ^`, `ESC X`).

<div class="ref-item" id="terminal-ResetMode"><a class="ref-name" href="#terminal-ResetMode">terminal.ResetMode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/input.blood#L197" target="_blank" rel="noopener" title="terminal.ResetMode on GitHub">pkg/terminal/input.blood ↗</a></div>

```blood sig
pub enum terminal.ResetMode { ClearAll, KeepPendingReply }
```

How `Decoder.reset` and `InputStream.reset` treat an in-progress terminal reply.

- `ClearAll`: Drop all pending input, including any unfinished control string or overlong CSI drain.
- `KeepPendingReply`: Preserve an unfinished control string (`InputMode.String`) or overlong CSI drain (`InputMode.CsiDrain`) while resetting pending keys, saved prefixes, and active pastes.

<div class="ref-item" id="terminal-SplitScrollback-RowEnd"><a class="ref-name" href="#terminal-SplitScrollback-RowEnd">terminal.SplitScrollback.RowEnd</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/split_scrollback.blood#L10" target="_blank" rel="noopener" title="terminal.SplitScrollback.RowEnd on GitHub">pkg/terminal/split_scrollback.blood ↗</a></div>

```blood sig
pub enum terminal.SplitScrollback.RowEnd { Continue, Newline }
```

Whether a published split-scrollback row terminates with a newline.

- `Continue`: Leave the tail cursor on the current row without emitting a newline.
- `Newline`: Terminate the row with a newline and reset `tail_column` to `0`.

<div class="ref-item" id="terminal-Support"><a class="ref-name" href="#terminal-Support">terminal.Support</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/color_caps.blood#L41" target="_blank" rel="noopener" title="terminal.Support on GitHub">pkg/terminal/color_caps.blood ↗</a></div>

```blood sig
pub enum terminal.Support { Unknown, Supported, Unsupported }
```

Tri-state capability answer from a direct terminal query.

<div class="ref-item" id="terminal-SyncFrame"><a class="ref-name" href="#terminal-SyncFrame">terminal.SyncFrame</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/color_caps.blood#L53" target="_blank" rel="noopener" title="terminal.SyncFrame on GitHub">pkg/terminal/color_caps.blood ↗</a></div>

```blood sig
pub enum terminal.SyncFrame { Plain, Sixel }
```

Frame content hint for `Caps.should_sync_output`; tmux skips DEC 2026 bracketing on Sixel frames.

<div class="ref-item" id="terminal-SyncOutputMode"><a class="ref-name" href="#terminal-SyncOutputMode">terminal.SyncOutputMode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/color_caps.blood#L49" target="_blank" rel="noopener" title="terminal.SyncOutputMode on GitHub">pkg/terminal/color_caps.blood ↗</a></div>

```blood sig
pub enum terminal.SyncOutputMode { Auto, Always, Never }
```

Synchronized output (DEC mode 2026) bracketing policy.


## Services

<div class="ref-item" id="terminal-HostSys"><a class="ref-name" href="#terminal-HostSys">terminal.HostSys</a><a class="ref-of" href="#of-terminal-HostSys">23 operations</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/host.blood#L71" target="_blank" rel="noopener" title="terminal.HostSys on GitHub">pkg/terminal/host.blood ↗</a></div>

```blood sig
pub extern service terminal.HostSys
```

<div class="ref-members" id="of-terminal-HostSys">

<p class="ref-sub">Operations</p>

<div class="ref-item" id="terminal-HostSys-win_alloc_console" data-of="terminal.HostSys"><a class="ref-name" href="#terminal-HostSys-win_alloc_console">terminal.HostSys.win_alloc_console</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/host.blood#L110" target="_blank" rel="noopener" title="terminal.HostSys.win_alloc_console on GitHub">pkg/terminal/host.blood ↗</a></div>

```blood sig
fn terminal.HostSys.win_alloc_console() -> i32
```

<div class="ref-item" id="terminal-HostSys-win_close_handle" data-of="terminal.HostSys"><a class="ref-name" href="#terminal-HostSys-win_close_handle">terminal.HostSys.win_close_handle</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/host.blood#L118" target="_blank" rel="noopener" title="terminal.HostSys.win_close_handle on GitHub">pkg/terminal/host.blood ↗</a></div>

```blood sig
fn terminal.HostSys.win_close_handle(handle: u64) -> i32
```

<div class="ref-item" id="terminal-HostSys-win_create_console_screen_buffer" data-of="terminal.HostSys"><a class="ref-name" href="#terminal-HostSys-win_create_console_screen_buffer">terminal.HostSys.win_create_console_screen_buffer</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/host.blood#L116" target="_blank" rel="noopener" title="terminal.HostSys.win_create_console_screen_buffer on GitHub">pkg/terminal/host.blood ↗</a></div>

```blood sig
fn terminal.HostSys.win_create_console_screen_buffer(desired_access: u32, share_mode: u32, sec_attrs: std.Option<TermWinHandle>, flags: u32, reserved: std.Option<TermWinHandle>) -> u64
```

<div class="ref-item" id="terminal-HostSys-win_create_event_a" data-of="terminal.HostSys"><a class="ref-name" href="#terminal-HostSys-win_create_event_a">terminal.HostSys.win_create_event_a</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/host.blood#L106" target="_blank" rel="noopener" title="terminal.HostSys.win_create_event_a on GitHub">pkg/terminal/host.blood ↗</a></div>

```blood sig
fn terminal.HostSys.win_create_event_a(sec: std.Option<TermWinHandle>, manual_reset: i32, initial_state: i32, mut name: WinLockName) -> u64
```

<div class="ref-item" id="terminal-HostSys-win_create_file_w" data-of="terminal.HostSys"><a class="ref-name" href="#terminal-HostSys-win_create_file_w">terminal.HostSys.win_create_file_w</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/host.blood#L114" target="_blank" rel="noopener" title="terminal.HostSys.win_create_file_w on GitHub">pkg/terminal/host.blood ↗</a></div>

```blood sig
fn terminal.HostSys.win_create_file_w(mut path: WinWideName8, desired_access: u32, share_mode: u32, sec_attrs: std.Option<TermWinHandle>, creation_disp: u32, flags_and_attrs: u32, template_file: u64) -> u64
```

<div class="ref-item" id="terminal-HostSys-win_flush_console_input_buffer" data-of="terminal.HostSys"><a class="ref-name" href="#terminal-HostSys-win_flush_console_input_buffer">terminal.HostSys.win_flush_console_input_buffer</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/host.blood#L98" target="_blank" rel="noopener" title="terminal.HostSys.win_flush_console_input_buffer on GitHub">pkg/terminal/host.blood ↗</a></div>

```blood sig
fn terminal.HostSys.win_flush_console_input_buffer(handle: u64) -> i32
```

<div class="ref-item" id="terminal-HostSys-win_free_console" data-of="terminal.HostSys"><a class="ref-name" href="#terminal-HostSys-win_free_console">terminal.HostSys.win_free_console</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/host.blood#L112" target="_blank" rel="noopener" title="terminal.HostSys.win_free_console on GitHub">pkg/terminal/host.blood ↗</a></div>

```blood sig
fn terminal.HostSys.win_free_console() -> i32
```

<div class="ref-item" id="terminal-HostSys-win_get_console_cp" data-of="terminal.HostSys"><a class="ref-name" href="#terminal-HostSys-win_get_console_cp">terminal.HostSys.win_get_console_cp</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/host.blood#L82" target="_blank" rel="noopener" title="terminal.HostSys.win_get_console_cp on GitHub">pkg/terminal/host.blood ↗</a></div>

```blood sig
fn terminal.HostSys.win_get_console_cp() -> u32
```

<div class="ref-item" id="terminal-HostSys-win_get_console_mode" data-of="terminal.HostSys"><a class="ref-name" href="#terminal-HostSys-win_get_console_mode">terminal.HostSys.win_get_console_mode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/host.blood#L78" target="_blank" rel="noopener" title="terminal.HostSys.win_get_console_mode on GitHub">pkg/terminal/host.blood ↗</a></div>

```blood sig
fn terminal.HostSys.win_get_console_mode(handle: u64, mut mode: u32) -> i32
```

<div class="ref-item" id="terminal-HostSys-win_get_console_output_cp" data-of="terminal.HostSys"><a class="ref-name" href="#terminal-HostSys-win_get_console_output_cp">terminal.HostSys.win_get_console_output_cp</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/host.blood#L86" target="_blank" rel="noopener" title="terminal.HostSys.win_get_console_output_cp on GitHub">pkg/terminal/host.blood ↗</a></div>

```blood sig
fn terminal.HostSys.win_get_console_output_cp() -> u32
```

<div class="ref-item" id="terminal-HostSys-win_get_console_screen_buffer_info" data-of="terminal.HostSys"><a class="ref-name" href="#terminal-HostSys-win_get_console_screen_buffer_info">terminal.HostSys.win_get_console_screen_buffer_info</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/host.blood#L90" target="_blank" rel="noopener" title="terminal.HostSys.win_get_console_screen_buffer_info on GitHub">pkg/terminal/host.blood ↗</a></div>

```blood sig
fn terminal.HostSys.win_get_console_screen_buffer_info(handle: u64, mut info: std.sys.WinConsoleScreenBufferInfo) -> i32
```

<div class="ref-item" id="terminal-HostSys-win_get_current_process_id" data-of="terminal.HostSys"><a class="ref-name" href="#terminal-HostSys-win_get_current_process_id">terminal.HostSys.win_get_current_process_id</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/host.blood#L104" target="_blank" rel="noopener" title="terminal.HostSys.win_get_current_process_id on GitHub">pkg/terminal/host.blood ↗</a></div>

```blood sig
fn terminal.HostSys.win_get_current_process_id() -> u32
```

<div class="ref-item" id="terminal-HostSys-win_get_file_type" data-of="terminal.HostSys"><a class="ref-name" href="#terminal-HostSys-win_get_file_type">terminal.HostSys.win_get_file_type</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/host.blood#L76" target="_blank" rel="noopener" title="terminal.HostSys.win_get_file_type on GitHub">pkg/terminal/host.blood ↗</a></div>

```blood sig
fn terminal.HostSys.win_get_file_type(handle: u64) -> u32
```

<div class="ref-item" id="terminal-HostSys-win_get_last_error" data-of="terminal.HostSys"><a class="ref-name" href="#terminal-HostSys-win_get_last_error">terminal.HostSys.win_get_last_error</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/host.blood#L100" target="_blank" rel="noopener" title="terminal.HostSys.win_get_last_error on GitHub">pkg/terminal/host.blood ↗</a></div>

```blood sig
fn terminal.HostSys.win_get_last_error() -> u32
```

<div class="ref-item" id="terminal-HostSys-win_get_number_of_console_input_events" data-of="terminal.HostSys"><a class="ref-name" href="#terminal-HostSys-win_get_number_of_console_input_events">terminal.HostSys.win_get_number_of_console_input_events</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/host.blood#L94" target="_blank" rel="noopener" title="terminal.HostSys.win_get_number_of_console_input_events on GitHub">pkg/terminal/host.blood ↗</a></div>

```blood sig
fn terminal.HostSys.win_get_number_of_console_input_events(handle: u64, mut count: u32) -> i32
```

<div class="ref-item" id="terminal-HostSys-win_get_std_handle" data-of="terminal.HostSys"><a class="ref-name" href="#terminal-HostSys-win_get_std_handle">terminal.HostSys.win_get_std_handle</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/host.blood#L74" target="_blank" rel="noopener" title="terminal.HostSys.win_get_std_handle on GitHub">pkg/terminal/host.blood ↗</a></div>

```blood sig
fn terminal.HostSys.win_get_std_handle(std_handle: i32) -> std.Option<TermWinHandle>
```

Windows console ops (`kernel32.dll`), infallible (`GetLastError` translates on failure).

<div class="ref-item" id="terminal-HostSys-win_read_console_input_w" data-of="terminal.HostSys"><a class="ref-name" href="#terminal-HostSys-win_read_console_input_w">terminal.HostSys.win_read_console_input_w</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/host.blood#L96" target="_blank" rel="noopener" title="terminal.HostSys.win_read_console_input_w on GitHub">pkg/terminal/host.blood ↗</a></div>

```blood sig
fn terminal.HostSys.win_read_console_input_w(handle: u64, mut buf: WinInputBatch, len: u32, mut read: u32) -> i32
```

<div class="ref-item" id="terminal-HostSys-win_set_console_cp" data-of="terminal.HostSys"><a class="ref-name" href="#terminal-HostSys-win_set_console_cp">terminal.HostSys.win_set_console_cp</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/host.blood#L84" target="_blank" rel="noopener" title="terminal.HostSys.win_set_console_cp on GitHub">pkg/terminal/host.blood ↗</a></div>

```blood sig
fn terminal.HostSys.win_set_console_cp(cp: u32) -> i32
```

<div class="ref-item" id="terminal-HostSys-win_set_console_mode" data-of="terminal.HostSys"><a class="ref-name" href="#terminal-HostSys-win_set_console_mode">terminal.HostSys.win_set_console_mode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/host.blood#L80" target="_blank" rel="noopener" title="terminal.HostSys.win_set_console_mode on GitHub">pkg/terminal/host.blood ↗</a></div>

```blood sig
fn terminal.HostSys.win_set_console_mode(handle: u64, mode: u32) -> i32
```

<div class="ref-item" id="terminal-HostSys-win_set_console_output_cp" data-of="terminal.HostSys"><a class="ref-name" href="#terminal-HostSys-win_set_console_output_cp">terminal.HostSys.win_set_console_output_cp</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/host.blood#L88" target="_blank" rel="noopener" title="terminal.HostSys.win_set_console_output_cp on GitHub">pkg/terminal/host.blood ↗</a></div>

```blood sig
fn terminal.HostSys.win_set_console_output_cp(cp: u32) -> i32
```

<div class="ref-item" id="terminal-HostSys-win_set_last_error" data-of="terminal.HostSys"><a class="ref-name" href="#terminal-HostSys-win_set_last_error">terminal.HostSys.win_set_last_error</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/host.blood#L102" target="_blank" rel="noopener" title="terminal.HostSys.win_set_last_error on GitHub">pkg/terminal/host.blood ↗</a></div>

```blood sig
fn terminal.HostSys.win_set_last_error(code: u32)
```

<div class="ref-item" id="terminal-HostSys-win_set_std_handle" data-of="terminal.HostSys"><a class="ref-name" href="#terminal-HostSys-win_set_std_handle">terminal.HostSys.win_set_std_handle</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/host.blood#L108" target="_blank" rel="noopener" title="terminal.HostSys.win_set_std_handle on GitHub">pkg/terminal/host.blood ↗</a></div>

```blood sig
fn terminal.HostSys.win_set_std_handle(std_handle: i32, handle: std.Option<TermWinHandle>) -> i32
```

<div class="ref-item" id="terminal-HostSys-win_wait_for_single_object" data-of="terminal.HostSys"><a class="ref-name" href="#terminal-HostSys-win_wait_for_single_object">terminal.HostSys.win_wait_for_single_object</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/host.blood#L92" target="_blank" rel="noopener" title="terminal.HostSys.win_wait_for_single_object on GitHub">pkg/terminal/host.blood ↗</a></div>

```blood sig
fn terminal.HostSys.win_wait_for_single_object(handle: u64, timeout_ms: u32) -> u32
```

</div>

<div class="ref-item" id="terminal-TermWakeCtlSys"><a class="ref-name" href="#terminal-TermWakeCtlSys">terminal.TermWakeCtlSys</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/wake.blood#L64" target="_blank" rel="noopener" title="terminal.TermWakeCtlSys on GitHub">pkg/terminal/wake.blood ↗</a></div>

```blood sig
pub extern service terminal.TermWakeCtlSys
```

UI-thread owner capability token for the user-wake channel (POSIX wait/open/close live in
`std.os.term_*`; Windows binds the `kernel32` event and console-wait primitives here).

<div class="ref-item" id="terminal-TermWakeSys"><a class="ref-name" href="#terminal-TermWakeSys">terminal.TermWakeSys</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/wake.blood#L53" target="_blank" rel="noopener" title="terminal.TermWakeSys on GitHub">pkg/terminal/wake.blood ↗</a></div>

```blood sig
pub shareable extern service terminal.TermWakeSys
```

Thread-safe, lock-free, 1-bit coalesced wake operation (`blood_term_wake` in
`std/rt/term_exit/host.blood` on POSIX; `SetEvent` behind a generation-checked `std.hot` slot
on Windows). Because `TermWakeSys` is a non-`std` `extern service`, holding it grants `0`
ambient capabilities under Law S1 (no escalation to `std.os.Libc` or `std.sys.Poll.Live`), and
providing it outside a root costs `Cap.Ffi | Cap.Unsafe` (so `std.os.Libc` holders cannot
conjure `TermWakeSys`). Every op is `priv` so callers outside this package route through
`Waker.wake` (keeping `blood_term_wake` rooted and blocking raw-`u64` calls).

<div class="ref-item" id="terminal-WinTestConsoleSys"><a class="ref-name" href="#terminal-WinTestConsoleSys">terminal.WinTestConsoleSys</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/win_console.blood#L1085" target="_blank" rel="noopener" title="terminal.WinTestConsoleSys on GitHub">pkg/terminal/win_console.blood ↗</a></div>

```blood sig
pub shareable extern service terminal.WinTestConsoleSys
```

Shareable console-input injection service for `WinTestInput` so background worker tasks in
Windows host and `tui.run` integration tests can synthesize `INPUT_RECORD` events without
holding non-shareable `HostSys` or widening `TermWakeSys`.


## Functions

<div class="ref-item" id="terminal-ansi"><a class="ref-name" href="#terminal-ansi">terminal.ansi</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/cell.blood#L187" target="_blank" rel="noopener" title="terminal.ansi on GitHub">pkg/terminal/cell.blood ↗</a></div>

```blood sig
pub fn terminal.ansi(idx: u8) -> Color
```

<div class="ref-item" id="terminal-ascii_dots_char"><a class="ref-name" href="#terminal-ascii_dots_char">terminal.ascii_dots_char</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/subcell.blood#L91" target="_blank" rel="noopener" title="terminal.ascii_dots_char on GitHub">pkg/terminal/subcell.blood ↗</a></div>

```blood sig
pub fn terminal.ascii_dots_char(mask: u8) -> u32
```

`mask` in one ASCII character: `#` nearly full, `:` ink above and below, `'` above only,
`.` below only, space for none.

<div class="ref-item" id="terminal-attr_has"><a class="ref-name" href="#terminal-attr_has">terminal.attr_has</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/cell.blood#L234" target="_blank" rel="noopener" title="terminal.attr_has on GitHub">pkg/terminal/cell.blood ↗</a></div>

```blood sig
pub fn terminal.attr_has(a: Attr, flag: Attr) -> bool
```

<div class="ref-item" id="terminal-attr_with"><a class="ref-name" href="#terminal-attr_with">terminal.attr_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/cell.blood#L232" target="_blank" rel="noopener" title="terminal.attr_with on GitHub">pkg/terminal/cell.blood ↗</a></div>

```blood sig
pub fn terminal.attr_with(a: Attr, flag: Attr) -> Attr
```

<div class="ref-item" id="terminal-attr_without"><a class="ref-name" href="#terminal-attr_without">terminal.attr_without</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/cell.blood#L233" target="_blank" rel="noopener" title="terminal.attr_without on GitHub">pkg/terminal/cell.blood ↗</a></div>

```blood sig
pub fn terminal.attr_without(a: Attr, flag: Attr) -> Attr
```

<div class="ref-item" id="terminal-blank_cell"><a class="ref-name" href="#terminal-blank_cell">terminal.blank_cell</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/cell.blood#L270" target="_blank" rel="noopener" title="terminal.blank_cell on GitHub">pkg/terminal/cell.blood ↗</a></div>

```blood sig
pub fn terminal.blank_cell() -> Cell
```

<div class="ref-item" id="terminal-blend_rect"><a class="ref-name" href="#terminal-blend_rect">terminal.blend_rect</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/draw.blood#L977" target="_blank" rel="noopener" title="terminal.blend_rect on GitHub">pkg/terminal/draw.blood ↗</a></div>

```blood sig
pub fn terminal.blend_rect(mut g: Grid, area: ui.tokens.Area, rgb24: u32, alpha: u8, backdrop_rgb24: u32)
```

Source-over alpha-blends `rgb24` (`0x00RRGGBB`) at `alpha` (`0..=255`) over `area`, clipped to
`g.clip` and the grid bounds, keeping existing glyphs intact (use `clear_rect` for an opaque
space fill). Both `rgb24` and `backdrop_rgb24` are packed `0x00RRGGBB` values (upper 8 bits are
masked off). `alpha == 0` is a no-op. For non-RGB cells with `alpha < 255`, ANSI and 256-color
palette entries resolve their low byte through the standard 256-color table (matching
`unpack_color` and the encoder) and blend to RGB; a canonical default foreground (`raw == 0`)
stays default and gains `ATTR_DIM` because the terminal's default foreground RGB is unknown,
including under `ATTR_REVERSE` where a default foreground renders as the background (when both
lanes are default under `ATTR_REVERSE`, both stay default with `ATTR_DIM`); otherwise a
canonical default background blends against `backdrop_rgb24`; any other non-RGB color tag stays
unchanged. At `alpha == 255`, both lanes become `rgb24` (as RGB) except placeholder
foregrounds. Wide glyphs straddling either clipped horizontal edge are skipped without mutating
cells outside the clipped region; enclosed wide glyphs share their blended color lane and
`ATTR_DIM` with trailing continuations. Valid width-1 Kitty Unicode placeholder cells
(`is_kitty_placeholder`) keep their foreground image ID and never gain `ATTR_DIM`.

<div class="ref-item" id="terminal-border_glyphs"><a class="ref-name" href="#terminal-border_glyphs">terminal.border_glyphs</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/cell.blood#L301" target="_blank" rel="noopener" title="terminal.border_glyphs on GitHub">pkg/terminal/cell.blood ↗</a></div>

```blood sig
pub fn terminal.border_glyphs(b: Border) -> BorderGlyphs
```

Unicode box-drawing code points for `Single`, `Rounded`, `Double`, and `Thick` borders.

<div class="ref-item" id="terminal-braille_char"><a class="ref-name" href="#terminal-braille_char">terminal.braille_char</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/subcell.blood#L61" target="_blank" rel="noopener" title="terminal.braille_char on GitHub">pkg/terminal/subcell.blood ↗</a></div>

```blood sig
pub fn terminal.braille_char(mask: u8) -> u32
```

The braille cell (U+2800..U+28FF) whose dots are `mask`.
Braille numbers its dots down the left column (0,1,2 -> bits 0,2,4), then the right
(3,4,5 -> bits 1,3,5), then the bottom row (6,7 -> bits 6,7).

<div class="ref-item" id="terminal-braille_mask"><a class="ref-name" href="#terminal-braille_mask">terminal.braille_mask</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/subcell.blood#L68" target="_blank" rel="noopener" title="terminal.braille_mask on GitHub">pkg/terminal/subcell.blood ↗</a></div>

```blood sig
pub fn terminal.braille_mask(scalar: u32) -> Option<u8>
```

The mask of braille cell `scalar`, or `None` outside U+2800..U+28FF.

<div class="ref-item" id="terminal-caps_for"><a class="ref-name" href="#terminal-caps_for">terminal.caps_for</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/color_caps.blood#L976" target="_blank" rel="noopener" title="terminal.caps_for on GitHub">pkg/terminal/color_caps.blood ↗</a></div>

```blood sig
pub fn terminal.caps_for(term_name: str, colorterm: str, glyph: Option<str>, program: Option<str>) -> Caps
```

<div class="ref-item" id="terminal-caps_for_env"><a class="ref-name" href="#terminal-caps_for_env">terminal.caps_for_env</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/color_caps.blood#L981" target="_blank" rel="noopener" title="terminal.caps_for_env on GitHub">pkg/terminal/color_caps.blood ↗</a></div>

```blood sig
pub fn terminal.caps_for_env(term_name: str, colorterm: str, glyph: Option<str>, program: Option<str>, no_color: bool) -> Caps
```

Terminal capabilities from environment values plus whether `NO_COLOR` disables colour.

<div class="ref-item" id="terminal-caps_from_env"><a class="ref-name" href="#terminal-caps_from_env">terminal.caps_from_env</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/color_caps.blood#L1024" target="_blank" rel="noopener" title="terminal.caps_from_env on GitHub">pkg/terminal/color_caps.blood ↗</a></div>

```blood sig
pub fn terminal.caps_from_env() -> Caps needs { std.sys.Env }
```

Terminal capabilities read from the shell environment (`NO_COLOR` non-empty selects
`std.sys.ColorDepth.Mono`). Under SSH/mosh (`remote = true`), inherited local terminal identity is
isolated while preserving explicit Blood user overrides (`BLOOD_TERM_GLYPHS`, `BLOOD_TERM_*`,
`OPENTUI_FORCE_*`, `FORCE_HYPERLINK`). Use `caps_from_remote_env()` for strict OpenTUI
`forwardEnvKeys` isolation (which also drops `BLOOD_TERM_GLYPHS` and `ZELLIJ*`).

<div class="ref-item" id="terminal-caps_from_remote_env"><a class="ref-name" href="#terminal-caps_from_remote_env">terminal.caps_from_remote_env</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/color_caps.blood#L1091" target="_blank" rel="noopener" title="terminal.caps_from_remote_env on GitHub">pkg/terminal/color_caps.blood ↗</a></div>

```blood sig
pub fn terminal.caps_from_remote_env() -> Caps needs { std.sys.Env }
```

Terminal capabilities for an isolated remote session read from the process environment,
applying the same remote-forwardable subset as `caps_from_remote_env_snapshot`.

<div class="ref-item" id="terminal-caps_from_remote_env_snapshot"><a class="ref-name" href="#terminal-caps_from_remote_env_snapshot">terminal.caps_from_remote_env_snapshot</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/color_caps.blood#L1070" target="_blank" rel="noopener" title="terminal.caps_from_remote_env_snapshot on GitHub">pkg/terminal/color_caps.blood ↗</a></div>

```blood sig
pub fn terminal.caps_from_remote_env_snapshot(env: Env) -> Caps
```

Terminal capabilities for an isolated remote session resolved from an explicit `Env` snapshot.
Keeps only the remote-forwardable keys (colour depth, GNU Screen detection, `has_tmux` so
`TERM=screen*` inside remote tmux is not misclassified as GNU Screen while awaiting XTVERSION,
and application overrides) and drops local terminal identity (`BLOOD_TERM_GLYPHS`, `ZELLIJ*`,
`TERM_PROGRAM`, `TERM_FEATURES`, `VTE_VERSION`, `WT_SESSION`, and emulator markers).

<div class="ref-item" id="terminal-caps_from_term_env"><a class="ref-name" href="#terminal-caps_from_term_env">terminal.caps_from_term_env</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/color_caps.blood#L733" target="_blank" rel="noopener" title="terminal.caps_from_term_env on GitHub">pkg/terminal/color_caps.blood ↗</a></div>

```blood sig
pub fn terminal.caps_from_term_env(env: Env) -> Caps
```

Terminal capabilities resolved from an explicit `Env` snapshot, applying terminal- and
multiplexer-specific quirks (GNU screen 256-color cap, SSH/mosh identity isolation, tmux/Zellij
precedence, VS Code Kitty disable, and initial `WidthMethod`).

<div class="ref-item" id="terminal-cell"><a class="ref-name" href="#terminal-cell">terminal.cell</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/grid.blood#L519" target="_blank" rel="noopener" title="terminal.cell on GitHub">pkg/terminal/grid.blood ↗</a></div>

```blood sig
pub fn terminal.cell(g: Grid, col: u64, row: u64) -> Cell requires col < g.cols && row < g.rows
```

<div class="ref-item" id="terminal-cell_link"><a class="ref-name" href="#terminal-cell_link">terminal.cell_link</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/grid.blood#L595" target="_blank" rel="noopener" title="terminal.cell_link on GitHub">pkg/terminal/grid.blood ↗</a></div>

```blood sig
pub fn terminal.cell_link(a: u64) -> u64
```

The link of cell lane `a`: its slot in `Grid.links`, or 0.

<div class="ref-item" id="terminal-cell_style"><a class="ref-name" href="#terminal-cell_style">terminal.cell_style</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/grid.blood#L533" target="_blank" rel="noopener" title="terminal.cell_style on GitHub">pkg/terminal/grid.blood ↗</a></div>

```blood sig
pub fn terminal.cell_style(g: Grid, col: u64, row: u64) -> Style requires col < g.cols && row < g.rows
```

<div class="ref-item" id="terminal-cell_text"><a class="ref-name" href="#terminal-cell_text">terminal.cell_text</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/grid.blood#L543" target="_blank" rel="noopener" title="terminal.cell_text on GitHub">pkg/terminal/grid.blood ↗</a></div>

```blood sig
pub fn terminal.cell_text(g: Grid, col: u64, row: u64) -> str requires col < g.cols && row < g.rows
```

Owned `str` for the grapheme at `(col, row)` in `next`; `""` on `width == 0` continuation cells,
and `"?"` for a stale pooled glyph index past `pool_len(g.pool)` (matching `write_cell_utf8`).

<div class="ref-item" id="terminal-cell_width"><a class="ref-name" href="#terminal-cell_width">terminal.cell_width</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/grid.blood#L529" target="_blank" rel="noopener" title="terminal.cell_width on GitHub">pkg/terminal/grid.blood ↗</a></div>

```blood sig
pub fn terminal.cell_width(g: Grid, col: u64, row: u64) -> u8 requires col < g.cols && row < g.rows
```

<div class="ref-item" id="terminal-clear"><a class="ref-name" href="#terminal-clear">terminal.clear</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/grid.blood#L199" target="_blank" rel="noopener" title="terminal.clear on GitHub">pkg/terminal/grid.blood ↗</a></div>

```blood sig
pub fn terminal.clear(mut g: Grid)
```

Reset the scissor and clear only rows marked since the previous clear. Raw lane
readers must see blanks immediately; no cell of an untouched row is visited.

Inside the plain block: one slice pair a row: the loop has no bounds checks and
vectorizes, where `buf.get` and `buf.set` cost a call a cell.

<div class="ref-item" id="terminal-clear_rect"><a class="ref-name" href="#terminal-clear_rect">terminal.clear_rect</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/draw.blood#L624" target="_blank" rel="noopener" title="terminal.clear_rect on GitHub">pkg/terminal/draw.blood ↗</a></div>

```blood sig
pub fn terminal.clear_rect(mut g: Grid, r: ui.tokens.Area, style: Style)
```

<div class="ref-item" id="terminal-clip_rect"><a class="ref-name" href="#terminal-clip_rect">terminal.clip_rect</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/grid.blood#L483" target="_blank" rel="noopener" title="terminal.clip_rect on GitHub">pkg/terminal/grid.blood ↗</a></div>

```blood sig
pub fn terminal.clip_rect(g: Grid) -> ui.tokens.Area
```

<div class="ref-item" id="terminal-clip_seq"><a class="ref-name" href="#terminal-clip_seq">terminal.clip_seq</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/host.blood#L1349" target="_blank" rel="noopener" title="terminal.clip_seq on GitHub">pkg/terminal/host.blood ↗</a></div>

```blood sig
pub fn terminal.clip_seq(text: str) -> str
```

`ESC ] 52 ; c ; <base64 of text> BEL`: the sequence that puts `text` on the terminal's
clipboard without multiplexer passthrough.

<div class="ref-item" id="terminal-clip_seq_for"><a class="ref-name" href="#terminal-clip_seq_for">terminal.clip_seq_for</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/host.blood#L1338" target="_blank" rel="noopener" title="terminal.clip_seq_for on GitHub">pkg/terminal/host.blood ↗</a></div>

```blood sig
pub fn terminal.clip_seq_for(text: str, mux: Mux) -> str
```

`ESC ] 52 ; c ; <base64 of text> BEL` wrapped for `mux` passthrough (tmux doubled-ESC DCS or
GNU screen 252-byte chunked DCS). Returns `""` when `text.len() > CLIPBOARD_MAX_BYTES`.

<div class="ref-item" id="terminal-clipboard_sequence_size"><a class="ref-name" href="#terminal-clipboard_sequence_size">terminal.clipboard_sequence_size</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/encode.blood#L988" target="_blank" rel="noopener" title="terminal.clipboard_sequence_size on GitHub">pkg/terminal/encode.blood ↗</a></div>

```blood sig
pub fn terminal.clipboard_sequence_size(payload_len: u64, mux: Mux) -> Option<u64>
```

Exact OSC 52 write sequence size for raw payload bytes `payload_len`, wrapped for `mux`.
Every `ClipboardTarget` emits a single non-ESC wire letter, so the size depends only on
`payload_len` and `mux`. Accepts raw payloads up to `u32.MAX` bytes so low-level wire callers
can size arbitrarily large OSC 52 sequences (`clip_seq_for` enforces the tighter
`CLIPBOARD_MAX_BYTES` 16 MiB host cap); returns `None` above `u32.MAX`.

<div class="ref-item" id="terminal-commit"><a class="ref-name" href="#terminal-commit">terminal.commit</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/grid.blood#L384" target="_blank" rel="noopener" title="terminal.commit on GitHub">pkg/terminal/grid.blood ↗</a></div>

```blood sig
pub fn terminal.commit(mut g: Grid)
```

Copies every damaged row from `next` into `front` and clears `row_damage`.

<div class="ref-item" id="terminal-commit_row"><a class="ref-name" href="#terminal-commit_row">terminal.commit_row</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/grid.blood#L346" target="_blank" rel="noopener" title="terminal.commit_row on GitHub">pkg/terminal/grid.blood ↗</a></div>

```blood sig
pub fn terminal.commit_row(mut g: Grid, row: u64)
```

Copies row `row` from `next` into `front` and clears `row`'s damage bit.

<div class="ref-item" id="terminal-compact_input"><a class="ref-name" href="#terminal-compact_input">terminal.compact_input</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/input/stream.blood#L1369" target="_blank" rel="noopener" title="terminal.compact_input on GitHub">pkg/terminal/input/stream.blood ↗</a></div>

```blood sig
pub fn terminal.compact_input(mut s: InputStream, mut buf: std.bytes.Bytes)
```

<div class="ref-item" id="terminal-compact_pool"><a class="ref-name" href="#terminal-compact_pool">terminal.compact_pool</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/grid.blood#L1035" target="_blank" rel="noopener" title="terminal.compact_pool on GitHub">pkg/terminal/grid.blood ↗</a></div>

```blood sig
pub fn terminal.compact_pool(mut g: Grid)
```

Compacts `g.pool` to only the multi-scalar graphemes still referenced by `next_a` or `front_a`,
rewriting their pooled indices in place and replacing any stale pooled indices (`>= pool_len`)
with 1-column `?` (blanking trailing continuations of wide stale heads and refreshing
`front_hashes` when `front` changed) so later interns cannot alias them. Never called
automatically inside frame drawing.

<div class="ref-item" id="terminal-damaged_row_count"><a class="ref-name" href="#terminal-damaged_row_count">terminal.damaged_row_count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/grid.blood#L170" target="_blank" rel="noopener" title="terminal.damaged_row_count on GitHub">pkg/terminal/grid.blood ↗</a></div>

```blood sig
pub fn terminal.damaged_row_count(g: Grid) -> u64
```

<div class="ref-item" id="terminal-decode"><a class="ref-name" href="#terminal-decode">terminal.decode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/input/stream.blood#L1339" target="_blank" rel="noopener" title="terminal.decode on GitHub">pkg/terminal/input/stream.blood ↗</a></div>

```blood sig
pub fn terminal.decode(mut s: InputStream, bytes: [u8], now: u64) -> Event
```

Decodes the next event from raw terminal `bytes` at monotonic `now`. For a chunk where
`Host.last_read_was_report` is `true`, call `decode_host_report` while draining that
chunk (before appending any subsequent raw bytes).

<div class="ref-item" id="terminal-decode_host_report"><a class="ref-name" href="#terminal-decode_host_report">terminal.decode_host_report</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/input/stream.blood#L1349" target="_blank" rel="noopener" title="terminal.decode_host_report on GitHub">pkg/terminal/input/stream.blood ↗</a></div>

```blood sig
pub fn terminal.decode_host_report(mut s: InputStream, bytes: [u8], now: u64) -> Event
```

Same as `decode` when the newly appended bytes in `bytes` begin with a host-synthesized
resize or resume report (`Host.last_read_was_report` returned `true`), flushing any open
control string, bounded bracketed paste, CSI drain, or incomplete escape prefix before it
despite Host/decoder clock skew. An open streaming paste (`Decoder.Options.streaming_paste`) is
preserved: the trusted report is delivered out of band while keeping any held partial
`CSI 201 ~` prefix live in `bytes` until resolved.

<div class="ref-item" id="terminal-decoder"><a class="ref-name" href="#terminal-decoder">terminal.decoder</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/input.blood#L350" target="_blank" rel="noopener" title="terminal.decoder on GitHub">pkg/terminal/input.blood ↗</a></div>

```blood sig
pub fn terminal.decoder() -> Decoder
```

A fresh decoder with default options.

<div class="ref-item" id="terminal-decoder_compact"><a class="ref-name" href="#terminal-decoder_compact">terminal.decoder_compact</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/input.blood#L421" target="_blank" rel="noopener" title="terminal.decoder_compact on GitHub">pkg/terminal/input.blood ↗</a></div>

```blood sig
pub fn terminal.decoder_compact(mut d: Decoder, mut buf: std.bytes.Bytes)
```

Drops the bytes the decoder has read from `buf` and rebases it to the start.
Invalidates `last_span` and `last_text` when compaction drops their bytes, and packs held
streaming-paste terminator fragments together to reclaim already-delivered host report gaps.

<div class="ref-item" id="terminal-decoder_deadline"><a class="ref-name" href="#terminal-decoder_deadline">terminal.decoder_deadline</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/input/stream.blood#L858" target="_blank" rel="noopener" title="terminal.decoder_deadline on GitHub">pkg/terminal/input/stream.blood ↗</a></div>

```blood sig
pub fn terminal.decoder_deadline(d: Decoder, len: u64, final: bool, now: u64) -> u64
```

The single wakeup the decoder needs. Standalone partial key ambiguity restarts on input at
`now + max(options.esc_timeout_ns, 1)`. When an incomplete key prefix waits on a trailing `ESC`
sequence (an unheld short prefix, or a held prefix before a non-CSI or 1-2 byte trailing
sequence), one anchored `options.esc_timeout_ns` (clamped >= 1 ns) grace deadline is returned
instead of restarting on appended bytes (unless raised by a caller-extended stream deadline
such as `Host.sync_input_deadline`). A committed reply's or held UTF-8/CSI/recovered-SGR
prefix's absolute expiry never moves. Paste payload has no ESC timeout, and an idle post-timeout
`ESC` recovery window returns `0`.

<div class="ref-item" id="terminal-decoder_expire"><a class="ref-name" href="#terminal-decoder_expire">terminal.decoder_expire</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/input/stream.blood#L572" target="_blank" rel="noopener" title="terminal.decoder_expire on GitHub">pkg/terminal/input/stream.blood ↗</a></div>

```blood sig
pub fn terminal.decoder_expire(mut d: Decoder, now: u64)
```

Expires any active `InputMode.String`, `InputMode.Paste`, or `InputMode.CsiDrain` whose nonzero
`deadline <= now` by discarding bytes already scanned (`d.scan` or `seen`, never bytes from a
later read) and returning to `InputMode.Key`. Streaming pastes (`deadline == 0`) never expire,
and an `InputMode.String` with an already-latched terminator (`string_ready`) is not expired
until decoded.

<div class="ref-item" id="terminal-default_style"><a class="ref-name" href="#terminal-default_style">terminal.default_style</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/cell.blood#L236" target="_blank" rel="noopener" title="terminal.default_style on GitHub">pkg/terminal/cell.blood ↗</a></div>

```blood sig
pub fn terminal.default_style() -> Style
```

<div class="ref-item" id="terminal-diff"><a class="ref-name" href="#terminal-diff">terminal.diff</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/encode.blood#L1778" target="_blank" rel="noopener" title="terminal.diff on GitHub">pkg/terminal/encode.blood ↗</a></div>

```blood sig
pub fn terminal.diff(mut g: Grid, mut e: Encoder, mut out: std.bytes.Bytes) -> u64
```

Appends the bytes that bring the terminal from `front` to `next` (plus the cursor), then
commits `next` into `front`. A frame that scrolls or writes a cell is bracketed in DEC mode
2026 when `e.sync`; one that only closes a lingering OSC 8 link or updates the cursor is not,
and one that changes
nothing appends nothing. Returns the number of bytes appended.

At `let changed: u64 = settle_damage(mut g);`: Rows cleared and painted again the same are
dropped here, once, so a frame that repaints everything and changes nothing reads each row
once and does nothing more.

<div class="ref-item" id="terminal-dots_char"><a class="ref-name" href="#terminal-dots_char">terminal.dots_char</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/subcell.blood#L106" target="_blank" rel="noopener" title="terminal.dots_char on GitHub">pkg/terminal/subcell.blood ↗</a></div>

```blood sig
pub fn terminal.dots_char(glyphs: Glyphs, mask: u8, braille: bool) -> u32
```

The scalar a 2 x 4 `mask` draws as in `glyphs`, with braille or octants at full fidelity.

<div class="ref-item" id="terminal-draw_box"><a class="ref-name" href="#terminal-draw_box">terminal.draw_box</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/draw.blood#L645" target="_blank" rel="noopener" title="terminal.draw_box on GitHub">pkg/terminal/draw.blood ↗</a></div>

```blood sig
pub fn terminal.draw_box(mut g: Grid, r: ui.tokens.Area, border: Border, style: Style)
```

Draws a box border around `r` (`Single`, `Rounded`, `Double`, or `Thick`), clipped by `g.clip`.

<div class="ref-item" id="terminal-draw_divider_h"><a class="ref-name" href="#terminal-draw_divider_h">terminal.draw_divider_h</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/draw.blood#L676" target="_blank" rel="noopener" title="terminal.draw_divider_h on GitHub">pkg/terminal/draw.blood ↗</a></div>

```blood sig
pub fn terminal.draw_divider_h(mut g: Grid, r: ui.tokens.Area, row: u64, border: Border, style: Style)
```

Draws a horizontal divider across `r` at `row` with `tee_left` and `tee_right` endcaps.

<div class="ref-item" id="terminal-draw_divider_v"><a class="ref-name" href="#terminal-draw_divider_v">terminal.draw_divider_v</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/draw.blood#L694" target="_blank" rel="noopener" title="terminal.draw_divider_v on GitHub">pkg/terminal/draw.blood ↗</a></div>

```blood sig
pub fn terminal.draw_divider_v(mut g: Grid, r: ui.tokens.Area, col: u64, border: Border, style: Style)
```

Draws a vertical divider across `r` at `col` with `tee_top` and `tee_bottom` endcaps.

<div class="ref-item" id="terminal-eighth_h_char"><a class="ref-name" href="#terminal-eighth_h_char">terminal.eighth_h_char</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/subcell.blood#L138" target="_blank" rel="noopener" title="terminal.eighth_h_char on GitHub">pkg/terminal/subcell.blood ↗</a></div>

```blood sig
pub fn terminal.eighth_h_char(glyphs: Glyphs, n: u8) -> u32
```

The block filled from the left to `n` eighths of the cell (`▏` .. `█`; `n` past 8 is 8), or in
`Ascii` `-` from half and `=` for full. `Block` draws it as `Octant` does.

<div class="ref-item" id="terminal-eighth_v_char"><a class="ref-name" href="#terminal-eighth_v_char">terminal.eighth_v_char</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/subcell.blood#L116" target="_blank" rel="noopener" title="terminal.eighth_v_char on GitHub">pkg/terminal/subcell.blood ↗</a></div>

```blood sig
pub fn terminal.eighth_v_char(glyphs: Glyphs, n: u8) -> u32
```

The block filled from the bottom to `n` eighths of the cell (`▁` .. `█`; `n` past 8 is 8), or
in `Ascii` a level mark `_ . - '` and `#` for full. `Block` draws it as `Octant` does.

<div class="ref-item" id="terminal-encoder_follow"><a class="ref-name" href="#terminal-encoder_follow">terminal.encoder_follow</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/encode.blood#L151" target="_blank" rel="noopener" title="terminal.encoder_follow on GitHub">pkg/terminal/encode.blood ↗</a></div>

```blood sig
pub fn terminal.encoder_follow(mut e: Encoder, look: Look)
```

Takes the look's colour depth, links and background-erase support: the encoder never keeps
its own idea of them. `Caps.bce` reaches `Encoder.bce` through `Look.bce`.

<div class="ref-item" id="terminal-encoder_forget"><a class="ref-name" href="#terminal-encoder_forget">terminal.encoder_forget</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/encode.blood#L164" target="_blank" rel="noopener" title="terminal.encoder_forget on GitHub">pkg/terminal/encode.blood ↗</a></div>

```blood sig
pub fn terminal.encoder_forget(mut e: Encoder)
```

Forgets the pen, cursor position and visibility (after a resize, a suspend, or anything else
that wrote to the terminal behind the encoder's back).

<div class="ref-item" id="terminal-encoder_inline"><a class="ref-name" href="#terminal-encoder_inline">terminal.encoder_inline</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/encode.blood#L110" target="_blank" rel="noopener" title="terminal.encoder_inline on GitHub">pkg/terminal/encode.blood ↗</a></div>

```blood sig
pub fn terminal.encoder_inline(mut e: Encoder)
```

Draws from where the cursor stands, at the left edge of the first of the rows
`Host.open_options(HostOptions { inline, .. })` reserved, as their top left (`Encoder.inline`).

<div class="ref-item" id="terminal-encoder_on_mode"><a class="ref-name" href="#terminal-encoder_on_mode">terminal.encoder_on_mode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/encode.blood#L181" target="_blank" rel="noopener" title="terminal.encoder_on_mode on GitHub">pkg/terminal/encode.blood ↗</a></div>

```blood sig
pub fn terminal.encoder_on_mode(mut e: Encoder, mode: u64, value: u64)
```

Applies a DECRQM reply (`Event.Mode`): mode 2026 turns frame bracketing on for values
1 (set), 2 (reset) and 3 (permanently set); 0 (unknown) and 4 (permanently reset) turn it off.

<div class="ref-item" id="terminal-fill_rect"><a class="ref-name" href="#terminal-fill_rect">terminal.fill_rect</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/draw.blood#L572" target="_blank" rel="noopener" title="terminal.fill_rect on GitHub">pkg/terminal/draw.blood ↗</a></div>

```blood sig
pub fn terminal.fill_rect(mut g: Grid, r: ui.tokens.Area, ch: std.text.Char, style: Style)
```

Fills `r` (clipped to `g.clip`) with `ch` in `style`, preserving wide-glyph invariants at edges.

<div class="ref-item" id="terminal-frame_capacity"><a class="ref-name" href="#terminal-frame_capacity">terminal.frame_capacity</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/encode.blood#L198" target="_blank" rel="noopener" title="terminal.frame_capacity on GitHub">pkg/terminal/encode.blood ↗</a></div>

```blood sig
pub fn terminal.frame_capacity(cols: u64, rows: u64) -> u64
```

Output capacity that holds a frame rewriting every cell with its own truecolor SGR and a CUP
(64 B a cell), so a preallocated `Bytes` of this size never grows; pooled clusters longer than
4 bytes on most cells can still exceed it.

<div class="ref-item" id="terminal-front_cell"><a class="ref-name" href="#terminal-front_cell">terminal.front_cell</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/grid.blood#L524" target="_blank" rel="noopener" title="terminal.front_cell on GitHub">pkg/terminal/grid.blood ↗</a></div>

```blood sig
pub fn terminal.front_cell(g: Grid, col: u64, row: u64) -> Cell requires col < g.cols && row < g.rows
```

<div class="ref-item" id="terminal-ghostty_wide_graphemes"><a class="ref-name" href="#terminal-ghostty_wide_graphemes">terminal.ghostty_wide_graphemes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/color_caps.blood#L136" target="_blank" rel="noopener" title="terminal.ghostty_wide_graphemes on GitHub">pkg/terminal/color_caps.blood ↗</a></div>

```blood sig
pub fn terminal.ghostty_wide_graphemes(kind: Kind, major: u16, minor: u16) -> bool
```

Whether Ghostty version `(major, minor)` uses wide grapheme widths (Ghostty >= 1.3 or `libghostty`).

<div class="ref-item" id="terminal-glyphs_for"><a class="ref-name" href="#terminal-glyphs_for">terminal.glyphs_for</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/subcell.blood#L34" target="_blank" rel="noopener" title="terminal.glyphs_for on GitHub">pkg/terminal/subcell.blood ↗</a></div>

```blood sig
pub fn terminal.glyphs_for(glyph_override: Option<str>, term_program: Option<str>) -> Glyphs
```

The glyphs for `BLOOD_TERM_GLYPHS` and `TERM_PROGRAM`: a known `BLOOD_TERM_GLYPHS` wins, then `Octant` for
terminals supported by `term_kind_supports_octants` (Ghostty, libghostty, kitty and WezTerm), then `Block`.

<div class="ref-item" id="terminal-glyphs_named"><a class="ref-name" href="#terminal-glyphs_named">terminal.glyphs_named</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/subcell.blood#L20" target="_blank" rel="noopener" title="terminal.glyphs_named on GitHub">pkg/terminal/subcell.blood ↗</a></div>

```blood sig
pub fn terminal.glyphs_named(s: str) -> Option<Glyphs>
```

`octant`, `block` or `ascii` (any case), or `None`.

<div class="ref-item" id="terminal-has_damage"><a class="ref-name" href="#terminal-has_damage">terminal.has_damage</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/grid.blood#L157" target="_blank" rel="noopener" title="terminal.has_damage on GitHub">pkg/terminal/grid.blood ↗</a></div>

```blood sig
pub fn terminal.has_damage(g: Grid) -> bool
```

<div class="ref-item" id="terminal-has_term_hazard"><a class="ref-name" href="#terminal-has_term_hazard">terminal.has_term_hazard</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/sanitize.blood#L80" target="_blank" rel="noopener" title="terminal.has_term_hazard on GitHub">pkg/terminal/sanitize.blood ↗</a></div>

```blood sig
pub fn terminal.has_term_hazard(s: str) -> bool
```

Whether s holds any is_term_hazard scalar or invalid UTF-8. Scans without allocating so
display paths can copy only when this is true.

<div class="ref-item" id="terminal-hex_color"><a class="ref-name" href="#terminal-hex_color">terminal.hex_color</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/cell.blood#L190" target="_blank" rel="noopener" title="terminal.hex_color on GitHub">pkg/terminal/cell.blood ↗</a></div>

```blood sig
pub fn terminal.hex_color(rgb24: u32) -> Color
```

<div class="ref-item" id="terminal-hide_cursor"><a class="ref-name" href="#terminal-hide_cursor">terminal.hide_cursor</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/grid.blood#L517" target="_blank" rel="noopener" title="terminal.hide_cursor on GitHub">pkg/terminal/grid.blood ↗</a></div>

```blood sig
pub fn terminal.hide_cursor(mut g: Grid)
```

<div class="ref-item" id="terminal-hline"><a class="ref-name" href="#terminal-hline">terminal.hline</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/draw.blood#L634" target="_blank" rel="noopener" title="terminal.hline on GitHub">pkg/terminal/draw.blood ↗</a></div>

```blood sig
pub fn terminal.hline(mut g: Grid, col: u64, row: u64, len: u64, border: Border, style: Style)
```

<div class="ref-item" id="terminal-host_open_fds"><a class="ref-name" href="#terminal-host_open_fds">terminal.host_open_fds</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/host.blood#L402" target="_blank" rel="noopener" title="terminal.host_open_fds on GitHub">pkg/terminal/host.blood ↗</a></div>

```blood sig
pub fn terminal.host_open_fds(input: i32, output: i32, opts: HostOptions) -> Host needs { HostSys, std.os.Libc, std.os.ExitCleanup, std.sys.Env }
```

POSIX borrows the two descriptors; Windows opens the standard console handles.

<div class="ref-item" id="terminal-ink_pen"><a class="ref-name" href="#terminal-ink_pen">terminal.ink_pen</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/screen.blood#L559" target="_blank" rel="noopener" title="terminal.ink_pen on GitHub">pkg/terminal/screen.blood ↗</a></div>

```blood sig
pub fn terminal.ink_pen(look: Look, ink: ui.tokens.Ink, flags: u16) -> Pen
```

An ink's colour and weight at the look's depth, with a run's `flags` on top. At 256 colours
returns `Color.Rgb` so the encoder quantizes against the active/pending palette.

<div class="ref-item" id="terminal-inline_area"><a class="ref-name" href="#terminal-inline_area">terminal.inline_area</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/encode.blood#L123" target="_blank" rel="noopener" title="terminal.inline_area on GitHub">pkg/terminal/encode.blood ↗</a></div>

```blood sig
pub fn terminal.inline_area(mut e: Encoder, rows: u64)
```

Inline mode: the next frame first goes back to the top left, erases everything below and
makes sure `rows` rows are there under it (clamped to `GRID_MAX_DIM`), scrolling the screen up
where they are not. For a new size, which the terminal may have reflowed or cut the frame to.
Direct `Host` callers (outside `Host.show` and `tui.Runtime.flush`) should pair this with
`Host.set_inline_rows` so crash and exit teardown matches the resized height.

<div class="ref-item" id="terminal-input_stream"><a class="ref-name" href="#terminal-input_stream">terminal.input_stream</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/input/stream.blood#L921" target="_blank" rel="noopener" title="terminal.input_stream on GitHub">pkg/terminal/input/stream.blood ↗</a></div>

```blood sig
pub fn terminal.input_stream() -> InputStream
```

<div class="ref-item" id="terminal-invalidate"><a class="ref-name" href="#terminal-invalidate">terminal.invalidate</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/grid.blood#L180" target="_blank" rel="noopener" title="terminal.invalidate on GitHub">pkg/terminal/grid.blood ↗</a></div>

```blood sig
pub fn terminal.invalidate(mut g: Grid)
```

Invalidates `front` (`INVALID_CELL_A`) and marks every row damaged while keeping `next` intact.

<div class="ref-item" id="terminal-is_kitty_placeholder"><a class="ref-name" href="#terminal-is_kitty_placeholder">terminal.is_kitty_placeholder</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/grid.blood#L580" target="_blank" rel="noopener" title="terminal.is_kitty_placeholder on GitHub">pkg/terminal/grid.blood ↗</a></div>

```blood sig
pub fn terminal.is_kitty_placeholder(pool: GraphemePool, a: u64) -> bool
```

Reports whether packed cell lane `a` is a valid width-1 Kitty Unicode placeholder (`U+10EEEE`
optionally followed by at most 3 official Kitty row/column/MSB diacritics, with the 3rd index
at most 255), resolved against `pool` without allocating. Continuation cells (`width == 0`),
any other cell with `width != 1`, and stale pool indices return `false`.

<div class="ref-item" id="terminal-is_pooled_glyph"><a class="ref-name" href="#terminal-is_pooled_glyph">terminal.is_pooled_glyph</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/cell.blood#L260" target="_blank" rel="noopener" title="terminal.is_pooled_glyph on GitHub">pkg/terminal/cell.blood ↗</a></div>

```blood sig
pub fn terminal.is_pooled_glyph(glyph: u32) -> bool
```

<div class="ref-item" id="terminal-is_row_damaged"><a class="ref-name" href="#terminal-is_row_damaged">terminal.is_row_damaged</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/grid.blood#L128" target="_blank" rel="noopener" title="terminal.is_row_damaged on GitHub">pkg/terminal/grid.blood ↗</a></div>

```blood sig
pub fn terminal.is_row_damaged(g: Grid, row: u64) -> bool
```

<div class="ref-item" id="terminal-is_term_hazard"><a class="ref-name" href="#terminal-is_term_hazard">terminal.is_term_hazard</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/sanitize.blood#L11" target="_blank" rel="noopener" title="terminal.is_term_hazard on GitHub">pkg/terminal/sanitize.blood ↗</a></div>

```blood sig
pub fn terminal.is_term_hazard(c: u32) -> bool
```

True for controls a terminal could act on or a reader could hide: C0, DEL, C1, line and
paragraph separators, and the BiDi controls.

<div class="ref-item" id="terminal-lift"><a class="ref-name" href="#terminal-lift">terminal.lift</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/screen.blood#L584" target="_blank" rel="noopener" title="terminal.lift on GitHub">pkg/terminal/screen.blood ↗</a></div>

```blood sig
pub fn terminal.lift(t: ui.tokens.Tone) -> ui.tokens.Tone
```

One step up the surface ladder, for a hovered box.

<div class="ref-item" id="terminal-link_generation"><a class="ref-name" href="#terminal-link_generation">terminal.link_generation</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/grid.blood#L711" target="_blank" rel="noopener" title="terminal.link_generation on GitHub">pkg/terminal/grid.blood ↗</a></div>

```blood sig
pub fn terminal.link_generation(g: Grid) -> u64
```

Rollover counter for `g.links`. Wrapping-increments each time `link_slot` fills the table
and clears the table; does not track direct external mutation of `Grid.links`.

<div class="ref-item" id="terminal-link_slot"><a class="ref-name" href="#terminal-link_slot">terminal.link_slot</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/grid.blood#L698" target="_blank" rel="noopener" title="terminal.link_slot on GitHub">pkg/terminal/grid.blood ↗</a></div>

```blood sig
pub fn terminal.link_slot(mut g: Grid, url: str) -> u64
```

The slot of `url` in `g.links`, added when new. When every slot is taken the table starts
over, `link_generation` advances, and every cell is rewritten, so no cell keeps a slot that
now names another URL.
`url` is sanitized when stored by dropping invalid UTF-8 bytes and every `is_term_hazard`
scalar, matching `has_term_hazard`. Returns 0 when `url` is empty after sanitization.

<div class="ref-item" id="terminal-look_from_caps"><a class="ref-name" href="#terminal-look_from_caps">terminal.look_from_caps</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/color_caps.blood#L1097" target="_blank" rel="noopener" title="terminal.look_from_caps on GitHub">pkg/terminal/color_caps.blood ↗</a></div>

```blood sig
pub fn terminal.look_from_caps(c: Caps, theme: ui.tokens.Theme) -> Look
```

The look `caps` describes on `theme`: its colour depth, OSC 8 links, background-erase support,
explicit-cursor-position preference, and active grapheme width method.

<div class="ref-item" id="terminal-mark_all_damaged"><a class="ref-name" href="#terminal-mark_all_damaged">terminal.mark_all_damaged</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/grid.blood#L145" target="_blank" rel="noopener" title="terminal.mark_all_damaged on GitHub">pkg/terminal/grid.blood ↗</a></div>

```blood sig
pub fn terminal.mark_all_damaged(mut g: Grid)
```

<div class="ref-item" id="terminal-mark_row_damaged"><a class="ref-name" href="#terminal-mark_row_damaged">terminal.mark_row_damaged</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/grid.blood#L133" target="_blank" rel="noopener" title="terminal.mark_row_damaged on GitHub">pkg/terminal/grid.blood ↗</a></div>

```blood sig
pub fn terminal.mark_row_damaged(mut g: Grid, row: u64)
```

<div class="ref-item" id="terminal-maybe_compact_pool"><a class="ref-name" href="#terminal-maybe_compact_pool">terminal.maybe_compact_pool</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/grid.blood#L1104" target="_blank" rel="noopener" title="terminal.maybe_compact_pool on GitHub">pkg/terminal/grid.blood ↗</a></div>

```blood sig
pub fn terminal.maybe_compact_pool(mut g: Grid)
```

<div class="ref-item" id="terminal-new_encoder"><a class="ref-name" href="#terminal-new_encoder">terminal.new_encoder</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/encode.blood#L94" target="_blank" rel="noopener" title="terminal.new_encoder on GitHub">pkg/terminal/encode.blood ↗</a></div>

```blood sig
pub fn terminal.new_encoder(sync: bool) -> Encoder
```

An encoder that knows nothing about the terminal yet; `sync` comes from the DECRQM reply.

<div class="ref-item" id="terminal-new_grid"><a class="ref-name" href="#terminal-new_grid">terminal.new_grid</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/grid.blood#L99" target="_blank" rel="noopener" title="terminal.new_grid on GitHub">pkg/terminal/grid.blood ↗</a></div>

```blood sig
pub fn terminal.new_grid(cols: u64, rows: u64) -> Grid
```

Creates a double-buffered `cols x rows` grid (each dimension clamped to `GRID_MAX_DIM`)
initialized to `BLANK` with clean damage bits and 32 pre-allocated scissor stack slots so
steady-state frames never allocate on `push_clip`.

<div class="ref-item" id="terminal-new_pool"><a class="ref-name" href="#terminal-new_pool">terminal.new_pool</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/grid.blood#L777" target="_blank" rel="noopener" title="terminal.new_pool on GitHub">pkg/terminal/grid.blood ↗</a></div>

```blood sig
pub fn terminal.new_pool() -> GraphemePool
```

<div class="ref-item" id="terminal-next_cluster_piece"><a class="ref-name" href="#terminal-next_cluster_piece">terminal.next_cluster_piece</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/draw.blood#L365" target="_blank" rel="noopener" title="terminal.next_cluster_piece on GitHub">pkg/terminal/draw.blood ↗</a></div>

```blood sig
pub fn terminal.next_cluster_piece(s: str, p0: u64, cl_end0: u64, method: ui.tokens.WidthMethod) -> (u64, u64, u64, u64)
```

Yields the next drawable cell piece `(p_start, p_end, p_width, next_p)` inside one already-segmented
grapheme cluster `s[p0..min(cl_end0, s.len)]` under `method`. Keeps trailing zero-width combining
marks attached to their base in `Wcwidth` (stopping before ZWJ), splits `NoZwj` on ZWJ, and keeps
whole clusters intact in `Unicode` / `UnicodeWide`.

<div class="ref-item" id="terminal-next_event"><a class="ref-name" href="#terminal-next_event">terminal.next_event</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/input/stream.blood#L893" target="_blank" rel="noopener" title="terminal.next_event on GitHub">pkg/terminal/input/stream.blood ↗</a></div>

```blood sig
pub fn terminal.next_event(input: [u8], mut d: Decoder, final: bool) -> Event
```

<div class="ref-item" id="terminal-next_event_at"><a class="ref-name" href="#terminal-next_event_at">terminal.next_event_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/input/stream.blood#L754" target="_blank" rel="noopener" title="terminal.next_event_at on GitHub">pkg/terminal/input/stream.blood ↗</a></div>

```blood sig
pub fn terminal.next_event_at(input: [u8], mut d: Decoder, final: bool, now: u64) -> Event
```

The next event from untrusted wire `input` at time `now`. Host-synthesized `CSI = 48/49 t`
resize/resume reports are treated as `Event.Unknown` here; use `decode_host_report` or
`Screen.keys_from_host` for reports produced by `Host.read`.

<div class="ref-item" id="terminal-note_host_resize"><a class="ref-name" href="#terminal-note_host_resize">terminal.note_host_resize</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/input/stream.blood#L1357" target="_blank" rel="noopener" title="terminal.note_host_resize on GitHub">pkg/terminal/input/stream.blood ↗</a></div>

```blood sig
pub fn terminal.note_host_resize(mut s: InputStream, ws: Winsize) -> Event
```

Applies a host-queried window size (for example `Host.size()` after `WakeChannel.wait_host`
returns `WAIT_RESIZE`) to the decoder's cached cell-pixel geometry using the same
`inband = false` rules as a synthetic `CSI = 48 t` report, returning the clamped
`Event.Resize` for `Modes.hear`.

<div class="ref-item" id="terminal-octant_char"><a class="ref-name" href="#terminal-octant_char">terminal.octant_char</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/subcell.blood#L47" target="_blank" rel="noopener" title="terminal.octant_char on GitHub">pkg/terminal/subcell.blood ↗</a></div>

```blood sig
pub fn terminal.octant_char(mask: u8) -> u32
```

The octant that draws `mask`: one of 256 distinct width-1 scalars (`OCTANTS`).

<div class="ref-item" id="terminal-octant_mask"><a class="ref-name" href="#terminal-octant_mask">terminal.octant_mask</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/subcell.blood#L50" target="_blank" rel="noopener" title="terminal.octant_mask on GitHub">pkg/terminal/subcell.blood ↗</a></div>

```blood sig
pub fn terminal.octant_mask(scalar: u32) -> Option<u8>
```

The mask `scalar` draws as an octant, or `None` when no mask draws as it.

<div class="ref-item" id="terminal-pack_cell_a"><a class="ref-name" href="#terminal-pack_cell_a">terminal.pack_cell_a</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/cell.blood#L244" target="_blank" rel="noopener" title="terminal.pack_cell_a on GitHub">pkg/terminal/cell.blood ↗</a></div>

```blood sig
pub fn terminal.pack_cell_a(glyph: u32, attr: Attr, width: u8) -> u64
```

Packs cell lane `a` (`glyph:u32 | attr:u16 | width:2 | flags:14`) with `flags = 0`.
Clamps `width` to `0..=2` so reserved sentinel width `3` cannot be encoded and widths `>= 4`
do not wrap to `0` (continuation).

<div class="ref-item" id="terminal-pack_cell_a_flags"><a class="ref-name" href="#terminal-pack_cell_a_flags">terminal.pack_cell_a_flags</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/cell.blood#L250" target="_blank" rel="noopener" title="terminal.pack_cell_a_flags on GitHub">pkg/terminal/cell.blood ↗</a></div>

```blood sig
pub fn terminal.pack_cell_a_flags(glyph: u32, attr: Attr, width: u8, flags: u16) -> u64
```

Packs cell lane `a` including explicit 14-bit `flags`.

<div class="ref-item" id="terminal-pack_cell_b"><a class="ref-name" href="#terminal-pack_cell_b">terminal.pack_cell_b</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/cell.blood#L255" target="_blank" rel="noopener" title="terminal.pack_cell_b on GitHub">pkg/terminal/cell.blood ↗</a></div>

```blood sig
pub fn terminal.pack_cell_b(fg: Color, bg: Color) -> u64
```

Packs cell lane `b` (`fg:u32` in low 32 bits, `bg:u32` in high 32 bits).

<div class="ref-item" id="terminal-pack_color"><a class="ref-name" href="#terminal-pack_color">terminal.pack_color</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/cell.blood#L202" target="_blank" rel="noopener" title="terminal.pack_color on GitHub">pkg/terminal/cell.blood ↗</a></div>

```blood sig
pub fn terminal.pack_color(c: Color) -> u32
```

Packs `Color` into 32 bits via `ui.tokens.PackedColor`; `Color.Default` packs to `0`.
`Color.Ansi { idx }` uses `PackedColor.indexed`, so `0..=15` encodes with
`ui.tokens.COLOR_TAG_ANSI` and `16..=255` encodes with `ui.tokens.COLOR_TAG_PALETTE` (matching
`Color.Palette { idx }`) and unpacks as `Color.Palette { idx }`.

<div class="ref-item" id="terminal-palette"><a class="ref-name" href="#terminal-palette">terminal.palette</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/cell.blood#L188" target="_blank" rel="noopener" title="terminal.palette on GitHub">pkg/terminal/cell.blood ↗</a></div>

```blood sig
pub fn terminal.palette(idx: u8) -> Color
```

<div class="ref-item" id="terminal-palette_define"><a class="ref-name" href="#terminal-palette_define">terminal.palette_define</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/color_caps.blood#L1465" target="_blank" rel="noopener" title="terminal.palette_define on GitHub">pkg/terminal/color_caps.blood ↗</a></div>

```blood sig
pub fn terminal.palette_define(mut e: Encoder, colors: [u32]) -> u64
```

Makes `colors` (24-bit RGB, in order) the encoder's palette: the first 240 distinct ones take
slots 16 and up; returns how many slots that is. The encoder writes truecolour until the
terminal confirms the palette (`palette_heard`), and stops using a previous palette now. Call it
before the first frame, or when the colours change (a new scene).

<div class="ref-item" id="terminal-parse_kitty_apc_reply"><a class="ref-name" href="#terminal-parse_kitty_apc_reply">terminal.parse_kitty_apc_reply</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/caps_replies.blood#L516" target="_blank" rel="noopener" title="terminal.parse_kitty_apc_reply on GitHub">pkg/terminal/caps_replies.blood ↗</a></div>

```blood sig
pub fn terminal.parse_kitty_apc_reply(frame: [u8]) -> Option<KittyApcReply>
```

Parses a single complete Kitty graphics APC reply (`ESC _ G <control> ; <status> ESC \`).
Enforces strict Kitty reply grammar: only `i`, `p`, and `I` control keys with non-overflowing
base-10 `u32` values (leading zeros allowed, `i > 0`, no duplicate keys), printable ASCII
(`0x20..=0x7E`) in `<control>`, and status strictly `OK`, `<CODE>`, or `<CODE>:<detail>` where
`<CODE>` matches `[A-Z][A-Z0-9_]+` (not `OK`) and `<detail>` is valid UTF-8 free of terminal
hazards (C0, DEL, C1, BiDi controls, and line/paragraph separators via `sanitize.blood`).
Accepts frames up to 4096 bytes; when framing through `Decoder` / `InputStream`, set
`Decoder.Options.max_string_bytes` to at least `4096` (default `128`) and skip events with
`Decoder.last_overflow` set.

<div class="ref-item" id="terminal-parse_version_triple"><a class="ref-name" href="#terminal-parse_version_triple">terminal.parse_version_triple</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/color_caps.blood#L130" target="_blank" rel="noopener" title="terminal.parse_version_triple on GitHub">pkg/terminal/color_caps.blood ↗</a></div>

```blood sig
pub fn terminal.parse_version_triple(s: str) -> (u16, u16, u16)
```

Parses `[next-]major[.minor[.patch]]` from a version string, ignoring trailing suffixes such as `a` or `-rc`.
Rejects unrelated prefixes like `openbsd-7.8`.

<div class="ref-item" id="terminal-pool_intern"><a class="ref-name" href="#terminal-pool_intern">terminal.pool_intern</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/grid.blood#L884" target="_blank" rel="noopener" title="terminal.pool_intern on GitHub">pkg/terminal/grid.blood ↗</a></div>

```blood sig
pub fn terminal.pool_intern(mut p: GraphemePool, cluster: str) -> u32
```

Interns `cluster` in `p`, returning `GLYPH_POOL_BIT | idx`. Zero heap allocations on a hit.
Returned indices are invalidated or remapped by `compact_pool`, `maybe_compact_pool`, `resize`,
and amortized compaction during `diff`.

<div class="ref-item" id="terminal-pool_len"><a class="ref-name" href="#terminal-pool_len">terminal.pool_len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/grid.blood#L786" target="_blank" rel="noopener" title="terminal.pool_len on GitHub">pkg/terminal/grid.blood ↗</a></div>

```blood sig
pub fn terminal.pool_len(p: GraphemePool) -> u64
```

<div class="ref-item" id="terminal-pool_str"><a class="ref-name" href="#terminal-pool_str">terminal.pool_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/grid.blood#L819" target="_blank" rel="noopener" title="terminal.pool_str on GitHub">pkg/terminal/grid.blood ↗</a></div>

```blood sig
pub fn terminal.pool_str(p: GraphemePool, idx: u32) -> str
```

Owned `str` copy of pooled grapheme `idx`, or `""` when `idx` is out of range or its span
exceeds `p.bytes.len()`. Pool indices are invalidated or remapped
by `compact_pool`, `maybe_compact_pool`, `resize`, and amortized compaction during `diff`.
Encoders use `pool_slice` or `write_cell_utf8`.

<div class="ref-item" id="terminal-pooled_glyph_index"><a class="ref-name" href="#terminal-pooled_glyph_index">terminal.pooled_glyph_index</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/cell.blood#L261" target="_blank" rel="noopener" title="terminal.pooled_glyph_index on GitHub">pkg/terminal/cell.blood ↗</a></div>

```blood sig
pub fn terminal.pooled_glyph_index(glyph: u32) -> u32
```

<div class="ref-item" id="terminal-pop_clip"><a class="ref-name" href="#terminal-pop_clip">terminal.pop_clip</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/grid.blood#L498" target="_blank" rel="noopener" title="terminal.pop_clip on GitHub">pkg/terminal/grid.blood ↗</a></div>

```blood sig
pub fn terminal.pop_clip(mut g: Grid)
```

<div class="ref-item" id="terminal-push_clip"><a class="ref-name" href="#terminal-push_clip">terminal.push_clip</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/grid.blood#L486" target="_blank" rel="noopener" title="terminal.push_clip on GitHub">pkg/terminal/grid.blood ↗</a></div>

```blood sig
pub fn terminal.push_clip(mut g: Grid, r: ui.tokens.Area)
```

Pushes `r` intersected with `g.clip` onto pre-allocated `g.clips` slots (0 allocs up to depth 32).

<div class="ref-item" id="terminal-push_sanitized"><a class="ref-name" href="#terminal-push_sanitized">terminal.push_sanitized</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/sanitize.blood#L131" target="_blank" rel="noopener" title="terminal.push_sanitized on GitHub">pkg/terminal/sanitize.blood ↗</a></div>

```blood sig
pub fn terminal.push_sanitized(mut out: std.bytes.Bytes, s: str, allow_newlines: bool)
```

Appends s for untrusted TUI text or an OSC 2 title: complete CSI/OSC/DCS/SOS/PM/APC and
two-byte ESC sequences are stripped, CR is dropped, tab becomes a space, and when
allow_newlines is false newline becomes a space too (true keeps it). Other is_term_hazard
scalars are dropped; invalid UTF-8 bytes become U+FFFD.

<div class="ref-item" id="terminal-push_visible"><a class="ref-name" href="#terminal-push_visible">terminal.push_visible</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/sanitize.blood#L94" target="_blank" rel="noopener" title="terminal.push_visible on GitHub">pkg/terminal/sanitize.blood ↗</a></div>

```blood sig
pub fn terminal.push_visible(mut out: std.bytes.Bytes, s: str)
```

Appends s visibly: doubled backslash for a backslash, literal \n, \t, \r and \e for those
controls, \xNN for other C0, DEL and invalid raw bytes, and \u{NNNN} for the rest of
is_term_hazard.

<div class="ref-item" id="terminal-put_braille"><a class="ref-name" href="#terminal-put_braille">terminal.put_braille</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/subcell.blood#L163" target="_blank" rel="noopener" title="terminal.put_braille on GitHub">pkg/terminal/subcell.blood ↗</a></div>

```blood sig
pub fn terminal.put_braille(mut g: Grid, col: u64, row: u64, mask: u8, style: Style)
```

Draws the 2 x 4 dots of `mask` at `(col, row)` as braille, the same mask as `put_octant`:
dots, not filled blocks, for a wire or a light trace. Falls back as `put_octant` does.

<div class="ref-item" id="terminal-put_char"><a class="ref-name" href="#terminal-put_char">terminal.put_char</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/draw.blood#L197" target="_blank" rel="noopener" title="terminal.put_char on GitHub">pkg/terminal/draw.blood ↗</a></div>

```blood sig
pub fn terminal.put_char(mut g: Grid, col: u64, row: u64, ch: std.text.Char, style: Style)
```

Draws Unicode scalar `ch` at `(col, row)`, clipped by `g.clip`.

<div class="ref-item" id="terminal-put_eighth_h"><a class="ref-name" href="#terminal-put_eighth_h">terminal.put_eighth_h</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/subcell.blood#L169" target="_blank" rel="noopener" title="terminal.put_eighth_h on GitHub">pkg/terminal/subcell.blood ↗</a></div>

```blood sig
pub fn terminal.put_eighth_h(mut g: Grid, col: u64, row: u64, n: u8, style: Style)
```

Draws a cell filled from the left to `n` eighths (a bar's end, a ruler's fill).

<div class="ref-item" id="terminal-put_eighth_v"><a class="ref-name" href="#terminal-put_eighth_v">terminal.put_eighth_v</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/subcell.blood#L175" target="_blank" rel="noopener" title="terminal.put_eighth_v on GitHub">pkg/terminal/subcell.blood ↗</a></div>

```blood sig
pub fn terminal.put_eighth_v(mut g: Grid, col: u64, row: u64, n: u8, style: Style)
```

Draws a cell filled from the bottom to `n` eighths (a level, a bar chart's top).

<div class="ref-item" id="terminal-put_grapheme"><a class="ref-name" href="#terminal-put_grapheme">terminal.put_grapheme</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/draw.blood#L221" target="_blank" rel="noopener" title="terminal.put_grapheme on GitHub">pkg/terminal/draw.blood ↗</a></div>

```blood sig
pub fn terminal.put_grapheme(mut g: Grid, col: u64, row: u64, cluster: str, style: Style)
```

Draws the first extended grapheme cluster of `cluster` at `(col, row)`, obeying `g.width_method`
and interning in `g.pool` when multi-scalar.

<div class="ref-item" id="terminal-put_lanes"><a class="ref-name" href="#terminal-put_lanes">terminal.put_lanes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/draw.blood#L794" target="_blank" rel="noopener" title="terminal.put_lanes on GitHub">pkg/terminal/draw.blood ↗</a></div>

```blood sig
pub fn terminal.put_lanes(mut g: Grid, row: u64, x0: u64, a: [u64], b: [u64]) -> u64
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

<div class="ref-item" id="terminal-put_octant"><a class="ref-name" href="#terminal-put_octant">terminal.put_octant</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/subcell.blood#L156" target="_blank" rel="noopener" title="terminal.put_octant on GitHub">pkg/terminal/subcell.blood ↗</a></div>

```blood sig
pub fn terminal.put_octant(mut g: Grid, col: u64, row: u64, mask: u8, style: Style)
```

Draws the 2 x 4 dots of `mask` at `(col, row)` as an octant: `style.fg` inks the set dots and
`style.bg` the rest. In `Block` the dots round to quadrants, in `Ascii` to one character.

<div class="ref-item" id="terminal-put_str"><a class="ref-name" href="#terminal-put_str">terminal.put_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/draw.blood#L483" target="_blank" rel="noopener" title="terminal.put_str on GitHub">pkg/terminal/draw.blood ↗</a></div>

```blood sig
pub fn terminal.put_str(mut g: Grid, col: u64, row: u64, s: str, style: Style) -> u64
```

Draws `s` starting at `(col, row)` clipped by `g.clip` and returns `col + str_width(s)`.

<div class="ref-item" id="terminal-put_str_clipped"><a class="ref-name" href="#terminal-put_str_clipped">terminal.put_str_clipped</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/draw.blood#L518" target="_blank" rel="noopener" title="terminal.put_str_clipped on GitHub">pkg/terminal/draw.blood ↗</a></div>

```blood sig
pub fn terminal.put_str_clipped(mut g: Grid, col: u64, row: u64, max_cols: u64, s: str, style: Style) -> u64
```

Draws `s` at `(col, row)` stopping before any cluster whose right edge would exceed `col + max_cols`.

<div class="ref-item" id="terminal-put_str_fit"><a class="ref-name" href="#terminal-put_str_fit">terminal.put_str_fit</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/draw.blood#L524" target="_blank" rel="noopener" title="terminal.put_str_fit on GitHub">pkg/terminal/draw.blood ↗</a></div>

```blood sig
pub fn terminal.put_str_fit(mut g: Grid, col: u64, row: u64, max_cols: u64, s: str, style: Style, cut: ui.tokens.Cut) -> u64
```

Draws `s` at `(col, row)` in at most `max_cols` cells, cut by `ui.fit` with `…` where it doesn't
fit (`put_str_clipped` is the hard clip, for text that scrolls past an edge). Returns the end column.

<div class="ref-item" id="terminal-put_str_range"><a class="ref-name" href="#terminal-put_str_range">terminal.put_str_range</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/draw.blood#L513" target="_blank" rel="noopener" title="terminal.put_str_range on GitHub">pkg/terminal/draw.blood ↗</a></div>

```blood sig
pub fn terminal.put_str_range(mut g: Grid, col: u64, row: u64, max_cols: u64, s: str, from: u64, to: u64, style: Style) -> u64
```

Draws `s[from..to]` at `(col, row)` in at most `max_cols` cells without heap-allocating `s` (slicing only pooled clusters).
Returns `col` without drawing when `from` or clamped `to` does not lie on a UTF-8 scalar boundary.

<div class="ref-item" id="terminal-put_str_signed"><a class="ref-name" href="#terminal-put_str_signed">terminal.put_str_signed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/draw.blood#L529" target="_blank" rel="noopener" title="terminal.put_str_signed on GitHub">pkg/terminal/draw.blood ↗</a></div>

```blood sig
pub fn terminal.put_str_signed(mut g: Grid, x: i64, y: i64, s: str, style: Style) -> i64
```

Draws `s` starting at signed `(x, y)` (for negative scroll or slide-transition offsets).

<div class="ref-item" id="terminal-put_u64"><a class="ref-name" href="#terminal-put_u64">terminal.put_u64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/grid.blood#L747" target="_blank" rel="noopener" title="terminal.put_u64 on GitHub">pkg/terminal/grid.blood ↗</a></div>

```blood sig
pub fn terminal.put_u64(mut g: Grid, col: u64, row: u64, w: u64, v: u64, style: Style) -> u64
```

Writes `v` in decimal right-aligned in `w` cells from `(col, row)`, padding with blanks in
`style`; every digit lands even when `v` is wider than `w`. Returns the column after the
last digit. Nothing is allocated: each blank and digit is one `put_char`.

<div class="ref-item" id="terminal-quadrant_char"><a class="ref-name" href="#terminal-quadrant_char">terminal.quadrant_char</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/subcell.blood#L80" target="_blank" rel="noopener" title="terminal.quadrant_char on GitHub">pkg/terminal/subcell.blood ↗</a></div>

```blood sig
pub fn terminal.quadrant_char(mask: u8) -> u32
```

`mask` in quadrants: a quarter is inked when either of its two dots is, so a one-dot line
stays visible. Every result is a quadrant, a half, a full block or a space.

<div class="ref-item" id="terminal-rect"><a class="ref-name" href="#terminal-rect">terminal.rect</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/cell.blood#L274" target="_blank" rel="noopener" title="terminal.rect on GitHub">pkg/terminal/cell.blood ↗</a></div>

```blood sig
pub fn terminal.rect(x: u64, y: u64, w: u64, h: u64) -> ui.tokens.Area
```

A rectangle of cells (`ui.scene.Area`, `x..x + w` and `y..y + h`); `rect` is its
constructor from `u64`s, clamped to the `u16` field range as `ui` clamps its own.

<div class="ref-item" id="terminal-rect_contains"><a class="ref-name" href="#terminal-rect_contains">terminal.rect_contains</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/cell.blood#L279" target="_blank" rel="noopener" title="terminal.rect_contains on GitHub">pkg/terminal/cell.blood ↗</a></div>

```blood sig
pub fn terminal.rect_contains(r: ui.tokens.Area, col: u64, row: u64) -> bool
```

<div class="ref-item" id="terminal-rect_empty"><a class="ref-name" href="#terminal-rect_empty">terminal.rect_empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/cell.blood#L277" target="_blank" rel="noopener" title="terminal.rect_empty on GitHub">pkg/terminal/cell.blood ↗</a></div>

```blood sig
pub fn terminal.rect_empty(r: ui.tokens.Area) -> bool
```

<div class="ref-item" id="terminal-rect_intersect"><a class="ref-name" href="#terminal-rect_intersect">terminal.rect_intersect</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/cell.blood#L284" target="_blank" rel="noopener" title="terminal.rect_intersect on GitHub">pkg/terminal/cell.blood ↗</a></div>

```blood sig
pub fn terminal.rect_intersect(a: ui.tokens.Area, b: ui.tokens.Area) -> ui.tokens.Area
```

Intersection of two rectangles in cell space; empty rectangles clamp `w` and `h` to `0`.

<div class="ref-item" id="terminal-redraw"><a class="ref-name" href="#terminal-redraw">terminal.redraw</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/encode.blood#L190" target="_blank" rel="noopener" title="terminal.redraw on GitHub">pkg/terminal/encode.blood ↗</a></div>

```blood sig
pub fn terminal.redraw(mut g: Grid, mut e: Encoder)
```

Forces a full redraw: every cell is rewritten and the pen and cursor are set again.

<div class="ref-item" id="terminal-reset_clips"><a class="ref-name" href="#terminal-reset_clips">terminal.reset_clips</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/grid.blood#L506" target="_blank" rel="noopener" title="terminal.reset_clips on GitHub">pkg/terminal/grid.blood ↗</a></div>

```blood sig
pub fn terminal.reset_clips(mut g: Grid)
```

<div class="ref-item" id="terminal-resize"><a class="ref-name" href="#terminal-resize">terminal.resize</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/grid.blood#L237" target="_blank" rel="noopener" title="terminal.resize on GitHub">pkg/terminal/grid.blood ↗</a></div>

```blood sig
pub fn terminal.resize(mut g: Grid, cols: u64, rows: u64)
```

Resizes `g` to `cols x rows`, retaining overlapping `next` cells (blanking any wide glyph split
by a narrower right edge), invalidating `front`, resetting clips, clamping cursor, and compacting `pool`.
Reuses the discarded `front` lanes for the new `next` buffer (copying each retained row as one
contiguous slice) and recycles the old `next` lanes into the invalidated `front` buffer.

<div class="ref-item" id="terminal-rgb"><a class="ref-name" href="#terminal-rgb">terminal.rgb</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/cell.blood#L186" target="_blank" rel="noopener" title="terminal.rgb on GitHub">pkg/terminal/cell.blood ↗</a></div>

```blood sig
pub fn terminal.rgb(r: u8, g: u8, b: u8) -> Color
```

<div class="ref-item" id="terminal-rgb_to_ansi256_euclidean"><a class="ref-name" href="#terminal-rgb_to_ansi256_euclidean">terminal.rgb_to_ansi256_euclidean</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/encode.blood#L883" target="_blank" rel="noopener" title="terminal.rgb_to_ansi256_euclidean on GitHub">pkg/terminal/encode.blood ↗</a></div>

```blood sig
pub fn terminal.rgb_to_ansi256_euclidean(r: u8, g: u8, b: u8) -> u8
```

Nearest ANSI-256 palette index for RGB `(r, g, b)` by exact squared Euclidean distance over
the fixed classic `0x80`/`0xc0`/`0xff` ANSI-16 palette, 6x6x6 cube, and grayscale ramp,
keeping the lowest index on ties.

<div class="ref-item" id="terminal-row_differs"><a class="ref-name" href="#terminal-row_differs">terminal.row_differs</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/grid.blood#L298" target="_blank" rel="noopener" title="terminal.row_differs on GitHub">pkg/terminal/grid.blood ↗</a></div>

```blood sig
pub fn terminal.row_differs(g: Grid, row: u64) -> bool
```

Whether row `row` of `next` differs from `front`: one hoisted slice length check, then sixteen
cells at a time folded into `acc = acc | (fa[i] ^ na[i]) | (fb[i] ^ nb[i])` (no bounds or
overflow checks, so LLVM unrolls it), stopping at the first block that differs. A changed row
is usually decided in its first block; an unchanged one is read once.

<div class="ref-item" id="terminal-run_options"><a class="ref-name" href="#terminal-run_options">terminal.run_options</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/host.blood#L1461" target="_blank" rel="noopener" title="terminal.run_options on GitHub">pkg/terminal/host.blood ↗</a></div>

```blood sig
pub fn terminal.run_options() -> RunOptions needs { std.sys.Env }
```

Runner options resolved at the shell edge (`BLOOD_TERM_CLOCK=step` turns on the step clock).

<div class="ref-item" id="terminal-sanitize"><a class="ref-name" href="#terminal-sanitize">terminal.sanitize</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/sanitize.blood#L247" target="_blank" rel="noopener" title="terminal.sanitize on GitHub">pkg/terminal/sanitize.blood ↗</a></div>

```blood sig
pub fn terminal.sanitize(s: str) -> str
```

push_sanitized with newlines kept, into a new string. Hot callers should check
`has_term_hazard(s)` first to stay borrowed; otherwise this clones `s` on the clean path.

<div class="ref-item" id="terminal-sanitize_visible"><a class="ref-name" href="#terminal-sanitize_visible">terminal.sanitize_visible</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/sanitize.blood#L121" target="_blank" rel="noopener" title="terminal.sanitize_visible on GitHub">pkg/terminal/sanitize.blood ↗</a></div>

```blood sig
pub fn terminal.sanitize_visible(s: str) -> str
```

push_visible into a new string.

<div class="ref-item" id="terminal-set_cursor"><a class="ref-name" href="#terminal-set_cursor">terminal.set_cursor</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/grid.blood#L511" target="_blank" rel="noopener" title="terminal.set_cursor on GitHub">pkg/terminal/grid.blood ↗</a></div>

```blood sig
pub fn terminal.set_cursor(mut g: Grid, col: u64, row: u64, visible: bool)
```

<div class="ref-item" id="terminal-set_link"><a class="ref-name" href="#terminal-set_link">terminal.set_link</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/grid.blood#L716" target="_blank" rel="noopener" title="terminal.set_link on GitHub">pkg/terminal/grid.blood ↗</a></div>

```blood sig
pub fn terminal.set_link(mut g: Grid, col: u64, row: u64, width: u64, slot: u64)
```

Stamps hyperlink `slot` (from `link_slot`, or 0 to clear) onto `width` cells starting at
`(col, row)`, clipped to the active scissor rectangle and grid bounds. Out-of-range slots
clear the link bits; marks `row` damaged when any cell changes.

<div class="ref-item" id="terminal-settle_damage"><a class="ref-name" href="#terminal-settle_damage">terminal.settle_damage</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/grid.blood#L398" target="_blank" rel="noopener" title="terminal.settle_damage on GitHub">pkg/terminal/grid.blood ↗</a></div>

```blood sig
pub fn terminal.settle_damage(mut g: Grid) -> u64
```

Drops the damage bit of every row whose `next` cells equal `front` (a row cleared and painted
again the same) and returns how many rows are left: the rows this frame changes. `diff` runs it
first, so a row that did not change is compared once and then neither searched for a scroll,
encoded, hashed nor copied.

<div class="ref-item" id="terminal-stats_accounted"><a class="ref-name" href="#terminal-stats_accounted">terminal.stats_accounted</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/encode.blood#L2093" target="_blank" rel="noopener" title="terminal.stats_accounted on GitHub">pkg/terminal/encode.blood ↗</a></div>

```blood sig
pub fn terminal.stats_accounted(s: EncoderStats) -> u64
```

The bytes the mechanisms account for; equal to `s.bytes` after any number of frames.

<div class="ref-item" id="terminal-step_clock"><a class="ref-name" href="#terminal-step_clock">terminal.step_clock</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/host.blood#L1443" target="_blank" rel="noopener" title="terminal.step_clock on GitHub">pkg/terminal/host.blood ↗</a></div>

```blood sig
pub fn terminal.step_clock(on: bool) -> StepClock
```

<div class="ref-item" id="terminal-step_clock_wanted"><a class="ref-name" href="#terminal-step_clock_wanted">terminal.step_clock_wanted</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/host.blood#L1466" target="_blank" rel="noopener" title="terminal.step_clock_wanted on GitHub">pkg/terminal/host.blood ↗</a></div>

```blood sig
pub fn terminal.step_clock_wanted(opts: RunOptions) -> bool
```

Whether `opts` asks for the step clock (pure; `BLOOD_TERM_CLOCK` is read at the shell edge by `run_options`).

<div class="ref-item" id="terminal-style_fg"><a class="ref-name" href="#terminal-style_fg">terminal.style_fg</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/cell.blood#L237" target="_blank" rel="noopener" title="terminal.style_fg on GitHub">pkg/terminal/cell.blood ↗</a></div>

```blood sig
pub fn terminal.style_fg(fg: Color) -> Style
```

<div class="ref-item" id="terminal-style_fg_bg"><a class="ref-name" href="#terminal-style_fg_bg">terminal.style_fg_bg</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/cell.blood#L238" target="_blank" rel="noopener" title="terminal.style_fg_bg on GitHub">pkg/terminal/cell.blood ↗</a></div>

```blood sig
pub fn terminal.style_fg_bg(fg: Color, bg: Color) -> Style
```

<div class="ref-item" id="terminal-style_full"><a class="ref-name" href="#terminal-style_full">terminal.style_full</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/cell.blood#L239" target="_blank" rel="noopener" title="terminal.style_full on GitHub">pkg/terminal/cell.blood ↗</a></div>

```blood sig
pub fn terminal.style_full(fg: Color, bg: Color, attr: Attr) -> Style
```

<div class="ref-item" id="terminal-term_kind_from_name"><a class="ref-name" href="#terminal-term_kind_from_name">terminal.term_kind_from_name</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/color_caps.blood#L56" target="_blank" rel="noopener" title="terminal.term_kind_from_name on GitHub">pkg/terminal/color_caps.blood ↗</a></div>

```blood sig
pub fn terminal.term_kind_from_name(name: str) -> Kind
```

Parses a terminal emulator name (from XTVERSION or `TERM_PROGRAM`, ASCII case-insensitive).

<div class="ref-item" id="terminal-term_kind_notify"><a class="ref-name" href="#terminal-term_kind_notify">terminal.term_kind_notify</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/color_caps.blood#L84" target="_blank" rel="noopener" title="terminal.term_kind_notify on GitHub">pkg/terminal/color_caps.blood ↗</a></div>

```blood sig
pub fn terminal.term_kind_notify(kind: Kind) -> NotifyProto
```

Default desktop notification wire protocol supported by `kind`.

<div class="ref-item" id="terminal-term_kind_supports_octants"><a class="ref-name" href="#terminal-term_kind_supports_octants">terminal.term_kind_supports_octants</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/color_caps.blood#L79" target="_blank" rel="noopener" title="terminal.term_kind_supports_octants on GitHub">pkg/terminal/color_caps.blood ↗</a></div>

```blood sig
pub fn terminal.term_kind_supports_octants(kind: Kind) -> bool
```

Whether `kind` renders Unicode 16 octants, OSC 8 links, OSC 52 clipboard, and REP reliably.

<div class="ref-item" id="terminal-tmux_supports_graphemes"><a class="ref-name" href="#terminal-tmux_supports_graphemes">terminal.tmux_supports_graphemes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/color_caps.blood#L141" target="_blank" rel="noopener" title="terminal.tmux_supports_graphemes on GitHub">pkg/terminal/color_caps.blood ↗</a></div>

```blood sig
pub fn terminal.tmux_supports_graphemes(major: u16, minor: u16) -> bool
```

Whether tmux version `(major, minor)` clusters VS16/keycap/ZWJ/emoji-modifier sequences (>= 3.6).

<div class="ref-item" id="terminal-tone_color"><a class="ref-name" href="#terminal-tone_color">terminal.tone_color</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/screen.blood#L545" target="_blank" rel="noopener" title="terminal.tone_color on GitHub">pkg/terminal/screen.blood ↗</a></div>

```blood sig
pub fn terminal.tone_color(look: Look, t: ui.tokens.Tone) -> Color
```

A surface's colour at the look's depth; at 16 colours the terminal's own ground, as `Base`
is at every depth on a ground that follows the terminal. At 256 colours returns `Color.Rgb`
so the encoder quantizes against the active/pending palette while leaving literal
`Color.Palette` indices untouched.

<div class="ref-item" id="terminal-unpack_attr"><a class="ref-name" href="#terminal-unpack_attr">terminal.unpack_attr</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/cell.blood#L262" target="_blank" rel="noopener" title="terminal.unpack_attr on GitHub">pkg/terminal/cell.blood ↗</a></div>

```blood sig
pub fn terminal.unpack_attr(a: u64) -> Attr
```

<div class="ref-item" id="terminal-unpack_bg"><a class="ref-name" href="#terminal-unpack_bg">terminal.unpack_bg</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/cell.blood#L268" target="_blank" rel="noopener" title="terminal.unpack_bg on GitHub">pkg/terminal/cell.blood ↗</a></div>

```blood sig
pub fn terminal.unpack_bg(b: u64) -> Color
```

<div class="ref-item" id="terminal-unpack_bg_raw"><a class="ref-name" href="#terminal-unpack_bg_raw">terminal.unpack_bg_raw</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/cell.blood#L266" target="_blank" rel="noopener" title="terminal.unpack_bg_raw on GitHub">pkg/terminal/cell.blood ↗</a></div>

```blood sig
pub fn terminal.unpack_bg_raw(b: u64) -> u32
```

<div class="ref-item" id="terminal-unpack_color"><a class="ref-name" href="#terminal-unpack_color">terminal.unpack_color</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/cell.blood#L215" target="_blank" rel="noopener" title="terminal.unpack_color on GitHub">pkg/terminal/cell.blood ↗</a></div>

```blood sig
pub fn terminal.unpack_color(raw: u32) -> Color
```

Unpacks a 32-bit color word produced by `pack_color`; unknown tags yield `Color.Default`.
Because `pack_color` stores `Color.Ansi { idx }` for `16..=255` with
`ui.tokens.COLOR_TAG_PALETTE`, those words unpack as `Color.Palette { idx }` (including via
`unpack_fg`, `unpack_bg`, and `unpack_style`).

<div class="ref-item" id="terminal-unpack_fg"><a class="ref-name" href="#terminal-unpack_fg">terminal.unpack_fg</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/cell.blood#L267" target="_blank" rel="noopener" title="terminal.unpack_fg on GitHub">pkg/terminal/cell.blood ↗</a></div>

```blood sig
pub fn terminal.unpack_fg(b: u64) -> Color
```

<div class="ref-item" id="terminal-unpack_fg_raw"><a class="ref-name" href="#terminal-unpack_fg_raw">terminal.unpack_fg_raw</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/cell.blood#L265" target="_blank" rel="noopener" title="terminal.unpack_fg_raw on GitHub">pkg/terminal/cell.blood ↗</a></div>

```blood sig
pub fn terminal.unpack_fg_raw(b: u64) -> u32
```

<div class="ref-item" id="terminal-unpack_flags"><a class="ref-name" href="#terminal-unpack_flags">terminal.unpack_flags</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/cell.blood#L264" target="_blank" rel="noopener" title="terminal.unpack_flags on GitHub">pkg/terminal/cell.blood ↗</a></div>

```blood sig
pub fn terminal.unpack_flags(a: u64) -> u16
```

<div class="ref-item" id="terminal-unpack_glyph"><a class="ref-name" href="#terminal-unpack_glyph">terminal.unpack_glyph</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/cell.blood#L259" target="_blank" rel="noopener" title="terminal.unpack_glyph on GitHub">pkg/terminal/cell.blood ↗</a></div>

```blood sig
pub fn terminal.unpack_glyph(a: u64) -> u32
```

<div class="ref-item" id="terminal-unpack_style"><a class="ref-name" href="#terminal-unpack_style">terminal.unpack_style</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/cell.blood#L269" target="_blank" rel="noopener" title="terminal.unpack_style on GitHub">pkg/terminal/cell.blood ↗</a></div>

```blood sig
pub fn terminal.unpack_style(a: u64, b: u64) -> Style
```

<div class="ref-item" id="terminal-unpack_width"><a class="ref-name" href="#terminal-unpack_width">terminal.unpack_width</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/cell.blood#L263" target="_blank" rel="noopener" title="terminal.unpack_width on GitHub">pkg/terminal/cell.blood ↗</a></div>

```blood sig
pub fn terminal.unpack_width(a: u64) -> u8
```

<div class="ref-item" id="terminal-verify_damage"><a class="ref-name" href="#terminal-verify_damage">terminal.verify_damage</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/grid.blood#L420" target="_blank" rel="noopener" title="terminal.verify_damage on GitHub">pkg/terminal/grid.blood ↗</a></div>

```blood sig
pub fn terminal.verify_damage(g: Grid) -> bool
```

Debug check: every row whose cells differ between `front` and `next` has its damage bit set,
and no out-of-range trailing bits are set in `row_damage`.

<div class="ref-item" id="terminal-verify_invariants"><a class="ref-name" href="#terminal-verify_invariants">terminal.verify_invariants</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/grid.blood#L443" target="_blank" rel="noopener" title="terminal.verify_invariants on GitHub">pkg/terminal/grid.blood ↗</a></div>

```blood sig
pub fn terminal.verify_invariants(g: Grid) -> bool
```

Verifies buffer lengths, `verify_damage`, and the wide-glyph pairing invariant across `next`:
`width` is `0 | 1 | 2`, and `width(c) == 2 <==> (c + 1 < cols && width(c + 1) == 0)`.

<div class="ref-item" id="terminal-vline"><a class="ref-name" href="#terminal-vline">terminal.vline</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/draw.blood#L639" target="_blank" rel="noopener" title="terminal.vline on GitHub">pkg/terminal/draw.blood ↗</a></div>

```blood sig
pub fn terminal.vline(mut g: Grid, col: u64, row: u64, len: u64, border: Border, style: Style)
```

<div class="ref-item" id="terminal-winsize_cells"><a class="ref-name" href="#terminal-winsize_cells">terminal.winsize_cells</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/host.blood#L26" target="_blank" rel="noopener" title="terminal.winsize_cells on GitHub">pkg/terminal/host.blood ↗</a></div>

```blood sig
pub fn terminal.winsize_cells(cols: u16, rows: u16) -> Winsize
```

<div class="ref-item" id="terminal-write_caps_probe"><a class="ref-name" href="#terminal-write_caps_probe">terminal.write_caps_probe</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/color_caps.blood#L1114" target="_blank" rel="noopener" title="terminal.write_caps_probe on GitHub">pkg/terminal/color_caps.blood ↗</a></div>

```blood sig
pub fn terminal.write_caps_probe(mut out: std.bytes.Bytes)
```

No visible probe, every question on: today's behaviour.

<div class="ref-item" id="terminal-write_caps_probe_extended"><a class="ref-name" href="#terminal-write_caps_probe_extended">terminal.write_caps_probe_extended</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/color_caps.blood#L1187" target="_blank" rel="noopener" title="terminal.write_caps_probe_extended on GitHub">pkg/terminal/color_caps.blood ↗</a></div>

```blood sig
pub fn terminal.write_caps_probe_extended(mut out: std.bytes.Bytes, options: ExtendedProbeOptions)
```

Emits the full OpenTUI capability probe batch: theme colours, startup cursor report, DECRQM
modes, XTGETTCAP colour/clipboard, XTVERSION, Kitty keyboard and graphics, Sixel geometry,
OSC 66 width probes, notification/program-status queries, and the trailing DA1 sentinel.
Note: when `options.explicit_width` is true, the OSC 66 probe writes two spaces at row 2 col 1
between DECSC/DECRC (`ESC 7` / `ESC 8`), which restores cursor state (not overwritten cells)
and uses the terminal's saved-cursor slot (shared across screens on some multiplexers such as
tmux and GNU screen). Run on the alternate screen before first paint; set
`explicit_width: false` on primary-screen, inline, or live surfaces.

<div class="ref-item" id="terminal-write_caps_probe_options"><a class="ref-name" href="#terminal-write_caps_probe_options">terminal.write_caps_probe_options</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/color_caps.blood#L1129" target="_blank" rel="noopener" title="terminal.write_caps_probe_options on GitHub">pkg/terminal/color_caps.blood ↗</a></div>

```blood sig
pub fn terminal.write_caps_probe_options(mut out: std.bytes.Bytes, opts: HostOptions)
```

No visible probe on terminals that handle DCS queries. The capability queries (XTGETTCAP RGB
and Tc, XTVERSION, OSC 11, and DECRQM, with pixel mouse only under `mouse`) under `probes`;
the guard's probe (sync under `probes`, Kitty keyboard flags under `kitty`, then DA1) last.
Pure: does not inspect `std.sys.Env` for GNU screen (`Host.open`, `Host.open_options`, and
`host_open_fds` skip `XTGETTCAP` when `caps_from_env().in_screen` is true).

<div class="ref-item" id="terminal-write_cell_utf8"><a class="ref-name" href="#terminal-write_cell_utf8">terminal.write_cell_utf8</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/grid.blood#L557" target="_blank" rel="noopener" title="terminal.write_cell_utf8 on GitHub">pkg/terminal/grid.blood ↗</a></div>

```blood sig
pub fn terminal.write_cell_utf8(g: Grid, a: u64, mut out: std.bytes.Bytes)
```

Appends the UTF-8 encoding of cell lane `a` directly into `out` (`0` heap allocations when
`out` has spare capacity; writes nothing for `width == 0` continuation cells).

<div class="ref-item" id="terminal-write_clipboard_query"><a class="ref-name" href="#terminal-write_clipboard_query">terminal.write_clipboard_query</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/encode.blood#L1022" target="_blank" rel="noopener" title="terminal.write_clipboard_query on GitHub">pkg/terminal/encode.blood ↗</a></div>

```blood sig
pub fn terminal.write_clipboard_query(mut out: std.bytes.Bytes, target: ClipboardTarget, mux: Mux)
```

Appends an OSC 52 clipboard read query (`ESC ] 52 ; <target> ; ? BEL`) wrapped for `mux`.

<div class="ref-item" id="terminal-write_clipboard_target"><a class="ref-name" href="#terminal-write_clipboard_target">terminal.write_clipboard_target</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/encode.blood#L1002" target="_blank" rel="noopener" title="terminal.write_clipboard_target on GitHub">pkg/terminal/encode.blood ↗</a></div>

```blood sig
pub fn terminal.write_clipboard_target(mut out: std.bytes.Bytes, target: ClipboardTarget, payload: [u8], mux: Mux) -> bool
```

Appends an OSC 52 clipboard write sequence for raw `payload` bytes, standard-base64 encoding
them on the wire and wrapping for `mux`. An empty `payload` emits `ESC ] 52 ; <target> ; BEL`,
which clears the targeted selection in XTerm OSC 52. Writes directly to `out` when passthrough
is inactive (`Mux.None` / `Mux.Zellij`); under `Mux.Tmux` and `Mux.Screen`, stages the
unwrapped sequence before wrapping (temporarily holding both buffers). Accepts up to `u32.MAX`
raw bytes (`clip_seq_for` enforces `CLIPBOARD_MAX_BYTES`); returns `false` above `u32.MAX`.

<div class="ref-item" id="terminal-write_cursor_color"><a class="ref-name" href="#terminal-write_cursor_color">terminal.write_cursor_color</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/encode.blood#L294" target="_blank" rel="noopener" title="terminal.write_cursor_color on GitHub">pkg/terminal/encode.blood ↗</a></div>

```blood sig
pub fn terminal.write_cursor_color(mut out: std.bytes.Bytes, r: u8, g: u8, b: u8)
```

Appends OSC 12 cursor color (`ESC ] 12 ; #rrggbb BEL`).

<div class="ref-item" id="terminal-write_cursor_color_reset"><a class="ref-name" href="#terminal-write_cursor_color_reset">terminal.write_cursor_color_reset</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/encode.blood#L303" target="_blank" rel="noopener" title="terminal.write_cursor_color_reset on GitHub">pkg/terminal/encode.blood ↗</a></div>

```blood sig
pub fn terminal.write_cursor_color_reset(mut out: std.bytes.Bytes)
```

Appends OSC 112 cursor color reset (`ESC ] 112 BEL`).

<div class="ref-item" id="terminal-write_cursor_shape"><a class="ref-name" href="#terminal-write_cursor_shape">terminal.write_cursor_shape</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/encode.blood#L236" target="_blank" rel="noopener" title="terminal.write_cursor_shape on GitHub">pkg/terminal/encode.blood ↗</a></div>

```blood sig
pub fn terminal.write_cursor_shape(mut out: std.bytes.Bytes, shape: CursorShape)
```

Appends DECSCUSR (`CSI <code> SP q`), `0..6` in `CursorShape` order.

<div class="ref-item" id="terminal-write_explicit_width"><a class="ref-name" href="#terminal-write_explicit_width">terminal.write_explicit_width</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/encode.blood#L348" target="_blank" rel="noopener" title="terminal.write_explicit_width on GitHub">pkg/terminal/encode.blood ↗</a></div>

```blood sig
pub fn terminal.write_explicit_width(mut out: std.bytes.Bytes, width: u32, text: str)
```

Appends OSC 66 explicit-width text (`ESC ] 66 ; w=N ; text ST`), clamping `w` to 7 and padding
with trailing spaces when `width > 7` (kitty/foot contract). Writes nothing when `width == 0`,
and writes `width` ASCII spaces when the sanitized payload is empty. Payloads whose sanitized
text exceeds 4096 bytes fall back to `'?'` without growing the appended payload past 4096 bytes
(existing bytes in `out`, OSC 66 framing, and width padding are additional). Intended for
direct terminal output (not multiplexer passthrough).

<div class="ref-item" id="terminal-write_ground"><a class="ref-name" href="#terminal-write_ground">terminal.write_ground</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/color_caps.blood#L1428" target="_blank" rel="noopener" title="terminal.write_ground on GitHub">pkg/terminal/color_caps.blood ↗</a></div>

```blood sig
pub fn terminal.write_ground(mut out: std.bytes.Bytes, rgb: u32)
```

`OSC 11 ; rgb:rr/gg/bb ST`: sets the terminal's background to `rgb`.

<div class="ref-item" id="terminal-write_kitty_keyboard"><a class="ref-name" href="#terminal-write_kitty_keyboard">terminal.write_kitty_keyboard</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/input.blood#L496" target="_blank" rel="noopener" title="terminal.write_kitty_keyboard on GitHub">pkg/terminal/input.blood ↗</a></div>

```blood sig
pub fn terminal.write_kitty_keyboard(mut out: std.bytes.Bytes, flags: u64)
```

Appends `CSI > flags u` (push Kitty keyboard flags; 1 disambiguates escape codes) or, with
`flags == 0`, `CSI < u` (pop them on exit).

<div class="ref-item" id="terminal-write_link_close"><a class="ref-name" href="#terminal-write_link_close">terminal.write_link_close</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/encode.blood#L876" target="_blank" rel="noopener" title="terminal.write_link_close on GitHub">pkg/terminal/encode.blood ↗</a></div>

```blood sig
pub fn terminal.write_link_close(mut out: std.bytes.Bytes)
```

Appends the OSC 8 hyperlink closer (`ESC ] 8 ; ; ST`) for direct terminal output.

<div class="ref-item" id="terminal-write_link_open"><a class="ref-name" href="#terminal-write_link_open">terminal.write_link_open</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/encode.blood#L871" target="_blank" rel="noopener" title="terminal.write_link_open on GitHub">pkg/terminal/encode.blood ↗</a></div>

```blood sig
pub fn terminal.write_link_open(mut out: std.bytes.Bytes, id: u32, url: str)
```

Appends an OSC 8 hyperlink opener with optional `id=<id>` parameter and sanitized URL for
direct terminal output. Passing `id == 0` (or a URL that is empty after sanitization) omits
`id=`.

<div class="ref-item" id="terminal-write_mouse_pointer"><a class="ref-name" href="#terminal-write_mouse_pointer">terminal.write_mouse_pointer</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/encode.blood#L675" target="_blank" rel="noopener" title="terminal.write_mouse_pointer on GitHub">pkg/terminal/encode.blood ↗</a></div>

```blood sig
pub fn terminal.write_mouse_pointer(mut out: std.bytes.Bytes, style: str) -> bool
```

Appends an OSC 22 mouse-pointer style (`ESC ] 22 ; style ST`) for direct terminal output (not
multiplexer passthrough). Accepts empty `style` (reset) or ASCII `[a-zA-Z0-9_-]` pointer names
up to 64 bytes (matching `pkg/vt`). Returns `true` when emitted; returns `false` and leaves
`out` untouched on longer names or any disallowed byte (including escapes, controls, `?`, `;`,
`,`, `<`, `>`, `=`) so malformed names are never rewritten into another pointer style.

<div class="ref-item" id="terminal-write_mouse_pointer_reset"><a class="ref-name" href="#terminal-write_mouse_pointer_reset">terminal.write_mouse_pointer_reset</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/encode.blood#L684" target="_blank" rel="noopener" title="terminal.write_mouse_pointer_reset on GitHub">pkg/terminal/encode.blood ↗</a></div>

```blood sig
pub fn terminal.write_mouse_pointer_reset(mut out: std.bytes.Bytes)
```

Appends OSC 22 mouse-pointer reset (`ESC ] 22 ; ST`) for direct terminal output.

<div class="ref-item" id="terminal-write_notification"><a class="ref-name" href="#terminal-write_notification">terminal.write_notification</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/encode.blood#L641" target="_blank" rel="noopener" title="terminal.write_notification on GitHub">pkg/terminal/encode.blood ↗</a></div>

```blood sig
pub fn terminal.write_notification(mut out: std.bytes.Bytes, proto: NotifyProto, mux: Mux, title: str, body: str, id: u64) -> bool
```

Appends a sanitized desktop notification using the `blood` OSC 99 id prefix.

<div class="ref-item" id="terminal-write_notification_with_prefix"><a class="ref-name" href="#terminal-write_notification_with_prefix">terminal.write_notification_with_prefix</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/encode.blood#L586" target="_blank" rel="noopener" title="terminal.write_notification_with_prefix on GitHub">pkg/terminal/encode.blood ↗</a></div>

```blood sig
pub fn terminal.write_notification_with_prefix(mut out: std.bytes.Bytes, proto: NotifyProto, mux: Mux, prefix: str, title: Option<str>, body: str, id: u64) -> bool
```

Appends a desktop notification (`OSC 9`, `OSC 777`, or `OSC 99`) wrapped for `mux` with
`prefix` (filtered to `[a-zA-Z0-9_\-+.]` and capped to a conservative 99-byte Kitty OSC 99
identifier budget) before the numeric id in OSC 99. For `OSC 9` and `OSC 777`, replaces
C0/DEL/C1 controls (and `;` in OSC 777) with spaces, degrades non-ASCII to spaces inside GNU
screen (which truncates wide scalars to their low byte), and prepends a space when OSC 9 text
starts with an ASCII digit so ConEmu-compatible parsers do not treat it as a command. For
`OSC 99`, base64-encodes pre-encoding UTF-8 chunks (`<= 2048` raw bytes on scalar boundaries)
and wraps each chunk independently for `mux` so wire framing stays ASCII-safe without mutating
payload bytes. A `None` title places `body` in the first OSC 777 field with an empty second
field (`ESC ] 777 ; notify ; <body> ; ST`), emits no OSC 99 title chunk, and is treated as an
empty title for OSC 9.

<div class="ref-item" id="terminal-write_palette"><a class="ref-name" href="#terminal-write_palette">terminal.write_palette</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/color_caps.blood#L1543" target="_blank" rel="noopener" title="terminal.write_palette on GitHub">pkg/terminal/color_caps.blood ↗</a></div>

```blood sig
pub fn terminal.write_palette(e: Encoder, mut out: std.bytes.Bytes)
```

OSC 4 setting every slot of the palette (`ESC ] 4 ; 16 ; rgb:rr/gg/bb ; 17 ; .. ST`), then
OSC 4 asking for the last slot back. Nothing for an empty palette or on `Mono` / `C16` depth.

<div class="ref-item" id="terminal-write_passthrough"><a class="ref-name" href="#terminal-write_passthrough">terminal.write_passthrough</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/encode.blood#L259" target="_blank" rel="noopener" title="terminal.write_passthrough on GitHub">pkg/terminal/encode.blood ↗</a></div>

```blood sig
pub fn terminal.write_passthrough(mut out: std.bytes.Bytes, raw: [u8], mux: Mux)
```

Wraps `raw` for multiplexer passthrough: unchanged for `Mux.None` / `Mux.Zellij`, one
`ESC P tmux; ... ESC \\` envelope with doubled ESC bytes for `Mux.Tmux`, and
`SCREEN_PASSTHROUGH_CHUNK`-byte `ESC P ... ESC \\` chunks for `Mux.Screen` without splitting a
trailing ESC across a chunk boundary.

<div class="ref-item" id="terminal-write_private_mode"><a class="ref-name" href="#terminal-write_private_mode">terminal.write_private_mode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/encode.blood#L224" target="_blank" rel="noopener" title="terminal.write_private_mode on GitHub">pkg/terminal/encode.blood ↗</a></div>

```blood sig
pub fn terminal.write_private_mode(mut out: std.bytes.Bytes, mode: u64, on: bool)
```

Appends DEC private mode set (`CSI ? n h`) or reset (`CSI ? n l`).

<div class="ref-item" id="terminal-write_probe"><a class="ref-name" href="#terminal-write_probe">terminal.write_probe</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/input.blood#L485" target="_blank" rel="noopener" title="terminal.write_probe on GitHub">pkg/terminal/input.blood ↗</a></div>

```blood sig
pub fn terminal.write_probe(mut out: std.bytes.Bytes)
```

Appends the startup probe: DECRQM for synchronized output (`CSI ? 2026 $ p`), the Kitty flags
query (`CSI ? u`) and DA1 (`CSI c`). Replies arrive as `Event.Mode`, `Event.KittyFlags` and
`Event.DeviceAttrs {}`; DA1 comes last, so a terminal that skipped the others doesn't support them.
The guard's startup probe with every question on: today's behaviour.

<div class="ref-item" id="terminal-write_probe_options"><a class="ref-name" href="#terminal-write_probe_options">terminal.write_probe_options</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/input.blood#L488" target="_blank" rel="noopener" title="terminal.write_probe_options on GitHub">pkg/terminal/input.blood ↗</a></div>

```blood sig
pub fn terminal.write_probe_options(mut out: std.bytes.Bytes, opts: HostOptions)
```

`opts` gates the mode and flags questions; DA1 always ends whatever was asked.

<div class="ref-item" id="terminal-write_program_resume"><a class="ref-name" href="#terminal-write_program_resume">terminal.write_program_resume</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/encode.blood#L839" target="_blank" rel="noopener" title="terminal.write_program_resume on GitHub">pkg/terminal/encode.blood ↗</a></div>

```blood sig
pub fn terminal.write_program_resume(mut out: std.bytes.Bytes, pid: u64, time: u64, resume: ProgramResume, mac_hex: Option<str>) -> bool
```

Appends an OSC 7577 program resume report for direct terminal output (not multiplexer
passthrough): `pid` and `time`, then `clear=1` or base64 `argv`/`cwd`, and optional
caller-computed keyed authentication tag `mac_hex` (any non-empty even-length ASCII hex digest;
byte length is chosen by the caller's MAC scheme), terminated by ST. Pass `.None` explicitly to
emit an unsigned report. Returns `true` when emitted; returns `false` and leaves `out`
untouched on `.Some("")`, odd-length, or non-hex `mac_hex` so empty or malformed MACs are never
silently stripped or downgraded to unsigned.

<div class="ref-item" id="terminal-write_program_resume_body"><a class="ref-name" href="#terminal-write_program_resume_body">terminal.write_program_resume_body</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/encode.blood#L802" target="_blank" rel="noopener" title="terminal.write_program_resume_body on GitHub">pkg/terminal/encode.blood ↗</a></div>

```blood sig
pub fn terminal.write_program_resume_body(mut out: std.bytes.Bytes, pid: u64, time: u64, resume: ProgramResume)
```

Appends the OSC 7577 program resume body without framing or `mac`: `pid` and `time`,
then `clear=1` for `ProgramResume.Clear`, else comma-separated base64 `argv` and optional
base64 `cwd`. Callers compute a keyed authentication tag (for example, HMAC or a session-keyed
digest over these exact body bytes) before passing the hex tag as `mac_hex` to
`write_program_resume`.

<div class="ref-item" id="terminal-write_program_status"><a class="ref-name" href="#terminal-write_program_status">terminal.write_program_status</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/encode.blood#L722" target="_blank" rel="noopener" title="terminal.write_program_status on GitHub">pkg/terminal/encode.blood ↗</a></div>

```blood sig
pub fn terminal.write_program_status(mut out: std.bytes.Bytes, status: ProgramStatus) -> bool
```

Appends an OSC 7501 program status report for direct terminal output (not multiplexer
passthrough): required `state`, optional `id`, optional `kind`, optional `progress` (clamped
to `0..=100`), optional `app`, optional base64 `title`, and optional base64 `msg`. Validates
fields against the closed OSC 7501 grammar (`pkg/vt/protocol/osc_ext.blood`): `kind` is allowed
only when `state` is `.Blocked`; `progress` is allowed only when `state` is `.Working` or
`.Blocked`; `.Some` `app` (`1..=32` B) must use `[a-zA-Z0-9_\-+.]`; `.Some` `id` must be
`/`-separated non-empty `[a-zA-Z0-9_\-+.]` segments (`<= 32` B/segment, depth `<= 8`, total
`<= 128` B); and `.Some` `title` (`1..=192` B) and `message` (`1..=2048` B) must be non-empty
valid UTF-8 with no C0/DEL/C1 controls (keeping the encoded body within 4087 bytes). Returns
`true` when emitted; any violation (including `.Some("")` or out-of-state `kind`/`progress`)
returns `false` and leaves `out` untouched.

<div class="ref-item" id="terminal-write_program_status_clear"><a class="ref-name" href="#terminal-write_program_status_clear">terminal.write_program_status_clear</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/encode.blood#L777" target="_blank" rel="noopener" title="terminal.write_program_status_clear on GitHub">pkg/terminal/encode.blood ↗</a></div>

```blood sig
pub fn terminal.write_program_status_clear(mut out: std.bytes.Bytes, id: Option<str>) -> bool
```

Appends an OSC 7501 clear report for `id` (pass `.None` explicitly to clear the root record)
for direct terminal output. Returns `true` when emitted; returns `false` and leaves `out`
untouched if `id` is `.Some("")` or violates the OSC 7501 id grammar so an invalid child id
cannot clear the root or collide with another record.

<div class="ref-item" id="terminal-write_program_status_query"><a class="ref-name" href="#terminal-write_program_status_query">terminal.write_program_status_query</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/encode.blood#L786" target="_blank" rel="noopener" title="terminal.write_program_status_query on GitHub">pkg/terminal/encode.blood ↗</a></div>

```blood sig
pub fn terminal.write_program_status_query(mut out: std.bytes.Bytes)
```

Appends the OSC 7501 support query (`ESC ] 7501 ; ? ST`) for direct terminal output.

<div class="ref-item" id="terminal-write_progress"><a class="ref-name" href="#terminal-write_progress">terminal.write_progress</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/encode.blood#L916" target="_blank" rel="noopener" title="terminal.write_progress on GitHub">pkg/terminal/encode.blood ↗</a></div>

```blood sig
pub fn terminal.write_progress(mut out: std.bytes.Bytes, state: ProgressState)
```

Appends OSC 9;4 (progress state and percent) terminated by ST, clamping percentages to 100.

<div class="ref-item" id="terminal-write_sgr"><a class="ref-name" href="#terminal-write_sgr">terminal.write_sgr</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/encode.blood#L1328" target="_blank" rel="noopener" title="terminal.write_sgr on GitHub">pkg/terminal/encode.blood ↗</a></div>

```blood sig
pub fn terminal.write_sgr(mut e: Encoder, a: u64, b: u64, mut out: std.bytes.Bytes)
```

Brings the pen to cell `(a, b)` with one merged `CSI ..m`: the reset form when the pen is
unknown, else the shorter of the delta and the reset form (the delta on a tie), the reset
written only when it can be shorter (`td_reset_may_win`).

<div class="ref-item" id="terminal-write_split_clear_line"><a class="ref-name" href="#terminal-write_split_clear_line">terminal.write_split_clear_line</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/split_scrollback.blood#L192" target="_blank" rel="noopener" title="terminal.write_split_clear_line on GitHub">pkg/terminal/split_scrollback.blood ↗</a></div>

```blood sig
pub fn terminal.write_split_clear_line(mut out: std.bytes.Bytes)
```

Appends `CSI 2K` to clear the whole current line.

<div class="ref-item" id="terminal-write_split_clear_row"><a class="ref-name" href="#terminal-write_split_clear_row">terminal.write_split_clear_row</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/split_scrollback.blood#L200" target="_blank" rel="noopener" title="terminal.write_split_clear_row on GitHub">pkg/terminal/split_scrollback.blood ↗</a></div>

```blood sig
pub fn terminal.write_split_clear_row(mut out: std.bytes.Bytes, row: u32)
```

Moves to column 1 of 1-based `row` (`CSI row ; 1 H`, clamped into `1..=SPLIT_FOOTER_BOTTOM_ROW`)
and appends `CSI 2K` to clear it. `row` is 1-based (matching OpenTUI parity, unlike
`pkg/terminal`'s 0-based grid and `td_cup` helpers).

<div class="ref-item" id="terminal-write_split_linefeeds_at_bottom"><a class="ref-name" href="#terminal-write_split_linefeeds_at_bottom">terminal.write_split_linefeeds_at_bottom</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/split_scrollback.blood#L180" target="_blank" rel="noopener" title="terminal.write_split_linefeeds_at_bottom on GitHub">pkg/terminal/split_scrollback.blood ↗</a></div>

```blood sig
pub fn terminal.write_split_linefeeds_at_bottom(mut out: std.bytes.Bytes, lines: u32)
```

Appends `CSI 65535 H` followed by `lines` line feeds (clamped to `SPLIT_FOOTER_BOTTOM_ROW`) to
scroll rows up into scrollback without `CSI S` (which xterm.js treats as deleting top rows).
Assumes no active DECSTBM scroll region, DECOM off, and caller-owned SGR/BCE and
synchronized-output framing; callers repaint the footer after scrolling. Does nothing when
`lines` is `0`.

<div class="ref-item" id="terminal-write_split_scroll_down"><a class="ref-name" href="#terminal-write_split_scroll_down">terminal.write_split_scroll_down</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/split_scrollback.blood#L165" target="_blank" rel="noopener" title="terminal.write_split_scroll_down on GitHub">pkg/terminal/split_scrollback.blood ↗</a></div>

```blood sig
pub fn terminal.write_split_scroll_down(mut out: std.bytes.Bytes, lines: u32)
```

Appends `CSI n T` (SD) to scroll `lines` rows down (clamped to `SPLIT_FOOTER_BOTTOM_ROW`). Does
nothing when `lines` is `0`. Assumes no active DECSTBM scroll region, DECOM off, and
caller-owned SGR/BCE and synchronized-output framing.

<div class="ref-item" id="terminal-write_split_viewport_scroll"><a class="ref-name" href="#terminal-write_split_viewport_scroll">terminal.write_split_viewport_scroll</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/split_scrollback.blood#L216" target="_blank" rel="noopener" title="terminal.write_split_viewport_scroll on GitHub">pkg/terminal/split_scrollback.blood ↗</a></div>

```blood sig
pub fn terminal.write_split_viewport_scroll(mut out: std.bytes.Bytes, source_top_line: u32, target_top_line: u32, scroll_lines: u32)
```

Appends the escape sequence for a split footer viewport-scroll transition. `source_top_line`
and `target_top_line` are the footer's top screen row: moving the footer top row down
(`source_top_line < target_top_line`) emits `CSI n T`, while moving it up emits line feeds at
row `65535`. `scroll_lines` is emitted verbatim (clamped to `SPLIT_FOOTER_BOTTOM_ROW`) rather
than bounded by `|target_top_line - source_top_line|`. Nothing is appended when `scroll_lines`
is `0` or the top lines match. Assumes no active DECSTBM scroll region, DECOM off, and
caller-owned SGR/BCE and synchronized-output framing. The line-feed path leaves the cursor on
the bottom row, so callers must reposition it afterwards.

<div class="ref-item" id="terminal-write_title"><a class="ref-name" href="#terminal-write_title">terminal.write_title</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/encode.blood#L655" target="_blank" rel="noopener" title="terminal.write_title on GitHub">pkg/terminal/encode.blood ↗</a></div>

```blood sig
pub fn terminal.write_title(mut out: std.bytes.Bytes, title: str)
```

Appends OSC 2 (window title) with `title` sanitized through `push_sanitized`, terminated by
ST, so no control or escape can end the string or inject another sequence.

<div class="ref-item" id="terminal-write_title_osc0"><a class="ref-name" href="#terminal-write_title_osc0">terminal.write_title_osc0</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/encode.blood#L664" target="_blank" rel="noopener" title="terminal.write_title_osc0 on GitHub">pkg/terminal/encode.blood ↗</a></div>

```blood sig
pub fn terminal.write_title_osc0(mut out: std.bytes.Bytes, title: str)
```

Appends sanitized OSC 0 window title terminated by BEL (`title` sanitized through
`push_sanitized`, matching `write_title`; for direct terminal output rather than GNU Screen
DCS passthrough).


## Constants

<div class="ref-item" id="terminal-ANSI_BLACK"><a class="ref-name" href="#terminal-ANSI_BLACK">terminal.ANSI_BLACK</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/cell.blood#L29" target="_blank" rel="noopener" title="terminal.ANSI_BLACK on GitHub">pkg/terminal/cell.blood ↗</a></div>

```blood sig
pub const terminal.ANSI_BLACK: u8
```

<div class="ref-item" id="terminal-ANSI_BLUE"><a class="ref-name" href="#terminal-ANSI_BLUE">terminal.ANSI_BLUE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/cell.blood#L33" target="_blank" rel="noopener" title="terminal.ANSI_BLUE on GitHub">pkg/terminal/cell.blood ↗</a></div>

```blood sig
pub const terminal.ANSI_BLUE: u8
```

<div class="ref-item" id="terminal-ANSI_BRIGHT_BLACK"><a class="ref-name" href="#terminal-ANSI_BRIGHT_BLACK">terminal.ANSI_BRIGHT_BLACK</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/cell.blood#L37" target="_blank" rel="noopener" title="terminal.ANSI_BRIGHT_BLACK on GitHub">pkg/terminal/cell.blood ↗</a></div>

```blood sig
pub const terminal.ANSI_BRIGHT_BLACK: u8
```

<div class="ref-item" id="terminal-ANSI_BRIGHT_BLUE"><a class="ref-name" href="#terminal-ANSI_BRIGHT_BLUE">terminal.ANSI_BRIGHT_BLUE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/cell.blood#L41" target="_blank" rel="noopener" title="terminal.ANSI_BRIGHT_BLUE on GitHub">pkg/terminal/cell.blood ↗</a></div>

```blood sig
pub const terminal.ANSI_BRIGHT_BLUE: u8
```

<div class="ref-item" id="terminal-ANSI_BRIGHT_CYAN"><a class="ref-name" href="#terminal-ANSI_BRIGHT_CYAN">terminal.ANSI_BRIGHT_CYAN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/cell.blood#L43" target="_blank" rel="noopener" title="terminal.ANSI_BRIGHT_CYAN on GitHub">pkg/terminal/cell.blood ↗</a></div>

```blood sig
pub const terminal.ANSI_BRIGHT_CYAN: u8
```

<div class="ref-item" id="terminal-ANSI_BRIGHT_GREEN"><a class="ref-name" href="#terminal-ANSI_BRIGHT_GREEN">terminal.ANSI_BRIGHT_GREEN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/cell.blood#L39" target="_blank" rel="noopener" title="terminal.ANSI_BRIGHT_GREEN on GitHub">pkg/terminal/cell.blood ↗</a></div>

```blood sig
pub const terminal.ANSI_BRIGHT_GREEN: u8
```

<div class="ref-item" id="terminal-ANSI_BRIGHT_MAGENTA"><a class="ref-name" href="#terminal-ANSI_BRIGHT_MAGENTA">terminal.ANSI_BRIGHT_MAGENTA</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/cell.blood#L42" target="_blank" rel="noopener" title="terminal.ANSI_BRIGHT_MAGENTA on GitHub">pkg/terminal/cell.blood ↗</a></div>

```blood sig
pub const terminal.ANSI_BRIGHT_MAGENTA: u8
```

<div class="ref-item" id="terminal-ANSI_BRIGHT_RED"><a class="ref-name" href="#terminal-ANSI_BRIGHT_RED">terminal.ANSI_BRIGHT_RED</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/cell.blood#L38" target="_blank" rel="noopener" title="terminal.ANSI_BRIGHT_RED on GitHub">pkg/terminal/cell.blood ↗</a></div>

```blood sig
pub const terminal.ANSI_BRIGHT_RED: u8
```

<div class="ref-item" id="terminal-ANSI_BRIGHT_WHITE"><a class="ref-name" href="#terminal-ANSI_BRIGHT_WHITE">terminal.ANSI_BRIGHT_WHITE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/cell.blood#L44" target="_blank" rel="noopener" title="terminal.ANSI_BRIGHT_WHITE on GitHub">pkg/terminal/cell.blood ↗</a></div>

```blood sig
pub const terminal.ANSI_BRIGHT_WHITE: u8
```

<div class="ref-item" id="terminal-ANSI_BRIGHT_YELLOW"><a class="ref-name" href="#terminal-ANSI_BRIGHT_YELLOW">terminal.ANSI_BRIGHT_YELLOW</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/cell.blood#L40" target="_blank" rel="noopener" title="terminal.ANSI_BRIGHT_YELLOW on GitHub">pkg/terminal/cell.blood ↗</a></div>

```blood sig
pub const terminal.ANSI_BRIGHT_YELLOW: u8
```

<div class="ref-item" id="terminal-ANSI_CYAN"><a class="ref-name" href="#terminal-ANSI_CYAN">terminal.ANSI_CYAN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/cell.blood#L35" target="_blank" rel="noopener" title="terminal.ANSI_CYAN on GitHub">pkg/terminal/cell.blood ↗</a></div>

```blood sig
pub const terminal.ANSI_CYAN: u8
```

<div class="ref-item" id="terminal-ANSI_GREEN"><a class="ref-name" href="#terminal-ANSI_GREEN">terminal.ANSI_GREEN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/cell.blood#L31" target="_blank" rel="noopener" title="terminal.ANSI_GREEN on GitHub">pkg/terminal/cell.blood ↗</a></div>

```blood sig
pub const terminal.ANSI_GREEN: u8
```

<div class="ref-item" id="terminal-ANSI_MAGENTA"><a class="ref-name" href="#terminal-ANSI_MAGENTA">terminal.ANSI_MAGENTA</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/cell.blood#L34" target="_blank" rel="noopener" title="terminal.ANSI_MAGENTA on GitHub">pkg/terminal/cell.blood ↗</a></div>

```blood sig
pub const terminal.ANSI_MAGENTA: u8
```

<div class="ref-item" id="terminal-ANSI_RED"><a class="ref-name" href="#terminal-ANSI_RED">terminal.ANSI_RED</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/cell.blood#L30" target="_blank" rel="noopener" title="terminal.ANSI_RED on GitHub">pkg/terminal/cell.blood ↗</a></div>

```blood sig
pub const terminal.ANSI_RED: u8
```

<div class="ref-item" id="terminal-ANSI_WHITE"><a class="ref-name" href="#terminal-ANSI_WHITE">terminal.ANSI_WHITE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/cell.blood#L36" target="_blank" rel="noopener" title="terminal.ANSI_WHITE on GitHub">pkg/terminal/cell.blood ↗</a></div>

```blood sig
pub const terminal.ANSI_WHITE: u8
```

<div class="ref-item" id="terminal-ANSI_YELLOW"><a class="ref-name" href="#terminal-ANSI_YELLOW">terminal.ANSI_YELLOW</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/cell.blood#L32" target="_blank" rel="noopener" title="terminal.ANSI_YELLOW on GitHub">pkg/terminal/cell.blood ↗</a></div>

```blood sig
pub const terminal.ANSI_YELLOW: u8
```

<div class="ref-item" id="terminal-ATTR_BLINK"><a class="ref-name" href="#terminal-ATTR_BLINK">terminal.ATTR_BLINK</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/cell.blood#L66" target="_blank" rel="noopener" title="terminal.ATTR_BLINK on GitHub">pkg/terminal/cell.blood ↗</a></div>

```blood sig
pub const terminal.ATTR_BLINK: Attr
```

<div class="ref-item" id="terminal-ATTR_BOLD"><a class="ref-name" href="#terminal-ATTR_BOLD">terminal.ATTR_BOLD</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/cell.blood#L62" target="_blank" rel="noopener" title="terminal.ATTR_BOLD on GitHub">pkg/terminal/cell.blood ↗</a></div>

```blood sig
pub const terminal.ATTR_BOLD: Attr
```

<div class="ref-item" id="terminal-ATTR_DIM"><a class="ref-name" href="#terminal-ATTR_DIM">terminal.ATTR_DIM</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/cell.blood#L63" target="_blank" rel="noopener" title="terminal.ATTR_DIM on GitHub">pkg/terminal/cell.blood ↗</a></div>

```blood sig
pub const terminal.ATTR_DIM: Attr
```

<div class="ref-item" id="terminal-ATTR_HIDDEN"><a class="ref-name" href="#terminal-ATTR_HIDDEN">terminal.ATTR_HIDDEN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/cell.blood#L68" target="_blank" rel="noopener" title="terminal.ATTR_HIDDEN on GitHub">pkg/terminal/cell.blood ↗</a></div>

```blood sig
pub const terminal.ATTR_HIDDEN: Attr
```

<div class="ref-item" id="terminal-ATTR_ITALIC"><a class="ref-name" href="#terminal-ATTR_ITALIC">terminal.ATTR_ITALIC</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/cell.blood#L64" target="_blank" rel="noopener" title="terminal.ATTR_ITALIC on GitHub">pkg/terminal/cell.blood ↗</a></div>

```blood sig
pub const terminal.ATTR_ITALIC: Attr
```

<div class="ref-item" id="terminal-ATTR_NONE"><a class="ref-name" href="#terminal-ATTR_NONE">terminal.ATTR_NONE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/cell.blood#L61" target="_blank" rel="noopener" title="terminal.ATTR_NONE on GitHub">pkg/terminal/cell.blood ↗</a></div>

```blood sig
pub const terminal.ATTR_NONE: Attr
```

<div class="ref-item" id="terminal-ATTR_OVERLINE"><a class="ref-name" href="#terminal-ATTR_OVERLINE">terminal.ATTR_OVERLINE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/cell.blood#L73" target="_blank" rel="noopener" title="terminal.ATTR_OVERLINE on GitHub">pkg/terminal/cell.blood ↗</a></div>

```blood sig
pub const terminal.ATTR_OVERLINE: Attr
```

An overline (SGR `53`), drawn across a cell including a blank one.

<div class="ref-item" id="terminal-ATTR_REVERSE"><a class="ref-name" href="#terminal-ATTR_REVERSE">terminal.ATTR_REVERSE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/cell.blood#L67" target="_blank" rel="noopener" title="terminal.ATTR_REVERSE on GitHub">pkg/terminal/cell.blood ↗</a></div>

```blood sig
pub const terminal.ATTR_REVERSE: Attr
```

<div class="ref-item" id="terminal-ATTR_STRIKE"><a class="ref-name" href="#terminal-ATTR_STRIKE">terminal.ATTR_STRIKE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/cell.blood#L69" target="_blank" rel="noopener" title="terminal.ATTR_STRIKE on GitHub">pkg/terminal/cell.blood ↗</a></div>

```blood sig
pub const terminal.ATTR_STRIKE: Attr
```

<div class="ref-item" id="terminal-ATTR_UNDERCURL"><a class="ref-name" href="#terminal-ATTR_UNDERCURL">terminal.ATTR_UNDERCURL</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/cell.blood#L71" target="_blank" rel="noopener" title="terminal.ATTR_UNDERCURL on GitHub">pkg/terminal/cell.blood ↗</a></div>

```blood sig
pub const terminal.ATTR_UNDERCURL: Attr
```

A curly underline (SGR `4:3`), for diagnostics.

<div class="ref-item" id="terminal-ATTR_UNDERLINE"><a class="ref-name" href="#terminal-ATTR_UNDERLINE">terminal.ATTR_UNDERLINE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/cell.blood#L65" target="_blank" rel="noopener" title="terminal.ATTR_UNDERLINE on GitHub">pkg/terminal/cell.blood ↗</a></div>

```blood sig
pub const terminal.ATTR_UNDERLINE: Attr
```

<div class="ref-item" id="terminal-BLANK_A"><a class="ref-name" href="#terminal-BLANK_A">terminal.BLANK_A</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/cell.blood#L16" target="_blank" rel="noopener" title="terminal.BLANK_A on GitHub">pkg/terminal/cell.blood ↗</a></div>

```blood sig
pub const terminal.BLANK_A: u64
```

Packed `a` word of a default blank cell (`' '`, no attrs, width 1, flags 0).

<div class="ref-item" id="terminal-BLANK_B"><a class="ref-name" href="#terminal-BLANK_B">terminal.BLANK_B</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/cell.blood#L18" target="_blank" rel="noopener" title="terminal.BLANK_B on GitHub">pkg/terminal/cell.blood ↗</a></div>

```blood sig
pub const terminal.BLANK_B: u64
```

Packed `b` word of a default blank cell (`Color.Default` fg and bg).

<div class="ref-item" id="terminal-CLIPBOARD_MAX_BYTES"><a class="ref-name" href="#terminal-CLIPBOARD_MAX_BYTES">terminal.CLIPBOARD_MAX_BYTES</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/host.blood#L1334" target="_blank" rel="noopener" title="terminal.CLIPBOARD_MAX_BYTES on GitHub">pkg/terminal/host.blood ↗</a></div>

```blood sig
pub const terminal.CLIPBOARD_MAX_BYTES: u64
```

Maximum raw clipboard payload size accepted by `clip_seq_for` (16 MiB).

<div class="ref-item" id="terminal-GRID_MAX_DIM"><a class="ref-name" href="#terminal-GRID_MAX_DIM">terminal.GRID_MAX_DIM</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/grid.blood#L94" target="_blank" rel="noopener" title="terminal.GRID_MAX_DIM on GitHub">pkg/terminal/grid.blood ↗</a></div>

```blood sig
pub const terminal.GRID_MAX_DIM: u64
```

Maximum grid width or height representable by `rect` (`std.u16.MAX`).

<div class="ref-item" id="terminal-HOST_MIN_READ_BUF"><a class="ref-name" href="#terminal-HOST_MIN_READ_BUF">terminal.HOST_MIN_READ_BUF</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/host.blood#L138" target="_blank" rel="noopener" title="terminal.HOST_MIN_READ_BUF on GitHub">pkg/terminal/host.blood ↗</a></div>

```blood sig
pub const terminal.HOST_MIN_READ_BUF: u64
```

Minimum destination length guaranteed to hold a synthetic host resize report.

<div class="ref-item" id="terminal-HOST_READ_SHORT_BUF"><a class="ref-name" href="#terminal-HOST_READ_SHORT_BUF">terminal.HOST_READ_SHORT_BUF</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/host.blood#L142" target="_blank" rel="noopener" title="terminal.HOST_READ_SHORT_BUF on GitHub">pkg/terminal/host.blood ↗</a></div>

```blood sig
pub const terminal.HOST_READ_SHORT_BUF: i64
```

Returned by `Host.read` / `Host.read_from` when a resize is ready to report (no paste open,
no immediate input bytes) and `dest.len < HOST_MIN_READ_BUF`, keeping the host active and
preserving `pending_resize` for the next sufficiently sized read.

<div class="ref-item" id="terminal-KEY_BACKSPACE"><a class="ref-name" href="#terminal-KEY_BACKSPACE">terminal.KEY_BACKSPACE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/input.blood#L25" target="_blank" rel="noopener" title="terminal.KEY_BACKSPACE on GitHub">pkg/terminal/input.blood ↗</a></div>

```blood sig
pub const terminal.KEY_BACKSPACE: u32
```

<div class="ref-item" id="terminal-KEY_DELETE"><a class="ref-name" href="#terminal-KEY_DELETE">terminal.KEY_DELETE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/input.blood#L27" target="_blank" rel="noopener" title="terminal.KEY_DELETE on GitHub">pkg/terminal/input.blood ↗</a></div>

```blood sig
pub const terminal.KEY_DELETE: u32
```

<div class="ref-item" id="terminal-KEY_DOWN"><a class="ref-name" href="#terminal-KEY_DOWN">terminal.KEY_DOWN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/input.blood#L31" target="_blank" rel="noopener" title="terminal.KEY_DOWN on GitHub">pkg/terminal/input.blood ↗</a></div>

```blood sig
pub const terminal.KEY_DOWN: u32
```

<div class="ref-item" id="terminal-KEY_END"><a class="ref-name" href="#terminal-KEY_END">terminal.KEY_END</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/input.blood#L35" target="_blank" rel="noopener" title="terminal.KEY_END on GitHub">pkg/terminal/input.blood ↗</a></div>

```blood sig
pub const terminal.KEY_END: u32
```

<div class="ref-item" id="terminal-KEY_ENTER"><a class="ref-name" href="#terminal-KEY_ENTER">terminal.KEY_ENTER</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/input.blood#L23" target="_blank" rel="noopener" title="terminal.KEY_ENTER on GitHub">pkg/terminal/input.blood ↗</a></div>

```blood sig
pub const terminal.KEY_ENTER: u32
```

<div class="ref-item" id="terminal-KEY_ESCAPE"><a class="ref-name" href="#terminal-KEY_ESCAPE">terminal.KEY_ESCAPE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/input.blood#L24" target="_blank" rel="noopener" title="terminal.KEY_ESCAPE on GitHub">pkg/terminal/input.blood ↗</a></div>

```blood sig
pub const terminal.KEY_ESCAPE: u32
```

<div class="ref-item" id="terminal-KEY_F1"><a class="ref-name" href="#terminal-KEY_F1">terminal.KEY_F1</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/input.blood#L39" target="_blank" rel="noopener" title="terminal.KEY_F1 on GitHub">pkg/terminal/input.blood ↗</a></div>

```blood sig
pub const terminal.KEY_F1: u32
```

F1; F2..F35 follow in order.

<div class="ref-item" id="terminal-KEY_HOME"><a class="ref-name" href="#terminal-KEY_HOME">terminal.KEY_HOME</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/input.blood#L34" target="_blank" rel="noopener" title="terminal.KEY_HOME on GitHub">pkg/terminal/input.blood ↗</a></div>

```blood sig
pub const terminal.KEY_HOME: u32
```

<div class="ref-item" id="terminal-KEY_INSERT"><a class="ref-name" href="#terminal-KEY_INSERT">terminal.KEY_INSERT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/input.blood#L26" target="_blank" rel="noopener" title="terminal.KEY_INSERT on GitHub">pkg/terminal/input.blood ↗</a></div>

```blood sig
pub const terminal.KEY_INSERT: u32
```

<div class="ref-item" id="terminal-KEY_KP_BEGIN"><a class="ref-name" href="#terminal-KEY_KP_BEGIN">terminal.KEY_KP_BEGIN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/input.blood#L41" target="_blank" rel="noopener" title="terminal.KEY_KP_BEGIN on GitHub">pkg/terminal/input.blood ↗</a></div>

```blood sig
pub const terminal.KEY_KP_BEGIN: u32
```

Kitty keyboard protocol code for keypad Begin (also CSI E / rxvt CSI e).

<div class="ref-item" id="terminal-KEY_LEFT"><a class="ref-name" href="#terminal-KEY_LEFT">terminal.KEY_LEFT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/input.blood#L28" target="_blank" rel="noopener" title="terminal.KEY_LEFT on GitHub">pkg/terminal/input.blood ↗</a></div>

```blood sig
pub const terminal.KEY_LEFT: u32
```

<div class="ref-item" id="terminal-KEY_MENU"><a class="ref-name" href="#terminal-KEY_MENU">terminal.KEY_MENU</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/input.blood#L37" target="_blank" rel="noopener" title="terminal.KEY_MENU on GitHub">pkg/terminal/input.blood ↗</a></div>

```blood sig
pub const terminal.KEY_MENU: u32
```

Kitty keyboard protocol key code for Menu.

<div class="ref-item" id="terminal-KEY_PAGE_DOWN"><a class="ref-name" href="#terminal-KEY_PAGE_DOWN">terminal.KEY_PAGE_DOWN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/input.blood#L33" target="_blank" rel="noopener" title="terminal.KEY_PAGE_DOWN on GitHub">pkg/terminal/input.blood ↗</a></div>

```blood sig
pub const terminal.KEY_PAGE_DOWN: u32
```

<div class="ref-item" id="terminal-KEY_PAGE_UP"><a class="ref-name" href="#terminal-KEY_PAGE_UP">terminal.KEY_PAGE_UP</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/input.blood#L32" target="_blank" rel="noopener" title="terminal.KEY_PAGE_UP on GitHub">pkg/terminal/input.blood ↗</a></div>

```blood sig
pub const terminal.KEY_PAGE_UP: u32
```

<div class="ref-item" id="terminal-KEY_PRESS"><a class="ref-name" href="#terminal-KEY_PRESS">terminal.KEY_PRESS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/input.blood#L64" target="_blank" rel="noopener" title="terminal.KEY_PRESS on GitHub">pkg/terminal/input.blood ↗</a></div>

```blood sig
pub const terminal.KEY_PRESS: u8
```

<div class="ref-item" id="terminal-KEY_RELEASE"><a class="ref-name" href="#terminal-KEY_RELEASE">terminal.KEY_RELEASE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/input.blood#L66" target="_blank" rel="noopener" title="terminal.KEY_RELEASE on GitHub">pkg/terminal/input.blood ↗</a></div>

```blood sig
pub const terminal.KEY_RELEASE: u8
```

<div class="ref-item" id="terminal-KEY_REPEAT"><a class="ref-name" href="#terminal-KEY_REPEAT">terminal.KEY_REPEAT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/input.blood#L65" target="_blank" rel="noopener" title="terminal.KEY_REPEAT on GitHub">pkg/terminal/input.blood ↗</a></div>

```blood sig
pub const terminal.KEY_REPEAT: u8
```

<div class="ref-item" id="terminal-KEY_RIGHT"><a class="ref-name" href="#terminal-KEY_RIGHT">terminal.KEY_RIGHT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/input.blood#L29" target="_blank" rel="noopener" title="terminal.KEY_RIGHT on GitHub">pkg/terminal/input.blood ↗</a></div>

```blood sig
pub const terminal.KEY_RIGHT: u32
```

<div class="ref-item" id="terminal-KEY_TAB"><a class="ref-name" href="#terminal-KEY_TAB">terminal.KEY_TAB</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/input.blood#L22" target="_blank" rel="noopener" title="terminal.KEY_TAB on GitHub">pkg/terminal/input.blood ↗</a></div>

```blood sig
pub const terminal.KEY_TAB: u32
```

<div class="ref-item" id="terminal-KEY_UP"><a class="ref-name" href="#terminal-KEY_UP">terminal.KEY_UP</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/input.blood#L30" target="_blank" rel="noopener" title="terminal.KEY_UP on GitHub">pkg/terminal/input.blood ↗</a></div>

```blood sig
pub const terminal.KEY_UP: u32
```

<div class="ref-item" id="terminal-MAX_TERM_COLS"><a class="ref-name" href="#terminal-MAX_TERM_COLS">terminal.MAX_TERM_COLS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/input.blood#L94" target="_blank" rel="noopener" title="terminal.MAX_TERM_COLS on GitHub">pkg/terminal/input.blood ↗</a></div>

```blood sig
pub const terminal.MAX_TERM_COLS: u32
```

Maximum terminal dimensions accepted from size reports so untrusted stdin cannot trigger
multi-gigabyte grid/frame-buffer allocations.

<div class="ref-item" id="terminal-MAX_TERM_ROWS"><a class="ref-name" href="#terminal-MAX_TERM_ROWS">terminal.MAX_TERM_ROWS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/input.blood#L95" target="_blank" rel="noopener" title="terminal.MAX_TERM_ROWS on GitHub">pkg/terminal/input.blood ↗</a></div>

```blood sig
pub const terminal.MAX_TERM_ROWS: u32
```

<div class="ref-item" id="terminal-MOD_ALT"><a class="ref-name" href="#terminal-MOD_ALT">terminal.MOD_ALT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/input.blood#L44" target="_blank" rel="noopener" title="terminal.MOD_ALT on GitHub">pkg/terminal/input.blood ↗</a></div>

```blood sig
pub const terminal.MOD_ALT: u8
```

<div class="ref-item" id="terminal-MOD_CAPS_LOCK"><a class="ref-name" href="#terminal-MOD_CAPS_LOCK">terminal.MOD_CAPS_LOCK</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/input.blood#L52" target="_blank" rel="noopener" title="terminal.MOD_CAPS_LOCK on GitHub">pkg/terminal/input.blood ↗</a></div>

```blood sig
pub const terminal.MOD_CAPS_LOCK: u8
```

Kitty's caps lock modifier bit.

<div class="ref-item" id="terminal-MOD_CTRL"><a class="ref-name" href="#terminal-MOD_CTRL">terminal.MOD_CTRL</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/input.blood#L45" target="_blank" rel="noopener" title="terminal.MOD_CTRL on GitHub">pkg/terminal/input.blood ↗</a></div>

```blood sig
pub const terminal.MOD_CTRL: u8
```

<div class="ref-item" id="terminal-MOD_HYPER"><a class="ref-name" href="#terminal-MOD_HYPER">terminal.MOD_HYPER</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/input.blood#L48" target="_blank" rel="noopener" title="terminal.MOD_HYPER on GitHub">pkg/terminal/input.blood ↗</a></div>

```blood sig
pub const terminal.MOD_HYPER: u8
```

Kitty's hyper modifier bit.

<div class="ref-item" id="terminal-MOD_META"><a class="ref-name" href="#terminal-MOD_META">terminal.MOD_META</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/input.blood#L50" target="_blank" rel="noopener" title="terminal.MOD_META on GitHub">pkg/terminal/input.blood ↗</a></div>

```blood sig
pub const terminal.MOD_META: u8
```

Kitty's meta modifier bit.

<div class="ref-item" id="terminal-MOD_NUM_LOCK"><a class="ref-name" href="#terminal-MOD_NUM_LOCK">terminal.MOD_NUM_LOCK</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/input.blood#L54" target="_blank" rel="noopener" title="terminal.MOD_NUM_LOCK on GitHub">pkg/terminal/input.blood ↗</a></div>

```blood sig
pub const terminal.MOD_NUM_LOCK: u8
```

Kitty's num lock modifier bit.

<div class="ref-item" id="terminal-MOD_SHIFT"><a class="ref-name" href="#terminal-MOD_SHIFT">terminal.MOD_SHIFT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/input.blood#L43" target="_blank" rel="noopener" title="terminal.MOD_SHIFT on GitHub">pkg/terminal/input.blood ↗</a></div>

```blood sig
pub const terminal.MOD_SHIFT: u8
```

<div class="ref-item" id="terminal-MOD_SUPER"><a class="ref-name" href="#terminal-MOD_SUPER">terminal.MOD_SUPER</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/input.blood#L46" target="_blank" rel="noopener" title="terminal.MOD_SUPER on GitHub">pkg/terminal/input.blood ↗</a></div>

```blood sig
pub const terminal.MOD_SUPER: u8
```

<div class="ref-item" id="terminal-MOUSE_DRAG"><a class="ref-name" href="#terminal-MOUSE_DRAG">terminal.MOUSE_DRAG</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/input.blood#L70" target="_blank" rel="noopener" title="terminal.MOUSE_DRAG on GitHub">pkg/terminal/input.blood ↗</a></div>

```blood sig
pub const terminal.MOUSE_DRAG: u8
```

<div class="ref-item" id="terminal-MOUSE_LEAVE"><a class="ref-name" href="#terminal-MOUSE_LEAVE">terminal.MOUSE_LEAVE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/input.blood#L77" target="_blank" rel="noopener" title="terminal.MOUSE_LEAVE on GitHub">pkg/terminal/input.blood ↗</a></div>

```blood sig
pub const terminal.MOUSE_LEAVE: u8
```

The pointer left the window (kitty, in the pixel form only).

<div class="ref-item" id="terminal-MOUSE_MOVE"><a class="ref-name" href="#terminal-MOUSE_MOVE">terminal.MOUSE_MOVE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/input.blood#L71" target="_blank" rel="noopener" title="terminal.MOUSE_MOVE on GitHub">pkg/terminal/input.blood ↗</a></div>

```blood sig
pub const terminal.MOUSE_MOVE: u8
```

<div class="ref-item" id="terminal-MOUSE_PRESS"><a class="ref-name" href="#terminal-MOUSE_PRESS">terminal.MOUSE_PRESS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/input.blood#L68" target="_blank" rel="noopener" title="terminal.MOUSE_PRESS on GitHub">pkg/terminal/input.blood ↗</a></div>

```blood sig
pub const terminal.MOUSE_PRESS: u8
```

<div class="ref-item" id="terminal-MOUSE_RELEASE"><a class="ref-name" href="#terminal-MOUSE_RELEASE">terminal.MOUSE_RELEASE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/input.blood#L69" target="_blank" rel="noopener" title="terminal.MOUSE_RELEASE on GitHub">pkg/terminal/input.blood ↗</a></div>

```blood sig
pub const terminal.MOUSE_RELEASE: u8
```

<div class="ref-item" id="terminal-MOUSE_SCROLL_DOWN"><a class="ref-name" href="#terminal-MOUSE_SCROLL_DOWN">terminal.MOUSE_SCROLL_DOWN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/input.blood#L73" target="_blank" rel="noopener" title="terminal.MOUSE_SCROLL_DOWN on GitHub">pkg/terminal/input.blood ↗</a></div>

```blood sig
pub const terminal.MOUSE_SCROLL_DOWN: u8
```

<div class="ref-item" id="terminal-MOUSE_SCROLL_LEFT"><a class="ref-name" href="#terminal-MOUSE_SCROLL_LEFT">terminal.MOUSE_SCROLL_LEFT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/input.blood#L74" target="_blank" rel="noopener" title="terminal.MOUSE_SCROLL_LEFT on GitHub">pkg/terminal/input.blood ↗</a></div>

```blood sig
pub const terminal.MOUSE_SCROLL_LEFT: u8
```

<div class="ref-item" id="terminal-MOUSE_SCROLL_RIGHT"><a class="ref-name" href="#terminal-MOUSE_SCROLL_RIGHT">terminal.MOUSE_SCROLL_RIGHT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/input.blood#L75" target="_blank" rel="noopener" title="terminal.MOUSE_SCROLL_RIGHT on GitHub">pkg/terminal/input.blood ↗</a></div>

```blood sig
pub const terminal.MOUSE_SCROLL_RIGHT: u8
```

<div class="ref-item" id="terminal-MOUSE_SCROLL_UP"><a class="ref-name" href="#terminal-MOUSE_SCROLL_UP">terminal.MOUSE_SCROLL_UP</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/input.blood#L72" target="_blank" rel="noopener" title="terminal.MOUSE_SCROLL_UP on GitHub">pkg/terminal/input.blood ↗</a></div>

```blood sig
pub const terminal.MOUSE_SCROLL_UP: u8
```

<div class="ref-item" id="terminal-PASTE_END"><a class="ref-name" href="#terminal-PASTE_END">terminal.PASTE_END</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/input.blood#L62" target="_blank" rel="noopener" title="terminal.PASTE_END on GitHub">pkg/terminal/input.blood ↗</a></div>

```blood sig
pub const terminal.PASTE_END: u8
```

Set in `Decoder.paste_flags` on the final chunk of a streaming bracketed paste (`CSI 201 ~` or final input; `0` in bounded mode).

<div class="ref-item" id="terminal-PASTE_START"><a class="ref-name" href="#terminal-PASTE_START">terminal.PASTE_START</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/input.blood#L60" target="_blank" rel="noopener" title="terminal.PASTE_START on GitHub">pkg/terminal/input.blood ↗</a></div>

```blood sig
pub const terminal.PASTE_START: u8
```

Set in `Decoder.paste_flags` on the first chunk of a streaming bracketed paste (`0` in bounded mode).

<div class="ref-item" id="terminal-SCREEN_PASSTHROUGH_CHUNK"><a class="ref-name" href="#terminal-SCREEN_PASSTHROUGH_CHUNK">terminal.SCREEN_PASSTHROUGH_CHUNK</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/encode.blood#L253" target="_blank" rel="noopener" title="terminal.SCREEN_PASSTHROUGH_CHUNK on GitHub">pkg/terminal/encode.blood ↗</a></div>

```blood sig
pub const terminal.SCREEN_PASSTHROUGH_CHUNK: u64
```

Maximum raw payload bytes per GNU screen DCS passthrough chunk (matches OpenTUI).

<div class="ref-item" id="terminal-SPLIT_FOOTER_BOTTOM_ROW"><a class="ref-name" href="#terminal-SPLIT_FOOTER_BOTTOM_ROW">terminal.SPLIT_FOOTER_BOTTOM_ROW</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/split_scrollback.blood#L160" target="_blank" rel="noopener" title="terminal.SPLIT_FOOTER_BOTTOM_ROW on GitHub">pkg/terminal/split_scrollback.blood ↗</a></div>

```blood sig
pub const terminal.SPLIT_FOOTER_BOTTOM_ROW: u32
```

1-based `u16` bottom-row sentinel (`65535`, matching `GRID_MAX_DIM` and `std.u16.MAX`, distinct
from `MAX_TERM_ROWS = 512`). Moving here and emitting LF keeps scrolled rows in scrollback on
terminals such as xterm.js that delete them on `CSI S`; this constant also caps emitted CSI
row/line counts and LF repetitions.

<div class="ref-item" id="terminal-STEP_FRAME_NS"><a class="ref-name" href="#terminal-STEP_FRAME_NS">terminal.STEP_FRAME_NS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/host.blood#L1427" target="_blank" rel="noopener" title="terminal.STEP_FRAME_NS on GitHub">pkg/terminal/host.blood ↗</a></div>

```blood sig
pub const terminal.STEP_FRAME_NS: u64
```

One frame of app time on the step clock (60 per second).

<div class="ref-item" id="terminal-WAIT_EXTRA"><a class="ref-name" href="#terminal-WAIT_EXTRA">terminal.WAIT_EXTRA</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/wake.blood#L27" target="_blank" rel="noopener" title="terminal.WAIT_EXTRA on GitHub">pkg/terminal/wake.blood ↗</a></div>

```blood sig
pub const terminal.WAIT_EXTRA: i32
```

Wait bitmask: the caller-supplied `extra_fd` is readable (or at EOF/hangup).

<div class="ref-item" id="terminal-WAIT_INPUT"><a class="ref-name" href="#terminal-WAIT_INPUT">terminal.WAIT_INPUT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/wake.blood#L21" target="_blank" rel="noopener" title="terminal.WAIT_INPUT on GitHub">pkg/terminal/wake.blood ↗</a></div>

```blood sig
pub const terminal.WAIT_INPUT: i32
```

Wait bitmask: terminal input descriptor is readable (or at EOF).

<div class="ref-item" id="terminal-WAIT_RESIZE"><a class="ref-name" href="#terminal-WAIT_RESIZE">terminal.WAIT_RESIZE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/wake.blood#L23" target="_blank" rel="noopener" title="terminal.WAIT_RESIZE on GitHub">pkg/terminal/wake.blood ↗</a></div>

```blood sig
pub const terminal.WAIT_RESIZE: i32
```

Wait bitmask: a window-size change arrived (already drained).

<div class="ref-item" id="terminal-WAIT_RESUMED"><a class="ref-name" href="#terminal-WAIT_RESUMED">terminal.WAIT_RESUMED</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/wake.blood#L29" target="_blank" rel="noopener" title="terminal.WAIT_RESUMED on GitHub">pkg/terminal/wake.blood ↗</a></div>

```blood sig
pub const terminal.WAIT_RESUMED: i32
```

Wait bitmask: the process resumed from `SIGTSTP`/`SIGCONT` (paired with `WAIT_RESIZE`).

<div class="ref-item" id="terminal-WAIT_WAKE"><a class="ref-name" href="#terminal-WAIT_WAKE">terminal.WAIT_WAKE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/wake.blood#L25" target="_blank" rel="noopener" title="terminal.WAIT_WAKE on GitHub">pkg/terminal/wake.blood ↗</a></div>

```blood sig
pub const terminal.WAIT_WAKE: i32
```

Wait bitmask: one or more `Waker.wake()` calls arrived (coalesced and drained).


## Trait implementations

<p class="ref-impls"><code id="terminal-Decoder-Eq_for_Options">std.Eq for terminal.Decoder.Options</code> <code id="terminal-Decoder-Show_for_Options">std.Show for terminal.Decoder.Options</code> <code id="terminal-Default_for_Attr">std.Default for terminal.Attr</code> <code id="terminal-Default_for_Winsize">std.Default for terminal.Winsize</code> <code id="terminal-Eq_for_Attr">std.Eq for terminal.Attr</code> <code id="terminal-Eq_for_Border">std.Eq for terminal.Border</code> <code id="terminal-Eq_for_BorderGlyphs">std.Eq for terminal.BorderGlyphs</code> <code id="terminal-Eq_for_Cell">std.Eq for terminal.Cell</code> <code id="terminal-Eq_for_ClipboardTarget">std.Eq for terminal.ClipboardTarget</code> <code id="terminal-Eq_for_Color">std.Eq for terminal.Color</code> <code id="terminal-Eq_for_CursorShape">std.Eq for terminal.CursorShape</code> <code id="terminal-Eq_for_Drawn">Eq for terminal.Drawn</code> <code id="terminal-Eq_for_Event">std.Eq for terminal.Event</code> <code id="terminal-Eq_for_Glyphs">std.Eq for terminal.Glyphs</code> <code id="terminal-Eq_for_HostRead">std.Eq for terminal.HostRead</code> <code id="terminal-Eq_for_ImageProtocol">std.Eq for terminal.ImageProtocol</code> <code id="terminal-Eq_for_InputForm">std.Eq for terminal.InputForm</code> <code id="terminal-Eq_for_KeyBind">std.Eq for terminal.KeyBind</code> <code id="terminal-Eq_for_Kind">std.Eq for terminal.Kind</code> <code id="terminal-Eq_for_KittyApcReply">std.Eq for terminal.KittyApcReply</code> <code id="terminal-Eq_for_Modes">std.Eq for terminal.Modes</code> <code id="terminal-Eq_for_Mux">std.Eq for terminal.Mux</code> <code id="terminal-Eq_for_NotifyProto">std.Eq for terminal.NotifyProto</code> <code id="terminal-Eq_for_ProgressState">std.Eq for terminal.ProgressState</code> <code id="terminal-Eq_for_RawProtocol">std.Eq for terminal.RawProtocol</code> <code id="terminal-Eq_for_ReplyKind">std.Eq for terminal.ReplyKind</code> <code id="terminal-Eq_for_ResetMode">std.Eq for terminal.ResetMode</code> <code id="terminal-Eq_for_RunOptions">std.Eq for terminal.RunOptions</code> <code id="terminal-Eq_for_SplitScrollback">std.Eq for terminal.SplitScrollback</code> <code id="terminal-Eq_for_Spot">Eq for terminal.Spot</code> <code id="terminal-Eq_for_Style">std.Eq for terminal.Style</code> <code id="terminal-Eq_for_Support">std.Eq for terminal.Support</code> <code id="terminal-Eq_for_SyncFrame">std.Eq for terminal.SyncFrame</code> <code id="terminal-Eq_for_SyncOutputMode">std.Eq for terminal.SyncOutputMode</code> <code id="terminal-Eq_for_TsanResult">std.Eq for terminal.TsanResult</code> <code id="terminal-Eq_for_Waker">std.Eq for terminal.Waker</code> <code id="terminal-Eq_for_Winsize">std.Eq for terminal.Winsize</code> <code id="terminal-Hash_for_Attr">std.Hash for terminal.Attr</code> <code id="terminal-Hash_for_Border">std.Hash for terminal.Border</code> <code id="terminal-Hash_for_Cell">std.Hash for terminal.Cell</code> <code id="terminal-Hash_for_ClipboardTarget">std.Hash for terminal.ClipboardTarget</code> <code id="terminal-Hash_for_Color">std.Hash for terminal.Color</code> <code id="terminal-Hash_for_Style">std.Hash for terminal.Style</code> <code id="terminal-KittyApcReply-Eq_for_Status">std.Eq for terminal.KittyApcReply.Status</code> <code id="terminal-KittyApcReply-Show_for_Status">std.Show for terminal.KittyApcReply.Status</code> <code id="terminal-Ord_for_Attr">std.Ord for terminal.Attr</code> <code id="terminal-Ord_for_Border">std.Ord for terminal.Border</code> <code id="terminal-Ord_for_Cell">std.Ord for terminal.Cell</code> <code id="terminal-Ord_for_ClipboardTarget">std.Ord for terminal.ClipboardTarget</code> <code id="terminal-Ord_for_Color">std.Ord for terminal.Color</code> <code id="terminal-Ord_for_Style">std.Ord for terminal.Style</code> <code id="terminal-ProgramStatus-Eq_for_BlockedKind">std.Eq for terminal.ProgramStatus.BlockedKind</code> <code id="terminal-ProgramStatus-Eq_for_State">std.Eq for terminal.ProgramStatus.State</code> <code id="terminal-ProgramStatus-Show_for_BlockedKind">std.Show for terminal.ProgramStatus.BlockedKind</code> <code id="terminal-ProgramStatus-Show_for_State">std.Show for terminal.ProgramStatus.State</code> <code id="terminal-Show_for_Attr">std.Show for terminal.Attr</code> <code id="terminal-Show_for_Border">std.Show for terminal.Border</code> <code id="terminal-Show_for_BorderGlyphs">std.Show for terminal.BorderGlyphs</code> <code id="terminal-Show_for_Cell">std.Show for terminal.Cell</code> <code id="terminal-Show_for_ClipboardTarget">std.Show for terminal.ClipboardTarget</code> <code id="terminal-Show_for_Color">std.Show for terminal.Color</code> <code id="terminal-Show_for_CursorShape">std.Show for terminal.CursorShape</code> <code id="terminal-Show_for_Drawn">Show for terminal.Drawn</code> <code id="terminal-Show_for_Event">std.Show for terminal.Event</code> <code id="terminal-Show_for_Glyphs">std.Show for terminal.Glyphs</code> <code id="terminal-Show_for_ImageProtocol">std.Show for terminal.ImageProtocol</code> <code id="terminal-Show_for_InputForm">std.Show for terminal.InputForm</code> <code id="terminal-Show_for_KeyBind">std.Show for terminal.KeyBind</code> <code id="terminal-Show_for_Kind">std.Show for terminal.Kind</code> <code id="terminal-Show_for_KittyApcReply">std.Show for terminal.KittyApcReply</code> <code id="terminal-Show_for_Modes">std.Show for terminal.Modes</code> <code id="terminal-Show_for_Mux">std.Show for terminal.Mux</code> <code id="terminal-Show_for_NotifyProto">std.Show for terminal.NotifyProto</code> <code id="terminal-Show_for_ProgressState">std.Show for terminal.ProgressState</code> <code id="terminal-Show_for_RawProtocol">std.Show for terminal.RawProtocol</code> <code id="terminal-Show_for_ReplyKind">std.Show for terminal.ReplyKind</code> <code id="terminal-Show_for_ResetMode">std.Show for terminal.ResetMode</code> <code id="terminal-Show_for_RunOptions">std.Show for terminal.RunOptions</code> <code id="terminal-Show_for_SplitScrollback">std.Show for terminal.SplitScrollback</code> <code id="terminal-Show_for_Spot">Show for terminal.Spot</code> <code id="terminal-Show_for_Style">std.Show for terminal.Style</code> <code id="terminal-Show_for_Support">std.Show for terminal.Support</code> <code id="terminal-Show_for_SyncFrame">std.Show for terminal.SyncFrame</code> <code id="terminal-Show_for_SyncOutputMode">std.Show for terminal.SyncOutputMode</code> <code id="terminal-Show_for_Waker">std.Show for terminal.Waker</code> <code id="terminal-Show_for_Winsize">std.Show for terminal.Winsize</code> <code id="terminal-SplitScrollback-Eq_for_RowEnd">std.Eq for terminal.SplitScrollback.RowEnd</code> <code id="terminal-SplitScrollback-Show_for_RowEnd">std.Show for terminal.SplitScrollback.RowEnd</code></p>


## Files

| File | Items |
|---|---|
| [pkg/terminal/caps_replies.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/caps_replies.blood) | 6 |
| [pkg/terminal/cell.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/cell.blood) | 70 |
| [pkg/terminal/color_caps.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/color_caps.blood) | 42 |
| [pkg/terminal/draw.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/draw.blood) | 17 |
| [pkg/terminal/encode.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/encode.blood) | 46 |
| [pkg/terminal/grid.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/grid.blood) | 40 |
| [pkg/terminal/host.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/host.blood) | 63 |
| [pkg/terminal/input.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/input.blood) | 56 |
| [pkg/terminal/input/escape.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/input/escape.blood) | 4 |
| [pkg/terminal/input/replies.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/input/replies.blood) | 0 |
| [pkg/terminal/input/stream.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/input/stream.blood) | 13 |
| [pkg/terminal/sanitize.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/sanitize.blood) | 6 |
| [pkg/terminal/screen.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/screen.blood) | 19 |
| [pkg/terminal/split_scrollback.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/split_scrollback.blood) | 17 |
| [pkg/terminal/subcell.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/subcell.blood) | 16 |
| [pkg/terminal/wake.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/wake.blood) | 17 |
| [pkg/terminal/win_console.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/terminal/win_console.blood) | 12 |
