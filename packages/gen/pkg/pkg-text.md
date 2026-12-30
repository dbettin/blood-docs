---
title: text.font
description: Early. TrueType/OpenType parser. 64 public items.
---

```sh
blood pkg add text.font
```

This page has the README from [pkg/text](https://github.com/anomalyco/blood/tree/v0.0.27/pkg/text) at v0.0.27, then [every public item](#api). The README's code samples are upstream's and weren't compiled for this site.

Early pre-alpha TrueType and OpenType parsing in pure Blood: zero FFI, zero `unsafe`, `caps: []`,
no dependencies beyond `std`. `Face.from_bytes` is zero-copy over the caller's `[u8]`, and
`Scratch` holds reusable buffers for steady-state outline extraction. Verification of
zero-allocation paths uses `@budget(max_heap_allocs: 0)` in `glyf_tests.blood`.

## Usage

```blood show
let face = text.font.Face.from_bytes(bytes)?
let scratch = text.font.Scratch.new()
let metrics = face.metrics()
let scaled = face.line_metrics(16.0)?
if face.glyph_id(0x41) is .Some(gid) {
    face.outline_into(gid, mut scratch, mut sink)?
}
```

`sink` implements `text.font.OutlineSink`; coordinates are unscaled font design units (Y-up).

`text.font.Store` owns validated font byte buffers and parsed face metadata keyed by `FaceId`,
sharing one buffer across faces loaded from a collection and lending zero-copy `Face` views in O(1)
without re-parsing. `Face.with_coordinates` and `Face.coordinates` are reserved for variable fonts;
currently non-empty variation coordinates are rejected with `Error.Kind.UnsupportedVariation`.

## Supported tables

- `head`: version 1.0, magic, units per em, bounds, `loca` format and TrueType `glyphDataFormat`
  (must be `0`).
- `maxp`: glyph count (version 1.0 for TrueType, 0.5 for CFF/CFF2, either for `hvgl` or
  bitmap-only faces).
- `hhea`, `hmtx`: version 1.0 horizontal metrics (`metricDataFormat` must be `0`), advance widths
  and left side bearings (following the first `USE_MY_METRICS` link per compound glyph without
  validating trailing components or full outlines; a simple or zero-length (empty) target glyph is a
  valid terminal glyph. Scanned component records are checked only for truncation, conflicting
  transform flags and glyph ID range, not first-component point matching or trailing
  `WE_HAVE_INSTRUCTIONS` blocks. It returns the queried glyph's own entry when that traversal hits
  a cycle, a failed scanned-component check, a missing target glyph span, a
  nonempty target glyph shorter than the 10-byte header, reaches `MAX_COMPOUND_DEPTH`, or exceeds
  `MAX_COMPOUND_COMPONENTS` before a terminal glyph).
- `loca`, `glyf`: TrueType simple and compound glyph bounds and unscaled outlines. Compound records
  reject conflicting transform flags, point matching on the first component, and truncated
  `WE_HAVE_INSTRUCTIONS` blocks.
- `cmap`: version 0, formats 0, 4, 6, 12, 13 and 14 (Unicode variation sequences), including
  Unicode `(0, 0..=4)` and `(0, 6)`, Windows Symbol `(3, 0)` (ranked above MacRoman `(1, 0)`) and
  MacRoman `(1, 0)`. Full-repertoire Unicode encodings (`(3, 10)`, `(0, 4)`, `(0, 6)`) paired with
  format 12 outrank those paired with format 13, and both outrank BMP Unicode encodings (`(3, 1)`,
  `(0, 3)`, `(0, 0..=2)`) paired with formats 0, 4 or 6. Mismatched Unicode encoding/format pairs
  share one fallback rank below matched BMP Unicode and above Windows Symbol `(3, 0)` and MacRoman
  `(1, 0)` (which accept formats 0, 4 and 6). Unsupported formats are excluded when indexing
  priority and UVS bucket spans. Base records are visited in descending effective priority
  (preserving file order within
  each priority), stopping at the first valid mapping. Formats 12 and 13 require `reserved == 0` and
  reject groups above `U+10FFFF`; format 14 checks selectors against the Unicode
  `Variation_Selector` property. Subtable offsets must start at or after the encoding-record array,
  and format 14 UVS parsing is deferred until a supported Unicode base subtable is selected
  (format-14-only, Symbol-only and MacRoman-only tables skip UVS and return `.None` for variation
  selectors). A
  valid `cmap` containing only unsupported encodings or formats loads with `glyph_id` returning
  `.None`.
- `kern`: version 0 (subtable version 0, format 0) kerning pairs; applies horizontal, non-minimum,
  non-cross-stream subtables in order among the first 64 subtables scanned (stopping at the first
  truncated or `< 6`-byte subtable), honoring additive and override subtables, genuine 16-bit
  `length` wrap for subtables with more than 10,920 pairs (`(14 + n_pairs * 6) & 0xFFFF == length`),
  and saturating to `i16`. Subtables with unsorted or duplicate pairs are skipped; out-of-range
  glyph IDs return `0`.
- `OS/2`, `post`: typographic metrics (`OS/2` versions 0 through 5, requiring at least 78 B for v0,
  86 B for v1, 96 B for v2-v4 and 100 B for v5; shorter tables and `version > 5` are ignored;
  `USE_TYPO_METRICS` applies on versions 4 and 5), underline (`post` versions 1.0, 2.0, 2.5, 3.0
  and 4.0) and strikeout values.
- `name`: versions 0 and 1; family, subfamily, full and PostScript names, returning a newly built
  owned `str`. Validated once at parse time (string storage placement after the header, plus
  version 1 `langTagCount` and even-length, in-bounds language-tag record spans; malformed tables,
  including odd-length language-tag strings, are ignored). Ranks `(3, 1|10)` `0x0409` >
  `(0, 0..=4)` language `0` > `(0, 0..=4)` non-zero language > `(3, 1|10)` other > `(3, 0)`
  `0x0409` > `(3, 0)` other > `(1, 0)` language `0` (MacRoman) > `(1, 0)` non-zero language
  (ASCII-only), with first-match tie-breaking. Skips unsupported encodings, out-of-bounds spans,
  and language IDs `>= 0x8000` lacking a version 1 language-tag entry; UTF-16BE decodes lossily,
  replacing unpaired surrogates and any trailing odd byte with `U+FFFD`.
- Collections (`ttcf`) and single sfnt faces; table checksum verification is available through
  `verify_checksums` (`head.checkSumAdjustment` is verified only for standalone SFNT files, not
  `ttcf` collections).

## Outline formats

`Face.outline_format` reports `OutlineFormat` (non-`OTTO` faces reject `CFF ` and `CFF2`, and
prefer `glyf`+`loca` over `hvgl`, then `hvgl` over bitmap-only tables):

- `TrueType` for faces with `glyf` and `loca` outlines.
- `Cff` or `Cff2` for `OTTO` faces with `CFF ` or `CFF2` tables; `OTTO` faces carrying
  `glyf` or `loca` are rejected.
- `AppleHvgl` for faces carrying an `hvgl` table.
- `BitmapOnly` for faces with bitmap tables (`sbix`, `CBDT`, `EBDT`, `bdat`) and no outlines.

## Resource limits

- `MAX_FONT_BYTES = 268_435_456` (256 MiB input; accommodates large color-emoji and CJK collections)
- `MAX_TABLES = 256`
- `MAX_COLLECTION_FACES = 256`
- Single-face parsing (`Face.from_bytes`, `Store.insert`) and `Store.insert_collection_into` (in
  aggregate across all faces) share an internal 256 MiB (`268_435_456` byte) parse-work budget
  (directory scans, scanned `loca` offset entries excluding trailing padding, scanned `cmap` and
  `kern` bytes, `name` header and version 1
  language-tag record bytes, plus 8 bytes per re-read `cmap` encoding record after the first
  candidate in a priority or UVS bucket). `verify_checksums`
  charges directory work only against that budget, not table payload checksum bytes.
- `Face.name` caps aggregate ASCII validation across non-English `(1, 0)` candidates at
  `min(storage_len, 131_070)` bytes per lookup (the maximum addressable `u16` offset plus `u16`
  length); candidates exceeding the remaining cap are skipped while higher-priority records remain
  eligible.
- `cmap` selects base records in descending effective priority, stopping at the first valid base,
  and defers format 14 UVS parsing until a supported Unicode base is selected. It enforces separate
  `min(4 * cmap_len, 64 MiB)` (`67_108_864` byte) scan budgets for base and format 14 UVS
  candidates, plus a per-format-14 `min(4 * subtable_len, 64 MiB)` scan ceiling across its header,
  selector records and referenced default and non-default maps. Subtable headers and declared
  counts are bounds-checked before charging subtable scan bytes; format 14 map counts are checked
  before charging map bytes (after charging the header and selector records). Fixed 16-entry stack
  caches track recently failed candidate offsets (base and UVS) and recently validated format 14
  UVS maps (separate for default and non-default maps). A base candidate exceeding the remaining
  base budget is treated as malformed and skipped, falling back to another valid supported base
  subtable or failing with `Error.Kind.InvalidTable` if none is selected (overlapping malformed
  higher-priority candidates can therefore exhaust the base budget before a lower-priority one).
  A format 14 candidate exceeding either UVS limit is ignored so base mapping continues.
- `kern` scans at most 64 subtables per face.
- `MAX_COMPOUND_DEPTH = 32`
- `MAX_COMPOUND_COMPONENTS = 1024`
- `MAX_OUTLINE_POINTS = 65_536`
- `MAX_OUTLINE_COORDINATE = 67_108_864.0`

## Current gaps

- No outline decoding for CFF, CFF2, Apple `hvgl` or bitmap tables; only TrueType `glyf`
  outlines are emitted.
- Compound point matching supports physical contour points only; phantom-point indices `n..n+4`
  fail with `Error.Kind.UnsupportedOutline`.
- No variable font support (no `fvar`/`gvar` instancing).
- No `GSUB` or `GPOS` shaping.
- No rasterization, antialiasing or atlas packing.
- No vertical metrics (`vhea`/`vmtx`), `MATH` table or `ROUND_XY_TO_GRID` pixel-grid
  rounding (`outline_into` emits unscaled design-unit coordinates).

## Related readers (planned consolidation)

Three existing in-tree font readers are intentionally left untouched for now
and will be migrated onto `pkg/text/font` and retired in follow-up PRs:

- `pkg/math/tex/sfnt.blood`: SFNT and table reader.
- `pkg/vt/protocol/glyph.blood`: standalone simple-`glyf` protocol decoder; keeps its own
  no-instructions, no-composites and protocol-limit policy at its boundary once a standalone
  simple-`glyf` hook is exposed.
- `pkg/ui/terminal/glyph_raster.blood`: simple-`glyf` rasterizer.

## API

Generated with `blood map` and `blood show` from blood 0.0.27. Parameters borrow unless the signature says `mut` or `move`.

<div class="ref-start"></div>

## Traits

<div class="ref-item" id="text-font-OutlineSink"><a class="ref-name" href="#text-font-OutlineSink">text.font.OutlineSink</a><a class="ref-of" href="#of-text-font-OutlineSink">5 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/text/font/lib.blood#L194" target="_blank" rel="noopener" title="text.font.OutlineSink on GitHub">pkg/text/font/lib.blood ↗</a></div>

```blood sig
pub trait text.font.OutlineSink
```

Receiver for outline segments emitted by `Face.outline_into`.

Coordinates are in font design units with Y pointing up. `close` closes the current
contour with an implicit straight segment back to the preceding `move_to`. TrueType
`glyf` outlines emit `move_to`, `line_to`, `quad_to` and `close`; `cubic_to` is part of
the sink contract for future cubic outline formats.

<div class="ref-members" id="of-text-font-OutlineSink">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="text-font-OutlineSink-close" data-of="text.font.OutlineSink"><a class="ref-name" href="#text-font-OutlineSink-close">text.font.OutlineSink.close</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/text/font/lib.blood#L199" target="_blank" rel="noopener" title="text.font.OutlineSink.close on GitHub">pkg/text/font/lib.blood ↗</a></div>

```blood sig
fn text.font.OutlineSink.close(mut sink: Self)
```

<div class="ref-item" id="text-font-OutlineSink-cubic_to" data-of="text.font.OutlineSink"><a class="ref-name" href="#text-font-OutlineSink-cubic_to">text.font.OutlineSink.cubic_to</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/text/font/lib.blood#L198" target="_blank" rel="noopener" title="text.font.OutlineSink.cubic_to on GitHub">pkg/text/font/lib.blood ↗</a></div>

```blood sig
fn text.font.OutlineSink.cubic_to(mut sink: Self, c1x: f32, c1y: f32, c2x: f32, c2y: f32, x: f32, y: f32)
```

<div class="ref-item" id="text-font-OutlineSink-line_to" data-of="text.font.OutlineSink"><a class="ref-name" href="#text-font-OutlineSink-line_to">text.font.OutlineSink.line_to</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/text/font/lib.blood#L196" target="_blank" rel="noopener" title="text.font.OutlineSink.line_to on GitHub">pkg/text/font/lib.blood ↗</a></div>

```blood sig
fn text.font.OutlineSink.line_to(mut sink: Self, x: f32, y: f32)
```

<div class="ref-item" id="text-font-OutlineSink-move_to" data-of="text.font.OutlineSink"><a class="ref-name" href="#text-font-OutlineSink-move_to">text.font.OutlineSink.move_to</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/text/font/lib.blood#L195" target="_blank" rel="noopener" title="text.font.OutlineSink.move_to on GitHub">pkg/text/font/lib.blood ↗</a></div>

```blood sig
fn text.font.OutlineSink.move_to(mut sink: Self, x: f32, y: f32)
```

<div class="ref-item" id="text-font-OutlineSink-quad_to" data-of="text.font.OutlineSink"><a class="ref-name" href="#text-font-OutlineSink-quad_to">text.font.OutlineSink.quad_to</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/text/font/lib.blood#L197" target="_blank" rel="noopener" title="text.font.OutlineSink.quad_to on GitHub">pkg/text/font/lib.blood ↗</a></div>

```blood sig
fn text.font.OutlineSink.quad_to(mut sink: Self, cx: f32, cy: f32, x: f32, y: f32)
```

</div>


## Structs

<div class="ref-item" id="text-font-Bounds"><a class="ref-name" href="#text-font-Bounds">text.font.Bounds</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/text/font/lib.blood#L158" target="_blank" rel="noopener" title="text.font.Bounds on GitHub">pkg/text/font/lib.blood ↗</a></div>

```blood sig
pub struct text.font.Bounds { x_min: i16, y_min: i16, x_max: i16, y_max: i16 }
```

Axis-aligned glyph bounding box in font design units.

- `x_min: i16`: Minimum X coordinate.
- `y_min: i16`: Minimum Y coordinate.
- `x_max: i16`: Maximum X coordinate.
- `y_max: i16`: Maximum Y coordinate.

<div class="ref-item" id="text-font-Error"><a class="ref-name" href="#text-font-Error">text.font.Error</a><a class="ref-of" href="#of-text-font-Error">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/text/font/lib.blood#L101" target="_blank" rel="noopener" title="text.font.Error on GitHub">pkg/text/font/lib.blood ↗</a></div>

```blood sig
pub struct text.font.Error { kind: text.font.Error.Kind, at: u64 }
```

A font parsing or validation failure, with the byte offset where it was detected.

- `kind: text.font.Error.Kind`: Category of failure.
- `at: u64`: Byte offset in the font data where the failure was detected.

<div class="ref-members" id="of-text-font-Error">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="text-font-Error-message" data-of="text.font.Error"><a class="ref-name" href="#text-font-Error-message">text.font.Error.message</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/text/font/lib.blood#L139" target="_blank" rel="noopener" title="text.font.Error.message on GitHub">pkg/text/font/lib.blood ↗</a></div>

```blood sig
pub fn text.font.Error.message(err: Error) -> str
```

Human-readable description of the failure kind.

</div>

<div class="ref-item" id="text-font-Face"><a class="ref-name" href="#text-font-Face">text.font.Face</a><a class="ref-of" href="#of-text-font-Face">20 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/text/font/lib.blood#L457" target="_blank" rel="noopener" title="text.font.Face on GitHub">pkg/text/font/lib.blood ↗</a></div>

```blood sig
pub struct text.font.Face
```

Parsed TrueType or OpenType face borrowing its source font bytes.

<div class="ref-members" id="of-text-font-Face">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="text-font-Face-advance_width" data-of="text.font.Face"><a class="ref-name" href="#text-font-Face-advance_width">text.font.Face.advance_width</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/text/font/tables.blood#L1423" target="_blank" rel="noopener" title="text.font.Face.advance_width on GitHub">pkg/text/font/tables.blood ↗</a></div>

```blood sig
pub fn text.font.Face.advance_width(face: Face, glyph: GlyphId) -> u16
```

Returns the advance width of `glyph` in font design units, or `0` when out of range.

Follows the first `USE_MY_METRICS` link per TrueType compound glyph without validating
trailing components or full outlines. A simple or zero-length (empty) target glyph is a valid
terminal glyph. Scanned component records are checked only for truncation, conflicting
transform flags, and glyph ID range (not first-component point matching or trailing
`WE_HAVE_INSTRUCTIONS` blocks). If that traversal hits a cycle, a failed scanned-component
check, a missing target glyph span, a nonempty target glyph shorter than the 10-byte header,
reaches `MAX_COMPOUND_DEPTH`, or exceeds `MAX_COMPOUND_COMPONENTS` before a terminal glyph,
returns `glyph`'s own `hmtx` advance width rather than an intermediate component's.

<div class="ref-item" id="text-font-Face-bounds" data-of="text.font.Face"><a class="ref-name" href="#text-font-Face-bounds">text.font.Face.bounds</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/text/font/lib.blood#L511" target="_blank" rel="noopener" title="text.font.Face.bounds on GitHub">pkg/text/font/lib.blood ↗</a></div>

```blood sig
pub fn text.font.Face.bounds(face: Face) -> Bounds
```

Returns the face-wide bounding box in font design units.

<div class="ref-item" id="text-font-Face-coordinates" data-of="text.font.Face"><a class="ref-name" href="#text-font-Face-coordinates">text.font.Face.coordinates</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/text/font/lib.blood#L468" target="_blank" rel="noopener" title="text.font.Face.coordinates on GitHub">pkg/text/font/lib.blood ↗</a></div>

```blood sig
pub fn text.font.Face.coordinates(face: Face) -> [i16] from { face }
```

Returns the normalized F2Dot14 variation coordinates for this face view; empty for the
default instance.

<div class="ref-item" id="text-font-Face-family_name" data-of="text.font.Face"><a class="ref-name" href="#text-font-Face-family_name">text.font.Face.family_name</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/text/font/tables.blood#L1681" target="_blank" rel="noopener" title="text.font.Face.family_name on GitHub">pkg/text/font/tables.blood ↗</a></div>

```blood sig
pub fn text.font.Face.family_name(face: Face) -> Option<str>
```

Returns the font family name (`name` ID 1).

<div class="ref-item" id="text-font-Face-from_bytes" data-of="text.font.Face"><a class="ref-name" href="#text-font-Face-from_bytes">text.font.Face.from_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/text/font/sfnt.blood#L410" target="_blank" rel="noopener" title="text.font.Face.from_bytes on GitHub">pkg/text/font/sfnt.blood ↗</a></div>

```blood sig
pub fn text.font.Face.from_bytes(bytes: [u8], index: u32 = 0) -> Face from { bytes } fails { Error }
```

Parses and indexes face `index` from borrowed font `bytes`.
Enforces the 256 MiB parse-work budget, failing with `Error.Kind.LimitExceeded` if exceeded.

<div class="ref-item" id="text-font-Face-full_name" data-of="text.font.Face"><a class="ref-name" href="#text-font-Face-full_name">text.font.Face.full_name</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/text/font/tables.blood#L1687" target="_blank" rel="noopener" title="text.font.Face.full_name on GitHub">pkg/text/font/tables.blood ↗</a></div>

```blood sig
pub fn text.font.Face.full_name(face: Face) -> Option<str>
```

Returns the full font name (`name` ID 4).

<div class="ref-item" id="text-font-Face-glyph_bounds" data-of="text.font.Face"><a class="ref-name" href="#text-font-Face-glyph_bounds">text.font.Face.glyph_bounds</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/text/font/glyf.blood#L74" target="_blank" rel="noopener" title="text.font.Face.glyph_bounds on GitHub">pkg/text/font/glyf.blood ↗</a></div>

```blood sig
pub fn text.font.Face.glyph_bounds(face: Face, glyph: GlyphId) -> Option<Bounds> fails { Error }
```

Returns the stored header bounds of `glyph`, or `.None` for an out-of-range, zero-length,
or zero-contour glyph. Non-TrueType faces fail with `.UnsupportedOutline`.

<div class="ref-item" id="text-font-Face-glyph_count" data-of="text.font.Face"><a class="ref-name" href="#text-font-Face-glyph_count">text.font.Face.glyph_count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/text/font/lib.blood#L508" target="_blank" rel="noopener" title="text.font.Face.glyph_count on GitHub">pkg/text/font/lib.blood ↗</a></div>

```blood sig
pub fn text.font.Face.glyph_count(face: Face) -> u16
```

Returns the number of glyphs in the face.

<div class="ref-item" id="text-font-Face-glyph_id" data-of="text.font.Face"><a class="ref-name" href="#text-font-Face-glyph_id">text.font.Face.glyph_id</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/text/font/tables.blood#L1166" target="_blank" rel="noopener" title="text.font.Face.glyph_id on GitHub">pkg/text/font/tables.blood ↗</a></div>

```blood sig
pub fn text.font.Face.glyph_id(face: Face, scalar: u32, variation_selector: Option<u32> = .None) -> Option<GlyphId>
```

Maps a Unicode scalar value to its glyph in the face, or `.None` when `scalar` is not a Unicode
scalar value (a surrogate or above `U+10FFFF`), is unmapped, or no supported base `cmap`
subtable is present.

Format 14 variation-sequence subtables are retained and consulted only when a supported Unicode
base `cmap` subtable is selected; format-14-only, Windows Symbol-only and MacRoman-only `cmap`
tables return `.None` for variation selectors. When `variation_selector` is `.Some(vs)`,
non-`Variation_Selector` code points return `.None`; otherwise only the format 14 subtable is
consulted (using the base `cmap` for default-UVS matches), so an unmatched `(scalar, vs)` pair
returns `.None` even if the base `cmap` maps `scalar`. A malformed format 14 subtable, or one
exceeding the per-`cmap` or per-subtable UVS scan limits, is ignored during face parsing (while
exceeding the shared 256 MiB parse-work budget fails parsing with `Error.Kind.LimitExceeded`
across `Face.from_bytes`, `Store.insert`, and `Store.insert_collection_into`). If no valid
format 14 subtable is selected, variation selectors return `.None` while base mapping keeps
working.

<div class="ref-item" id="text-font-Face-kern_advance" data-of="text.font.Face"><a class="ref-name" href="#text-font-Face-kern_advance">text.font.Face.kern_advance</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/text/font/tables.blood#L1281" target="_blank" rel="noopener" title="text.font.Face.kern_advance on GitHub">pkg/text/font/tables.blood ↗</a></div>

```blood sig
pub fn text.font.Face.kern_advance(face: Face, left: GlyphId, right: GlyphId) -> i16
```

Returns the horizontal kerning adjustment in font design units for `left` and `right`, or `0`
when either glyph is out of range.

Applies horizontal, non-minimum, non-cross-stream `kern` version 0 (subtable version 0,
format 0) subtables in order (up to 64), honoring additive and override subtables and saturating
the result to `i16`.

<div class="ref-item" id="text-font-Face-left_side_bearing" data-of="text.font.Face"><a class="ref-name" href="#text-font-Face-left_side_bearing">text.font.Face.left_side_bearing</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/text/font/tables.blood#L1442" target="_blank" rel="noopener" title="text.font.Face.left_side_bearing on GitHub">pkg/text/font/tables.blood ↗</a></div>

```blood sig
pub fn text.font.Face.left_side_bearing(face: Face, glyph: GlyphId) -> i16
```

Returns the left side bearing of `glyph` in font design units, or `0` when out of range.

Follows the first `USE_MY_METRICS` link per TrueType compound glyph without validating
trailing components or full outlines. A simple or zero-length (empty) target glyph is a valid
terminal glyph. Scanned component records are checked only for truncation, conflicting
transform flags, and glyph ID range (not first-component point matching or trailing
`WE_HAVE_INSTRUCTIONS` blocks). If that traversal hits a cycle, a failed scanned-component
check, a missing target glyph span, a nonempty target glyph shorter than the 10-byte header,
reaches `MAX_COMPOUND_DEPTH`, or exceeds `MAX_COMPOUND_COMPONENTS` before a terminal glyph,
returns `glyph`'s own `hmtx` left side bearing rather than an intermediate component's.

<div class="ref-item" id="text-font-Face-line_metrics" data-of="text.font.Face"><a class="ref-name" href="#text-font-Face-line_metrics">text.font.Face.line_metrics</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/text/font/lib.blood#L485" target="_blank" rel="noopener" title="text.font.Face.line_metrics on GitHub">pkg/text/font/lib.blood ↗</a></div>

```blood sig
pub fn text.font.Face.line_metrics(face: Face, pixels_per_em: f32) -> Face.LineMetrics fails { Error }
```

Scales the face-wide vertical metrics to `pixels_per_em`.

<div class="ref-item" id="text-font-Face-metrics" data-of="text.font.Face"><a class="ref-name" href="#text-font-Face-metrics">text.font.Face.metrics</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/text/font/lib.blood#L464" target="_blank" rel="noopener" title="text.font.Face.metrics on GitHub">pkg/text/font/lib.blood ↗</a></div>

```blood sig
pub fn text.font.Face.metrics(face: Face) -> Face.Metrics
```

Returns the face-wide metrics in font design units.

<div class="ref-item" id="text-font-Face-name" data-of="text.font.Face"><a class="ref-name" href="#text-font-Face-name">text.font.Face.name</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/text/font/tables.blood#L1673" target="_blank" rel="noopener" title="text.font.Face.name on GitHub">pkg/text/font/tables.blood ↗</a></div>

```blood sig
pub fn text.font.Face.name(face: Face, name_id: u16) -> Option<str>
```

Reads the best-matching decoded string for `name_id` from the `name` table (versions 0 and 1),
returning a newly built owned `str`.

The table is validated once during face parsing and ignored (returning `.None`) when absent or
when its version-specific header, string storage offset, or version 1 language-tag records are
malformed (including any odd-length language-tag string). Supported `(platform, encoding)`
records are ranked in descending priority, with the first matching record winning ties:
`(3, 1|10)` language `0x0409`, `(0, 0..=4)` language `0`, `(0, 0..=4)` non-zero language,
`(3, 1|10)` other language, `(3, 0)` language `0x0409`, `(3, 0)` other language, `(1, 0)`
language `0` (MacRoman), and `(1, 0)` non-zero language (ASCII-only; records containing any
byte `>= 0x80` are skipped, and total ASCII scanning per lookup is capped at
`min(storage_len, 131_070)` bytes, skipping `(1, 0)` non-zero-language candidates that exceed
the remaining budget while still considering higher-priority records). Individual records with
unsupported encodings, out-of-bounds
string spans, or language IDs `>= 0x8000` without a version 1 language-tag entry are skipped.
UTF-16BE records (platforms 0 and 3) decode lossily, replacing unpaired surrogates and any
trailing odd byte with `U+FFFD`.

<div class="ref-item" id="text-font-Face-outline_format" data-of="text.font.Face"><a class="ref-name" href="#text-font-Face-outline_format">text.font.Face.outline_format</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/text/font/lib.blood#L505" target="_blank" rel="noopener" title="text.font.Face.outline_format on GitHub">pkg/text/font/lib.blood ↗</a></div>

```blood sig
pub fn text.font.Face.outline_format(face: Face) -> OutlineFormat
```

Returns the outline data format of the face, resolved from its SFNT flavor and table presence
(see `OutlineFormat` for flavor rules and precedence).

<div class="ref-item" id="text-font-Face-outline_into" data-of="text.font.Face"><a class="ref-name" href="#text-font-Face-outline_into">text.font.Face.outline_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/text/font/glyf.blood#L630" target="_blank" rel="noopener" title="text.font.Face.outline_into on GitHub">pkg/text/font/glyf.blood ↗</a></div>

```blood sig
pub fn text.font.Face.outline_into<S: OutlineSink>(face: Face, glyph: GlyphId, mut scratch: Scratch, mut out: S) fails { Error }
```

Decodes `glyph`'s TrueType outline in font units (Y up) into `out`.

Empty and out-of-range glyph IDs return `()` with no callbacks, and single-point contours are
skipped. Non-TrueType faces and compound point matches referencing phantom-point indices
(`n..n+4`) fail with `.UnsupportedOutline`. All decoding completes before the first sink
callback, so failures leave `out` untouched.

<div class="ref-item" id="text-font-Face-postscript_name" data-of="text.font.Face"><a class="ref-name" href="#text-font-Face-postscript_name">text.font.Face.postscript_name</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/text/font/tables.blood#L1690" target="_blank" rel="noopener" title="text.font.Face.postscript_name on GitHub">pkg/text/font/tables.blood ↗</a></div>

```blood sig
pub fn text.font.Face.postscript_name(face: Face) -> Option<str>
```

Returns the PostScript font name (`name` ID 6).

<div class="ref-item" id="text-font-Face-subfamily_name" data-of="text.font.Face"><a class="ref-name" href="#text-font-Face-subfamily_name">text.font.Face.subfamily_name</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/text/font/tables.blood#L1684" target="_blank" rel="noopener" title="text.font.Face.subfamily_name on GitHub">pkg/text/font/tables.blood ↗</a></div>

```blood sig
pub fn text.font.Face.subfamily_name(face: Face) -> Option<str>
```

Returns the font subfamily name (`name` ID 2).

<div class="ref-item" id="text-font-Face-table_bytes" data-of="text.font.Face"><a class="ref-name" href="#text-font-Face-table_bytes">text.font.Face.table_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/text/font/sfnt.blood#L533" target="_blank" rel="noopener" title="text.font.Face.table_bytes on GitHub">pkg/text/font/sfnt.blood ↗</a></div>

```blood sig
pub fn text.font.Face.table_bytes(face: Face, tag: Tag) -> Option<[u8]> from { face }
```

Returns the bytes of table `tag` from this face's table directory, when present.

<div class="ref-item" id="text-font-Face-with_coordinates" data-of="text.font.Face"><a class="ref-name" href="#text-font-Face-with_coordinates">text.font.Face.with_coordinates</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/text/font/lib.blood#L473" target="_blank" rel="noopener" title="text.font.Face.with_coordinates on GitHub">pkg/text/font/lib.blood ↗</a></div>

```blood sig
pub fn text.font.Face.with_coordinates(face: Face, coordinates: [i16]) -> Face from { face, coordinates } fails { Error }
```

Returns a borrowed view of this face at the given normalized F2Dot14 variation coordinates
without re-parsing. Currently only the empty default instance is supported, and non-empty
slices fail with `Error.Kind.UnsupportedVariation`.

</div>

<div class="ref-item" id="text-font-Face-LineMetrics"><a class="ref-name" href="#text-font-Face-LineMetrics">text.font.Face.LineMetrics</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/text/font/lib.blood#L428" target="_blank" rel="noopener" title="text.font.Face.LineMetrics on GitHub">pkg/text/font/lib.blood ↗</a></div>

```blood sig
pub struct text.font.Face.LineMetrics { ascent: f32, descent: f32, line_gap: f32, line_height: f32 }
```

Scaled vertical metrics in pixels.

- `ascent: f32`: Ascender in pixels, positive above the baseline.
- `descent: f32`: Descender in pixels, typically negative below the baseline.
- `line_gap: f32`: Extra line spacing in pixels.
- `line_height: f32`: Total line height in pixels (`ascent - descent + line_gap`).

<div class="ref-item" id="text-font-Face-Metrics"><a class="ref-name" href="#text-font-Face-Metrics">text.font.Face.Metrics</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/text/font/lib.blood#L392" target="_blank" rel="noopener" title="text.font.Face.Metrics on GitHub">pkg/text/font/lib.blood ↗</a></div>

```blood sig
pub struct text.font.Face.Metrics { units_per_em: u16, ascent: i32, descent: i32, line_gap: i32, cap_height: i32, x_height: i32, underline_offset: i32, underline_thickness: i32, strikeout_offset: i32, strikeout_thickness: i32 }
```

Font-wide metrics in font design units (Y-up: positive above the baseline, negative below).

An `OS/2` table with `version > 5` or shorter than its version's minimum length (78 bytes for
v0, 86 bytes for v1, 96 bytes for v2-v4, 100 bytes for v5) is ignored. A `post` table shorter
than 32 bytes or with an unsupported version (outside 1.0, 2.0, 2.5, 3.0 and 4.0) is ignored.

