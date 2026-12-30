---
title: ansi
description: Finds terminal control sequences in text. 6 public items.
---

```sh
blood pkg add ansi
```

This page has the README from [pkg/ansi](https://github.com/anomalyco/blood/tree/v0.0.28/pkg/ansi) at v0.0.28, then [every public item](#api). The README's code samples are upstream's and weren't compiled for this site.

Pure-Blood terminal control sequence scanner shared by renderers and the TTY host.

## Key exports (`scan.blood`)

- `is_control`, `find_control`, `sequence_end` — control-byte detection and escape-sequence boundary scanning
- `Pending`, `Strip`, `strip_into` — incremental sequence stripping into a `std.bytes.Bytes` buffer

## Tests

```sh
blood check pkg/ansi/
blood test pkg/ansi/
```

## API

Generated with `blood map` and `blood show` from blood 0.0.28. Parameters borrow unless the signature says `mut` or `move`.

<div class="ref-start"></div>

## Enums

<div class="ref-item" id="ansi-Pending"><a class="ref-name" href="#ansi-Pending">ansi.Pending</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/ansi/scan.blood#L368" target="_blank" rel="noopener" title="ansi.Pending on GitHub">pkg/ansi/scan.blood ↗</a></div>

```blood sig
pub enum ansi.Pending { None, Osc, UntilSt }
```

Only multi-line control strings (`Osc`, `UntilSt`) carry state across separate `strip_into`
calls; ESC and CSI sequences are not resumed across line-split calls, and splitting a two-byte
ST (`ESC \\` or `0xC2 0x9C`) across calls is outside this line-oriented contract (a trailing
`ESC` clears `Pending` so the next call's `\\` is kept, whereas a trailing `0xC2` stays inside
the pending string until a complete terminator or abort). OSC also accepts BEL.

<div class="ref-item" id="ansi-Strip"><a class="ref-name" href="#ansi-Strip">ansi.Strip</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/ansi/scan.blood#L737" target="_blank" rel="noopener" title="ansi.Strip on GitHub">pkg/ansi/scan.blood ↗</a></div>

```blood sig
pub enum ansi.Strip { All, KeepPairs }
```

Controls how `strip_into` handles two-byte `ESC` + final pairs.
In `KeepPairs`, two-byte `ESC` + final pairs are retained for a downstream
markup parser, while complete multi-byte `ESC` + intermediate + final
sequences (per ECMA-35, e.g. `ESC ) SP m`) are still stripped. An incomplete
intermediate run (at EOF, before a non-final byte, or cancelled by CAN/SUB) drops `ESC`, any
trailing CAN/SUB, and any
leading non-delimiter intermediates, retaining any suffix starting at a
closing link delimiter (`)`, `"`, `'`) so an unterminated run cannot lose
that delimiter or leave a bare `ESC` to fuse with later text.


## Functions

<div class="ref-item" id="ansi-find_control"><a class="ref-name" href="#ansi-find_control">ansi.find_control</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/ansi/scan.blood#L336" target="_blank" rel="noopener" title="ansi.find_control on GitHub">pkg/ansi/scan.blood ↗</a></div>

```blood sig
pub fn ansi.find_control(b: [u8], from: u64, to: u64) -> u64
```

Find an ESC or UTF-8 C1 control in `b[from..end]`, where `end = min(to, b.len())`.
Returns `end` when absent or when `from >= end` (empty or reversed range).

<div class="ref-item" id="ansi-is_control"><a class="ref-name" href="#ansi-is_control">ansi.is_control</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/ansi/scan.blood#L327" target="_blank" rel="noopener" title="ansi.is_control on GitHub">pkg/ansi/scan.blood ↗</a></div>

```blood sig
pub fn ansi.is_control(b: [u8], at: u64) -> bool
```

Whether `b[at]` starts an ESC (`0x1B`) or UTF-8-encoded C1 (`0xC2 0x80..=0x9F`) control.
C0 controls other than ESC return `false`.

<div class="ref-item" id="ansi-sequence_end"><a class="ref-name" href="#ansi-sequence_end">ansi.sequence_end</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/ansi/scan.blood#L703" target="_blank" rel="noopener" title="ansi.sequence_end on GitHub">pkg/ansi/scan.blood ↗</a></div>

```blood sig
pub fn ansi.sequence_end(b: [u8], at: u64) -> u64
```

End of the ESC or C1 sequence at this offset (spanning any embedded C0/DEL bytes through the
terminating or abort byte so callers do not re-enter literal text mid-sequence), or `at` itself
for ordinary text. Use `strip_into` to retain VT500-executed non-NUL C0 bytes inside ESC/CSI.

<div class="ref-item" id="ansi-strip_into"><a class="ref-name" href="#ansi-strip_into">ansi.strip_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/ansi/scan.blood#L1123" target="_blank" rel="noopener" title="ansi.strip_into on GitHub">pkg/ansi/scan.blood ↗</a></div>

```blood sig
pub fn ansi.strip_into(b: [u8], mut pending: Pending, mode: Strip, mut dst: std.bytes.Bytes)
```

Append text outside controls (retaining VT500-executed non-NUL C0 bytes embedded inside
ESC, ESC-intermediate, and CSI sequences, while ignoring NUL and DEL and control-string bodies).
Carry pending across lines, never across files.
When appending to a nonempty `dst`, a trailing stray `0xC2` is replaced with U+FFFD if the
next retained byte is in `0x80..=0x9F`, preventing cross-call C1 control synthesis.


## Files

| File | Items |
|---|---|
| [pkg/ansi/scan.blood](https://github.com/anomalyco/blood/blob/v0.0.28/pkg/ansi/scan.blood) | 6 |
