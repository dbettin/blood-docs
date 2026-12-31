---
title: toml
description: Parses, edits and formats TOML, keeping comments. 265 public items.
---

```sh
blood pkg add toml
```

This page has the README from [pkg/toml](https://github.com/anomalyco/blood/tree/v0.0.29/pkg/toml) at v0.0.29, then [every public item](#api). The README's code samples are upstream's and weren't compiled for this site.

Parse, validate, edit (comment-preserving), and format TOML 1.1 (and strict TOML 1.0 via `toml.Spec.V1_0`) in pure Blood. The package requires no capabilities or
foreign libraries. It keeps table entries in document order, including when a later
header fills in an implicit parent.

```blood show
let doc = toml.parse("title = 'build'\n[[job]]\nsteps = ['test', 'ship']")?
let title = doc.get_str("title") ?? "untitled"
let step = toml.Value.query(move doc, "job[0].steps[-1]")?
if step is .Some(v) { assert toml.encode_json(v, false) == "\"ship\"" }

let edited = toml.set_value("# header\ntitle = 'build' # keep\n", "title", "'ship'")?
let formatted = toml.format("a=1 # keep\n[b]\nc=[1,2]\n")?
```

## Reading a document

- `toml.parse(text)` returns a `Value.Table`. `toml.parse_bytes(bytes: [u8])`
  validates UTF-8 and reads the slice directly. `toml.decode_utf8(bytes: [u8])`
  returns an owned string when you need one.
- `toml.check(text)` and `toml.check_bytes(bytes: [u8])` validate the whole document.
  They still check escapes, collisions, calendars and numeric range. They validate
  string payloads and array elements without retaining their values. Ordinary
  keys refer to the source; escaped keys are decoded for duplicate checks.
  Later `[[array]]` headers can reuse the previous item’s storage.
- These functions fail with `Error { line, col, offset, msg }`. Lines and
  Unicode scalar columns start at 1. A tab counts as one scalar. `offset` is a
  **zero-based byte position in the original input**, including both bytes of CRLF.
  Invalid UTF-8 also carries coordinates. Duplicate keys point at the conflicting
  key segment, even when its value spans lines.

## Looking up values

`doc.get(key)` returns `Option<Value>`. `get_str`, `get_int`, `get_float`,
`get_bool`, `get_datetime`, `get_table` and `get_array` also check the type.
The result is owned; missing and mismatched members both return `None`. Keys are
literal: `get("a.b")` looks for one member named `a.b`. To iterate by borrow,
match `.Table(entries)` or `.Array(items)` on the document.

`Value.query(move doc, path)` consumes a document and moves out the selected
subtree. A malformed path fails with `Error` in the path. An absent member,
a non-canonical index or an out-of-bounds index returns `None`. To reuse a path,
parse it once with `toml.parse_segments(path)?` (for `PathSeg`, supporting
bracket and negative indices) or `toml.parse_path(path)?` (for dotted keys).

For a one-shot lookup, `toml.select_bytes(bytes, parts)` validates the entire
document but skips unrelated branches. The query follows logical array indices
even when earlier items have been recycled. An invalid statement after the
requested key still fails the read. An empty segment list returns the root.

| Path | Meaning |
| --- | --- |
| `server.host` | Two nested keys |
| `server."a.b".0` | First element of the array named `a.b` |
| `arr[0].name` | `name` key of the first element of `arr` |
| `items[-1]` | Last element of `items` |
| `""` | An empty key |
| `01` | Literal key in a table; never an array index |

Path segments support the same basic and literal quotes, escapes and surrounding
spaces as dotted keys. Arrays accept canonical unsigned decimal indices (`.0`, `[0]`)
and negative bracket indices (`[-1]`).

## Comment-preserving editing (`cst.blood`, `edit.blood`)

- `toml.set_value(text, path, raw_value)` / `toml.set_value_with(text, path, raw_value, spec)`
  updates an existing key, array element, or inline-table entry in place by replacing only its
  value byte span — keeping key formatting, indentation, line endings (`\n` or `\r\n`), and
  every inline and standalone comment byte-for-byte intact. Missing keys are inserted cleanly
  into the matching `[table]` / inline table / dotted table or into a newly appended `[table]`.
- `toml.set_string_with(text, path, text_val, spec)` encodes `text_val` as a TOML basic string.
- `toml.delete_path(text, path)` / `toml.delete_path_with(text, path, if_exists, spec)` removes
  a key, `[table]` section (and its subtables), `[[array_of_tables]]` item, inline-table entry,
  or array element while fixing commas and preserving comments on untouched entries.
- `toml.edit(text, ops)` / `toml.edit_bytes_with(bytes, ops, spec)` applies a sequence of
  `EditOp`s and re-validates the final output against `spec` so invalid TOML is never emitted.

## Comment-preserving canonical formatting (`fmt.blood`)

- `toml.format(text)` / `toml.format_with(text, FmtOptions { indent, sort_keys, spec })` /
  `toml.format_bytes_with(bytes, opts)` canonically formats TOML 1.0 and 1.1 documents while
  preserving every comment (header, standalone, section, inline, array, multiline inline-table,
  and footer) and exact scalar representation.
- Guaranteed semantically invariant (`parse(format(x)) == parse(x)`) and strictly idempotent
  on the first pass (`format(format(x)) == format(x)`).

## JSON

`toml.encode_json(v, false)` produces compact JSON. `toml.encode_json(v, true)` produces
[toml-test](https://github.com/toml-lang/toml-test) JSON, e.g.
`{"count":{"type":"integer","value":"12"}}`. `toml.encode_json_into(v, tagged, mut out)`
appends to `std.bytes.Bytes` without a newline.

For incremental output, use `toml.JsonCursor.new(tagged)`. Call
`cursor.fill(v, threshold, mut out)` with the **same** value until it returns
`true`. Write and clear the buffer after every call, including the last. The
positive byte threshold is a flush target; one long key or scalar can exceed it.
The [CLI](https://github.com/anomalyco/blood/blob/v0.0.29/apps/btoml/README.md) uses this API for queries and tagged JSON.

For plain JSON directly from TOML, `toml.json_into(bytes, mut out)` appends a
compact document without a newline, and `toml.select_json_into(bytes, segs, mut out)`
returns `SelectResult.Found` or `SelectResult.Missing` (leaving `out` intact when
absent or invalid). It encodes sealed values as it reads them.
A table keeps space for children that later headers can reopen. Adjacent
completed leaf items of an array of tables share a buffer. The parser only
appends to `out` after it has validated the whole document.

- Finite floats use shortest round-trip decimal text, preserving negative zero.
  In plain JSON non-finite floats become `"nan"`, `"inf"` or `"-inf"`.
- `get_datetime` returns `(raw, DateKind)` with the exact source spelling,
  including fractional precision, offset and separator, except that TOML 1.1
  omitted seconds are normalized to `:00` (see [Boundaries](#boundaries)).
  Plain JSON preserves this text. Tagged JSON distinguishes `datetime`,
  `datetime-local`, `date-local` and `time-local`.

## Boundaries

- [TOML 1.1](https://toml.io/en/v1.1.0) (default, `Spec.V1_1`): supports
  multiline inline tables with comments and trailing commas, omitted seconds in
  times/datetimes (normalized to `:00`), and `\e` / `\xHH` escapes. Pass
  `Spec.V1_0` to `parse_with`, `parse_bytes_with`, `check_with`, `check_bytes_with`,
  `select_bytes_with`, `select_segments_bytes_with`, `select_json_into_with`,
  `json_into_with`, `parse_path_with`, `parse_segments_with`,
  `edit_bytes_with`, or `format_bytes_with` for strict
  [TOML 1.0](https://toml.io/en/v1.0.0) validation.
- Integers are signed 64-bit, including hexadecimal, octal and binary literals.
  Out-of-range integers fail. Floats use binary64, including overflow to infinity
  and underflow to signed zero.
- Four-digit years include `0000`. Second `60` is allowed at a possible UTC
  month boundary, accounting for the offset. Without an offset, the local date
  can be the last day of the month, or the first day before `23:59:60` (since
  RFC 3339 offsets stop at `+23:59`). A time alone has no date to check.
  The parser does not consult a historical leap-second list.
- Up to 64 containers below the root and 64 segments per document key.
  An array of tables contributes two levels (array and item). A path may have
  65 segments to reach a scalar in the deepest table.
- Parsing reads the whole input. Validation retains the keys and structure that
  later headers may address. It is not a constant-space stream parser.

Run `blood test pkg/toml/ apps/btoml/` for the library and CLI regression suites.

## API

Generated with `blood map` and `blood show` from blood 0.0.29. Parameters borrow unless the signature says `mut` or `move`.

<div class="ref-start"></div>

## Structs

<div class="ref-item" id="toml-AddrPart"><a class="ref-name" href="#toml-AddrPart">toml.AddrPart</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/cst.blood#L31" target="_blank" rel="noopener" title="toml.AddrPart on GitHub">pkg/toml/cst.blood ↗</a></div>

```blood sig
pub struct toml.AddrPart { key: str, aot_index: std.Option<u64> }
```

One component of a section's resolved semantic address. Plain tables have `aot_index: .None`;
each ``array_of_tables`` instance carries its zero-based logical index.

<div class="ref-item" id="toml-AotCount"><a class="ref-name" href="#toml-AotCount">toml.AotCount</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/cst.blood#L143" target="_blank" rel="noopener" title="toml.AotCount on GitHub">pkg/toml/cst.blood ↗</a></div>

```blood sig
pub struct toml.AotCount { prefix: std.Vec<AddrPart>, count: u64 }
```

Total item count seen for one ``array_of_tables`` address prefix.

<div class="ref-item" id="toml-ArrayId"><a class="ref-name" href="#toml-ArrayId">toml.ArrayId</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/doc.blood#L9" target="_blank" rel="noopener" title="toml.ArrayId on GitHub">pkg/toml/parse/doc.blood ↗</a></div>

```blood sig
struct toml.ArrayId { raw: u64 }
```

<div class="ref-item" id="toml-CommentLine"><a class="ref-name" href="#toml-CommentLine">toml.CommentLine</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/cst.blood#L122" target="_blank" rel="noopener" title="toml.CommentLine on GitHub">pkg/toml/cst.blood ↗</a></div>

```blood sig
pub struct toml.CommentLine { line_span: Span, text_span: Span }
```

One comment line: full line span (including indent and EOL) plus `#...` text span.

<div class="ref-item" id="toml-CstArray"><a class="ref-name" href="#toml-CstArray">toml.CstArray</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/cst.blood#L56" target="_blank" rel="noopener" title="toml.CstArray on GitHub">pkg/toml/cst.blood ↗</a></div>

```blood sig
pub struct toml.CstArray { span: Span, multiline: bool, items: std.Vec<CstArrayItem>, trailing: std.Vec<ArrayTrivia> }
```

A TOML array `[...]`, preserving layout (`multiline`) and every comment and blank line.

<div class="ref-item" id="toml-CstArrayItem"><a class="ref-name" href="#toml-CstArrayItem">toml.CstArrayItem</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/cst.blood#L45" target="_blank" rel="noopener" title="toml.CstArrayItem on GitHub">pkg/toml/cst.blood ↗</a></div>

```blood sig
pub struct toml.CstArrayItem { leading: std.Vec<ArrayTrivia>, value: CstValue, value_span: Span, same_line_pre_comma: std.Option<Span>, pre_comma_trivia: std.Vec<ArrayTrivia>, comma_span: std.Option<Span>, inline_comment: std.Option<Span> }
```

One element inside a TOML array, retaining leading trivia, pre-comma comments, comma span,
and same-line inline comment.

<div class="ref-item" id="toml-CstDoc"><a class="ref-name" href="#toml-CstDoc">toml.CstDoc</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/cst.blood#L149" target="_blank" rel="noopener" title="toml.CstDoc on GitHub">pkg/toml/cst.blood ↗</a></div>

```blood sig
pub struct toml.CstDoc { crlf: bool, sections: std.Vec<CstSection>, .. }
```

A lossless CST parsed from spec-validated TOML source bytes.

<div class="ref-item" id="toml-CstEntry"><a class="ref-name" href="#toml-CstEntry">toml.CstEntry</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/cst.blood#L94" target="_blank" rel="noopener" title="toml.CstEntry on GitHub">pkg/toml/cst.blood ↗</a></div>

```blood sig
pub struct toml.CstEntry { line_span: Span, indent_span: Span, keys: std.Vec<KeySegment>, key_span: Span, value_span: Span, value: CstValue, inline_comment: std.Option<Span>, eol_span: Span }
```

A top-level or table-level `key = value` statement with full line, indent, and comment spans.

<div class="ref-item" id="toml-CstInlineEntry"><a class="ref-name" href="#toml-CstInlineEntry">toml.CstInlineEntry</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/cst.blood#L64" target="_blank" rel="noopener" title="toml.CstInlineEntry on GitHub">pkg/toml/cst.blood ↗</a></div>

```blood sig
pub struct toml.CstInlineEntry { leading: std.Vec<ArrayTrivia>, keys: std.Vec<KeySegment>, key_span: Span, value: CstValue, value_span: Span, same_line_pre_comma: std.Option<Span>, pre_comma_trivia: std.Vec<ArrayTrivia>, comma_span: std.Option<Span>, inline_comment: std.Option<Span> }
```

One key-value entry inside a TOML inline table `{ ... }`.

<div class="ref-item" id="toml-CstInlineTable"><a class="ref-name" href="#toml-CstInlineTable">toml.CstInlineTable</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/cst.blood#L78" target="_blank" rel="noopener" title="toml.CstInlineTable on GitHub">pkg/toml/cst.blood ↗</a></div>

```blood sig
pub struct toml.CstInlineTable { span: Span, multiline: bool, entries: std.Vec<CstInlineEntry>, trailing: std.Vec<ArrayTrivia> }
```

A TOML inline table `{ ... }` (single-line in 1.0, optionally multiline with comments and
trailing commas in 1.1).

<div class="ref-item" id="toml-CstSection"><a class="ref-name" href="#toml-CstSection">toml.CstSection</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/cst.blood#L128" target="_blank" rel="noopener" title="toml.CstSection on GitHub">pkg/toml/cst.blood ↗</a></div>

```blood sig
pub struct toml.CstSection { kind: HeaderKind, leading_comments: std.Vec<CommentLine>, header_line_span: Span, header_indent_span: Span, header_keys: std.Vec<KeySegment>, header_inline_comment: std.Option<Span>, header_eol_span: Span, items: std.Vec<Item>, start_offset: u64, end_offset: u64, addr: std.Vec<AddrPart> }
```

A document section: the implicit root section (index 0) or a `[table]` / ``aot`` section.

<div class="ref-item" id="toml-Doc"><a class="ref-name" href="#toml-Doc">toml.Doc</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/doc.blood#L230" target="_blank" rel="noopener" title="toml.Doc on GitHub">pkg/toml/parse/doc.blood ↗</a></div>

```blood sig
struct toml.Doc { nodes: std.Vec<Node>, arrays: std.Vec<TableArray>, field_pool: std.Vec<Field>, body_pool: std.bytes.Bytes, src_len: u64, decoded: std.Vec<str>, values: std.Vec<Value>, free_decoded: std.Vec<u64>, free_values: std.Vec<u64>, free_nodes: std.Vec<u64>, free_arrays: std.Vec<u64>, header_node: NodeId, header_depth: u64, dot_sec: u64, dot_from: u64, dot_len: u64, dot_node: u64, dot_depth: u64, hdr_from: u64, hdr_len: u64, hdr_node: u64, hdr_depth: u64, hdr_pfrom: u64, hdr_plen: u64, hdr_pnode: u64, hdr_pdepth: u64, hit_focus: Focus, tagged: bool, field_pool_reserved: bool, selected: std.Option<Selected>, selected_json: std.bytes.Bytes }
```

- `body_pool: std.bytes.Bytes`: Shared JSON body slab for `AMODE_JSON_NODE` / `.Json` node bodies.
- `field_pool_reserved: bool`: True once `field_pool` capacity has been reserved (avoids pure-hostile `Vec.cap`).

<div class="ref-item" id="toml-Entry"><a class="ref-name" href="#toml-Entry">toml.Entry</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/value.blood#L24" target="_blank" rel="noopener" title="toml.Entry on GitHub">pkg/toml/value.blood ↗</a></div>

```blood sig
pub struct toml.Entry { key: str, value: Value }
```

One table member, in the order the document wrote it.

<div class="ref-item" id="toml-Error"><a class="ref-name" href="#toml-Error">toml.Error</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/value.blood#L43" target="_blank" rel="noopener" title="toml.Error on GitHub">pkg/toml/value.blood ↗</a></div>

```blood sig
pub struct toml.Error { line: u64, col: u64, offset: u64, msg: str }
```

Where a document stopped, in one-based lines and Unicode scalar columns plus a zero-based byte offset.

<div class="ref-item" id="toml-Field"><a class="ref-name" href="#toml-Field">toml.Field</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/doc.blood#L185" target="_blank" rel="noopener" title="toml.Field on GitHub">pkg/toml/parse/doc.blood ↗</a></div>

```blood sig
struct toml.Field { from: u64, to: u64, payload: u64, end_tag: u64 }
```

32-byte `Copy` field descriptor (zero drop glue, zero padding).
`end_tag` packs `body` offset `<< 3` above the 3-bit `TAG_*` discriminant.
`payload` holds `NodeId.raw` for `TAG_TABLE`, `ArrayId.raw` for `TAG_ARRAY`,
an index into `Doc.values` for `TAG_CLOSED_*`, or `0` for `TAG_SEALED_*`.

<div class="ref-item" id="toml-FmtOptions"><a class="ref-name" href="#toml-FmtOptions">toml.FmtOptions</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/fmt.blood#L12" target="_blank" rel="noopener" title="toml.FmtOptions on GitHub">pkg/toml/fmt.blood ↗</a></div>

```blood sig
pub struct toml.FmtOptions { indent: u64, sort_keys: bool, spec: Spec }
```

Formatting options for `format_with` and `format_bytes_with` (`indent` must be `<= 64`).

<div class="ref-item" id="toml-JsonCursor"><a class="ref-name" href="#toml-JsonCursor">toml.JsonCursor</a><a class="ref-of" href="#of-toml-JsonCursor">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/json.blood#L36" target="_blank" rel="noopener" title="toml.JsonCursor on GitHub">pkg/toml/json.blood ↗</a></div>

```blood sig
pub struct toml.JsonCursor
```

Resume serialization of the same immutable value after flushing `out`.
Only interrupted containers need stack entries, in innermost-first order.

<div class="ref-members" id="of-toml-JsonCursor">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="toml-JsonCursor-fill" data-of="toml.JsonCursor"><a class="ref-name" href="#toml-JsonCursor-fill">toml.JsonCursor.fill</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/json.blood#L46" target="_blank" rel="noopener" title="toml.JsonCursor.fill on GitHub">pkg/toml/json.blood ↗</a></div>

```blood sig
pub fn toml.JsonCursor.fill(mut c: JsonCursor, v: Value, threshold: u64, mut out: std.bytes.Bytes) -> bool
```

Append complete tokens until the next member would start at or beyond
`threshold` bytes. Returns true when done. Pass a positive threshold and
clear `out` between calls; a single scalar or key may exceed the threshold.

<div class="ref-item" id="toml-JsonCursor-new" data-of="toml.JsonCursor"><a class="ref-name" href="#toml-JsonCursor-new">toml.JsonCursor.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/json.blood#L41" target="_blank" rel="noopener" title="toml.JsonCursor.new on GitHub">pkg/toml/json.blood ↗</a></div>

```blood sig
pub fn toml.JsonCursor.new(tagged: bool) -> JsonCursor
```

</div>

<div class="ref-item" id="toml-KeyRef"><a class="ref-name" href="#toml-KeyRef">toml.KeyRef</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/doc.blood#L21" target="_blank" rel="noopener" title="toml.KeyRef on GitHub">pkg/toml/parse/doc.blood ↗</a></div>

```blood sig
struct toml.KeyRef { from: u64, to: u64 }
```

<div class="ref-item" id="toml-KeySegment"><a class="ref-name" href="#toml-KeySegment">toml.KeySegment</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/cst.blood#L23" target="_blank" rel="noopener" title="toml.KeySegment on GitHub">pkg/toml/cst.blood ↗</a></div>

```blood sig
pub struct toml.KeySegment { span: Span, name: str }
```

One key segment in a dotted key or header, storing both its exact source span and decoded name.

<div class="ref-item" id="toml-Node"><a class="ref-name" href="#toml-Node">toml.Node</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/doc.blood#L201" target="_blank" rel="noopener" title="toml.Node on GitHub">pkg/toml/parse/doc.blood ↗</a></div>

```blood sig
struct toml.Node { definition: Definition, focus: Focus, has_open: bool, fields_private: bool, open_count: u64, fields: std.Vec<Field>, pool_start: u64, pool_len: u64, hashes: std.Vec<u64>, body: std.bytes.Bytes, body_start: u64, body_len: u64, slots: buf<u64> }
```

- `fields_private: bool`: Sticky: once true, `fields` is pinned to private heap storage and must not be re-pooled. Set by `unpack_node_fields` (copying a pooled slice into a fresh non-empty `Vec<Field>`) and by `release_node_storage` (clearing a non-empty `fields` vector).
- `pool_start: u64`: Contiguous slice in `Doc.field_pool` when `pool_len > 0` (`fields` and `slots` stay empty).
- `hashes: std.Vec<u64>`: Cached key hashes aligned with `fields`; populated only once `slots` is allocated.
- `body_start: u64`: Contiguous slice in `Doc.body_pool` when `body_len > 0` (`body` stays empty).
- `slots: buf<u64>`: Open-addressed index: `0` = empty, `idx + 1` = `fields[idx]`.

<div class="ref-item" id="toml-NodeId"><a class="ref-name" href="#toml-NodeId">toml.NodeId</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/doc.blood#L6" target="_blank" rel="noopener" title="toml.NodeId on GitHub">pkg/toml/parse/doc.blood ↗</a></div>

```blood sig
struct toml.NodeId { raw: u64 }
```

<div class="ref-item" id="toml-Span"><a class="ref-name" href="#toml-Span">toml.Span</a><a class="ref-of" href="#of-toml-Span">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/cst.blood#L9" target="_blank" rel="noopener" title="toml.Span on GitHub">pkg/toml/cst.blood ↗</a></div>

```blood sig
pub struct toml.Span { start: u64, end: u64 }
```

A half-open byte range `[start, end)` in the original source bytes.

<div class="ref-members" id="of-toml-Span">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="toml-Span-is_empty" data-of="toml.Span"><a class="ref-name" href="#toml-Span-is_empty">toml.Span.is_empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/cst.blood#L20" target="_blank" rel="noopener" title="toml.Span.is_empty on GitHub">pkg/toml/cst.blood ↗</a></div>

```blood sig
pub fn toml.Span.is_empty(sp: Span) -> bool
```

<div class="ref-item" id="toml-Span-len" data-of="toml.Span"><a class="ref-name" href="#toml-Span-len">toml.Span.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/cst.blood#L15" target="_blank" rel="noopener" title="toml.Span.len on GitHub">pkg/toml/cst.blood ↗</a></div>

```blood sig
pub fn toml.Span.len(sp: Span) -> u64
```

</div>

<div class="ref-item" id="toml-TableArray"><a class="ref-name" href="#toml-TableArray">toml.TableArray</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/doc.blood#L224" target="_blank" rel="noopener" title="toml.TableArray on GitHub">pkg/toml/parse/doc.blood ↗</a></div>

```blood sig
struct toml.TableArray { focus: Focus, items: std.Vec<NodeId>, count: u64 }
```


## Enums

<div class="ref-item" id="toml-ArraySink"><a class="ref-name" href="#toml-ArraySink">toml.ArraySink</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/value.blood#L164" target="_blank" rel="noopener" title="toml.ArraySink on GitHub">pkg/toml/parse/value.blood ↗</a></div>

```blood sig
pub enum toml.ArraySink { Tree, Skip, Index { target: u64 }, Last }
```

<div class="ref-item" id="toml-ArrayTrivia"><a class="ref-name" href="#toml-ArrayTrivia">toml.ArrayTrivia</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/cst.blood#L38" target="_blank" rel="noopener" title="toml.ArrayTrivia on GitHub">pkg/toml/cst.blood ↗</a></div>

```blood sig
pub enum toml.ArrayTrivia { Blank, Comment { span: Span } }
```

Trivia (blank line or standalone comment) inside a multiline array or TOML 1.1 inline table.

<div class="ref-item" id="toml-Child"><a class="ref-name" href="#toml-Child">toml.Child</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/doc.blood#L147" target="_blank" rel="noopener" title="toml.Child on GitHub">pkg/toml/parse/doc.blood ↗</a></div>

```blood sig
enum toml.Child { Table { id: NodeId }, Array { id: ArrayId } }
```

<div class="ref-item" id="toml-CstValue"><a class="ref-name" href="#toml-CstValue">toml.CstValue</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/cst.blood#L87" target="_blank" rel="noopener" title="toml.CstValue on GitHub">pkg/toml/cst.blood ↗</a></div>

```blood sig
pub enum toml.CstValue { Scalar { span: Span }, Array { arr: CstArray }, InlineTable { table: CstInlineTable } }
```

A CST value node. Scalars retain their exact source span so numbers, strings, escapes, and
date-times never lose precision or spelling.

<div class="ref-item" id="toml-DateKind"><a class="ref-name" href="#toml-DateKind">toml.DateKind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/value.blood#L16" target="_blank" rel="noopener" title="toml.DateKind on GitHub">pkg/toml/value.blood ↗</a></div>

```blood sig
pub enum toml.DateKind { OffsetDateTime, LocalDateTime, LocalDate, LocalTime }
```

Which RFC 3339 shape a date-time scalar has.

<div class="ref-item" id="toml-Definition"><a class="ref-name" href="#toml-Definition">toml.Definition</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/doc.blood#L115" target="_blank" rel="noopener" title="toml.Definition on GitHub">pkg/toml/parse/doc.blood ↗</a></div>

```blood sig
enum toml.Definition { Implicit, Explicit, Dotted { section: NodeId } }
```

A dotted prefix may be shared by assignments in the same section, but
never redeclared as a header. Each section has a unique owning node.

<div class="ref-item" id="toml-EditError"><a class="ref-name" href="#toml-EditError">toml.EditError</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/edit.blood#L9" target="_blank" rel="noopener" title="toml.EditError on GitHub">pkg/toml/edit.blood ↗</a></div>

```blood sig
pub enum toml.EditError { Parse { error: Error }, NotFound { path: str }, Conflict { path: str, msg: str } }
```

Error raised when applying comment-preserving TOML edits.

<div class="ref-item" id="toml-EditOp"><a class="ref-name" href="#toml-EditOp">toml.EditOp</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/edit.blood#L16" target="_blank" rel="noopener" title="toml.EditOp on GitHub">pkg/toml/edit.blood ↗</a></div>

```blood sig
pub enum toml.EditOp { Set { path: str, raw_value: str, as_string: bool }, Del { path: str, if_exists: bool } }
```

One comment-preserving edit operation.

<div class="ref-item" id="toml-EolMode"><a class="ref-name" href="#toml-EolMode">toml.EolMode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/core.blood#L21" target="_blank" rel="noopener" title="toml.EolMode on GitHub">pkg/toml/parse/core.blood ↗</a></div>

```blood sig
pub enum toml.EolMode { Lf, Raw }
```

Whether the scanner reads LF-normalized text or raw source bytes (preserving CRLF spans).

<div class="ref-item" id="toml-Focus"><a class="ref-name" href="#toml-Focus">toml.Focus</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/doc.blood#L124" target="_blank" rel="noopener" title="toml.Focus on GitHub">pkg/toml/parse/doc.blood ↗</a></div>

```blood sig
enum toml.Focus { Skip, Seek { segment: u64 }, Keep, Json }
```

Follow a query only through matching keys and array indices. Unrelated
branches still have to prove the same grammar and uniqueness rules.

<div class="ref-item" id="toml-HeaderKind"><a class="ref-name" href="#toml-HeaderKind">toml.HeaderKind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/cst.blood#L114" target="_blank" rel="noopener" title="toml.HeaderKind on GitHub">pkg/toml/cst.blood ↗</a></div>

```blood sig
pub enum toml.HeaderKind { Root, Table, ArrayTable }
```

Which kind of section a `CstSection` represents.

<div class="ref-item" id="toml-Item"><a class="ref-name" href="#toml-Item">toml.Item</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/cst.blood#L106" target="_blank" rel="noopener" title="toml.Item on GitHub">pkg/toml/cst.blood ↗</a></div>

```blood sig
pub enum toml.Item { Blank { span: Span }, Comment { line_span: Span, text_span: Span }, Entry { entry: CstEntry } }
```

One item inside a section body.

<div class="ref-item" id="toml-Lexeme"><a class="ref-name" href="#toml-Lexeme">toml.Lexeme</a><a class="ref-of" href="#of-toml-Lexeme">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/string.blood#L6" target="_blank" rel="noopener" title="toml.Lexeme on GitHub">pkg/toml/parse/string.blood ↗</a></div>

```blood sig
pub enum toml.Lexeme { Source { from: u64, to: u64 }, Decoded { text: str } }
```

<div class="ref-members" id="of-toml-Lexeme">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="toml-Lexeme-own" data-of="toml.Lexeme"><a class="ref-name" href="#toml-Lexeme-own">toml.Lexeme.own</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/string.blood#L11" target="_blank" rel="noopener" title="toml.Lexeme.own on GitHub">pkg/toml/parse/string.blood ↗</a></div>

```blood sig
pub fn toml.Lexeme.own(move key: Lexeme, s: [u8]) -> str fails { Error }
```

</div>

<div class="ref-item" id="toml-PathSeg"><a class="ref-name" href="#toml-PathSeg">toml.PathSeg</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/value.blood#L133" target="_blank" rel="noopener" title="toml.PathSeg on GitHub">pkg/toml/value.blood ↗</a></div>

```blood sig
pub enum toml.PathSeg { Key { name: str }, Index { index: i64 } }
```

One segment of a TOML query or edit path: a table key (which also indexes an array when
written as a canonical unsigned decimal like `arr.0`) or an explicit bracket array index
(`arr[0]`, `items[-1]`).

<div class="ref-item" id="toml-ScalarToken"><a class="ref-name" href="#toml-ScalarToken">toml.ScalarToken</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/value/scalar.blood#L7" target="_blank" rel="noopener" title="toml.ScalarToken on GitHub">pkg/toml/parse/value/scalar.blood ↗</a></div>

```blood sig
pub enum toml.ScalarToken { Bool { value: bool }, Integer { value: i64, raw: bool }, Special { value: f64 }, Decimal { underscores: bool }, Time { kind: DateKind, insert_at: u64 } }
```

Check mode needs neither float conversion nor an owned timestamp.
A zero insert_at means no missing seconds.

<div class="ref-item" id="toml-SeekPlan"><a class="ref-name" href="#toml-SeekPlan">toml.SeekPlan</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/doc.blood#L139" target="_blank" rel="noopener" title="toml.SeekPlan on GitHub">pkg/toml/parse/doc.blood ↗</a></div>

```blood sig
enum toml.SeekPlan { Empty, Impossible, Stream { segs: std.Vec<SeekSeg> }, Materialize }
```

<div class="ref-item" id="toml-SeekSeg"><a class="ref-name" href="#toml-SeekSeg">toml.SeekSeg</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/doc.blood#L134" target="_blank" rel="noopener" title="toml.SeekSeg on GitHub">pkg/toml/parse/doc.blood ↗</a></div>

```blood sig
enum toml.SeekSeg { Key { name: str, index: i64 }, Index { index: i64 } }
```

Pre-classified query segment so dotted numeric keys avoid reparsing on every
array element and bracket indices stay strictly typed (never matching tables).
For `Key`, `index >= 0` holds its canonical decimal value fitting `i64`, else `-1`.

<div class="ref-item" id="toml-Selected"><a class="ref-name" href="#toml-Selected">toml.Selected</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/doc.blood#L152" target="_blank" rel="noopener" title="toml.Selected on GitHub">pkg/toml/parse/doc.blood ↗</a></div>

```blood sig
enum toml.Selected { Open { child: Child }, Closed { value: Value }, RawJson }
```

<div class="ref-item" id="toml-SelectResult"><a class="ref-name" href="#toml-SelectResult">toml.SelectResult</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/doc.blood#L549" target="_blank" rel="noopener" title="toml.SelectResult on GitHub">pkg/toml/parse/doc.blood ↗</a></div>

```blood sig
pub enum toml.SelectResult { Found, Missing }
```

Whether `select_json_into` or `select_json_into_with` wrote a value for the requested path.

<div class="ref-item" id="toml-Spec"><a class="ref-name" href="#toml-Spec">toml.Spec</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/value.blood#L9" target="_blank" rel="noopener" title="toml.Spec on GitHub">pkg/toml/value.blood ↗</a></div>

```blood sig
pub enum toml.Spec { V1_0, V1_1 }
```

Which TOML specification version the parser validates against.

<div class="ref-item" id="toml-StringFault"><a class="ref-name" href="#toml-StringFault">toml.StringFault</a><a class="ref-of" href="#of-toml-StringFault">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/string.blood#L21" target="_blank" rel="noopener" title="toml.StringFault on GitHub">pkg/toml/parse/string.blood ↗</a></div>

```blood sig
pub enum toml.StringFault { HexDigit { at: u64 }, Scalar { at: u64 }, Continuation { at: u64 }, EscapeEnd { at: u64 }, Escape { at: u64 }, End { at: u64 }, Control { at: u64 } }
```

The fast paths discard the byte offset and reason. Only the exact parser
needs to locate a line and column or build an error message.

<div class="ref-members" id="of-toml-StringFault">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="toml-StringFault-diagnostic" data-of="toml.StringFault"><a class="ref-name" href="#toml-StringFault-diagnostic">toml.StringFault.diagnostic</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/string.blood#L32" target="_blank" rel="noopener" title="toml.StringFault.diagnostic on GitHub">pkg/toml/parse/string.blood ↗</a></div>

```blood sig
pub fn toml.StringFault.diagnostic(e: StringFault, s: [u8]) -> Error
```

</div>

<div class="ref-item" id="toml-Value"><a class="ref-name" href="#toml-Value">toml.Value</a><a class="ref-of" href="#of-toml-Value">11 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/value.blood#L31" target="_blank" rel="noopener" title="toml.Value on GitHub">pkg/toml/value.blood ↗</a></div>

```blood sig
pub enum toml.Value { Str { v: str }, Int { v: i64 }, Float { v: f64 }, Bool { v: bool }, DateTime { raw: str, kind: DateKind }, Array { items: std.Vec<toml.Value> }, Table { entries: std.Vec<Entry> } }
```

A TOML value. Tables and arrays own their children, so the tree is finite and bounded by the
parser's nesting cap.

<div class="ref-members" id="of-toml-Value">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="toml-Value-get" data-of="toml.Value"><a class="ref-name" href="#toml-Value-get">toml.Value.get</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/value.blood#L74" target="_blank" rel="noopener" title="toml.Value.get on GitHub">pkg/toml/value.blood ↗</a></div>

```blood sig
pub fn toml.Value.get(v: Value, key: str) -> Option<Value>
```

The value under `key` in a table, or `None` when this is not a table or has no such member.

<div class="ref-item" id="toml-Value-get_array" data-of="toml.Value"><a class="ref-name" href="#toml-Value-get_array">toml.Value.get_array</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/value.blood#L109" target="_blank" rel="noopener" title="toml.Value.get_array on GitHub">pkg/toml/value.blood ↗</a></div>

```blood sig
pub fn toml.Value.get_array(v: Value, key: str) -> Option<Vec<Value>>
```

The array under `key`, when it is one.

<div class="ref-item" id="toml-Value-get_bool" data-of="toml.Value"><a class="ref-name" href="#toml-Value-get_bool">toml.Value.get_bool</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/value.blood#L95" target="_blank" rel="noopener" title="toml.Value.get_bool on GitHub">pkg/toml/value.blood ↗</a></div>

```blood sig
pub fn toml.Value.get_bool(v: Value, key: str) -> Option<bool>
```

The boolean under `key`, when it is one.

<div class="ref-item" id="toml-Value-get_datetime" data-of="toml.Value"><a class="ref-name" href="#toml-Value-get_datetime">toml.Value.get_datetime</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/value.blood#L123" target="_blank" rel="noopener" title="toml.Value.get_datetime on GitHub">pkg/toml/value.blood ↗</a></div>

```blood sig
pub fn toml.Value.get_datetime(v: Value, key: str) -> Option<(str, DateKind)>
```

Return the exact source spelling alongside its RFC 3339 shape, except that TOML 1.1
omitted seconds are normalized to `:00`.

<div class="ref-item" id="toml-Value-get_float" data-of="toml.Value"><a class="ref-name" href="#toml-Value-get_float">toml.Value.get_float</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/value.blood#L115" target="_blank" rel="noopener" title="toml.Value.get_float on GitHub">pkg/toml/value.blood ↗</a></div>

```blood sig
pub fn toml.Value.get_float(v: Value, key: str) -> Option<f64>
```

<div class="ref-item" id="toml-Value-get_int" data-of="toml.Value"><a class="ref-name" href="#toml-Value-get_int">toml.Value.get_int</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/value.blood#L88" target="_blank" rel="noopener" title="toml.Value.get_int on GitHub">pkg/toml/value.blood ↗</a></div>

```blood sig
pub fn toml.Value.get_int(v: Value, key: str) -> Option<i64>
```

The integer under `key`, when it is one.

<div class="ref-item" id="toml-Value-get_str" data-of="toml.Value"><a class="ref-name" href="#toml-Value-get_str">toml.Value.get_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/value.blood#L81" target="_blank" rel="noopener" title="toml.Value.get_str on GitHub">pkg/toml/value.blood ↗</a></div>

```blood sig
pub fn toml.Value.get_str(v: Value, key: str) -> Option<str>
```

The string under `key`, when it is one.

<div class="ref-item" id="toml-Value-get_table" data-of="toml.Value"><a class="ref-name" href="#toml-Value-get_table">toml.Value.get_table</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/value.blood#L102" target="_blank" rel="noopener" title="toml.Value.get_table on GitHub">pkg/toml/value.blood ↗</a></div>

```blood sig
pub fn toml.Value.get_table(v: Value, key: str) -> Option<Value>
```

The table under `key`, when it is one.

<div class="ref-item" id="toml-Value-query" data-of="toml.Value"><a class="ref-name" href="#toml-Value-query">toml.Value.query</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/value.blood#L323" target="_blank" rel="noopener" title="toml.Value.query on GitHub">pkg/toml/value.blood ↗</a></div>

```blood sig
pub fn toml.Value.query(move v: Value, path: str) -> Option<Value> fails { Error }
```

Parse a dotted or bracket-indexed path and keep only the selected subtree. Malformed paths
fail with coordinates in `path`; absent keys or indices return `None`.

<div class="ref-item" id="toml-Value-select" data-of="toml.Value"><a class="ref-name" href="#toml-Value-select">toml.Value.select</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/value.blood#L314" target="_blank" rel="noopener" title="toml.Value.select on GitHub">pkg/toml/value.blood ↗</a></div>

```blood sig
pub fn toml.Value.select(move v: Value, parts: [str]) -> Option<Value>
```

Consume a document and return just the chosen subtree, with no deep copies.
Array indices are zero-based canonical unsigned decimals; a numeric table
key is always literal. An empty list selects the whole document.

<div class="ref-item" id="toml-Value-select_segments" data-of="toml.Value"><a class="ref-name" href="#toml-Value-select_segments">toml.Value.select_segments</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/value.blood#L301" target="_blank" rel="noopener" title="toml.Value.select_segments on GitHub">pkg/toml/value.blood ↗</a></div>

```blood sig
pub fn toml.Value.select_segments(move v: Value, segs: [PathSeg]) -> Option<Value>
```

Consume a document and return just the chosen subtree, supporting both dotted keys and
explicit bracket indices (including negative indices like `items[-1]`).

</div>

<div class="ref-item" id="toml-ValueFault"><a class="ref-name" href="#toml-ValueFault">toml.ValueFault</a><a class="ref-of" href="#of-toml-ValueFault">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/value.blood#L16" target="_blank" rel="noopener" title="toml.ValueFault on GitHub">pkg/toml/parse/value.blood ↗</a></div>

```blood sig
pub enum toml.ValueFault { DateDigit { at: u64 }, Hour { at: u64 }, TimeColon { at: u64 }, Minute { at: u64 }, FractionWithoutSeconds { at: u64 }, SecondsColon { at: u64 }, Second { at: u64 }, FractionDigit { at: u64 }, OffsetHour { at: u64 }, OffsetColon { at: u64 }, OffsetMinute { at: u64 }, DateDash { at: u64 }, Month { at: u64 }, Day { at: u64 }, LeapSecond { at: u64 }, Underscore { at: u64 }, InitialUnderscore { at: u64 }, Digit { at: u64 }, IntegerRange { at: u64 }, ExpectedNumber { at: u64 }, LeadingZero { at: u64 }, InvalidNumber { at: u64 }, DecimalPoint { at: u64 }, CommentControl { at: u64 }, InlineEnd { at: u64 }, InlineSeparator { at: u64 }, InlineLineEnd { at: u64 }, TrailingComma { at: u64 }, InlineNewline { at: u64 }, ExpectedValue { at: u64 }, Float { at: u64 }, ArraySeparator { at: u64 }, ArrayEnd { at: u64 }, Depth { at: u64 } }
```

Scanner failures carry only a byte offset and reason. Only the exact
parser turns them into a diagnostic.

<div class="ref-members" id="of-toml-ValueFault">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="toml-ValueFault-diagnostic" data-of="toml.ValueFault"><a class="ref-name" href="#toml-ValueFault-diagnostic">toml.ValueFault.diagnostic</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/value.blood#L54" target="_blank" rel="noopener" title="toml.ValueFault.diagnostic on GitHub">pkg/toml/parse/value.blood ↗</a></div>

```blood sig
pub fn toml.ValueFault.diagnostic(e: ValueFault, s: [u8]) -> Error
```

</div>


## Functions

<div class="ref-item" id="toml-active_body_begin"><a class="ref-name" href="#toml-active_body_begin">toml.active_body_begin</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/doc/tree.blood#L196" target="_blank" rel="noopener" title="toml.active_body_begin on GitHub">pkg/toml/parse/doc/tree.blood ↗</a></div>

```blood sig
fn toml.active_body_begin(mut d: Doc, raw: u64, mut body: std.bytes.Bytes) -> (bool, u64)
```

Transfers a node's body into `body` for `AMODE_JSON_NODE` buffering. Returns
`(in_pool, start)`: when `in_pool`, `body` holds the detached `Doc.body_pool` and the
node owns `body[start..]`; otherwise `body` holds the node's own `body`.

<div class="ref-item" id="toml-active_body_commit"><a class="ref-name" href="#toml-active_body_commit">toml.active_body_commit</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/doc/tree.blood#L226" target="_blank" rel="noopener" title="toml.active_body_commit on GitHub">pkg/toml/parse/doc/tree.blood ↗</a></div>

```blood sig
fn toml.active_body_commit(mut d: Doc, raw: u64, in_pool: bool, start: u64, mut body: std.bytes.Bytes)
```

<div class="ref-item" id="toml-append_field"><a class="ref-name" href="#toml-append_field">toml.append_field</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/doc/tree.blood#L593" target="_blank" rel="noopener" title="toml.append_field on GitHub">pkg/toml/parse/doc/tree.blood ↗</a></div>

```blood sig
fn toml.append_field(mut node: Node, s: [u8], decoded: [str], key: KeyRef, tag: u64, payload: u64)
```

Appends a closed/sealed field to a fresh scratch `ROOT` node (`pool_len == 0`,
`body_len == 0`); open table/array fields go through `append_field_open_h`.

<div class="ref-item" id="toml-append_field_h"><a class="ref-name" href="#toml-append_field_h">toml.append_field_h</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/doc/tree.blood#L551" target="_blank" rel="noopener" title="toml.append_field_h on GitHub">pkg/toml/parse/doc/tree.blood ↗</a></div>

```blood sig
fn toml.append_field_h(mut d: Doc, raw: u64, s: [u8], key: KeyRef, tag: u64, payload: u64, known_h: u64, known_slot: u64)
```

<div class="ref-item" id="toml-append_field_raw_h"><a class="ref-name" href="#toml-append_field_raw_h">toml.append_field_raw_h</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/doc/tree.blood#L602" target="_blank" rel="noopener" title="toml.append_field_raw_h on GitHub">pkg/toml/parse/doc/tree.blood ↗</a></div>

```blood sig
fn toml.append_field_raw_h(mut d: Doc, raw: u64, s: [u8], key: KeyRef, payload: u64, end_tag: u64, known_h: u64, known_slot: u64)
```

Appends a non-open field with a pre-packed `end_tag` (used for `TAG_SPAN_STR` / `TAG_INLINE_SCALAR`).

<div class="ref-item" id="toml-append_item"><a class="ref-name" href="#toml-append_item">toml.append_item</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/doc/tree.blood#L683" target="_blank" rel="noopener" title="toml.append_item on GitHub">pkg/toml/parse/doc/tree.blood ↗</a></div>

```blood sig
fn toml.append_item(mut d: Doc, id: ArrayId, segs: [SeekSeg]) -> NodeId
```

Superseded array elements cannot be reopened. A discarded item's storage
is reusable even across unrelated intervening headers. The logical index
counts every header, including the ones whose storage we recycled.

<div class="ref-item" id="toml-array_contents_exact"><a class="ref-name" href="#toml-array_contents_exact">toml.array_contents_exact</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/value.blood#L258" target="_blank" rel="noopener" title="toml.array_contents_exact on GitHub">pkg/toml/parse/value.blood ↗</a></div>

```blood sig
pub fn toml.array_contents_exact(mut p: Parser, s: [u8], src: str, depth: u64, sink: ArraySink, mut items: Vec<Value>, mut last_start: u64) fails { Error }
```

<div class="ref-item" id="toml-array_json"><a class="ref-name" href="#toml-array_json">toml.array_json</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/doc/tree.blood#L865" target="_blank" rel="noopener" title="toml.array_json on GitHub">pkg/toml/parse/doc/tree.blood ↗</a></div>

```blood sig
fn toml.array_json(d: Doc, array: ArrayId, mut out: std.bytes.Bytes)
```

<div class="ref-item" id="toml-array_next"><a class="ref-name" href="#toml-array_next">toml.array_next</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/value/fast.blood#L92" target="_blank" rel="noopener" title="toml.array_next on GitHub">pkg/toml/parse/value/fast.blood ↗</a></div>

```blood sig
pub fn toml.array_next(mut at: u64, s: [u8], first: bool) -> bool fails { ValueFault }
```

Consume the opening bracket or the previous item's separator. A closing
bracket ends the array both before and after a trailing comma.

<div class="ref-item" id="toml-array_seek_target"><a class="ref-name" href="#toml-array_seek_target">toml.array_seek_target</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/doc/tree.blood#L405" target="_blank" rel="noopener" title="toml.array_seek_target on GitHub">pkg/toml/parse/doc/tree.blood ↗</a></div>

```blood sig
fn toml.array_seek_target(parent: Focus, segs: [SeekSeg]) -> i64
```

<div class="ref-item" id="toml-assignment"><a class="ref-name" href="#toml-assignment">toml.assignment</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/core/document.blood#L468" target="_blank" rel="noopener" title="toml.assignment on GitHub">pkg/toml/parse/core/document.blood ↗</a></div>

```blood sig
pub fn toml.assignment(mut p: Parser, s: [u8], src: str, segs: [SeekSeg], depth: u64, owner: NodeId, at: u64, key: KeyRef, scan: ValueScan, mut d: Doc) fails { Error }
```

<div class="ref-item" id="toml-can_pool_field"><a class="ref-name" href="#toml-can_pool_field">toml.can_pool_field</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/doc/tree.blood#L106" target="_blank" rel="noopener" title="toml.can_pool_field on GitHub">pkg/toml/parse/doc/tree.blood ↗</a></div>

```blood sig
fn toml.can_pool_field(d: Doc, raw: u64, count: u64) -> bool
```

<div class="ref-item" id="toml-capture_time_src"><a class="ref-name" href="#toml-capture_time_src">toml.capture_time_src</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/value/scalar.blood#L388" target="_blank" rel="noopener" title="toml.capture_time_src on GitHub">pkg/toml/parse/value/scalar.blood ↗</a></div>

```blood sig
pub fn toml.capture_time_src(s: [u8], src: str, start: u64, end: u64, insert_at: u64, mode: Mode) -> str fails { Error }
```

<div class="ref-item" id="toml-check"><a class="ref-name" href="#toml-check">toml.check</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/doc.blood#L433" target="_blank" rel="noopener" title="toml.check on GitHub">pkg/toml/parse/doc.blood ↗</a></div>

```blood sig
pub fn toml.check(text: str) fails { Error }
```

Validate a whole TOML 1.1 document without retaining sealed values.

<div class="ref-item" id="toml-check_bytes"><a class="ref-name" href="#toml-check_bytes">toml.check_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/doc.blood#L501" target="_blank" rel="noopener" title="toml.check_bytes on GitHub">pkg/toml/parse/doc.blood ↗</a></div>

```blood sig
pub fn toml.check_bytes(bytes: [u8]) fails { Error }
```

<div class="ref-item" id="toml-check_bytes_with"><a class="ref-name" href="#toml-check_bytes_with">toml.check_bytes_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/doc.blood#L496" target="_blank" rel="noopener" title="toml.check_bytes_with on GitHub">pkg/toml/parse/doc.blood ↗</a></div>

```blood sig
pub fn toml.check_bytes_with(bytes: [u8], spec: Spec) fails { Error }
```

<div class="ref-item" id="toml-check_bytes_with_cr"><a class="ref-name" href="#toml-check_bytes_with_cr">toml.check_bytes_with_cr</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/doc.blood#L487" target="_blank" rel="noopener" title="toml.check_bytes_with_cr on GitHub">pkg/toml/parse/doc.blood ↗</a></div>

```blood sig
fn toml.check_bytes_with_cr(bytes: [u8], spec: Spec) -> bool fails { Error }
```

Validate `bytes` under `spec` and return whether the input contained any `'\r'` byte.

<div class="ref-item" id="toml-check_value_exact"><a class="ref-name" href="#toml-check_value_exact">toml.check_value_exact</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/value/fast.blood#L139" target="_blank" rel="noopener" title="toml.check_value_exact on GitHub">pkg/toml/parse/value/fast.blood ↗</a></div>

```blood sig
pub fn toml.check_value_exact(mut at: u64, s: [u8], depth: u64, spec: Spec) -> u64 fails { Error }
```

<div class="ref-item" id="toml-check_value_fast"><a class="ref-name" href="#toml-check_value_fast">toml.check_value_fast</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/value/fast.blood#L201" target="_blank" rel="noopener" title="toml.check_value_fast on GitHub">pkg/toml/parse/value/fast.blood ↗</a></div>

```blood sig
pub fn toml.check_value_fast(mut at: u64, s: [u8], depth: u64, spec: Spec) -> u8
```

<div class="ref-item" id="toml-check_with"><a class="ref-name" href="#toml-check_with">toml.check_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/doc.blood#L428" target="_blank" rel="noopener" title="toml.check_with on GitHub">pkg/toml/parse/doc.blood ↗</a></div>

```blood sig
pub fn toml.check_with(text: str, spec: Spec) fails { Error }
```

Validate a whole TOML document under `spec` without retaining sealed values.

<div class="ref-item" id="toml-continuation"><a class="ref-name" href="#toml-continuation">toml.continuation</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/string.blood#L70" target="_blank" rel="noopener" title="toml.continuation on GitHub">pkg/toml/parse/string.blood ↗</a></div>

```blood sig
pub fn toml.continuation(mut p: Parser, s: [u8]) fails { StringFault }
```

A line-ending backslash requires an actual newline after any horizontal space.
It eats the indentation and blank lines up to the next non-whitespace byte.

<div class="ref-item" id="toml-decode_utf8"><a class="ref-name" href="#toml-decode_utf8">toml.decode_utf8</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/doc.blood#L459" target="_blank" rel="noopener" title="toml.decode_utf8 on GitHub">pkg/toml/parse/doc.blood ↗</a></div>

```blood sig
pub fn toml.decode_utf8(bytes: [u8]) -> str fails { Error }
```

<div class="ref-item" id="toml-decoded_push"><a class="ref-name" href="#toml-decoded_push">toml.decoded_push</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/doc/tree.blood#L265" target="_blank" rel="noopener" title="toml.decoded_push on GitHub">pkg/toml/parse/doc/tree.blood ↗</a></div>

```blood sig
fn toml.decoded_push(mut decoded: Vec<str>, mut free: Vec<u64>, move text: str) -> u64
```

<div class="ref-item" id="toml-delete_path"><a class="ref-name" href="#toml-delete_path">toml.delete_path</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/edit.blood#L361" target="_blank" rel="noopener" title="toml.delete_path on GitHub">pkg/toml/edit.blood ↗</a></div>

```blood sig
pub fn toml.delete_path(text: str, path: str) -> str fails { EditError }
```

Delete `path` under TOML 1.1 (fails with `EditError.NotFound` if missing).

<div class="ref-item" id="toml-delete_path_with"><a class="ref-name" href="#toml-delete_path_with">toml.delete_path_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/edit.blood#L355" target="_blank" rel="noopener" title="toml.delete_path_with on GitHub">pkg/toml/edit.blood ↗</a></div>

```blood sig
pub fn toml.delete_path_with(text: str, path: str, if_exists: bool, spec: Spec) -> str fails { EditError }
```

Delete `path` under `spec`, preserving comments on other entries.

<div class="ref-item" id="toml-doc_finish_header"><a class="ref-name" href="#toml-doc_finish_header">toml.doc_finish_header</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/doc/tree.blood#L706" target="_blank" rel="noopener" title="toml.doc_finish_header on GitHub">pkg/toml/parse/doc/tree.blood ↗</a></div>

```blood sig
fn toml.doc_finish_header(mut d: Doc, s: [u8], segs: [SeekSeg], at: u64, owner: NodeId, depth: u64, key: KeyRef, array: bool, mut out_arr_id: u64) fails { Error }
```

<div class="ref-item" id="toml-doc_free_decoded"><a class="ref-name" href="#toml-doc_free_decoded">toml.doc_free_decoded</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/doc/tree.blood#L277" target="_blank" rel="noopener" title="toml.doc_free_decoded on GitHub">pkg/toml/parse/doc/tree.blood ↗</a></div>

```blood sig
fn toml.doc_free_decoded(mut d: Doc, idx: u64)
```

<div class="ref-item" id="toml-doc_free_value"><a class="ref-name" href="#toml-doc_free_value">toml.doc_free_value</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/doc/tree.blood#L260" target="_blank" rel="noopener" title="toml.doc_free_value on GitHub">pkg/toml/parse/doc/tree.blood ↗</a></div>

```blood sig
fn toml.doc_free_value(mut d: Doc, idx: u64)
```

<div class="ref-item" id="toml-doc_json_pools_on"><a class="ref-name" href="#toml-doc_json_pools_on">toml.doc_json_pools_on</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/doc/tree.blood#L37" target="_blank" rel="noopener" title="toml.doc_json_pools_on on GitHub">pkg/toml/parse/doc/tree.blood ↗</a></div>

```blood sig
fn toml.doc_json_pools_on(d: Doc) -> bool
```

True only when the document root parses in JSON projection mode, which is the sole mode
that shares the JSON-only `Doc.body_pool` and JSON `Doc.field_pool` paths. Root `.Keep`
still shares `Doc.field_pool` through `doc_with_hint` and `flush_keep_buf` without matching
this predicate, and `Skip` and `Seek` leave both pools unused.

<div class="ref-item" id="toml-doc_push_value"><a class="ref-name" href="#toml-doc_push_value">toml.doc_push_value</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/doc/tree.blood#L253" target="_blank" rel="noopener" title="toml.doc_push_value on GitHub">pkg/toml/parse/doc/tree.blood ↗</a></div>

```blood sig
fn toml.doc_push_value(mut d: Doc, move val: Value) -> u64
```

<div class="ref-item" id="toml-doc_release_key"><a class="ref-name" href="#toml-doc_release_key">toml.doc_release_key</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/doc/tree.blood#L283" target="_blank" rel="noopener" title="toml.doc_release_key on GitHub">pkg/toml/parse/doc/tree.blood ↗</a></div>

```blood sig
fn toml.doc_release_key(mut d: Doc, key: KeyRef)
```

<div class="ref-item" id="toml-doc_step_dotted"><a class="ref-name" href="#toml-doc_step_dotted">toml.doc_step_dotted</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/doc/tree.blood#L656" target="_blank" rel="noopener" title="toml.doc_step_dotted on GitHub">pkg/toml/parse/doc/tree.blood ↗</a></div>

```blood sig
fn toml.doc_step_dotted(mut d: Doc, s: [u8], segs: [SeekSeg], at: u64, cur: NodeId, key: KeyRef) -> NodeId fails { Error }
```

<div class="ref-item" id="toml-doc_step_parent"><a class="ref-name" href="#toml-doc_step_parent">toml.doc_step_parent</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/doc/tree.blood#L635" target="_blank" rel="noopener" title="toml.doc_step_parent on GitHub">pkg/toml/parse/doc/tree.blood ↗</a></div>

```blood sig
fn toml.doc_step_parent(mut d: Doc, s: [u8], segs: [SeekSeg], at: u64, cur: NodeId, key: KeyRef, mut depth: u64) -> NodeId fails { Error }
```

<div class="ref-item" id="toml-doc_with_hint"><a class="ref-name" href="#toml-doc_with_hint">toml.doc_with_hint</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/doc/tree.blood#L23" target="_blank" rel="noopener" title="toml.doc_with_hint on GitHub">pkg/toml/parse/doc/tree.blood ↗</a></div>

```blood sig
fn toml.doc_with_hint(src_len: u64, focus: Focus, hit_focus: Focus) -> Doc
```

<div class="ref-item" id="toml-edit"><a class="ref-name" href="#toml-edit">toml.edit</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/edit.blood#L333" target="_blank" rel="noopener" title="toml.edit on GitHub">pkg/toml/edit.blood ↗</a></div>

```blood sig
pub fn toml.edit(text: str, ops: [EditOp]) -> str fails { EditError }
```

Apply a sequence of comment-preserving edits under TOML 1.1.

<div class="ref-item" id="toml-edit_bytes_with"><a class="ref-name" href="#toml-edit_bytes_with">toml.edit_bytes_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/edit.blood#L224" target="_blank" rel="noopener" title="toml.edit_bytes_with on GitHub">pkg/toml/edit.blood ↗</a></div>

```blood sig
pub fn toml.edit_bytes_with(bytes: [u8], ops: [EditOp], spec: Spec) -> std.bytes.Bytes fails { EditError }
```

Apply a sequence of comment-preserving edits to TOML bytes under `spec`.
Single-op and trailing single-op replacements use the zero-CST fast path when eligible;
multi-op batches parse the CST once, accumulate strictly separated splices into one pass,
and re-validate once on flush, falling back to sequential replay on conflicts or validation errors
so output bytes and error ordering stay identical to per-op execution.

<div class="ref-item" id="toml-edit_with"><a class="ref-name" href="#toml-edit_with">toml.edit_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/edit.blood#L327" target="_blank" rel="noopener" title="toml.edit_with on GitHub">pkg/toml/edit.blood ↗</a></div>

```blood sig
pub fn toml.edit_with(text: str, ops: [EditOp], spec: Spec) -> str fails { EditError }
```

Apply a sequence of comment-preserving edits to a TOML string under `spec`.

<div class="ref-item" id="toml-emit_kv_safe_raw"><a class="ref-name" href="#toml-emit_kv_safe_raw">toml.emit_kv_safe_raw</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/doc/tree.blood#L491" target="_blank" rel="noopener" title="toml.emit_kv_safe_raw on GitHub">pkg/toml/parse/doc/tree.blood ↗</a></div>

```blood sig
fn toml.emit_kv_safe_raw(mut out: std.bytes.Bytes, comma: bool, s: [u8], kf: u64, kt: u64, vf: u64, vt: u64)
```

<div class="ref-item" id="toml-emit_obj_sep"><a class="ref-name" href="#toml-emit_obj_sep">toml.emit_obj_sep</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/doc/tree.blood#L498" target="_blank" rel="noopener" title="toml.emit_obj_sep on GitHub">pkg/toml/parse/doc/tree.blood ↗</a></div>

```blood sig
fn toml.emit_obj_sep(mut out: std.bytes.Bytes)
```

<div class="ref-item" id="toml-emit_safe_key"><a class="ref-name" href="#toml-emit_safe_key">toml.emit_safe_key</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/doc/tree.blood#L484" target="_blank" rel="noopener" title="toml.emit_safe_key on GitHub">pkg/toml/parse/doc/tree.blood ↗</a></div>

```blood sig
fn toml.emit_safe_key(mut out: std.bytes.Bytes, comma: bool, s: [u8], kf: u64, kt: u64)
```

<div class="ref-item" id="toml-emit_scalar"><a class="ref-name" href="#toml-emit_scalar">toml.emit_scalar</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/value/scalar.blood#L461" target="_blank" rel="noopener" title="toml.emit_scalar on GitHub">pkg/toml/parse/value/scalar.blood ↗</a></div>

```blood sig
pub fn toml.emit_scalar(token: ScalarToken, s: [u8], start: u64, end: u64, tagged: bool, mut out: std.bytes.Bytes) fails { ValueFault }
```

<div class="ref-item" id="toml-emit_tagged_str_raw"><a class="ref-name" href="#toml-emit_tagged_str_raw">toml.emit_tagged_str_raw</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/doc.blood#L273" target="_blank" rel="noopener" title="toml.emit_tagged_str_raw on GitHub">pkg/toml/parse/doc.blood ↗</a></div>

```blood sig
fn toml.emit_tagged_str_raw(mut out: std.bytes.Bytes, quoted: [u8])
```

<div class="ref-item" id="toml-emit_tagged_val"><a class="ref-name" href="#toml-emit_tagged_val">toml.emit_tagged_val</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/doc.blood#L280" target="_blank" rel="noopener" title="toml.emit_tagged_val on GitHub">pkg/toml/parse/doc.blood ↗</a></div>

```blood sig
fn toml.emit_tagged_val(mut out: std.bytes.Bytes, pfx: [u8], val: [u8])
```

<div class="ref-item" id="toml-encode_json"><a class="ref-name" href="#toml-encode_json">toml.encode_json</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/json.blood#L7" target="_blank" rel="noopener" title="toml.encode_json on GitHub">pkg/toml/json.blood ↗</a></div>

```blood sig
pub fn toml.encode_json(v: Value, tagged: bool) -> str
```

<div class="ref-item" id="toml-encode_json_into"><a class="ref-name" href="#toml-encode_json_into">toml.encode_json_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/json.blood#L14" target="_blank" rel="noopener" title="toml.encode_json_into on GitHub">pkg/toml/json.blood ↗</a></div>

```blood sig
pub fn toml.encode_json_into(v: Value, tagged: bool, mut out: std.bytes.Bytes)
```

Append one JSON value without a newline, leaving the caller's prefix intact.

<div class="ref-item" id="toml-ensure_body_cap"><a class="ref-name" href="#toml-ensure_body_cap">toml.ensure_body_cap</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/doc/tree.blood#L78" target="_blank" rel="noopener" title="toml.ensure_body_cap on GitHub">pkg/toml/parse/doc/tree.blood ↗</a></div>

```blood sig
fn toml.ensure_body_cap(mut body: std.bytes.Bytes, d: Doc, allow_full: bool, extra: u64)
```

Grows the detached `Doc.body_pool`. `allow_full` is false while a root body is still a
small local prefix (a clean top-level ``package`` stream never pays `src_len` on the root);
private promoted buffers never call this at all.

<div class="ref-item" id="toml-ensure_body_pool"><a class="ref-name" href="#toml-ensure_body_pool">toml.ensure_body_pool</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/doc/tree.blood#L61" target="_blank" rel="noopener" title="toml.ensure_body_pool on GitHub">pkg/toml/parse/doc/tree.blood ↗</a></div>

```blood sig
fn toml.ensure_body_pool(mut d: Doc)
```

<div class="ref-item" id="toml-ensure_body_pool_full"><a class="ref-name" href="#toml-ensure_body_pool_full">toml.ensure_body_pool_full</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/doc/tree.blood#L66" target="_blank" rel="noopener" title="toml.ensure_body_pool_full on GitHub">pkg/toml/parse/doc/tree.blood ↗</a></div>

```blood sig
fn toml.ensure_body_pool_full(mut d: Doc)
```

<div class="ref-item" id="toml-field_end"><a class="ref-name" href="#toml-field_end">toml.field_end</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/doc.blood#L196" target="_blank" rel="noopener" title="toml.field_end on GitHub">pkg/toml/parse/doc.blood ↗</a></div>

```blood sig
fn toml.field_end(f: Field) -> u64
```

<div class="ref-item" id="toml-field_key"><a class="ref-name" href="#toml-field_key">toml.field_key</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/doc.blood#L199" target="_blank" rel="noopener" title="toml.field_key on GitHub">pkg/toml/parse/doc.blood ↗</a></div>

```blood sig
fn toml.field_key(f: Field) -> KeyRef
```

<div class="ref-item" id="toml-field_lookup_hashed"><a class="ref-name" href="#toml-field_lookup_hashed">toml.field_lookup_hashed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/doc/tree.blood#L450" target="_blank" rel="noopener" title="toml.field_lookup_hashed on GitHub">pkg/toml/parse/doc/tree.blood ↗</a></div>

```blood sig
fn toml.field_lookup_hashed(node: Node, s: [u8], decoded: [str], key: KeyRef, mut out_hash: u64, mut out_slot: u64) -> u64
```

Large tables use a private open-addressed index (`0` = empty, `idx + 1` = slot).

<div class="ref-item" id="toml-field_tag"><a class="ref-name" href="#toml-field_tag">toml.field_tag</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/doc.blood#L193" target="_blank" rel="noopener" title="toml.field_tag on GitHub">pkg/toml/parse/doc.blood ↗</a></div>

```blood sig
fn toml.field_tag(f: Field) -> u64
```

<div class="ref-item" id="toml-format"><a class="ref-name" href="#toml-format">toml.format</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/fmt.blood#L793" target="_blank" rel="noopener" title="toml.format on GitHub">pkg/toml/fmt.blood ↗</a></div>

```blood sig
pub fn toml.format(text: str) -> str fails { Error }
```

Format a TOML 1.1 string canonically with default options (2-space indent, original key order).

<div class="ref-item" id="toml-format_bytes_with"><a class="ref-name" href="#toml-format_bytes_with">toml.format_bytes_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/fmt.blood#L742" target="_blank" rel="noopener" title="toml.format_bytes_with on GitHub">pkg/toml/fmt.blood ↗</a></div>

```blood sig
pub fn toml.format_bytes_with(bytes: [u8], opts: FmtOptions) -> std.bytes.Bytes fails { Error }
```

Format TOML bytes canonically under `opts`, preserving all comments and exact scalar values.

<div class="ref-item" id="toml-format_toml_string"><a class="ref-name" href="#toml-format_toml_string">toml.format_toml_string</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/cst.blood#L1000" target="_blank" rel="noopener" title="toml.format_toml_string on GitHub">pkg/toml/cst.blood ↗</a></div>

```blood sig
pub fn toml.format_toml_string(text: str) -> str
```

Format `text` as a TOML basic string literal (valid in TOML 1.0 and 1.1).

<div class="ref-item" id="toml-format_with"><a class="ref-name" href="#toml-format_with">toml.format_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/fmt.blood#L787" target="_blank" rel="noopener" title="toml.format_with on GitHub">pkg/toml/fmt.blood ↗</a></div>

```blood sig
pub fn toml.format_with(text: str, opts: FmtOptions) -> str fails { Error }
```

Format a TOML string canonically under `opts`.

<div class="ref-item" id="toml-hash_bytes_fast"><a class="ref-name" href="#toml-hash_bytes_fast">toml.hash_bytes_fast</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/doc.blood#L77" target="_blank" rel="noopener" title="toml.hash_bytes_fast on GitHub">pkg/toml/parse/doc.blood ↗</a></div>

```blood sig
fn toml.hash_bytes_fast(b: [u8]) -> u64
```

Fast one-shot 64-bit hash for internal open-addressed key tables (never exposed externally).

<div class="ref-item" id="toml-index_field_hash"><a class="ref-name" href="#toml-index_field_hash">toml.index_field_hash</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/doc/tree.blood#L470" target="_blank" rel="noopener" title="toml.index_field_hash on GitHub">pkg/toml/parse/doc/tree.blood ↗</a></div>

```blood sig
fn toml.index_field_hash(mut slots: buf<u64>, idx: u64, hash: u64)
```

<div class="ref-item" id="toml-index_or_grow_field"><a class="ref-name" href="#toml-index_or_grow_field">toml.index_or_grow_field</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/doc/tree.blood#L546" target="_blank" rel="noopener" title="toml.index_or_grow_field on GitHub">pkg/toml/parse/doc/tree.blood ↗</a></div>

```blood sig
fn toml.index_or_grow_field(mut node: Node, s: [u8], decoded: [str], count: u64)
```

<div class="ref-item" id="toml-index_or_grow_field_h"><a class="ref-name" href="#toml-index_or_grow_field_h">toml.index_or_grow_field_h</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/doc/tree.blood#L536" target="_blank" rel="noopener" title="toml.index_or_grow_field_h on GitHub">pkg/toml/parse/doc/tree.blood ↗</a></div>

```blood sig
fn toml.index_or_grow_field_h(mut node: Node, s: [u8], decoded: [str], count: u64, has_h: bool, known_h: u64, known_slot: u64)
```

<div class="ref-item" id="toml-inline_sep"><a class="ref-name" href="#toml-inline_sep">toml.inline_sep</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/value/fast.blood#L45" target="_blank" rel="noopener" title="toml.inline_sep on GitHub">pkg/toml/parse/value/fast.blood ↗</a></div>

```blood sig
pub fn toml.inline_sep(mut at: u64, s: [u8], spec: Spec) -> bool fails { ValueFault }
```

<div class="ref-item" id="toml-inline_sep_exact"><a class="ref-name" href="#toml-inline_sep_exact">toml.inline_sep_exact</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/value/fast.blood#L124" target="_blank" rel="noopener" title="toml.inline_sep_exact on GitHub">pkg/toml/parse/value/fast.blood ↗</a></div>

```blood sig
pub fn toml.inline_sep_exact(mut p: Parser, s: [u8]) -> bool fails { Error }
```

<div class="ref-item" id="toml-inline_start"><a class="ref-name" href="#toml-inline_start">toml.inline_start</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/value/fast.blood#L114" target="_blank" rel="noopener" title="toml.inline_start on GitHub">pkg/toml/parse/value/fast.blood ↗</a></div>

```blood sig
pub fn toml.inline_start(mut at: u64, s: [u8], depth: u64, spec: Spec) -> bool fails { ValueFault }
```

<div class="ref-item" id="toml-is_composite_val"><a class="ref-name" href="#toml-is_composite_val">toml.is_composite_val</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/core.blood#L357" target="_blank" rel="noopener" title="toml.is_composite_val on GitHub">pkg/toml/parse/core.blood ↗</a></div>

```blood sig
pub fn toml.is_composite_val(v: Value) -> bool
```

<div class="ref-item" id="toml-is_multiline"><a class="ref-name" href="#toml-is_multiline">toml.is_multiline</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/string.blood#L45" target="_blank" rel="noopener" title="toml.is_multiline on GitHub">pkg/toml/parse/string.blood ↗</a></div>

```blood sig
pub fn toml.is_multiline(s: [u8], at: u64) -> bool
```

<div class="ref-item" id="toml-is_tail_one"><a class="ref-name" href="#toml-is_tail_one">toml.is_tail_one</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/doc/tree.blood#L414" target="_blank" rel="noopener" title="toml.is_tail_one on GitHub">pkg/toml/parse/doc/tree.blood ↗</a></div>

```blood sig
fn toml.is_tail_one(parent: Focus, segs: [SeekSeg]) -> bool
```

<div class="ref-item" id="toml-is_valid_bare_key"><a class="ref-name" href="#toml-is_valid_bare_key">toml.is_valid_bare_key</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/cst.blood#L1016" target="_blank" rel="noopener" title="toml.is_valid_bare_key on GitHub">pkg/toml/cst.blood ↗</a></div>

```blood sig
pub fn toml.is_valid_bare_key(key: str) -> bool
```

True if `key` can be written as a bare TOML key (`[A-Za-z0-9_-]+`).

<div class="ref-item" id="toml-item_focus"><a class="ref-name" href="#toml-item_focus">toml.item_focus</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/doc/tree.blood#L392" target="_blank" rel="noopener" title="toml.item_focus on GitHub">pkg/toml/parse/doc/tree.blood ↗</a></div>

```blood sig
fn toml.item_focus(parent: Focus, segs: [SeekSeg], index: u64, hit: Focus) -> Focus
```

<div class="ref-item" id="toml-json_into"><a class="ref-name" href="#toml-json_into">toml.json_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/doc.blood#L593" target="_blank" rel="noopener" title="toml.json_into on GitHub">pkg/toml/parse/doc.blood ↗</a></div>

```blood sig
pub fn toml.json_into(bytes: [u8], mut out: std.bytes.Bytes) fails { Error }
```

Append the compact JSON projection under TOML 1.1, leaving the prefix intact on syntax errors.

<div class="ref-item" id="toml-json_into_with"><a class="ref-name" href="#toml-json_into_with">toml.json_into_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/doc.blood#L588" target="_blank" rel="noopener" title="toml.json_into_with on GitHub">pkg/toml/parse/doc.blood ↗</a></div>

```blood sig
pub fn toml.json_into_with(bytes: [u8], mut out: std.bytes.Bytes, spec: Spec) fails { Error }
```

Append the compact JSON projection under `spec`, leaving the prefix intact on syntax errors.

<div class="ref-item" id="toml-key_bytes_eq"><a class="ref-name" href="#toml-key_bytes_eq">toml.key_bytes_eq</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/doc.blood#L56" target="_blank" rel="noopener" title="toml.key_bytes_eq on GitHub">pkg/toml/parse/doc.blood ↗</a></div>

```blood sig
fn toml.key_bytes_eq(k: KeyRef, s: [u8], decoded: [str], other: [u8]) -> bool
```

<div class="ref-item" id="toml-key_end"><a class="ref-name" href="#toml-key_end">toml.key_end</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/doc.blood#L33" target="_blank" rel="noopener" title="toml.key_end on GitHub">pkg/toml/parse/doc.blood ↗</a></div>

```blood sig
fn toml.key_end(k: KeyRef) -> u64
```

<div class="ref-item" id="toml-key_focus"><a class="ref-name" href="#toml-key_focus">toml.key_focus</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/doc/tree.blood#L385" target="_blank" rel="noopener" title="toml.key_focus on GitHub">pkg/toml/parse/doc/tree.blood ↗</a></div>

```blood sig
fn toml.key_focus(parent: Focus, segs: [SeekSeg], key: KeyRef, s: [u8], decoded: [str], hit: Focus) -> Focus
```

<div class="ref-item" id="toml-key_hash"><a class="ref-name" href="#toml-key_hash">toml.key_hash</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/doc.blood#L104" target="_blank" rel="noopener" title="toml.key_hash on GitHub">pkg/toml/parse/doc.blood ↗</a></div>

```blood sig
fn toml.key_hash(k: KeyRef, s: [u8], decoded: [str]) -> u64
```

<div class="ref-item" id="toml-key_same"><a class="ref-name" href="#toml-key_same">toml.key_same</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/doc.blood#L65" target="_blank" rel="noopener" title="toml.key_same on GitHub">pkg/toml/parse/doc.blood ↗</a></div>

```blood sig
fn toml.key_same(a: KeyRef, b: KeyRef, s: [u8], decoded: [str]) -> bool
```

<div class="ref-item" id="toml-matches_word"><a class="ref-name" href="#toml-matches_word">toml.matches_word</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/value.blood#L9" target="_blank" rel="noopener" title="toml.matches_word on GitHub">pkg/toml/parse/value.blood ↗</a></div>

```blood sig
pub fn toml.matches_word(s: [u8], at: u64, word: [u8]) -> bool
```

<div class="ref-item" id="toml-materialize_child"><a class="ref-name" href="#toml-materialize_child">toml.materialize_child</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/doc/tree.blood#L835" target="_blank" rel="noopener" title="toml.materialize_child on GitHub">pkg/toml/parse/doc/tree.blood ↗</a></div>

```blood sig
fn toml.materialize_child(mut d: Doc, s: [u8], child: Child) -> Value fails { Error }
```

<div class="ref-item" id="toml-materialize_field_value"><a class="ref-name" href="#toml-materialize_field_value">toml.materialize_field_value</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/doc/tree.blood#L814" target="_blank" rel="noopener" title="toml.materialize_field_value on GitHub">pkg/toml/parse/doc/tree.blood ↗</a></div>

```blood sig
fn toml.materialize_field_value(mut d: Doc, s: [u8], f: Field) -> Value fails { Error }
```

<div class="ref-item" id="toml-materialize_node"><a class="ref-name" href="#toml-materialize_node">toml.materialize_node</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/doc/tree.blood#L848" target="_blank" rel="noopener" title="toml.materialize_node on GitHub">pkg/toml/parse/doc/tree.blood ↗</a></div>

```blood sig
fn toml.materialize_node(mut d: Doc, s: [u8], id: NodeId) -> Value fails { Error }
```

<div class="ref-item" id="toml-materialize_node_str"><a class="ref-name" href="#toml-materialize_node_str">toml.materialize_node_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/doc/tree.blood#L790" target="_blank" rel="noopener" title="toml.materialize_node_str on GitHub">pkg/toml/parse/doc/tree.blood ↗</a></div>

```blood sig
fn toml.materialize_node_str(mut d: Doc, src: str, id: NodeId) -> Value
```

Infallible materialization backed by a pre-validated `src` (`src.len == s.len`), avoiding
per-key/per-string UTF-8 re-validation and `Res<Value, Error>` SRET overhead.

<div class="ref-item" id="toml-new_array"><a class="ref-name" href="#toml-new_array">toml.new_array</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/doc/tree.blood#L303" target="_blank" rel="noopener" title="toml.new_array on GitHub">pkg/toml/parse/doc/tree.blood ↗</a></div>

```blood sig
fn toml.new_array(mut d: Doc, focus: Focus, first: NodeId) -> ArrayId
```

<div class="ref-item" id="toml-new_table"><a class="ref-name" href="#toml-new_table">toml.new_table</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/doc/tree.blood#L287" target="_blank" rel="noopener" title="toml.new_table on GitHub">pkg/toml/parse/doc/tree.blood ↗</a></div>

```blood sig
fn toml.new_table(mut d: Doc, definition: Definition, focus: Focus) -> NodeId
```

<div class="ref-item" id="toml-next_segment"><a class="ref-name" href="#toml-next_segment">toml.next_segment</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/doc/tree.blood#L380" target="_blank" rel="noopener" title="toml.next_segment on GitHub">pkg/toml/parse/doc/tree.blood ↗</a></div>

```blood sig
fn toml.next_segment(i: u64, segs: [SeekSeg], hit: Focus) -> Focus
```

<div class="ref-item" id="toml-node_append_bytes"><a class="ref-name" href="#toml-node_append_bytes">toml.node_append_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/doc/tree.blood#L183" target="_blank" rel="noopener" title="toml.node_append_bytes on GitHub">pkg/toml/parse/doc/tree.blood ↗</a></div>

```blood sig
fn toml.node_append_bytes(mut d: Doc, raw: u64, xs: [u8])
```

<div class="ref-item" id="toml-node_body_begin"><a class="ref-name" href="#toml-node_body_begin">toml.node_body_begin</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/doc/tree.blood#L150" target="_blank" rel="noopener" title="toml.node_body_begin on GitHub">pkg/toml/parse/doc/tree.blood ↗</a></div>

```blood sig
fn toml.node_body_begin(mut d: Doc, raw: u64) -> bool
```

Makes a node's body ready for append. Returns true when the body lives in
`Doc.body_pool` at its tail (updates use `node_body_commit`), false when it lives in
`node.body`. A pooled non-tail body is promoted once into `node.body` (strictly O(n)).

<div class="ref-item" id="toml-node_body_commit"><a class="ref-name" href="#toml-node_body_commit">toml.node_body_commit</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/doc/tree.blood#L171" target="_blank" rel="noopener" title="toml.node_body_commit on GitHub">pkg/toml/parse/doc/tree.blood ↗</a></div>

```blood sig
fn toml.node_body_commit(mut d: Doc, raw: u64, in_pool: bool)
```

<div class="ref-item" id="toml-node_body_len"><a class="ref-name" href="#toml-node_body_len">toml.node_body_len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/doc/tree.blood#L40" target="_blank" rel="noopener" title="toml.node_body_len on GitHub">pkg/toml/parse/doc/tree.blood ↗</a></div>

```blood sig
fn toml.node_body_len(d: Doc, raw: u64) -> u64
```

<div class="ref-item" id="toml-node_body_view"><a class="ref-name" href="#toml-node_body_view">toml.node_body_view</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/doc/tree.blood#L45" target="_blank" rel="noopener" title="toml.node_body_view on GitHub">pkg/toml/parse/doc/tree.blood ↗</a></div>

```blood sig
fn toml.node_body_view(d: Doc, raw: u64) -> [u8]
```

<div class="ref-item" id="toml-node_json"><a class="ref-name" href="#toml-node_json">toml.node_json</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/doc/tree.blood#L903" target="_blank" rel="noopener" title="toml.node_json on GitHub">pkg/toml/parse/doc/tree.blood ↗</a></div>

```blood sig
fn toml.node_json(d: Doc, id: NodeId, mut out: std.bytes.Bytes)
```

Compact JSON is accumulated a table at a time. Each open member reserves
a gap after its key. Splice its (possibly reopened) child into that gap
only after parsing the last header.

<div class="ref-item" id="toml-node_json_body"><a class="ref-name" href="#toml-node_json_body">toml.node_json_body</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/doc/tree.blood#L874" target="_blank" rel="noopener" title="toml.node_json_body on GitHub">pkg/toml/parse/doc/tree.blood ↗</a></div>

```blood sig
fn toml.node_json_body(d: Doc, id: NodeId, mut out: std.bytes.Bytes)
```

<div class="ref-item" id="toml-open_child_field"><a class="ref-name" href="#toml-open_child_field">toml.open_child_field</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/doc/tree.blood#L614" target="_blank" rel="noopener" title="toml.open_child_field on GitHub">pkg/toml/parse/doc/tree.blood ↗</a></div>

```blood sig
fn toml.open_child_field(f: Field, s: [u8], at: u64) -> Child fails { Error }
```

<div class="ref-item" id="toml-parse"><a class="ref-name" href="#toml-parse">toml.parse</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/doc.blood#L448" target="_blank" rel="noopener" title="toml.parse on GitHub">pkg/toml/parse/doc.blood ↗</a></div>

```blood sig
pub fn toml.parse(text: str) -> Value fails { Error }
```

Parses a whole TOML 1.1 document. Byte offsets refer to the original input.

<div class="ref-item" id="toml-parse_bytes"><a class="ref-name" href="#toml-parse_bytes">toml.parse_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/doc.blood#L482" target="_blank" rel="noopener" title="toml.parse_bytes on GitHub">pkg/toml/parse/doc.blood ↗</a></div>

```blood sig
pub fn toml.parse_bytes(bytes: [u8]) -> Value fails { Error }
```

<div class="ref-item" id="toml-parse_bytes_with"><a class="ref-name" href="#toml-parse_bytes_with">toml.parse_bytes_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/doc.blood#L474" target="_blank" rel="noopener" title="toml.parse_bytes_with on GitHub">pkg/toml/parse/doc.blood ↗</a></div>

```blood sig
pub fn toml.parse_bytes_with(bytes: [u8], spec: Spec) -> Value fails { Error }
```

<div class="ref-item" id="toml-parse_cst_bytes_with"><a class="ref-name" href="#toml-parse_cst_bytes_with">toml.parse_cst_bytes_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/cst.blood#L792" target="_blank" rel="noopener" title="toml.parse_cst_bytes_with on GitHub">pkg/toml/cst.blood ↗</a></div>

```blood sig
pub fn toml.parse_cst_bytes_with(bytes: [u8], spec: Spec) -> CstDoc fails { Error }
```

Validate `bytes` against `spec` and build its lossless CST.

<div class="ref-item" id="toml-parse_doc"><a class="ref-name" href="#toml-parse_doc">toml.parse_doc</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/doc.blood#L369" target="_blank" rel="noopener" title="toml.parse_doc on GitHub">pkg/toml/parse/doc.blood ↗</a></div>

```blood sig
fn toml.parse_doc(text: str, focus: Focus, hit_focus: Focus, segs: [SeekSeg], spec: Spec, mut out: std.bytes.Bytes) -> Option<Value> fails { Error }
```

<div class="ref-item" id="toml-parse_doc_checked"><a class="ref-name" href="#toml-parse_doc_checked">toml.parse_doc_checked</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/doc.blood#L362" target="_blank" rel="noopener" title="toml.parse_doc_checked on GitHub">pkg/toml/parse/doc.blood ↗</a></div>

```blood sig
fn toml.parse_doc_checked(text: [u8], src: str, has_cr: bool, focus: Focus, hit_focus: Focus, segs: [SeekSeg], spec: Spec, mut out: std.bytes.Bytes) -> Option<Value> fails { Error }
```

<div class="ref-item" id="toml-parse_path"><a class="ref-name" href="#toml-parse_path">toml.parse_path</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/value.blood#L263" target="_blank" rel="noopener" title="toml.parse_path on GitHub">pkg/toml/value.blood ↗</a></div>

```blood sig
pub fn toml.parse_path(path: str) -> Vec<str> fails { Error }
```

Decode a dotted query once under TOML 1.1, including TOML escapes, literal and empty keys.

<div class="ref-item" id="toml-parse_path_with"><a class="ref-name" href="#toml-parse_path_with">toml.parse_path_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/value.blood#L243" target="_blank" rel="noopener" title="toml.parse_path_with on GitHub">pkg/toml/value.blood ↗</a></div>

```blood sig
pub fn toml.parse_path_with(path: str, spec: Spec) -> Vec<str> fails { Error }
```

Decode a dotted query under `spec`, including TOML escapes, literal and empty keys, and
non-negative bracket indices (`arr[0]`). Array indices are interpreted at lookup time, so `01`
remains a valid table key.

<div class="ref-item" id="toml-parse_segments"><a class="ref-name" href="#toml-parse_segments">toml.parse_segments</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/value.blood#L224" target="_blank" rel="noopener" title="toml.parse_segments on GitHub">pkg/toml/value.blood ↗</a></div>

```blood sig
pub fn toml.parse_segments(path: str) -> Vec<PathSeg> fails { Error }
```

Decode a query or edit path under TOML 1.1.

<div class="ref-item" id="toml-parse_segments_with"><a class="ref-name" href="#toml-parse_segments_with">toml.parse_segments_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/value.blood#L218" target="_blank" rel="noopener" title="toml.parse_segments_with on GitHub">pkg/toml/value.blood ↗</a></div>

```blood sig
pub fn toml.parse_segments_with(path: str, spec: Spec) -> Vec<PathSeg> fails { Error }
```

Decode a query or edit path under `spec`, supporting dotted keys (`a.b.c`), TOML-quoted keys
(`"a.b".x`, `'lit'.0`, `""`), and bracket array indices (`arr[0].name`, `items[-1]`).

<div class="ref-item" id="toml-parse_with"><a class="ref-name" href="#toml-parse_with">toml.parse_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/doc.blood#L443" target="_blank" rel="noopener" title="toml.parse_with on GitHub">pkg/toml/parse/doc.blood ↗</a></div>

```blood sig
pub fn toml.parse_with(text: str, spec: Spec) -> Value fails { Error }
```

Parses a whole TOML document under `spec`. Byte offsets refer to the original input.

<div class="ref-item" id="toml-parser_array_exact"><a class="ref-name" href="#toml-parser_array_exact">toml.parser_array_exact</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/value.blood#L203" target="_blank" rel="noopener" title="toml.parser_array_exact on GitHub">pkg/toml/parse/value.blood ↗</a></div>

```blood sig
pub fn toml.parser_array_exact(mut p: Parser, s: [u8], src: str, depth: u64) -> Value fails { Error }
```

<div class="ref-item" id="toml-parser_at_eol"><a class="ref-name" href="#toml-parser_at_eol">toml.parser_at_eol</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/core.blood#L307" target="_blank" rel="noopener" title="toml.parser_at_eol on GitHub">pkg/toml/parse/core.blood ↗</a></div>

```blood sig
pub fn toml.parser_at_eol(p: Parser, s: [u8]) -> bool
```

<div class="ref-item" id="toml-parser_eat_nl"><a class="ref-name" href="#toml-parser_eat_nl">toml.parser_eat_nl</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/core.blood#L312" target="_blank" rel="noopener" title="toml.parser_eat_nl on GitHub">pkg/toml/parse/core.blood ↗</a></div>

```blood sig
pub fn toml.parser_eat_nl(mut p: Parser, s: [u8]) -> bool
```

<div class="ref-item" id="toml-parser_escape_into"><a class="ref-name" href="#toml-parser_escape_into">toml.parser_escape_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/string.blood#L81" target="_blank" rel="noopener" title="toml.parser_escape_into on GitHub">pkg/toml/parse/string.blood ↗</a></div>

```blood sig
pub fn toml.parser_escape_into(mut p: Parser, s: [u8], multiline: bool, mode: Mode, mut out: std.bytes.Bytes) fails { StringFault }
```

<div class="ref-item" id="toml-parser_hex_scalar"><a class="ref-name" href="#toml-parser_hex_scalar">toml.parser_hex_scalar</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/string.blood#L50" target="_blank" rel="noopener" title="toml.parser_hex_scalar on GitHub">pkg/toml/parse/string.blood ↗</a></div>

```blood sig
pub fn toml.parser_hex_scalar(mut p: Parser, s: [u8], digits: u64) -> u32 fails { StringFault }
```

<div class="ref-item" id="toml-parser_key_lexeme"><a class="ref-name" href="#toml-parser_key_lexeme">toml.parser_key_lexeme</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/core/document.blood#L718" target="_blank" rel="noopener" title="toml.parser_key_lexeme on GitHub">pkg/toml/parse/core/document.blood ↗</a></div>

```blood sig
pub fn toml.parser_key_lexeme(mut p: Parser, s: [u8], quote_mode: Mode) -> Lexeme fails { Error }
```

<div class="ref-item" id="toml-parser_string"><a class="ref-name" href="#toml-parser_string">toml.parser_string</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/string.blood#L163" target="_blank" rel="noopener" title="toml.parser_string on GitHub">pkg/toml/parse/string.blood ↗</a></div>

```blood sig
pub fn toml.parser_string(mut p: Parser, s: [u8], multiline: bool, mode: Mode) -> Lexeme fails { Error }
```

<div class="ref-item" id="toml-parser_value"><a class="ref-name" href="#toml-parser_value">toml.parser_value</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/value.blood#L114" target="_blank" rel="noopener" title="toml.parser_value on GitHub">pkg/toml/parse/value.blood ↗</a></div>

```blood sig
pub fn toml.parser_value(mut p: Parser, s: [u8], depth: u64) -> Value fails { Error }
```

Exact values share scalar scanners but keep the tree and diagnostic paths
independent of speculative container scans.

<div class="ref-item" id="toml-parser_value_src"><a class="ref-name" href="#toml-parser_value_src">toml.parser_value_src</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/value.blood#L118" target="_blank" rel="noopener" title="toml.parser_value_src on GitHub">pkg/toml/parse/value.blood ↗</a></div>

```blood sig
pub fn toml.parser_value_src(mut p: Parser, s: [u8], src: str, depth: u64) -> Value fails { Error }
```

<div class="ref-item" id="toml-pool_field_push"><a class="ref-name" href="#toml-pool_field_push">toml.pool_field_push</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/doc/tree.blood#L118" target="_blank" rel="noopener" title="toml.pool_field_push on GitHub">pkg/toml/parse/doc/tree.blood ↗</a></div>

```blood sig
fn toml.pool_field_push(mut d: Doc, raw: u64, f: Field, count: u64)
```

<div class="ref-item" id="toml-pool_fields_batch"><a class="ref-name" href="#toml-pool_fields_batch">toml.pool_fields_batch</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/doc/tree.blood#L130" target="_blank" rel="noopener" title="toml.pool_fields_batch on GitHub">pkg/toml/parse/doc/tree.blood ↗</a></div>

```blood sig
fn toml.pool_fields_batch(mut d: Doc, raw: u64, count: u64, starts: [u64; 32], lens: [u64; 32], shapes: [u8; 32], end_off: u64) -> bool
```

Batch-pools the active-leaf stack fields into a fresh (`pool_len == 0`) JSON node.
Returns false when the node cannot use the pool; the caller then builds a private vector.

<div class="ref-item" id="toml-push_slice_fast"><a class="ref-name" href="#toml-push_slice_fast">toml.push_slice_fast</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/doc/tree.blood#L478" target="_blank" rel="noopener" title="toml.push_slice_fast on GitHub">pkg/toml/parse/doc/tree.blood ↗</a></div>

```blood sig
fn toml.push_slice_fast(mut out: std.bytes.Bytes, s: [u8], from: u64, len: u64)
```

<div class="ref-item" id="toml-push_time"><a class="ref-name" href="#toml-push_time">toml.push_time</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/value/scalar.blood#L397" target="_blank" rel="noopener" title="toml.push_time on GitHub">pkg/toml/parse/value/scalar.blood ↗</a></div>

```blood sig
pub fn toml.push_time(mut out: std.bytes.Bytes, s: [u8], start: u64, end: u64, insert_at: u64)
```

<div class="ref-item" id="toml-quoted_value"><a class="ref-name" href="#toml-quoted_value">toml.quoted_value</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/value.blood#L93" target="_blank" rel="noopener" title="toml.quoted_value on GitHub">pkg/toml/parse/value.blood ↗</a></div>

```blood sig
pub fn toml.quoted_value(mut p: Parser, s: [u8]) -> Lexeme fails { Error }
```

<div class="ref-item" id="toml-read_doc"><a class="ref-name" href="#toml-read_doc">toml.read_doc</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/doc.blood#L286" target="_blank" rel="noopener" title="toml.read_doc on GitHub">pkg/toml/parse/doc.blood ↗</a></div>

```blood sig
fn toml.read_doc(s: [u8], src: str, focus: Focus, hit_focus: Focus, segs: [SeekSeg], spec: Spec, mut out: std.bytes.Bytes) -> Option<Value> fails { Error }
```

<div class="ref-item" id="toml-read_doc_ex"><a class="ref-name" href="#toml-read_doc_ex">toml.read_doc_ex</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/doc.blood#L288" target="_blank" rel="noopener" title="toml.read_doc_ex on GitHub">pkg/toml/parse/doc.blood ↗</a></div>

```blood sig
fn toml.read_doc_ex(s: [u8], src: str, focus: Focus, hit_focus: Focus, segs: [SeekSeg], spec: Spec, tagged: bool, mut out: std.bytes.Bytes) -> Option<Value> fails { Error }
```

<div class="ref-item" id="toml-read_values"><a class="ref-name" href="#toml-read_values">toml.read_values</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/doc.blood#L396" target="_blank" rel="noopener" title="toml.read_values on GitHub">pkg/toml/parse/doc.blood ↗</a></div>

```blood sig
fn toml.read_values(text: str, focus: Focus, segs: [SeekSeg], spec: Spec) -> Option<Value> fails { Error }
```

<div class="ref-item" id="toml-release_node_storage"><a class="ref-name" href="#toml-release_node_storage">toml.release_node_storage</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/doc/tree.blood#L318" target="_blank" rel="noopener" title="toml.release_node_storage on GitHub">pkg/toml/parse/doc/tree.blood ↗</a></div>

```blood sig
fn toml.release_node_storage(mut d: Doc, nid: NodeId, clear_body: bool)
```

<div class="ref-item" id="toml-reserve_field_pool"><a class="ref-name" href="#toml-reserve_field_pool">toml.reserve_field_pool</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/doc/tree.blood#L94" target="_blank" rel="noopener" title="toml.reserve_field_pool on GitHub">pkg/toml/parse/doc/tree.blood ↗</a></div>

```blood sig
fn toml.reserve_field_pool(mut d: Doc, need: u64)
```

Reserves the shared field pool once. `want` is the JSON src-sized target or a 32-field
baseline; `need` still acts as a lower bound when larger. In practice every caller arrives
through `can_pool_field` (`count < SMALL_TABLE_LIMIT`), so `want` is normally the binding target.

<div class="ref-item" id="toml-resolve_array_index"><a class="ref-name" href="#toml-resolve_array_index">toml.resolve_array_index</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/value.blood#L229" target="_blank" rel="noopener" title="toml.resolve_array_index on GitHub">pkg/toml/value.blood ↗</a></div>

```blood sig
pub fn toml.resolve_array_index(index: i64, len: u64) -> Option<u64>
```

Resolve a signed array index (supporting negative indices from the end) against `len`.

<div class="ref-item" id="toml-scan_array_fast"><a class="ref-name" href="#toml-scan_array_fast">toml.scan_array_fast</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/value/fast.blood#L450" target="_blank" rel="noopener" title="toml.scan_array_fast on GitHub">pkg/toml/parse/value/fast.blood ↗</a></div>

```blood sig
pub fn toml.scan_array_fast(mut at: u64, s: [u8], depth: u64, spec: Spec, mode: Mode, mut out: std.bytes.Bytes) -> bool
```

<div class="ref-item" id="toml-scan_ascii_and_cr"><a class="ref-name" href="#toml-scan_ascii_and_cr">toml.scan_ascii_and_cr</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/core.blood#L93" target="_blank" rel="noopener" title="toml.scan_ascii_and_cr on GitHub">pkg/toml/parse/core.blood ↗</a></div>

```blood sig
pub fn toml.scan_ascii_and_cr(s: [u8]) -> u8
```

Single-pass branchless SIMD scan: bit 0 = any byte `>= 0x80`, bit 1 = any `\r`.

<div class="ref-item" id="toml-scan_bare_end"><a class="ref-name" href="#toml-scan_bare_end">toml.scan_bare_end</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/core.blood#L158" target="_blank" rel="noopener" title="toml.scan_bare_end on GitHub">pkg/toml/parse/core.blood ↗</a></div>

```blood sig
pub fn toml.scan_bare_end(s: [u8], from: u64) -> u64
```

First offset `>= from` that is not a TOML bare-key byte (`A-Z`, `a-z`, `0-9`, `-`, `_`).

<div class="ref-item" id="toml-scan_datetime"><a class="ref-name" href="#toml-scan_datetime">toml.scan_datetime</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/value/scalar.blood#L179" target="_blank" rel="noopener" title="toml.scan_datetime on GitHub">pkg/toml/parse/value/scalar.blood ↗</a></div>

```blood sig
pub fn toml.scan_datetime(mut at: u64, s: [u8], spec: Spec, mut insert_at: u64) -> DateKind fails { ValueFault }
```

<div class="ref-item" id="toml-scan_fixed2"><a class="ref-name" href="#toml-scan_fixed2">toml.scan_fixed2</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/value/scalar.blood#L68" target="_blank" rel="noopener" title="toml.scan_fixed2 on GitHub">pkg/toml/parse/value/scalar.blood ↗</a></div>

```blood sig
pub fn toml.scan_fixed2(mut at: u64, s: [u8]) -> u64 fails { ValueFault }
```

<div class="ref-item" id="toml-scan_float_value"><a class="ref-name" href="#toml-scan_float_value">toml.scan_float_value</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/value/scalar.blood#L407" target="_blank" rel="noopener" title="toml.scan_float_value on GitHub">pkg/toml/parse/value/scalar.blood ↗</a></div>

```blood sig
pub fn toml.scan_float_value(s: [u8], start: u64, end: u64, has_under: bool) -> f64 fails { ValueFault }
```

<div class="ref-item" id="toml-scan_frac_digits"><a class="ref-name" href="#toml-scan_frac_digits">toml.scan_frac_digits</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/value/scalar.blood#L299" target="_blank" rel="noopener" title="toml.scan_frac_digits on GitHub">pkg/toml/parse/value/scalar.blood ↗</a></div>

```blood sig
pub fn toml.scan_frac_digits(mut at: u64, s: [u8], mut has_under: bool) fails { ValueFault }
```

<div class="ref-item" id="toml-scan_inline_fast"><a class="ref-name" href="#toml-scan_inline_fast">toml.scan_inline_fast</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/value/fast.blood#L514" target="_blank" rel="noopener" title="toml.scan_inline_fast on GitHub">pkg/toml/parse/value/fast.blood ↗</a></div>

```blood sig
pub fn toml.scan_inline_fast(mut at: u64, s: [u8], depth: u64, spec: Spec, mode: Mode, mut out: std.bytes.Bytes) -> bool
```

<div class="ref-item" id="toml-scan_inline_key"><a class="ref-name" href="#toml-scan_inline_key">toml.scan_inline_key</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/value/fast.blood#L491" target="_blank" rel="noopener" title="toml.scan_inline_key on GitHub">pkg/toml/parse/value/fast.blood ↗</a></div>

```blood sig
pub fn toml.scan_inline_key(mut at: u64, s: [u8]) -> Option<Span>
```

Leave the cursor on the original key when Doc must handle it.

<div class="ref-item" id="toml-scan_json_basic_str"><a class="ref-name" href="#toml-scan_json_basic_str">toml.scan_json_basic_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/string.blood#L174" target="_blank" rel="noopener" title="toml.scan_json_basic_str on GitHub">pkg/toml/parse/string.blood ↗</a></div>

```blood sig
pub fn toml.scan_json_basic_str(s: [u8], at: u64) -> u64
```

Single-line basic string containing only JSON-identical short escapes (`\"`, `\\`,
`\b`, `\f`, `\n`, `\r`, `\t`) and no raw control bytes; returns `end + 1` or `0`.

<div class="ref-item" id="toml-scan_mag_pow2"><a class="ref-name" href="#toml-scan_mag_pow2">toml.scan_mag_pow2</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/value/scalar.blood#L268" target="_blank" rel="noopener" title="toml.scan_mag_pow2 on GitHub">pkg/toml/parse/value/scalar.blood ↗</a></div>

```blood sig
pub fn toml.scan_mag_pow2(mut at: u64, sb: [u8], base: u64, shift: u64, mut over: bool) -> u64 fails { ValueFault }
```

<div class="ref-item" id="toml-scan_number"><a class="ref-name" href="#toml-scan_number">toml.scan_number</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/value/scalar.blood#L332" target="_blank" rel="noopener" title="toml.scan_number on GitHub">pkg/toml/parse/value/scalar.blood ↗</a></div>

```blood sig
pub fn toml.scan_number(mut at: u64, s: [u8]) -> ScalarToken fails { ValueFault }
```

<div class="ref-item" id="toml-scan_offset"><a class="ref-name" href="#toml-scan_offset">toml.scan_offset</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/value/scalar.blood#L148" target="_blank" rel="noopener" title="toml.scan_offset on GitHub">pkg/toml/parse/value/scalar.blood ↗</a></div>

```blood sig
pub fn toml.scan_offset(mut at: u64, s: [u8]) -> i64 fails { ValueFault }
```

Minutes east of UTC, `10000` when absent.

<div class="ref-item" id="toml-scan_plain_lit_at"><a class="ref-name" href="#toml-scan_plain_lit_at">toml.scan_plain_lit_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/core.blood#L378" target="_blank" rel="noopener" title="toml.scan_plain_lit_at on GitHub">pkg/toml/parse/core.blood ↗</a></div>

```blood sig
pub fn toml.scan_plain_lit_at(s: [u8], at: u64) -> u64
```

Caller must guarantee `at < s.len && s[at] == '\''`.
Returns `end + 1` for a plain single-line literal string with no control chars or `'''`, else `0`.

<div class="ref-item" id="toml-scan_plain_str"><a class="ref-name" href="#toml-scan_plain_str">toml.scan_plain_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/core.blood#L388" target="_blank" rel="noopener" title="toml.scan_plain_str on GitHub">pkg/toml/parse/core.blood ↗</a></div>

```blood sig
pub fn toml.scan_plain_str(s: [u8], at: u64) -> u64
```

<div class="ref-item" id="toml-scan_scalar"><a class="ref-name" href="#toml-scan_scalar">toml.scan_scalar</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/value/scalar.blood#L16" target="_blank" rel="noopener" title="toml.scan_scalar on GitHub">pkg/toml/parse/value/scalar.blood ↗</a></div>

```blood sig
pub fn toml.scan_scalar(mut at: u64, s: [u8], spec: Spec) -> ScalarToken fails { ValueFault }
```

<div class="ref-item" id="toml-scan_string_body"><a class="ref-name" href="#toml-scan_string_body">toml.scan_string_body</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/string.blood#L109" target="_blank" rel="noopener" title="toml.scan_string_body on GitHub">pkg/toml/parse/string.blood ↗</a></div>

```blood sig
pub fn toml.scan_string_body(mut p: Parser, s: [u8], multiline: bool, mode: Mode, mut out: std.bytes.Bytes) -> Option<Span> fails { StringFault }
```

Keys always use one opening delimiter. For multiline strings, up to two
additional quotes belong to the text immediately before the delimiter.

<div class="ref-item" id="toml-scan_string_lf"><a class="ref-name" href="#toml-scan_string_lf">toml.scan_string_lf</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/string.blood#L296" target="_blank" rel="noopener" title="toml.scan_string_lf on GitHub">pkg/toml/parse/string.blood ↗</a></div>

```blood sig
pub fn toml.scan_string_lf(mut at: u64, s: [u8], spec: Spec, mode: Mode, mut out: std.bytes.Bytes) -> bool
```

<div class="ref-item" id="toml-scan_time_body"><a class="ref-name" href="#toml-scan_time_body">toml.scan_time_body</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/value/scalar.blood#L99" target="_blank" rel="noopener" title="toml.scan_time_body on GitHub">pkg/toml/parse/value/scalar.blood ↗</a></div>

```blood sig
pub fn toml.scan_time_body(mut at: u64, s: [u8], spec: Spec, mut insert_at: u64) -> i64 fails { ValueFault }
```

<div class="ref-item" id="toml-scan_value_fast"><a class="ref-name" href="#toml-scan_value_fast">toml.scan_value_fast</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/value/fast.blood#L209" target="_blank" rel="noopener" title="toml.scan_value_fast on GitHub">pkg/toml/parse/value/fast.blood ↗</a></div>

```blood sig
pub fn toml.scan_value_fast(mut at: u64, s: [u8], depth: u64, spec: Spec, mode: Mode, mut out: std.bytes.Bytes) -> u8
```

Check and JSON share one walk. On failure leave the cursor at the value;
the caller rolls back any output before asking the exact parser for a diagnostic.

<div class="ref-item" id="toml-select_bytes"><a class="ref-name" href="#toml-select_bytes">toml.select_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/doc.blood#L519" target="_blank" rel="noopener" title="toml.select_bytes on GitHub">pkg/toml/parse/doc.blood ↗</a></div>

```blood sig
pub fn toml.select_bytes(bytes: [u8], parts: [str]) -> Option<Value> fails { Error }
```

Validate all of the input under TOML 1.1 but materialize only the requested subtree.
An empty path selects the document root.

<div class="ref-item" id="toml-select_bytes_with"><a class="ref-name" href="#toml-select_bytes_with">toml.select_bytes_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/doc.blood#L507" target="_blank" rel="noopener" title="toml.select_bytes_with on GitHub">pkg/toml/parse/doc.blood ↗</a></div>

```blood sig
pub fn toml.select_bytes_with(bytes: [u8], parts: [str], spec: Spec) -> Option<Value> fails { Error }
```

Validate all of the input under `spec` but materialize only the requested subtree.
An empty path selects the document root.

<div class="ref-item" id="toml-select_child"><a class="ref-name" href="#toml-select_child">toml.select_child</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/doc/tree.blood#L419" target="_blank" rel="noopener" title="toml.select_child on GitHub">pkg/toml/parse/doc/tree.blood ↗</a></div>

```blood sig
fn toml.select_child(mut d: Doc, parent: Focus, focus: Focus, child: Child)
```

<div class="ref-item" id="toml-select_closed"><a class="ref-name" href="#toml-select_closed">toml.select_closed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/value.blood#L176" target="_blank" rel="noopener" title="toml.select_closed on GitHub">pkg/toml/parse/value.blood ↗</a></div>

```blood sig
pub fn toml.select_closed(mut p: Parser, s: [u8], depth: u64, segs: [SeekSeg]) -> (u64, Option<Value>) fails { Error }
```

<div class="ref-item" id="toml-select_json_into"><a class="ref-name" href="#toml-select_json_into">toml.select_json_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/doc.blood#L583" target="_blank" rel="noopener" title="toml.select_json_into on GitHub">pkg/toml/parse/doc.blood ↗</a></div>

```blood sig
pub fn toml.select_json_into(bytes: [u8], segs: [PathSeg], mut out: std.bytes.Bytes) -> SelectResult fails { Error }
```

Validate all of the input under TOML 1.1 and append the compact JSON of `segs` to `out`.
Returns `SelectResult.Found` when a value was written, or `SelectResult.Missing` when absent.

<div class="ref-item" id="toml-select_json_into_with"><a class="ref-name" href="#toml-select_json_into_with">toml.select_json_into_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/doc.blood#L557" target="_blank" rel="noopener" title="toml.select_json_into_with on GitHub">pkg/toml/parse/doc.blood ↗</a></div>

```blood sig
pub fn toml.select_json_into_with(bytes: [u8], segs: [PathSeg], mut out: std.bytes.Bytes, spec: Spec) -> SelectResult fails { Error }
```

Validate all of the input under `spec` and append the compact JSON of `segs` to `out`.
Returns `SelectResult.Found` when a value was written, or `SelectResult.Missing` (leaving
`out` intact) when absent. Leaves `out` intact on syntax or UTF-8 errors.

<div class="ref-item" id="toml-select_segments_bytes"><a class="ref-name" href="#toml-select_segments_bytes">toml.select_segments_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/doc.blood#L543" target="_blank" rel="noopener" title="toml.select_segments_bytes on GitHub">pkg/toml/parse/doc.blood ↗</a></div>

```blood sig
pub fn toml.select_segments_bytes(bytes: [u8], segs: [PathSeg]) -> Option<Value> fails { Error }
```

Validate all of the input under TOML 1.1 and materialize only the subtree named by `segs`.

<div class="ref-item" id="toml-select_segments_bytes_with"><a class="ref-name" href="#toml-select_segments_bytes_with">toml.select_segments_bytes_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/doc.blood#L526" target="_blank" rel="noopener" title="toml.select_segments_bytes_with on GitHub">pkg/toml/parse/doc.blood ↗</a></div>

```blood sig
pub fn toml.select_segments_bytes_with(bytes: [u8], segs: [PathSeg], spec: Spec) -> Option<Value> fails { Error }
```

Validate all of the input under `spec` and materialize only the subtree named by `segs`,
supporting dotted keys and typed bracket indices (including negative indices).
An empty path selects the document root.

<div class="ref-item" id="toml-select_value_seek"><a class="ref-name" href="#toml-select_value_seek">toml.select_value_seek</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/value.blood#L166" target="_blank" rel="noopener" title="toml.select_value_seek on GitHub">pkg/toml/parse/value.blood ↗</a></div>

```blood sig
pub fn toml.select_value_seek(move v: Value, segs: [SeekSeg]) -> Option<Value>
```

<div class="ref-item" id="toml-set_string_with"><a class="ref-name" href="#toml-set_string_with">toml.set_string_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/edit.blood#L349" target="_blank" rel="noopener" title="toml.set_string_with on GitHub">pkg/toml/edit.blood ↗</a></div>

```blood sig
pub fn toml.set_string_with(text: str, path: str, text_val: str, spec: Spec) -> str fails { EditError }
```

Set `path` to raw string `text_val` (automatically TOML-quoted) under `spec`.

<div class="ref-item" id="toml-set_value"><a class="ref-name" href="#toml-set_value">toml.set_value</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/edit.blood#L344" target="_blank" rel="noopener" title="toml.set_value on GitHub">pkg/toml/edit.blood ↗</a></div>

```blood sig
pub fn toml.set_value(text: str, path: str, raw_value: str) -> str fails { EditError }
```

Set `path` to TOML value literal `raw_value` under TOML 1.1.

<div class="ref-item" id="toml-set_value_with"><a class="ref-name" href="#toml-set_value_with">toml.set_value_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/edit.blood#L338" target="_blank" rel="noopener" title="toml.set_value_with on GitHub">pkg/toml/edit.blood ↗</a></div>

```blood sig
pub fn toml.set_value_with(text: str, path: str, raw_value: str, spec: Spec) -> str fails { EditError }
```

Set `path` to TOML value literal `raw_value` under `spec`, preserving comments and formatting.

<div class="ref-item" id="toml-skip_array_ws"><a class="ref-name" href="#toml-skip_array_ws">toml.skip_array_ws</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/value/fast.blood#L13" target="_blank" rel="noopener" title="toml.skip_array_ws on GitHub">pkg/toml/parse/value/fast.blood ↗</a></div>

```blood sig
pub fn toml.skip_array_ws(mut at: u64, s: [u8]) fails { ValueFault }
```

<div class="ref-item" id="toml-skip_inline_ws"><a class="ref-name" href="#toml-skip_inline_ws">toml.skip_inline_ws</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/value/fast.blood#L40" target="_blank" rel="noopener" title="toml.skip_inline_ws on GitHub">pkg/toml/parse/value/fast.blood ↗</a></div>

```blood sig
pub fn toml.skip_inline_ws(mut at: u64, s: [u8], spec: Spec) fails { ValueFault }
```

<div class="ref-item" id="toml-spill_inline"><a class="ref-name" href="#toml-spill_inline">toml.spill_inline</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/value/fast.blood#L169" target="_blank" rel="noopener" title="toml.spill_inline on GitHub">pkg/toml/parse/value/fast.blood ↗</a></div>

```blood sig
pub fn toml.spill_inline(mut at: u64, s: [u8], depth: u64, spec: Spec, mode: Mode, starts: [u64], lens: [u64], shapes: [u8], saved: u64, mut out: std.bytes.Bytes) -> bool
```

Keep the validated prefix and resume in Doc at the first complex or excess key.
In JSON mode only the remaining fields need to be appended.

<div class="ref-item" id="toml-split_assignment_with"><a class="ref-name" href="#toml-split_assignment_with">toml.split_assignment_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/edit.blood#L367" target="_blank" rel="noopener" title="toml.split_assignment_with on GitHub">pkg/toml/edit.blood ↗</a></div>

```blood sig
pub fn toml.split_assignment_with(expr: str, spec: Spec) -> (str, str) fails { Error }
```

Split a `PATH=VALUE` CLI assignment using the TOML path parser so quoted keys containing `=`
(such as `"a=b"=1`) are split at the exact assignment `=` after the path.

<div class="ref-item" id="toml-tagged_json_into_with"><a class="ref-name" href="#toml-tagged_json_into_with">toml.tagged_json_into_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/doc.blood#L598" target="_blank" rel="noopener" title="toml.tagged_json_into_with on GitHub">pkg/toml/parse/doc.blood ↗</a></div>

```blood sig
pub fn toml.tagged_json_into_with(bytes: [u8], spec: Spec, mut out: std.bytes.Bytes) fails { Error }
```

Append the `toml-test` tagged JSON projection under `spec`, leaving the prefix intact on errors.

<div class="ref-item" id="toml-validate_and_parse_doc"><a class="ref-name" href="#toml-validate_and_parse_doc">toml.validate_and_parse_doc</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/doc.blood#L375" target="_blank" rel="noopener" title="toml.validate_and_parse_doc on GitHub">pkg/toml/parse/doc.blood ↗</a></div>

```blood sig
fn toml.validate_and_parse_doc(bytes: [u8], focus: Focus, hit_focus: Focus, segs: [SeekSeg], spec: Spec, mut out: std.bytes.Bytes) -> Option<Value> fails { Error }
```

<div class="ref-item" id="toml-validate_input"><a class="ref-name" href="#toml-validate_input">toml.validate_input</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/doc.blood#L390" target="_blank" rel="noopener" title="toml.validate_input on GitHub">pkg/toml/parse/doc.blood ↗</a></div>

```blood sig
fn toml.validate_input(bytes: [u8]) fails { Error }
```

<div class="ref-item" id="toml-value_exact"><a class="ref-name" href="#toml-value_exact">toml.value_exact</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/value/fast.blood#L130" target="_blank" rel="noopener" title="toml.value_exact on GitHub">pkg/toml/parse/value/fast.blood ↗</a></div>

```blood sig
pub fn toml.value_exact(mut at: u64, s: [u8], depth: u64, spec: Spec, mode: Mode, mut out: std.bytes.Bytes) -> u64 fails { Error }
```

Cold recovery after a speculative scan. Only JSON needs the parsed value.

<div class="ref-item" id="toml-whole_document"><a class="ref-name" href="#toml-whole_document">toml.whole_document</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/doc.blood#L437" target="_blank" rel="noopener" title="toml.whole_document on GitHub">pkg/toml/parse/doc.blood ↗</a></div>

```blood sig
fn toml.whole_document(text: str, spec: Spec) -> Value fails { Error }
```

<div class="ref-item" id="toml-write_json_str"><a class="ref-name" href="#toml-write_json_str">toml.write_json_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/json.blood#L492" target="_blank" rel="noopener" title="toml.write_json_str on GitHub">pkg/toml/json.blood ↗</a></div>

```blood sig
pub fn toml.write_json_str(mut out: std.bytes.Bytes, s: str)
```

Quote a TOML string as JSON using the standard library's SIMD escaper.

<div class="ref-item" id="toml-write_key_into"><a class="ref-name" href="#toml-write_key_into">toml.write_key_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/doc/tree.blood#L503" target="_blank" rel="noopener" title="toml.write_key_into on GitHub">pkg/toml/parse/doc/tree.blood ↗</a></div>

```blood sig
fn toml.write_key_into(mut out: std.bytes.Bytes, comma: bool, s: [u8], decoded: [str], key: KeyRef)
```

<div class="ref-item" id="toml-write_scalar"><a class="ref-name" href="#toml-write_scalar">toml.write_scalar</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/json.blood#L475" target="_blank" rel="noopener" title="toml.write_scalar on GitHub">pkg/toml/json.blood ↗</a></div>

```blood sig
pub fn toml.write_scalar(mut out: std.bytes.Bytes, v: Value, tagged: bool)
```

Writes a scalar `Value` in plain or `toml-test` tagged JSON (no-op on containers).

<div class="ref-item" id="toml-write_toml_basic_str"><a class="ref-name" href="#toml-write_toml_basic_str">toml.write_toml_basic_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/cst.blood#L968" target="_blank" rel="noopener" title="toml.write_toml_basic_str on GitHub">pkg/toml/cst.blood ↗</a></div>

```blood sig
pub fn toml.write_toml_basic_str(mut out: std.bytes.Bytes, text: str)
```

Append `text` encoded as a TOML basic string (valid in both TOML 1.0 and 1.1).

<div class="ref-item" id="toml-write_toml_key_path"><a class="ref-name" href="#toml-write_toml_key_path">toml.write_toml_key_path</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/cst.blood#L1031" target="_blank" rel="noopener" title="toml.write_toml_key_path on GitHub">pkg/toml/cst.blood ↗</a></div>

```blood sig
pub fn toml.write_toml_key_path(mut out: std.bytes.Bytes, keys: [str])
```

Append a dotted key `k1.k2...` from decoded segment names.

<div class="ref-item" id="toml-write_toml_key_seg"><a class="ref-name" href="#toml-write_toml_key_seg">toml.write_toml_key_seg</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/cst.blood#L1022" target="_blank" rel="noopener" title="toml.write_toml_key_seg on GitHub">pkg/toml/cst.blood ↗</a></div>

```blood sig
pub fn toml.write_toml_key_seg(mut out: std.bytes.Bytes, key: str)
```

Append one TOML key segment: bare when valid, basic-quoted otherwise.


## Constants

<div class="ref-item" id="toml-AMODE_JSON_NODE"><a class="ref-name" href="#toml-AMODE_JSON_NODE">toml.AMODE_JSON_NODE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/core.blood#L437" target="_blank" rel="noopener" title="toml.AMODE_JSON_NODE on GitHub">pkg/toml/parse/core.blood ↗</a></div>

```blood sig
pub const toml.AMODE_JSON_NODE: u8
```

<div class="ref-item" id="toml-AMODE_JSON_STREAM"><a class="ref-name" href="#toml-AMODE_JSON_STREAM">toml.AMODE_JSON_STREAM</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/core.blood#L438" target="_blank" rel="noopener" title="toml.AMODE_JSON_STREAM on GitHub">pkg/toml/parse/core.blood ↗</a></div>

```blood sig
pub const toml.AMODE_JSON_STREAM: u8
```

<div class="ref-item" id="toml-AMODE_KEEP"><a class="ref-name" href="#toml-AMODE_KEEP">toml.AMODE_KEEP</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/core.blood#L440" target="_blank" rel="noopener" title="toml.AMODE_KEEP on GitHub">pkg/toml/parse/core.blood ↗</a></div>

```blood sig
pub const toml.AMODE_KEEP: u8
```

<div class="ref-item" id="toml-AMODE_SEEK_LEAF"><a class="ref-name" href="#toml-AMODE_SEEK_LEAF">toml.AMODE_SEEK_LEAF</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/core.blood#L439" target="_blank" rel="noopener" title="toml.AMODE_SEEK_LEAF on GitHub">pkg/toml/parse/core.blood ↗</a></div>

```blood sig
pub const toml.AMODE_SEEK_LEAF: u8
```

<div class="ref-item" id="toml-AMODE_SKIP"><a class="ref-name" href="#toml-AMODE_SKIP">toml.AMODE_SKIP</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/core.blood#L436" target="_blank" rel="noopener" title="toml.AMODE_SKIP on GitHub">pkg/toml/parse/core.blood ↗</a></div>

```blood sig
pub const toml.AMODE_SKIP: u8
```

<div class="ref-item" id="toml-FAST_COMPOSITE"><a class="ref-name" href="#toml-FAST_COMPOSITE">toml.FAST_COMPOSITE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/value.blood#L5" target="_blank" rel="noopener" title="toml.FAST_COMPOSITE on GitHub">pkg/toml/parse/value.blood ↗</a></div>

```blood sig
pub const toml.FAST_COMPOSITE: u8
```

<div class="ref-item" id="toml-FAST_FAIL"><a class="ref-name" href="#toml-FAST_FAIL">toml.FAST_FAIL</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/value.blood#L6" target="_blank" rel="noopener" title="toml.FAST_FAIL on GitHub">pkg/toml/parse/value.blood ↗</a></div>

```blood sig
pub const toml.FAST_FAIL: u8
```

<div class="ref-item" id="toml-FAST_SCALAR"><a class="ref-name" href="#toml-FAST_SCALAR">toml.FAST_SCALAR</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/value.blood#L4" target="_blank" rel="noopener" title="toml.FAST_SCALAR on GitHub">pkg/toml/parse/value.blood ↗</a></div>

```blood sig
pub const toml.FAST_SCALAR: u8
```

<div class="ref-item" id="toml-INLINE_FALSE"><a class="ref-name" href="#toml-INLINE_FALSE">toml.INLINE_FALSE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/doc.blood#L172" target="_blank" rel="noopener" title="toml.INLINE_FALSE on GitHub">pkg/toml/parse/doc.blood ↗</a></div>

```blood sig
const toml.INLINE_FALSE: u64
```

<div class="ref-item" id="toml-INLINE_FLOAT"><a class="ref-name" href="#toml-INLINE_FLOAT">toml.INLINE_FLOAT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/doc.blood#L175" target="_blank" rel="noopener" title="toml.INLINE_FLOAT on GitHub">pkg/toml/parse/doc.blood ↗</a></div>

```blood sig
const toml.INLINE_FLOAT: u64
```

<div class="ref-item" id="toml-INLINE_INT"><a class="ref-name" href="#toml-INLINE_INT">toml.INLINE_INT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/doc.blood#L174" target="_blank" rel="noopener" title="toml.INLINE_INT on GitHub">pkg/toml/parse/doc.blood ↗</a></div>

```blood sig
const toml.INLINE_INT: u64
```

<div class="ref-item" id="toml-INLINE_TRUE"><a class="ref-name" href="#toml-INLINE_TRUE">toml.INLINE_TRUE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/doc.blood#L173" target="_blank" rel="noopener" title="toml.INLINE_TRUE on GitHub">pkg/toml/parse/doc.blood ↗</a></div>

```blood sig
const toml.INLINE_TRUE: u64
```

<div class="ref-item" id="toml-KEY_DECODED"><a class="ref-name" href="#toml-KEY_DECODED">toml.KEY_DECODED</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/doc.blood#L16" target="_blank" rel="noopener" title="toml.KEY_DECODED on GitHub">pkg/toml/parse/doc.blood ↗</a></div>

```blood sig
const toml.KEY_DECODED: u64
```

Compact `Copy` key reference: either a byte slice `s[from..to & KEY_END_MASK]`
(with `KEY_JSON_SAFE` when already valid unescaped JSON), or an index into
`Doc.decoded` when `KEY_DECODED` is set.

<div class="ref-item" id="toml-KEY_END_MASK"><a class="ref-name" href="#toml-KEY_END_MASK">toml.KEY_END_MASK</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/doc.blood#L18" target="_blank" rel="noopener" title="toml.KEY_END_MASK on GitHub">pkg/toml/parse/doc.blood ↗</a></div>

```blood sig
const toml.KEY_END_MASK: u64
```

<div class="ref-item" id="toml-KEY_JSON_SAFE"><a class="ref-name" href="#toml-KEY_JSON_SAFE">toml.KEY_JSON_SAFE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/doc.blood#L17" target="_blank" rel="noopener" title="toml.KEY_JSON_SAFE on GitHub">pkg/toml/parse/doc.blood ↗</a></div>

```blood sig
const toml.KEY_JSON_SAFE: u64
```

<div class="ref-item" id="toml-ROOT"><a class="ref-name" href="#toml-ROOT">toml.ROOT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/doc.blood#L11" target="_blank" rel="noopener" title="toml.ROOT on GitHub">pkg/toml/parse/doc.blood ↗</a></div>

```blood sig
const toml.ROOT: NodeId
```

<div class="ref-item" id="toml-SHAPE_COMPOSITE"><a class="ref-name" href="#toml-SHAPE_COMPOSITE">toml.SHAPE_COMPOSITE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/doc.blood#L178" target="_blank" rel="noopener" title="toml.SHAPE_COMPOSITE on GitHub">pkg/toml/parse/doc.blood ↗</a></div>

```blood sig
const toml.SHAPE_COMPOSITE: u64
```

<div class="ref-item" id="toml-SHAPE_SCALAR"><a class="ref-name" href="#toml-SHAPE_SCALAR">toml.SHAPE_SCALAR</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/doc.blood#L177" target="_blank" rel="noopener" title="toml.SHAPE_SCALAR on GitHub">pkg/toml/parse/doc.blood ↗</a></div>

```blood sig
const toml.SHAPE_SCALAR: u64
```

<div class="ref-item" id="toml-TAG_ARRAY"><a class="ref-name" href="#toml-TAG_ARRAY">toml.TAG_ARRAY</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/doc.blood#L161" target="_blank" rel="noopener" title="toml.TAG_ARRAY on GitHub">pkg/toml/parse/doc.blood ↗</a></div>

```blood sig
const toml.TAG_ARRAY: u64
```

<div class="ref-item" id="toml-TAG_CLOSED_COMPOSITE"><a class="ref-name" href="#toml-TAG_CLOSED_COMPOSITE">toml.TAG_CLOSED_COMPOSITE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/doc.blood#L163" target="_blank" rel="noopener" title="toml.TAG_CLOSED_COMPOSITE on GitHub">pkg/toml/parse/doc.blood ↗</a></div>

```blood sig
const toml.TAG_CLOSED_COMPOSITE: u64
```

<div class="ref-item" id="toml-TAG_CLOSED_SCALAR"><a class="ref-name" href="#toml-TAG_CLOSED_SCALAR">toml.TAG_CLOSED_SCALAR</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/doc.blood#L162" target="_blank" rel="noopener" title="toml.TAG_CLOSED_SCALAR on GitHub">pkg/toml/parse/doc.blood ↗</a></div>

```blood sig
const toml.TAG_CLOSED_SCALAR: u64
```

<div class="ref-item" id="toml-TAG_FALSE"><a class="ref-name" href="#toml-TAG_FALSE">toml.TAG_FALSE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/doc.blood#L270" target="_blank" rel="noopener" title="toml.TAG_FALSE on GitHub">pkg/toml/parse/doc.blood ↗</a></div>

```blood sig
const toml.TAG_FALSE: [u8]
```

<div class="ref-item" id="toml-TAG_FLT_PFX"><a class="ref-name" href="#toml-TAG_FLT_PFX">toml.TAG_FLT_PFX</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/doc.blood#L268" target="_blank" rel="noopener" title="toml.TAG_FLT_PFX on GitHub">pkg/toml/parse/doc.blood ↗</a></div>

```blood sig
const toml.TAG_FLT_PFX: [u8]
```

<div class="ref-item" id="toml-TAG_INLINE_SCALAR"><a class="ref-name" href="#toml-TAG_INLINE_SCALAR">toml.TAG_INLINE_SCALAR</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/doc.blood#L169" target="_blank" rel="noopener" title="toml.TAG_INLINE_SCALAR on GitHub">pkg/toml/parse/doc.blood ↗</a></div>

```blood sig
const toml.TAG_INLINE_SCALAR: u64
```

Inline scalar packed directly in `Field` (only used in `.Keep` mode):
`end_tag >> 3` holds `INLINE_*`, `payload` holds the raw bits for int/float.

<div class="ref-item" id="toml-TAG_INT_PFX"><a class="ref-name" href="#toml-TAG_INT_PFX">toml.TAG_INT_PFX</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/doc.blood#L267" target="_blank" rel="noopener" title="toml.TAG_INT_PFX on GitHub">pkg/toml/parse/doc.blood ↗</a></div>

```blood sig
const toml.TAG_INT_PFX: [u8]
```

<div class="ref-item" id="toml-TAG_MASK"><a class="ref-name" href="#toml-TAG_MASK">toml.TAG_MASK</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/doc.blood#L170" target="_blank" rel="noopener" title="toml.TAG_MASK on GitHub">pkg/toml/parse/doc.blood ↗</a></div>

```blood sig
const toml.TAG_MASK: u64
```

<div class="ref-item" id="toml-TAG_SEALED_COMPOSITE"><a class="ref-name" href="#toml-TAG_SEALED_COMPOSITE">toml.TAG_SEALED_COMPOSITE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/doc.blood#L159" target="_blank" rel="noopener" title="toml.TAG_SEALED_COMPOSITE on GitHub">pkg/toml/parse/doc.blood ↗</a></div>

```blood sig
const toml.TAG_SEALED_COMPOSITE: u64
```

<div class="ref-item" id="toml-TAG_SEALED_SCALAR"><a class="ref-name" href="#toml-TAG_SEALED_SCALAR">toml.TAG_SEALED_SCALAR</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/doc.blood#L158" target="_blank" rel="noopener" title="toml.TAG_SEALED_SCALAR on GitHub">pkg/toml/parse/doc.blood ↗</a></div>

```blood sig
const toml.TAG_SEALED_SCALAR: u64
```

<div class="ref-item" id="toml-TAG_SPAN_STR"><a class="ref-name" href="#toml-TAG_SPAN_STR">toml.TAG_SPAN_STR</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/doc.blood#L166" target="_blank" rel="noopener" title="toml.TAG_SPAN_STR on GitHub">pkg/toml/parse/doc.blood ↗</a></div>

```blood sig
const toml.TAG_SPAN_STR: u64
```

Unescaped source string span (only used in `.Keep` mode where `body` is unused):
`payload = start`, `end_tag >> 3 = end`.

<div class="ref-item" id="toml-TAG_STR_PFX"><a class="ref-name" href="#toml-TAG_STR_PFX">toml.TAG_STR_PFX</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/doc.blood#L266" target="_blank" rel="noopener" title="toml.TAG_STR_PFX on GitHub">pkg/toml/parse/doc.blood ↗</a></div>

```blood sig
const toml.TAG_STR_PFX: [u8]
```

<div class="ref-item" id="toml-TAG_TABLE"><a class="ref-name" href="#toml-TAG_TABLE">toml.TAG_TABLE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/doc.blood#L160" target="_blank" rel="noopener" title="toml.TAG_TABLE on GitHub">pkg/toml/parse/doc.blood ↗</a></div>

```blood sig
const toml.TAG_TABLE: u64
```

<div class="ref-item" id="toml-TAG_TRUE"><a class="ref-name" href="#toml-TAG_TRUE">toml.TAG_TRUE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/doc.blood#L269" target="_blank" rel="noopener" title="toml.TAG_TRUE on GitHub">pkg/toml/parse/doc.blood ↗</a></div>

```blood sig
const toml.TAG_TRUE: [u8]
```


## Trait implementations

<p class="ref-impls"><code id="toml-Eq_for_AddrPart">std.Eq for toml.AddrPart</code> <code id="toml-Eq_for_ArrayId">Eq for toml.ArrayId</code> <code id="toml-Eq_for_ArrayTrivia">Eq for toml.ArrayTrivia</code> <code id="toml-Eq_for_CommentLine">Eq for toml.CommentLine</code> <code id="toml-Eq_for_DateKind">Eq for toml.DateKind</code> <code id="toml-Eq_for_EditError">std.Eq for toml.EditError</code> <code id="toml-Eq_for_Error">std.Eq for toml.Error</code> <code id="toml-Eq_for_FmtOptions">Eq for toml.FmtOptions</code> <code id="toml-Eq_for_HeaderKind">Eq for toml.HeaderKind</code> <code id="toml-Eq_for_NodeId">Eq for toml.NodeId</code> <code id="toml-Eq_for_PathSeg">std.Eq for toml.PathSeg</code> <code id="toml-Eq_for_SelectResult">Eq for toml.SelectResult</code> <code id="toml-Eq_for_Span">Eq for toml.Span</code> <code id="toml-Eq_for_Spec">Eq for toml.Spec</code> <code id="toml-Show_for_AddrPart">std.Show for toml.AddrPart</code> <code id="toml-Show_for_EditError">std.Show for toml.EditError</code> <code id="toml-Show_for_Error">std.Show for toml.Error</code> <code id="toml-Show_for_PathSeg">std.Show for toml.PathSeg</code> <code id="toml-Show_for_Span">std.Show for toml.Span</code> <code id="toml-Show_for_Spec">std.Show for toml.Spec</code></p>


## Files

| File | Items |
|---|---|
| [pkg/toml/cst.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/cst.blood) | 24 |
| [pkg/toml/edit.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/edit.blood) | 11 |
| [pkg/toml/fmt.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/fmt.blood) | 4 |
| [pkg/toml/json.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/json.blood) | 7 |
| [pkg/toml/parse/core.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/core.blood) | 13 |
| [pkg/toml/parse/core/document.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/core/document.blood) | 2 |
| [pkg/toml/parse/doc.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/doc.blood) | 75 |
| [pkg/toml/parse/doc/tree.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/doc/tree.blood) | 54 |
| [pkg/toml/parse/string.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/string.blood) | 12 |
| [pkg/toml/parse/value.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/value.blood) | 14 |
| [pkg/toml/parse/value/fast.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/value/fast.blood) | 14 |
| [pkg/toml/parse/value/scalar.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/parse/value/scalar.blood) | 13 |
| [pkg/toml/value.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/toml/value.blood) | 22 |