- `units_per_em: u16`: Font design units per em square.
- `ascent: i32`: Typographic ascender, typically positive above the baseline: taken from `OS/2` when a supported `OS/2` version 4 (at least 96 bytes) or 5 (at least 100 bytes) sets `USE_TYPO_METRICS`, and from `hhea` otherwise.
- `descent: i32`: Typographic descender, typically negative below the baseline: taken from `OS/2` when a supported `OS/2` version 4 (at least 96 bytes) or 5 (at least 100 bytes) sets `USE_TYPO_METRICS`, and from `hhea` otherwise.
- `line_gap: i32`: Extra line spacing between lines: taken from `OS/2` when a supported `OS/2` version 4 (at least 96 bytes) or 5 (at least 100 bytes) sets `USE_TYPO_METRICS`, and from `hhea` otherwise.
- `cap_height: i32`: Capital height from `OS/2`, typically positive above the baseline (`0` when `OS/2` is absent, ignored, or `version < 2`).
- `x_height: i32`: Lowercase x-height from `OS/2`, typically positive above the baseline (`0` when `OS/2` is absent, ignored, or `version < 2`).
- `underline_offset: i32`: Underline position relative to the baseline from `post`, typically negative below the baseline (`0` when `post` is absent, shorter than 32 bytes, or an unsupported version).
- `underline_thickness: i32`: Underline stroke thickness from `post` (`0` when `post` is absent, shorter than 32 bytes, or an unsupported version).
- `strikeout_offset: i32`: Strikeout position relative to the baseline from `OS/2`, typically positive above the baseline (`0` when `OS/2` is absent or ignored).
- `strikeout_thickness: i32`: Strikeout stroke thickness from `OS/2` (`0` when `OS/2` is absent or ignored).

