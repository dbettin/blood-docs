---
title: gguf
description: Early. GGUF model headers, metadata and tensor tables. 74 public items.
---

```sh
blood pkg add gguf
```

This page has the README from [pkg/gguf](https://github.com/anomalyco/blood/tree/v0.0.29/pkg/gguf) at v0.0.29, then [every public item](#api). The README's code samples are upstream's and weren't compiled for this site.

Pure-Blood, zero-copy GGUF v2/v3 header, KV metadata, and tensor-table validator and reader (`namespace gguf`, `caps: []`, zero `unsafe`, zero FFI, zero dependencies). `inspect`, tensor lookup/iteration, and all KV readers except `Span.to_str`, `KvEntry.to_str`, and `get_str` allocate zero heap memory (verified with `@budget(max_heap_allocs: 0)` test wrappers in `gguf_tests.blood`).

Every read is bounds-checked and integer-overflow-safe against `u64` wraparound, nested array depth bombs, excessive counts/lengths, invalid booleans, non-power-of-two alignments, and malformed tensor descriptors. Callers pass a `[u8]` slice (full file or leading header prefix) and receive typed values or `None` instead of traps.

## Files

- `gguf.blood` — wire constants and safety limits (`MAGIC_LE`, `DEFAULT_ALIGNMENT`, `MAX_TENSORS`, `MAX_KV`, `MAX_ARRAY_DEPTH`, `MAX_ARRAY_LEN`, `MAX_STR_LEN`, `MAX_DIMS`, `MAX_GGML_TYPE`), core types (`Status`, `ValueType`, `Span`, `BlockLayout`, `Info`, `TensorInfo`), `block_layout`, `inspect`, `inspect_strict`, and zero-allocation tensor iteration/lookup (`TensorIter`, `find_tensor`, `find_tensor_bytes`, `tensor_data_span`).
- `gguf_kv.blood` — zero-allocation KV metadata streaming, lookup, and decoding (`KvEntry` with `as_*` / `to_str` decoders, `ArrayInfo`, `StrRead`, `KvIter`, `find_kv`, `find_kv_bytes`, `get_u8`, `get_i8`, `get_u16`, `get_i16`, `get_u32`, `get_i32`, `get_u64`, `get_i64`, `get_f32`, `get_f64`, `get_bool`, `get_str_span`, `get_str`, `get_array_info`, `read_str_span`, `skip_value`).
- `gguf_tests.blood` — unit, truncation, adversarial-limit, KV-decoding/iteration, tensor-lookup/iteration, zero-allocation budget, and seeded mutated-header tests.

## Notes

- `inspect(buf, file_size)` returns `Status.Ok` when the header, KV metadata, and full tensor table are valid (and fit within `file_size` when non-zero; pass `0` when inspecting a standalone header buffer without a known file size). `Status.NeedMoreBytes` indicates the prefix is valid so far and preserves `version`, `tensor_count`, `kv_count`, `kv_parsed`, `tensor_table_offset` (once all KV entries are parsed), `tensors_checked`, and any already-read `general.*` fields.
- `TensorInfo.dims` stores up to `MAX_DIMS` (4) extents with unused trailing entries (`>= n_dims`) set to `1` (matching `ggml`'s `ne[4]` convention). `TensorIter.new(info)` and `KvIter.new(info)` return empty iterators when `info.status != Status.Ok` and fuse to `None` on exhaustion or truncated/malformed input. `tensor_data_span(info, t)` computes the overflow-checked absolute payload `Span` (`info.data_offset + t.offset`, `t.byte_len`) for slicing via `Span.slice`.
- `KvIter.next` skips the previous entry's value payload lazily on the following call so stopping early on a match (as in `find_kv_bytes`) does not scan a large matched array.
- `Span.to_str`, `KvEntry.to_str`, and `get_str` validate UTF-8 via `std.text.from_utf8_slice` and return an owned `str` (or `None` on invalid UTF-8). All other readers allocate nothing; `get_str_span` / `KvEntry.as_str_span` return a byte `Span` into `buf`.
- `get_u8`, `get_u16`, `get_u32`, and `get_u64` (and matching `KvEntry.as_*`) accept the matching unsigned tag or a non-negative same-width signed tag; `get_i8`, `get_i16`, `get_i32`, and `get_i64` (and matching `KvEntry.as_*`) accept the matching signed tag or a same-width unsigned tag that fits without overflow.
- `get_array_info` validates the array header (`elem_type` and `count <= MAX_ARRAY_LEN`) in O(1) without scanning element payloads; iterate string arrays with `read_str_span` or skip values with `skip_value`.

- `inspect` permits unordered or overlapping tensor data offsets, duplicate tensor names, and nested arrays up to `MAX_ARRAY_DEPTH` (4) while remaining strictly zero-allocation. Duplicate or wrongly typed reserved `general.*` keys (`general.architecture`, `general.name`, `general.alignment`, `general.file_type`) are rejected.
- `inspect_strict(buf, file_size)` enforces the additional `ggml` `gguf.cpp` header/layout rules: rejects empty, NUL-containing, or duplicate KV keys (`Status.BadType`); rejects nested arrays including empty `Array`-of-`Array` headers (`Status.LimitExceeded`); rejects tensor names `> 63` bytes (`STRICT_MAX_TENSOR_NAME_LEN`, i.e. `GGML_MAX_NAME - 1`) or containing a NUL byte (`Status.BadTensor`); rejects duplicate tensor names (`Status.BadTensor`); requires each tensor offset to equal `align_up(prev_end, alignment)` starting from `0` (`Status.BadTensor`); and requires `file_size` (when non-zero) to include the final tensor's alignment padding without `u64` overflow (`Status.TruncatedFile`). Unlike `inspect`, it allocates temporary span `Vec`s (plus `std.slice.sort_by` scratch for large counts) proportional to parsed KV entries and tensor descriptors (nothing when counts are `0`). It does not check UTF-8 validity of non-reserved strings or future `ggml`-specific tensor semantics.

## Tests

```sh
blood check pkg/gguf/
blood test pkg/gguf/gguf_tests.blood --engine native
blood lint pkg/gguf/
```

## API

Generated with `blood map` and `blood show` from blood 0.0.29. Parameters borrow unless the signature says `mut` or `move`.

<div class="ref-start"></div>

## Structs

<div class="ref-item" id="gguf-ArrayInfo"><a class="ref-name" href="#gguf-ArrayInfo">gguf.ArrayInfo</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/gguf/gguf_kv.blood#L19" target="_blank" rel="noopener" title="gguf.ArrayInfo on GitHub">pkg/gguf/gguf_kv.blood ↗</a></div>

```blood sig
pub struct gguf.ArrayInfo { elem_type: ValueType, count: u64, data_offset: u64 }
```

Header of a GGUF `Array` KV entry. `data_offset` points to the first element in `buf`;
`data_offset <= buf.len()`, and element payloads are not eagerly scanned.

<div class="ref-item" id="gguf-BlockLayout"><a class="ref-name" href="#gguf-BlockLayout">gguf.BlockLayout</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/gguf/gguf.blood#L168" target="_blank" rel="noopener" title="gguf.BlockLayout on GitHub">pkg/gguf/gguf.blood ↗</a></div>

```blood sig
pub struct gguf.BlockLayout { elements: u64, bytes: u64 }
```

Quantization or element block geometry `(elements, bytes)` for a `ggml_type`.

<div class="ref-item" id="gguf-Info"><a class="ref-name" href="#gguf-Info">gguf.Info</a><a class="ref-of" href="#of-gguf-Info">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/gguf/gguf.blood#L175" target="_blank" rel="noopener" title="gguf.Info on GitHub">pkg/gguf/gguf.blood ↗</a></div>

```blood sig
pub struct gguf.Info { status: Status, version: u32, file_type: std.Option<u32>, tensors_checked: u32, tensor_count: u64, kv_count: u64, kv_parsed: u64, alignment: u64, tensor_table_offset: u64, header_end: u64, data_offset: u64, arch: std.Option<Span>, name: std.Option<Span> }
```

Zero-copy summary of an inspected GGUF header (`arch` and `name` index directly into `buf`).

<div class="ref-members" id="of-gguf-Info">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="gguf-Info-is_ok" data-of="gguf.Info"><a class="ref-name" href="#gguf-Info-is_ok">gguf.Info.is_ok</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/gguf/gguf.blood#L192" target="_blank" rel="noopener" title="gguf.Info.is_ok on GitHub">pkg/gguf/gguf.blood ↗</a></div>

```blood sig
pub fn gguf.Info.is_ok(info: Info) -> bool
```

True iff `info.status` is `Status.Ok`.

</div>

<div class="ref-item" id="gguf-KvEntry"><a class="ref-name" href="#gguf-KvEntry">gguf.KvEntry</a><a class="ref-of" href="#of-gguf-KvEntry">14 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/gguf/gguf_kv.blood#L10" target="_blank" rel="noopener" title="gguf.KvEntry on GitHub">pkg/gguf/gguf_kv.blood ↗</a></div>

```blood sig
pub struct gguf.KvEntry { key: Span, value_type: ValueType, value_offset: u64 }
```

Located GGUF KV metadata entry: its key byte span, decoded wire type, and starting byte
offset of the value payload in `buf`.

<div class="ref-members" id="of-gguf-KvEntry">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="gguf-KvEntry-as_array_info" data-of="gguf.KvEntry"><a class="ref-name" href="#gguf-KvEntry-as_array_info">gguf.KvEntry.as_array_info</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/gguf/gguf_kv.blood#L297" target="_blank" rel="noopener" title="gguf.KvEntry.as_array_info on GitHub">pkg/gguf/gguf_kv.blood ↗</a></div>

```blood sig
pub fn gguf.KvEntry.as_array_info(entry: KvEntry, buf: [u8]) -> Option<ArrayInfo>
```

Reads the header of an `Array` entry in O(1), returning `None` if wrong type,
truncated, unknown element type, or `count > MAX_ARRAY_LEN`.

<div class="ref-item" id="gguf-KvEntry-as_bool" data-of="gguf.KvEntry"><a class="ref-name" href="#gguf-KvEntry-as_bool">gguf.KvEntry.as_bool</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/gguf/gguf_kv.blood#L272" target="_blank" rel="noopener" title="gguf.KvEntry.as_bool on GitHub">pkg/gguf/gguf_kv.blood ↗</a></div>

```blood sig
pub fn gguf.KvEntry.as_bool(entry: KvEntry, buf: [u8]) -> Option<bool>
```

Decodes a `Bool` value from `entry` (`0` = `false`, `1` = `true`; any other byte returns `None`).

<div class="ref-item" id="gguf-KvEntry-as_f32" data-of="gguf.KvEntry"><a class="ref-name" href="#gguf-KvEntry-as_f32">gguf.KvEntry.as_f32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/gguf/gguf_kv.blood#L254" target="_blank" rel="noopener" title="gguf.KvEntry.as_f32 on GitHub">pkg/gguf/gguf_kv.blood ↗</a></div>

```blood sig
pub fn gguf.KvEntry.as_f32(entry: KvEntry, buf: [u8]) -> Option<f32>
```

Decodes a `Float32` value from `entry` as an IEEE-754 `f32` (preserving bit patterns).

<div class="ref-item" id="gguf-KvEntry-as_f64" data-of="gguf.KvEntry"><a class="ref-name" href="#gguf-KvEntry-as_f64">gguf.KvEntry.as_f64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/gguf/gguf_kv.blood#L263" target="_blank" rel="noopener" title="gguf.KvEntry.as_f64 on GitHub">pkg/gguf/gguf_kv.blood ↗</a></div>

```blood sig
pub fn gguf.KvEntry.as_f64(entry: KvEntry, buf: [u8]) -> Option<f64>
```

Decodes a `Float64` value from `entry` as an IEEE-754 `f64` (preserving bit patterns).

<div class="ref-item" id="gguf-KvEntry-as_i16" data-of="gguf.KvEntry"><a class="ref-name" href="#gguf-KvEntry-as_i16">gguf.KvEntry.as_i16</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/gguf/gguf_kv.blood#L185" target="_blank" rel="noopener" title="gguf.KvEntry.as_i16 on GitHub">pkg/gguf/gguf_kv.blood ↗</a></div>

```blood sig
pub fn gguf.KvEntry.as_i16(entry: KvEntry, buf: [u8]) -> Option<i16>
```

Decodes an `i16` value from `entry` (accepting `Int16`, or `Uint16` when `<= 0x7FFF`).

<div class="ref-item" id="gguf-KvEntry-as_i32" data-of="gguf.KvEntry"><a class="ref-name" href="#gguf-KvEntry-as_i32">gguf.KvEntry.as_i32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/gguf/gguf_kv.blood#L212" target="_blank" rel="noopener" title="gguf.KvEntry.as_i32 on GitHub">pkg/gguf/gguf_kv.blood ↗</a></div>

```blood sig
pub fn gguf.KvEntry.as_i32(entry: KvEntry, buf: [u8]) -> Option<i32>
```

Decodes an `i32` value from `entry` (accepting `Int32`, or `Uint32` when `<= 0x7FFF_FFFF`).

<div class="ref-item" id="gguf-KvEntry-as_i64" data-of="gguf.KvEntry"><a class="ref-name" href="#gguf-KvEntry-as_i64">gguf.KvEntry.as_i64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/gguf/gguf_kv.blood#L239" target="_blank" rel="noopener" title="gguf.KvEntry.as_i64 on GitHub">pkg/gguf/gguf_kv.blood ↗</a></div>

```blood sig
pub fn gguf.KvEntry.as_i64(entry: KvEntry, buf: [u8]) -> Option<i64>
```

Decodes an `i64` value from `entry` (accepting `Int64`, or `Uint64` when `<= 0x7FFF_FFFF_FFFF_FFFF`).

<div class="ref-item" id="gguf-KvEntry-as_i8" data-of="gguf.KvEntry"><a class="ref-name" href="#gguf-KvEntry-as_i8">gguf.KvEntry.as_i8</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/gguf/gguf_kv.blood#L158" target="_blank" rel="noopener" title="gguf.KvEntry.as_i8 on GitHub">pkg/gguf/gguf_kv.blood ↗</a></div>

```blood sig
pub fn gguf.KvEntry.as_i8(entry: KvEntry, buf: [u8]) -> Option<i8>
```

Decodes an `i8` value from `entry` (accepting `Int8`, or `Uint8` when `<= 0x7F`).

<div class="ref-item" id="gguf-KvEntry-as_str_span" data-of="gguf.KvEntry"><a class="ref-name" href="#gguf-KvEntry-as_str_span">gguf.KvEntry.as_str_span</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/gguf/gguf_kv.blood#L281" target="_blank" rel="noopener" title="gguf.KvEntry.as_str_span on GitHub">pkg/gguf/gguf_kv.blood ↗</a></div>

```blood sig
pub fn gguf.KvEntry.as_str_span(entry: KvEntry, buf: [u8]) -> Option<Span>
```

Returns the byte `Span` of a `String` entry without allocating or validating UTF-8.

<div class="ref-item" id="gguf-KvEntry-as_u16" data-of="gguf.KvEntry"><a class="ref-name" href="#gguf-KvEntry-as_u16">gguf.KvEntry.as_u16</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/gguf/gguf_kv.blood#L173" target="_blank" rel="noopener" title="gguf.KvEntry.as_u16 on GitHub">pkg/gguf/gguf_kv.blood ↗</a></div>

```blood sig
pub fn gguf.KvEntry.as_u16(entry: KvEntry, buf: [u8]) -> Option<u16>
```

Decodes a `u16` value from `entry` (accepting `Uint16`, or `Int16` when non-negative).

<div class="ref-item" id="gguf-KvEntry-as_u32" data-of="gguf.KvEntry"><a class="ref-name" href="#gguf-KvEntry-as_u32">gguf.KvEntry.as_u32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/gguf/gguf_kv.blood#L200" target="_blank" rel="noopener" title="gguf.KvEntry.as_u32 on GitHub">pkg/gguf/gguf_kv.blood ↗</a></div>

```blood sig
pub fn gguf.KvEntry.as_u32(entry: KvEntry, buf: [u8]) -> Option<u32>
```

Decodes a `u32` value from `entry` (accepting `Uint32`, or `Int32` when non-negative).

<div class="ref-item" id="gguf-KvEntry-as_u64" data-of="gguf.KvEntry"><a class="ref-name" href="#gguf-KvEntry-as_u64">gguf.KvEntry.as_u64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/gguf/gguf_kv.blood#L227" target="_blank" rel="noopener" title="gguf.KvEntry.as_u64 on GitHub">pkg/gguf/gguf_kv.blood ↗</a></div>

```blood sig
pub fn gguf.KvEntry.as_u64(entry: KvEntry, buf: [u8]) -> Option<u64>
```

Decodes a `u64` value from `entry` (accepting `Uint64`, or `Int64` when non-negative).

<div class="ref-item" id="gguf-KvEntry-as_u8" data-of="gguf.KvEntry"><a class="ref-name" href="#gguf-KvEntry-as_u8">gguf.KvEntry.as_u8</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/gguf/gguf_kv.blood#L146" target="_blank" rel="noopener" title="gguf.KvEntry.as_u8 on GitHub">pkg/gguf/gguf_kv.blood ↗</a></div>

```blood sig
pub fn gguf.KvEntry.as_u8(entry: KvEntry, buf: [u8]) -> Option<u8>
```

Decodes a `u8` value from `entry` (accepting `Uint8`, or `Int8` when non-negative).

<div class="ref-item" id="gguf-KvEntry-to_str" data-of="gguf.KvEntry"><a class="ref-name" href="#gguf-KvEntry-to_str">gguf.KvEntry.to_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/gguf/gguf_kv.blood#L290" target="_blank" rel="noopener" title="gguf.KvEntry.to_str on GitHub">pkg/gguf/gguf_kv.blood ↗</a></div>

```blood sig
pub fn gguf.KvEntry.to_str(entry: KvEntry, buf: [u8]) -> Option<str>
```

Reads and UTF-8-validates a `String` entry into an owned `str`.

</div>

<div class="ref-item" id="gguf-KvIter"><a class="ref-name" href="#gguf-KvIter">gguf.KvIter</a><a class="ref-of" href="#of-gguf-KvIter">3 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/gguf/gguf_kv.blood#L39" target="_blank" rel="noopener" title="gguf.KvIter on GitHub">pkg/gguf/gguf_kv.blood ↗</a></div>

```blood sig
pub struct gguf.KvIter
```

Zero-allocation forward cursor over a GGUF file's KV metadata entries.

Constructed with `KvIter.new`; each call to `KvIter.next` borrows the GGUF buffer slice
and yields the next `KvEntry` in wire order in a single `O(header)` pass. The previous
entry's value payload is skipped lazily on the next call so stopping early on a match (such as
in `find_kv_bytes`) does not scan a large matched array.

<div class="ref-members" id="of-gguf-KvIter">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="gguf-KvIter-new" data-of="gguf.KvIter"><a class="ref-name" href="#gguf-KvIter-new">gguf.KvIter.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/gguf/gguf_kv.blood#L54" target="_blank" rel="noopener" title="gguf.KvIter.new on GitHub">pkg/gguf/gguf_kv.blood ↗</a></div>

```blood sig
pub fn gguf.KvIter.new(info: Info) -> KvIter
```

Creates a `KvIter` positioned at the first KV entry (byte offset 24).

Returns an empty iterator if `info.status != Status.Ok`, `info.kv_count > MAX_KV`,
or `info.tensor_table_offset < 24`.

<div class="ref-item" id="gguf-KvIter-next" data-of="gguf.KvIter"><a class="ref-name" href="#gguf-KvIter-next">gguf.KvIter.next</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/gguf/gguf_kv.blood#L71" target="_blank" rel="noopener" title="gguf.KvIter.next on GitHub">pkg/gguf/gguf_kv.blood ↗</a></div>

```blood sig
pub fn gguf.KvIter.next(mut it: KvIter, buf: [u8]) -> Option<KvEntry>
```

Advances to and returns the next KV entry header from `buf`.

Skips the previous entry's value payload lazily before decoding the next key and value tag.
Returns `None` and fuses `it` to empty when exhausted, if the next entry header extends past
`info.tensor_table_offset`, or if `buf` is truncated or malformed before the next entry.

<div class="ref-item" id="gguf-KvIter-remaining" data-of="gguf.KvIter"><a class="ref-name" href="#gguf-KvIter-remaining">gguf.KvIter.remaining</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/gguf/gguf_kv.blood#L62" target="_blank" rel="noopener" title="gguf.KvIter.remaining on GitHub">pkg/gguf/gguf_kv.blood ↗</a></div>

```blood sig
pub fn gguf.KvIter.remaining(it: KvIter) -> u64
```

Returns how many KV entries remain unread (drops to `0` on exhaustion or error).

</div>

<div class="ref-item" id="gguf-Span"><a class="ref-name" href="#gguf-Span">gguf.Span</a><a class="ref-of" href="#of-gguf-Span">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/gguf/gguf.blood#L144" target="_blank" rel="noopener" title="gguf.Span on GitHub">pkg/gguf/gguf.blood ↗</a></div>

```blood sig
pub struct gguf.Span { offset: u64, len: u64 }
```

Half-open byte span `[offset, offset + len)` indexing into a caller-supplied GGUF buffer.

<div class="ref-members" id="of-gguf-Span">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="gguf-Span-slice" data-of="gguf.Span"><a class="ref-name" href="#gguf-Span-slice">gguf.Span.slice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/gguf/gguf.blood#L150" target="_blank" rel="noopener" title="gguf.Span.slice on GitHub">pkg/gguf/gguf.blood ↗</a></div>

```blood sig
pub fn gguf.Span.slice(sp: Span, buf: [u8]) -> Option<[u8]>
```

Borrows `buf[sp.offset .. sp.offset + sp.len]`, or returns `None` if out of bounds.

<div class="ref-item" id="gguf-Span-to_str" data-of="gguf.Span"><a class="ref-name" href="#gguf-Span-to_str">gguf.Span.to_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/gguf/gguf.blood#L158" target="_blank" rel="noopener" title="gguf.Span.to_str on GitHub">pkg/gguf/gguf.blood ↗</a></div>

```blood sig
pub fn gguf.Span.to_str(sp: Span, buf: [u8]) -> Option<str>
```

Decodes `sp` inside `buf` as an owned UTF-8 `str`, or returns `None` if out of bounds or invalid UTF-8.

</div>

<div class="ref-item" id="gguf-StrRead"><a class="ref-name" href="#gguf-StrRead">gguf.StrRead</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/gguf/gguf_kv.blood#L27" target="_blank" rel="noopener" title="gguf.StrRead on GitHub">pkg/gguf/gguf_kv.blood ↗</a></div>

```blood sig
pub struct gguf.StrRead { span: Span, next: u64 }
```

Result of reading a length-prefixed GGUF string at a byte offset.

<div class="ref-item" id="gguf-TensorInfo"><a class="ref-name" href="#gguf-TensorInfo">gguf.TensorInfo</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/gguf/gguf.blood#L203" target="_blank" rel="noopener" title="gguf.TensorInfo on GitHub">pkg/gguf/gguf.blood ↗</a></div>

```blood sig
pub struct gguf.TensorInfo { name: Span, n_dims: u32, elem_type: u32, dims: [u64; 4], offset: u64, byte_len: u64 }
```

Decoded descriptor for a single GGUF tensor (`name` indexes directly into the source buffer).

Unused trailing entries in `dims` (indices `>= n_dims.to_u64()`) are set to `1` (matching
`ggml`'s `ne[4]` convention, so the product of all 4 entries equals the tensor element count).
`offset` is relative to `Info.data_offset`, and `byte_len` is the unpadded on-disk payload
size in bytes computed from `block_layout` with overflow checks.

<div class="ref-item" id="gguf-TensorIter"><a class="ref-name" href="#gguf-TensorIter">gguf.TensorIter</a><a class="ref-of" href="#of-gguf-TensorIter">3 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/gguf/gguf.blood#L218" target="_blank" rel="noopener" title="gguf.TensorIter on GitHub">pkg/gguf/gguf.blood ↗</a></div>

```blood sig
pub struct gguf.TensorIter
```

Zero-allocation forward cursor over a GGUF file's tensor descriptors.

Constructed with `TensorIter.new`; each call to `TensorIter.next` borrows the GGUF
buffer slice and yields the next `TensorInfo`. Fuses to `None` after the final tensor
or on any truncated/malformed descriptor.

<div class="ref-members" id="of-gguf-TensorIter">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="gguf-TensorIter-new" data-of="gguf.TensorIter"><a class="ref-name" href="#gguf-TensorIter-new">gguf.TensorIter.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/gguf/gguf.blood#L892" target="_blank" rel="noopener" title="gguf.TensorIter.new on GitHub">pkg/gguf/gguf.blood ↗</a></div>

```blood sig
pub fn gguf.TensorIter.new(info: Info) -> TensorIter
```

Creates a `TensorIter` positioned at `info.tensor_table_offset`.

Returns an empty iterator if `info.status != Status.Ok` or `info` carries an invalid
alignment, tensor count, or tensor-table offset.

<div class="ref-item" id="gguf-TensorIter-next" data-of="gguf.TensorIter"><a class="ref-name" href="#gguf-TensorIter-next">gguf.TensorIter.next</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/gguf/gguf.blood#L919" target="_blank" rel="noopener" title="gguf.TensorIter.next on GitHub">pkg/gguf/gguf.blood ↗</a></div>

```blood sig
pub fn gguf.TensorIter.next(mut it: TensorIter, buf: [u8]) -> Option<TensorInfo>
```

Decodes and returns the next tensor descriptor from `buf`, advancing `it`.

Returns `None` and fuses `it` to empty when exhausted, if the next descriptor would extend past
`info.header_end`, or if `buf` is truncated or contains a malformed descriptor.

<div class="ref-item" id="gguf-TensorIter-remaining" data-of="gguf.TensorIter"><a class="ref-name" href="#gguf-TensorIter-remaining">gguf.TensorIter.remaining</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/gguf/gguf.blood#L911" target="_blank" rel="noopener" title="gguf.TensorIter.remaining on GitHub">pkg/gguf/gguf.blood ↗</a></div>

```blood sig
pub fn gguf.TensorIter.remaining(it: TensorIter) -> u64
```

Returns how many tensor descriptors remain unread (drops to `0` on exhaustion or error).

</div>


## Enums

<div class="ref-item" id="gguf-Status"><a class="ref-name" href="#gguf-Status">gguf.Status</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/gguf/gguf.blood#L48" target="_blank" rel="noopener" title="gguf.Status on GitHub">pkg/gguf/gguf.blood ↗</a></div>

```blood sig
pub enum gguf.Status { Ok, BadMagic, BadVersion, LimitExceeded, BadType, BadAlignment, BadTensor, TruncatedFile, NeedMoreBytes }
```

Outcome of validating a GGUF header and tensor table via `inspect` or `inspect_strict`.

- `Ok`: Header, KV metadata, and tensor table are valid (and fit in `file_size` when non-zero).
- `BadMagic`: Input does not begin with `"GGUF"`.
- `BadVersion`: Format version is neither 2 nor 3.
- `LimitExceeded`: A count, string length, array depth, or aligned data offset exceeded safety limits.
- `BadType`: Unknown metadata value type tag, non-boolean (`> 1`) bool byte, duplicate or mistyped reserved `general.*` key (except mistyped `general.alignment`, which returns `Status.BadAlignment`), or (in `inspect_strict`) an empty, NUL-containing, or duplicate KV key.
- `BadAlignment`: `general.alignment` is not `Uint32`, is not a power of two, or exceeds `MAX_ALIGNMENT`.
- `BadTensor`: Invalid tensor descriptor (empty/duplicate name, invalid dims/type, misaligned row or offset, non-contiguous strict offset, or overflow).
- `TruncatedFile`: Header, tensor table, aligned data section, or tensor payload extends past `file_size` or overflows `u64`.
- `NeedMoreBytes`: Prefix is valid so far, but the header or tensor table continues past `buf.len()` (when `file_size == 0` or `buf.len() < file_size`).

<div class="ref-item" id="gguf-ValueType"><a class="ref-name" href="#gguf-ValueType">gguf.ValueType</a><a class="ref-of" href="#of-gguf-ValueType">3 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/gguf/gguf.blood#L76" target="_blank" rel="noopener" title="gguf.ValueType on GitHub">pkg/gguf/gguf.blood ↗</a></div>

```blood sig
pub enum gguf.ValueType { Uint8, Int8, Uint16, Int16, Uint32, Int32, Float32, Bool, String, Array, Uint64, Int64, Float64 }
```

GGUF metadata value type tags (`enum gguf_type`).

<div class="ref-members" id="of-gguf-ValueType">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="gguf-ValueType-from_u32" data-of="gguf.ValueType"><a class="ref-name" href="#gguf-ValueType-from_u32">gguf.ValueType.from_u32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/gguf/gguf.blood#L93" target="_blank" rel="noopener" title="gguf.ValueType.from_u32 on GitHub">pkg/gguf/gguf.blood ↗</a></div>

```blood sig
pub fn gguf.ValueType.from_u32(tag: u32) -> Option<ValueType>
```

Decodes a raw little-endian `gguf_type` wire tag, or `None` for unknown tags.

<div class="ref-item" id="gguf-ValueType-scalar_size" data-of="gguf.ValueType"><a class="ref-name" href="#gguf-ValueType-scalar_size">gguf.ValueType.scalar_size</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/gguf/gguf.blood#L132" target="_blank" rel="noopener" title="gguf.ValueType.scalar_size on GitHub">pkg/gguf/gguf.blood ↗</a></div>

```blood sig
pub fn gguf.ValueType.scalar_size(ty: ValueType) -> u64
```

Fixed wire width in bytes for scalar value types, or `0` for `String` and `Array`.

<div class="ref-item" id="gguf-ValueType-to_u32" data-of="gguf.ValueType"><a class="ref-name" href="#gguf-ValueType-to_u32">gguf.ValueType.to_u32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/gguf/gguf.blood#L113" target="_blank" rel="noopener" title="gguf.ValueType.to_u32 on GitHub">pkg/gguf/gguf.blood ↗</a></div>

```blood sig
pub fn gguf.ValueType.to_u32(ty: ValueType) -> u32
```

Encodes `ty` back to its `gguf_type` wire tag (`0..=12`).

</div>


## Functions

<div class="ref-item" id="gguf-block_layout"><a class="ref-name" href="#gguf-block_layout">gguf.block_layout</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/gguf/gguf.blood#L464" target="_blank" rel="noopener" title="gguf.block_layout on GitHub">pkg/gguf/gguf.blood ↗</a></div>

```blood sig
pub fn gguf.block_layout(ggml_type: u32) -> Option<BlockLayout>
```

Returns the on-disk block geometry for `ggml_type` from `ggml.h` / `ggml-common.h`, or `None`
for retired and unknown types. Every returned layout has `elements >= 1` and `bytes >= 1`.

<div class="ref-item" id="gguf-find_kv"><a class="ref-name" href="#gguf-find_kv">gguf.find_kv</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/gguf/gguf_kv.blood#L141" target="_blank" rel="noopener" title="gguf.find_kv on GitHub">pkg/gguf/gguf_kv.blood ↗</a></div>

```blood sig
pub fn gguf.find_kv(buf: [u8], key: str) -> Option<KvEntry>
```

Locates a GGUF KV entry by exact UTF-8 key name without allocating.

<div class="ref-item" id="gguf-find_kv_bytes"><a class="ref-name" href="#gguf-find_kv_bytes">gguf.find_kv_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/gguf/gguf_kv.blood#L126" target="_blank" rel="noopener" title="gguf.find_kv_bytes on GitHub">pkg/gguf/gguf_kv.blood ↗</a></div>

```blood sig
pub fn gguf.find_kv_bytes(buf: [u8], key: [u8]) -> Option<KvEntry>
```

Locates a GGUF KV entry by exact key bytes without allocating, stopping as soon as the key
matches (without scanning a large matched array payload).

<div class="ref-item" id="gguf-find_tensor"><a class="ref-name" href="#gguf-find_tensor">gguf.find_tensor</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/gguf/gguf.blood#L959" target="_blank" rel="noopener" title="gguf.find_tensor on GitHub">pkg/gguf/gguf.blood ↗</a></div>

```blood sig
pub fn gguf.find_tensor(buf: [u8], info: Info, name: str) -> Option<TensorInfo>
```

Locates the first tensor descriptor whose exact UTF-8 name equals `name` without allocating.

<div class="ref-item" id="gguf-find_tensor_bytes"><a class="ref-name" href="#gguf-find_tensor_bytes">gguf.find_tensor_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/gguf/gguf.blood#L945" target="_blank" rel="noopener" title="gguf.find_tensor_bytes on GitHub">pkg/gguf/gguf.blood ↗</a></div>

```blood sig
pub fn gguf.find_tensor_bytes(buf: [u8], info: Info, name: [u8]) -> Option<TensorInfo>
```

Locates the first tensor descriptor whose exact name bytes equal `name` without allocating.

Returns `None` if `info.status != Status.Ok`, no tensor matches, or a truncated/malformed
descriptor is encountered before a match.

<div class="ref-item" id="gguf-get_array_info"><a class="ref-name" href="#gguf-get_array_info">gguf.get_array_info</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/gguf/gguf_kv.blood#L393" target="_blank" rel="noopener" title="gguf.get_array_info on GitHub">pkg/gguf/gguf_kv.blood ↗</a></div>

```blood sig
pub fn gguf.get_array_info(buf: [u8], key: str) -> Option<ArrayInfo>
```

Reads the header of an `Array` KV entry in O(1), returning `None` if absent, wrong type,
truncated, unknown element type, or `count > MAX_ARRAY_LEN`.

<div class="ref-item" id="gguf-get_bool"><a class="ref-name" href="#gguf-get_bool">gguf.get_bool</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/gguf/gguf_kv.blood#L374" target="_blank" rel="noopener" title="gguf.get_bool on GitHub">pkg/gguf/gguf_kv.blood ↗</a></div>

```blood sig
pub fn gguf.get_bool(buf: [u8], key: str) -> Option<bool>
```

Reads a `Bool` KV entry (`0` = `false`, `1` = `true`; any other byte returns `None`).

<div class="ref-item" id="gguf-get_f32"><a class="ref-name" href="#gguf-get_f32">gguf.get_f32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/gguf/gguf_kv.blood#L362" target="_blank" rel="noopener" title="gguf.get_f32 on GitHub">pkg/gguf/gguf_kv.blood ↗</a></div>

```blood sig
pub fn gguf.get_f32(buf: [u8], key: str) -> Option<f32>
```

Reads a `Float32` KV entry as an IEEE-754 `f32` (preserving bit patterns).

<div class="ref-item" id="gguf-get_f64"><a class="ref-name" href="#gguf-get_f64">gguf.get_f64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/gguf/gguf_kv.blood#L368" target="_blank" rel="noopener" title="gguf.get_f64 on GitHub">pkg/gguf/gguf_kv.blood ↗</a></div>

```blood sig
pub fn gguf.get_f64(buf: [u8], key: str) -> Option<f64>
```

Reads a `Float64` KV entry as an IEEE-754 `f64` (preserving bit patterns).

<div class="ref-item" id="gguf-get_i16"><a class="ref-name" href="#gguf-get_i16">gguf.get_i16</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/gguf/gguf_kv.blood#L332" target="_blank" rel="noopener" title="gguf.get_i16 on GitHub">pkg/gguf/gguf_kv.blood ↗</a></div>

```blood sig
pub fn gguf.get_i16(buf: [u8], key: str) -> Option<i16>
```

Reads an `i16` KV entry (accepting `Int16`, or `Uint16` when `<= 0x7FFF`).

<div class="ref-item" id="gguf-get_i32"><a class="ref-name" href="#gguf-get_i32">gguf.get_i32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/gguf/gguf_kv.blood#L344" target="_blank" rel="noopener" title="gguf.get_i32 on GitHub">pkg/gguf/gguf_kv.blood ↗</a></div>

```blood sig
pub fn gguf.get_i32(buf: [u8], key: str) -> Option<i32>
```

Reads an `i32` KV entry (accepting `Int32`, or `Uint32` when `<= 0x7FFF_FFFF`).

<div class="ref-item" id="gguf-get_i64"><a class="ref-name" href="#gguf-get_i64">gguf.get_i64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/gguf/gguf_kv.blood#L356" target="_blank" rel="noopener" title="gguf.get_i64 on GitHub">pkg/gguf/gguf_kv.blood ↗</a></div>

```blood sig
pub fn gguf.get_i64(buf: [u8], key: str) -> Option<i64>
```

Reads an `i64` KV entry (accepting `Int64`, or `Uint64` when `<= 0x7FFF_FFFF_FFFF_FFFF`).

<div class="ref-item" id="gguf-get_i8"><a class="ref-name" href="#gguf-get_i8">gguf.get_i8</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/gguf/gguf_kv.blood#L320" target="_blank" rel="noopener" title="gguf.get_i8 on GitHub">pkg/gguf/gguf_kv.blood ↗</a></div>

```blood sig
pub fn gguf.get_i8(buf: [u8], key: str) -> Option<i8>
```

Reads an `i8` KV entry (accepting `Int8`, or `Uint8` when `<= 0x7F`).

<div class="ref-item" id="gguf-get_str"><a class="ref-name" href="#gguf-get_str">gguf.get_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/gguf/gguf_kv.blood#L386" target="_blank" rel="noopener" title="gguf.get_str on GitHub">pkg/gguf/gguf_kv.blood ↗</a></div>

```blood sig
pub fn gguf.get_str(buf: [u8], key: str) -> Option<str>
```

Reads and UTF-8-validates a `String` KV entry into an owned `str`.

<div class="ref-item" id="gguf-get_str_span"><a class="ref-name" href="#gguf-get_str_span">gguf.get_str_span</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/gguf/gguf_kv.blood#L380" target="_blank" rel="noopener" title="gguf.get_str_span on GitHub">pkg/gguf/gguf_kv.blood ↗</a></div>

```blood sig
pub fn gguf.get_str_span(buf: [u8], key: str) -> Option<Span>
```

Returns the byte `Span` of a `String` KV entry without allocating or validating UTF-8.

<div class="ref-item" id="gguf-get_u16"><a class="ref-name" href="#gguf-get_u16">gguf.get_u16</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/gguf/gguf_kv.blood#L326" target="_blank" rel="noopener" title="gguf.get_u16 on GitHub">pkg/gguf/gguf_kv.blood ↗</a></div>

```blood sig
pub fn gguf.get_u16(buf: [u8], key: str) -> Option<u16>
```

Reads a `u16` KV entry (accepting `Uint16`, or `Int16` when non-negative).

<div class="ref-item" id="gguf-get_u32"><a class="ref-name" href="#gguf-get_u32">gguf.get_u32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/gguf/gguf_kv.blood#L338" target="_blank" rel="noopener" title="gguf.get_u32 on GitHub">pkg/gguf/gguf_kv.blood ↗</a></div>

```blood sig
pub fn gguf.get_u32(buf: [u8], key: str) -> Option<u32>
```

Reads a `u32` KV entry (accepting `Uint32`, or `Int32` when non-negative).

<div class="ref-item" id="gguf-get_u64"><a class="ref-name" href="#gguf-get_u64">gguf.get_u64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/gguf/gguf_kv.blood#L350" target="_blank" rel="noopener" title="gguf.get_u64 on GitHub">pkg/gguf/gguf_kv.blood ↗</a></div>

```blood sig
pub fn gguf.get_u64(buf: [u8], key: str) -> Option<u64>
```

Reads a `u64` KV entry (accepting `Uint64`, or `Int64` when non-negative).

<div class="ref-item" id="gguf-get_u8"><a class="ref-name" href="#gguf-get_u8">gguf.get_u8</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/gguf/gguf_kv.blood#L314" target="_blank" rel="noopener" title="gguf.get_u8 on GitHub">pkg/gguf/gguf_kv.blood ↗</a></div>

```blood sig
pub fn gguf.get_u8(buf: [u8], key: str) -> Option<u8>
```

Reads a `u8` KV entry (accepting `Uint8`, or `Int8` when non-negative).

<div class="ref-item" id="gguf-inspect"><a class="ref-name" href="#gguf-inspect">gguf.inspect</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/gguf/gguf.blood#L801" target="_blank" rel="noopener" title="gguf.inspect on GitHub">pkg/gguf/gguf.blood ↗</a></div>

```blood sig
pub fn gguf.inspect(buf: [u8], file_size: u64) -> Info
```

Validates a GGUF v2/v3 buffer (full file or leading header prefix) with zero heap allocations.

Pass `file_size = 0` when inspecting an in-memory header without a known on-disk total size.
Returns `Status.Ok` when the header, KV table, and full tensor table are verified,
`Status.NeedMoreBytes` when the prefix is valid so far and more bytes remain (`version`,
`tensor_count`, `kv_count`, `kv_parsed`, `tensor_table_offset` once KV parsing completes,
`tensors_checked`, and any already-read `general.*` fields remain populated),
`Status.TruncatedFile` when the full file (`file_size > 0 && buf.len() >= file_size`) ends
early, or a specific error `Status` on malformed input.

<div class="ref-item" id="gguf-inspect_strict"><a class="ref-name" href="#gguf-inspect_strict">gguf.inspect_strict</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/gguf/gguf.blood#L841" target="_blank" rel="noopener" title="gguf.inspect_strict on GitHub">pkg/gguf/gguf.blood ↗</a></div>

```blood sig
pub fn gguf.inspect_strict(buf: [u8], file_size: u64) -> Info
```

Stricter variant of `inspect` matching `ggml`'s `gguf.cpp` header and layout rules.

In addition to every check in `inspect`, rejects:
- empty KV keys, KV keys containing a NUL byte, and duplicate KV keys (byte-exact) with `Status.BadType`,
- nested KV arrays (including empty arrays whose element type is `Array`) with `Status.LimitExceeded`,
- tensor names longer than `STRICT_MAX_TENSOR_NAME_LEN` (63 bytes, `GGML_MAX_NAME - 1`) or containing a NUL byte with `Status.BadTensor`,
- duplicate tensor names (byte-exact) with `Status.BadTensor`,
- non-contiguous, leading-gap, out-of-order, or overlapping tensor offsets (each tensor must start at
  `align_up(prev_end, alignment)`, beginning at `0`) with `Status.BadTensor`,
- missing trailing alignment padding after the final tensor (or `u64` overflow when padding it) with `Status.TruncatedFile`.

Unlike `inspect`, allocates temporary span `Vec`s (plus `std.slice.sort_by` scratch for large counts)
proportional to parsed KV entries and tensor descriptors (nothing when counts are `0` or before the
first entry is parsed) to detect duplicates in `O(n log n)` worst-case time without string copies.
Duplicate checks run on early exits too so `kv_parsed` / `tensors_checked` reflect the earliest duplicate.

<div class="ref-item" id="gguf-read_str_span"><a class="ref-name" href="#gguf-read_str_span">gguf.read_str_span</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/gguf/gguf_kv.blood#L106" target="_blank" rel="noopener" title="gguf.read_str_span on GitHub">pkg/gguf/gguf_kv.blood ↗</a></div>

```blood sig
pub fn gguf.read_str_span(buf: [u8], pos: u64, max_len: u64) -> Option<StrRead>
```

Reads a GGUF `u64`-length-prefixed string starting at `pos` in `buf`, enforcing `max_len`.
Returns `None` if `pos` is out of bounds, the prefix is truncated, or `len > max_len`.

<div class="ref-item" id="gguf-skip_value"><a class="ref-name" href="#gguf-skip_value">gguf.skip_value</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/gguf/gguf_kv.blood#L116" target="_blank" rel="noopener" title="gguf.skip_value on GitHub">pkg/gguf/gguf_kv.blood ↗</a></div>

```blood sig
pub fn gguf.skip_value(buf: [u8], pos: u64, ty: ValueType) -> Option<u64>
```

Validates and skips one GGUF KV value of type `ty` starting at `pos` in `buf` without allocating.
Returns the byte offset immediately after the value, or `None` on malformed/truncated input.

<div class="ref-item" id="gguf-tensor_data_span"><a class="ref-name" href="#gguf-tensor_data_span">gguf.tensor_data_span</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/gguf/gguf.blood#L968" target="_blank" rel="noopener" title="gguf.tensor_data_span on GitHub">pkg/gguf/gguf.blood ↗</a></div>

```blood sig
pub fn gguf.tensor_data_span(info: Info, t: TensorInfo) -> Option<Span>
```

Returns the absolute byte `Span` of tensor `t`'s raw payload inside the GGUF file buffer,
or `None` if `info.status != Status.Ok` or `info.data_offset + t.offset + t.byte_len`
overflows `u64`.

Pass the returned `Span` to `Span.slice` to bounds-check against a concrete `[u8]` slice.


## Constants

<div class="ref-item" id="gguf-DEFAULT_ALIGNMENT"><a class="ref-name" href="#gguf-DEFAULT_ALIGNMENT">gguf.DEFAULT_ALIGNMENT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/gguf/gguf.blood#L17" target="_blank" rel="noopener" title="gguf.DEFAULT_ALIGNMENT on GitHub">pkg/gguf/gguf.blood ↗</a></div>

```blood sig
pub const gguf.DEFAULT_ALIGNMENT: u64
```

Default byte alignment for the tensor data section and tensor offsets.

<div class="ref-item" id="gguf-MAGIC_LE"><a class="ref-name" href="#gguf-MAGIC_LE">gguf.MAGIC_LE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/gguf/gguf.blood#L15" target="_blank" rel="noopener" title="gguf.MAGIC_LE on GitHub">pkg/gguf/gguf.blood ↗</a></div>

```blood sig
pub const gguf.MAGIC_LE: u32
```

Little-endian 4-byte file magic `"GGUF"`.

<div class="ref-item" id="gguf-MAX_ALIGNMENT"><a class="ref-name" href="#gguf-MAX_ALIGNMENT">gguf.MAX_ALIGNMENT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/gguf/gguf.blood#L19" target="_blank" rel="noopener" title="gguf.MAX_ALIGNMENT on GitHub">pkg/gguf/gguf.blood ↗</a></div>

```blood sig
pub const gguf.MAX_ALIGNMENT: u64
```

Maximum accepted `general.alignment` value (must also be a power of two).

<div class="ref-item" id="gguf-MAX_ARRAY_DEPTH"><a class="ref-name" href="#gguf-MAX_ARRAY_DEPTH">gguf.MAX_ARRAY_DEPTH</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/gguf/gguf.blood#L25" target="_blank" rel="noopener" title="gguf.MAX_ARRAY_DEPTH on GitHub">pkg/gguf/gguf.blood ↗</a></div>

```blood sig
pub const gguf.MAX_ARRAY_DEPTH: u32
```

Maximum accepted array nesting depth when skipping KV values.

<div class="ref-item" id="gguf-MAX_ARRAY_LEN"><a class="ref-name" href="#gguf-MAX_ARRAY_LEN">gguf.MAX_ARRAY_LEN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/gguf/gguf.blood#L27" target="_blank" rel="noopener" title="gguf.MAX_ARRAY_LEN on GitHub">pkg/gguf/gguf.blood ↗</a></div>

```blood sig
pub const gguf.MAX_ARRAY_LEN: u64
```

Maximum accepted element count in a single KV array.

<div class="ref-item" id="gguf-MAX_DIMS"><a class="ref-name" href="#gguf-MAX_DIMS">gguf.MAX_DIMS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/gguf/gguf.blood#L37" target="_blank" rel="noopener" title="gguf.MAX_DIMS on GitHub">pkg/gguf/gguf.blood ↗</a></div>

```blood sig
pub const gguf.MAX_DIMS: u32
```

Maximum accepted tensor rank (`n_dimensions`).

<div class="ref-item" id="gguf-MAX_GGML_TYPE"><a class="ref-name" href="#gguf-MAX_GGML_TYPE">gguf.MAX_GGML_TYPE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/gguf/gguf.blood#L39" target="_blank" rel="noopener" title="gguf.MAX_GGML_TYPE on GitHub">pkg/gguf/gguf.blood ↗</a></div>

```blood sig
pub const gguf.MAX_GGML_TYPE: u32
```

Highest supported `ggml_type` numeric tag.

<div class="ref-item" id="gguf-MAX_KEY_LEN"><a class="ref-name" href="#gguf-MAX_KEY_LEN">gguf.MAX_KEY_LEN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/gguf/gguf.blood#L31" target="_blank" rel="noopener" title="gguf.MAX_KEY_LEN on GitHub">pkg/gguf/gguf.blood ↗</a></div>

```blood sig
pub const gguf.MAX_KEY_LEN: u64
```

Maximum accepted byte length of a KV key string.

<div class="ref-item" id="gguf-MAX_KV"><a class="ref-name" href="#gguf-MAX_KV">gguf.MAX_KV</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/gguf/gguf.blood#L23" target="_blank" rel="noopener" title="gguf.MAX_KV on GitHub">pkg/gguf/gguf.blood ↗</a></div>

```blood sig
pub const gguf.MAX_KV: u64
```

Maximum accepted KV metadata entry count in a single GGUF file.

<div class="ref-item" id="gguf-MAX_STR_LEN"><a class="ref-name" href="#gguf-MAX_STR_LEN">gguf.MAX_STR_LEN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/gguf/gguf.blood#L29" target="_blank" rel="noopener" title="gguf.MAX_STR_LEN on GitHub">pkg/gguf/gguf.blood ↗</a></div>

```blood sig
pub const gguf.MAX_STR_LEN: u64
```

Maximum accepted byte length of a generic KV string value.

<div class="ref-item" id="gguf-MAX_TENSOR_NAME_LEN"><a class="ref-name" href="#gguf-MAX_TENSOR_NAME_LEN">gguf.MAX_TENSOR_NAME_LEN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/gguf/gguf.blood#L33" target="_blank" rel="noopener" title="gguf.MAX_TENSOR_NAME_LEN on GitHub">pkg/gguf/gguf.blood ↗</a></div>

```blood sig
pub const gguf.MAX_TENSOR_NAME_LEN: u64
```

Maximum accepted byte length of a tensor name in `inspect`.

<div class="ref-item" id="gguf-MAX_TENSORS"><a class="ref-name" href="#gguf-MAX_TENSORS">gguf.MAX_TENSORS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/gguf/gguf.blood#L21" target="_blank" rel="noopener" title="gguf.MAX_TENSORS on GitHub">pkg/gguf/gguf.blood ↗</a></div>

```blood sig
pub const gguf.MAX_TENSORS: u64
```

Maximum accepted tensor count in a single GGUF file.

<div class="ref-item" id="gguf-STRICT_MAX_TENSOR_NAME_LEN"><a class="ref-name" href="#gguf-STRICT_MAX_TENSOR_NAME_LEN">gguf.STRICT_MAX_TENSOR_NAME_LEN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/gguf/gguf.blood#L35" target="_blank" rel="noopener" title="gguf.STRICT_MAX_TENSOR_NAME_LEN on GitHub">pkg/gguf/gguf.blood ↗</a></div>

```blood sig
pub const gguf.STRICT_MAX_TENSOR_NAME_LEN: u64
```

Maximum accepted byte length of a tensor name in `inspect_strict` (`GGML_MAX_NAME - 1`).


## Trait implementations

<p class="ref-impls"><code id="gguf-Eq_for_ArrayInfo">Eq for gguf.ArrayInfo</code> <code id="gguf-Eq_for_BlockLayout">Eq for gguf.BlockLayout</code> <code id="gguf-Eq_for_Info">Eq for gguf.Info</code> <code id="gguf-Eq_for_KvEntry">Eq for gguf.KvEntry</code> <code id="gguf-Eq_for_KvHeadOutcome">Eq for gguf.KvHeadOutcome</code> <code id="gguf-Eq_for_KvIter">Eq for gguf.KvIter</code> <code id="gguf-Eq_for_Span">Eq for gguf.Span</code> <code id="gguf-Eq_for_SpanEntry">Eq for gguf.SpanEntry</code> <code id="gguf-Eq_for_Status">Eq for gguf.Status</code> <code id="gguf-Eq_for_StrOutcome">Eq for gguf.StrOutcome</code> <code id="gguf-Eq_for_StrRead">Eq for gguf.StrRead</code> <code id="gguf-Eq_for_TensorInfo">Eq for gguf.TensorInfo</code> <code id="gguf-Eq_for_TensorIter">Eq for gguf.TensorIter</code> <code id="gguf-Eq_for_TensorOutcome">Eq for gguf.TensorOutcome</code> <code id="gguf-Eq_for_ValueType">Eq for gguf.ValueType</code> <code id="gguf-Eq_for_ValueTypeOutcome">Eq for gguf.ValueTypeOutcome</code> <code id="gguf-Show_for_ArrayInfo">Show for gguf.ArrayInfo</code> <code id="gguf-Show_for_BlockLayout">Show for gguf.BlockLayout</code> <code id="gguf-Show_for_Info">Show for gguf.Info</code> <code id="gguf-Show_for_KvEntry">Show for gguf.KvEntry</code> <code id="gguf-Show_for_KvIter">Show for gguf.KvIter</code> <code id="gguf-Show_for_Span">Show for gguf.Span</code> <code id="gguf-Show_for_Status">Show for gguf.Status</code> <code id="gguf-Show_for_StrRead">Show for gguf.StrRead</code> <code id="gguf-Show_for_TensorInfo">Show for gguf.TensorInfo</code> <code id="gguf-Show_for_TensorIter">Show for gguf.TensorIter</code> <code id="gguf-Show_for_ValueType">Show for gguf.ValueType</code></p>


## Files

| File | Items |
|---|---|
| [pkg/gguf/gguf_kv.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/gguf/gguf_kv.blood) | 39 |
| [pkg/gguf/gguf.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/gguf/gguf.blood) | 35 |
