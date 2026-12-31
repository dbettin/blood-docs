---
title: pdf
description: Reads, splits and merges PDFs, and extracts raw text. 65 public items.
---

```sh
blood pkg add pdf
```

This page has the README from [pkg/pdf](https://github.com/anomalyco/blood/tree/v0.0.29/pkg/pdf) at v0.0.29, then [every public item](#api). The README's code samples are upstream's and weren't compiled for this site.

Foundational pure-Blood PDF 1.4–1.7 library for lexing, parsing, structural validation, document info, page box sizing, bounded outline reads, bounded raw text extraction, and page split/merge serialization over in-memory byte slices.

**Status:** `alpha` (early / foundational subset) · `caps: []` · zero `unsafe` · zero FFI

## Quick start

```blood show
fn inspect_and_extract(data: [u8]) -> (pdf.CheckSummary, std.bytes.Bytes) fails { pdf.Error } {
    let doc = pdf.parse_doc(data)?
    let summary = pdf.check_doc(data, mut doc)?
    let pages = pdf.collect_pages(data, mut doc)?
    let text = std.bytes.Bytes.new()
    pdf.extract_all_text(data, mut doc, pages.view_of(), mut text)?
    (summary, text)
}

fn take_pages(data: [u8], spec: str) -> Vec<u8> fails { pdf.Error } {
    let doc = pdf.parse_doc(data)?
    let pages = pdf.collect_pages(data, mut doc)?
    let selected = pdf.parse_page_spec(spec, pages.len())?
    let writer = pdf.Writer.new(data.len())
    pdf.append_doc_pages(mut writer, data, mut doc, pages.view_of(), selected.view_of())?
    pdf.finish_pdf(mut writer)?
    writer.out.into_vec()
}
```

Callers own all file I/O; pass PDF bytes as `[u8]` and reuse `Writer` across multiple `append_doc_pages` calls to merge documents.

## Supported vs Missing

| Area | Status | Notes |
|---|---|---|
| Lexer | Supported | Zero-copy PDF 1.4–1.7 tokenizer; literal, hex, and name escape decoding (`std.enc.HEX_VALUES`) |
| Object model | Supported | Compact `Copy` arena (`ObjArena`) with mark/restore and byte spans |
| Parser & xref/trailer | Supported | Classic xref tables, XRef streams, `/Prev` update chains (read-only), indirect objects, and `/Type /ObjStm` |
| Stream decoding | Partial | `FlateDecode` (`/Fl`) via `std.compress.deflate` with PNG/TIFF predictors, `ASCIIHexDecode` (`/AHx`), chains up to 8 filters |
| Page tree traversal | Supported | `quick_page_count`, `collect_pages`, `collect_pages_strict`, inherited `/MediaBox`/`/CropBox`/`/Resources`/`/Rotate`, cycle guard, 1-based `parse_page_spec` |
| Document metadata, boxes & outlines | Supported | `read_info` (`/Info` text fields; PDFDocEncoding, UTF-16BE/UTF-8 BOM), `page_box` (`/CropBox` clipped to `/MediaBox` with `/MediaBox` fallback + `/Rotate`), bounded `read_outlines` (`/Dest` arrays and `/A` `GoTo`; named destinations unresolved; resolved-object cycle keys and `(obj_num, gen)` page matching) |
| Structural check | Supported | `check_doc` returns version, page, object, stream, and compressed-object counts with typed `Error` variants |
| Raw text extraction | Partial | `BT`/`ET`, `Tj`/`TJ`/`'`/`"`, `Td`/`TD`/`T*`/`Tm` with cumulative decode/output budgets (ASCII single-byte text; `pdftotext -raw` style) |
| Page split & merge serialization | Supported | Single-pass PDF 1.7 writer (`Writer`) with dense reference renumbering, `/ObjStm` unpacking, inherited attribute materialization, and cross-page link pruning |
| Page rendering / rasterization | Missing | No graphics state interpreter, vector rasterizer, or image output |
| Encryption, passwords & signatures | Missing | Documents with `/Encrypt` fail with `Error.Unsupported`; no digital signature verification or signing |
| AcroForm & annotations editing | Missing | No form-field or annotation creation/modification APIs |
| Writing incremental updates | Missing | Reading `/Prev` xref chains is supported; writing always emits a fresh PDF 1.7 with a classic xref table |
| Full ToUnicode / CJK / subset font decoding | Missing | No CMap, `/ToUnicode`, CIDFont, or custom glyph-encoding translation |
| PDF/A validation | Missing | No PDF/A, PDF/X, or PDF/UA conformance checks |
| Streaming I/O | Missing | Operates strictly on full in-memory byte slices (`caps: []`) |
| Other stream filters | Missing | `LZWDecode`, `ASCII85Decode`, `RunLengthDecode`, `DCTDecode`, `CCITTFaxDecode`, `JBIG2Decode`, `JPXDecode`, and `Crypt` fail with `Error.Unsupported` |

Both text extraction functions return `Error.Unsupported` when `Tf` or a graphics state (`gs`) selects a Type0, Type3, embedded or `/ToUnicode` font, even if no text follows. Unused font resources are ignored. Other fonts retain raw byte output (including bytes above 0x7F); missing font resources do not trigger decoding. On error, the output may contain earlier text.

Inline images are skipped by scanning for a whitespace-delimited `EI`. If that byte sequence occurs inside the image data, extraction can miss later operators, including font changes.

## Built-in safety limits

Font lookups charge `max(1, len)` entries per dictionary search (1 for empty or non-dictionary objects) plus 1 per indirect-reference hop (including cached and dangling references), up to a combined budget of 16,777,216 charged entries and hops per extraction, and equal-length compared key bytes are capped separately at 67,108,864 bytes (64 MiB) per extraction. Other default bounds live in `obj.blood`:

- `MAX_FILE_SIZE` (512 MiB), `MAX_PREALLOC` (16 MiB), `MAX_PAGES` (1,000,000), `MAX_OUTLINE_ITEMS` (4,096)
- `MAX_XREF_SIZE` (2,000,000), `MAX_XREF_CHAIN` (128)
- `MAX_DEPTH` (64), `MAX_PAREN_DEPTH` (256)
- `MAX_OBJSTM_SIZE` (64 MiB), `MAX_OBJSTM_N` (500,000), `MAX_TOTAL_OBJSTM_SLOTS` (2,000,000 cumulative)
- `MAX_STREAM_DECODE` (128 MiB), `MAX_DEFLATE_BLOCKS` (1,000,000)
- `MAX_DOC_TEXT_DECODE` (256 MiB cumulative), `MAX_DOC_TEXT_OUTPUT` (256 MiB cumulative); overridable via `extract_all_text_with_limits`
- `read_info` and `read_outlines` cap cumulative decoded UTF-8 text at 2 MiB and budget dictionary searches/hops (16,777,216 entries/hops and 67,108,864 compared key bytes cumulative per call), failing `Error.LimitExceeded`
- Text extraction caps live content-stream and `TJ` operands at 1,048,576 each, independently of output size
- Object arenas cap objects and array/dict storage at 4,000,000 entries; one array or dictionary caps at 1,048,576 elements

When splitting or merging, `append_doc_pages` pre-marks unselected pages, interior `/Pages` nodes, and the source `/Catalog` with a skip sentinel so cross-page references (such as `/Annots` `/Dest`) rewrite to `null` instead of pulling unselected pages into the output.

## API

Generated with `blood map` and `blood show` from blood 0.0.29. Parameters borrow unless the signature says `mut` or `move`.

<div class="ref-start"></div>

## Structs

<div class="ref-item" id="pdf-ArenaMark"><a class="ref-name" href="#pdf-ArenaMark">pdf.ArenaMark</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pdf/obj.blood#L127" target="_blank" rel="noopener" title="pdf.ArenaMark on GitHub">pkg/pdf/obj.blood ↗</a></div>

```blood sig
pub struct pdf.ArenaMark { objs: u64, items: u64, entries: u64, pool: u64 }
```

<div class="ref-item" id="pdf-ByteSpan"><a class="ref-name" href="#pdf-ByteSpan">pdf.ByteSpan</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pdf/obj.blood#L74" target="_blank" rel="noopener" title="pdf.ByteSpan on GitHub">pkg/pdf/obj.blood ↗</a></div>

```blood sig
pub struct pdf.ByteSpan { src: SpanSrc, start: u64, len: u64 }
```

<div class="ref-item" id="pdf-CheckSummary"><a class="ref-name" href="#pdf-CheckSummary">pdf.CheckSummary</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pdf/parse.blood#L816" target="_blank" rel="noopener" title="pdf.CheckSummary on GitHub">pkg/pdf/parse.blood ↗</a></div>

```blood sig
pub struct pdf.CheckSummary { version: Version, pages: u64, objects: u64, streams: u64, compressed_objects: u64 }
```

<div class="ref-item" id="pdf-DictEntry"><a class="ref-name" href="#pdf-DictEntry">pdf.DictEntry</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pdf/obj.blood#L87" target="_blank" rel="noopener" title="pdf.DictEntry on GitHub">pkg/pdf/obj.blood ↗</a></div>

```blood sig
pub struct pdf.DictEntry { key: ByteSpan, val: ObjId }
```

<div class="ref-item" id="pdf-Doc"><a class="ref-name" href="#pdf-Doc">pdf.Doc</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pdf/parse.blood#L48" target="_blank" rel="noopener" title="pdf.Doc on GitHub">pkg/pdf/parse.blood ↗</a></div>

```blood sig
pub struct pdf.Doc { version: Version, file_size: u64, root_ref: std.Option<(u32, u16)>, info_ref: std.Option<(u32, u16)>, declared_size: u64, xref_count: u64, has_xref_stream: bool, arena: ObjArena, objstm_pool: std.bytes.Bytes, .. }
```

<div class="ref-item" id="pdf-Info"><a class="ref-name" href="#pdf-Info">pdf.Info</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pdf/meta.blood#L7" target="_blank" rel="noopener" title="pdf.Info on GitHub">pkg/pdf/meta.blood ↗</a></div>

```blood sig
pub struct pdf.Info { title: std.Option<str>, author: std.Option<str>, subject: std.Option<str>, creator: std.Option<str>, producer: std.Option<str> }
```

Standard `/Info` text fields decoded to UTF-8; missing entries are `.None`.

<div class="ref-item" id="pdf-Lexer"><a class="ref-name" href="#pdf-Lexer">pdf.Lexer</a><a class="ref-of" href="#of-pdf-Lexer">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pdf/lexer.blood#L35" target="_blank" rel="noopener" title="pdf.Lexer on GitHub">pkg/pdf/lexer.blood ↗</a></div>

```blood sig
pub struct pdf.Lexer
```

<div class="ref-members" id="of-pdf-Lexer">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="pdf-Lexer-new" data-of="pdf.Lexer"><a class="ref-name" href="#pdf-Lexer-new">pdf.Lexer.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pdf/lexer.blood#L40" target="_blank" rel="noopener" title="pdf.Lexer.new on GitHub">pkg/pdf/lexer.blood ↗</a></div>

```blood sig
pub fn pdf.Lexer.new(start: u64, end: u64) -> Lexer
```

</div>

<div class="ref-item" id="pdf-ObjArena"><a class="ref-name" href="#pdf-ObjArena">pdf.ObjArena</a><a class="ref-of" href="#of-pdf-ObjArena">4 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pdf/obj.blood#L106" target="_blank" rel="noopener" title="pdf.ObjArena on GitHub">pkg/pdf/obj.blood ↗</a></div>

```blood sig
pub struct pdf.ObjArena
```

<div class="ref-members" id="of-pdf-ObjArena">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="pdf-ObjArena-entries" data-of="pdf.ObjArena"><a class="ref-name" href="#pdf-ObjArena-entries">pdf.ObjArena.entries</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pdf/obj.blood#L182" target="_blank" rel="noopener" title="pdf.ObjArena.entries on GitHub">pkg/pdf/obj.blood ↗</a></div>

```blood sig
pub fn pdf.ObjArena.entries(a: ObjArena) -> [DictEntry] from { a }
```

Read-only view of dictionary entries indexed by `Obj.Dict { start, len }`.

<div class="ref-item" id="pdf-ObjArena-items" data-of="pdf.ObjArena"><a class="ref-name" href="#pdf-ObjArena-items">pdf.ObjArena.items</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pdf/obj.blood#L176" target="_blank" rel="noopener" title="pdf.ObjArena.items on GitHub">pkg/pdf/obj.blood ↗</a></div>

```blood sig
pub fn pdf.ObjArena.items(a: ObjArena) -> [ObjId] from { a }
```

Read-only view of array element ids indexed by `Obj.Array { start, len }`.

<div class="ref-item" id="pdf-ObjArena-new" data-of="pdf.ObjArena"><a class="ref-name" href="#pdf-ObjArena-new">pdf.ObjArena.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pdf/obj.blood#L115" target="_blank" rel="noopener" title="pdf.ObjArena.new on GitHub">pkg/pdf/obj.blood ↗</a></div>

```blood sig
pub fn pdf.ObjArena.new() -> ObjArena
```

<div class="ref-item" id="pdf-ObjArena-pool" data-of="pdf.ObjArena"><a class="ref-name" href="#pdf-ObjArena-pool">pdf.ObjArena.pool</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pdf/obj.blood#L170" target="_blank" rel="noopener" title="pdf.ObjArena.pool on GitHub">pkg/pdf/obj.blood ↗</a></div>

```blood sig
pub fn pdf.ObjArena.pool(a: ObjArena) -> [u8] from { a }
```

Read-only view of decoded object bytes referenced by `SpanSrc.Pool` spans.

</div>

<div class="ref-item" id="pdf-ObjId"><a class="ref-name" href="#pdf-ObjId">pdf.ObjId</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pdf/obj.blood#L82" target="_blank" rel="noopener" title="pdf.ObjId on GitHub">pkg/pdf/obj.blood ↗</a></div>

```blood sig
pub struct pdf.ObjId
```

<div class="ref-item" id="pdf-OutlineItem"><a class="ref-name" href="#pdf-OutlineItem">pdf.OutlineItem</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pdf/meta.blood#L28" target="_blank" rel="noopener" title="pdf.OutlineItem on GitHub">pkg/pdf/meta.blood ↗</a></div>

```blood sig
pub struct pdf.OutlineItem { title: str, depth: u64, page: std.Option<u64> }
```

One `/Outlines` bookmark entry in pre-order.
`depth` is 0-based (top-level items are 0); `page` is the 0-based index into the
`pages` slice passed to `read_outlines` (`/Dest` arrays and `/A` `GoTo` actions only).

<div class="ref-item" id="pdf-PageBox"><a class="ref-name" href="#pdf-PageBox">pdf.PageBox</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pdf/meta.blood#L18" target="_blank" rel="noopener" title="pdf.PageBox on GitHub">pkg/pdf/meta.blood ↗</a></div>

```blood sig
pub struct pdf.PageBox { width: f64, height: f64, rotate: i64 }
```

Oriented page dimensions in PDF points plus normalized `/Rotate` (`0..=359`).
`width` and `height` are swapped when `rotate` is `90` or `270`.

<div class="ref-item" id="pdf-PageInfo"><a class="ref-name" href="#pdf-PageInfo">pdf.PageInfo</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pdf/pages.blood#L6" target="_blank" rel="noopener" title="pdf.PageInfo on GitHub">pkg/pdf/pages.blood ↗</a></div>

```blood sig
pub struct pdf.PageInfo { obj_num: u32, gen: u16, has_mediabox: bool, has_cropbox: bool, has_resources: bool, has_rotate: bool, inh_mediabox: std.Option<ObjId>, inh_cropbox: std.Option<ObjId>, inh_resources: std.Option<ObjId>, inh_rotate: std.Option<i64> }
```

<div class="ref-item" id="pdf-Version"><a class="ref-name" href="#pdf-Version">pdf.Version</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pdf/parse.blood#L8" target="_blank" rel="noopener" title="pdf.Version on GitHub">pkg/pdf/parse.blood ↗</a></div>

```blood sig
pub struct pdf.Version { major: u8, minor: u8 }
```

<div class="ref-item" id="pdf-Writer"><a class="ref-name" href="#pdf-Writer">pdf.Writer</a><a class="ref-of" href="#of-pdf-Writer">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pdf/write.blood#L38" target="_blank" rel="noopener" title="pdf.Writer on GitHub">pkg/pdf/write.blood ↗</a></div>

```blood sig
pub struct pdf.Writer { out: std.bytes.Bytes, .. }
```

<div class="ref-members" id="of-pdf-Writer">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="pdf-Writer-new" data-of="pdf.Writer"><a class="ref-name" href="#pdf-Writer-new">pdf.Writer.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pdf/write.blood#L52" target="_blank" rel="noopener" title="pdf.Writer.new on GitHub">pkg/pdf/write.blood ↗</a></div>

```blood sig
pub fn pdf.Writer.new(estimated_bytes: u64) -> Writer
```

</div>


## Enums

<div class="ref-item" id="pdf-Error"><a class="ref-name" href="#pdf-Error">pdf.Error</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pdf/obj.blood#L26" target="_blank" rel="noopener" title="pdf.Error on GitHub">pkg/pdf/obj.blood ↗</a></div>

```blood sig
pub enum pdf.Error { InvalidHeader, MissingStartXref, InvalidXref { at: u64 }, InvalidTrailer, InvalidObject { obj_num: u64, at: u64 }, InvalidStream { obj_num: u64 }, UnexpectedEof { at: u64 }, DepthLimitExceeded, CycleDetected { obj_num: u64 }, ObjectNotFound { obj_num: u64 }, BadDecompress { msg: str }, Unsupported { what: str }, InvalidPageTree { msg: str }, InvalidPageRange { msg: str }, LimitExceeded { what: str }, Syntax { at: u64, msg: str } }
```

<div class="ref-item" id="pdf-Obj"><a class="ref-name" href="#pdf-Obj">pdf.Obj</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pdf/obj.blood#L93" target="_blank" rel="noopener" title="pdf.Obj on GitHub">pkg/pdf/obj.blood ↗</a></div>

```blood sig
pub enum pdf.Obj { Null, Bool (bool), Int (i64), Real (ByteSpan), Str (ByteSpan), Name (ByteSpan), Array { start: u32, len: u32 }, Dict { start: u32, len: u32 }, Ref { num: u32, gen: u16 }, Stream { dict: ObjId, data_src: SpanSrc, data_start: u64, data_len: u64 } }
```

<div class="ref-item" id="pdf-SpanSrc"><a class="ref-name" href="#pdf-SpanSrc">pdf.SpanSrc</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pdf/obj.blood#L67" target="_blank" rel="noopener" title="pdf.SpanSrc on GitHub">pkg/pdf/obj.blood ↗</a></div>

```blood sig
pub enum pdf.SpanSrc { Main, Pool, ObjStm }
```


## Functions

<div class="ref-item" id="pdf-append_doc_pages"><a class="ref-name" href="#pdf-append_doc_pages">pdf.append_doc_pages</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pdf/write.blood#L116" target="_blank" rel="noopener" title="pdf.append_doc_pages on GitHub">pkg/pdf/write.blood ↗</a></div>

```blood sig
pub fn pdf.append_doc_pages(mut w: Writer, data: [u8], mut doc: Doc, pages: [PageInfo], selected: [u64]) fails { Error }
```

<div class="ref-item" id="pdf-arena_get"><a class="ref-name" href="#pdf-arena_get">pdf.arena_get</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pdf/obj.blood#L162" target="_blank" rel="noopener" title="pdf.arena_get on GitHub">pkg/pdf/obj.blood ↗</a></div>

```blood sig
pub fn pdf.arena_get(a: ObjArena, id: ObjId) -> Obj
```

<div class="ref-item" id="pdf-arena_mark"><a class="ref-name" href="#pdf-arena_mark">pdf.arena_mark</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pdf/obj.blood#L134" target="_blank" rel="noopener" title="pdf.arena_mark on GitHub">pkg/pdf/obj.blood ↗</a></div>

```blood sig
pub fn pdf.arena_mark(a: ObjArena) -> ArenaMark
```

<div class="ref-item" id="pdf-arena_push"><a class="ref-name" href="#pdf-arena_push">pdf.arena_push</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pdf/obj.blood#L151" target="_blank" rel="noopener" title="pdf.arena_push on GitHub">pkg/pdf/obj.blood ↗</a></div>

```blood sig
pub fn pdf.arena_push(mut a: ObjArena, obj: Obj) -> ObjId fails { Error }
```

<div class="ref-item" id="pdf-arena_restore"><a class="ref-name" href="#pdf-arena_restore">pdf.arena_restore</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pdf/obj.blood#L143" target="_blank" rel="noopener" title="pdf.arena_restore on GitHub">pkg/pdf/obj.blood ↗</a></div>

```blood sig
pub fn pdf.arena_restore(mut a: ObjArena, m: ArenaMark)
```

<div class="ref-item" id="pdf-check_doc"><a class="ref-name" href="#pdf-check_doc">pdf.check_doc</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pdf/parse.blood#L839" target="_blank" rel="noopener" title="pdf.check_doc on GitHub">pkg/pdf/parse.blood ↗</a></div>

```blood sig
pub fn pdf.check_doc(data: [u8], mut doc: Doc) -> CheckSummary fails { Error }
```

<div class="ref-item" id="pdf-collect_pages"><a class="ref-name" href="#pdf-collect_pages">pdf.collect_pages</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pdf/pages.blood#L78" target="_blank" rel="noopener" title="pdf.collect_pages on GitHub">pkg/pdf/pages.blood ↗</a></div>

```blood sig
pub fn pdf.collect_pages(data: [u8], mut doc: Doc) -> Vec<PageInfo> fails { Error }
```

<div class="ref-item" id="pdf-collect_pages_strict"><a class="ref-name" href="#pdf-collect_pages_strict">pdf.collect_pages_strict</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pdf/pages.blood#L82" target="_blank" rel="noopener" title="pdf.collect_pages_strict on GitHub">pkg/pdf/pages.blood ↗</a></div>

```blood sig
pub fn pdf.collect_pages_strict(data: [u8], mut doc: Doc) -> Vec<PageInfo> fails { Error }
```

<div class="ref-item" id="pdf-decode_stream_with_dict"><a class="ref-name" href="#pdf-decode_stream_with_dict">pdf.decode_stream_with_dict</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pdf/parse/filters.blood#L107" target="_blank" rel="noopener" title="pdf.decode_stream_with_dict on GitHub">pkg/pdf/parse/filters.blood ↗</a></div>

```blood sig
pub fn pdf.decode_stream_with_dict(main: [u8], arena: ObjArena, objstm: [u8], dict_id: ObjId, raw: [u8], limit: u64) -> Vec<u8> fails { Error }
```

<div class="ref-item" id="pdf-dict_get"><a class="ref-name" href="#pdf-dict_get">pdf.dict_get</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pdf/obj.blood#L299" target="_blank" rel="noopener" title="pdf.dict_get on GitHub">pkg/pdf/obj.blood ↗</a></div>

```blood sig
pub fn pdf.dict_get(main: [u8], a: ObjArena, objstm: [u8], dict_id: ObjId, key_lit: [u8]) -> Option<ObjId>
```

<div class="ref-item" id="pdf-extract_all_text"><a class="ref-name" href="#pdf-extract_all_text">pdf.extract_all_text</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pdf/text.blood#L76" target="_blank" rel="noopener" title="pdf.extract_all_text on GitHub">pkg/pdf/text.blood ↗</a></div>

```blood sig
pub fn pdf.extract_all_text(data: [u8], mut doc: Doc, pages: [PageInfo], mut out: std.bytes.Bytes) fails { Error }
```

<div class="ref-item" id="pdf-extract_all_text_with_limits"><a class="ref-name" href="#pdf-extract_all_text_with_limits">pdf.extract_all_text_with_limits</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pdf/text.blood#L85" target="_blank" rel="noopener" title="pdf.extract_all_text_with_limits on GitHub">pkg/pdf/text.blood ↗</a></div>

```blood sig
pub fn pdf.extract_all_text_with_limits(data: [u8], mut doc: Doc, pages: [PageInfo], mut out: std.bytes.Bytes, max_decode: u64, max_out: u64) fails { Error }
```

<div class="ref-item" id="pdf-finish_pdf"><a class="ref-name" href="#pdf-finish_pdf">pdf.finish_pdf</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pdf/write.blood#L701" target="_blank" rel="noopener" title="pdf.finish_pdf on GitHub">pkg/pdf/write.blood ↗</a></div>

```blood sig
pub fn pdf.finish_pdf(mut w: Writer) fails { Error }
```

<div class="ref-item" id="pdf-format_pdf_error"><a class="ref-name" href="#pdf-format_pdf_error">pdf.format_pdf_error</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pdf/obj.blood#L45" target="_blank" rel="noopener" title="pdf.format_pdf_error on GitHub">pkg/pdf/obj.blood ↗</a></div>

```blood sig
pub fn pdf.format_pdf_error(e: Error) -> str
```

<div class="ref-item" id="pdf-get_obj"><a class="ref-name" href="#pdf-get_obj">pdf.get_obj</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pdf/parse.blood#L515" target="_blank" rel="noopener" title="pdf.get_obj on GitHub">pkg/pdf/parse.blood ↗</a></div>

```blood sig
pub fn pdf.get_obj(data: [u8], mut doc: Doc, obj_num: u32) -> ObjId fails { Error }
```

<div class="ref-item" id="pdf-obj_is_name"><a class="ref-name" href="#pdf-obj_is_name">pdf.obj_is_name</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pdf/obj.blood#L317" target="_blank" rel="noopener" title="pdf.obj_is_name on GitHub">pkg/pdf/obj.blood ↗</a></div>

```blood sig
pub fn pdf.obj_is_name(main: [u8], a: ObjArena, objstm: [u8], id: ObjId, lit: [u8]) -> bool
```

<div class="ref-item" id="pdf-page_box"><a class="ref-name" href="#pdf-page_box">pdf.page_box</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pdf/meta.blood#L115" target="_blank" rel="noopener" title="pdf.page_box on GitHub">pkg/pdf/meta.blood ↗</a></div>

```blood sig
pub fn pdf.page_box(data: [u8], mut doc: Doc, page: PageInfo) -> Option<PageBox> fails { Error }
```

Computes the oriented page box for `page` (from `collect_pages`): prefers inherited
`/CropBox` clipped to inherited `/MediaBox`, falling back to `/MediaBox` when `/CropBox`
is absent, invalid, or intersects it with non-positive or degenerate dimensions. Resolves
indirect arrays, normalizes reversed corners before intersecting, rejects
non-finite/non-positive dimensions, and swaps width/height for normalized `/Rotate` 90 or
270. Returns `.None` when no valid box exists.

<div class="ref-item" id="pdf-parse_doc"><a class="ref-name" href="#pdf-parse_doc">pdf.parse_doc</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pdf/parse.blood#L118" target="_blank" rel="noopener" title="pdf.parse_doc on GitHub">pkg/pdf/parse.blood ↗</a></div>

```blood sig
pub fn pdf.parse_doc(data: [u8]) -> Doc fails { Error }
```

<div class="ref-item" id="pdf-parse_page_spec"><a class="ref-name" href="#pdf-parse_page_spec">pdf.parse_page_spec</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pdf/pages.blood#L268" target="_blank" rel="noopener" title="pdf.parse_page_spec on GitHub">pkg/pdf/pages.blood ↗</a></div>

```blood sig
pub fn pdf.parse_page_spec(spec: str, total_pages: u64) -> Vec<u64> fails { Error }
```

Parses a 1-based page specification like `1-50`, `1,3,5-10`, `5-`, or `1-z`
into 0-based page indices.

<div class="ref-item" id="pdf-parse_value"><a class="ref-name" href="#pdf-parse_value">pdf.parse_value</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pdf/parse.blood#L315" target="_blank" rel="noopener" title="pdf.parse_value on GitHub">pkg/pdf/parse.blood ↗</a></div>

```blood sig
pub fn pdf.parse_value(main: [u8], objstm: [u8], src_kind: SpanSrc, mut lex: Lexer, mut arena: ObjArena, depth: u64) -> ObjId fails { Error }
```

<div class="ref-item" id="pdf-push_span"><a class="ref-name" href="#pdf-push_span">pdf.push_span</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pdf/obj.blood#L204" target="_blank" rel="noopener" title="pdf.push_span on GitHub">pkg/pdf/obj.blood ↗</a></div>

```blood sig
pub fn pdf.push_span(mut out: std.bytes.Bytes, main: [u8], pool: [u8], objstm: [u8], s: ByteSpan)
```

<div class="ref-item" id="pdf-quick_page_count"><a class="ref-name" href="#pdf-quick_page_count">pdf.quick_page_count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pdf/pages.blood#L27" target="_blank" rel="noopener" title="pdf.quick_page_count on GitHub">pkg/pdf/pages.blood ↗</a></div>

```blood sig
pub fn pdf.quick_page_count(data: [u8], mut doc: Doc) -> u64 fails { Error }
```

<div class="ref-item" id="pdf-read_info"><a class="ref-name" href="#pdf-read_info">pdf.read_info</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pdf/meta.blood#L81" target="_blank" rel="noopener" title="pdf.read_info on GitHub">pkg/pdf/meta.blood ↗</a></div>

```blood sig
pub fn pdf.read_info(data: [u8], mut doc: Doc) -> Info fails { Error }
```

Reads `/Info` text fields (`Title`, `Author`, `Subject`, `Creator`, `Producer`) from
`doc.info_ref`. Literal and hex strings decode UTF-16BE and UTF-8 byte-order marks,
otherwise PDFDocEncoding; invalid UTF-16 units become U+FFFD. Missing `/Info` or fields
return `.None`. Cumulative decoded UTF-8 text is capped at 2 MiB and dictionary scans and
indirect-reference hops share a per-call budget, failing `.LimitExceeded` before decoding
past either bound.

<div class="ref-item" id="pdf-read_outlines"><a class="ref-name" href="#pdf-read_outlines">pdf.read_outlines</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pdf/meta.blood#L153" target="_blank" rel="noopener" title="pdf.read_outlines on GitHub">pkg/pdf/meta.blood ↗</a></div>

```blood sig
pub fn pdf.read_outlines(data: [u8], mut doc: Doc, pages: [PageInfo]) -> Vec<OutlineItem> fails { Error }
```

Reads the catalog `/Outlines` bookmark tree in pre-order, returning 0-based `depth`
(top-level items are 0) and 0-based page index resolved against `pages`.
Resolves direct or indirect `/Dest` arrays and `/A` `<< /S /GoTo /D ... >>` actions,
matching destination page references by `(obj_num, gen)` against active xref generations;
named destinations (a name or string instead of a destination array) are not resolved and
yield `page: .None`. Traversal resolves indirect references before cycle checks keyed by
resolved object identity, seeds the catalog and `/Outlines` roots, skips non-dictionary
targets, and fails with `CycleDetected` on `/First` or `/Next` cycles,
`DepthLimitExceeded` past `MAX_DEPTH`, and `LimitExceeded` past `MAX_OUTLINE_ITEMS`,
cumulative decoded title text, or dictionary search/hop budgets.

<div class="ref-item" id="pdf-resolve_obj"><a class="ref-name" href="#pdf-resolve_obj">pdf.resolve_obj</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pdf/parse.blood#L631" target="_blank" rel="noopener" title="pdf.resolve_obj on GitHub">pkg/pdf/parse.blood ↗</a></div>

```blood sig
pub fn pdf.resolve_obj(data: [u8], mut doc: Doc, id: ObjId) -> ObjId fails { Error }
```

<div class="ref-item" id="pdf-span_eq"><a class="ref-name" href="#pdf-span_eq">pdf.span_eq</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pdf/obj.blood#L194" target="_blank" rel="noopener" title="pdf.span_eq on GitHub">pkg/pdf/obj.blood ↗</a></div>

```blood sig
pub fn pdf.span_eq(main: [u8], pool: [u8], objstm: [u8], s: ByteSpan, lit: [u8]) -> bool
```

<div class="ref-item" id="pdf-span_to_str_lossy"><a class="ref-name" href="#pdf-span_to_str_lossy">pdf.span_to_str_lossy</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pdf/obj.blood#L212" target="_blank" rel="noopener" title="pdf.span_to_str_lossy on GitHub">pkg/pdf/obj.blood ↗</a></div>

```blood sig
pub fn pdf.span_to_str_lossy(main: [u8], pool: [u8], objstm: [u8], s: ByteSpan) -> str
```


## Constants

<div class="ref-item" id="pdf-MAX_DEFLATE_BLOCKS"><a class="ref-name" href="#pdf-MAX_DEFLATE_BLOCKS">pdf.MAX_DEFLATE_BLOCKS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pdf/obj.blood#L19" target="_blank" rel="noopener" title="pdf.MAX_DEFLATE_BLOCKS on GitHub">pkg/pdf/obj.blood ↗</a></div>

```blood sig
pub const pdf.MAX_DEFLATE_BLOCKS: u64
```

<div class="ref-item" id="pdf-MAX_DEPTH"><a class="ref-name" href="#pdf-MAX_DEPTH">pdf.MAX_DEPTH</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pdf/obj.blood#L7" target="_blank" rel="noopener" title="pdf.MAX_DEPTH on GitHub">pkg/pdf/obj.blood ↗</a></div>

```blood sig
pub const pdf.MAX_DEPTH: u64
```

<div class="ref-item" id="pdf-MAX_DOC_TEXT_DECODE"><a class="ref-name" href="#pdf-MAX_DOC_TEXT_DECODE">pdf.MAX_DOC_TEXT_DECODE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pdf/obj.blood#L14" target="_blank" rel="noopener" title="pdf.MAX_DOC_TEXT_DECODE on GitHub">pkg/pdf/obj.blood ↗</a></div>

```blood sig
pub const pdf.MAX_DOC_TEXT_DECODE: u64
```

<div class="ref-item" id="pdf-MAX_DOC_TEXT_OUTPUT"><a class="ref-name" href="#pdf-MAX_DOC_TEXT_OUTPUT">pdf.MAX_DOC_TEXT_OUTPUT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pdf/obj.blood#L15" target="_blank" rel="noopener" title="pdf.MAX_DOC_TEXT_OUTPUT on GitHub">pkg/pdf/obj.blood ↗</a></div>

```blood sig
pub const pdf.MAX_DOC_TEXT_OUTPUT: u64
```

<div class="ref-item" id="pdf-MAX_FILE_SIZE"><a class="ref-name" href="#pdf-MAX_FILE_SIZE">pdf.MAX_FILE_SIZE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pdf/obj.blood#L4" target="_blank" rel="noopener" title="pdf.MAX_FILE_SIZE on GitHub">pkg/pdf/obj.blood ↗</a></div>

```blood sig
pub const pdf.MAX_FILE_SIZE: u64
```

<div class="ref-item" id="pdf-MAX_OBJSTM_N"><a class="ref-name" href="#pdf-MAX_OBJSTM_N">pdf.MAX_OBJSTM_N</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pdf/obj.blood#L10" target="_blank" rel="noopener" title="pdf.MAX_OBJSTM_N on GitHub">pkg/pdf/obj.blood ↗</a></div>

```blood sig
pub const pdf.MAX_OBJSTM_N: u64
```

<div class="ref-item" id="pdf-MAX_OBJSTM_SIZE"><a class="ref-name" href="#pdf-MAX_OBJSTM_SIZE">pdf.MAX_OBJSTM_SIZE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pdf/obj.blood#L9" target="_blank" rel="noopener" title="pdf.MAX_OBJSTM_SIZE on GitHub">pkg/pdf/obj.blood ↗</a></div>

```blood sig
pub const pdf.MAX_OBJSTM_SIZE: u64
```

<div class="ref-item" id="pdf-MAX_OUTLINE_ITEMS"><a class="ref-name" href="#pdf-MAX_OUTLINE_ITEMS">pdf.MAX_OUTLINE_ITEMS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pdf/obj.blood#L18" target="_blank" rel="noopener" title="pdf.MAX_OUTLINE_ITEMS on GitHub">pkg/pdf/obj.blood ↗</a></div>

```blood sig
pub const pdf.MAX_OUTLINE_ITEMS: u64
```

<div class="ref-item" id="pdf-MAX_PAGES"><a class="ref-name" href="#pdf-MAX_PAGES">pdf.MAX_PAGES</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pdf/obj.blood#L17" target="_blank" rel="noopener" title="pdf.MAX_PAGES on GitHub">pkg/pdf/obj.blood ↗</a></div>

```blood sig
pub const pdf.MAX_PAGES: u64
```

<div class="ref-item" id="pdf-MAX_PAREN_DEPTH"><a class="ref-name" href="#pdf-MAX_PAREN_DEPTH">pdf.MAX_PAREN_DEPTH</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pdf/obj.blood#L8" target="_blank" rel="noopener" title="pdf.MAX_PAREN_DEPTH on GitHub">pkg/pdf/obj.blood ↗</a></div>

```blood sig
pub const pdf.MAX_PAREN_DEPTH: u64
```

<div class="ref-item" id="pdf-MAX_PREALLOC"><a class="ref-name" href="#pdf-MAX_PREALLOC">pdf.MAX_PREALLOC</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pdf/obj.blood#L16" target="_blank" rel="noopener" title="pdf.MAX_PREALLOC on GitHub">pkg/pdf/obj.blood ↗</a></div>

```blood sig
pub const pdf.MAX_PREALLOC: u64
```

<div class="ref-item" id="pdf-MAX_STREAM_DECODE"><a class="ref-name" href="#pdf-MAX_STREAM_DECODE">pdf.MAX_STREAM_DECODE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pdf/obj.blood#L13" target="_blank" rel="noopener" title="pdf.MAX_STREAM_DECODE on GitHub">pkg/pdf/obj.blood ↗</a></div>

```blood sig
pub const pdf.MAX_STREAM_DECODE: u64
```

<div class="ref-item" id="pdf-MAX_TOTAL_OBJSTM_SLOTS"><a class="ref-name" href="#pdf-MAX_TOTAL_OBJSTM_SLOTS">pdf.MAX_TOTAL_OBJSTM_SLOTS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pdf/obj.blood#L12" target="_blank" rel="noopener" title="pdf.MAX_TOTAL_OBJSTM_SLOTS on GitHub">pkg/pdf/obj.blood ↗</a></div>

```blood sig
pub const pdf.MAX_TOTAL_OBJSTM_SLOTS: u64
```

Cumulative entries across all loaded object streams. Matches `MAX_XREF_SIZE`, the most objects a file can index.

<div class="ref-item" id="pdf-MAX_XREF_CHAIN"><a class="ref-name" href="#pdf-MAX_XREF_CHAIN">pdf.MAX_XREF_CHAIN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pdf/obj.blood#L6" target="_blank" rel="noopener" title="pdf.MAX_XREF_CHAIN on GitHub">pkg/pdf/obj.blood ↗</a></div>

```blood sig
pub const pdf.MAX_XREF_CHAIN: u64
```

<div class="ref-item" id="pdf-MAX_XREF_SIZE"><a class="ref-name" href="#pdf-MAX_XREF_SIZE">pdf.MAX_XREF_SIZE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pdf/obj.blood#L5" target="_blank" rel="noopener" title="pdf.MAX_XREF_SIZE on GitHub">pkg/pdf/obj.blood ↗</a></div>

```blood sig
pub const pdf.MAX_XREF_SIZE: u64
```


## Trait implementations

<p class="ref-impls"><code id="pdf-Eq_for_ArenaMark">Eq for pdf.ArenaMark</code> <code id="pdf-Eq_for_ByteSpan">Eq for pdf.ByteSpan</code> <code id="pdf-Eq_for_CheckSummary">Eq for pdf.CheckSummary</code> <code id="pdf-Eq_for_ContentOp">Eq for pdf.ContentOp</code> <code id="pdf-Eq_for_DictEntry">Eq for pdf.DictEntry</code> <code id="pdf-Eq_for_DictLookup">Eq for pdf.DictLookup</code> <code id="pdf-Eq_for_Error">Eq for pdf.Error</code> <code id="pdf-Eq_for_Info">Eq for pdf.Info</code> <code id="pdf-Eq_for_InheritedAttrs">Eq for pdf.InheritedAttrs</code> <code id="pdf-Eq_for_Lexer">Eq for pdf.Lexer</code> <code id="pdf-Eq_for_Obj">Eq for pdf.Obj</code> <code id="pdf-Eq_for_ObjId">Eq for pdf.ObjId</code> <code id="pdf-Eq_for_ObjStmCache">Eq for pdf.ObjStmCache</code> <code id="pdf-Eq_for_ObjStmSlot">Eq for pdf.ObjStmSlot</code> <code id="pdf-Eq_for_OutlineItem">Eq for pdf.OutlineItem</code> <code id="pdf-Eq_for_PageBox">Eq for pdf.PageBox</code> <code id="pdf-Eq_for_PageInfo">Eq for pdf.PageInfo</code> <code id="pdf-Eq_for_SpanSrc">Eq for pdf.SpanSrc</code> <code id="pdf-Eq_for_StreamLenRef">Eq for pdf.StreamLenRef</code> <code id="pdf-Eq_for_StrKind">Eq for pdf.StrKind</code> <code id="pdf-Eq_for_TjItem">Eq for pdf.TjItem</code> <code id="pdf-Eq_for_Token">Eq for pdf.Token</code> <code id="pdf-Eq_for_TokKind">Eq for pdf.TokKind</code> <code id="pdf-Eq_for_Version">Eq for pdf.Version</code> <code id="pdf-Eq_for_WorkItem">Eq for pdf.WorkItem</code> <code id="pdf-Eq_for_XrefEntry">Eq for pdf.XrefEntry</code> <code id="pdf-Eq_for_XrefKind">Eq for pdf.XrefKind</code> <code id="pdf-Hash_for_ObjId">Hash for pdf.ObjId</code> <code id="pdf-Ord_for_ObjId">Ord for pdf.ObjId</code> <code id="pdf-Show_for_ArenaMark">Show for pdf.ArenaMark</code> <code id="pdf-Show_for_ByteSpan">Show for pdf.ByteSpan</code> <code id="pdf-Show_for_CheckSummary">Show for pdf.CheckSummary</code> <code id="pdf-Show_for_ContentOp">Show for pdf.ContentOp</code> <code id="pdf-Show_for_DictEntry">Show for pdf.DictEntry</code> <code id="pdf-Show_for_DictLookup">Show for pdf.DictLookup</code> <code id="pdf-Show_for_Error">Show for pdf.Error</code> <code id="pdf-Show_for_Info">Show for pdf.Info</code> <code id="pdf-Show_for_InheritedAttrs">Show for pdf.InheritedAttrs</code> <code id="pdf-Show_for_Lexer">Show for pdf.Lexer</code> <code id="pdf-Show_for_Obj">Show for pdf.Obj</code> <code id="pdf-Show_for_ObjId">Show for pdf.ObjId</code> <code id="pdf-Show_for_ObjStmCache">Show for pdf.ObjStmCache</code> <code id="pdf-Show_for_ObjStmSlot">Show for pdf.ObjStmSlot</code> <code id="pdf-Show_for_OutlineItem">Show for pdf.OutlineItem</code> <code id="pdf-Show_for_PageBox">Show for pdf.PageBox</code> <code id="pdf-Show_for_PageInfo">Show for pdf.PageInfo</code> <code id="pdf-Show_for_SpanSrc">Show for pdf.SpanSrc</code> <code id="pdf-Show_for_StreamLenRef">Show for pdf.StreamLenRef</code> <code id="pdf-Show_for_StrKind">Show for pdf.StrKind</code> <code id="pdf-Show_for_TjItem">Show for pdf.TjItem</code> <code id="pdf-Show_for_Token">Show for pdf.Token</code> <code id="pdf-Show_for_TokKind">Show for pdf.TokKind</code> <code id="pdf-Show_for_Version">Show for pdf.Version</code> <code id="pdf-Show_for_WorkItem">Show for pdf.WorkItem</code> <code id="pdf-Show_for_XrefEntry">Show for pdf.XrefEntry</code> <code id="pdf-Show_for_XrefKind">Show for pdf.XrefKind</code></p>


## Files

| File | Items |
|---|---|
| [pkg/pdf/lexer.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pdf/lexer.blood) | 2 |
| [pkg/pdf/meta.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pdf/meta.blood) | 6 |
| [pkg/pdf/obj.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pdf/obj.blood) | 37 |
| [pkg/pdf/pages.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pdf/pages.blood) | 5 |
| [pkg/pdf/parse.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pdf/parse.blood) | 8 |
| [pkg/pdf/parse/filters.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pdf/parse/filters.blood) | 1 |
| [pkg/pdf/text.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pdf/text.blood) | 2 |
| [pkg/pdf/write.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pdf/write.blood) | 4 |