<div class="ref-item" id="text-font-FaceId"><a class="ref-name" href="#text-font-FaceId">text.font.FaceId</a><a class="ref-of" href="#of-text-font-FaceId">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/text/font/lib.blood#L28" target="_blank" rel="noopener" title="text.font.FaceId on GitHub">pkg/text/font/lib.blood ↗</a></div>

```blood sig
pub struct text.font.FaceId
```

Identifier for a face registered in a `Store` (distinct from a collection `index`).

<div class="ref-members" id="of-text-font-FaceId">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="text-font-FaceId-from_u32" data-of="text.font.FaceId"><a class="ref-name" href="#text-font-FaceId-from_u32">text.font.FaceId.from_u32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/text/font/lib.blood#L33" target="_blank" rel="noopener" title="text.font.FaceId.from_u32 on GitHub">pkg/text/font/lib.blood ↗</a></div>

```blood sig
pub fn text.font.FaceId.from_u32(raw: u32) -> Option<FaceId>
```

Builds a face index from a `u32`, or `.None` when `raw == std.u32.MAX`.

<div class="ref-item" id="text-font-FaceId-to_u32" data-of="text.font.FaceId"><a class="ref-name" href="#text-font-FaceId-to_u32">text.font.FaceId.to_u32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/text/font/lib.blood#L42" target="_blank" rel="noopener" title="text.font.FaceId.to_u32 on GitHub">pkg/text/font/lib.blood ↗</a></div>

```blood sig
pub fn text.font.FaceId.to_u32(id: FaceId) -> u32
```

Returns the numeric face index.

</div>

<div class="ref-item" id="text-font-GlyphId"><a class="ref-name" href="#text-font-GlyphId">text.font.GlyphId</a><a class="ref-of" href="#of-text-font-GlyphId">3 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/text/font/lib.blood#L49" target="_blank" rel="noopener" title="text.font.GlyphId on GitHub">pkg/text/font/lib.blood ↗</a></div>

```blood sig
pub struct text.font.GlyphId
```

Glyph identifier; `GlyphId.NOTDEF` (`0`) is the missing-glyph slot.

<div class="ref-members" id="of-text-font-GlyphId">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="text-font-GlyphId-from_u16" data-of="text.font.GlyphId"><a class="ref-name" href="#text-font-GlyphId-from_u16">text.font.GlyphId.from_u16</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/text/font/lib.blood#L57" target="_blank" rel="noopener" title="text.font.GlyphId.from_u16 on GitHub">pkg/text/font/lib.blood ↗</a></div>

```blood sig
pub fn text.font.GlyphId.from_u16(raw: u16) -> GlyphId
```

Converts a `u16` glyph index into a `GlyphId` (all `u16` values fit below `std.u32.MAX`).

<div class="ref-item" id="text-font-GlyphId-from_u32" data-of="text.font.GlyphId"><a class="ref-name" href="#text-font-GlyphId-from_u32">text.font.GlyphId.from_u32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/text/font/lib.blood#L68" target="_blank" rel="noopener" title="text.font.GlyphId.from_u32 on GitHub">pkg/text/font/lib.blood ↗</a></div>

```blood sig
pub fn text.font.GlyphId.from_u32(raw: u32) -> Option<GlyphId>
```

Builds a glyph index from a `u32`, or `.None` when `raw == std.u32.MAX`.

<div class="ref-item" id="text-font-GlyphId-to_u32" data-of="text.font.GlyphId"><a class="ref-name" href="#text-font-GlyphId-to_u32">text.font.GlyphId.to_u32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/text/font/lib.blood#L77" target="_blank" rel="noopener" title="text.font.GlyphId.to_u32 on GitHub">pkg/text/font/lib.blood ↗</a></div>

```blood sig
pub fn text.font.GlyphId.to_u32(id: GlyphId) -> u32
```

Returns the numeric glyph index.

</div>

<div class="ref-item" id="text-font-Scratch"><a class="ref-name" href="#text-font-Scratch">text.font.Scratch</a><a class="ref-of" href="#of-text-font-Scratch">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/text/font/lib.blood#L367" target="_blank" rel="noopener" title="text.font.Scratch on GitHub">pkg/text/font/lib.blood ↗</a></div>

```blood sig
pub struct text.font.Scratch
```

Reusable scratch buffers for allocation-free steady-state outline extraction.

<div class="ref-members" id="of-text-font-Scratch">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="text-font-Scratch-new" data-of="text.font.Scratch"><a class="ref-name" href="#text-font-Scratch-new">text.font.Scratch.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/text/font/lib.blood#L376" target="_blank" rel="noopener" title="text.font.Scratch.new on GitHub">pkg/text/font/lib.blood ↗</a></div>

```blood sig
pub fn text.font.Scratch.new() -> Scratch
```

Creates empty scratch buffers without heap allocation.

</div>

<div class="ref-item" id="text-font-Store"><a class="ref-name" href="#text-font-Store">text.font.Store</a><a class="ref-of" href="#of-text-font-Store">6 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/text/font/lib.blood#L522" target="_blank" rel="noopener" title="text.font.Store on GitHub">pkg/text/font/lib.blood ↗</a></div>

```blood sig
pub struct text.font.Store
```

Owns validated font byte buffers and parsed face metadata keyed by `FaceId`, sharing one
buffer across faces loaded from a collection and lending zero-copy `Face` views in O(1)
without re-parsing.

<div class="ref-members" id="of-text-font-Store">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="text-font-Store-face" data-of="text.font.Store"><a class="ref-name" href="#text-font-Store-face">text.font.Store.face</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/text/font/lib.blood#L606" target="_blank" rel="noopener" title="text.font.Store.face on GitHub">pkg/text/font/lib.blood ↗</a></div>

```blood sig
pub fn text.font.Store.face(store: Store, id: FaceId) -> Option<Face> from { store }
```

Returns a borrowed view of the registered face `id`, or `.None` when out of range.

<div class="ref-item" id="text-font-Store-insert" data-of="text.font.Store"><a class="ref-name" href="#text-font-Store-insert">text.font.Store.insert</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/text/font/lib.blood#L544" target="_blank" rel="noopener" title="text.font.Store.insert on GitHub">pkg/text/font/lib.blood ↗</a></div>

```blood sig
pub fn text.font.Store.insert(mut store: Store, move bytes: Vec<u8>, index: u32 = 0) -> FaceId fails { Error }
```

Inserts one face parsed from `bytes` at collection `index` and returns its `FaceId`.
Enforces the 256 MiB parse-work budget (failing with `Error.Kind.LimitExceeded` if exceeded)
and checks limits before mutating, so failure leaves the store unchanged.

<div class="ref-item" id="text-font-Store-insert_collection_into" data-of="text.font.Store"><a class="ref-name" href="#text-font-Store-insert_collection_into">text.font.Store.insert_collection_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/text/font/lib.blood#L567" target="_blank" rel="noopener" title="text.font.Store.insert_collection_into on GitHub">pkg/text/font/lib.blood ↗</a></div>

```blood sig
pub fn text.font.Store.insert_collection_into(mut store: Store, move bytes: Vec<u8>, mut out: Vec<FaceId>) fails { Error }
```

Parses every face in a font collection and appends them to the store and `out` as new
`FaceId`s, leaving pre-existing items in `out` intact. Enforces `MAX_COLLECTION_FACES` and a
256 MiB aggregate parse-work budget across the collection; any failure restores the store's
registered faces and `out` to their prior lengths without keeping `bytes`.

<div class="ref-item" id="text-font-Store-is_empty" data-of="text.font.Store"><a class="ref-name" href="#text-font-Store-is_empty">text.font.Store.is_empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/text/font/lib.blood#L539" target="_blank" rel="noopener" title="text.font.Store.is_empty on GitHub">pkg/text/font/lib.blood ↗</a></div>

```blood sig
pub fn text.font.Store.is_empty(store: Store) -> bool
```

Returns whether the store holds no registered faces.

<div class="ref-item" id="text-font-Store-len" data-of="text.font.Store"><a class="ref-name" href="#text-font-Store-len">text.font.Store.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/text/font/lib.blood#L536" target="_blank" rel="noopener" title="text.font.Store.len on GitHub">pkg/text/font/lib.blood ↗</a></div>

```blood sig
pub fn text.font.Store.len(store: Store) -> u64
```

Returns the number of registered faces.

<div class="ref-item" id="text-font-Store-new" data-of="text.font.Store"><a class="ref-name" href="#text-font-Store-new">text.font.Store.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/text/font/lib.blood#L528" target="_blank" rel="noopener" title="text.font.Store.new on GitHub">pkg/text/font/lib.blood ↗</a></div>

```blood sig
pub fn text.font.Store.new() -> Store
```

Creates an empty face store.

</div>

<div class="ref-item" id="text-font-Tag"><a class="ref-name" href="#text-font-Tag">text.font.Tag</a><a class="ref-of" href="#of-text-font-Tag">3 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/text/font/lib.blood#L84" target="_blank" rel="noopener" title="text.font.Tag on GitHub">pkg/text/font/lib.blood ↗</a></div>

```blood sig
pub struct text.font.Tag
```

Four-byte big-endian OpenType table tag.

<div class="ref-members" id="of-text-font-Tag">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="text-font-Tag-from_bytes" data-of="text.font.Tag"><a class="ref-name" href="#text-font-Tag-from_bytes">text.font.Tag.from_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/text/font/lib.blood#L92" target="_blank" rel="noopener" title="text.font.Tag.from_bytes on GitHub">pkg/text/font/lib.blood ↗</a></div>

```blood sig
pub fn text.font.Tag.from_bytes(bytes: [u8; 4]) -> Tag
```

Builds a tag from four bytes in big-endian order.

<div class="ref-item" id="text-font-Tag-from_u32" data-of="text.font.Tag"><a class="ref-name" href="#text-font-Tag-from_u32">text.font.Tag.from_u32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/text/font/lib.blood#L89" target="_blank" rel="noopener" title="text.font.Tag.from_u32 on GitHub">pkg/text/font/lib.blood ↗</a></div>

```blood sig
pub fn text.font.Tag.from_u32(raw: u32) -> Tag
```

Builds a tag from its packed big-endian `u32` value.

<div class="ref-item" id="text-font-Tag-to_u32" data-of="text.font.Tag"><a class="ref-name" href="#text-font-Tag-to_u32">text.font.Tag.to_u32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/text/font/lib.blood#L97" target="_blank" rel="noopener" title="text.font.Tag.to_u32 on GitHub">pkg/text/font/lib.blood ↗</a></div>

```blood sig
pub fn text.font.Tag.to_u32(tag: Tag) -> u32
```

Returns the packed big-endian `u32` value.

</div>


## Enums

<div class="ref-item" id="text-font-Error-Kind"><a class="ref-name" href="#text-font-Error-Kind">text.font.Error.Kind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/text/font/lib.blood#L110" target="_blank" rel="noopener" title="text.font.Error.Kind on GitHub">pkg/text/font/lib.blood ↗</a></div>

```blood sig
pub enum text.font.Error.Kind { InvalidMagic, InvalidIndex, Truncated, OffsetOverflow, ChecksumMismatch, MissingTable, InvalidTable, CyclicGlyph, LimitExceeded, UnsupportedOutline, UnsupportedVariation, InvalidSize }
```

Failure categories for font parsing, validation and outline extraction.

- `InvalidMagic`: Font header does not start with a recognized sfnt or collection signature.
- `InvalidIndex`: Requested collection index is out of range.
- `Truncated`: Font data ends before a required field or table.
- `OffsetOverflow`: A table offset or length overflows the font bounds.
- `ChecksumMismatch`: A table checksum does not match its header value.
- `MissingTable`: A required font table is absent.
- `InvalidTable`: A required font table is malformed.
- `CyclicGlyph`: A compound glyph references itself directly or indirectly.
- `LimitExceeded`: A resource limit such as face, table, point, component or work budget was exceeded.
- `UnsupportedOutline`: The face lacks supported TrueType outline data, or uses an unsupported outline feature such as compound phantom-point matching.
- `UnsupportedVariation`: Non-empty variation coordinates were supplied, which are not yet supported.
- `InvalidSize`: A requested pixel size or metric value is invalid.

<div class="ref-item" id="text-font-OutlineFormat"><a class="ref-name" href="#text-font-OutlineFormat">text.font.OutlineFormat</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/text/font/lib.blood#L175" target="_blank" rel="noopener" title="text.font.OutlineFormat on GitHub">pkg/text/font/lib.blood ↗</a></div>

```blood sig
pub enum text.font.OutlineFormat { TrueType, Cff, Cff2, AppleHvgl, BitmapOnly }
```

Outline data format present in a face.

`OTTO` faces require either `CFF ` or `CFF2` (not both) and reject `glyf` or `loca`.
Non-`OTTO` faces (`0x00010000` and `true`) reject `CFF ` and `CFF2`, and resolve `glyf`+`loca`
ahead of `hvgl`, and `hvgl` ahead of bitmap-only tables (`sbix`, `CBDT`, `EBDT`, `bdat`).

- `TrueType`: TrueType quadratic outlines in `glyf`/`loca`.
- `Cff`: Compact Font Format (CFF) outlines.
- `Cff2`: CFF version 2 outlines.
- `AppleHvgl`: Apple `hvgl` glyph outline data.
- `BitmapOnly`: Bitmap-only face with no outline table.


## Functions

<div class="ref-item" id="text-font-collection_count"><a class="ref-name" href="#text-font-collection_count">text.font.collection_count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/text/font/sfnt.blood#L42" target="_blank" rel="noopener" title="text.font.collection_count on GitHub">pkg/text/font/sfnt.blood ↗</a></div>

```blood sig
pub fn text.font.collection_count(bytes: [u8]) -> u32 fails { Error }
```

Returns the number of font faces in `bytes`: `1` for a single SFNT (requiring at least the
12-byte offset-table header), or `numFonts` for `ttcf` (up to `MAX_COLLECTION_FACES`).

<div class="ref-item" id="text-font-verify_checksums"><a class="ref-name" href="#text-font-verify_checksums">text.font.verify_checksums</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/text/font/sfnt.blood#L402" target="_blank" rel="noopener" title="text.font.verify_checksums on GitHub">pkg/text/font/sfnt.blood ↗</a></div>

```blood sig
pub fn text.font.verify_checksums(bytes: [u8], index: u32 = 0) fails { Error }
```

Verifies every table checksum for face `index`. The whole-file `head.checkSumAdjustment` is
verified only for standalone single-face SFNT files, not `ttcf` collections.


## Constants

<div class="ref-item" id="text-font-GlyphId-NOTDEF"><a class="ref-name" href="#text-font-GlyphId-NOTDEF">text.font.GlyphId.NOTDEF</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/text/font/lib.blood#L54" target="_blank" rel="noopener" title="text.font.GlyphId.NOTDEF on GitHub">pkg/text/font/lib.blood ↗</a></div>

```blood sig
pub const text.font.GlyphId.NOTDEF: GlyphId
```

The missing-glyph identifier (`0`).

<div class="ref-item" id="text-font-MAX_COLLECTION_FACES"><a class="ref-name" href="#text-font-MAX_COLLECTION_FACES">text.font.MAX_COLLECTION_FACES</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/text/font/lib.blood#L10" target="_blank" rel="noopener" title="text.font.MAX_COLLECTION_FACES on GitHub">pkg/text/font/lib.blood ↗</a></div>

```blood sig
pub const text.font.MAX_COLLECTION_FACES: u32
```

Maximum number of faces accepted in one TrueType Collection (`ttcf`).

<div class="ref-item" id="text-font-MAX_COMPOUND_COMPONENTS"><a class="ref-name" href="#text-font-MAX_COMPOUND_COMPONENTS">text.font.MAX_COMPOUND_COMPONENTS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/text/font/lib.blood#L14" target="_blank" rel="noopener" title="text.font.MAX_COMPOUND_COMPONENTS on GitHub">pkg/text/font/lib.blood ↗</a></div>

```blood sig
pub const text.font.MAX_COMPOUND_COMPONENTS: u32
```

Maximum total components expanded for one compound glyph.

<div class="ref-item" id="text-font-MAX_COMPOUND_DEPTH"><a class="ref-name" href="#text-font-MAX_COMPOUND_DEPTH">text.font.MAX_COMPOUND_DEPTH</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/text/font/lib.blood#L12" target="_blank" rel="noopener" title="text.font.MAX_COMPOUND_DEPTH on GitHub">pkg/text/font/lib.blood ↗</a></div>

```blood sig
pub const text.font.MAX_COMPOUND_DEPTH: u32
```

Maximum nesting depth for compound glyph components.

<div class="ref-item" id="text-font-MAX_FONT_BYTES"><a class="ref-name" href="#text-font-MAX_FONT_BYTES">text.font.MAX_FONT_BYTES</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/text/font/lib.blood#L6" target="_blank" rel="noopener" title="text.font.MAX_FONT_BYTES on GitHub">pkg/text/font/lib.blood ↗</a></div>

```blood sig
pub const text.font.MAX_FONT_BYTES: u64
```

Maximum supported font byte length (256 MiB).

<div class="ref-item" id="text-font-MAX_OUTLINE_COORDINATE"><a class="ref-name" href="#text-font-MAX_OUTLINE_COORDINATE">text.font.MAX_OUTLINE_COORDINATE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/text/font/lib.blood#L18" target="_blank" rel="noopener" title="text.font.MAX_OUTLINE_COORDINATE on GitHub">pkg/text/font/lib.blood ↗</a></div>

```blood sig
pub const text.font.MAX_OUTLINE_COORDINATE: f32
```

Maximum absolute coordinate magnitude accepted in an outline.

<div class="ref-item" id="text-font-MAX_OUTLINE_POINTS"><a class="ref-name" href="#text-font-MAX_OUTLINE_POINTS">text.font.MAX_OUTLINE_POINTS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/text/font/lib.blood#L16" target="_blank" rel="noopener" title="text.font.MAX_OUTLINE_POINTS on GitHub">pkg/text/font/lib.blood ↗</a></div>

```blood sig
pub const text.font.MAX_OUTLINE_POINTS: u32
```

Maximum points collected for one outline.

<div class="ref-item" id="text-font-MAX_TABLES"><a class="ref-name" href="#text-font-MAX_TABLES">text.font.MAX_TABLES</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/text/font/lib.blood#L8" target="_blank" rel="noopener" title="text.font.MAX_TABLES on GitHub">pkg/text/font/lib.blood ↗</a></div>

```blood sig
pub const text.font.MAX_TABLES: u16
```

Maximum number of tables accepted in one font or collection face.


## Trait implementations

<p class="ref-impls"><code id="text-font-Eq_for_Bounds">Eq for text.font.Bounds</code> <code id="text-font-Eq_for_ChecksumMode">Eq for text.font.ChecksumMode</code> <code id="text-font-Eq_for_CmapEncoding">Eq for text.font.CmapEncoding</code> <code id="text-font-Eq_for_CmapFormat">Eq for text.font.CmapFormat</code> <code id="text-font-Eq_for_CmapGroupMapping">Eq for text.font.CmapGroupMapping</code> <code id="text-font-Eq_for_CompStep">Eq for text.font.CompStep</code> <code id="text-font-Eq_for_ContainerKind">Eq for text.font.ContainerKind</code> <code id="text-font-Eq_for_Error">Eq for text.font.Error</code> <code id="text-font-Eq_for_FaceId">Eq for text.font.FaceId</code> <code id="text-font-Eq_for_GlyphId">Eq for text.font.GlyphId</code> <code id="text-font-Eq_for_LocaFormat">Eq for text.font.LocaFormat</code> <code id="text-font-Eq_for_NameEncoding">Eq for text.font.NameEncoding</code> <code id="text-font-Eq_for_OutlineFormat">Eq for text.font.OutlineFormat</code> <code id="text-font-Eq_for_Tag">Eq for text.font.Tag</code> <code id="text-font-Error-Eq_for_Kind">Eq for text.font.Error.Kind</code> <code id="text-font-Error-Show_for_Kind">Show for text.font.Error.Kind</code> <code id="text-font-Face-Eq_for_LineMetrics">Eq for text.font.Face.LineMetrics</code> <code id="text-font-Face-Eq_for_Metrics">Eq for text.font.Face.Metrics</code> <code id="text-font-Face-Show_for_LineMetrics">Show for text.font.Face.LineMetrics</code> <code id="text-font-Face-Show_for_Metrics">Show for text.font.Face.Metrics</code> <code id="text-font-Hash_for_FaceId">Hash for text.font.FaceId</code> <code id="text-font-Hash_for_GlyphId">Hash for text.font.GlyphId</code> <code id="text-font-Hash_for_Tag">Hash for text.font.Tag</code> <code id="text-font-Ord_for_FaceId">Ord for text.font.FaceId</code> <code id="text-font-Ord_for_GlyphId">Ord for text.font.GlyphId</code> <code id="text-font-Ord_for_Tag">Ord for text.font.Tag</code> <code id="text-font-Show_for_Bounds">Show for text.font.Bounds</code> <code id="text-font-Show_for_Error">Show for text.font.Error</code> <code id="text-font-Show_for_FaceId">Show for text.font.FaceId</code> <code id="text-font-Show_for_GlyphId">Show for text.font.GlyphId</code> <code id="text-font-Show_for_OutlineFormat">Show for text.font.OutlineFormat</code> <code id="text-font-Show_for_Tag">Show for text.font.Tag</code></p>


## Files

| File | Items |
|---|---|
| [pkg/text/font/glyf.blood](https://github.com/anomalyco/blood/blob/v0.0.27/pkg/text/font/glyf.blood) | 2 |
| [pkg/text/font/lib.blood](https://github.com/anomalyco/blood/blob/v0.0.27/pkg/text/font/lib.blood) | 49 |
| [pkg/text/font/sfnt.blood](https://github.com/anomalyco/blood/blob/v0.0.27/pkg/text/font/sfnt.blood) | 4 |
| [pkg/text/font/tables.blood](https://github.com/anomalyco/blood/blob/v0.0.27/pkg/text/font/tables.blood) | 9 |
