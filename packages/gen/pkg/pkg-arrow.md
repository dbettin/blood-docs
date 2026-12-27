---
title: arrow
description: Early. Apache Arrow arrays, record batches, compute kernels and IPC files. 526 public items.
---

```sh
blood pkg add arrow
```

This page has the README from [pkg/arrow](https://github.com/anomalyco/blood/tree/v0.0.24/pkg/arrow) at v0.0.24, then [every public item](#api). The README's code samples are upstream's and weren't compiled for this site.

Pure-Blood, zero-`unsafe` Apache Arrow columnar arrays, validity bitmaps, zero-copy slicing,
schemas, record batches, SIMD/SWAR compute kernels, and interoperable Arrow IPC (Streaming and
Random-Access File / Feather v2 formats, with optional `LZ4_FRAME` and `ZSTD` body compression).
No capabilities required, no FFI (`caps: []`).

## Supported Data Types

- **Null & Boolean:** `Null`, `Boolean` (LSB-first bit-packed)
- **Fixed-width primitives:** `Int8`, `Int16`, `Int32`, `Int64`, `UInt8`, `UInt16`, `UInt32`,
  `UInt64`, `Float32`, `Float64`, `Date32`, `Date64`, `Time32` (`Second` / `Millisecond`),
  `Time64` (`Microsecond` / `Nanosecond`), `Timestamp` (`Second` / `Millisecond` / `Microsecond` /
  `Nanosecond`, optional timezone), `Duration`, `Decimal128` (`precision: 1..=38`, `scale`)
- **Variable & fixed binary / text:** `Utf8`, `LargeUtf8`, `Binary`, `LargeBinary`,
  `FixedSizeBinary`
- **Nested & dictionary:** `List`, `LargeList`, `FixedSizeList`, `Struct`, `Dictionary`
  (`Int8..64` / `UInt8..64` keys, ordered or unordered, IPC replacement and delta dictionaries)

## Core API

- **Buffers & Bitmaps:** `Buffer` (O(1) `into_slice`, compact `slice`), `BufferView`,
  `NullBuffer` (zero-allocation when all-valid, bit-offset aware, SIMD `u8x32.popcount`,
  `NullBuffer.and`), `NullView`, `BitmapBuilder`, `NullBuilder` (lazy allocation until first null),
  `count_set_bits`, `copy_bit_slice`
- **Schema & Batches:** `DataType`, `TimeUnit`, `DictKeyType`, `Field`, `MetadataEntry`, `Schema`
  (`index_of`, `project`, `validate`), `RecordBatch` (`new`, `with_row_count`, `new_empty`,
  `column`, `column_by_name`, `project`, zero-copy `into_slice` (O(columns) with column-vector
  allocation across top-level and nested structs, plus O(len) per partially null column
  including nested struct children), compact `slice`), `BatchLayout`
- **Arrays & Builders:** `Array`, `NullArray`, `BooleanArray`, `PrimitiveArray`, `BinaryArray`,
  `FixedSizeBinaryArray`, `ListArray`, `FixedSizeListArray`, `StructArray`, `DictionaryArray`,
  `PrimitiveView`, `BoolView`, `BinaryView`, `FixedSizeBinaryView`, typed builders
  (`Int8Builder`, `Int16Builder`, `Int32Builder`, `Int64Builder`, `UInt8Builder`, `UInt16Builder`,
  `UInt32Builder`, `UInt64Builder`, `Float32Builder`, `Float64Builder`, `BooleanBuilder`,
  `StringBuilder`, `LargeStringBuilder`, `BinaryBuilder`, `FixedSizeBinaryBuilder`) and bulk
  `Array.from_*` constructors
- **Compute Kernels:** `sum_i64`, `sum_i64_view`, `sum_i32`, `sum_i32_view`,
  `sum_i32_wrapping_view`, `sum_f64`, `sum_f64_view`, `min_i64_view`, `max_i64_view`,
  `gt_i64_view`, `ge_i64_view`, `lt_i64_view`, `eq_i64_view`, `gt_f64_view`, `filter_sum_i64_view`, `filter_primitive`, `filter_binary`,
  `filter_boolean`, `filter_array`, `filter_batch`, `count_bytes_eq_view`, `total_bytes_len_view`
- **Interoperable Arrow IPC (v5 FlatBuffers):**
  - **Streaming format:** `StreamWriter`, `StreamReader` (`next_batch` owned and `next_layout`
    zero-copy over `[u8]`), `write_stream`, `write_stream_with`, `read_stream`, `read_stream_with`
  - **File format (Feather v2):** `FileWriter`, `FileReader` (`num_batches`, `read_batch`,
    `read_batch_layout`), `write_file`, `write_file_with`, `read_file`, `read_file_with`
  - **Options:** `IpcWriteOptions` (`alignment: 8 | 64` (other values coerce to `8`),
    `compression: .None | .Lz4Frame | .Zstd`),
    `IpcReadOptions` (`max_message_bytes`, `max_decompressed_bytes`)

## Scope & Limitations

- **Supported endianness:** Little-endian Arrow IPC (`Endianness.Little`) only; big-endian schemas
  fail closed with `Error.UnsupportedType`.
- **Omitted Arrow types:** `Float16`, `Decimal256`, `Interval`, `Map`, `Union` (dense/sparse),
  `RunEndEncoded`, and `Utf8View` / `BinaryView` / `ListView` / `LargeListView` fail closed with
  `Error.UnsupportedType`; `Tensor` and `SparseTensor` IPC messages fail closed with
  `Error.InvalidHeader`.
- **Zero-copy `BatchLayout`:** Applies to uncompressed flat columns; typed view accessors are
  `primitive_view`, `bool_view`, and `binary_view` (there is no `fixed_size_binary_view` or
  `null_view` — `FixedSizeBinary` and `Null` columns are exposed via `column_span`). Compressed or
  nested/dictionary batches use owned `next_batch` / `read_batch`.
- **IPC layout validation:** Non-empty `Buffer` descriptors may not overlap within a record
  or dictionary batch; zero-length descriptors may share offsets. Owned and zero-copy readers
  reject overlapping non-empty ranges with `Error.InvalidBuffer`, even if a larger data limit
  would cover their copies. File footer blocks (records and dictionaries together) must have
  nonzero metadata lengths and nonoverlapping ranges, or open fails with `Error.InvalidHeader`.
- **Owned IPC reads:** `max_decompressed_bytes` (256 MiB by default) limits the bytes
  materialized by each `decode_record_batch_ipc`, `StreamReader.next_batch`, or
  `FileReader.read_batch` call, and cumulatively across all batches returned by `read_stream`,
  `read_stream_with`, `read_file`, or `read_file_with`. Uncompressed, compressed, and raw-fallback
  buffers count at their decoded size; each use of a dictionary value array counts its own
  data and nested metadata. Each record also costs a fixed 16-byte base plus its cloned
  schema and nested field/timezone metadata: 16 bytes per field node and metadata entry,
  plus string bytes for each copy. Explicit all-valid bitmaps count even when discarded,
  as does padding included in `Buffer.length`; alignment gaps do not count.
  `max_message_bytes` (64 MiB by default) independently caps each wire metadata header and
  logical owned metadata. Direct and incremental record reads get one metadata budget per
  batch; the collecting helpers share one across the returned schema, the vector and record
  headers, and every batch's schema and arrays. This includes array/field/type storage and
  every copy of names, custom metadata and timezones, including copies retained by nested
  arrays and dictionary columns. Collectors charge the top-level schema before collecting
  records and move it out of the reader on success. Dictionary decode separately charges
  cached array metadata, a temporary single-field schema copy (with resolved dictionary IDs),
  and decoded, compacted, and any merged array metadata against the same limit. Direct
  dictionary and record decoding also charges its schema dictionary index, including any
  sorting pairs. At reader open the
  index is bounded independently by the message limit; readers then reuse their validated
  schema and update retained metadata and dictionary-byte totals on each installation. Direct
  dictionary validation can use one maximum-depth path's worth of bounded index scratch
  before charging the actual index bytes and admitting any resolved type or array copies.
  If the full index cannot fit, a structural walk still checks the target ID and delta
  eligibility; cross-field dictionary-ID conflicts are diagnosed only when the index fits.
  For dictionary batches, `max_decompressed_bytes` also bounds total retained dictionary
  bytes, decode headroom, and cumulative delta-concatenation work. This dictionary accounting
  includes nested field metadata, timestamp timezones, and each referenced inner dictionary
  copy. The materialized and logical models independently charge overlapping metadata;
  `max_message_bytes` accounts for the full logical storage of records, arrays, fields,
  types and metadata entries, plus the caller-visible collection schema and vector header.
  Collections that previously fit each batch separately may now require a higher
  `max_message_bytes`; raise the corresponding limit for larger valid inputs or read
  incrementally. Budget exhaustion returns `Error.SizeLimit`. These are logical-byte
  limits: input bytes, reader-internal state, unused vector capacity, allocator overhead
  and validation/codec scratch are outside the result budget, as are batches retained
  across independent reads. Zero-copy layouts do not materialize array data or nested
  field trees.
- **Delta dictionaries:** `isDelta: true` concatenation onto an existing dictionary supports
  primitive, boolean, fixed-size binary, and binary/UTF-8 (including large) dictionary values;
  concatenating `Null` or nested (including dictionary-valued) values fails closed with
  `Error.UnsupportedType`.
- **Compute scope:** Provides core scan, reduction, predicate, and filter kernels for flat
  columns. `filter_array` and `filter_batch` support `Null`, `Boolean`, fixed-width primitive, and
  variable-size binary/UTF-8 (`BinaryArray`) columns; `FixedSizeBinary`, nested, and dictionary
  columns fail closed with `Error.UnsupportedType`. Take, hash joins, and sorting are outside this
  package.

## API

Generated with `blood map` and `blood show` from blood 0.0.24. Parameters borrow unless the signature says `mut` or `move`.

<div class="ref-start"></div>

## Structs

<div class="ref-item" id="arrow-BatchLayout"><a class="ref-name" href="#arrow-BatchLayout">arrow.BatchLayout</a><a class="ref-of" href="#of-arrow-BatchLayout">8 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/batch.blood#L26" target="_blank" rel="noopener" title="arrow.BatchLayout on GitHub">pkg/arrow/batch.blood ↗</a></div>

```blood sig
pub struct BatchLayout
```

Owned zero-copy layout descriptor for an uncompressed flat IPC RecordBatch.
Holds only byte offsets into the source IPC slice; pair with the source `[u8]`
to obtain zero-copy `PrimitiveView` / `BinaryView` / `BoolView` columns with zero copies.

<div class="ref-members" id="of-arrow-BatchLayout">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="arrow-BatchLayout-binary_view" data-of="arrow.BatchLayout"><a class="ref-name" href="#arrow-BatchLayout-binary_view">arrow.BatchLayout.binary_view</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/batch.blood#L219" target="_blank" rel="noopener" title="arrow.BatchLayout.binary_view on GitHub">pkg/arrow/batch.blood ↗</a></div>

```blood sig
pub fn BatchLayout.binary_view(v: BatchLayout, ipc_bytes: [u8], idx: u64) -> BinaryView from { ipc_bytes } fails { Error }
```

Zero-copy `BinaryView` directly borrowing `ipc_bytes`.

<div class="ref-item" id="arrow-BatchLayout-bool_view" data-of="arrow.BatchLayout"><a class="ref-name" href="#arrow-BatchLayout-bool_view">arrow.BatchLayout.bool_view</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/batch.blood#L205" target="_blank" rel="noopener" title="arrow.BatchLayout.bool_view on GitHub">pkg/arrow/batch.blood ↗</a></div>

```blood sig
pub fn BatchLayout.bool_view(v: BatchLayout, ipc_bytes: [u8], idx: u64) -> BoolView from { ipc_bytes } fails { Error }
```

Zero-copy `BoolView` directly borrowing `ipc_bytes`.

<div class="ref-item" id="arrow-BatchLayout-column_span" data-of="arrow.BatchLayout"><a class="ref-name" href="#arrow-BatchLayout-column_span">arrow.BatchLayout.column_span</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/batch.blood#L173" target="_blank" rel="noopener" title="arrow.BatchLayout.column_span on GitHub">pkg/arrow/batch.blood ↗</a></div>

```blood sig
pub fn BatchLayout.column_span(v: BatchLayout, idx: u64) -> ColumnSpan requires idx < v.columns.len()
```

<div class="ref-item" id="arrow-BatchLayout-from_parts" data-of="arrow.BatchLayout"><a class="ref-name" href="#arrow-BatchLayout-from_parts">arrow.BatchLayout.from_parts</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/batch.blood#L137" target="_blank" rel="noopener" title="arrow.BatchLayout.from_parts on GitHub">pkg/arrow/batch.blood ↗</a></div>

```blood sig
pub fn BatchLayout.from_parts(move schema: Schema, move columns: Vec<ColumnSpan>, num_rows: u64 ) -> BatchLayout fails { Error }
```

Construct a validated `BatchLayout`, enforcing schema validity, column count, and
non-nullable / `null_count` invariants for every column span. Bufferless
`DataType.Null` columns must carry `null_len == 0` and `null_count == num_rows`.

<div class="ref-item" id="arrow-BatchLayout-num_columns" data-of="arrow.BatchLayout"><a class="ref-name" href="#arrow-BatchLayout-num_columns">arrow.BatchLayout.num_columns</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/batch.blood#L167" target="_blank" rel="noopener" title="arrow.BatchLayout.num_columns on GitHub">pkg/arrow/batch.blood ↗</a></div>

```blood sig
pub fn BatchLayout.num_columns(v: BatchLayout) -> u64
```

<div class="ref-item" id="arrow-BatchLayout-num_rows" data-of="arrow.BatchLayout"><a class="ref-name" href="#arrow-BatchLayout-num_rows">arrow.BatchLayout.num_rows</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/batch.blood#L164" target="_blank" rel="noopener" title="arrow.BatchLayout.num_rows on GitHub">pkg/arrow/batch.blood ↗</a></div>

```blood sig
pub fn BatchLayout.num_rows(v: BatchLayout) -> u64
```

<div class="ref-item" id="arrow-BatchLayout-primitive_view" data-of="arrow.BatchLayout"><a class="ref-name" href="#arrow-BatchLayout-primitive_view">arrow.BatchLayout.primitive_view</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/batch.blood#L191" target="_blank" rel="noopener" title="arrow.BatchLayout.primitive_view on GitHub">pkg/arrow/batch.blood ↗</a></div>

```blood sig
pub fn BatchLayout.primitive_view(v: BatchLayout, ipc_bytes: [u8], idx: u64) -> PrimitiveView from { ipc_bytes } fails { Error }
```

Zero-copy `PrimitiveView` directly borrowing `ipc_bytes`.

<div class="ref-item" id="arrow-BatchLayout-schema" data-of="arrow.BatchLayout"><a class="ref-name" href="#arrow-BatchLayout-schema">arrow.BatchLayout.schema</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/batch.blood#L170" target="_blank" rel="noopener" title="arrow.BatchLayout.schema on GitHub">pkg/arrow/batch.blood ↗</a></div>

```blood sig
pub fn BatchLayout.schema(v: BatchLayout) -> view Schema from { v }
```

</div>

<div class="ref-item" id="arrow-BinaryArray"><a class="ref-name" href="#arrow-BinaryArray">arrow.BinaryArray</a><a class="ref-of" href="#of-arrow-BinaryArray">16 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L52" target="_blank" rel="noopener" title="arrow.BinaryArray on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub struct BinaryArray
```

Owned variable-width binary or UTF-8 string array (`i32` or `i64` offsets).

<div class="ref-members" id="of-arrow-BinaryArray">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="arrow-BinaryArray-bytes_at" data-of="arrow.BinaryArray"><a class="ref-name" href="#arrow-BinaryArray-bytes_at">arrow.BinaryArray.bytes_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L762" target="_blank" rel="noopener" title="arrow.BinaryArray.bytes_at on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn BinaryArray.bytes_at(a: BinaryArray, i: u64) -> [u8] from { a } requires i < a.len
```

Zero-copy borrowed byte slice for row `i`.

<div class="ref-item" id="arrow-BinaryArray-data_bytes" data-of="arrow.BinaryArray"><a class="ref-name" href="#arrow-BinaryArray-data_bytes">arrow.BinaryArray.data_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L755" target="_blank" rel="noopener" title="arrow.BinaryArray.data_bytes on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn BinaryArray.data_bytes(a: BinaryArray) -> [u8] from { a }
```

<div class="ref-item" id="arrow-BinaryArray-data_type" data-of="arrow.BinaryArray"><a class="ref-name" href="#arrow-BinaryArray-data_type">arrow.BinaryArray.data_type</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L735" target="_blank" rel="noopener" title="arrow.BinaryArray.data_type on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn BinaryArray.data_type(a: BinaryArray) -> DataType
```

<div class="ref-item" id="arrow-BinaryArray-from_parts" data-of="arrow.BinaryArray"><a class="ref-name" href="#arrow-BinaryArray-from_parts">arrow.BinaryArray.from_parts</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L671" target="_blank" rel="noopener" title="arrow.BinaryArray.from_parts on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn BinaryArray.from_parts(kind: BinaryKind, move offsets: Buffer, move data: Buffer, move nulls: NullBuffer, offset: u64, len: u64 ) -> BinaryArray fails { Error }
```

<div class="ref-item" id="arrow-BinaryArray-get_str" data-of="arrow.BinaryArray"><a class="ref-name" href="#arrow-BinaryArray-get_str">arrow.BinaryArray.get_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L776" target="_blank" rel="noopener" title="arrow.BinaryArray.get_str on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn BinaryArray.get_str(a: BinaryArray, i: u64) -> Option<str> fails { Error }
```

Owned `str` for row `i` of a Utf8/LargeUtf8 array (returns `.None` if null or out of bounds).

<div class="ref-item" id="arrow-BinaryArray-into_slice" data-of="arrow.BinaryArray"><a class="ref-name" href="#arrow-BinaryArray-into_slice">arrow.BinaryArray.into_slice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L804" target="_blank" rel="noopener" title="arrow.BinaryArray.into_slice on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn BinaryArray.into_slice(move a: BinaryArray, offset: u64, len: u64) -> BinaryArray fails { Error }
```

Zero-copy owned slice (O(1) when all-valid or all-null; O(len) when partially null).

<div class="ref-item" id="arrow-BinaryArray-is_large" data-of="arrow.BinaryArray"><a class="ref-name" href="#arrow-BinaryArray-is_large">arrow.BinaryArray.is_large</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L732" target="_blank" rel="noopener" title="arrow.BinaryArray.is_large on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn BinaryArray.is_large(a: BinaryArray) -> bool
```

<div class="ref-item" id="arrow-BinaryArray-is_utf8" data-of="arrow.BinaryArray"><a class="ref-name" href="#arrow-BinaryArray-is_utf8">arrow.BinaryArray.is_utf8</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L729" target="_blank" rel="noopener" title="arrow.BinaryArray.is_utf8 on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn BinaryArray.is_utf8(a: BinaryArray) -> bool
```

<div class="ref-item" id="arrow-BinaryArray-is_valid" data-of="arrow.BinaryArray"><a class="ref-name" href="#arrow-BinaryArray-is_valid">arrow.BinaryArray.is_valid</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L747" target="_blank" rel="noopener" title="arrow.BinaryArray.is_valid on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn BinaryArray.is_valid(a: BinaryArray, i: u64) -> bool requires i < a.len
```

<div class="ref-item" id="arrow-BinaryArray-len" data-of="arrow.BinaryArray"><a class="ref-name" href="#arrow-BinaryArray-len">arrow.BinaryArray.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L723" target="_blank" rel="noopener" title="arrow.BinaryArray.len on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn BinaryArray.len(a: BinaryArray) -> u64
```

<div class="ref-item" id="arrow-BinaryArray-null_count" data-of="arrow.BinaryArray"><a class="ref-name" href="#arrow-BinaryArray-null_count">arrow.BinaryArray.null_count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L744" target="_blank" rel="noopener" title="arrow.BinaryArray.null_count on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn BinaryArray.null_count(a: BinaryArray) -> u64
```

<div class="ref-item" id="arrow-BinaryArray-nulls_view" data-of="arrow.BinaryArray"><a class="ref-name" href="#arrow-BinaryArray-nulls_view">arrow.BinaryArray.nulls_view</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L758" target="_blank" rel="noopener" title="arrow.BinaryArray.nulls_view on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn BinaryArray.nulls_view(a: BinaryArray) -> NullView from { a }
```

<div class="ref-item" id="arrow-BinaryArray-offset" data-of="arrow.BinaryArray"><a class="ref-name" href="#arrow-BinaryArray-offset">arrow.BinaryArray.offset</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L726" target="_blank" rel="noopener" title="arrow.BinaryArray.offset on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn BinaryArray.offset(a: BinaryArray) -> u64
```

<div class="ref-item" id="arrow-BinaryArray-offsets_bytes" data-of="arrow.BinaryArray"><a class="ref-name" href="#arrow-BinaryArray-offsets_bytes">arrow.BinaryArray.offsets_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L752" target="_blank" rel="noopener" title="arrow.BinaryArray.offsets_bytes on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn BinaryArray.offsets_bytes(a: BinaryArray) -> [u8] from { a }
```

<div class="ref-item" id="arrow-BinaryArray-slice" data-of="arrow.BinaryArray"><a class="ref-name" href="#arrow-BinaryArray-slice">arrow.BinaryArray.slice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L865" target="_blank" rel="noopener" title="arrow.BinaryArray.slice on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn BinaryArray.slice(a: BinaryArray, offset: u64, len: u64) -> BinaryArray fails { Error }
```

Compact owned slice with offsets rebased to 0 and unused data trimmed.

<div class="ref-item" id="arrow-BinaryArray-view" data-of="arrow.BinaryArray"><a class="ref-name" href="#arrow-BinaryArray-view">arrow.BinaryArray.view</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L791" target="_blank" rel="noopener" title="arrow.BinaryArray.view on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn BinaryArray.view(a: BinaryArray) -> BinaryView from { a }
```

</div>

<div class="ref-item" id="arrow-BinaryBuilder"><a class="ref-name" href="#arrow-BinaryBuilder">arrow.BinaryBuilder</a><a class="ref-of" href="#of-arrow-BinaryBuilder">4 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/builder.blood#L670" target="_blank" rel="noopener" title="arrow.BinaryBuilder on GitHub">pkg/arrow/builder.blood ↗</a></div>

```blood sig
pub struct BinaryBuilder
```

<div class="ref-members" id="of-arrow-BinaryBuilder">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="arrow-BinaryBuilder-append" data-of="arrow.BinaryBuilder"><a class="ref-name" href="#arrow-BinaryBuilder-append">arrow.BinaryBuilder.append</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/builder.blood#L690" target="_blank" rel="noopener" title="arrow.BinaryBuilder.append on GitHub">pkg/arrow/builder.blood ↗</a></div>

```blood sig
pub fn BinaryBuilder.append(mut b: BinaryBuilder, xs: [u8]) fails { Error }
```

<div class="ref-item" id="arrow-BinaryBuilder-append_null" data-of="arrow.BinaryBuilder"><a class="ref-name" href="#arrow-BinaryBuilder-append_null">arrow.BinaryBuilder.append_null</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/builder.blood#L701" target="_blank" rel="noopener" title="arrow.BinaryBuilder.append_null on GitHub">pkg/arrow/builder.blood ↗</a></div>

```blood sig
pub fn BinaryBuilder.append_null(mut b: BinaryBuilder)
```

<div class="ref-item" id="arrow-BinaryBuilder-finish" data-of="arrow.BinaryBuilder"><a class="ref-name" href="#arrow-BinaryBuilder-finish">arrow.BinaryBuilder.finish</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/builder.blood#L707" target="_blank" rel="noopener" title="arrow.BinaryBuilder.finish on GitHub">pkg/arrow/builder.blood ↗</a></div>

```blood sig
pub fn BinaryBuilder.finish(move b: BinaryBuilder) -> Array
```

<div class="ref-item" id="arrow-BinaryBuilder-with_capacity" data-of="arrow.BinaryBuilder"><a class="ref-name" href="#arrow-BinaryBuilder-with_capacity">arrow.BinaryBuilder.with_capacity</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/builder.blood#L678" target="_blank" rel="noopener" title="arrow.BinaryBuilder.with_capacity on GitHub">pkg/arrow/builder.blood ↗</a></div>

```blood sig
pub fn BinaryBuilder.with_capacity(item_cap: u64, data_cap: u64) -> BinaryBuilder
```

</div>

<div class="ref-item" id="arrow-BinaryView"><a class="ref-name" href="#arrow-BinaryView">arrow.BinaryView</a><a class="ref-of" href="#of-arrow-BinaryView">10 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L139" target="_blank" rel="noopener" title="arrow.BinaryView on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub struct BinaryView
```

Zero-copy borrowed view of a Utf8 / LargeUtf8 / Binary / LargeBinary column.

<div class="ref-members" id="of-arrow-BinaryView">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="arrow-BinaryView-bytes_at" data-of="arrow.BinaryView"><a class="ref-name" href="#arrow-BinaryView-bytes_at">arrow.BinaryView.bytes_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L925" target="_blank" rel="noopener" title="arrow.BinaryView.bytes_at on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn BinaryView.bytes_at(v: BinaryView, i: u64) -> [u8] from { v } requires i < v.len
```

<div class="ref-item" id="arrow-BinaryView-from_parts" data-of="arrow.BinaryView"><a class="ref-name" href="#arrow-BinaryView-from_parts">arrow.BinaryView.from_parts</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L882" target="_blank" rel="noopener" title="arrow.BinaryView.from_parts on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn BinaryView.from_parts(kind: BinaryKind, offsets: [u8], data: [u8], nulls: NullView, offset: u64, len: u64 ) -> BinaryView from { offsets, data, nulls } fails { Error }
```

<div class="ref-item" id="arrow-BinaryView-is_large" data-of="arrow.BinaryView"><a class="ref-name" href="#arrow-BinaryView-is_large">arrow.BinaryView.is_large</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L911" target="_blank" rel="noopener" title="arrow.BinaryView.is_large on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn BinaryView.is_large(v: BinaryView) -> bool
```

<div class="ref-item" id="arrow-BinaryView-is_utf8" data-of="arrow.BinaryView"><a class="ref-name" href="#arrow-BinaryView-is_utf8">arrow.BinaryView.is_utf8</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L908" target="_blank" rel="noopener" title="arrow.BinaryView.is_utf8 on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn BinaryView.is_utf8(v: BinaryView) -> bool
```

<div class="ref-item" id="arrow-BinaryView-is_valid" data-of="arrow.BinaryView"><a class="ref-name" href="#arrow-BinaryView-is_valid">arrow.BinaryView.is_valid</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L920" target="_blank" rel="noopener" title="arrow.BinaryView.is_valid on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn BinaryView.is_valid(v: BinaryView, i: u64) -> bool requires i < v.len
```

<div class="ref-item" id="arrow-BinaryView-len" data-of="arrow.BinaryView"><a class="ref-name" href="#arrow-BinaryView-len">arrow.BinaryView.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L905" target="_blank" rel="noopener" title="arrow.BinaryView.len on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn BinaryView.len(v: BinaryView) -> u64
```

<div class="ref-item" id="arrow-BinaryView-null_count" data-of="arrow.BinaryView"><a class="ref-name" href="#arrow-BinaryView-null_count">arrow.BinaryView.null_count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L917" target="_blank" rel="noopener" title="arrow.BinaryView.null_count on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn BinaryView.null_count(v: BinaryView) -> u64
```

<div class="ref-item" id="arrow-BinaryView-nulls" data-of="arrow.BinaryView"><a class="ref-name" href="#arrow-BinaryView-nulls">arrow.BinaryView.nulls</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L914" target="_blank" rel="noopener" title="arrow.BinaryView.nulls on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn BinaryView.nulls(v: BinaryView) -> NullView from { v }
```

<div class="ref-item" id="arrow-BinaryView-slice" data-of="arrow.BinaryView"><a class="ref-name" href="#arrow-BinaryView-slice">arrow.BinaryView.slice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L938" target="_blank" rel="noopener" title="arrow.BinaryView.slice on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn BinaryView.slice(v: BinaryView, offset: u64, len: u64) -> BinaryView from { v } fails { Error }
```

<div class="ref-item" id="arrow-BinaryView-to_owned" data-of="arrow.BinaryView"><a class="ref-name" href="#arrow-BinaryView-to_owned">arrow.BinaryView.to_owned</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L952" target="_blank" rel="noopener" title="arrow.BinaryView.to_owned on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn BinaryView.to_owned(v: BinaryView) -> BinaryArray fails { Error }
```

</div>

<div class="ref-item" id="arrow-BitmapBuilder"><a class="ref-name" href="#arrow-BitmapBuilder">arrow.BitmapBuilder</a><a class="ref-of" href="#of-arrow-BitmapBuilder">8 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/bitmap.blood#L515" target="_blank" rel="noopener" title="arrow.BitmapBuilder on GitHub">pkg/arrow/bitmap.blood ↗</a></div>

```blood sig
pub struct BitmapBuilder
```

Growable LSB-first bit buffer builder (used for Boolean arrays and lazy validity bitmaps).
Keeps an in-register partial byte (`cur_byte` + `cur_bits` in `0..7`) so appending a bit
is a shift/OR without byte-indexing `Bytes` on every row.

<div class="ref-members" id="of-arrow-BitmapBuilder">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="arrow-BitmapBuilder-append" data-of="arrow.BitmapBuilder"><a class="ref-name" href="#arrow-BitmapBuilder-append">arrow.BitmapBuilder.append</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/bitmap.blood#L554" target="_blank" rel="noopener" title="arrow.BitmapBuilder.append on GitHub">pkg/arrow/bitmap.blood ↗</a></div>

```blood sig
pub fn BitmapBuilder.append(mut b: BitmapBuilder, val: bool)
```

Append a single bit (`true` = 1, `false` = 0).

<div class="ref-item" id="arrow-BitmapBuilder-append_n" data-of="arrow.BitmapBuilder"><a class="ref-name" href="#arrow-BitmapBuilder-append_n">arrow.BitmapBuilder.append_n</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/bitmap.blood#L570" target="_blank" rel="noopener" title="arrow.BitmapBuilder.append_n on GitHub">pkg/arrow/bitmap.blood ↗</a></div>

```blood sig
pub fn BitmapBuilder.append_n(mut b: BitmapBuilder, n: u64, val: bool)
```

Bulk-append `n` copies of `val` (`true` = 1s, `false` = 0s).

<div class="ref-item" id="arrow-BitmapBuilder-finish_buffer" data-of="arrow.BitmapBuilder"><a class="ref-name" href="#arrow-BitmapBuilder-finish_buffer">arrow.BitmapBuilder.finish_buffer</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/bitmap.blood#L621" target="_blank" rel="noopener" title="arrow.BitmapBuilder.finish_buffer on GitHub">pkg/arrow/bitmap.blood ↗</a></div>

```blood sig
pub fn BitmapBuilder.finish_buffer(move b: BitmapBuilder) -> Buffer
```

Finalize into a `Buffer` (flush partial trailing byte if present).

<div class="ref-item" id="arrow-BitmapBuilder-finish_nulls" data-of="arrow.BitmapBuilder"><a class="ref-name" href="#arrow-BitmapBuilder-finish_nulls">arrow.BitmapBuilder.finish_nulls</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/bitmap.blood#L629" target="_blank" rel="noopener" title="arrow.BitmapBuilder.finish_nulls on GitHub">pkg/arrow/bitmap.blood ↗</a></div>

```blood sig
pub fn BitmapBuilder.finish_nulls(move b: BitmapBuilder) -> NullBuffer
```

Finalize into a `NullBuffer`.

<div class="ref-item" id="arrow-BitmapBuilder-len" data-of="arrow.BitmapBuilder"><a class="ref-name" href="#arrow-BitmapBuilder-len">arrow.BitmapBuilder.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/bitmap.blood#L546" target="_blank" rel="noopener" title="arrow.BitmapBuilder.len on GitHub">pkg/arrow/bitmap.blood ↗</a></div>

```blood sig
pub fn BitmapBuilder.len(b: BitmapBuilder) -> u64
```

<div class="ref-item" id="arrow-BitmapBuilder-new" data-of="arrow.BitmapBuilder"><a class="ref-name" href="#arrow-BitmapBuilder-new">arrow.BitmapBuilder.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/bitmap.blood#L524" target="_blank" rel="noopener" title="arrow.BitmapBuilder.new on GitHub">pkg/arrow/bitmap.blood ↗</a></div>

```blood sig
pub fn BitmapBuilder.new() -> BitmapBuilder
```

<div class="ref-item" id="arrow-BitmapBuilder-set_count" data-of="arrow.BitmapBuilder"><a class="ref-name" href="#arrow-BitmapBuilder-set_count">arrow.BitmapBuilder.set_count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/bitmap.blood#L549" target="_blank" rel="noopener" title="arrow.BitmapBuilder.set_count on GitHub">pkg/arrow/bitmap.blood ↗</a></div>

```blood sig
pub fn BitmapBuilder.set_count(b: BitmapBuilder) -> u64
```

<div class="ref-item" id="arrow-BitmapBuilder-with_capacity" data-of="arrow.BitmapBuilder"><a class="ref-name" href="#arrow-BitmapBuilder-with_capacity">arrow.BitmapBuilder.with_capacity</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/bitmap.blood#L535" target="_blank" rel="noopener" title="arrow.BitmapBuilder.with_capacity on GitHub">pkg/arrow/bitmap.blood ↗</a></div>

```blood sig
pub fn BitmapBuilder.with_capacity(bit_cap: u64) -> BitmapBuilder
```

</div>

<div class="ref-item" id="arrow-BooleanArray"><a class="ref-name" href="#arrow-BooleanArray">arrow.BooleanArray</a><a class="ref-of" href="#of-arrow-BooleanArray">12 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L34" target="_blank" rel="noopener" title="arrow.BooleanArray on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub struct BooleanArray
```

Owned bit-packed boolean array with optional validity bitmap and bit offset.

<div class="ref-members" id="of-arrow-BooleanArray">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="arrow-BooleanArray-from_parts" data-of="arrow.BooleanArray"><a class="ref-name" href="#arrow-BooleanArray-from_parts">arrow.BooleanArray.from_parts</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L186" target="_blank" rel="noopener" title="arrow.BooleanArray.from_parts on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn BooleanArray.from_parts(move values: Buffer, move nulls: NullBuffer, offset: u64, len: u64 ) -> BooleanArray fails { Error }
```

<div class="ref-item" id="arrow-BooleanArray-get" data-of="arrow.BooleanArray"><a class="ref-name" href="#arrow-BooleanArray-get">arrow.BooleanArray.get</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L222" target="_blank" rel="noopener" title="arrow.BooleanArray.get on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn BooleanArray.get(a: BooleanArray, i: u64) -> Option<bool>
```

<div class="ref-item" id="arrow-BooleanArray-into_slice" data-of="arrow.BooleanArray"><a class="ref-name" href="#arrow-BooleanArray-into_slice">arrow.BooleanArray.into_slice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L249" target="_blank" rel="noopener" title="arrow.BooleanArray.into_slice on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn BooleanArray.into_slice(move a: BooleanArray, offset: u64, len: u64) -> BooleanArray fails { Error }
```

Zero-copy owned slice of a `BooleanArray` (O(1) when all-valid or all-null; O(len) when partially null).

<div class="ref-item" id="arrow-BooleanArray-is_valid" data-of="arrow.BooleanArray"><a class="ref-name" href="#arrow-BooleanArray-is_valid">arrow.BooleanArray.is_valid</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L212" target="_blank" rel="noopener" title="arrow.BooleanArray.is_valid on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn BooleanArray.is_valid(a: BooleanArray, i: u64) -> bool requires i < a.len
```

<div class="ref-item" id="arrow-BooleanArray-len" data-of="arrow.BooleanArray"><a class="ref-name" href="#arrow-BooleanArray-len">arrow.BooleanArray.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L203" target="_blank" rel="noopener" title="arrow.BooleanArray.len on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn BooleanArray.len(a: BooleanArray) -> u64
```

<div class="ref-item" id="arrow-BooleanArray-null_count" data-of="arrow.BooleanArray"><a class="ref-name" href="#arrow-BooleanArray-null_count">arrow.BooleanArray.null_count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L209" target="_blank" rel="noopener" title="arrow.BooleanArray.null_count on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn BooleanArray.null_count(a: BooleanArray) -> u64
```

<div class="ref-item" id="arrow-BooleanArray-nulls_view" data-of="arrow.BooleanArray"><a class="ref-name" href="#arrow-BooleanArray-nulls_view">arrow.BooleanArray.nulls_view</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L234" target="_blank" rel="noopener" title="arrow.BooleanArray.nulls_view on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn BooleanArray.nulls_view(a: BooleanArray) -> NullView from { a }
```

<div class="ref-item" id="arrow-BooleanArray-offset" data-of="arrow.BooleanArray"><a class="ref-name" href="#arrow-BooleanArray-offset">arrow.BooleanArray.offset</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L206" target="_blank" rel="noopener" title="arrow.BooleanArray.offset on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn BooleanArray.offset(a: BooleanArray) -> u64
```

<div class="ref-item" id="arrow-BooleanArray-slice" data-of="arrow.BooleanArray"><a class="ref-name" href="#arrow-BooleanArray-slice">arrow.BooleanArray.slice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L256" target="_blank" rel="noopener" title="arrow.BooleanArray.slice on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn BooleanArray.slice(a: BooleanArray, offset: u64, len: u64) -> BooleanArray fails { Error }
```

Compact owned slice of a `BooleanArray`.

<div class="ref-item" id="arrow-BooleanArray-value" data-of="arrow.BooleanArray"><a class="ref-name" href="#arrow-BooleanArray-value">arrow.BooleanArray.value</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L217" target="_blank" rel="noopener" title="arrow.BooleanArray.value on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn BooleanArray.value(a: BooleanArray, i: u64) -> bool requires i < a.len
```

<div class="ref-item" id="arrow-BooleanArray-values_bytes" data-of="arrow.BooleanArray"><a class="ref-name" href="#arrow-BooleanArray-values_bytes">arrow.BooleanArray.values_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L229" target="_blank" rel="noopener" title="arrow.BooleanArray.values_bytes on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn BooleanArray.values_bytes(a: BooleanArray) -> [u8] from { a }
```

<div class="ref-item" id="arrow-BooleanArray-view" data-of="arrow.BooleanArray"><a class="ref-name" href="#arrow-BooleanArray-view">arrow.BooleanArray.view</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L239" target="_blank" rel="noopener" title="arrow.BooleanArray.view on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn BooleanArray.view(a: BooleanArray) -> BoolView from { a }
```

</div>

<div class="ref-item" id="arrow-BooleanBuilder"><a class="ref-name" href="#arrow-BooleanBuilder">arrow.BooleanBuilder</a><a class="ref-of" href="#of-arrow-BooleanBuilder">7 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/builder.blood#L461" target="_blank" rel="noopener" title="arrow.BooleanBuilder on GitHub">pkg/arrow/builder.blood ↗</a></div>

```blood sig
pub struct BooleanBuilder
```

<div class="ref-members" id="of-arrow-BooleanBuilder">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="arrow-BooleanBuilder-append" data-of="arrow.BooleanBuilder"><a class="ref-name" href="#arrow-BooleanBuilder-append">arrow.BooleanBuilder.append</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/builder.blood#L481" target="_blank" rel="noopener" title="arrow.BooleanBuilder.append on GitHub">pkg/arrow/builder.blood ↗</a></div>

```blood sig
pub fn BooleanBuilder.append(mut b: BooleanBuilder, v: bool)
```

<div class="ref-item" id="arrow-BooleanBuilder-append_null" data-of="arrow.BooleanBuilder"><a class="ref-name" href="#arrow-BooleanBuilder-append_null">arrow.BooleanBuilder.append_null</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/builder.blood#L488" target="_blank" rel="noopener" title="arrow.BooleanBuilder.append_null on GitHub">pkg/arrow/builder.blood ↗</a></div>

```blood sig
pub fn BooleanBuilder.append_null(mut b: BooleanBuilder)
```

<div class="ref-item" id="arrow-BooleanBuilder-append_option" data-of="arrow.BooleanBuilder"><a class="ref-name" href="#arrow-BooleanBuilder-append_option">arrow.BooleanBuilder.append_option</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/builder.blood#L495" target="_blank" rel="noopener" title="arrow.BooleanBuilder.append_option on GitHub">pkg/arrow/builder.blood ↗</a></div>

```blood sig
pub fn BooleanBuilder.append_option(mut b: BooleanBuilder, v: Option<bool>)
```

<div class="ref-item" id="arrow-BooleanBuilder-finish" data-of="arrow.BooleanBuilder"><a class="ref-name" href="#arrow-BooleanBuilder-finish">arrow.BooleanBuilder.finish</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/builder.blood#L502" target="_blank" rel="noopener" title="arrow.BooleanBuilder.finish on GitHub">pkg/arrow/builder.blood ↗</a></div>

```blood sig
pub fn BooleanBuilder.finish(move b: BooleanBuilder) -> Array
```

<div class="ref-item" id="arrow-BooleanBuilder-len" data-of="arrow.BooleanBuilder"><a class="ref-name" href="#arrow-BooleanBuilder-len">arrow.BooleanBuilder.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/builder.blood#L478" target="_blank" rel="noopener" title="arrow.BooleanBuilder.len on GitHub">pkg/arrow/builder.blood ↗</a></div>

```blood sig
pub fn BooleanBuilder.len(b: BooleanBuilder) -> u64
```

<div class="ref-item" id="arrow-BooleanBuilder-new" data-of="arrow.BooleanBuilder"><a class="ref-name" href="#arrow-BooleanBuilder-new">arrow.BooleanBuilder.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/builder.blood#L468" target="_blank" rel="noopener" title="arrow.BooleanBuilder.new on GitHub">pkg/arrow/builder.blood ↗</a></div>

```blood sig
pub fn BooleanBuilder.new() -> BooleanBuilder
```

<div class="ref-item" id="arrow-BooleanBuilder-with_capacity" data-of="arrow.BooleanBuilder"><a class="ref-name" href="#arrow-BooleanBuilder-with_capacity">arrow.BooleanBuilder.with_capacity</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/builder.blood#L473" target="_blank" rel="noopener" title="arrow.BooleanBuilder.with_capacity on GitHub">pkg/arrow/builder.blood ↗</a></div>

```blood sig
pub fn BooleanBuilder.with_capacity(cap: u64) -> BooleanBuilder
```

</div>

<div class="ref-item" id="arrow-BoolView"><a class="ref-name" href="#arrow-BoolView">arrow.BoolView</a><a class="ref-of" href="#of-arrow-BoolView">10 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L131" target="_blank" rel="noopener" title="arrow.BoolView on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub struct BoolView
```

Zero-copy borrowed view of a boolean column.

<div class="ref-members" id="of-arrow-BoolView">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="arrow-BoolView-bit_offset" data-of="arrow.BoolView"><a class="ref-name" href="#arrow-BoolView-bit_offset">arrow.BoolView.bit_offset</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L279" target="_blank" rel="noopener" title="arrow.BoolView.bit_offset on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn BoolView.bit_offset(v: BoolView) -> u64
```

<div class="ref-item" id="arrow-BoolView-from_parts" data-of="arrow.BoolView"><a class="ref-name" href="#arrow-BoolView-from_parts">arrow.BoolView.from_parts</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L263" target="_blank" rel="noopener" title="arrow.BoolView.from_parts on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn BoolView.from_parts(values: [u8], nulls: NullView, bit_offset: u64, len: u64 ) -> BoolView from { values, nulls } fails { Error }
```

<div class="ref-item" id="arrow-BoolView-is_valid" data-of="arrow.BoolView"><a class="ref-name" href="#arrow-BoolView-is_valid">arrow.BoolView.is_valid</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L291" target="_blank" rel="noopener" title="arrow.BoolView.is_valid on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn BoolView.is_valid(v: BoolView, i: u64) -> bool requires i < v.len
```

<div class="ref-item" id="arrow-BoolView-len" data-of="arrow.BoolView"><a class="ref-name" href="#arrow-BoolView-len">arrow.BoolView.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L276" target="_blank" rel="noopener" title="arrow.BoolView.len on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn BoolView.len(v: BoolView) -> u64
```

<div class="ref-item" id="arrow-BoolView-null_count" data-of="arrow.BoolView"><a class="ref-name" href="#arrow-BoolView-null_count">arrow.BoolView.null_count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L288" target="_blank" rel="noopener" title="arrow.BoolView.null_count on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn BoolView.null_count(v: BoolView) -> u64
```

<div class="ref-item" id="arrow-BoolView-nulls" data-of="arrow.BoolView"><a class="ref-name" href="#arrow-BoolView-nulls">arrow.BoolView.nulls</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L285" target="_blank" rel="noopener" title="arrow.BoolView.nulls on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn BoolView.nulls(v: BoolView) -> NullView from { v }
```

<div class="ref-item" id="arrow-BoolView-raw_values" data-of="arrow.BoolView"><a class="ref-name" href="#arrow-BoolView-raw_values">arrow.BoolView.raw_values</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L282" target="_blank" rel="noopener" title="arrow.BoolView.raw_values on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn BoolView.raw_values(v: BoolView) -> [u8] from { v }
```

<div class="ref-item" id="arrow-BoolView-slice" data-of="arrow.BoolView"><a class="ref-name" href="#arrow-BoolView-slice">arrow.BoolView.slice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L300" target="_blank" rel="noopener" title="arrow.BoolView.slice on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn BoolView.slice(v: BoolView, offset: u64, len: u64) -> BoolView from { v } fails { Error }
```

<div class="ref-item" id="arrow-BoolView-to_owned" data-of="arrow.BoolView"><a class="ref-name" href="#arrow-BoolView-to_owned">arrow.BoolView.to_owned</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L306" target="_blank" rel="noopener" title="arrow.BoolView.to_owned on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn BoolView.to_owned(v: BoolView) -> BooleanArray
```

<div class="ref-item" id="arrow-BoolView-value" data-of="arrow.BoolView"><a class="ref-name" href="#arrow-BoolView-value">arrow.BoolView.value</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L296" target="_blank" rel="noopener" title="arrow.BoolView.value on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn BoolView.value(v: BoolView, i: u64) -> bool requires i < v.len
```

</div>

<div class="ref-item" id="arrow-Buffer"><a class="ref-name" href="#arrow-Buffer">arrow.Buffer</a><a class="ref-of" href="#of-arrow-Buffer">12 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/buffer.blood#L10" target="_blank" rel="noopener" title="arrow.Buffer on GitHub">pkg/arrow/buffer.blood ↗</a></div>

```blood sig
pub struct Buffer
```

Owned byte buffer with an active byte window `[offset, offset + len)`.
Slicing via `into_slice` adjusts `offset` and `len` in O(1) without copying.

<div class="ref-members" id="of-arrow-Buffer">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="arrow-Buffer-as_bytes" data-of="arrow.Buffer"><a class="ref-name" href="#arrow-Buffer-as_bytes">arrow.Buffer.as_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/buffer.blood#L72" target="_blank" rel="noopener" title="arrow.Buffer.as_bytes on GitHub">pkg/arrow/buffer.blood ↗</a></div>

```blood sig
pub fn Buffer.as_bytes(b: Buffer) -> [u8] from { b }
```

Borrow the active byte slice `[offset..offset + len]` without copying.

<div class="ref-item" id="arrow-Buffer-empty" data-of="arrow.Buffer"><a class="ref-name" href="#arrow-Buffer-empty">arrow.Buffer.empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/buffer.blood#L24" target="_blank" rel="noopener" title="arrow.Buffer.empty on GitHub">pkg/arrow/buffer.blood ↗</a></div>

```blood sig
pub fn Buffer.empty() -> Buffer
```

Empty owned buffer (allocates nothing).

<div class="ref-item" id="arrow-Buffer-eq_bytes" data-of="arrow.Buffer"><a class="ref-name" href="#arrow-Buffer-eq_bytes">arrow.Buffer.eq_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/buffer.blood#L103" target="_blank" rel="noopener" title="arrow.Buffer.eq_bytes on GitHub">pkg/arrow/buffer.blood ↗</a></div>

```blood sig
pub fn Buffer.eq_bytes(a: Buffer, b: Buffer) -> bool
```

Exact byte-for-byte equality of active windows.

<div class="ref-item" id="arrow-Buffer-from_bytes" data-of="arrow.Buffer"><a class="ref-name" href="#arrow-Buffer-from_bytes">arrow.Buffer.from_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/buffer.blood#L42" target="_blank" rel="noopener" title="arrow.Buffer.from_bytes on GitHub">pkg/arrow/buffer.blood ↗</a></div>

```blood sig
pub fn Buffer.from_bytes(move bytes: std.bytes.Bytes) -> Buffer
```

Adopts a `std.bytes.Bytes` directly with zero copies.

<div class="ref-item" id="arrow-Buffer-from_slice" data-of="arrow.Buffer"><a class="ref-name" href="#arrow-Buffer-from_slice">arrow.Buffer.from_slice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/buffer.blood#L49" target="_blank" rel="noopener" title="arrow.Buffer.from_slice on GitHub">pkg/arrow/buffer.blood ↗</a></div>

```blood sig
pub fn Buffer.from_slice(src: [u8]) -> Buffer
```

Copies a `[u8]` slice into a new owned `Buffer`.

<div class="ref-item" id="arrow-Buffer-into_slice" data-of="arrow.Buffer"><a class="ref-name" href="#arrow-Buffer-into_slice">arrow.Buffer.into_slice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/buffer.blood#L84" target="_blank" rel="noopener" title="arrow.Buffer.into_slice on GitHub">pkg/arrow/buffer.blood ↗</a></div>

```blood sig
pub fn Buffer.into_slice(move b: Buffer, start: u64, len: u64) -> Buffer fails { Error }
```

O(1) zero-copy owned slice: narrows the active window in place.

<div class="ref-item" id="arrow-Buffer-is_empty" data-of="arrow.Buffer"><a class="ref-name" href="#arrow-Buffer-is_empty">arrow.Buffer.is_empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/buffer.blood#L66" target="_blank" rel="noopener" title="arrow.Buffer.is_empty on GitHub">pkg/arrow/buffer.blood ↗</a></div>

```blood sig
pub fn Buffer.is_empty(b: Buffer) -> bool
```

True iff `b` has zero active bytes.

<div class="ref-item" id="arrow-Buffer-len" data-of="arrow.Buffer"><a class="ref-name" href="#arrow-Buffer-len">arrow.Buffer.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/buffer.blood#L60" target="_blank" rel="noopener" title="arrow.Buffer.len on GitHub">pkg/arrow/buffer.blood ↗</a></div>

```blood sig
pub fn Buffer.len(b: Buffer) -> u64
```

Active byte length of `b`.

<div class="ref-item" id="arrow-Buffer-slice" data-of="arrow.Buffer"><a class="ref-name" href="#arrow-Buffer-slice">arrow.Buffer.slice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/buffer.blood#L93" target="_blank" rel="noopener" title="arrow.Buffer.slice on GitHub">pkg/arrow/buffer.blood ↗</a></div>

```blood sig
pub fn Buffer.slice(b: Buffer, start: u64, len: u64) -> Buffer fails { Error }
```

Copies the subrange `[start..start + len]` into a compact owned `Buffer`.

<div class="ref-item" id="arrow-Buffer-view" data-of="arrow.Buffer"><a class="ref-name" href="#arrow-Buffer-view">arrow.Buffer.view</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/buffer.blood#L78" target="_blank" rel="noopener" title="arrow.Buffer.view on GitHub">pkg/arrow/buffer.blood ↗</a></div>

```blood sig
pub fn Buffer.view(b: Buffer) -> BufferView from { b }
```

Borrow as a zero-copy `BufferView`.

<div class="ref-item" id="arrow-Buffer-with_capacity" data-of="arrow.Buffer"><a class="ref-name" href="#arrow-Buffer-with_capacity">arrow.Buffer.with_capacity</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/buffer.blood#L30" target="_blank" rel="noopener" title="arrow.Buffer.with_capacity on GitHub">pkg/arrow/buffer.blood ↗</a></div>

```blood sig
pub fn Buffer.with_capacity(cap: u64) -> Buffer
```

Owned buffer with preallocated capacity and length 0.

<div class="ref-item" id="arrow-Buffer-zeroed" data-of="arrow.Buffer"><a class="ref-name" href="#arrow-Buffer-zeroed">arrow.Buffer.zeroed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/buffer.blood#L36" target="_blank" rel="noopener" title="arrow.Buffer.zeroed on GitHub">pkg/arrow/buffer.blood ↗</a></div>

```blood sig
pub fn Buffer.zeroed(len: u64) -> Buffer
```

Owned buffer of `len` zero-initialized bytes.

</div>

<div class="ref-item" id="arrow-BufferView"><a class="ref-name" href="#arrow-BufferView">arrow.BufferView</a><a class="ref-of" href="#of-arrow-BufferView">6 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/buffer.blood#L18" target="_blank" rel="noopener" title="arrow.BufferView on GitHub">pkg/arrow/buffer.blood ↗</a></div>

```blood sig
pub struct BufferView
```

Zero-copy borrowed byte buffer view.

<div class="ref-members" id="of-arrow-BufferView">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="arrow-BufferView-as_bytes" data-of="arrow.BufferView"><a class="ref-name" href="#arrow-BufferView-as_bytes">arrow.BufferView.as_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/buffer.blood#L126" target="_blank" rel="noopener" title="arrow.BufferView.as_bytes on GitHub">pkg/arrow/buffer.blood ↗</a></div>

```blood sig
pub fn BufferView.as_bytes(v: BufferView) -> [u8] from { v }
```

<div class="ref-item" id="arrow-BufferView-from_slice" data-of="arrow.BufferView"><a class="ref-name" href="#arrow-BufferView-from_slice">arrow.BufferView.from_slice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/buffer.blood#L111" target="_blank" rel="noopener" title="arrow.BufferView.from_slice on GitHub">pkg/arrow/buffer.blood ↗</a></div>

```blood sig
pub fn BufferView.from_slice(data: [u8]) -> BufferView from { data }
```

Construct a `BufferView` directly over a borrowed `[u8]` slice.

<div class="ref-item" id="arrow-BufferView-is_empty" data-of="arrow.BufferView"><a class="ref-name" href="#arrow-BufferView-is_empty">arrow.BufferView.is_empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/buffer.blood#L121" target="_blank" rel="noopener" title="arrow.BufferView.is_empty on GitHub">pkg/arrow/buffer.blood ↗</a></div>

```blood sig
pub fn BufferView.is_empty(v: BufferView) -> bool
```

<div class="ref-item" id="arrow-BufferView-len" data-of="arrow.BufferView"><a class="ref-name" href="#arrow-BufferView-len">arrow.BufferView.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/buffer.blood#L116" target="_blank" rel="noopener" title="arrow.BufferView.len on GitHub">pkg/arrow/buffer.blood ↗</a></div>

```blood sig
pub fn BufferView.len(v: BufferView) -> u64
```

<div class="ref-item" id="arrow-BufferView-slice" data-of="arrow.BufferView"><a class="ref-name" href="#arrow-BufferView-slice">arrow.BufferView.slice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/buffer.blood#L132" target="_blank" rel="noopener" title="arrow.BufferView.slice on GitHub">pkg/arrow/buffer.blood ↗</a></div>

```blood sig
pub fn BufferView.slice(v: BufferView, start: u64, len: u64) -> BufferView from { v } fails { Error }
```

O(1) zero-copy sub-view.

<div class="ref-item" id="arrow-BufferView-to_owned" data-of="arrow.BufferView"><a class="ref-name" href="#arrow-BufferView-to_owned">arrow.BufferView.to_owned</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/buffer.blood#L141" target="_blank" rel="noopener" title="arrow.BufferView.to_owned on GitHub">pkg/arrow/buffer.blood ↗</a></div>

```blood sig
pub fn BufferView.to_owned(v: BufferView) -> Buffer
```

Materialize a `BufferView` into an owned `Buffer`.

</div>

<div class="ref-item" id="arrow-ColumnSpan"><a class="ref-name" href="#arrow-ColumnSpan">arrow.ColumnSpan</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/batch.blood#L13" target="_blank" rel="noopener" title="arrow.ColumnSpan on GitHub">pkg/arrow/batch.blood ↗</a></div>

```blood sig
pub struct ColumnSpan { null_start: u64, null_len: u64, null_count: u64, buf1_start: u64, buf1_len: u64, buf2_start: u64, buf2_len: u64 }
```

Zero-copy byte-range descriptor for a single flat column inside an IPC body buffer.

<div class="ref-item" id="arrow-DictEntry"><a class="ref-name" href="#arrow-DictEntry">arrow.DictEntry</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/ipc/message.blood#L114" target="_blank" rel="noopener" title="arrow.DictEntry on GitHub">pkg/arrow/ipc/message.blood ↗</a></div>

```blood sig
pub struct DictEntry { id: i64, values: Array }
```

An IPC dictionary entry stored by ID while reading a stream or file.

<div class="ref-item" id="arrow-DictionaryArray"><a class="ref-name" href="#arrow-DictionaryArray">arrow.DictionaryArray</a><a class="ref-of" href="#of-arrow-DictionaryArray">11 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L102" target="_blank" rel="noopener" title="arrow.DictionaryArray on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub struct DictionaryArray
```

Owned dictionary-encoded array (`keys` index into `values`).

<div class="ref-members" id="of-arrow-DictionaryArray">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="arrow-DictionaryArray-from_parts" data-of="arrow.DictionaryArray"><a class="ref-name" href="#arrow-DictionaryArray-from_parts">arrow.DictionaryArray.from_parts</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L1402" target="_blank" rel="noopener" title="arrow.DictionaryArray.from_parts on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn DictionaryArray.from_parts(key_type: DictKeyType, ordered: bool, move keys: PrimitiveArray, move values: Array ) -> DictionaryArray fails { Error }
```

<div class="ref-item" id="arrow-DictionaryArray-into_slice" data-of="arrow.DictionaryArray"><a class="ref-name" href="#arrow-DictionaryArray-into_slice">arrow.DictionaryArray.into_slice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L1452" target="_blank" rel="noopener" title="arrow.DictionaryArray.into_slice on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn DictionaryArray.into_slice(move a: DictionaryArray, offset: u64, len: u64) -> DictionaryArray fails { Error }
```

<div class="ref-item" id="arrow-DictionaryArray-is_ordered" data-of="arrow.DictionaryArray"><a class="ref-name" href="#arrow-DictionaryArray-is_ordered">arrow.DictionaryArray.is_ordered</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L1422" target="_blank" rel="noopener" title="arrow.DictionaryArray.is_ordered on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn DictionaryArray.is_ordered(a: DictionaryArray) -> bool
```

<div class="ref-item" id="arrow-DictionaryArray-is_valid" data-of="arrow.DictionaryArray"><a class="ref-name" href="#arrow-DictionaryArray-is_valid">arrow.DictionaryArray.is_valid</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L1434" target="_blank" rel="noopener" title="arrow.DictionaryArray.is_valid on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn DictionaryArray.is_valid(a: DictionaryArray, i: u64) -> bool requires i < a.keys.len()
```

<div class="ref-item" id="arrow-DictionaryArray-key_index" data-of="arrow.DictionaryArray"><a class="ref-name" href="#arrow-DictionaryArray-key_index">arrow.DictionaryArray.key_index</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L1439" target="_blank" rel="noopener" title="arrow.DictionaryArray.key_index on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn DictionaryArray.key_index(a: DictionaryArray, i: u64) -> u64 requires i < a.keys.len()
```

Read the dictionary value index at row `i` (caller guarantees `a.is_valid(i)`).

<div class="ref-item" id="arrow-DictionaryArray-key_type" data-of="arrow.DictionaryArray"><a class="ref-name" href="#arrow-DictionaryArray-key_type">arrow.DictionaryArray.key_type</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L1419" target="_blank" rel="noopener" title="arrow.DictionaryArray.key_type on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn DictionaryArray.key_type(a: DictionaryArray) -> DictKeyType
```

<div class="ref-item" id="arrow-DictionaryArray-keys" data-of="arrow.DictionaryArray"><a class="ref-name" href="#arrow-DictionaryArray-keys">arrow.DictionaryArray.keys</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L1425" target="_blank" rel="noopener" title="arrow.DictionaryArray.keys on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn DictionaryArray.keys(a: DictionaryArray) -> view PrimitiveArray from { a }
```

<div class="ref-item" id="arrow-DictionaryArray-len" data-of="arrow.DictionaryArray"><a class="ref-name" href="#arrow-DictionaryArray-len">arrow.DictionaryArray.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L1416" target="_blank" rel="noopener" title="arrow.DictionaryArray.len on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn DictionaryArray.len(a: DictionaryArray) -> u64
```

<div class="ref-item" id="arrow-DictionaryArray-null_count" data-of="arrow.DictionaryArray"><a class="ref-name" href="#arrow-DictionaryArray-null_count">arrow.DictionaryArray.null_count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L1431" target="_blank" rel="noopener" title="arrow.DictionaryArray.null_count on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn DictionaryArray.null_count(a: DictionaryArray) -> u64
```

<div class="ref-item" id="arrow-DictionaryArray-slice" data-of="arrow.DictionaryArray"><a class="ref-name" href="#arrow-DictionaryArray-slice">arrow.DictionaryArray.slice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L1457" target="_blank" rel="noopener" title="arrow.DictionaryArray.slice on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn DictionaryArray.slice(a: DictionaryArray, offset: u64, len: u64) -> DictionaryArray fails { Error }
```

<div class="ref-item" id="arrow-DictionaryArray-values" data-of="arrow.DictionaryArray"><a class="ref-name" href="#arrow-DictionaryArray-values">arrow.DictionaryArray.values</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L1428" target="_blank" rel="noopener" title="arrow.DictionaryArray.values on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn DictionaryArray.values(a: DictionaryArray) -> view Array from { a }
```

</div>

<div class="ref-item" id="arrow-EmittedDict"><a class="ref-name" href="#arrow-EmittedDict">arrow.EmittedDict</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/ipc/message.blood#L1095" target="_blank" rel="noopener" title="arrow.EmittedDict on GitHub">pkg/arrow/ipc/message.blood ↗</a></div>

```blood sig
pub struct EmittedDict { id: i64, len: u64, value_type: DataType, raw_bytes: std.bytes.Bytes, .. }
```

Track an emitted dictionary ID along with a fingerprint of its serialized values
so identical dictionaries reuse their prior message and conflicts/replacements are detected.
`value_type` stores resolved post-order `dict_id`s on nested dictionary fields.

<div class="ref-item" id="arrow-EncapsulatedMessage"><a class="ref-name" href="#arrow-EncapsulatedMessage">arrow.EncapsulatedMessage</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/ipc/message.blood#L121" target="_blank" rel="noopener" title="arrow.EncapsulatedMessage on GitHub">pkg/arrow/ipc/message.blood ↗</a></div>

```blood sig
pub struct EncapsulatedMessage { header_type: u8, fb_start: u64, fb_len: u64, body_start: u64, body_len: u64, next_pos: u64 }
```

Parsed encapsulated IPC message header pointing into the original `[u8]` slice.

<div class="ref-item" id="arrow-FbBuilder"><a class="ref-name" href="#arrow-FbBuilder">arrow.FbBuilder</a><a class="ref-of" href="#of-arrow-FbBuilder">22 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/flatbuf.blood#L217" target="_blank" rel="noopener" title="arrow.FbBuilder on GitHub">pkg/arrow/flatbuf.blood ↗</a></div>

```blood sig
pub struct FbBuilder { buf: std.bytes.Bytes, .. }
```

Pure-Blood FlatBuffers builder growing back-to-front in a single contiguous `Bytes` buffer.
Offsets returned by `create_*` and `end_table` are measured backwards from `buf.len()`,
matching the standard FlatBuffers builder convention.

<div class="ref-members" id="of-arrow-FbBuilder">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="arrow-FbBuilder-add_bool" data-of="arrow.FbBuilder"><a class="ref-name" href="#arrow-FbBuilder-add_bool">arrow.FbBuilder.add_bool</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/flatbuf.blood#L383" target="_blank" rel="noopener" title="arrow.FbBuilder.add_bool on GitHub">pkg/arrow/flatbuf.blood ↗</a></div>

```blood sig
pub fn FbBuilder.add_bool(mut b: FbBuilder, slot: u64, v: bool)
```

<div class="ref-item" id="arrow-FbBuilder-add_i16" data-of="arrow.FbBuilder"><a class="ref-name" href="#arrow-FbBuilder-add_i16">arrow.FbBuilder.add_i16</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/flatbuf.blood#L391" target="_blank" rel="noopener" title="arrow.FbBuilder.add_i16 on GitHub">pkg/arrow/flatbuf.blood ↗</a></div>

```blood sig
pub fn FbBuilder.add_i16(mut b: FbBuilder, slot: u64, v: i16)
```

<div class="ref-item" id="arrow-FbBuilder-add_i32" data-of="arrow.FbBuilder"><a class="ref-name" href="#arrow-FbBuilder-add_i32">arrow.FbBuilder.add_i32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/flatbuf.blood#L396" target="_blank" rel="noopener" title="arrow.FbBuilder.add_i32 on GitHub">pkg/arrow/flatbuf.blood ↗</a></div>

```blood sig
pub fn FbBuilder.add_i32(mut b: FbBuilder, slot: u64, v: i32)
```

<div class="ref-item" id="arrow-FbBuilder-add_i64" data-of="arrow.FbBuilder"><a class="ref-name" href="#arrow-FbBuilder-add_i64">arrow.FbBuilder.add_i64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/flatbuf.blood#L401" target="_blank" rel="noopener" title="arrow.FbBuilder.add_i64 on GitHub">pkg/arrow/flatbuf.blood ↗</a></div>

```blood sig
pub fn FbBuilder.add_i64(mut b: FbBuilder, slot: u64, v: i64)
```

<div class="ref-item" id="arrow-FbBuilder-add_i8" data-of="arrow.FbBuilder"><a class="ref-name" href="#arrow-FbBuilder-add_i8">arrow.FbBuilder.add_i8</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/flatbuf.blood#L387" target="_blank" rel="noopener" title="arrow.FbBuilder.add_i8 on GitHub">pkg/arrow/flatbuf.blood ↗</a></div>

```blood sig
pub fn FbBuilder.add_i8(mut b: FbBuilder, slot: u64, v: i8)
```

<div class="ref-item" id="arrow-FbBuilder-add_u8" data-of="arrow.FbBuilder"><a class="ref-name" href="#arrow-FbBuilder-add_u8">arrow.FbBuilder.add_u8</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/flatbuf.blood#L378" target="_blank" rel="noopener" title="arrow.FbBuilder.add_u8 on GitHub">pkg/arrow/flatbuf.blood ↗</a></div>

```blood sig
pub fn FbBuilder.add_u8(mut b: FbBuilder, slot: u64, v: u8)
```

Record a scalar `u8` at field slot `slot`.

<div class="ref-item" id="arrow-FbBuilder-add_uoffset" data-of="arrow.FbBuilder"><a class="ref-name" href="#arrow-FbBuilder-add_uoffset">arrow.FbBuilder.add_uoffset</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/flatbuf.blood#L407" target="_blank" rel="noopener" title="arrow.FbBuilder.add_uoffset on GitHub">pkg/arrow/flatbuf.blood ↗</a></div>

```blood sig
pub fn FbBuilder.add_uoffset(mut b: FbBuilder, slot: u64, target: u32)
```

Record a uoffset (table, string, or vector) at field slot `slot`.

<div class="ref-item" id="arrow-FbBuilder-create_i64_vector" data-of="arrow.FbBuilder"><a class="ref-name" href="#arrow-FbBuilder-create_i64_vector">arrow.FbBuilder.create_i64_vector</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/flatbuf.blood#L341" target="_blank" rel="noopener" title="arrow.FbBuilder.create_i64_vector on GitHub">pkg/arrow/flatbuf.blood ↗</a></div>

```blood sig
pub fn FbBuilder.create_i64_vector(mut b: FbBuilder, vals: [i64]) -> u32
```

Write a vector of `i64` scalars in forward order.

<div class="ref-item" id="arrow-FbBuilder-create_offset_vector" data-of="arrow.FbBuilder"><a class="ref-name" href="#arrow-FbBuilder-create_offset_vector">arrow.FbBuilder.create_offset_vector</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/flatbuf.blood#L328" target="_blank" rel="noopener" title="arrow.FbBuilder.create_offset_vector on GitHub">pkg/arrow/flatbuf.blood ↗</a></div>

```blood sig
pub fn FbBuilder.create_offset_vector(mut b: FbBuilder, offsets: [u32]) -> u32
```

Write a vector of table uoffsets (in forward order `offsets[0..n]`).

<div class="ref-item" id="arrow-FbBuilder-create_string" data-of="arrow.FbBuilder"><a class="ref-name" href="#arrow-FbBuilder-create_string">arrow.FbBuilder.create_string</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/flatbuf.blood#L315" target="_blank" rel="noopener" title="arrow.FbBuilder.create_string on GitHub">pkg/arrow/flatbuf.blood ↗</a></div>

```blood sig
pub fn FbBuilder.create_string(mut b: FbBuilder, s: str) -> u32
```

Write a NUL-terminated FlatBuffers string and return its backwards uoffset.

<div class="ref-item" id="arrow-FbBuilder-create_struct_vector" data-of="arrow.FbBuilder"><a class="ref-name" href="#arrow-FbBuilder-create_struct_vector">arrow.FbBuilder.create_struct_vector</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/flatbuf.blood#L354" target="_blank" rel="noopener" title="arrow.FbBuilder.create_struct_vector on GitHub">pkg/arrow/flatbuf.blood ↗</a></div>

```blood sig
pub fn FbBuilder.create_struct_vector(mut b: FbBuilder, raw: [u8], count: u64, align: u64) -> u32
```

Write a vector of fixed-size structs whose pre-packed little-endian bytes are in `raw`.

<div class="ref-item" id="arrow-FbBuilder-end_table" data-of="arrow.FbBuilder"><a class="ref-name" href="#arrow-FbBuilder-end_table">arrow.FbBuilder.end_table</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/flatbuf.blood#L413" target="_blank" rel="noopener" title="arrow.FbBuilder.end_table on GitHub">pkg/arrow/flatbuf.blood ↗</a></div>

```blood sig
pub fn FbBuilder.end_table(mut b: FbBuilder) -> u32
```

Finalize the current table, writing its vtable and returning the table's backwards uoffset.

<div class="ref-item" id="arrow-FbBuilder-finish" data-of="arrow.FbBuilder"><a class="ref-name" href="#arrow-FbBuilder-finish">arrow.FbBuilder.finish</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/flatbuf.blood#L452" target="_blank" rel="noopener" title="arrow.FbBuilder.finish on GitHub">pkg/arrow/flatbuf.blood ↗</a></div>

```blood sig
pub fn FbBuilder.finish(mut b: FbBuilder, root_off: u32) -> [u8] from { b }
```

Finish the FlatBuffer with root table `root_off` and return the finalized byte slice.

<div class="ref-item" id="arrow-FbBuilder-offset" data-of="arrow.FbBuilder"><a class="ref-name" href="#arrow-FbBuilder-offset">arrow.FbBuilder.offset</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/flatbuf.blood#L238" target="_blank" rel="noopener" title="arrow.FbBuilder.offset on GitHub">pkg/arrow/flatbuf.blood ↗</a></div>

```blood sig
pub fn FbBuilder.offset(b: FbBuilder) -> u32
```

Number of bytes written so far (also the FlatBuffers backwards offset of the current head).

<div class="ref-item" id="arrow-FbBuilder-prep" data-of="arrow.FbBuilder"><a class="ref-name" href="#arrow-FbBuilder-prep">arrow.FbBuilder.prep</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/flatbuf.blood#L264" target="_blank" rel="noopener" title="arrow.FbBuilder.prep on GitHub">pkg/arrow/flatbuf.blood ↗</a></div>

```blood sig
pub fn FbBuilder.prep(mut b: FbBuilder, size: u64, additional_bytes: u64)
```

Align the buffer so that `used + additional_bytes` is a multiple of `size`, then reserve `additional_bytes`.

<div class="ref-item" id="arrow-FbBuilder-push_u16" data-of="arrow.FbBuilder"><a class="ref-name" href="#arrow-FbBuilder-push_u16">arrow.FbBuilder.push_u16</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/flatbuf.blood#L288" target="_blank" rel="noopener" title="arrow.FbBuilder.push_u16 on GitHub">pkg/arrow/flatbuf.blood ↗</a></div>

```blood sig
pub fn FbBuilder.push_u16(mut b: FbBuilder, v: u16)
```

<div class="ref-item" id="arrow-FbBuilder-push_u32" data-of="arrow.FbBuilder"><a class="ref-name" href="#arrow-FbBuilder-push_u32">arrow.FbBuilder.push_u32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/flatbuf.blood#L294" target="_blank" rel="noopener" title="arrow.FbBuilder.push_u32 on GitHub">pkg/arrow/flatbuf.blood ↗</a></div>

```blood sig
pub fn FbBuilder.push_u32(mut b: FbBuilder, v: u32)
```

<div class="ref-item" id="arrow-FbBuilder-push_u64" data-of="arrow.FbBuilder"><a class="ref-name" href="#arrow-FbBuilder-push_u64">arrow.FbBuilder.push_u64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/flatbuf.blood#L300" target="_blank" rel="noopener" title="arrow.FbBuilder.push_u64 on GitHub">pkg/arrow/flatbuf.blood ↗</a></div>

```blood sig
pub fn FbBuilder.push_u64(mut b: FbBuilder, v: u64)
```

<div class="ref-item" id="arrow-FbBuilder-push_u8" data-of="arrow.FbBuilder"><a class="ref-name" href="#arrow-FbBuilder-push_u8">arrow.FbBuilder.push_u8</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/flatbuf.blood#L282" target="_blank" rel="noopener" title="arrow.FbBuilder.push_u8 on GitHub">pkg/arrow/flatbuf.blood ↗</a></div>

```blood sig
pub fn FbBuilder.push_u8(mut b: FbBuilder, v: u8)
```

<div class="ref-item" id="arrow-FbBuilder-push_uoffset" data-of="arrow.FbBuilder"><a class="ref-name" href="#arrow-FbBuilder-push_uoffset">arrow.FbBuilder.push_uoffset</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/flatbuf.blood#L306" target="_blank" rel="noopener" title="arrow.FbBuilder.push_uoffset on GitHub">pkg/arrow/flatbuf.blood ↗</a></div>

```blood sig
pub fn FbBuilder.push_uoffset(mut b: FbBuilder, target: u32)
```

<div class="ref-item" id="arrow-FbBuilder-start_table" data-of="arrow.FbBuilder"><a class="ref-name" href="#arrow-FbBuilder-start_table">arrow.FbBuilder.start_table</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/flatbuf.blood#L369" target="_blank" rel="noopener" title="arrow.FbBuilder.start_table on GitHub">pkg/arrow/flatbuf.blood ↗</a></div>

```blood sig
pub fn FbBuilder.start_table(mut b: FbBuilder, num_fields: u64)
```

Begin building a FlatBuffers table with `num_fields` slots (slot index `k` maps to vtable offset `4 + 2*k`).

<div class="ref-item" id="arrow-FbBuilder-with_capacity" data-of="arrow.FbBuilder"><a class="ref-name" href="#arrow-FbBuilder-with_capacity">arrow.FbBuilder.with_capacity</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/flatbuf.blood#L225" target="_blank" rel="noopener" title="arrow.FbBuilder.with_capacity on GitHub">pkg/arrow/flatbuf.blood ↗</a></div>

```blood sig
pub fn FbBuilder.with_capacity(cap: u64) -> FbBuilder
```

</div>

<div class="ref-item" id="arrow-FbTable"><a class="ref-name" href="#arrow-FbTable">arrow.FbTable</a><a class="ref-of" href="#of-arrow-FbTable">17 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/flatbuf.blood#L14" target="_blank" rel="noopener" title="arrow.FbTable on GitHub">pkg/arrow/flatbuf.blood ↗</a></div>

```blood sig
pub struct FbTable { buf: [u8], .. }
```

Borrowed FlatBuffers table positioned at `pos` inside `buf`, with validated vtable bounds.

<div class="ref-members" id="of-arrow-FbTable">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="arrow-FbTable-at" data-of="arrow.FbTable"><a class="ref-name" href="#arrow-FbTable-at">arrow.FbTable.at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/flatbuf.blood#L23" target="_blank" rel="noopener" title="arrow.FbTable.at on GitHub">pkg/arrow/flatbuf.blood ↗</a></div>

```blood sig
pub fn FbTable.at(buf: [u8], pos: u64) -> FbTable from { buf } fails { Error }
```

Parse a FlatBuffers table located at byte offset `pos` in `buf`.

<div class="ref-item" id="arrow-FbTable-field_pos" data-of="arrow.FbTable"><a class="ref-name" href="#arrow-FbTable-field_pos">arrow.FbTable.field_pos</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/flatbuf.blood#L85" target="_blank" rel="noopener" title="arrow.FbTable.field_pos on GitHub">pkg/arrow/flatbuf.blood ↗</a></div>

```blood sig
pub fn FbTable.field_pos(t: FbTable, voff: u64) -> Option<u64> fails { Error }
```

Resolve vtable slot `voff` (e.g. 4, 6, 8, ...) to a byte position inside `t.buf`,
returning `.None` if absent (default value). Verifies `voff` is an even slot `>= 4` and at
least one byte lies inside `t.obj_len`.

<div class="ref-item" id="arrow-FbTable-get_bool" data-of="arrow.FbTable"><a class="ref-name" href="#arrow-FbTable-get_bool">arrow.FbTable.get_bool</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/flatbuf.blood#L109" target="_blank" rel="noopener" title="arrow.FbTable.get_bool on GitHub">pkg/arrow/flatbuf.blood ↗</a></div>

```blood sig
pub fn FbTable.get_bool(t: FbTable, voff: u64, default_val: bool) -> bool fails { Error }
```

<div class="ref-item" id="arrow-FbTable-get_i16" data-of="arrow.FbTable"><a class="ref-name" href="#arrow-FbTable-get_i16">arrow.FbTable.get_i16</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/flatbuf.blood#L114" target="_blank" rel="noopener" title="arrow.FbTable.get_i16 on GitHub">pkg/arrow/flatbuf.blood ↗</a></div>

```blood sig
pub fn FbTable.get_i16(t: FbTable, voff: u64, default_val: i16) -> i16 fails { Error }
```

<div class="ref-item" id="arrow-FbTable-get_i32" data-of="arrow.FbTable"><a class="ref-name" href="#arrow-FbTable-get_i32">arrow.FbTable.get_i32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/flatbuf.blood#L119" target="_blank" rel="noopener" title="arrow.FbTable.get_i32 on GitHub">pkg/arrow/flatbuf.blood ↗</a></div>

```blood sig
pub fn FbTable.get_i32(t: FbTable, voff: u64, default_val: i32) -> i32 fails { Error }
```

<div class="ref-item" id="arrow-FbTable-get_i64" data-of="arrow.FbTable"><a class="ref-name" href="#arrow-FbTable-get_i64">arrow.FbTable.get_i64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/flatbuf.blood#L124" target="_blank" rel="noopener" title="arrow.FbTable.get_i64 on GitHub">pkg/arrow/flatbuf.blood ↗</a></div>

```blood sig
pub fn FbTable.get_i64(t: FbTable, voff: u64, default_val: i64) -> i64 fails { Error }
```

<div class="ref-item" id="arrow-FbTable-get_i64_vec" data-of="arrow.FbTable"><a class="ref-name" href="#arrow-FbTable-get_i64_vec">arrow.FbTable.get_i64_vec</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/flatbuf.blood#L201" target="_blank" rel="noopener" title="arrow.FbTable.get_i64_vec on GitHub">pkg/arrow/flatbuf.blood ↗</a></div>

```blood sig
pub fn FbTable.get_i64_vec(t: FbTable, voff: u64) -> Vec<i64> fails { Error }
```

Read a vector of `i64` scalars (e.g. `Schema.features`).

<div class="ref-item" id="arrow-FbTable-get_i8" data-of="arrow.FbTable"><a class="ref-name" href="#arrow-FbTable-get_i8">arrow.FbTable.get_i8</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/flatbuf.blood#L105" target="_blank" rel="noopener" title="arrow.FbTable.get_i8 on GitHub">pkg/arrow/flatbuf.blood ↗</a></div>

```blood sig
pub fn FbTable.get_i8(t: FbTable, voff: u64, default_val: i8) -> i8 fails { Error }
```

<div class="ref-item" id="arrow-FbTable-get_str" data-of="arrow.FbTable"><a class="ref-name" href="#arrow-FbTable-get_str">arrow.FbTable.get_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/flatbuf.blood#L161" target="_blank" rel="noopener" title="arrow.FbTable.get_str on GitHub">pkg/arrow/flatbuf.blood ↗</a></div>

```blood sig
pub fn FbTable.get_str(t: FbTable, voff: u64) -> Option<str> fails { Error }
```

Follow a uoffset field at `voff` to a UTF-8 string (returned as an owned `str`).

<div class="ref-item" id="arrow-FbTable-get_str_bounded" data-of="arrow.FbTable"><a class="ref-name" href="#arrow-FbTable-get_str_bounded">arrow.FbTable.get_str_bounded</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/flatbuf.blood#L147" target="_blank" rel="noopener" title="arrow.FbTable.get_str_bounded on GitHub">pkg/arrow/flatbuf.blood ↗</a></div>

```blood sig
pub fn FbTable.get_str_bounded(t: FbTable, voff: u64, max_len: u64) -> Option<str> fails { Error }
```

Follow a uoffset field at `voff` to a UTF-8 string, rejecting strings longer than `max_len`
before allocating.

<div class="ref-item" id="arrow-FbTable-get_str_bytes" data-of="arrow.FbTable"><a class="ref-name" href="#arrow-FbTable-get_str_bytes">arrow.FbTable.get_str_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/flatbuf.blood#L136" target="_blank" rel="noopener" title="arrow.FbTable.get_str_bytes on GitHub">pkg/arrow/flatbuf.blood ↗</a></div>

```blood sig
pub fn FbTable.get_str_bytes(t: FbTable, voff: u64) -> Option<[u8]> from { t } fails { Error }
```

Follow a uoffset field at `voff` to a UTF-8 string's raw bytes without allocating.

<div class="ref-item" id="arrow-FbTable-get_struct_vec" data-of="arrow.FbTable"><a class="ref-name" href="#arrow-FbTable-get_struct_vec">arrow.FbTable.get_struct_vec</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/flatbuf.blood#L194" target="_blank" rel="noopener" title="arrow.FbTable.get_struct_vec on GitHub">pkg/arrow/flatbuf.blood ↗</a></div>

```blood sig
pub fn FbTable.get_struct_vec(t: FbTable, voff: u64, elem_size: u64) -> Option<([u8], u64)> from { t } fails { Error }
```

Return the raw byte slice of a vector of fixed-size structs (`elem_size` bytes each).

<div class="ref-item" id="arrow-FbTable-get_table" data-of="arrow.FbTable"><a class="ref-name" href="#arrow-FbTable-get_table">arrow.FbTable.get_table</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/flatbuf.blood#L130" target="_blank" rel="noopener" title="arrow.FbTable.get_table on GitHub">pkg/arrow/flatbuf.blood ↗</a></div>

```blood sig
pub fn FbTable.get_table(t: FbTable, voff: u64) -> Option<FbTable> from { t } fails { Error }
```

Follow a uoffset field at `voff` to a nested `FbTable`.

<div class="ref-item" id="arrow-FbTable-get_u8" data-of="arrow.FbTable"><a class="ref-name" href="#arrow-FbTable-get_u8">arrow.FbTable.get_u8</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/flatbuf.blood#L100" target="_blank" rel="noopener" title="arrow.FbTable.get_u8 on GitHub">pkg/arrow/flatbuf.blood ↗</a></div>

```blood sig
pub fn FbTable.get_u8(t: FbTable, voff: u64, default_val: u8) -> u8 fails { Error }
```

<div class="ref-item" id="arrow-FbTable-get_vec_header" data-of="arrow.FbTable"><a class="ref-name" href="#arrow-FbTable-get_vec_header">arrow.FbTable.get_vec_header</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/flatbuf.blood#L167" target="_blank" rel="noopener" title="arrow.FbTable.get_vec_header on GitHub">pkg/arrow/flatbuf.blood ↗</a></div>

```blood sig
pub fn FbTable.get_vec_header(t: FbTable, voff: u64, elem_size: u64) -> Option<(u64, u64)> fails { Error }
```

Resolve a vector field at `voff` with `elem_size`-byte elements, verifying all `count`
element slots lie within `t.buf`, and returning `(data_start, count)` or `.None` if absent.

<div class="ref-item" id="arrow-FbTable-root" data-of="arrow.FbTable"><a class="ref-name" href="#arrow-FbTable-root">arrow.FbTable.root</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/flatbuf.blood#L48" target="_blank" rel="noopener" title="arrow.FbTable.root on GitHub">pkg/arrow/flatbuf.blood ↗</a></div>

```blood sig
pub fn FbTable.root(buf: [u8]) -> FbTable from { buf } fails { Error }
```

Parse the root table of a FlatBuffer message (first 4 bytes are root uoffset).

<div class="ref-item" id="arrow-FbTable-vec_table_at" data-of="arrow.FbTable"><a class="ref-name" href="#arrow-FbTable-vec_table_at">arrow.FbTable.vec_table_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/flatbuf.blood#L182" target="_blank" rel="noopener" title="arrow.FbTable.vec_table_at on GitHub">pkg/arrow/flatbuf.blood ↗</a></div>

```blood sig
pub fn FbTable.vec_table_at(t: FbTable, data_start: u64, count: u64, idx: u64) -> FbTable from { t } fails { Error }
```

Read the `idx`-th table element from a vector of tables starting at `data_start`.

</div>

<div class="ref-item" id="arrow-Field"><a class="ref-name" href="#arrow-Field">arrow.Field</a><a class="ref-of" href="#of-arrow-Field">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/schema.blood#L69" target="_blank" rel="noopener" title="arrow.Field on GitHub">pkg/arrow/schema.blood ↗</a></div>

```blood sig
pub struct Field { name: str, data_type: DataType, nullable: bool, dict_id: std.Option<i64>, metadata: std.Vec<MetadataEntry> }
```

A named column or child field in an Arrow `Schema` or nested type.

<div class="ref-members" id="of-arrow-Field">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="arrow-Field-new" data-of="arrow.Field"><a class="ref-name" href="#arrow-Field-new">arrow.Field.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/schema.blood#L85" target="_blank" rel="noopener" title="arrow.Field.new on GitHub">pkg/arrow/schema.blood ↗</a></div>

```blood sig
pub fn Field.new(name: str, move data_type: DataType, nullable: bool) -> Field
```

Construct a field with default empty metadata and no dictionary ID.

<div class="ref-item" id="arrow-Field-new_dict" data-of="arrow.Field"><a class="ref-name" href="#arrow-Field-new_dict">arrow.Field.new_dict</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/schema.blood#L90" target="_blank" rel="noopener" title="arrow.Field.new_dict on GitHub">pkg/arrow/schema.blood ↗</a></div>

```blood sig
pub fn Field.new_dict(name: str, move data_type: DataType, nullable: bool, dict_id: i64) -> Field
```

Construct a dictionary-encoded field with an explicit IPC dictionary ID.

</div>

<div class="ref-item" id="arrow-FileBlock"><a class="ref-name" href="#arrow-FileBlock">arrow.FileBlock</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/ipc/file.blood#L11" target="_blank" rel="noopener" title="arrow.FileBlock on GitHub">pkg/arrow/ipc/file.blood ↗</a></div>

```blood sig
pub struct FileBlock { offset: u64, meta_len: u64, body_len: u64 }
```

Metadata block locator stored in an Arrow IPC `Footer`.

<div class="ref-item" id="arrow-FileReader"><a class="ref-name" href="#arrow-FileReader">arrow.FileReader</a><a class="ref-of" href="#of-arrow-FileReader">6 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/ipc/file.blood#L107" target="_blank" rel="noopener" title="arrow.FileReader on GitHub">pkg/arrow/ipc/file.blood ↗</a></div>

```blood sig
pub struct FileReader
```

Random-access Arrow IPC File (Feather v2) reader.

<div class="ref-members" id="of-arrow-FileReader">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="arrow-FileReader-new" data-of="arrow.FileReader"><a class="ref-name" href="#arrow-FileReader-new">arrow.FileReader.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/ipc/file.blood#L156" target="_blank" rel="noopener" title="arrow.FileReader.new on GitHub">pkg/arrow/ipc/file.blood ↗</a></div>

```blood sig
pub fn FileReader.new(src: [u8]) -> FileReader fails { Error }
```

Open an Arrow IPC File by validating leading/trailing magic, reading the Footer,
rejecting overlapping or zero-metadata blocks, and loading any dictionary blocks.

<div class="ref-item" id="arrow-FileReader-num_batches" data-of="arrow.FileReader"><a class="ref-name" href="#arrow-FileReader-num_batches">arrow.FileReader.num_batches</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/ipc/file.blood#L227" target="_blank" rel="noopener" title="arrow.FileReader.num_batches on GitHub">pkg/arrow/ipc/file.blood ↗</a></div>

```blood sig
pub fn FileReader.num_batches(r: FileReader) -> u64
```

<div class="ref-item" id="arrow-FileReader-read_batch" data-of="arrow.FileReader"><a class="ref-name" href="#arrow-FileReader-read_batch">arrow.FileReader.read_batch</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/ipc/file.blood#L261" target="_blank" rel="noopener" title="arrow.FileReader.read_batch on GitHub">pkg/arrow/ipc/file.blood ↗</a></div>

```blood sig
pub fn FileReader.read_batch(mut r: FileReader, src: [u8], idx: u64) -> RecordBatch fails { Error }
```

Random-access owned decode of RecordBatch `idx`, enforcing per-batch data and metadata limits.

<div class="ref-item" id="arrow-FileReader-read_batch_layout" data-of="arrow.FileReader"><a class="ref-name" href="#arrow-FileReader-read_batch_layout">arrow.FileReader.read_batch_layout</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/ipc/file.blood#L267" target="_blank" rel="noopener" title="arrow.FileReader.read_batch_layout on GitHub">pkg/arrow/ipc/file.blood ↗</a></div>

```blood sig
pub fn FileReader.read_batch_layout(r: FileReader, src: [u8], idx: u64) -> BatchLayout fails { Error }
```

Random-access zero-copy `BatchLayout` decode of uncompressed flat RecordBatch `idx`.

<div class="ref-item" id="arrow-FileReader-schema" data-of="arrow.FileReader"><a class="ref-name" href="#arrow-FileReader-schema">arrow.FileReader.schema</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/ipc/file.blood#L224" target="_blank" rel="noopener" title="arrow.FileReader.schema on GitHub">pkg/arrow/ipc/file.blood ↗</a></div>

```blood sig
pub fn FileReader.schema(r: FileReader) -> view Schema from { r }
```

<div class="ref-item" id="arrow-FileReader-with_options" data-of="arrow.FileReader"><a class="ref-name" href="#arrow-FileReader-with_options">arrow.FileReader.with_options</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/ipc/file.blood#L160" target="_blank" rel="noopener" title="arrow.FileReader.with_options on GitHub">pkg/arrow/ipc/file.blood ↗</a></div>

```blood sig
pub fn FileReader.with_options(src: [u8], options: IpcReadOptions) -> FileReader fails { Error }
```

</div>

<div class="ref-item" id="arrow-FileWriter"><a class="ref-name" href="#arrow-FileWriter">arrow.FileWriter</a><a class="ref-of" href="#of-arrow-FileWriter">4 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/ipc/file.blood#L18" target="_blank" rel="noopener" title="arrow.FileWriter on GitHub">pkg/arrow/ipc/file.blood ↗</a></div>

```blood sig
pub struct FileWriter
```

Arrow IPC File (Feather v2) writer.

<div class="ref-members" id="of-arrow-FileWriter">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="arrow-FileWriter-finish" data-of="arrow.FileWriter"><a class="ref-name" href="#arrow-FileWriter-finish">arrow.FileWriter.finish</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/ipc/file.blood#L69" target="_blank" rel="noopener" title="arrow.FileWriter.finish on GitHub">pkg/arrow/ipc/file.blood ↗</a></div>

```blood sig
pub fn FileWriter.finish(move w: FileWriter) -> std.bytes.Bytes fails { Error }
```

Finalize the Arrow IPC File by writing EOS, Footer FlatBuffer, footer_len, and trailing `ARROW1`.

<div class="ref-item" id="arrow-FileWriter-new" data-of="arrow.FileWriter"><a class="ref-name" href="#arrow-FileWriter-new">arrow.FileWriter.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/ipc/file.blood#L28" target="_blank" rel="noopener" title="arrow.FileWriter.new on GitHub">pkg/arrow/ipc/file.blood ↗</a></div>

```blood sig
pub fn FileWriter.new(move schema: Schema) -> FileWriter fails { Error }
```

<div class="ref-item" id="arrow-FileWriter-with_options" data-of="arrow.FileWriter"><a class="ref-name" href="#arrow-FileWriter-with_options">arrow.FileWriter.with_options</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/ipc/file.blood#L32" target="_blank" rel="noopener" title="arrow.FileWriter.with_options on GitHub">pkg/arrow/ipc/file.blood ↗</a></div>

```blood sig
pub fn FileWriter.with_options(move schema: Schema, options: IpcWriteOptions) -> FileWriter fails { Error }
```

<div class="ref-item" id="arrow-FileWriter-write_batch" data-of="arrow.FileWriter"><a class="ref-name" href="#arrow-FileWriter-write_batch">arrow.FileWriter.write_batch</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/ipc/file.blood#L49" target="_blank" rel="noopener" title="arrow.FileWriter.write_batch on GitHub">pkg/arrow/ipc/file.blood ↗</a></div>

```blood sig
pub fn FileWriter.write_batch(mut w: FileWriter, batch: RecordBatch) fails { Error }
```

</div>

<div class="ref-item" id="arrow-FixedSizeBinaryArray"><a class="ref-name" href="#arrow-FixedSizeBinaryArray">arrow.FixedSizeBinaryArray</a><a class="ref-of" href="#of-arrow-FixedSizeBinaryArray">11 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L63" target="_blank" rel="noopener" title="arrow.FixedSizeBinaryArray on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub struct FixedSizeBinaryArray
```

Owned fixed-size binary array (`byte_width` bytes per element).

<div class="ref-members" id="of-arrow-FixedSizeBinaryArray">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="arrow-FixedSizeBinaryArray-byte_width" data-of="arrow.FixedSizeBinaryArray"><a class="ref-name" href="#arrow-FixedSizeBinaryArray-byte_width">arrow.FixedSizeBinaryArray.byte_width</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L993" target="_blank" rel="noopener" title="arrow.FixedSizeBinaryArray.byte_width on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn FixedSizeBinaryArray.byte_width(a: FixedSizeBinaryArray) -> u64
```

<div class="ref-item" id="arrow-FixedSizeBinaryArray-bytes_at" data-of="arrow.FixedSizeBinaryArray"><a class="ref-name" href="#arrow-FixedSizeBinaryArray-bytes_at">arrow.FixedSizeBinaryArray.bytes_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L1011" target="_blank" rel="noopener" title="arrow.FixedSizeBinaryArray.bytes_at on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn FixedSizeBinaryArray.bytes_at(a: FixedSizeBinaryArray, i: u64) -> [u8] from { a } requires i < a.len
```

<div class="ref-item" id="arrow-FixedSizeBinaryArray-from_parts" data-of="arrow.FixedSizeBinaryArray"><a class="ref-name" href="#arrow-FixedSizeBinaryArray-from_parts">arrow.FixedSizeBinaryArray.from_parts</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L973" target="_blank" rel="noopener" title="arrow.FixedSizeBinaryArray.from_parts on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn FixedSizeBinaryArray.from_parts(byte_width: i32, move data: Buffer, move nulls: NullBuffer, offset: u64, len: u64 ) -> FixedSizeBinaryArray fails { Error }
```

<div class="ref-item" id="arrow-FixedSizeBinaryArray-into_slice" data-of="arrow.FixedSizeBinaryArray"><a class="ref-name" href="#arrow-FixedSizeBinaryArray-into_slice">arrow.FixedSizeBinaryArray.into_slice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L1031" target="_blank" rel="noopener" title="arrow.FixedSizeBinaryArray.into_slice on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn FixedSizeBinaryArray.into_slice(move a: FixedSizeBinaryArray, offset: u64, len: u64) -> FixedSizeBinaryArray fails { Error }
```

<div class="ref-item" id="arrow-FixedSizeBinaryArray-is_valid" data-of="arrow.FixedSizeBinaryArray"><a class="ref-name" href="#arrow-FixedSizeBinaryArray-is_valid">arrow.FixedSizeBinaryArray.is_valid</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L999" target="_blank" rel="noopener" title="arrow.FixedSizeBinaryArray.is_valid on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn FixedSizeBinaryArray.is_valid(a: FixedSizeBinaryArray, i: u64) -> bool requires i < a.len
```

<div class="ref-item" id="arrow-FixedSizeBinaryArray-len" data-of="arrow.FixedSizeBinaryArray"><a class="ref-name" href="#arrow-FixedSizeBinaryArray-len">arrow.FixedSizeBinaryArray.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L990" target="_blank" rel="noopener" title="arrow.FixedSizeBinaryArray.len on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn FixedSizeBinaryArray.len(a: FixedSizeBinaryArray) -> u64
```

<div class="ref-item" id="arrow-FixedSizeBinaryArray-null_count" data-of="arrow.FixedSizeBinaryArray"><a class="ref-name" href="#arrow-FixedSizeBinaryArray-null_count">arrow.FixedSizeBinaryArray.null_count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L996" target="_blank" rel="noopener" title="arrow.FixedSizeBinaryArray.null_count on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn FixedSizeBinaryArray.null_count(a: FixedSizeBinaryArray) -> u64
```

<div class="ref-item" id="arrow-FixedSizeBinaryArray-nulls_view" data-of="arrow.FixedSizeBinaryArray"><a class="ref-name" href="#arrow-FixedSizeBinaryArray-nulls_view">arrow.FixedSizeBinaryArray.nulls_view</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L1017" target="_blank" rel="noopener" title="arrow.FixedSizeBinaryArray.nulls_view on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn FixedSizeBinaryArray.nulls_view(a: FixedSizeBinaryArray) -> NullView from { a }
```

<div class="ref-item" id="arrow-FixedSizeBinaryArray-raw_data" data-of="arrow.FixedSizeBinaryArray"><a class="ref-name" href="#arrow-FixedSizeBinaryArray-raw_data">arrow.FixedSizeBinaryArray.raw_data</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L1004" target="_blank" rel="noopener" title="arrow.FixedSizeBinaryArray.raw_data on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn FixedSizeBinaryArray.raw_data(a: FixedSizeBinaryArray) -> [u8] from { a }
```

<div class="ref-item" id="arrow-FixedSizeBinaryArray-slice" data-of="arrow.FixedSizeBinaryArray"><a class="ref-name" href="#arrow-FixedSizeBinaryArray-slice">arrow.FixedSizeBinaryArray.slice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L1037" target="_blank" rel="noopener" title="arrow.FixedSizeBinaryArray.slice on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn FixedSizeBinaryArray.slice(a: FixedSizeBinaryArray, offset: u64, len: u64) -> FixedSizeBinaryArray fails { Error }
```

<div class="ref-item" id="arrow-FixedSizeBinaryArray-view" data-of="arrow.FixedSizeBinaryArray"><a class="ref-name" href="#arrow-FixedSizeBinaryArray-view">arrow.FixedSizeBinaryArray.view</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L1022" target="_blank" rel="noopener" title="arrow.FixedSizeBinaryArray.view on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn FixedSizeBinaryArray.view(a: FixedSizeBinaryArray) -> FixedSizeBinaryView from { a }
```

</div>

<div class="ref-item" id="arrow-FixedSizeBinaryBuilder"><a class="ref-name" href="#arrow-FixedSizeBinaryBuilder">arrow.FixedSizeBinaryBuilder</a><a class="ref-of" href="#of-arrow-FixedSizeBinaryBuilder">4 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/builder.blood#L898" target="_blank" rel="noopener" title="arrow.FixedSizeBinaryBuilder on GitHub">pkg/arrow/builder.blood ↗</a></div>

```blood sig
pub struct FixedSizeBinaryBuilder
```

<div class="ref-members" id="of-arrow-FixedSizeBinaryBuilder">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="arrow-FixedSizeBinaryBuilder-append" data-of="arrow.FixedSizeBinaryBuilder"><a class="ref-name" href="#arrow-FixedSizeBinaryBuilder-append">arrow.FixedSizeBinaryBuilder.append</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/builder.blood#L916" target="_blank" rel="noopener" title="arrow.FixedSizeBinaryBuilder.append on GitHub">pkg/arrow/builder.blood ↗</a></div>

```blood sig
pub fn FixedSizeBinaryBuilder.append(mut b: FixedSizeBinaryBuilder, xs: [u8]) fails { Error }
```

<div class="ref-item" id="arrow-FixedSizeBinaryBuilder-append_null" data-of="arrow.FixedSizeBinaryBuilder"><a class="ref-name" href="#arrow-FixedSizeBinaryBuilder-append_null">arrow.FixedSizeBinaryBuilder.append_null</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/builder.blood#L923" target="_blank" rel="noopener" title="arrow.FixedSizeBinaryBuilder.append_null on GitHub">pkg/arrow/builder.blood ↗</a></div>

```blood sig
pub fn FixedSizeBinaryBuilder.append_null(mut b: FixedSizeBinaryBuilder)
```

<div class="ref-item" id="arrow-FixedSizeBinaryBuilder-finish" data-of="arrow.FixedSizeBinaryBuilder"><a class="ref-name" href="#arrow-FixedSizeBinaryBuilder-finish">arrow.FixedSizeBinaryBuilder.finish</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/builder.blood#L930" target="_blank" rel="noopener" title="arrow.FixedSizeBinaryBuilder.finish on GitHub">pkg/arrow/builder.blood ↗</a></div>

```blood sig
pub fn FixedSizeBinaryBuilder.finish(move b: FixedSizeBinaryBuilder) -> Array
```

<div class="ref-item" id="arrow-FixedSizeBinaryBuilder-with_capacity" data-of="arrow.FixedSizeBinaryBuilder"><a class="ref-name" href="#arrow-FixedSizeBinaryBuilder-with_capacity">arrow.FixedSizeBinaryBuilder.with_capacity</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/builder.blood#L905" target="_blank" rel="noopener" title="arrow.FixedSizeBinaryBuilder.with_capacity on GitHub">pkg/arrow/builder.blood ↗</a></div>

```blood sig
pub fn FixedSizeBinaryBuilder.with_capacity(byte_width: i32, item_cap: u64) -> FixedSizeBinaryBuilder fails { Error }
```

</div>

<div class="ref-item" id="arrow-FixedSizeBinaryView"><a class="ref-name" href="#arrow-FixedSizeBinaryView">arrow.FixedSizeBinaryView</a><a class="ref-of" href="#of-arrow-FixedSizeBinaryView">5 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L150" target="_blank" rel="noopener" title="arrow.FixedSizeBinaryView on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub struct FixedSizeBinaryView
```

Zero-copy borrowed view of a FixedSizeBinary column.

<div class="ref-members" id="of-arrow-FixedSizeBinaryView">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="arrow-FixedSizeBinaryView-byte_width" data-of="arrow.FixedSizeBinaryView"><a class="ref-name" href="#arrow-FixedSizeBinaryView-byte_width">arrow.FixedSizeBinaryView.byte_width</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L1062" target="_blank" rel="noopener" title="arrow.FixedSizeBinaryView.byte_width on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn FixedSizeBinaryView.byte_width(v: FixedSizeBinaryView) -> u64
```

<div class="ref-item" id="arrow-FixedSizeBinaryView-bytes_at" data-of="arrow.FixedSizeBinaryView"><a class="ref-name" href="#arrow-FixedSizeBinaryView-bytes_at">arrow.FixedSizeBinaryView.bytes_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L1068" target="_blank" rel="noopener" title="arrow.FixedSizeBinaryView.bytes_at on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn FixedSizeBinaryView.bytes_at(v: FixedSizeBinaryView, i: u64) -> [u8] from { v } requires i < v.len
```

<div class="ref-item" id="arrow-FixedSizeBinaryView-from_parts" data-of="arrow.FixedSizeBinaryView"><a class="ref-name" href="#arrow-FixedSizeBinaryView-from_parts">arrow.FixedSizeBinaryView.from_parts</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L1046" target="_blank" rel="noopener" title="arrow.FixedSizeBinaryView.from_parts on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn FixedSizeBinaryView.from_parts(byte_width: u64, data: [u8], nulls: NullView, len: u64 ) -> FixedSizeBinaryView from { data, nulls } fails { Error }
```

<div class="ref-item" id="arrow-FixedSizeBinaryView-len" data-of="arrow.FixedSizeBinaryView"><a class="ref-name" href="#arrow-FixedSizeBinaryView-len">arrow.FixedSizeBinaryView.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L1059" target="_blank" rel="noopener" title="arrow.FixedSizeBinaryView.len on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn FixedSizeBinaryView.len(v: FixedSizeBinaryView) -> u64
```

<div class="ref-item" id="arrow-FixedSizeBinaryView-nulls" data-of="arrow.FixedSizeBinaryView"><a class="ref-name" href="#arrow-FixedSizeBinaryView-nulls">arrow.FixedSizeBinaryView.nulls</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L1065" target="_blank" rel="noopener" title="arrow.FixedSizeBinaryView.nulls on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn FixedSizeBinaryView.nulls(v: FixedSizeBinaryView) -> NullView from { v }
```

</div>

<div class="ref-item" id="arrow-FixedSizeListArray"><a class="ref-name" href="#arrow-FixedSizeListArray">arrow.FixedSizeListArray</a><a class="ref-of" href="#of-arrow-FixedSizeListArray">11 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L83" target="_blank" rel="noopener" title="arrow.FixedSizeListArray on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub struct FixedSizeListArray
```

Owned fixed-size list array (`list_size` child elements per row).

<div class="ref-members" id="of-arrow-FixedSizeListArray">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="arrow-FixedSizeListArray-from_parts" data-of="arrow.FixedSizeListArray"><a class="ref-name" href="#arrow-FixedSizeListArray-from_parts">arrow.FixedSizeListArray.from_parts</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L1184" target="_blank" rel="noopener" title="arrow.FixedSizeListArray.from_parts on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn FixedSizeListArray.from_parts(move item_field: Field, list_size: i32, move values: Array, move nulls: NullBuffer, offset: u64, len: u64 ) -> FixedSizeListArray fails { Error }
```

<div class="ref-item" id="arrow-FixedSizeListArray-into_slice" data-of="arrow.FixedSizeListArray"><a class="ref-name" href="#arrow-FixedSizeListArray-into_slice">arrow.FixedSizeListArray.into_slice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L1236" target="_blank" rel="noopener" title="arrow.FixedSizeListArray.into_slice on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn FixedSizeListArray.into_slice(move a: FixedSizeListArray, offset: u64, len: u64) -> FixedSizeListArray fails { Error }
```

<div class="ref-item" id="arrow-FixedSizeListArray-is_valid" data-of="arrow.FixedSizeListArray"><a class="ref-name" href="#arrow-FixedSizeListArray-is_valid">arrow.FixedSizeListArray.is_valid</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L1232" target="_blank" rel="noopener" title="arrow.FixedSizeListArray.is_valid on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn FixedSizeListArray.is_valid(a: FixedSizeListArray, i: u64) -> bool requires i < a.len
```

<div class="ref-item" id="arrow-FixedSizeListArray-item_field" data-of="arrow.FixedSizeListArray"><a class="ref-name" href="#arrow-FixedSizeListArray-item_field">arrow.FixedSizeListArray.item_field</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L1220" target="_blank" rel="noopener" title="arrow.FixedSizeListArray.item_field on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn FixedSizeListArray.item_field(a: FixedSizeListArray) -> view Field from { a }
```

<div class="ref-item" id="arrow-FixedSizeListArray-len" data-of="arrow.FixedSizeListArray"><a class="ref-name" href="#arrow-FixedSizeListArray-len">arrow.FixedSizeListArray.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L1211" target="_blank" rel="noopener" title="arrow.FixedSizeListArray.len on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn FixedSizeListArray.len(a: FixedSizeListArray) -> u64
```

<div class="ref-item" id="arrow-FixedSizeListArray-list_size" data-of="arrow.FixedSizeListArray"><a class="ref-name" href="#arrow-FixedSizeListArray-list_size">arrow.FixedSizeListArray.list_size</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L1217" target="_blank" rel="noopener" title="arrow.FixedSizeListArray.list_size on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn FixedSizeListArray.list_size(a: FixedSizeListArray) -> u64
```

<div class="ref-item" id="arrow-FixedSizeListArray-null_count" data-of="arrow.FixedSizeListArray"><a class="ref-name" href="#arrow-FixedSizeListArray-null_count">arrow.FixedSizeListArray.null_count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L1229" target="_blank" rel="noopener" title="arrow.FixedSizeListArray.null_count on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn FixedSizeListArray.null_count(a: FixedSizeListArray) -> u64
```

<div class="ref-item" id="arrow-FixedSizeListArray-nulls_view" data-of="arrow.FixedSizeListArray"><a class="ref-name" href="#arrow-FixedSizeListArray-nulls_view">arrow.FixedSizeListArray.nulls_view</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L1226" target="_blank" rel="noopener" title="arrow.FixedSizeListArray.nulls_view on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn FixedSizeListArray.nulls_view(a: FixedSizeListArray) -> NullView from { a }
```

<div class="ref-item" id="arrow-FixedSizeListArray-offset" data-of="arrow.FixedSizeListArray"><a class="ref-name" href="#arrow-FixedSizeListArray-offset">arrow.FixedSizeListArray.offset</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L1214" target="_blank" rel="noopener" title="arrow.FixedSizeListArray.offset on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn FixedSizeListArray.offset(a: FixedSizeListArray) -> u64
```

<div class="ref-item" id="arrow-FixedSizeListArray-slice" data-of="arrow.FixedSizeListArray"><a class="ref-name" href="#arrow-FixedSizeListArray-slice">arrow.FixedSizeListArray.slice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L1249" target="_blank" rel="noopener" title="arrow.FixedSizeListArray.slice on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn FixedSizeListArray.slice(a: FixedSizeListArray, offset: u64, len: u64) -> FixedSizeListArray fails { Error }
```

<div class="ref-item" id="arrow-FixedSizeListArray-values" data-of="arrow.FixedSizeListArray"><a class="ref-name" href="#arrow-FixedSizeListArray-values">arrow.FixedSizeListArray.values</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L1223" target="_blank" rel="noopener" title="arrow.FixedSizeListArray.values on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn FixedSizeListArray.values(a: FixedSizeListArray) -> view Array from { a }
```

</div>

<div class="ref-item" id="arrow-Float32Builder"><a class="ref-name" href="#arrow-Float32Builder">arrow.Float32Builder</a><a class="ref-of" href="#of-arrow-Float32Builder">6 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/builder.blood#L329" target="_blank" rel="noopener" title="arrow.Float32Builder on GitHub">pkg/arrow/builder.blood ↗</a></div>

```blood sig
pub struct Float32Builder
```

<div class="ref-members" id="of-arrow-Float32Builder">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="arrow-Float32Builder-append" data-of="arrow.Float32Builder"><a class="ref-name" href="#arrow-Float32Builder-append">arrow.Float32Builder.append</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/builder.blood#L353" target="_blank" rel="noopener" title="arrow.Float32Builder.append on GitHub">pkg/arrow/builder.blood ↗</a></div>

```blood sig
pub fn Float32Builder.append(mut b: Float32Builder, v: f32)
```

<div class="ref-item" id="arrow-Float32Builder-append_null" data-of="arrow.Float32Builder"><a class="ref-name" href="#arrow-Float32Builder-append_null">arrow.Float32Builder.append_null</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/builder.blood#L360" target="_blank" rel="noopener" title="arrow.Float32Builder.append_null on GitHub">pkg/arrow/builder.blood ↗</a></div>

```blood sig
pub fn Float32Builder.append_null(mut b: Float32Builder)
```

<div class="ref-item" id="arrow-Float32Builder-finish" data-of="arrow.Float32Builder"><a class="ref-name" href="#arrow-Float32Builder-finish">arrow.Float32Builder.finish</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/builder.blood#L366" target="_blank" rel="noopener" title="arrow.Float32Builder.finish on GitHub">pkg/arrow/builder.blood ↗</a></div>

```blood sig
pub fn Float32Builder.finish(move b: Float32Builder) -> Array
```

<div class="ref-item" id="arrow-Float32Builder-len" data-of="arrow.Float32Builder"><a class="ref-name" href="#arrow-Float32Builder-len">arrow.Float32Builder.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/builder.blood#L350" target="_blank" rel="noopener" title="arrow.Float32Builder.len on GitHub">pkg/arrow/builder.blood ↗</a></div>

```blood sig
pub fn Float32Builder.len(b: Float32Builder) -> u64
```

<div class="ref-item" id="arrow-Float32Builder-new" data-of="arrow.Float32Builder"><a class="ref-name" href="#arrow-Float32Builder-new">arrow.Float32Builder.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/builder.blood#L336" target="_blank" rel="noopener" title="arrow.Float32Builder.new on GitHub">pkg/arrow/builder.blood ↗</a></div>

```blood sig
pub fn Float32Builder.new() -> Float32Builder
```

<div class="ref-item" id="arrow-Float32Builder-with_capacity" data-of="arrow.Float32Builder"><a class="ref-name" href="#arrow-Float32Builder-with_capacity">arrow.Float32Builder.with_capacity</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/builder.blood#L341" target="_blank" rel="noopener" title="arrow.Float32Builder.with_capacity on GitHub">pkg/arrow/builder.blood ↗</a></div>

```blood sig
pub fn Float32Builder.with_capacity(cap: u64) -> Float32Builder
```

</div>

<div class="ref-item" id="arrow-Float64Builder"><a class="ref-name" href="#arrow-Float64Builder">arrow.Float64Builder</a><a class="ref-of" href="#of-arrow-Float64Builder">8 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/builder.blood#L378" target="_blank" rel="noopener" title="arrow.Float64Builder on GitHub">pkg/arrow/builder.blood ↗</a></div>

```blood sig
pub struct Float64Builder
```

<div class="ref-members" id="of-arrow-Float64Builder">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="arrow-Float64Builder-append" data-of="arrow.Float64Builder"><a class="ref-name" href="#arrow-Float64Builder-append">arrow.Float64Builder.append</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/builder.blood#L402" target="_blank" rel="noopener" title="arrow.Float64Builder.append on GitHub">pkg/arrow/builder.blood ↗</a></div>

```blood sig
pub fn Float64Builder.append(mut b: Float64Builder, v: f64)
```

<div class="ref-item" id="arrow-Float64Builder-append_null" data-of="arrow.Float64Builder"><a class="ref-name" href="#arrow-Float64Builder-append_null">arrow.Float64Builder.append_null</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/builder.blood#L409" target="_blank" rel="noopener" title="arrow.Float64Builder.append_null on GitHub">pkg/arrow/builder.blood ↗</a></div>

```blood sig
pub fn Float64Builder.append_null(mut b: Float64Builder)
```

<div class="ref-item" id="arrow-Float64Builder-append_option" data-of="arrow.Float64Builder"><a class="ref-name" href="#arrow-Float64Builder-append_option">arrow.Float64Builder.append_option</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/builder.blood#L416" target="_blank" rel="noopener" title="arrow.Float64Builder.append_option on GitHub">pkg/arrow/builder.blood ↗</a></div>

```blood sig
pub fn Float64Builder.append_option(mut b: Float64Builder, v: Option<f64>)
```

<div class="ref-item" id="arrow-Float64Builder-append_slice" data-of="arrow.Float64Builder"><a class="ref-name" href="#arrow-Float64Builder-append_slice">arrow.Float64Builder.append_slice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/builder.blood#L424" target="_blank" rel="noopener" title="arrow.Float64Builder.append_slice on GitHub">pkg/arrow/builder.blood ↗</a></div>

```blood sig
pub fn Float64Builder.append_slice(mut b: Float64Builder, xs: [f64])
```

<div class="ref-item" id="arrow-Float64Builder-finish" data-of="arrow.Float64Builder"><a class="ref-name" href="#arrow-Float64Builder-finish">arrow.Float64Builder.finish</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/builder.blood#L445" target="_blank" rel="noopener" title="arrow.Float64Builder.finish on GitHub">pkg/arrow/builder.blood ↗</a></div>

```blood sig
pub fn Float64Builder.finish(move b: Float64Builder) -> Array
```

<div class="ref-item" id="arrow-Float64Builder-len" data-of="arrow.Float64Builder"><a class="ref-name" href="#arrow-Float64Builder-len">arrow.Float64Builder.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/builder.blood#L399" target="_blank" rel="noopener" title="arrow.Float64Builder.len on GitHub">pkg/arrow/builder.blood ↗</a></div>

```blood sig
pub fn Float64Builder.len(b: Float64Builder) -> u64
```

<div class="ref-item" id="arrow-Float64Builder-new" data-of="arrow.Float64Builder"><a class="ref-name" href="#arrow-Float64Builder-new">arrow.Float64Builder.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/builder.blood#L385" target="_blank" rel="noopener" title="arrow.Float64Builder.new on GitHub">pkg/arrow/builder.blood ↗</a></div>

```blood sig
pub fn Float64Builder.new() -> Float64Builder
```

<div class="ref-item" id="arrow-Float64Builder-with_capacity" data-of="arrow.Float64Builder"><a class="ref-name" href="#arrow-Float64Builder-with_capacity">arrow.Float64Builder.with_capacity</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/builder.blood#L390" target="_blank" rel="noopener" title="arrow.Float64Builder.with_capacity on GitHub">pkg/arrow/builder.blood ↗</a></div>

```blood sig
pub fn Float64Builder.with_capacity(cap: u64) -> Float64Builder
```

</div>

<div class="ref-item" id="arrow-Int16Builder"><a class="ref-name" href="#arrow-Int16Builder">arrow.Int16Builder</a><a class="ref-of" href="#of-arrow-Int16Builder">4 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/builder.blood#L824" target="_blank" rel="noopener" title="arrow.Int16Builder on GitHub">pkg/arrow/builder.blood ↗</a></div>

```blood sig
pub struct Int16Builder
```

<div class="ref-members" id="of-arrow-Int16Builder">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="arrow-Int16Builder-append" data-of="arrow.Int16Builder"><a class="ref-name" href="#arrow-Int16Builder-append">arrow.Int16Builder.append</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/builder.blood#L836" target="_blank" rel="noopener" title="arrow.Int16Builder.append on GitHub">pkg/arrow/builder.blood ↗</a></div>

```blood sig
pub fn Int16Builder.append(mut b: Int16Builder, v: i16)
```

<div class="ref-item" id="arrow-Int16Builder-append_null" data-of="arrow.Int16Builder"><a class="ref-name" href="#arrow-Int16Builder-append_null">arrow.Int16Builder.append_null</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/builder.blood#L843" target="_blank" rel="noopener" title="arrow.Int16Builder.append_null on GitHub">pkg/arrow/builder.blood ↗</a></div>

```blood sig
pub fn Int16Builder.append_null(mut b: Int16Builder)
```

<div class="ref-item" id="arrow-Int16Builder-finish" data-of="arrow.Int16Builder"><a class="ref-name" href="#arrow-Int16Builder-finish">arrow.Int16Builder.finish</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/builder.blood#L849" target="_blank" rel="noopener" title="arrow.Int16Builder.finish on GitHub">pkg/arrow/builder.blood ↗</a></div>

```blood sig
pub fn Int16Builder.finish(move b: Int16Builder) -> Array
```

<div class="ref-item" id="arrow-Int16Builder-with_capacity" data-of="arrow.Int16Builder"><a class="ref-name" href="#arrow-Int16Builder-with_capacity">arrow.Int16Builder.with_capacity</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/builder.blood#L831" target="_blank" rel="noopener" title="arrow.Int16Builder.with_capacity on GitHub">pkg/arrow/builder.blood ↗</a></div>

```blood sig
pub fn Int16Builder.with_capacity(cap: u64) -> Int16Builder
```

</div>

<div class="ref-item" id="arrow-Int32Builder"><a class="ref-name" href="#arrow-Int32Builder">arrow.Int32Builder</a><a class="ref-of" href="#of-arrow-Int32Builder">9 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/builder.blood#L11" target="_blank" rel="noopener" title="arrow.Int32Builder on GitHub">pkg/arrow/builder.blood ↗</a></div>

```blood sig
pub struct Int32Builder
```

<div class="ref-members" id="of-arrow-Int32Builder">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="arrow-Int32Builder-append" data-of="arrow.Int32Builder"><a class="ref-name" href="#arrow-Int32Builder-append">arrow.Int32Builder.append</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/builder.blood#L35" target="_blank" rel="noopener" title="arrow.Int32Builder.append on GitHub">pkg/arrow/builder.blood ↗</a></div>

```blood sig
pub fn Int32Builder.append(mut b: Int32Builder, v: i32)
```

<div class="ref-item" id="arrow-Int32Builder-append_null" data-of="arrow.Int32Builder"><a class="ref-name" href="#arrow-Int32Builder-append_null">arrow.Int32Builder.append_null</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/builder.blood#L42" target="_blank" rel="noopener" title="arrow.Int32Builder.append_null on GitHub">pkg/arrow/builder.blood ↗</a></div>

```blood sig
pub fn Int32Builder.append_null(mut b: Int32Builder)
```

<div class="ref-item" id="arrow-Int32Builder-append_option" data-of="arrow.Int32Builder"><a class="ref-name" href="#arrow-Int32Builder-append_option">arrow.Int32Builder.append_option</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/builder.blood#L49" target="_blank" rel="noopener" title="arrow.Int32Builder.append_option on GitHub">pkg/arrow/builder.blood ↗</a></div>

```blood sig
pub fn Int32Builder.append_option(mut b: Int32Builder, v: Option<i32>)
```

<div class="ref-item" id="arrow-Int32Builder-append_slice" data-of="arrow.Int32Builder"><a class="ref-name" href="#arrow-Int32Builder-append_slice">arrow.Int32Builder.append_slice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/builder.blood#L58" target="_blank" rel="noopener" title="arrow.Int32Builder.append_slice on GitHub">pkg/arrow/builder.blood ↗</a></div>

```blood sig
pub fn Int32Builder.append_slice(mut b: Int32Builder, xs: [i32])
```

Bulk-append a contiguous `[i32]` slice with a single reserve and 4x unrolled stores.

<div class="ref-item" id="arrow-Int32Builder-finish" data-of="arrow.Int32Builder"><a class="ref-name" href="#arrow-Int32Builder-finish">arrow.Int32Builder.finish</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/builder.blood#L99" target="_blank" rel="noopener" title="arrow.Int32Builder.finish on GitHub">pkg/arrow/builder.blood ↗</a></div>

```blood sig
pub fn Int32Builder.finish(move b: Int32Builder) -> Array
```

<div class="ref-item" id="arrow-Int32Builder-finish_as" data-of="arrow.Int32Builder"><a class="ref-name" href="#arrow-Int32Builder-finish_as">arrow.Int32Builder.finish_as</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/builder.blood#L94" target="_blank" rel="noopener" title="arrow.Int32Builder.finish_as on GitHub">pkg/arrow/builder.blood ↗</a></div>

```blood sig
pub fn Int32Builder.finish_as(move b: Int32Builder, move dt: DataType) -> Array fails { Error }
```

Finish as a 4-byte primitive type; fails `Error.TypeMismatch` if `dt` is not one.

<div class="ref-item" id="arrow-Int32Builder-len" data-of="arrow.Int32Builder"><a class="ref-name" href="#arrow-Int32Builder-len">arrow.Int32Builder.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/builder.blood#L32" target="_blank" rel="noopener" title="arrow.Int32Builder.len on GitHub">pkg/arrow/builder.blood ↗</a></div>

```blood sig
pub fn Int32Builder.len(b: Int32Builder) -> u64
```

<div class="ref-item" id="arrow-Int32Builder-new" data-of="arrow.Int32Builder"><a class="ref-name" href="#arrow-Int32Builder-new">arrow.Int32Builder.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/builder.blood#L18" target="_blank" rel="noopener" title="arrow.Int32Builder.new on GitHub">pkg/arrow/builder.blood ↗</a></div>

```blood sig
pub fn Int32Builder.new() -> Int32Builder
```

<div class="ref-item" id="arrow-Int32Builder-with_capacity" data-of="arrow.Int32Builder"><a class="ref-name" href="#arrow-Int32Builder-with_capacity">arrow.Int32Builder.with_capacity</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/builder.blood#L23" target="_blank" rel="noopener" title="arrow.Int32Builder.with_capacity on GitHub">pkg/arrow/builder.blood ↗</a></div>

```blood sig
pub fn Int32Builder.with_capacity(cap: u64) -> Int32Builder
```

</div>

<div class="ref-item" id="arrow-Int64Builder"><a class="ref-name" href="#arrow-Int64Builder">arrow.Int64Builder</a><a class="ref-of" href="#of-arrow-Int64Builder">9 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/builder.blood#L115" target="_blank" rel="noopener" title="arrow.Int64Builder on GitHub">pkg/arrow/builder.blood ↗</a></div>

```blood sig
pub struct Int64Builder
```

<div class="ref-members" id="of-arrow-Int64Builder">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="arrow-Int64Builder-append" data-of="arrow.Int64Builder"><a class="ref-name" href="#arrow-Int64Builder-append">arrow.Int64Builder.append</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/builder.blood#L139" target="_blank" rel="noopener" title="arrow.Int64Builder.append on GitHub">pkg/arrow/builder.blood ↗</a></div>

```blood sig
pub fn Int64Builder.append(mut b: Int64Builder, v: i64)
```

<div class="ref-item" id="arrow-Int64Builder-append_null" data-of="arrow.Int64Builder"><a class="ref-name" href="#arrow-Int64Builder-append_null">arrow.Int64Builder.append_null</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/builder.blood#L146" target="_blank" rel="noopener" title="arrow.Int64Builder.append_null on GitHub">pkg/arrow/builder.blood ↗</a></div>

```blood sig
pub fn Int64Builder.append_null(mut b: Int64Builder)
```

<div class="ref-item" id="arrow-Int64Builder-append_option" data-of="arrow.Int64Builder"><a class="ref-name" href="#arrow-Int64Builder-append_option">arrow.Int64Builder.append_option</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/builder.blood#L153" target="_blank" rel="noopener" title="arrow.Int64Builder.append_option on GitHub">pkg/arrow/builder.blood ↗</a></div>

```blood sig
pub fn Int64Builder.append_option(mut b: Int64Builder, v: Option<i64>)
```

<div class="ref-item" id="arrow-Int64Builder-append_slice" data-of="arrow.Int64Builder"><a class="ref-name" href="#arrow-Int64Builder-append_slice">arrow.Int64Builder.append_slice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/builder.blood#L161" target="_blank" rel="noopener" title="arrow.Int64Builder.append_slice on GitHub">pkg/arrow/builder.blood ↗</a></div>

```blood sig
pub fn Int64Builder.append_slice(mut b: Int64Builder, xs: [i64])
```

<div class="ref-item" id="arrow-Int64Builder-finish" data-of="arrow.Int64Builder"><a class="ref-name" href="#arrow-Int64Builder-finish">arrow.Int64Builder.finish</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/builder.blood#L191" target="_blank" rel="noopener" title="arrow.Int64Builder.finish on GitHub">pkg/arrow/builder.blood ↗</a></div>

```blood sig
pub fn Int64Builder.finish(move b: Int64Builder) -> Array
```

<div class="ref-item" id="arrow-Int64Builder-finish_as" data-of="arrow.Int64Builder"><a class="ref-name" href="#arrow-Int64Builder-finish_as">arrow.Int64Builder.finish_as</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/builder.blood#L186" target="_blank" rel="noopener" title="arrow.Int64Builder.finish_as on GitHub">pkg/arrow/builder.blood ↗</a></div>

```blood sig
pub fn Int64Builder.finish_as(move b: Int64Builder, move dt: DataType) -> Array fails { Error }
```

Finish as an 8-byte primitive type; fails `Error.TypeMismatch` if `dt` is not one.

<div class="ref-item" id="arrow-Int64Builder-len" data-of="arrow.Int64Builder"><a class="ref-name" href="#arrow-Int64Builder-len">arrow.Int64Builder.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/builder.blood#L136" target="_blank" rel="noopener" title="arrow.Int64Builder.len on GitHub">pkg/arrow/builder.blood ↗</a></div>

```blood sig
pub fn Int64Builder.len(b: Int64Builder) -> u64
```

<div class="ref-item" id="arrow-Int64Builder-new" data-of="arrow.Int64Builder"><a class="ref-name" href="#arrow-Int64Builder-new">arrow.Int64Builder.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/builder.blood#L122" target="_blank" rel="noopener" title="arrow.Int64Builder.new on GitHub">pkg/arrow/builder.blood ↗</a></div>

```blood sig
pub fn Int64Builder.new() -> Int64Builder
```

<div class="ref-item" id="arrow-Int64Builder-with_capacity" data-of="arrow.Int64Builder"><a class="ref-name" href="#arrow-Int64Builder-with_capacity">arrow.Int64Builder.with_capacity</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/builder.blood#L127" target="_blank" rel="noopener" title="arrow.Int64Builder.with_capacity on GitHub">pkg/arrow/builder.blood ↗</a></div>

```blood sig
pub fn Int64Builder.with_capacity(cap: u64) -> Int64Builder
```

</div>

<div class="ref-item" id="arrow-Int8Builder"><a class="ref-name" href="#arrow-Int8Builder">arrow.Int8Builder</a><a class="ref-of" href="#of-arrow-Int8Builder">4 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/builder.blood#L787" target="_blank" rel="noopener" title="arrow.Int8Builder on GitHub">pkg/arrow/builder.blood ↗</a></div>

```blood sig
pub struct Int8Builder
```

<div class="ref-members" id="of-arrow-Int8Builder">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="arrow-Int8Builder-append" data-of="arrow.Int8Builder"><a class="ref-name" href="#arrow-Int8Builder-append">arrow.Int8Builder.append</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/builder.blood#L799" target="_blank" rel="noopener" title="arrow.Int8Builder.append on GitHub">pkg/arrow/builder.blood ↗</a></div>

```blood sig
pub fn Int8Builder.append(mut b: Int8Builder, v: i8)
```

<div class="ref-item" id="arrow-Int8Builder-append_null" data-of="arrow.Int8Builder"><a class="ref-name" href="#arrow-Int8Builder-append_null">arrow.Int8Builder.append_null</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/builder.blood#L806" target="_blank" rel="noopener" title="arrow.Int8Builder.append_null on GitHub">pkg/arrow/builder.blood ↗</a></div>

```blood sig
pub fn Int8Builder.append_null(mut b: Int8Builder)
```

<div class="ref-item" id="arrow-Int8Builder-finish" data-of="arrow.Int8Builder"><a class="ref-name" href="#arrow-Int8Builder-finish">arrow.Int8Builder.finish</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/builder.blood#L812" target="_blank" rel="noopener" title="arrow.Int8Builder.finish on GitHub">pkg/arrow/builder.blood ↗</a></div>

```blood sig
pub fn Int8Builder.finish(move b: Int8Builder) -> Array
```

<div class="ref-item" id="arrow-Int8Builder-with_capacity" data-of="arrow.Int8Builder"><a class="ref-name" href="#arrow-Int8Builder-with_capacity">arrow.Int8Builder.with_capacity</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/builder.blood#L794" target="_blank" rel="noopener" title="arrow.Int8Builder.with_capacity on GitHub">pkg/arrow/builder.blood ↗</a></div>

```blood sig
pub fn Int8Builder.with_capacity(cap: u64) -> Int8Builder
```

</div>

<div class="ref-item" id="arrow-IpcCompressScratch"><a class="ref-name" href="#arrow-IpcCompressScratch">arrow.IpcCompressScratch</a><a class="ref-of" href="#of-arrow-IpcCompressScratch">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/ipc/message.blood#L75" target="_blank" rel="noopener" title="arrow.IpcCompressScratch on GitHub">pkg/arrow/ipc/message.blood ↗</a></div>

```blood sig
pub struct IpcCompressScratch
```

Reusable scratch buffers for IPC body compression (zero allocations when uncompressed).

<div class="ref-members" id="of-arrow-IpcCompressScratch">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="arrow-IpcCompressScratch-new" data-of="arrow.IpcCompressScratch"><a class="ref-name" href="#arrow-IpcCompressScratch-new">arrow.IpcCompressScratch.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/ipc/message.blood#L81" target="_blank" rel="noopener" title="arrow.IpcCompressScratch.new on GitHub">pkg/arrow/ipc/message.blood ↗</a></div>

```blood sig
pub fn IpcCompressScratch.new() -> IpcCompressScratch
```

</div>

<div class="ref-item" id="arrow-IpcDecompressScratch"><a class="ref-name" href="#arrow-IpcDecompressScratch">arrow.IpcDecompressScratch</a><a class="ref-of" href="#of-arrow-IpcDecompressScratch">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/ipc/message.blood#L90" target="_blank" rel="noopener" title="arrow.IpcDecompressScratch on GitHub">pkg/arrow/ipc/message.blood ↗</a></div>

```blood sig
pub struct IpcDecompressScratch
```

Reusable scratch buffers for IPC body decompression (zero allocations when uncompressed).

<div class="ref-members" id="of-arrow-IpcDecompressScratch">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="arrow-IpcDecompressScratch-new" data-of="arrow.IpcDecompressScratch"><a class="ref-name" href="#arrow-IpcDecompressScratch-new">arrow.IpcDecompressScratch.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/ipc/message.blood#L95" target="_blank" rel="noopener" title="arrow.IpcDecompressScratch.new on GitHub">pkg/arrow/ipc/message.blood ↗</a></div>

```blood sig
pub fn IpcDecompressScratch.new() -> IpcDecompressScratch
```

</div>

<div class="ref-item" id="arrow-IpcReadOptions"><a class="ref-name" href="#arrow-IpcReadOptions">arrow.IpcReadOptions</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/ipc/message.blood#L40" target="_blank" rel="noopener" title="arrow.IpcReadOptions on GitHub">pkg/arrow/ipc/message.blood ↗</a></div>

```blood sig
pub struct IpcReadOptions { max_message_bytes: u64, max_decompressed_bytes: u64 }
```

Options controlling Arrow IPC stream and file reading and safety bounds.

- `max_message_bytes: u64`: Maximum size of one IPC metadata header. Independently limits logical metadata for one owned `decode_record_batch_ipc`, `StreamReader.next_batch`, or `FileReader.read_batch` result, or cumulatively for the result of `read_stream`, `read_stream_with`, `read_file`, or `read_file_with`. Counts the collector's returned schema and vector header, each record header, and owned schema/array metadata, including repeated child field trees, names, custom metadata and timestamp timezones. Direct calls also charge their schema dictionary index; reader open bounds that index separately. Dictionary operations independently charge cached array metadata, a temporary single-field schema and decoded, compacted and (for deltas onto an existing dictionary) merged array metadata. These are logical limits, not a heap limit.
- `max_decompressed_bytes: u64`: Maximum cumulative bytes materialized by `decode_record_batch_ipc`, `StreamReader.next_batch`, or `FileReader.read_batch` for one owned record batch, or across all batches returned together by `read_stream`, `read_stream_with`, `read_file`, or `read_file_with`. Charges decoded buffers, including explicit all-valid bitmaps discarded after decoding and padding included in `Buffer.length`, and each record column's copy of dictionary data and nested metadata. Also charges a fixed 16-byte base per record plus cloned schema and nested field/timezone metadata, using 16 bytes per field node and metadata entry plus string bytes. Alignment gaps are excluded. The independent `max_message_bytes` logical model additionally counts actual array/field/type storage and the collector's schema. Zero-copy layouts do not materialize data. All IPC record and dictionary bodies, including zero-copy records, reject overlapping non-empty `Buffer` descriptors. Separately, dictionary batches use this limit for retained dictionary bytes, cumulative delta-concatenation work and decode headroom after accounting for other retained dictionaries (and, for deltas, the existing dictionary's minimum retained bytes minus merge slack). Dictionary accounting includes explicit all-valid bitmaps, trailing buffer padding, null-slot payload bytes, nested field metadata, timezones and referenced inner dictionary copies.

<div class="ref-item" id="arrow-IpcWriteOptions"><a class="ref-name" href="#arrow-IpcWriteOptions">arrow.IpcWriteOptions</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/ipc/message.blood#L28" target="_blank" rel="noopener" title="arrow.IpcWriteOptions on GitHub">pkg/arrow/ipc/message.blood ↗</a></div>

```blood sig
pub struct IpcWriteOptions { alignment: u64, compression: IpcCompression }
```

Options controlling Arrow IPC stream and file writing.

- `alignment: u64`: Per-message padding boundary in bytes for encapsulated header lengths, body-relative buffer offsets, and trailing body length (`64` for 64-byte padding; all other values coerce to `8`; defaults to `8`). In `FileWriter`, messages still follow the 8-byte `ARROW1\0\0` prefix.
- `compression: IpcCompression`: Optional per-buffer compression codec.

<div class="ref-item" id="arrow-LargeStringBuilder"><a class="ref-name" href="#arrow-LargeStringBuilder">arrow.LargeStringBuilder</a><a class="ref-of" href="#of-arrow-LargeStringBuilder">4 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/builder.blood#L625" target="_blank" rel="noopener" title="arrow.LargeStringBuilder on GitHub">pkg/arrow/builder.blood ↗</a></div>

```blood sig
pub struct LargeStringBuilder
```

<div class="ref-members" id="of-arrow-LargeStringBuilder">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="arrow-LargeStringBuilder-append" data-of="arrow.LargeStringBuilder"><a class="ref-name" href="#arrow-LargeStringBuilder-append">arrow.LargeStringBuilder.append</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/builder.blood#L645" target="_blank" rel="noopener" title="arrow.LargeStringBuilder.append on GitHub">pkg/arrow/builder.blood ↗</a></div>

```blood sig
pub fn LargeStringBuilder.append(mut b: LargeStringBuilder, s: str)
```

<div class="ref-item" id="arrow-LargeStringBuilder-append_null" data-of="arrow.LargeStringBuilder"><a class="ref-name" href="#arrow-LargeStringBuilder-append_null">arrow.LargeStringBuilder.append_null</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/builder.blood#L653" target="_blank" rel="noopener" title="arrow.LargeStringBuilder.append_null on GitHub">pkg/arrow/builder.blood ↗</a></div>

```blood sig
pub fn LargeStringBuilder.append_null(mut b: LargeStringBuilder)
```

<div class="ref-item" id="arrow-LargeStringBuilder-finish" data-of="arrow.LargeStringBuilder"><a class="ref-name" href="#arrow-LargeStringBuilder-finish">arrow.LargeStringBuilder.finish</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/builder.blood#L659" target="_blank" rel="noopener" title="arrow.LargeStringBuilder.finish on GitHub">pkg/arrow/builder.blood ↗</a></div>

```blood sig
pub fn LargeStringBuilder.finish(move b: LargeStringBuilder) -> Array
```

<div class="ref-item" id="arrow-LargeStringBuilder-with_capacity" data-of="arrow.LargeStringBuilder"><a class="ref-name" href="#arrow-LargeStringBuilder-with_capacity">arrow.LargeStringBuilder.with_capacity</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/builder.blood#L633" target="_blank" rel="noopener" title="arrow.LargeStringBuilder.with_capacity on GitHub">pkg/arrow/builder.blood ↗</a></div>

```blood sig
pub fn LargeStringBuilder.with_capacity(item_cap: u64, data_cap: u64) -> LargeStringBuilder
```

</div>

<div class="ref-item" id="arrow-ListArray"><a class="ref-name" href="#arrow-ListArray">arrow.ListArray</a><a class="ref-of" href="#of-arrow-ListArray">13 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L72" target="_blank" rel="noopener" title="arrow.ListArray on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub struct ListArray
```

Owned variable-length list (`i32` offsets) or large list (`i64` offsets) array.

<div class="ref-members" id="of-arrow-ListArray">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="arrow-ListArray-from_parts" data-of="arrow.ListArray"><a class="ref-name" href="#arrow-ListArray-from_parts">arrow.ListArray.from_parts</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L1077" target="_blank" rel="noopener" title="arrow.ListArray.from_parts on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn ListArray.from_parts(move item_field: Field, is_large: bool, move offsets: Buffer, move values: Array, move nulls: NullBuffer, offset: u64, len: u64 ) -> ListArray fails { Error }
```

<div class="ref-item" id="arrow-ListArray-into_slice" data-of="arrow.ListArray"><a class="ref-name" href="#arrow-ListArray-into_slice">arrow.ListArray.into_slice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L1153" target="_blank" rel="noopener" title="arrow.ListArray.into_slice on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn ListArray.into_slice(move a: ListArray, offset: u64, len: u64) -> ListArray fails { Error }
```

<div class="ref-item" id="arrow-ListArray-is_large" data-of="arrow.ListArray"><a class="ref-name" href="#arrow-ListArray-is_large">arrow.ListArray.is_large</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L1116" target="_blank" rel="noopener" title="arrow.ListArray.is_large on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn ListArray.is_large(a: ListArray) -> bool
```

<div class="ref-item" id="arrow-ListArray-is_valid" data-of="arrow.ListArray"><a class="ref-name" href="#arrow-ListArray-is_valid">arrow.ListArray.is_valid</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L1134" target="_blank" rel="noopener" title="arrow.ListArray.is_valid on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn ListArray.is_valid(a: ListArray, i: u64) -> bool requires i < a.len
```

<div class="ref-item" id="arrow-ListArray-item_field" data-of="arrow.ListArray"><a class="ref-name" href="#arrow-ListArray-item_field">arrow.ListArray.item_field</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L1119" target="_blank" rel="noopener" title="arrow.ListArray.item_field on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn ListArray.item_field(a: ListArray) -> view Field from { a }
```

<div class="ref-item" id="arrow-ListArray-len" data-of="arrow.ListArray"><a class="ref-name" href="#arrow-ListArray-len">arrow.ListArray.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L1110" target="_blank" rel="noopener" title="arrow.ListArray.len on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn ListArray.len(a: ListArray) -> u64
```

<div class="ref-item" id="arrow-ListArray-null_count" data-of="arrow.ListArray"><a class="ref-name" href="#arrow-ListArray-null_count">arrow.ListArray.null_count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L1131" target="_blank" rel="noopener" title="arrow.ListArray.null_count on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn ListArray.null_count(a: ListArray) -> u64
```

<div class="ref-item" id="arrow-ListArray-nulls_view" data-of="arrow.ListArray"><a class="ref-name" href="#arrow-ListArray-nulls_view">arrow.ListArray.nulls_view</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L1128" target="_blank" rel="noopener" title="arrow.ListArray.nulls_view on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn ListArray.nulls_view(a: ListArray) -> NullView from { a }
```

<div class="ref-item" id="arrow-ListArray-offset" data-of="arrow.ListArray"><a class="ref-name" href="#arrow-ListArray-offset">arrow.ListArray.offset</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L1113" target="_blank" rel="noopener" title="arrow.ListArray.offset on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn ListArray.offset(a: ListArray) -> u64
```

<div class="ref-item" id="arrow-ListArray-offsets_bytes" data-of="arrow.ListArray"><a class="ref-name" href="#arrow-ListArray-offsets_bytes">arrow.ListArray.offsets_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L1125" target="_blank" rel="noopener" title="arrow.ListArray.offsets_bytes on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn ListArray.offsets_bytes(a: ListArray) -> [u8] from { a }
```

<div class="ref-item" id="arrow-ListArray-slice" data-of="arrow.ListArray"><a class="ref-name" href="#arrow-ListArray-slice">arrow.ListArray.slice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L1167" target="_blank" rel="noopener" title="arrow.ListArray.slice on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn ListArray.slice(a: ListArray, offset: u64, len: u64) -> ListArray fails { Error }
```

<div class="ref-item" id="arrow-ListArray-value_range" data-of="arrow.ListArray"><a class="ref-name" href="#arrow-ListArray-value_range">arrow.ListArray.value_range</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L1140" target="_blank" rel="noopener" title="arrow.ListArray.value_range on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn ListArray.value_range(a: ListArray, i: u64) -> (u64, u64) requires i < a.len
```

Child element range `(start, end)` in `a.values()` for list row `i`.

<div class="ref-item" id="arrow-ListArray-values" data-of="arrow.ListArray"><a class="ref-name" href="#arrow-ListArray-values">arrow.ListArray.values</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L1122" target="_blank" rel="noopener" title="arrow.ListArray.values on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn ListArray.values(a: ListArray) -> view Array from { a }
```

</div>

<div class="ref-item" id="arrow-MetadataEntry"><a class="ref-name" href="#arrow-MetadataEntry">arrow.MetadataEntry</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/schema.blood#L28" target="_blank" rel="noopener" title="arrow.MetadataEntry on GitHub">pkg/arrow/schema.blood ↗</a></div>

```blood sig
pub struct MetadataEntry { key: str, value: str }
```

<div class="ref-item" id="arrow-NullArray"><a class="ref-name" href="#arrow-NullArray">arrow.NullArray</a><a class="ref-of" href="#of-arrow-NullArray">3 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L20" target="_blank" rel="noopener" title="arrow.NullArray on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub struct NullArray
```

Owned null array (all values are null; zero data buffers).

<div class="ref-members" id="of-arrow-NullArray">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="arrow-NullArray-into_slice" data-of="arrow.NullArray"><a class="ref-name" href="#arrow-NullArray-into_slice">arrow.NullArray.into_slice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L177" target="_blank" rel="noopener" title="arrow.NullArray.into_slice on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn NullArray.into_slice(move a: NullArray, offset: u64, len: u64) -> NullArray fails { Error }
```

<div class="ref-item" id="arrow-NullArray-len" data-of="arrow.NullArray"><a class="ref-name" href="#arrow-NullArray-len">arrow.NullArray.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L175" target="_blank" rel="noopener" title="arrow.NullArray.len on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn NullArray.len(a: NullArray) -> u64
```

<div class="ref-item" id="arrow-NullArray-new" data-of="arrow.NullArray"><a class="ref-name" href="#arrow-NullArray-new">arrow.NullArray.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L170" target="_blank" rel="noopener" title="arrow.NullArray.new on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn NullArray.new(len: u64) -> NullArray
```

</div>

<div class="ref-item" id="arrow-NullBuffer"><a class="ref-name" href="#arrow-NullBuffer">arrow.NullBuffer</a><a class="ref-of" href="#of-arrow-NullBuffer">18 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/bitmap.blood#L187" target="_blank" rel="noopener" title="arrow.NullBuffer on GitHub">pkg/arrow/bitmap.blood ↗</a></div>

```blood sig
pub struct NullBuffer { buf: Buffer, .. }
```

Owned Arrow validity bitmap with bit-level offset and cached null count.
When `has_bitmap` is false, all elements are valid and zero heap bytes are allocated.

<div class="ref-members" id="of-arrow-NullBuffer">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="arrow-NullBuffer-and" data-of="arrow.NullBuffer"><a class="ref-name" href="#arrow-NullBuffer-and">arrow.NullBuffer.and</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/bitmap.blood#L391" target="_blank" rel="noopener" title="arrow.NullBuffer.and on GitHub">pkg/arrow/bitmap.blood ↗</a></div>

```blood sig
pub fn NullBuffer.and(a: NullBuffer, b: NullBuffer) -> NullBuffer fails { Error }
```

Bitwise AND of two `NullBuffer`s of equal length (valid iff both are valid).

<div class="ref-item" id="arrow-NullBuffer-bit_offset" data-of="arrow.NullBuffer"><a class="ref-name" href="#arrow-NullBuffer-bit_offset">arrow.NullBuffer.bit_offset</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/bitmap.blood#L269" target="_blank" rel="noopener" title="arrow.NullBuffer.bit_offset on GitHub">pkg/arrow/bitmap.blood ↗</a></div>

```blood sig
pub fn NullBuffer.bit_offset(nb: NullBuffer) -> u64
```

<div class="ref-item" id="arrow-NullBuffer-from_buffer" data-of="arrow.NullBuffer"><a class="ref-name" href="#arrow-NullBuffer-from_buffer">arrow.NullBuffer.from_buffer</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/bitmap.blood#L213" target="_blank" rel="noopener" title="arrow.NullBuffer.from_buffer on GitHub">pkg/arrow/bitmap.blood ↗</a></div>

```blood sig
pub fn NullBuffer.from_buffer(move buf: Buffer, bit_offset: u64, bit_len: u64) -> NullBuffer fails { Error }
```

Construct a `NullBuffer` from an owned `Buffer`, validating size and computing null count.

<div class="ref-item" id="arrow-NullBuffer-from_parts" data-of="arrow.NullBuffer"><a class="ref-name" href="#arrow-NullBuffer-from_parts">arrow.NullBuffer.from_parts</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/bitmap.blood#L228" target="_blank" rel="noopener" title="arrow.NullBuffer.from_parts on GitHub">pkg/arrow/bitmap.blood ↗</a></div>

```blood sig
pub fn NullBuffer.from_parts(move buf: Buffer, bit_offset: u64, bit_len: u64, null_count: u64) -> NullBuffer fails { Error }
```

Construct a `NullBuffer`, validating buffer length and that `null_count` matches the bitmap.

<div class="ref-item" id="arrow-NullBuffer-has_bitmap" data-of="arrow.NullBuffer"><a class="ref-name" href="#arrow-NullBuffer-has_bitmap">arrow.NullBuffer.has_bitmap</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/bitmap.blood#L263" target="_blank" rel="noopener" title="arrow.NullBuffer.has_bitmap on GitHub">pkg/arrow/bitmap.blood ↗</a></div>

```blood sig
pub fn NullBuffer.has_bitmap(nb: NullBuffer) -> bool
```

<div class="ref-item" id="arrow-NullBuffer-into_slice" data-of="arrow.NullBuffer"><a class="ref-name" href="#arrow-NullBuffer-into_slice">arrow.NullBuffer.into_slice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/bitmap.blood#L305" target="_blank" rel="noopener" title="arrow.NullBuffer.into_slice on GitHub">pkg/arrow/bitmap.blood ↗</a></div>

```blood sig
pub fn NullBuffer.into_slice(move nb: NullBuffer, offset: u64, len: u64) -> NullBuffer fails { Error }
```

Zero-copy owned bit-slice (O(1) when all-valid or all-null; O(len) when partially null).

<div class="ref-item" id="arrow-NullBuffer-is_null" data-of="arrow.NullBuffer"><a class="ref-name" href="#arrow-NullBuffer-is_null">arrow.NullBuffer.is_null</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/bitmap.blood#L283" target="_blank" rel="noopener" title="arrow.NullBuffer.is_null on GitHub">pkg/arrow/bitmap.blood ↗</a></div>

```blood sig
pub fn NullBuffer.is_null(nb: NullBuffer, i: u64) -> bool requires i < nb.bit_len
```

<div class="ref-item" id="arrow-NullBuffer-is_valid" data-of="arrow.NullBuffer"><a class="ref-name" href="#arrow-NullBuffer-is_valid">arrow.NullBuffer.is_valid</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/bitmap.blood#L278" target="_blank" rel="noopener" title="arrow.NullBuffer.is_valid on GitHub">pkg/arrow/bitmap.blood ↗</a></div>

```blood sig
pub fn NullBuffer.is_valid(nb: NullBuffer, i: u64) -> bool requires i < nb.bit_len
```

<div class="ref-item" id="arrow-NullBuffer-len" data-of="arrow.NullBuffer"><a class="ref-name" href="#arrow-NullBuffer-len">arrow.NullBuffer.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/bitmap.blood#L266" target="_blank" rel="noopener" title="arrow.NullBuffer.len on GitHub">pkg/arrow/bitmap.blood ↗</a></div>

```blood sig
pub fn NullBuffer.len(nb: NullBuffer) -> u64
```

<div class="ref-item" id="arrow-NullBuffer-new_null" data-of="arrow.NullBuffer"><a class="ref-name" href="#arrow-NullBuffer-new_null">arrow.NullBuffer.new_null</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/bitmap.blood#L254" target="_blank" rel="noopener" title="arrow.NullBuffer.new_null on GitHub">pkg/arrow/bitmap.blood ↗</a></div>

```blood sig
pub fn NullBuffer.new_null(len: u64) -> NullBuffer
```

All-null bitmap of length `len` (every bit set to 0).

<div class="ref-item" id="arrow-NullBuffer-new_valid" data-of="arrow.NullBuffer"><a class="ref-name" href="#arrow-NullBuffer-new_valid">arrow.NullBuffer.new_valid</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/bitmap.blood#L241" target="_blank" rel="noopener" title="arrow.NullBuffer.new_valid on GitHub">pkg/arrow/bitmap.blood ↗</a></div>

```blood sig
pub fn NullBuffer.new_valid(len: u64) -> NullBuffer
```

All-valid bitmap of length `len` (every bit explicitly materialized as 1).

<div class="ref-item" id="arrow-NullBuffer-none" data-of="arrow.NullBuffer"><a class="ref-name" href="#arrow-NullBuffer-none">arrow.NullBuffer.none</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/bitmap.blood#L208" target="_blank" rel="noopener" title="arrow.NullBuffer.none on GitHub">pkg/arrow/bitmap.blood ↗</a></div>

```blood sig
pub fn NullBuffer.none(len: u64) -> NullBuffer
```

An absent validity bitmap (all elements valid, zero allocation).

<div class="ref-item" id="arrow-NullBuffer-null_count" data-of="arrow.NullBuffer"><a class="ref-name" href="#arrow-NullBuffer-null_count">arrow.NullBuffer.null_count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/bitmap.blood#L272" target="_blank" rel="noopener" title="arrow.NullBuffer.null_count on GitHub">pkg/arrow/bitmap.blood ↗</a></div>

```blood sig
pub fn NullBuffer.null_count(nb: NullBuffer) -> u64
```

<div class="ref-item" id="arrow-NullBuffer-raw_bytes" data-of="arrow.NullBuffer"><a class="ref-name" href="#arrow-NullBuffer-raw_bytes">arrow.NullBuffer.raw_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/bitmap.blood#L288" target="_blank" rel="noopener" title="arrow.NullBuffer.raw_bytes on GitHub">pkg/arrow/bitmap.blood ↗</a></div>

```blood sig
pub fn NullBuffer.raw_bytes(nb: NullBuffer) -> [u8] from { nb }
```

<div class="ref-item" id="arrow-NullBuffer-slice" data-of="arrow.NullBuffer"><a class="ref-name" href="#arrow-NullBuffer-slice">arrow.NullBuffer.slice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/bitmap.blood#L325" target="_blank" rel="noopener" title="arrow.NullBuffer.slice on GitHub">pkg/arrow/bitmap.blood ↗</a></div>

```blood sig
pub fn NullBuffer.slice(nb: NullBuffer, offset: u64, len: u64) -> NullBuffer fails { Error }
```

Compact owned bit-slice shifted to bit offset 0.

<div class="ref-item" id="arrow-NullBuffer-to_ipc_bytes" data-of="arrow.NullBuffer"><a class="ref-name" href="#arrow-NullBuffer-to_ipc_bytes">arrow.NullBuffer.to_ipc_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/bitmap.blood#L346" target="_blank" rel="noopener" title="arrow.NullBuffer.to_ipc_bytes on GitHub">pkg/arrow/bitmap.blood ↗</a></div>

```blood sig
pub fn NullBuffer.to_ipc_bytes(nb: NullBuffer) -> std.bytes.Bytes
```

Compact to a 0-offset byte buffer suitable for Arrow IPC serialization (empty when no nulls).

<div class="ref-item" id="arrow-NullBuffer-valid_count" data-of="arrow.NullBuffer"><a class="ref-name" href="#arrow-NullBuffer-valid_count">arrow.NullBuffer.valid_count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/bitmap.blood#L275" target="_blank" rel="noopener" title="arrow.NullBuffer.valid_count on GitHub">pkg/arrow/bitmap.blood ↗</a></div>

```blood sig
pub fn NullBuffer.valid_count(nb: NullBuffer) -> u64
```

<div class="ref-item" id="arrow-NullBuffer-view" data-of="arrow.NullBuffer"><a class="ref-name" href="#arrow-NullBuffer-view">arrow.NullBuffer.view</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/bitmap.blood#L294" target="_blank" rel="noopener" title="arrow.NullBuffer.view on GitHub">pkg/arrow/bitmap.blood ↗</a></div>

```blood sig
pub fn NullBuffer.view(nb: NullBuffer) -> NullView from { nb }
```

Borrow as a zero-copy `NullView`.

</div>

<div class="ref-item" id="arrow-NullBuilder"><a class="ref-name" href="#arrow-NullBuilder">arrow.NullBuilder</a><a class="ref-of" href="#of-arrow-NullBuilder">8 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/bitmap.blood#L648" target="_blank" rel="noopener" title="arrow.NullBuilder on GitHub">pkg/arrow/bitmap.blood ↗</a></div>

```blood sig
pub struct NullBuilder
```

Lazy validity bitmap builder: allocates ZERO bytes until the first null is appended.

<div class="ref-members" id="of-arrow-NullBuilder">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="arrow-NullBuilder-append_n_null" data-of="arrow.NullBuilder"><a class="ref-name" href="#arrow-NullBuilder-append_n_null">arrow.NullBuilder.append_n_null</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/bitmap.blood#L697" target="_blank" rel="noopener" title="arrow.NullBuilder.append_n_null on GitHub">pkg/arrow/bitmap.blood ↗</a></div>

```blood sig
pub fn NullBuilder.append_n_null(mut nb: NullBuilder, n: u64)
```

<div class="ref-item" id="arrow-NullBuilder-append_n_valid" data-of="arrow.NullBuilder"><a class="ref-name" href="#arrow-NullBuilder-append_n_valid">arrow.NullBuilder.append_n_valid</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/bitmap.blood#L677" target="_blank" rel="noopener" title="arrow.NullBuilder.append_n_valid on GitHub">pkg/arrow/bitmap.blood ↗</a></div>

```blood sig
pub fn NullBuilder.append_n_valid(mut nb: NullBuilder, n: u64)
```

<div class="ref-item" id="arrow-NullBuilder-append_null" data-of="arrow.NullBuilder"><a class="ref-name" href="#arrow-NullBuilder-append_null">arrow.NullBuilder.append_null</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/bitmap.blood#L685" target="_blank" rel="noopener" title="arrow.NullBuilder.append_null on GitHub">pkg/arrow/bitmap.blood ↗</a></div>

```blood sig
pub fn NullBuilder.append_null(mut nb: NullBuilder)
```

<div class="ref-item" id="arrow-NullBuilder-append_valid" data-of="arrow.NullBuilder"><a class="ref-name" href="#arrow-NullBuilder-append_valid">arrow.NullBuilder.append_valid</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/bitmap.blood#L669" target="_blank" rel="noopener" title="arrow.NullBuilder.append_valid on GitHub">pkg/arrow/bitmap.blood ↗</a></div>

```blood sig
pub fn NullBuilder.append_valid(mut nb: NullBuilder)
```

<div class="ref-item" id="arrow-NullBuilder-finish" data-of="arrow.NullBuilder"><a class="ref-name" href="#arrow-NullBuilder-finish">arrow.NullBuilder.finish</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/bitmap.blood#L713" target="_blank" rel="noopener" title="arrow.NullBuilder.finish on GitHub">pkg/arrow/bitmap.blood ↗</a></div>

```blood sig
pub fn NullBuilder.finish(move nb: NullBuilder) -> NullBuffer
```

Returns an absent `NullBuffer` (0 bytes allocated) if no nulls were appended,
or the materialized bitmap otherwise.

<div class="ref-item" id="arrow-NullBuilder-len" data-of="arrow.NullBuilder"><a class="ref-name" href="#arrow-NullBuilder-len">arrow.NullBuilder.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/bitmap.blood#L666" target="_blank" rel="noopener" title="arrow.NullBuilder.len on GitHub">pkg/arrow/bitmap.blood ↗</a></div>

```blood sig
pub fn NullBuilder.len(nb: NullBuilder) -> u64
```

<div class="ref-item" id="arrow-NullBuilder-new" data-of="arrow.NullBuilder"><a class="ref-name" href="#arrow-NullBuilder-new">arrow.NullBuilder.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/bitmap.blood#L656" target="_blank" rel="noopener" title="arrow.NullBuilder.new on GitHub">pkg/arrow/bitmap.blood ↗</a></div>

```blood sig
pub fn NullBuilder.new() -> NullBuilder
```

<div class="ref-item" id="arrow-NullBuilder-with_capacity" data-of="arrow.NullBuilder"><a class="ref-name" href="#arrow-NullBuilder-with_capacity">arrow.NullBuilder.with_capacity</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/bitmap.blood#L661" target="_blank" rel="noopener" title="arrow.NullBuilder.with_capacity on GitHub">pkg/arrow/bitmap.blood ↗</a></div>

```blood sig
pub fn NullBuilder.with_capacity(cap: u64) -> NullBuilder
```

</div>

<div class="ref-item" id="arrow-NullView"><a class="ref-name" href="#arrow-NullView">arrow.NullView</a><a class="ref-of" href="#of-arrow-NullView">12 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/bitmap.blood#L198" target="_blank" rel="noopener" title="arrow.NullView on GitHub">pkg/arrow/bitmap.blood ↗</a></div>

```blood sig
pub struct NullView
```

Zero-copy borrowed Arrow validity bitmap view.
When `has_bitmap` is false, all elements are valid.

<div class="ref-members" id="of-arrow-NullView">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="arrow-NullView-bit_offset" data-of="arrow.NullView"><a class="ref-name" href="#arrow-NullView-bit_offset">arrow.NullView.bit_offset</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/bitmap.blood#L459" target="_blank" rel="noopener" title="arrow.NullView.bit_offset on GitHub">pkg/arrow/bitmap.blood ↗</a></div>

```blood sig
pub fn NullView.bit_offset(v: NullView) -> u64
```

<div class="ref-item" id="arrow-NullView-from_parts" data-of="arrow.NullView"><a class="ref-name" href="#arrow-NullView-from_parts">arrow.NullView.from_parts</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/bitmap.blood#L440" target="_blank" rel="noopener" title="arrow.NullView.from_parts on GitHub">pkg/arrow/bitmap.blood ↗</a></div>

```blood sig
pub fn NullView.from_parts(bytes: [u8], bit_offset: u64, bit_len: u64, null_count: u64) -> NullView from { bytes } fails { Error }
```

Construct a `NullView`, validating slice length and that `null_count` matches the bitmap.

<div class="ref-item" id="arrow-NullView-from_slice" data-of="arrow.NullView"><a class="ref-name" href="#arrow-NullView-from_slice">arrow.NullView.from_slice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/bitmap.blood#L426" target="_blank" rel="noopener" title="arrow.NullView.from_slice on GitHub">pkg/arrow/bitmap.blood ↗</a></div>

```blood sig
pub fn NullView.from_slice(bytes: [u8], bit_offset: u64, bit_len: u64) -> NullView from { bytes } fails { Error }
```

Construct a `NullView` directly over a borrowed slice.

<div class="ref-item" id="arrow-NullView-has_bitmap" data-of="arrow.NullView"><a class="ref-name" href="#arrow-NullView-has_bitmap">arrow.NullView.has_bitmap</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/bitmap.blood#L453" target="_blank" rel="noopener" title="arrow.NullView.has_bitmap on GitHub">pkg/arrow/bitmap.blood ↗</a></div>

```blood sig
pub fn NullView.has_bitmap(v: NullView) -> bool
```

<div class="ref-item" id="arrow-NullView-is_null" data-of="arrow.NullView"><a class="ref-name" href="#arrow-NullView-is_null">arrow.NullView.is_null</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/bitmap.blood#L473" target="_blank" rel="noopener" title="arrow.NullView.is_null on GitHub">pkg/arrow/bitmap.blood ↗</a></div>

```blood sig
pub fn NullView.is_null(v: NullView, i: u64) -> bool requires i < v.bit_len
```

<div class="ref-item" id="arrow-NullView-is_valid" data-of="arrow.NullView"><a class="ref-name" href="#arrow-NullView-is_valid">arrow.NullView.is_valid</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/bitmap.blood#L468" target="_blank" rel="noopener" title="arrow.NullView.is_valid on GitHub">pkg/arrow/bitmap.blood ↗</a></div>

```blood sig
pub fn NullView.is_valid(v: NullView, i: u64) -> bool requires i < v.bit_len
```

<div class="ref-item" id="arrow-NullView-len" data-of="arrow.NullView"><a class="ref-name" href="#arrow-NullView-len">arrow.NullView.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/bitmap.blood#L456" target="_blank" rel="noopener" title="arrow.NullView.len on GitHub">pkg/arrow/bitmap.blood ↗</a></div>

```blood sig
pub fn NullView.len(v: NullView) -> u64
```

<div class="ref-item" id="arrow-NullView-none" data-of="arrow.NullView"><a class="ref-name" href="#arrow-NullView-none">arrow.NullView.none</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/bitmap.blood#L421" target="_blank" rel="noopener" title="arrow.NullView.none on GitHub">pkg/arrow/bitmap.blood ↗</a></div>

```blood sig
pub fn NullView.none(anchor: [u8], len: u64) -> NullView from { anchor }
```

Construct an absent `NullView` (all elements valid), borrowing an empty subslice from `anchor`.

<div class="ref-item" id="arrow-NullView-null_count" data-of="arrow.NullView"><a class="ref-name" href="#arrow-NullView-null_count">arrow.NullView.null_count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/bitmap.blood#L462" target="_blank" rel="noopener" title="arrow.NullView.null_count on GitHub">pkg/arrow/bitmap.blood ↗</a></div>

```blood sig
pub fn NullView.null_count(v: NullView) -> u64
```

<div class="ref-item" id="arrow-NullView-raw_bytes" data-of="arrow.NullView"><a class="ref-name" href="#arrow-NullView-raw_bytes">arrow.NullView.raw_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/bitmap.blood#L465" target="_blank" rel="noopener" title="arrow.NullView.raw_bytes on GitHub">pkg/arrow/bitmap.blood ↗</a></div>

```blood sig
pub fn NullView.raw_bytes(v: NullView) -> [u8] from { v }
```

<div class="ref-item" id="arrow-NullView-slice" data-of="arrow.NullView"><a class="ref-name" href="#arrow-NullView-slice">arrow.NullView.slice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/bitmap.blood#L478" target="_blank" rel="noopener" title="arrow.NullView.slice on GitHub">pkg/arrow/bitmap.blood ↗</a></div>

```blood sig
pub fn NullView.slice(v: NullView, offset: u64, len: u64) -> NullView from { v } fails { Error }
```

Zero-copy sub-view of `NullView` (O(1) when all-valid or all-null; O(len) when partially null).

<div class="ref-item" id="arrow-NullView-to_owned" data-of="arrow.NullView"><a class="ref-name" href="#arrow-NullView-to_owned">arrow.NullView.to_owned</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/bitmap.blood#L498" target="_blank" rel="noopener" title="arrow.NullView.to_owned on GitHub">pkg/arrow/bitmap.blood ↗</a></div>

```blood sig
pub fn NullView.to_owned(v: NullView) -> NullBuffer
```

Materialize a `NullView` into a compact 0-offset owned `NullBuffer`.

</div>

<div class="ref-item" id="arrow-PrimitiveArray"><a class="ref-name" href="#arrow-PrimitiveArray">arrow.PrimitiveArray</a><a class="ref-of" href="#of-arrow-PrimitiveArray">23 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L42" target="_blank" rel="noopener" title="arrow.PrimitiveArray on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub struct PrimitiveArray
```

Owned fixed-width primitive array storing raw little-endian Arrow values.

<div class="ref-members" id="of-arrow-PrimitiveArray">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="arrow-PrimitiveArray-byte_width" data-of="arrow.PrimitiveArray"><a class="ref-name" href="#arrow-PrimitiveArray-byte_width">arrow.PrimitiveArray.byte_width</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L349" target="_blank" rel="noopener" title="arrow.PrimitiveArray.byte_width on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn PrimitiveArray.byte_width(a: PrimitiveArray) -> u64
```

<div class="ref-item" id="arrow-PrimitiveArray-data_type" data-of="arrow.PrimitiveArray"><a class="ref-name" href="#arrow-PrimitiveArray-data_type">arrow.PrimitiveArray.data_type</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L352" target="_blank" rel="noopener" title="arrow.PrimitiveArray.data_type on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn PrimitiveArray.data_type(a: PrimitiveArray) -> view DataType from { a }
```

<div class="ref-item" id="arrow-PrimitiveArray-decimal128_at" data-of="arrow.PrimitiveArray"><a class="ref-name" href="#arrow-PrimitiveArray-decimal128_at">arrow.PrimitiveArray.decimal128_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L437" target="_blank" rel="noopener" title="arrow.PrimitiveArray.decimal128_at on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn PrimitiveArray.decimal128_at(a: PrimitiveArray, i: u64) -> (u64, i64) requires i < a.len && a.byte_width == 16u64
```

Read a Decimal128 element as `(lo: u64, hi: i64)` (two's-complement little-endian 128-bit integer).

<div class="ref-item" id="arrow-PrimitiveArray-f32_at" data-of="arrow.PrimitiveArray"><a class="ref-name" href="#arrow-PrimitiveArray-f32_at">arrow.PrimitiveArray.f32_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L426" target="_blank" rel="noopener" title="arrow.PrimitiveArray.f32_at on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn PrimitiveArray.f32_at(a: PrimitiveArray, i: u64) -> f32 requires i < a.len && a.byte_width == 4u64
```

<div class="ref-item" id="arrow-PrimitiveArray-f64_at" data-of="arrow.PrimitiveArray"><a class="ref-name" href="#arrow-PrimitiveArray-f64_at">arrow.PrimitiveArray.f64_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L431" target="_blank" rel="noopener" title="arrow.PrimitiveArray.f64_at on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn PrimitiveArray.f64_at(a: PrimitiveArray, i: u64) -> f64 requires i < a.len && a.byte_width == 8u64
```

<div class="ref-item" id="arrow-PrimitiveArray-from_parts" data-of="arrow.PrimitiveArray"><a class="ref-name" href="#arrow-PrimitiveArray-from_parts">arrow.PrimitiveArray.from_parts</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L315" target="_blank" rel="noopener" title="arrow.PrimitiveArray.from_parts on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn PrimitiveArray.from_parts(move data_type: DataType, move values: Buffer, move nulls: NullBuffer, offset: u64, len: u64 ) -> PrimitiveArray fails { Error }
```

<div class="ref-item" id="arrow-PrimitiveArray-i16_at" data-of="arrow.PrimitiveArray"><a class="ref-name" href="#arrow-PrimitiveArray-i16_at">arrow.PrimitiveArray.i16_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L396" target="_blank" rel="noopener" title="arrow.PrimitiveArray.i16_at on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn PrimitiveArray.i16_at(a: PrimitiveArray, i: u64) -> i16 requires i < a.len && a.byte_width == 2u64
```

<div class="ref-item" id="arrow-PrimitiveArray-i32_at" data-of="arrow.PrimitiveArray"><a class="ref-name" href="#arrow-PrimitiveArray-i32_at">arrow.PrimitiveArray.i32_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L406" target="_blank" rel="noopener" title="arrow.PrimitiveArray.i32_at on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn PrimitiveArray.i32_at(a: PrimitiveArray, i: u64) -> i32 requires i < a.len && a.byte_width == 4u64
```

<div class="ref-item" id="arrow-PrimitiveArray-i64_at" data-of="arrow.PrimitiveArray"><a class="ref-name" href="#arrow-PrimitiveArray-i64_at">arrow.PrimitiveArray.i64_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L416" target="_blank" rel="noopener" title="arrow.PrimitiveArray.i64_at on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn PrimitiveArray.i64_at(a: PrimitiveArray, i: u64) -> i64 requires i < a.len && a.byte_width == 8u64
```

<div class="ref-item" id="arrow-PrimitiveArray-i8_at" data-of="arrow.PrimitiveArray"><a class="ref-name" href="#arrow-PrimitiveArray-i8_at">arrow.PrimitiveArray.i8_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L386" target="_blank" rel="noopener" title="arrow.PrimitiveArray.i8_at on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn PrimitiveArray.i8_at(a: PrimitiveArray, i: u64) -> i8 requires i < a.len && a.byte_width == 1u64
```

<div class="ref-item" id="arrow-PrimitiveArray-into_slice" data-of="arrow.PrimitiveArray"><a class="ref-name" href="#arrow-PrimitiveArray-into_slice">arrow.PrimitiveArray.into_slice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L444" target="_blank" rel="noopener" title="arrow.PrimitiveArray.into_slice on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn PrimitiveArray.into_slice(move a: PrimitiveArray, offset: u64, len: u64) -> PrimitiveArray fails { Error }
```

Zero-copy owned slice (O(1) when all-valid or all-null; O(len) when partially null).

<div class="ref-item" id="arrow-PrimitiveArray-is_valid" data-of="arrow.PrimitiveArray"><a class="ref-name" href="#arrow-PrimitiveArray-is_valid">arrow.PrimitiveArray.is_valid</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L358" target="_blank" rel="noopener" title="arrow.PrimitiveArray.is_valid on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn PrimitiveArray.is_valid(a: PrimitiveArray, i: u64) -> bool requires i < a.len
```

<div class="ref-item" id="arrow-PrimitiveArray-len" data-of="arrow.PrimitiveArray"><a class="ref-name" href="#arrow-PrimitiveArray-len">arrow.PrimitiveArray.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L343" target="_blank" rel="noopener" title="arrow.PrimitiveArray.len on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn PrimitiveArray.len(a: PrimitiveArray) -> u64
```

<div class="ref-item" id="arrow-PrimitiveArray-null_count" data-of="arrow.PrimitiveArray"><a class="ref-name" href="#arrow-PrimitiveArray-null_count">arrow.PrimitiveArray.null_count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L355" target="_blank" rel="noopener" title="arrow.PrimitiveArray.null_count on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn PrimitiveArray.null_count(a: PrimitiveArray) -> u64
```

<div class="ref-item" id="arrow-PrimitiveArray-nulls_view" data-of="arrow.PrimitiveArray"><a class="ref-name" href="#arrow-PrimitiveArray-nulls_view">arrow.PrimitiveArray.nulls_view</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L371" target="_blank" rel="noopener" title="arrow.PrimitiveArray.nulls_view on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn PrimitiveArray.nulls_view(a: PrimitiveArray) -> NullView from { a }
```

<div class="ref-item" id="arrow-PrimitiveArray-offset" data-of="arrow.PrimitiveArray"><a class="ref-name" href="#arrow-PrimitiveArray-offset">arrow.PrimitiveArray.offset</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L346" target="_blank" rel="noopener" title="arrow.PrimitiveArray.offset on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn PrimitiveArray.offset(a: PrimitiveArray) -> u64
```

<div class="ref-item" id="arrow-PrimitiveArray-raw_values" data-of="arrow.PrimitiveArray"><a class="ref-name" href="#arrow-PrimitiveArray-raw_values">arrow.PrimitiveArray.raw_values</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L364" target="_blank" rel="noopener" title="arrow.PrimitiveArray.raw_values on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn PrimitiveArray.raw_values(a: PrimitiveArray) -> [u8] from { a }
```

Active little-endian byte slice covering `[offset * byte_width .. (offset + len) * byte_width]`.

<div class="ref-item" id="arrow-PrimitiveArray-slice" data-of="arrow.PrimitiveArray"><a class="ref-name" href="#arrow-PrimitiveArray-slice">arrow.PrimitiveArray.slice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L458" target="_blank" rel="noopener" title="arrow.PrimitiveArray.slice on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn PrimitiveArray.slice(a: PrimitiveArray, offset: u64, len: u64) -> PrimitiveArray fails { Error }
```

Compact owned slice.

<div class="ref-item" id="arrow-PrimitiveArray-u16_at" data-of="arrow.PrimitiveArray"><a class="ref-name" href="#arrow-PrimitiveArray-u16_at">arrow.PrimitiveArray.u16_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L401" target="_blank" rel="noopener" title="arrow.PrimitiveArray.u16_at on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn PrimitiveArray.u16_at(a: PrimitiveArray, i: u64) -> u16 requires i < a.len && a.byte_width == 2u64
```

<div class="ref-item" id="arrow-PrimitiveArray-u32_at" data-of="arrow.PrimitiveArray"><a class="ref-name" href="#arrow-PrimitiveArray-u32_at">arrow.PrimitiveArray.u32_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L411" target="_blank" rel="noopener" title="arrow.PrimitiveArray.u32_at on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn PrimitiveArray.u32_at(a: PrimitiveArray, i: u64) -> u32 requires i < a.len && a.byte_width == 4u64
```

<div class="ref-item" id="arrow-PrimitiveArray-u64_at" data-of="arrow.PrimitiveArray"><a class="ref-name" href="#arrow-PrimitiveArray-u64_at">arrow.PrimitiveArray.u64_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L421" target="_blank" rel="noopener" title="arrow.PrimitiveArray.u64_at on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn PrimitiveArray.u64_at(a: PrimitiveArray, i: u64) -> u64 requires i < a.len && a.byte_width == 8u64
```

<div class="ref-item" id="arrow-PrimitiveArray-u8_at" data-of="arrow.PrimitiveArray"><a class="ref-name" href="#arrow-PrimitiveArray-u8_at">arrow.PrimitiveArray.u8_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L391" target="_blank" rel="noopener" title="arrow.PrimitiveArray.u8_at on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn PrimitiveArray.u8_at(a: PrimitiveArray, i: u64) -> u8 requires i < a.len && a.byte_width == 1u64
```

<div class="ref-item" id="arrow-PrimitiveArray-view" data-of="arrow.PrimitiveArray"><a class="ref-name" href="#arrow-PrimitiveArray-view">arrow.PrimitiveArray.view</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L376" target="_blank" rel="noopener" title="arrow.PrimitiveArray.view on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn PrimitiveArray.view(a: PrimitiveArray) -> PrimitiveView from { a }
```

</div>

<div class="ref-item" id="arrow-PrimitiveView"><a class="ref-name" href="#arrow-PrimitiveView">arrow.PrimitiveView</a><a class="ref-of" href="#of-arrow-PrimitiveView">13 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L123" target="_blank" rel="noopener" title="arrow.PrimitiveView on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub struct PrimitiveView
```

Zero-copy borrowed view of a fixed-width primitive column (e.g., over an owned array or IPC slice).

<div class="ref-members" id="of-arrow-PrimitiveView">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="arrow-PrimitiveView-byte_width" data-of="arrow.PrimitiveView"><a class="ref-name" href="#arrow-PrimitiveView-byte_width">arrow.PrimitiveView.byte_width</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L490" target="_blank" rel="noopener" title="arrow.PrimitiveView.byte_width on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn PrimitiveView.byte_width(v: PrimitiveView) -> u64
```

<div class="ref-item" id="arrow-PrimitiveView-f32_at" data-of="arrow.PrimitiveView"><a class="ref-name" href="#arrow-PrimitiveView-f32_at">arrow.PrimitiveView.f32_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L517" target="_blank" rel="noopener" title="arrow.PrimitiveView.f32_at on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn PrimitiveView.f32_at(v: PrimitiveView, i: u64) -> f32 requires i < v.len && v.byte_width == 4u64
```

<div class="ref-item" id="arrow-PrimitiveView-f64_at" data-of="arrow.PrimitiveView"><a class="ref-name" href="#arrow-PrimitiveView-f64_at">arrow.PrimitiveView.f64_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L522" target="_blank" rel="noopener" title="arrow.PrimitiveView.f64_at on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn PrimitiveView.f64_at(v: PrimitiveView, i: u64) -> f64 requires i < v.len && v.byte_width == 8u64
```

<div class="ref-item" id="arrow-PrimitiveView-from_parts" data-of="arrow.PrimitiveView"><a class="ref-name" href="#arrow-PrimitiveView-from_parts">arrow.PrimitiveView.from_parts</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L474" target="_blank" rel="noopener" title="arrow.PrimitiveView.from_parts on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn PrimitiveView.from_parts(byte_width: u64, values: [u8], nulls: NullView, len: u64 ) -> PrimitiveView from { values, nulls } fails { Error }
```

<div class="ref-item" id="arrow-PrimitiveView-i32_at" data-of="arrow.PrimitiveView"><a class="ref-name" href="#arrow-PrimitiveView-i32_at">arrow.PrimitiveView.i32_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L507" target="_blank" rel="noopener" title="arrow.PrimitiveView.i32_at on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn PrimitiveView.i32_at(v: PrimitiveView, i: u64) -> i32 requires i < v.len && v.byte_width == 4u64
```

<div class="ref-item" id="arrow-PrimitiveView-i64_at" data-of="arrow.PrimitiveView"><a class="ref-name" href="#arrow-PrimitiveView-i64_at">arrow.PrimitiveView.i64_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L512" target="_blank" rel="noopener" title="arrow.PrimitiveView.i64_at on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn PrimitiveView.i64_at(v: PrimitiveView, i: u64) -> i64 requires i < v.len && v.byte_width == 8u64
```

<div class="ref-item" id="arrow-PrimitiveView-is_valid" data-of="arrow.PrimitiveView"><a class="ref-name" href="#arrow-PrimitiveView-is_valid">arrow.PrimitiveView.is_valid</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L502" target="_blank" rel="noopener" title="arrow.PrimitiveView.is_valid on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn PrimitiveView.is_valid(v: PrimitiveView, i: u64) -> bool requires i < v.len
```

<div class="ref-item" id="arrow-PrimitiveView-len" data-of="arrow.PrimitiveView"><a class="ref-name" href="#arrow-PrimitiveView-len">arrow.PrimitiveView.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L487" target="_blank" rel="noopener" title="arrow.PrimitiveView.len on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn PrimitiveView.len(v: PrimitiveView) -> u64
```

<div class="ref-item" id="arrow-PrimitiveView-null_count" data-of="arrow.PrimitiveView"><a class="ref-name" href="#arrow-PrimitiveView-null_count">arrow.PrimitiveView.null_count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L499" target="_blank" rel="noopener" title="arrow.PrimitiveView.null_count on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn PrimitiveView.null_count(v: PrimitiveView) -> u64
```

<div class="ref-item" id="arrow-PrimitiveView-nulls" data-of="arrow.PrimitiveView"><a class="ref-name" href="#arrow-PrimitiveView-nulls">arrow.PrimitiveView.nulls</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L496" target="_blank" rel="noopener" title="arrow.PrimitiveView.nulls on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn PrimitiveView.nulls(v: PrimitiveView) -> NullView from { v }
```

<div class="ref-item" id="arrow-PrimitiveView-raw_values" data-of="arrow.PrimitiveView"><a class="ref-name" href="#arrow-PrimitiveView-raw_values">arrow.PrimitiveView.raw_values</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L493" target="_blank" rel="noopener" title="arrow.PrimitiveView.raw_values on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn PrimitiveView.raw_values(v: PrimitiveView) -> [u8] from { v }
```

<div class="ref-item" id="arrow-PrimitiveView-slice" data-of="arrow.PrimitiveView"><a class="ref-name" href="#arrow-PrimitiveView-slice">arrow.PrimitiveView.slice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L527" target="_blank" rel="noopener" title="arrow.PrimitiveView.slice on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn PrimitiveView.slice(v: PrimitiveView, offset: u64, len: u64) -> PrimitiveView from { v } fails { Error }
```

Zero-copy slice of a `PrimitiveView` (O(1) when all-valid or all-null; O(len) when partially null).

<div class="ref-item" id="arrow-PrimitiveView-to_owned" data-of="arrow.PrimitiveView"><a class="ref-name" href="#arrow-PrimitiveView-to_owned">arrow.PrimitiveView.to_owned</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L535" target="_blank" rel="noopener" title="arrow.PrimitiveView.to_owned on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn PrimitiveView.to_owned(v: PrimitiveView, move data_type: DataType) -> PrimitiveArray fails { Error }
```

</div>

<div class="ref-item" id="arrow-RecordBatch"><a class="ref-name" href="#arrow-RecordBatch">arrow.RecordBatch</a><a class="ref-of" href="#of-arrow-RecordBatch">11 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/batch.blood#L5" target="_blank" rel="noopener" title="arrow.RecordBatch on GitHub">pkg/arrow/batch.blood ↗</a></div>

```blood sig
pub struct RecordBatch
```

A two-dimensional columnar table batch pairing a `Schema` with equal-length `Array` columns.

<div class="ref-members" id="of-arrow-RecordBatch">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="arrow-RecordBatch-column" data-of="arrow.RecordBatch"><a class="ref-name" href="#arrow-RecordBatch-column">arrow.RecordBatch.column</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/batch.blood#L85" target="_blank" rel="noopener" title="arrow.RecordBatch.column on GitHub">pkg/arrow/batch.blood ↗</a></div>

```blood sig
pub fn RecordBatch.column(b: RecordBatch, idx: u64) -> view Array from { b } requires idx < b.columns.len()
```

<div class="ref-item" id="arrow-RecordBatch-column_by_name" data-of="arrow.RecordBatch"><a class="ref-name" href="#arrow-RecordBatch-column_by_name">arrow.RecordBatch.column_by_name</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/batch.blood#L90" target="_blank" rel="noopener" title="arrow.RecordBatch.column_by_name on GitHub">pkg/arrow/batch.blood ↗</a></div>

```blood sig
pub fn RecordBatch.column_by_name(b: RecordBatch, name: str) -> Option<view Array> from { b }
```

Look up a column by field name.

<div class="ref-item" id="arrow-RecordBatch-into_slice" data-of="arrow.RecordBatch"><a class="ref-name" href="#arrow-RecordBatch-into_slice">arrow.RecordBatch.into_slice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/batch.blood#L99" target="_blank" rel="noopener" title="arrow.RecordBatch.into_slice on GitHub">pkg/arrow/batch.blood ↗</a></div>

```blood sig
pub fn RecordBatch.into_slice(move b: RecordBatch, offset: u64, len: u64) -> RecordBatch fails { Error }
```

Zero-copy owned slice across all columns (O(columns) with column-vector allocation when
all-valid or all-null; also O(len) per partially null column, and recursively for structs).

<div class="ref-item" id="arrow-RecordBatch-new" data-of="arrow.RecordBatch"><a class="ref-name" href="#arrow-RecordBatch-new">arrow.RecordBatch.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/batch.blood#L34" target="_blank" rel="noopener" title="arrow.RecordBatch.new on GitHub">pkg/arrow/batch.blood ↗</a></div>

```blood sig
pub fn RecordBatch.new(move schema: Schema, move columns: Vec<Array>) -> RecordBatch fails { Error }
```

Construct a validated `RecordBatch`, enforcing schema/column count, types, equal row counts,
and non-nullable field constraints.

<div class="ref-item" id="arrow-RecordBatch-new_empty" data-of="arrow.RecordBatch"><a class="ref-name" href="#arrow-RecordBatch-new_empty">arrow.RecordBatch.new_empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/batch.blood#L66" target="_blank" rel="noopener" title="arrow.RecordBatch.new_empty on GitHub">pkg/arrow/batch.blood ↗</a></div>

```blood sig
pub fn RecordBatch.new_empty(move schema: Schema) -> RecordBatch fails { Error }
```

Construct a 0-row `RecordBatch` conforming to `schema`.

<div class="ref-item" id="arrow-RecordBatch-num_columns" data-of="arrow.RecordBatch"><a class="ref-name" href="#arrow-RecordBatch-num_columns">arrow.RecordBatch.num_columns</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/batch.blood#L79" target="_blank" rel="noopener" title="arrow.RecordBatch.num_columns on GitHub">pkg/arrow/batch.blood ↗</a></div>

```blood sig
pub fn RecordBatch.num_columns(b: RecordBatch) -> u64
```

<div class="ref-item" id="arrow-RecordBatch-num_rows" data-of="arrow.RecordBatch"><a class="ref-name" href="#arrow-RecordBatch-num_rows">arrow.RecordBatch.num_rows</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/batch.blood#L76" target="_blank" rel="noopener" title="arrow.RecordBatch.num_rows on GitHub">pkg/arrow/batch.blood ↗</a></div>

```blood sig
pub fn RecordBatch.num_rows(b: RecordBatch) -> u64
```

<div class="ref-item" id="arrow-RecordBatch-project" data-of="arrow.RecordBatch"><a class="ref-name" href="#arrow-RecordBatch-project">arrow.RecordBatch.project</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/batch.blood#L120" target="_blank" rel="noopener" title="arrow.RecordBatch.project on GitHub">pkg/arrow/batch.blood ↗</a></div>

```blood sig
pub fn RecordBatch.project(b: RecordBatch, indices: [u64]) -> RecordBatch fails { Error }
```

Select a subset of columns by index.

<div class="ref-item" id="arrow-RecordBatch-schema" data-of="arrow.RecordBatch"><a class="ref-name" href="#arrow-RecordBatch-schema">arrow.RecordBatch.schema</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/batch.blood#L82" target="_blank" rel="noopener" title="arrow.RecordBatch.schema on GitHub">pkg/arrow/batch.blood ↗</a></div>

```blood sig
pub fn RecordBatch.schema(b: RecordBatch) -> view Schema from { b }
```

<div class="ref-item" id="arrow-RecordBatch-slice" data-of="arrow.RecordBatch"><a class="ref-name" href="#arrow-RecordBatch-slice">arrow.RecordBatch.slice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/batch.blood#L108" target="_blank" rel="noopener" title="arrow.RecordBatch.slice on GitHub">pkg/arrow/batch.blood ↗</a></div>

```blood sig
pub fn RecordBatch.slice(b: RecordBatch, offset: u64, len: u64) -> RecordBatch fails { Error }
```

Compact owned slice across all columns.

<div class="ref-item" id="arrow-RecordBatch-with_row_count" data-of="arrow.RecordBatch"><a class="ref-name" href="#arrow-RecordBatch-with_row_count">arrow.RecordBatch.with_row_count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/batch.blood#L40" target="_blank" rel="noopener" title="arrow.RecordBatch.with_row_count on GitHub">pkg/arrow/batch.blood ↗</a></div>

```blood sig
pub fn RecordBatch.with_row_count(move schema: Schema, move columns: Vec<Array>, num_rows: u64) -> RecordBatch fails { Error }
```

Construct a `RecordBatch` with an explicit row count (supports 0-column batches with `num_rows > 0`).

</div>

<div class="ref-item" id="arrow-Schema"><a class="ref-name" href="#arrow-Schema">arrow.Schema</a><a class="ref-of" href="#of-arrow-Schema">6 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/schema.blood#L79" target="_blank" rel="noopener" title="arrow.Schema on GitHub">pkg/arrow/schema.blood ↗</a></div>

```blood sig
pub struct Schema { fields: std.Vec<Field>, metadata: std.Vec<MetadataEntry> }
```

An ordered collection of `Field`s describing the columns of a `RecordBatch`.

<div class="ref-members" id="of-arrow-Schema">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="arrow-Schema-index_of" data-of="arrow.Schema"><a class="ref-name" href="#arrow-Schema-index_of">arrow.Schema.index_of</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/schema.blood#L110" target="_blank" rel="noopener" title="arrow.Schema.index_of on GitHub">pkg/arrow/schema.blood ↗</a></div>

```blood sig
pub fn Schema.index_of(s: Schema, name: str) -> Option<u64>
```

Find the index of the first field matching `name`, if any.

<div class="ref-item" id="arrow-Schema-new" data-of="arrow.Schema"><a class="ref-name" href="#arrow-Schema-new">arrow.Schema.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/schema.blood#L95" target="_blank" rel="noopener" title="arrow.Schema.new on GitHub">pkg/arrow/schema.blood ↗</a></div>

```blood sig
pub fn Schema.new(move fields: Vec<Field>) -> Schema
```

Construct a schema from a list of fields.

<div class="ref-item" id="arrow-Schema-num_fields" data-of="arrow.Schema"><a class="ref-name" href="#arrow-Schema-num_fields">arrow.Schema.num_fields</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/schema.blood#L105" target="_blank" rel="noopener" title="arrow.Schema.num_fields on GitHub">pkg/arrow/schema.blood ↗</a></div>

```blood sig
pub fn Schema.num_fields(s: Schema) -> u64
```

<div class="ref-item" id="arrow-Schema-project" data-of="arrow.Schema"><a class="ref-name" href="#arrow-Schema-project">arrow.Schema.project</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/schema.blood#L121" target="_blank" rel="noopener" title="arrow.Schema.project on GitHub">pkg/arrow/schema.blood ↗</a></div>

```blood sig
pub fn Schema.project(s: Schema, indices: [u64]) -> Schema fails { Error }
```

Return a projected schema containing only the fields at `indices`.

<div class="ref-item" id="arrow-Schema-validate" data-of="arrow.Schema"><a class="ref-name" href="#arrow-Schema-validate">arrow.Schema.validate</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/schema.blood#L609" target="_blank" rel="noopener" title="arrow.Schema.validate on GitHub">pkg/arrow/schema.blood ↗</a></div>

```blood sig
pub fn Schema.validate(s: Schema) fails { Error }
```

Validate every field in `s` and reject conflicting `value_type`s for fields sharing a resolved
post-order `dict_id`, as well as shared `dict_id`s whose `value_type` contains an auto-assigned
nested dictionary (`Error.InvalidSchema`).

<div class="ref-item" id="arrow-Schema-with_metadata" data-of="arrow.Schema"><a class="ref-name" href="#arrow-Schema-with_metadata">arrow.Schema.with_metadata</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/schema.blood#L100" target="_blank" rel="noopener" title="arrow.Schema.with_metadata on GitHub">pkg/arrow/schema.blood ↗</a></div>

```blood sig
pub fn Schema.with_metadata(move fields: Vec<Field>, move metadata: Vec<MetadataEntry>) -> Schema
```

Construct a schema with custom key-value metadata.

</div>

<div class="ref-item" id="arrow-StreamReader"><a class="ref-name" href="#arrow-StreamReader">arrow.StreamReader</a><a class="ref-of" href="#of-arrow-StreamReader">5 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/ipc/stream.blood#L71" target="_blank" rel="noopener" title="arrow.StreamReader on GitHub">pkg/arrow/ipc/stream.blood ↗</a></div>

```blood sig
pub struct StreamReader
```

Streaming Arrow IPC reader operating over a caller-owned `[u8]` slice.

Supports both owned decoding (`next_batch`) and zero-copy layout indexing (`next_layout`).

<div class="ref-members" id="of-arrow-StreamReader">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="arrow-StreamReader-new" data-of="arrow.StreamReader"><a class="ref-name" href="#arrow-StreamReader-new">arrow.StreamReader.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/ipc/stream.blood#L84" target="_blank" rel="noopener" title="arrow.StreamReader.new on GitHub">pkg/arrow/ipc/stream.blood ↗</a></div>

```blood sig
pub fn StreamReader.new(src: [u8]) -> StreamReader fails { Error }
```

Initialize a `StreamReader` by parsing the leading Arrow IPC `Schema` message from `src`.

<div class="ref-item" id="arrow-StreamReader-next_batch" data-of="arrow.StreamReader"><a class="ref-name" href="#arrow-StreamReader-next_batch">arrow.StreamReader.next_batch</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/ipc/stream.blood#L169" target="_blank" rel="noopener" title="arrow.StreamReader.next_batch on GitHub">pkg/arrow/ipc/stream.blood ↗</a></div>

```blood sig
pub fn StreamReader.next_batch(mut r: StreamReader, src: [u8]) -> Option<RecordBatch> fails { Error }
```

Decode the next `RecordBatch` from `src` (applying any intervening `DictionaryBatch`es),
enforcing per-batch data and metadata limits.
Returns `.None` at EOS / EOF.

<div class="ref-item" id="arrow-StreamReader-next_layout" data-of="arrow.StreamReader"><a class="ref-name" href="#arrow-StreamReader-next_layout">arrow.StreamReader.next_layout</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/ipc/stream.blood#L176" target="_blank" rel="noopener" title="arrow.StreamReader.next_layout on GitHub">pkg/arrow/ipc/stream.blood ↗</a></div>

```blood sig
pub fn StreamReader.next_layout(mut r: StreamReader, src: [u8]) -> Option<BatchLayout> fails { Error }
```

Zero-copy decode of the next uncompressed flat `RecordBatch` as a `BatchLayout`
pointing directly into `src`.

<div class="ref-item" id="arrow-StreamReader-schema" data-of="arrow.StreamReader"><a class="ref-name" href="#arrow-StreamReader-schema">arrow.StreamReader.schema</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/ipc/stream.blood#L116" target="_blank" rel="noopener" title="arrow.StreamReader.schema on GitHub">pkg/arrow/ipc/stream.blood ↗</a></div>

```blood sig
pub fn StreamReader.schema(r: StreamReader) -> view Schema from { r }
```

<div class="ref-item" id="arrow-StreamReader-with_options" data-of="arrow.StreamReader"><a class="ref-name" href="#arrow-StreamReader-with_options">arrow.StreamReader.with_options</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/ipc/stream.blood#L89" target="_blank" rel="noopener" title="arrow.StreamReader.with_options on GitHub">pkg/arrow/ipc/stream.blood ↗</a></div>

```blood sig
pub fn StreamReader.with_options(src: [u8], options: IpcReadOptions) -> StreamReader fails { Error }
```

Initialize a `StreamReader` with explicit `IpcReadOptions`.

</div>

<div class="ref-item" id="arrow-StreamWriter"><a class="ref-name" href="#arrow-StreamWriter">arrow.StreamWriter</a><a class="ref-of" href="#of-arrow-StreamWriter">4 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/ipc/stream.blood#L8" target="_blank" rel="noopener" title="arrow.StreamWriter on GitHub">pkg/arrow/ipc/stream.blood ↗</a></div>

```blood sig
pub struct StreamWriter
```

Streaming Arrow IPC writer accumulating encoded bytes into an owned `std.bytes.Bytes`.

<div class="ref-members" id="of-arrow-StreamWriter">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="arrow-StreamWriter-finish" data-of="arrow.StreamWriter"><a class="ref-name" href="#arrow-StreamWriter-finish">arrow.StreamWriter.finish</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/ipc/stream.blood#L46" target="_blank" rel="noopener" title="arrow.StreamWriter.finish on GitHub">pkg/arrow/ipc/stream.blood ↗</a></div>

```blood sig
pub fn StreamWriter.finish(move w: StreamWriter) -> std.bytes.Bytes
```

Emit the Arrow IPC EOS marker (`0xFFFFFFFF 0x00000000`) and return the encoded stream bytes.

<div class="ref-item" id="arrow-StreamWriter-new" data-of="arrow.StreamWriter"><a class="ref-name" href="#arrow-StreamWriter-new">arrow.StreamWriter.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/ipc/stream.blood#L18" target="_blank" rel="noopener" title="arrow.StreamWriter.new on GitHub">pkg/arrow/ipc/stream.blood ↗</a></div>

```blood sig
pub fn StreamWriter.new(move schema: Schema) -> StreamWriter fails { Error }
```

Create a `StreamWriter` with default options (8-byte alignment, uncompressed) and emit the Schema header.

<div class="ref-item" id="arrow-StreamWriter-with_options" data-of="arrow.StreamWriter"><a class="ref-name" href="#arrow-StreamWriter-with_options">arrow.StreamWriter.with_options</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/ipc/stream.blood#L23" target="_blank" rel="noopener" title="arrow.StreamWriter.with_options on GitHub">pkg/arrow/ipc/stream.blood ↗</a></div>

```blood sig
pub fn StreamWriter.with_options(move schema: Schema, options: IpcWriteOptions) -> StreamWriter fails { Error }
```

Create a `StreamWriter` with explicit `IpcWriteOptions` and emit the Schema header.

<div class="ref-item" id="arrow-StreamWriter-write_batch" data-of="arrow.StreamWriter"><a class="ref-name" href="#arrow-StreamWriter-write_batch">arrow.StreamWriter.write_batch</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/ipc/stream.blood#L37" target="_blank" rel="noopener" title="arrow.StreamWriter.write_batch on GitHub">pkg/arrow/ipc/stream.blood ↗</a></div>

```blood sig
pub fn StreamWriter.write_batch(mut w: StreamWriter, batch: RecordBatch) fails { Error }
```

Write a `RecordBatch` (and any unemitted `DictionaryBatch`es it depends on) to the stream.

</div>

<div class="ref-item" id="arrow-StringBuilder"><a class="ref-name" href="#arrow-StringBuilder">arrow.StringBuilder</a><a class="ref-of" href="#of-arrow-StringBuilder">8 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/builder.blood#L516" target="_blank" rel="noopener" title="arrow.StringBuilder on GitHub">pkg/arrow/builder.blood ↗</a></div>

```blood sig
pub struct StringBuilder
```

<div class="ref-members" id="of-arrow-StringBuilder">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="arrow-StringBuilder-append" data-of="arrow.StringBuilder"><a class="ref-name" href="#arrow-StringBuilder-append">arrow.StringBuilder.append</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/builder.blood#L561" target="_blank" rel="noopener" title="arrow.StringBuilder.append on GitHub">pkg/arrow/builder.blood ↗</a></div>

```blood sig
pub fn StringBuilder.append(mut b: StringBuilder, s: str) fails { Error }
```

<div class="ref-item" id="arrow-StringBuilder-append_null" data-of="arrow.StringBuilder"><a class="ref-name" href="#arrow-StringBuilder-append_null">arrow.StringBuilder.append_null</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/builder.blood#L599" target="_blank" rel="noopener" title="arrow.StringBuilder.append_null on GitHub">pkg/arrow/builder.blood ↗</a></div>

```blood sig
pub fn StringBuilder.append_null(mut b: StringBuilder)
```

<div class="ref-item" id="arrow-StringBuilder-append_option" data-of="arrow.StringBuilder"><a class="ref-name" href="#arrow-StringBuilder-append_option">arrow.StringBuilder.append_option</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/builder.blood#L607" target="_blank" rel="noopener" title="arrow.StringBuilder.append_option on GitHub">pkg/arrow/builder.blood ↗</a></div>

```blood sig
pub fn StringBuilder.append_option(mut b: StringBuilder, s: Option<str>) fails { Error }
```

<div class="ref-item" id="arrow-StringBuilder-append_slice" data-of="arrow.StringBuilder"><a class="ref-name" href="#arrow-StringBuilder-append_slice">arrow.StringBuilder.append_slice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/builder.blood#L573" target="_blank" rel="noopener" title="arrow.StringBuilder.append_slice on GitHub">pkg/arrow/builder.blood ↗</a></div>

```blood sig
pub fn StringBuilder.append_slice(mut b: StringBuilder, xs: [str]) fails { Error }
```

Bulk-append a slice of strings with one exact offset & data reserve and zero per-row offset COW checks.

<div class="ref-item" id="arrow-StringBuilder-finish" data-of="arrow.StringBuilder"><a class="ref-name" href="#arrow-StringBuilder-finish">arrow.StringBuilder.finish</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/builder.blood#L614" target="_blank" rel="noopener" title="arrow.StringBuilder.finish on GitHub">pkg/arrow/builder.blood ↗</a></div>

```blood sig
pub fn StringBuilder.finish(move b: StringBuilder) -> Array
```

<div class="ref-item" id="arrow-StringBuilder-len" data-of="arrow.StringBuilder"><a class="ref-name" href="#arrow-StringBuilder-len">arrow.StringBuilder.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/builder.blood#L543" target="_blank" rel="noopener" title="arrow.StringBuilder.len on GitHub">pkg/arrow/builder.blood ↗</a></div>

```blood sig
pub fn StringBuilder.len(b: StringBuilder) -> u64
```

<div class="ref-item" id="arrow-StringBuilder-new" data-of="arrow.StringBuilder"><a class="ref-name" href="#arrow-StringBuilder-new">arrow.StringBuilder.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/builder.blood#L524" target="_blank" rel="noopener" title="arrow.StringBuilder.new on GitHub">pkg/arrow/builder.blood ↗</a></div>

```blood sig
pub fn StringBuilder.new() -> StringBuilder
```

<div class="ref-item" id="arrow-StringBuilder-with_capacity" data-of="arrow.StringBuilder"><a class="ref-name" href="#arrow-StringBuilder-with_capacity">arrow.StringBuilder.with_capacity</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/builder.blood#L531" target="_blank" rel="noopener" title="arrow.StringBuilder.with_capacity on GitHub">pkg/arrow/builder.blood ↗</a></div>

```blood sig
pub fn StringBuilder.with_capacity(item_cap: u64, data_cap: u64) -> StringBuilder
```

</div>

<div class="ref-item" id="arrow-StructArray"><a class="ref-name" href="#arrow-StructArray">arrow.StructArray</a><a class="ref-of" href="#of-arrow-StructArray">10 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L93" target="_blank" rel="noopener" title="arrow.StructArray on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub struct StructArray
```

Owned struct array holding named child columns of equal logical length.

<div class="ref-members" id="of-arrow-StructArray">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="arrow-StructArray-column" data-of="arrow.StructArray"><a class="ref-name" href="#arrow-StructArray-column">arrow.StructArray.column</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L1291" target="_blank" rel="noopener" title="arrow.StructArray.column on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn StructArray.column(a: StructArray, i: u64) -> view Array from { a } requires i < a.columns.len()
```

<div class="ref-item" id="arrow-StructArray-fields" data-of="arrow.StructArray"><a class="ref-name" href="#arrow-StructArray-fields">arrow.StructArray.fields</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L1288" target="_blank" rel="noopener" title="arrow.StructArray.fields on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn StructArray.fields(a: StructArray) -> [Field] from { a }
```

<div class="ref-item" id="arrow-StructArray-from_parts" data-of="arrow.StructArray"><a class="ref-name" href="#arrow-StructArray-from_parts">arrow.StructArray.from_parts</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L1265" target="_blank" rel="noopener" title="arrow.StructArray.from_parts on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn StructArray.from_parts(move fields: Vec<Field>, move columns: Vec<Array>, move nulls: NullBuffer, len: u64 ) -> StructArray fails { Error }
```

<div class="ref-item" id="arrow-StructArray-into_slice" data-of="arrow.StructArray"><a class="ref-name" href="#arrow-StructArray-into_slice">arrow.StructArray.into_slice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L1322" target="_blank" rel="noopener" title="arrow.StructArray.into_slice on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn StructArray.into_slice(move a: StructArray, offset: u64, len: u64) -> StructArray fails { Error }
```

<div class="ref-item" id="arrow-StructArray-is_valid" data-of="arrow.StructArray"><a class="ref-name" href="#arrow-StructArray-is_valid">arrow.StructArray.is_valid</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L1302" target="_blank" rel="noopener" title="arrow.StructArray.is_valid on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn StructArray.is_valid(a: StructArray, i: u64) -> bool requires i < a.len
```

<div class="ref-item" id="arrow-StructArray-len" data-of="arrow.StructArray"><a class="ref-name" href="#arrow-StructArray-len">arrow.StructArray.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L1282" target="_blank" rel="noopener" title="arrow.StructArray.len on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn StructArray.len(a: StructArray) -> u64
```

<div class="ref-item" id="arrow-StructArray-null_count" data-of="arrow.StructArray"><a class="ref-name" href="#arrow-StructArray-null_count">arrow.StructArray.null_count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L1299" target="_blank" rel="noopener" title="arrow.StructArray.null_count on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn StructArray.null_count(a: StructArray) -> u64
```

<div class="ref-item" id="arrow-StructArray-nulls_view" data-of="arrow.StructArray"><a class="ref-name" href="#arrow-StructArray-nulls_view">arrow.StructArray.nulls_view</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L1296" target="_blank" rel="noopener" title="arrow.StructArray.nulls_view on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn StructArray.nulls_view(a: StructArray) -> NullView from { a }
```

<div class="ref-item" id="arrow-StructArray-num_fields" data-of="arrow.StructArray"><a class="ref-name" href="#arrow-StructArray-num_fields">arrow.StructArray.num_fields</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L1285" target="_blank" rel="noopener" title="arrow.StructArray.num_fields on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn StructArray.num_fields(a: StructArray) -> u64
```

<div class="ref-item" id="arrow-StructArray-slice" data-of="arrow.StructArray"><a class="ref-name" href="#arrow-StructArray-slice">arrow.StructArray.slice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L1329" target="_blank" rel="noopener" title="arrow.StructArray.slice on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn StructArray.slice(a: StructArray, offset: u64, len: u64) -> StructArray fails { Error }
```

</div>

<div class="ref-item" id="arrow-UInt16Builder"><a class="ref-name" href="#arrow-UInt16Builder">arrow.UInt16Builder</a><a class="ref-of" href="#of-arrow-UInt16Builder">4 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/builder.blood#L861" target="_blank" rel="noopener" title="arrow.UInt16Builder on GitHub">pkg/arrow/builder.blood ↗</a></div>

```blood sig
pub struct UInt16Builder
```

<div class="ref-members" id="of-arrow-UInt16Builder">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="arrow-UInt16Builder-append" data-of="arrow.UInt16Builder"><a class="ref-name" href="#arrow-UInt16Builder-append">arrow.UInt16Builder.append</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/builder.blood#L873" target="_blank" rel="noopener" title="arrow.UInt16Builder.append on GitHub">pkg/arrow/builder.blood ↗</a></div>

```blood sig
pub fn UInt16Builder.append(mut b: UInt16Builder, v: u16)
```

<div class="ref-item" id="arrow-UInt16Builder-append_null" data-of="arrow.UInt16Builder"><a class="ref-name" href="#arrow-UInt16Builder-append_null">arrow.UInt16Builder.append_null</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/builder.blood#L880" target="_blank" rel="noopener" title="arrow.UInt16Builder.append_null on GitHub">pkg/arrow/builder.blood ↗</a></div>

```blood sig
pub fn UInt16Builder.append_null(mut b: UInt16Builder)
```

<div class="ref-item" id="arrow-UInt16Builder-finish" data-of="arrow.UInt16Builder"><a class="ref-name" href="#arrow-UInt16Builder-finish">arrow.UInt16Builder.finish</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/builder.blood#L886" target="_blank" rel="noopener" title="arrow.UInt16Builder.finish on GitHub">pkg/arrow/builder.blood ↗</a></div>

```blood sig
pub fn UInt16Builder.finish(move b: UInt16Builder) -> Array
```

<div class="ref-item" id="arrow-UInt16Builder-with_capacity" data-of="arrow.UInt16Builder"><a class="ref-name" href="#arrow-UInt16Builder-with_capacity">arrow.UInt16Builder.with_capacity</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/builder.blood#L868" target="_blank" rel="noopener" title="arrow.UInt16Builder.with_capacity on GitHub">pkg/arrow/builder.blood ↗</a></div>

```blood sig
pub fn UInt16Builder.with_capacity(cap: u64) -> UInt16Builder
```

</div>

<div class="ref-item" id="arrow-UInt32Builder"><a class="ref-name" href="#arrow-UInt32Builder">arrow.UInt32Builder</a><a class="ref-of" href="#of-arrow-UInt32Builder">4 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/builder.blood#L251" target="_blank" rel="noopener" title="arrow.UInt32Builder on GitHub">pkg/arrow/builder.blood ↗</a></div>

```blood sig
pub struct UInt32Builder
```

<div class="ref-members" id="of-arrow-UInt32Builder">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="arrow-UInt32Builder-append" data-of="arrow.UInt32Builder"><a class="ref-name" href="#arrow-UInt32Builder-append">arrow.UInt32Builder.append</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/builder.blood#L263" target="_blank" rel="noopener" title="arrow.UInt32Builder.append on GitHub">pkg/arrow/builder.blood ↗</a></div>

```blood sig
pub fn UInt32Builder.append(mut b: UInt32Builder, v: u32)
```

<div class="ref-item" id="arrow-UInt32Builder-append_null" data-of="arrow.UInt32Builder"><a class="ref-name" href="#arrow-UInt32Builder-append_null">arrow.UInt32Builder.append_null</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/builder.blood#L270" target="_blank" rel="noopener" title="arrow.UInt32Builder.append_null on GitHub">pkg/arrow/builder.blood ↗</a></div>

```blood sig
pub fn UInt32Builder.append_null(mut b: UInt32Builder)
```

<div class="ref-item" id="arrow-UInt32Builder-finish" data-of="arrow.UInt32Builder"><a class="ref-name" href="#arrow-UInt32Builder-finish">arrow.UInt32Builder.finish</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/builder.blood#L276" target="_blank" rel="noopener" title="arrow.UInt32Builder.finish on GitHub">pkg/arrow/builder.blood ↗</a></div>

```blood sig
pub fn UInt32Builder.finish(move b: UInt32Builder) -> Array
```

<div class="ref-item" id="arrow-UInt32Builder-with_capacity" data-of="arrow.UInt32Builder"><a class="ref-name" href="#arrow-UInt32Builder-with_capacity">arrow.UInt32Builder.with_capacity</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/builder.blood#L258" target="_blank" rel="noopener" title="arrow.UInt32Builder.with_capacity on GitHub">pkg/arrow/builder.blood ↗</a></div>

```blood sig
pub fn UInt32Builder.with_capacity(cap: u64) -> UInt32Builder
```

</div>

<div class="ref-item" id="arrow-UInt64Builder"><a class="ref-name" href="#arrow-UInt64Builder">arrow.UInt64Builder</a><a class="ref-of" href="#of-arrow-UInt64Builder">4 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/builder.blood#L288" target="_blank" rel="noopener" title="arrow.UInt64Builder on GitHub">pkg/arrow/builder.blood ↗</a></div>

```blood sig
pub struct UInt64Builder
```

<div class="ref-members" id="of-arrow-UInt64Builder">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="arrow-UInt64Builder-append" data-of="arrow.UInt64Builder"><a class="ref-name" href="#arrow-UInt64Builder-append">arrow.UInt64Builder.append</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/builder.blood#L300" target="_blank" rel="noopener" title="arrow.UInt64Builder.append on GitHub">pkg/arrow/builder.blood ↗</a></div>

```blood sig
pub fn UInt64Builder.append(mut b: UInt64Builder, v: u64)
```

<div class="ref-item" id="arrow-UInt64Builder-append_null" data-of="arrow.UInt64Builder"><a class="ref-name" href="#arrow-UInt64Builder-append_null">arrow.UInt64Builder.append_null</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/builder.blood#L307" target="_blank" rel="noopener" title="arrow.UInt64Builder.append_null on GitHub">pkg/arrow/builder.blood ↗</a></div>

```blood sig
pub fn UInt64Builder.append_null(mut b: UInt64Builder)
```

<div class="ref-item" id="arrow-UInt64Builder-finish" data-of="arrow.UInt64Builder"><a class="ref-name" href="#arrow-UInt64Builder-finish">arrow.UInt64Builder.finish</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/builder.blood#L313" target="_blank" rel="noopener" title="arrow.UInt64Builder.finish on GitHub">pkg/arrow/builder.blood ↗</a></div>

```blood sig
pub fn UInt64Builder.finish(move b: UInt64Builder) -> Array
```

<div class="ref-item" id="arrow-UInt64Builder-with_capacity" data-of="arrow.UInt64Builder"><a class="ref-name" href="#arrow-UInt64Builder-with_capacity">arrow.UInt64Builder.with_capacity</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/builder.blood#L295" target="_blank" rel="noopener" title="arrow.UInt64Builder.with_capacity on GitHub">pkg/arrow/builder.blood ↗</a></div>

```blood sig
pub fn UInt64Builder.with_capacity(cap: u64) -> UInt64Builder
```

</div>

<div class="ref-item" id="arrow-UInt8Builder"><a class="ref-name" href="#arrow-UInt8Builder">arrow.UInt8Builder</a><a class="ref-of" href="#of-arrow-UInt8Builder">5 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/builder.blood#L207" target="_blank" rel="noopener" title="arrow.UInt8Builder on GitHub">pkg/arrow/builder.blood ↗</a></div>

```blood sig
pub struct UInt8Builder
```

<div class="ref-members" id="of-arrow-UInt8Builder">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="arrow-UInt8Builder-append" data-of="arrow.UInt8Builder"><a class="ref-name" href="#arrow-UInt8Builder-append">arrow.UInt8Builder.append</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/builder.blood#L219" target="_blank" rel="noopener" title="arrow.UInt8Builder.append on GitHub">pkg/arrow/builder.blood ↗</a></div>

```blood sig
pub fn UInt8Builder.append(mut b: UInt8Builder, v: u8)
```

<div class="ref-item" id="arrow-UInt8Builder-append_null" data-of="arrow.UInt8Builder"><a class="ref-name" href="#arrow-UInt8Builder-append_null">arrow.UInt8Builder.append_null</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/builder.blood#L226" target="_blank" rel="noopener" title="arrow.UInt8Builder.append_null on GitHub">pkg/arrow/builder.blood ↗</a></div>

```blood sig
pub fn UInt8Builder.append_null(mut b: UInt8Builder)
```

<div class="ref-item" id="arrow-UInt8Builder-append_slice" data-of="arrow.UInt8Builder"><a class="ref-name" href="#arrow-UInt8Builder-append_slice">arrow.UInt8Builder.append_slice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/builder.blood#L232" target="_blank" rel="noopener" title="arrow.UInt8Builder.append_slice on GitHub">pkg/arrow/builder.blood ↗</a></div>

```blood sig
pub fn UInt8Builder.append_slice(mut b: UInt8Builder, xs: [u8])
```

<div class="ref-item" id="arrow-UInt8Builder-finish" data-of="arrow.UInt8Builder"><a class="ref-name" href="#arrow-UInt8Builder-finish">arrow.UInt8Builder.finish</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/builder.blood#L239" target="_blank" rel="noopener" title="arrow.UInt8Builder.finish on GitHub">pkg/arrow/builder.blood ↗</a></div>

```blood sig
pub fn UInt8Builder.finish(move b: UInt8Builder) -> Array
```

<div class="ref-item" id="arrow-UInt8Builder-with_capacity" data-of="arrow.UInt8Builder"><a class="ref-name" href="#arrow-UInt8Builder-with_capacity">arrow.UInt8Builder.with_capacity</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/builder.blood#L214" target="_blank" rel="noopener" title="arrow.UInt8Builder.with_capacity on GitHub">pkg/arrow/builder.blood ↗</a></div>

```blood sig
pub fn UInt8Builder.with_capacity(cap: u64) -> UInt8Builder
```

</div>


## Enums

<div class="ref-item" id="arrow-Array"><a class="ref-name" href="#arrow-Array">arrow.Array</a><a class="ref-of" href="#of-arrow-Array">19 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L110" target="_blank" rel="noopener" title="arrow.Array on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub enum Array { Null (NullArray), Boolean (BooleanArray), Primitive (PrimitiveArray), Binary (BinaryArray), FixedSizeBinary (FixedSizeBinaryArray), List (ListArray), FixedSizeList (FixedSizeListArray), Struct (StructArray), Dictionary (DictionaryArray) }
```

Tagged sum of all supported Apache Arrow columnar array types.

<div class="ref-members" id="of-arrow-Array">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="arrow-Array-data_type" data-of="arrow.Array"><a class="ref-name" href="#arrow-Array-data_type">arrow.Array.data_type</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L1520" target="_blank" rel="noopener" title="arrow.Array.data_type on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn Array.data_type(a: Array) -> DataType
```

<div class="ref-item" id="arrow-Array-from_bools" data-of="arrow.Array"><a class="ref-name" href="#arrow-Array-from_bools">arrow.Array.from_bools</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/builder.blood#L746" target="_blank" rel="noopener" title="arrow.Array.from_bools on GitHub">pkg/arrow/builder.blood ↗</a></div>

```blood sig
pub fn Array.from_bools(xs: [bool]) -> Array
```

<div class="ref-item" id="arrow-Array-from_f64_options" data-of="arrow.Array"><a class="ref-name" href="#arrow-Array-from_f64_options">arrow.Array.from_f64_options</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/builder.blood#L768" target="_blank" rel="noopener" title="arrow.Array.from_f64_options on GitHub">pkg/arrow/builder.blood ↗</a></div>

```blood sig
pub fn Array.from_f64_options(xs: [Option<f64>]) -> Array
```

<div class="ref-item" id="arrow-Array-from_f64s" data-of="arrow.Array"><a class="ref-name" href="#arrow-Array-from_f64s">arrow.Array.from_f64s</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/builder.blood#L734" target="_blank" rel="noopener" title="arrow.Array.from_f64s on GitHub">pkg/arrow/builder.blood ↗</a></div>

```blood sig
pub fn Array.from_f64s(xs: [f64]) -> Array
```

<div class="ref-item" id="arrow-Array-from_i32s" data-of="arrow.Array"><a class="ref-name" href="#arrow-Array-from_i32s">arrow.Array.from_i32s</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/builder.blood#L722" target="_blank" rel="noopener" title="arrow.Array.from_i32s on GitHub">pkg/arrow/builder.blood ↗</a></div>

```blood sig
pub fn Array.from_i32s(xs: [i32]) -> Array
```

<div class="ref-item" id="arrow-Array-from_i64_options" data-of="arrow.Array"><a class="ref-name" href="#arrow-Array-from_i64_options">arrow.Array.from_i64_options</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/builder.blood#L760" target="_blank" rel="noopener" title="arrow.Array.from_i64_options on GitHub">pkg/arrow/builder.blood ↗</a></div>

```blood sig
pub fn Array.from_i64_options(xs: [Option<i64>]) -> Array
```

<div class="ref-item" id="arrow-Array-from_i64s" data-of="arrow.Array"><a class="ref-name" href="#arrow-Array-from_i64s">arrow.Array.from_i64s</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/builder.blood#L728" target="_blank" rel="noopener" title="arrow.Array.from_i64s on GitHub">pkg/arrow/builder.blood ↗</a></div>

```blood sig
pub fn Array.from_i64s(xs: [i64]) -> Array
```

<div class="ref-item" id="arrow-Array-from_str_options" data-of="arrow.Array"><a class="ref-name" href="#arrow-Array-from_str_options">arrow.Array.from_str_options</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/builder.blood#L776" target="_blank" rel="noopener" title="arrow.Array.from_str_options on GitHub">pkg/arrow/builder.blood ↗</a></div>

```blood sig
pub fn Array.from_str_options(xs: [Option<str>]) -> Array fails { Error }
```

<div class="ref-item" id="arrow-Array-from_strs" data-of="arrow.Array"><a class="ref-name" href="#arrow-Array-from_strs">arrow.Array.from_strs</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/builder.blood#L754" target="_blank" rel="noopener" title="arrow.Array.from_strs on GitHub">pkg/arrow/builder.blood ↗</a></div>

```blood sig
pub fn Array.from_strs(xs: [str]) -> Array fails { Error }
```

<div class="ref-item" id="arrow-Array-from_u8s" data-of="arrow.Array"><a class="ref-name" href="#arrow-Array-from_u8s">arrow.Array.from_u8s</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/builder.blood#L740" target="_blank" rel="noopener" title="arrow.Array.from_u8s on GitHub">pkg/arrow/builder.blood ↗</a></div>

```blood sig
pub fn Array.from_u8s(xs: [u8]) -> Array
```

<div class="ref-item" id="arrow-Array-has_nulls" data-of="arrow.Array"><a class="ref-name" href="#arrow-Array-has_nulls">arrow.Array.has_nulls</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L1499" target="_blank" rel="noopener" title="arrow.Array.has_nulls on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn Array.has_nulls(a: Array) -> bool
```

<div class="ref-item" id="arrow-Array-into_slice" data-of="arrow.Array"><a class="ref-name" href="#arrow-Array-into_slice">arrow.Array.into_slice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L1581" target="_blank" rel="noopener" title="arrow.Array.into_slice on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn Array.into_slice(move a: Array, offset: u64, len: u64) -> Array fails { Error }
```

Zero-copy owned slice of any `Array` (O(1) for non-struct arrays when all-valid or
all-null; O(len) when partially null; `StructArray` unconditionally recurses, allocating
temporary and output column vectors per struct and paying O(len) for any partially null
child column).

<div class="ref-item" id="arrow-Array-is_empty" data-of="arrow.Array"><a class="ref-name" href="#arrow-Array-is_empty">arrow.Array.is_empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L1482" target="_blank" rel="noopener" title="arrow.Array.is_empty on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn Array.is_empty(a: Array) -> bool
```

<div class="ref-item" id="arrow-Array-is_null" data-of="arrow.Array"><a class="ref-name" href="#arrow-Array-is_null">arrow.Array.is_null</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L1516" target="_blank" rel="noopener" title="arrow.Array.is_null on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn Array.is_null(a: Array, i: u64) -> bool requires i < a.len()
```

<div class="ref-item" id="arrow-Array-is_valid" data-of="arrow.Array"><a class="ref-name" href="#arrow-Array-is_valid">arrow.Array.is_valid</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L1501" target="_blank" rel="noopener" title="arrow.Array.is_valid on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn Array.is_valid(a: Array, i: u64) -> bool requires i < a.len()
```

<div class="ref-item" id="arrow-Array-len" data-of="arrow.Array"><a class="ref-name" href="#arrow-Array-len">arrow.Array.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L1467" target="_blank" rel="noopener" title="arrow.Array.len on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn Array.len(a: Array) -> u64
```

<div class="ref-item" id="arrow-Array-new_empty" data-of="arrow.Array"><a class="ref-name" href="#arrow-Array-new_empty">arrow.Array.new_empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L1614" target="_blank" rel="noopener" title="arrow.Array.new_empty on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn Array.new_empty(dt: DataType) -> Array fails { Error }
```

Create an empty (0-length) `Array` matching `dt`.

<div class="ref-item" id="arrow-Array-null_count" data-of="arrow.Array"><a class="ref-name" href="#arrow-Array-null_count">arrow.Array.null_count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L1484" target="_blank" rel="noopener" title="arrow.Array.null_count on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn Array.null_count(a: Array) -> u64
```

<div class="ref-item" id="arrow-Array-slice" data-of="arrow.Array"><a class="ref-name" href="#arrow-Array-slice">arrow.Array.slice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L1596" target="_blank" rel="noopener" title="arrow.Array.slice on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn Array.slice(a: Array, offset: u64, len: u64) -> Array fails { Error }
```

Compact owned slice of any `Array`.

</div>

<div class="ref-item" id="arrow-ArrayView"><a class="ref-name" href="#arrow-ArrayView">arrow.ArrayView</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L158" target="_blank" rel="noopener" title="arrow.ArrayView on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub enum ArrayView { Null { len: u64 }, Boolean (BoolView), Primitive (PrimitiveView), Binary (BinaryView), FixedSizeBinary (FixedSizeBinaryView) }
```

Lightweight borrowed column view used for zero-copy IPC scans and slices.

<div class="ref-item" id="arrow-BinaryKind"><a class="ref-name" href="#arrow-BinaryKind">arrow.BinaryKind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L26" target="_blank" rel="noopener" title="arrow.BinaryKind on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub enum BinaryKind { Binary, LargeBinary, Utf8, LargeUtf8 }
```

Discriminates the four variable-width Arrow binary/string array layouts.

<div class="ref-item" id="arrow-DataType"><a class="ref-name" href="#arrow-DataType">arrow.DataType</a><a class="ref-of" href="#of-arrow-DataType">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/schema.blood#L35" target="_blank" rel="noopener" title="arrow.DataType on GitHub">pkg/arrow/schema.blood ↗</a></div>

```blood sig
pub enum DataType { Null, Boolean, Int8, Int16, Int32, Int64, UInt8, UInt16, UInt32, UInt64, Float32, Float64, Utf8, LargeUtf8, Binary, LargeBinary, FixedSizeBinary { byte_width: i32 }, Date32, Date64, Time32 { unit: TimeUnit }, Time64 { unit: TimeUnit }, Timestamp { unit: TimeUnit, timezone: std.Option<str> }, Duration { unit: TimeUnit }, Decimal128 { precision: u8, scale: i8 }, List { item: std.Box<Field> }, LargeList { item: std.Box<Field> }, FixedSizeList { item: std.Box<Field>, list_size: i32 }, Struct { fields: std.Vec<Field> }, Dictionary { key_type: DictKeyType, value_type: std.Box<arrow.DataType>, ordered: bool } }
```

Core Apache Arrow logical data types.

<div class="ref-members" id="of-arrow-DataType">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="arrow-DataType-primitive_byte_width" data-of="arrow.DataType"><a class="ref-name" href="#arrow-DataType-primitive_byte_width">arrow.DataType.primitive_byte_width</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/schema.blood#L134" target="_blank" rel="noopener" title="arrow.DataType.primitive_byte_width on GitHub">pkg/arrow/schema.blood ↗</a></div>

```blood sig
pub fn DataType.primitive_byte_width(dt: DataType) -> Option<u64>
```

Byte width of a fixed-width primitive `DataType`, or `.None` for non-primitive types.

<div class="ref-item" id="arrow-DataType-validate" data-of="arrow.DataType"><a class="ref-name" href="#arrow-DataType-validate">arrow.DataType.validate</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/schema.blood#L601" target="_blank" rel="noopener" title="arrow.DataType.validate on GitHub">pkg/arrow/schema.blood ↗</a></div>

```blood sig
pub fn DataType.validate(dt: DataType) fails { Error }
```

Validate a `DataType`'s structural invariants (precision/scale, unit widths, nesting depth,
and no direct dictionary-of-dictionary).

</div>

<div class="ref-item" id="arrow-DictionaryPolicy"><a class="ref-name" href="#arrow-DictionaryPolicy">arrow.DictionaryPolicy</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/ipc/message.blood#L1085" target="_blank" rel="noopener" title="arrow.DictionaryPolicy on GitHub">pkg/arrow/ipc/message.blood ↗</a></div>

```blood sig
pub enum DictionaryPolicy { AllowReplacement, ForbidReplacement }
```

Policy governing whether a writer permits replacing an already-emitted dictionary ID
in a subsequent `RecordBatch`.

- `AllowReplacement`: Arrow IPC Streaming format: permits replacing a dictionary ID between batches.
- `ForbidReplacement`: Arrow IPC File format: forbids replacing an already-emitted dictionary ID.

<div class="ref-item" id="arrow-DictKeyType"><a class="ref-name" href="#arrow-DictKeyType">arrow.DictKeyType</a><a class="ref-of" href="#of-arrow-DictKeyType">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/schema.blood#L16" target="_blank" rel="noopener" title="arrow.DictKeyType on GitHub">pkg/arrow/schema.blood ↗</a></div>

```blood sig
pub enum DictKeyType { Int8, Int16, Int32, Int64, UInt8, UInt16, UInt32, UInt64 }
```

<div class="ref-members" id="of-arrow-DictKeyType">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="arrow-DictKeyType-byte_width" data-of="arrow.DictKeyType"><a class="ref-name" href="#arrow-DictKeyType-byte_width">arrow.DictKeyType.byte_width</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/schema.blood#L161" target="_blank" rel="noopener" title="arrow.DictKeyType.byte_width on GitHub">pkg/arrow/schema.blood ↗</a></div>

```blood sig
pub fn DictKeyType.byte_width(k: DictKeyType) -> u64
```

Byte width of a dictionary key type.

<div class="ref-item" id="arrow-DictKeyType-to_data_type" data-of="arrow.DictKeyType"><a class="ref-name" href="#arrow-DictKeyType-to_data_type">arrow.DictKeyType.to_data_type</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/schema.blood#L146" target="_blank" rel="noopener" title="arrow.DictKeyType.to_data_type on GitHub">pkg/arrow/schema.blood ↗</a></div>

```blood sig
pub fn DictKeyType.to_data_type(k: DictKeyType) -> DataType
```

Convert a `DictKeyType` to its corresponding integer `DataType`.

</div>

<div class="ref-item" id="arrow-Error"><a class="ref-name" href="#arrow-Error">arrow.Error</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/error.blood#L6" target="_blank" rel="noopener" title="arrow.Error on GitHub">pkg/arrow/error.blood ↗</a></div>

```blood sig
pub enum Error { UnexpectedEof, InvalidMagic, InvalidFlatBuffer, InvalidHeader, InvalidSchema, InvalidBatch, InvalidBuffer, InvalidUtf8, InvalidOffset, TypeMismatch, ColumnCountMismatch, LengthMismatch, OutOfBounds, UnsupportedType, UnsupportedCompression, CompressionFailed, DictionaryNotFound, SizeLimit, DepthLimit, IntegerOverflow, NullabilityViolation }
```

- `UnexpectedEof`: Input ended before the expected header, message, buffer, or footer completed.
- `InvalidMagic`: IPC file magic (`ARROW1`) or continuation marker (`0xFFFFFFFF`) was missing or invalid.
- `InvalidFlatBuffer`: FlatBuffers table, vtable, vector, or string offset was out of bounds or malformed.
- `InvalidHeader`: IPC message or file footer metadata was invalid, including overlapping or zero-metadata file blocks.
- `InvalidSchema`: Schema definition was invalid (unsupported endianness, bad field definition, etc.).
- `InvalidBatch`: RecordBatch or DictionaryBatch metadata did not match the schema or constraints.
- `InvalidBuffer`: Buffer bounds, alignment, length, or size were invalid, or non-empty IPC buffer ranges overlapped.
- `InvalidUtf8`: Utf8 or LargeUtf8 array contained invalid UTF-8 bytes.
- `InvalidOffset`: Variable-width offset buffer was empty, negative, non-monotonic, or out of range.
- `TypeMismatch`: Array data type did not match the expected type or schema field.
- `ColumnCountMismatch`: RecordBatch column count did not match schema field count.
- `LengthMismatch`: Column or argument lengths did not match.
- `OutOfBounds`: Slice range or index was out of bounds.
- `UnsupportedType`: Arrow data type, metadata version, or feature is not supported.
- `UnsupportedCompression`: IPC body compression codec or method is not supported.
- `CompressionFailed`: LZ4_FRAME or ZSTD compression or decompression failed or produced a wrong size.
- `DictionaryNotFound`: Dictionary ID referenced by a field was not found in the stream or file.
- `SizeLimit`: Declared size, owned record/collection metadata or data, or dictionary metadata/data/work exceeded a configured limit.
- `DepthLimit`: Nested schema or FlatBuffers table exceeded the maximum nesting depth.
- `IntegerOverflow`: Arithmetic overflow while computing offsets, lengths, or capacities.
- `NullabilityViolation`: Non-nullable field contained one or more null values.

<div class="ref-item" id="arrow-IpcCompression"><a class="ref-name" href="#arrow-IpcCompression">arrow.IpcCompression</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/ipc/message.blood#L20" target="_blank" rel="noopener" title="arrow.IpcCompression on GitHub">pkg/arrow/ipc/message.blood ↗</a></div>

```blood sig
pub enum IpcCompression { None, Lz4Frame, Zstd }
```

Optional Arrow IPC body buffer compression codec (`BodyCompression`).

<div class="ref-item" id="arrow-TimeUnit"><a class="ref-name" href="#arrow-TimeUnit">arrow.TimeUnit</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/schema.blood#L8" target="_blank" rel="noopener" title="arrow.TimeUnit on GitHub">pkg/arrow/schema.blood ↗</a></div>

```blood sig
pub enum TimeUnit { Second, Millisecond, Microsecond, Nanosecond }
```


## Functions

<div class="ref-item" id="arrow-align_up"><a class="ref-name" href="#arrow-align_up">arrow.align_up</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/buffer.blood#L148" target="_blank" rel="noopener" title="arrow.align_up on GitHub">pkg/arrow/buffer.blood ↗</a></div>

```blood sig
pub fn align_up(n: u64, align: u64) -> u64 fails { Error }
```

Round `n` up to a multiple of `align` (`0`, `1`, or a power of two; `0` and `1` return `n`).
Fails with `Error.InvalidBuffer` on other alignments, or `Error.IntegerOverflow` on overflow.

<div class="ref-item" id="arrow-apply_dictionary_batch_ipc"><a class="ref-name" href="#arrow-apply_dictionary_batch_ipc">arrow.apply_dictionary_batch_ipc</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/ipc/message.blood#L1955" target="_blank" rel="noopener" title="arrow.apply_dictionary_batch_ipc on GitHub">pkg/arrow/ipc/message.blood ↗</a></div>

```blood sig
pub fn apply_dictionary_batch_ipc(schema: Schema, db_tbl: FbTable, body: [u8], options: IpcReadOptions, mut scratch: IpcDecompressScratch, mut dicts: Vec<DictEntry> ) fails { Error }
```

Decode a `DictionaryBatch` message and install/replace the dictionary in `dicts`,
rejecting overlapping non-empty `Buffer` descriptors.
For dictionary batches, `options.max_decompressed_bytes` also caps total retained dictionary
bytes, cumulative delta-concatenation work, and cumulative materialized wire/decompressed
buffer bytes during decode. Each batch's decode budget is drawn from the remaining
dictionary/delta-work headroom after accounting for other retained dictionaries (and, for
delta batches, the existing dictionary's minimum retained bytes minus merge slack), so
explicit all-valid bitmaps, trailing `Buffer.length` padding, null-slot payload bytes,
cloned nested field metadata, timestamp timezones, and referenced inner dictionary copies
count against that remaining headroom. Cumulative delta-concatenation work starts at `0`
per direct call (whereas `StreamReader` and `FileReader` accumulate it across batches).
The separate `max_message_bytes` metadata limit covers the schema index, cached arrays,
the new schema, decoded and compacted arrays, and any merged array.
Automatic (`dict_id: .None`) dictionary fields in `schema` are resolved in post-order
(matching `Schema.validate` and `encode_field_fb`).

<div class="ref-item" id="arrow-bit_ceil_bytes"><a class="ref-name" href="#arrow-bit_ceil_bytes">arrow.bit_ceil_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/bitmap.blood#L11" target="_blank" rel="noopener" title="arrow.bit_ceil_bytes on GitHub">pkg/arrow/bitmap.blood ↗</a></div>

```blood sig
pub fn bit_ceil_bytes(bit_count: u64) -> u64
```

Minimum byte length required to store `bit_count` bits.

<div class="ref-item" id="arrow-checked_add_u64"><a class="ref-name" href="#arrow-checked_add_u64">arrow.checked_add_u64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/buffer.blood#L185" target="_blank" rel="noopener" title="arrow.checked_add_u64 on GitHub">pkg/arrow/buffer.blood ↗</a></div>

```blood sig
pub fn checked_add_u64(a: u64, b: u64) -> u64 fails { Error }
```

Safe checked addition of two `u64` values.

<div class="ref-item" id="arrow-checked_mul_u64"><a class="ref-name" href="#arrow-checked_mul_u64">arrow.checked_mul_u64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/buffer.blood#L179" target="_blank" rel="noopener" title="arrow.checked_mul_u64 on GitHub">pkg/arrow/buffer.blood ↗</a></div>

```blood sig
pub fn checked_mul_u64(a: u64, b: u64) -> u64 fails { Error }
```

Safe checked multiplication of two `u64` values.

<div class="ref-item" id="arrow-copy_bit_slice"><a class="ref-name" href="#arrow-copy_bit_slice">arrow.copy_bit_slice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/bitmap.blood#L127" target="_blank" rel="noopener" title="arrow.copy_bit_slice on GitHub">pkg/arrow/bitmap.blood ↗</a></div>

```blood sig
pub fn copy_bit_slice(src: [u8], src_bit_off: u64, bit_len: u64) -> std.bytes.Bytes
```

Copy `bit_len` bits starting at `src_bit_off` in `src` into a fresh `std.bytes.Bytes`
aligned to bit offset 0, zeroing any unused trailing bits in the last byte.
Traps if `src_bit_off + bit_len` overflows `u64` or exceeds `src.len() * 8`.

<div class="ref-item" id="arrow-count_bytes_eq_view"><a class="ref-name" href="#arrow-count_bytes_eq_view">arrow.count_bytes_eq_view</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/compute.blood#L1004" target="_blank" rel="noopener" title="arrow.count_bytes_eq_view on GitHub">pkg/arrow/compute.blood ↗</a></div>

```blood sig
pub fn count_bytes_eq_view(v: BinaryView, needle: [u8]) -> u64
```

Count how many valid rows in a `BinaryView` equal `needle` byte-for-byte, zero allocations.

<div class="ref-item" id="arrow-count_set_bits"><a class="ref-name" href="#arrow-count_set_bits">arrow.count_set_bits</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/bitmap.blood#L50" target="_blank" rel="noopener" title="arrow.count_set_bits on GitHub">pkg/arrow/bitmap.blood ↗</a></div>

```blood sig
pub fn count_set_bits(bytes: [u8], bit_offset: u64, bit_len: u64) -> u64
```

Count set (1) bits in `bytes` over the bit range `[bit_offset, bit_offset + bit_len)`.
Uses 32-byte SIMD `u8x32.popcount` for large bodies and 64-bit `popcount` for words.
Traps if `bit_offset + bit_len` overflows `u64` or exceeds `bytes.len() * 8`.

<div class="ref-item" id="arrow-decode_batch_layout_ipc"><a class="ref-name" href="#arrow-decode_batch_layout_ipc">arrow.decode_batch_layout_ipc</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/ipc/message.blood#L2424" target="_blank" rel="noopener" title="arrow.decode_batch_layout_ipc on GitHub">pkg/arrow/ipc/message.blood ↗</a></div>

```blood sig
pub fn decode_batch_layout_ipc(schema: Schema, rb_tbl: FbTable, ipc_bytes: [u8], body_start: u64, body_len: u64 ) -> BatchLayout fails { Error }
```

Decode an uncompressed flat `RecordBatch` into a zero-copy `BatchLayout` referencing
`ipc_bytes`, rejecting overlapping non-empty `Buffer` descriptors.

<div class="ref-item" id="arrow-decode_record_batch_ipc"><a class="ref-name" href="#arrow-decode_record_batch_ipc">arrow.decode_record_batch_ipc</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/ipc/message.blood#L1628" target="_blank" rel="noopener" title="arrow.decode_record_batch_ipc on GitHub">pkg/arrow/ipc/message.blood ↗</a></div>

```blood sig
pub fn decode_record_batch_ipc(schema: Schema, rb_tbl: FbTable, body: [u8], options: IpcReadOptions, mut scratch: IpcDecompressScratch, dicts: [DictEntry] ) -> RecordBatch fails { Error }
```

Decode a `RecordBatch` table + body into an owned `RecordBatch`, applying the cumulative
`options.max_decompressed_bytes` budget to the 16-byte record base, cloned schema and
nested metadata, materialized buffers and cloned dictionary values. The independent
`options.max_message_bytes` limit bounds logical schema, array and dictionary-index metadata.
Overlapping non-empty `Buffer` descriptors are rejected with `Error.InvalidBuffer`.
Noncompact caller-supplied dictionaries can also be charged for backing data outside
their active slice; the stream and file readers store compact dictionary values.

<div class="ref-item" id="arrow-decode_schema_fb"><a class="ref-name" href="#arrow-decode_schema_fb">arrow.decode_schema_fb</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/ipc/schema_fb.blood#L304" target="_blank" rel="noopener" title="arrow.decode_schema_fb on GitHub">pkg/arrow/ipc/schema_fb.blood ↗</a></div>

```blood sig
pub fn decode_schema_fb(st: FbTable) -> Schema fails { Error }
```

Decode an Arrow FlatBuffers `Schema` table using `DEFAULT_MAX_MESSAGE_BYTES` as the upper
cap on cumulative decoded string bytes.

<div class="ref-item" id="arrow-decode_schema_fb_with_limit"><a class="ref-name" href="#arrow-decode_schema_fb_with_limit">arrow.decode_schema_fb_with_limit</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/ipc/schema_fb.blood#L312" target="_blank" rel="noopener" title="arrow.decode_schema_fb_with_limit on GitHub">pkg/arrow/ipc/schema_fb.blood ↗</a></div>

```blood sig
pub fn decode_schema_fb_with_limit(st: FbTable, max_str_bytes: u64) -> Schema fails { Error }
```

Decode an Arrow FlatBuffers `Schema` table, capping cumulative decoded string bytes at
`min(st.buf.len() * SCHEMA_STR_BUDGET_FACTOR, max_str_bytes)` and failing `Error.SizeLimit`
when exceeded. Fails `Error.UnsupportedType` on big-endian schemas or unrecognized
`Schema.features` (only `DICTIONARY_REPLACEMENT` and `COMPRESSED_BODY` are recognized).

<div class="ref-item" id="arrow-encode_schema_fb"><a class="ref-name" href="#arrow-encode_schema_fb">arrow.encode_schema_fb</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/ipc/schema_fb.blood#L564" target="_blank" rel="noopener" title="arrow.encode_schema_fb on GitHub">pkg/arrow/ipc/schema_fb.blood ↗</a></div>

```blood sig
pub fn encode_schema_fb(mut b: FbBuilder, schema: Schema, has_compression: bool) -> u32 fails { Error }
```

Validate and encode an Arrow `Schema` table into `b` and return its FlatBuffers uoffset.

<div class="ref-item" id="arrow-eq_i64_view"><a class="ref-name" href="#arrow-eq_i64_view">arrow.eq_i64_view</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/compute.blood#L531" target="_blank" rel="noopener" title="arrow.eq_i64_view on GitHub">pkg/arrow/compute.blood ↗</a></div>

```blood sig
pub fn eq_i64_view(v: PrimitiveView, target: i64) -> BooleanArray fails { Error }
```

Compute a `BooleanArray` mask where `v[i] == target` (null inputs stay null).

<div class="ref-item" id="arrow-filter_array"><a class="ref-name" href="#arrow-filter_array">arrow.filter_array</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/compute.blood#L973" target="_blank" rel="noopener" title="arrow.filter_array on GitHub">pkg/arrow/compute.blood ↗</a></div>

```blood sig
pub fn filter_array(a: Array, mask: BoolView) -> Array fails { Error }
```

Filter any supported `Array` by a `BoolView` mask.

<div class="ref-item" id="arrow-filter_batch"><a class="ref-name" href="#arrow-filter_batch">arrow.filter_batch</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/compute.blood#L988" target="_blank" rel="noopener" title="arrow.filter_batch on GitHub">pkg/arrow/compute.blood ↗</a></div>

```blood sig
pub fn filter_batch(b: RecordBatch, mask: BoolView) -> RecordBatch fails { Error }
```

Filter every column of a `RecordBatch` by a `BoolView` mask.

<div class="ref-item" id="arrow-filter_binary"><a class="ref-name" href="#arrow-filter_binary">arrow.filter_binary</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/compute.blood#L900" target="_blank" rel="noopener" title="arrow.filter_binary on GitHub">pkg/arrow/compute.blood ↗</a></div>

```blood sig
pub fn filter_binary(a: BinaryArray, mask: BoolView) -> BinaryArray fails { Error }
```

Filter a `BinaryArray` (Utf8 / LargeUtf8 / Binary / LargeBinary) by a `BoolView` mask.

<div class="ref-item" id="arrow-filter_boolean"><a class="ref-name" href="#arrow-filter_boolean">arrow.filter_boolean</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/compute.blood#L946" target="_blank" rel="noopener" title="arrow.filter_boolean on GitHub">pkg/arrow/compute.blood ↗</a></div>

```blood sig
pub fn filter_boolean(a: BooleanArray, mask: BoolView) -> BooleanArray fails { Error }
```

Filter a `BooleanArray` by a `BoolView` mask.

<div class="ref-item" id="arrow-filter_primitive"><a class="ref-name" href="#arrow-filter_primitive">arrow.filter_primitive</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/compute.blood#L821" target="_blank" rel="noopener" title="arrow.filter_primitive on GitHub">pkg/arrow/compute.blood ↗</a></div>

```blood sig
pub fn filter_primitive(a: PrimitiveArray, mask: BoolView) -> PrimitiveArray fails { Error }
```

Filter a `PrimitiveArray` by a `BoolView` mask (null mask entries are treated as false).

<div class="ref-item" id="arrow-filter_sum_i64_view"><a class="ref-name" href="#arrow-filter_sum_i64_view">arrow.filter_sum_i64_view</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/compute.blood#L577" target="_blank" rel="noopener" title="arrow.filter_sum_i64_view on GitHub">pkg/arrow/compute.blood ↗</a></div>

```blood sig
pub fn filter_sum_i64_view(values: PrimitiveView, keys: PrimitiveView, threshold: i64) -> (i64, u64) fails { Error }
```

Fused filter+sum: sum `values[i]` for all rows where both `keys[i]` and `values[i]`
are non-null and `keys[i] > threshold`. Zero intermediate mask allocation.

<div class="ref-item" id="arrow-ge_i64_view"><a class="ref-name" href="#arrow-ge_i64_view">arrow.ge_i64_view</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/compute.blood#L507" target="_blank" rel="noopener" title="arrow.ge_i64_view on GitHub">pkg/arrow/compute.blood ↗</a></div>

```blood sig
pub fn ge_i64_view(v: PrimitiveView, threshold: i64) -> BooleanArray fails { Error }
```

Compute a `BooleanArray` mask where `v[i] >= threshold` (null inputs stay null).

<div class="ref-item" id="arrow-get_bit"><a class="ref-name" href="#arrow-get_bit">arrow.get_bit</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/bitmap.blood#L21" target="_blank" rel="noopener" title="arrow.get_bit on GitHub">pkg/arrow/bitmap.blood ↗</a></div>

```blood sig
pub fn get_bit(bytes: [u8], bit_idx: u64) -> bool
```

Read bit `bit_idx` from raw LSB-first `bytes`.

<div class="ref-item" id="arrow-gt_f64_view"><a class="ref-name" href="#arrow-gt_f64_view">arrow.gt_f64_view</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/compute.blood#L537" target="_blank" rel="noopener" title="arrow.gt_f64_view on GitHub">pkg/arrow/compute.blood ↗</a></div>

```blood sig
pub fn gt_f64_view(v: PrimitiveView, threshold: f64) -> BooleanArray fails { Error }
```

Compute a `BooleanArray` mask where `v[i] > threshold` for `f64` using `simd<f64, 4>`.

<div class="ref-item" id="arrow-gt_i64_view"><a class="ref-name" href="#arrow-gt_i64_view">arrow.gt_i64_view</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/compute.blood#L501" target="_blank" rel="noopener" title="arrow.gt_i64_view on GitHub">pkg/arrow/compute.blood ↗</a></div>

```blood sig
pub fn gt_i64_view(v: PrimitiveView, threshold: i64) -> BooleanArray fails { Error }
```

Compute a `BooleanArray` mask where `v[i] > threshold` (null inputs stay null).

<div class="ref-item" id="arrow-lt_i64_view"><a class="ref-name" href="#arrow-lt_i64_view">arrow.lt_i64_view</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/compute.blood#L525" target="_blank" rel="noopener" title="arrow.lt_i64_view on GitHub">pkg/arrow/compute.blood ↗</a></div>

```blood sig
pub fn lt_i64_view(v: PrimitiveView, threshold: i64) -> BooleanArray fails { Error }
```

Compute a `BooleanArray` mask where `v[i] < threshold` (null inputs stay null).

<div class="ref-item" id="arrow-max_i64_view"><a class="ref-name" href="#arrow-max_i64_view">arrow.max_i64_view</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/compute.blood#L397" target="_blank" rel="noopener" title="arrow.max_i64_view on GitHub">pkg/arrow/compute.blood ↗</a></div>

```blood sig
pub fn max_i64_view(v: PrimitiveView) -> Option<i64> fails { Error }
```

Maximum valid `i64` element.

<div class="ref-item" id="arrow-min_i64_view"><a class="ref-name" href="#arrow-min_i64_view">arrow.min_i64_view</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/compute.blood#L366" target="_blank" rel="noopener" title="arrow.min_i64_view on GitHub">pkg/arrow/compute.blood ↗</a></div>

```blood sig
pub fn min_i64_view(v: PrimitiveView) -> Option<i64> fails { Error }
```

Minimum valid `i64` element.

<div class="ref-item" id="arrow-pad_bytes_to"><a class="ref-name" href="#arrow-pad_bytes_to">arrow.pad_bytes_to</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/buffer.blood#L165" target="_blank" rel="noopener" title="arrow.pad_bytes_to on GitHub">pkg/arrow/buffer.blood ↗</a></div>

```blood sig
pub fn pad_bytes_to(mut out: std.bytes.Bytes, align: u64) requires align <= 1u64 || (align & (align - 1u64)) == 0u64
```

Pad `out` with zero bytes until `out.len()` is a multiple of `align` (`0`, `1`, or a power
of two; `0` and `1` are no-ops).

<div class="ref-item" id="arrow-parse_encapsulated_message"><a class="ref-name" href="#arrow-parse_encapsulated_message">arrow.parse_encapsulated_message</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/ipc/message.blood#L132" target="_blank" rel="noopener" title="arrow.parse_encapsulated_message on GitHub">pkg/arrow/ipc/message.blood ↗</a></div>

```blood sig
pub fn parse_encapsulated_message(src: [u8], pos: u64, options: IpcReadOptions ) -> Option<EncapsulatedMessage> fails { Error }
```

Parse one encapsulated IPC message starting at `pos` in `src`.
Returns `.None` on EOS marker (`0xFFFFFFFF 0x00000000` or legacy `0x00000000`) or clean EOF.

<div class="ref-item" id="arrow-read_file"><a class="ref-name" href="#arrow-read_file">arrow.read_file</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/ipc/file.blood#L285" target="_blank" rel="noopener" title="arrow.read_file on GitHub">pkg/arrow/ipc/file.blood ↗</a></div>

```blood sig
pub fn read_file(src: [u8]) -> (Schema, Vec<RecordBatch>) fails { Error }
```

Convenience helper: read all batches from an Arrow IPC File.

<div class="ref-item" id="arrow-read_file_with"><a class="ref-name" href="#arrow-read_file_with">arrow.read_file_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/ipc/file.blood#L292" target="_blank" rel="noopener" title="arrow.read_file_with on GitHub">pkg/arrow/ipc/file.blood ↗</a></div>

```blood sig
pub fn read_file_with(src: [u8], options: IpcReadOptions) -> (Schema, Vec<RecordBatch>) fails { Error }
```

Convenience helper with explicit `IpcReadOptions`. The complete returned schema and
batches share the logical metadata limit; all records share the materialized limit.
Wire headers and dictionary operations retain their independent limits.

<div class="ref-item" id="arrow-read_stream"><a class="ref-name" href="#arrow-read_stream">arrow.read_stream</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/ipc/stream.blood#L192" target="_blank" rel="noopener" title="arrow.read_stream on GitHub">pkg/arrow/ipc/stream.blood ↗</a></div>

```blood sig
pub fn read_stream(src: [u8]) -> (Schema, Vec<RecordBatch>) fails { Error }
```

Convenience helper: decode an entire Arrow IPC stream into `(Schema, Vec<RecordBatch>)`.

<div class="ref-item" id="arrow-read_stream_with"><a class="ref-name" href="#arrow-read_stream_with">arrow.read_stream_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/ipc/stream.blood#L199" target="_blank" rel="noopener" title="arrow.read_stream_with on GitHub">pkg/arrow/ipc/stream.blood ↗</a></div>

```blood sig
pub fn read_stream_with(src: [u8], options: IpcReadOptions) -> (Schema, Vec<RecordBatch>) fails { Error }
```

Convenience helper with explicit `IpcReadOptions`. The complete returned schema and
batches share the logical metadata limit; all records share the materialized limit.
Wire headers and dictionary operations retain their independent limits.

<div class="ref-item" id="arrow-set_bit"><a class="ref-name" href="#arrow-set_bit">arrow.set_bit</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/bitmap.blood#L29" target="_blank" rel="noopener" title="arrow.set_bit on GitHub">pkg/arrow/bitmap.blood ↗</a></div>

```blood sig
pub fn set_bit(mut bytes: [u8], bit_idx: u64, val: bool)
```

Set bit `bit_idx` in `bytes` to `val`.

<div class="ref-item" id="arrow-sum_f64"><a class="ref-name" href="#arrow-sum_f64">arrow.sum_f64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/compute.blood#L354" target="_blank" rel="noopener" title="arrow.sum_f64 on GitHub">pkg/arrow/compute.blood ↗</a></div>

```blood sig
pub fn sum_f64(a: Array) -> Option<f64> fails { Error }
```

Sum all valid `f64` elements in an `Array`.

<div class="ref-item" id="arrow-sum_f64_view"><a class="ref-name" href="#arrow-sum_f64_view">arrow.sum_f64_view</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/compute.blood#L283" target="_blank" rel="noopener" title="arrow.sum_f64_view on GitHub">pkg/arrow/compute.blood ↗</a></div>

```blood sig
pub fn sum_f64_view(v: PrimitiveView) -> Option<f64> fails { Error }
```

Sum all valid `f64` elements using 2x `simd<f64, 4>` accumulators on the non-null fast path.

<div class="ref-item" id="arrow-sum_i32"><a class="ref-name" href="#arrow-sum_i32">arrow.sum_i32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/compute.blood#L194" target="_blank" rel="noopener" title="arrow.sum_i32 on GitHub">pkg/arrow/compute.blood ↗</a></div>

```blood sig
pub fn sum_i32(a: Array) -> Option<i64> fails { Error }
```

Sum all valid `i32` elements in an `Array` (widened to `i64`).

<div class="ref-item" id="arrow-sum_i32_view"><a class="ref-name" href="#arrow-sum_i32_view">arrow.sum_i32_view</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/compute.blood#L137" target="_blank" rel="noopener" title="arrow.sum_i32_view on GitHub">pkg/arrow/compute.blood ↗</a></div>

```blood sig
pub fn sum_i32_view(v: PrimitiveView) -> Option<i64> fails { Error }
```

Sum all valid `i32` elements in a `PrimitiveView` into `i64` (avoiding 32-bit overflow).

<div class="ref-item" id="arrow-sum_i32_wrapping_view"><a class="ref-name" href="#arrow-sum_i32_wrapping_view">arrow.sum_i32_wrapping_view</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/compute.blood#L206" target="_blank" rel="noopener" title="arrow.sum_i32_wrapping_view on GitHub">pkg/arrow/compute.blood ↗</a></div>

```blood sig
pub fn sum_i32_wrapping_view(v: PrimitiveView) -> Option<i32> fails { Error }
```

Sum all valid `i32` elements using `simd<i32, 8>` (wrapping 32-bit sum).

<div class="ref-item" id="arrow-sum_i64"><a class="ref-name" href="#arrow-sum_i64">arrow.sum_i64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/compute.blood#L125" target="_blank" rel="noopener" title="arrow.sum_i64 on GitHub">pkg/arrow/compute.blood ↗</a></div>

```blood sig
pub fn sum_i64(a: Array) -> Option<i64> fails { Error }
```

Sum all valid `i64` elements in an `Array`.

<div class="ref-item" id="arrow-sum_i64_view"><a class="ref-name" href="#arrow-sum_i64_view">arrow.sum_i64_view</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/compute.blood#L113" target="_blank" rel="noopener" title="arrow.sum_i64_view on GitHub">pkg/arrow/compute.blood ↗</a></div>

```blood sig
pub fn sum_i64_view(v: PrimitiveView) -> Option<i64> fails { Error }
```

Sum all valid `i64` elements in a `PrimitiveView` (wrapping 64-bit arithmetic).
Returns `.None` if all elements are null or the view is empty.

<div class="ref-item" id="arrow-total_bytes_len_view"><a class="ref-name" href="#arrow-total_bytes_len_view">arrow.total_bytes_len_view</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/compute.blood#L1082" target="_blank" rel="noopener" title="arrow.total_bytes_len_view on GitHub">pkg/arrow/compute.blood ↗</a></div>

```blood sig
pub fn total_bytes_len_view(v: BinaryView) -> u64
```

Sum the byte lengths of all valid rows in a `BinaryView`, zero allocations.

<div class="ref-item" id="arrow-validate_offsets_i32"><a class="ref-name" href="#arrow-validate_offsets_i32">arrow.validate_offsets_i32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L549" target="_blank" rel="noopener" title="arrow.validate_offsets_i32 on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn validate_offsets_i32(offsets: [u8], start_elem: u64, len: u64, max_data_len: u64) fails { Error }
```

Validate monotonic non-negative offsets within `[0, max_data_len]`.

<div class="ref-item" id="arrow-validate_offsets_i64"><a class="ref-name" href="#arrow-validate_offsets_i64">arrow.validate_offsets_i64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood#L587" target="_blank" rel="noopener" title="arrow.validate_offsets_i64 on GitHub">pkg/arrow/array.blood ↗</a></div>

```blood sig
pub fn validate_offsets_i64(offsets: [u8], start_elem: u64, len: u64, max_data_len: u64) fails { Error }
```

Validate monotonic non-negative `i64` offsets within `[0, max_data_len]`.

<div class="ref-item" id="arrow-write_batch_dictionaries"><a class="ref-name" href="#arrow-write_batch_dictionaries">arrow.write_batch_dictionaries</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/ipc/message.blood#L1331" target="_blank" rel="noopener" title="arrow.write_batch_dictionaries on GitHub">pkg/arrow/ipc/message.blood ↗</a></div>

```blood sig
pub fn write_batch_dictionaries(mut out: std.bytes.Bytes, batch: RecordBatch, options: IpcWriteOptions, mut scratch: IpcCompressScratch, mut dict_blocks: std.bytes.Bytes, mut emitted: Vec<EmittedDict> ) fails { Error }
```

Emit any dictionary batches present in `batch` columns (permitting between-batch replacement;
used by `StreamWriter`).

<div class="ref-item" id="arrow-write_batch_dictionaries_with"><a class="ref-name" href="#arrow-write_batch_dictionaries_with">arrow.write_batch_dictionaries_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/ipc/message.blood#L1196" target="_blank" rel="noopener" title="arrow.write_batch_dictionaries_with on GitHub">pkg/arrow/ipc/message.blood ↗</a></div>

```blood sig
pub fn write_batch_dictionaries_with(mut out: std.bytes.Bytes, batch: RecordBatch, options: IpcWriteOptions, policy: DictionaryPolicy, mut scratch: IpcCompressScratch, mut dict_blocks: std.bytes.Bytes, mut emitted: Vec<EmittedDict> ) fails { Error }
```

Validate all dictionaries in `batch` before mutating writer state, then emit any needed
`DictionaryBatch` messages in post-order according to `policy`.
Rejects intra-batch conflicting dictionaries and cross-batch `value_type` changes for the
same ID under both policies, re-emits enclosing dictionaries when any nested dictionary
changes, and rejects cross-batch dictionary replacement under `DictionaryPolicy.ForbidReplacement`.

<div class="ref-item" id="arrow-write_dictionary_message"><a class="ref-name" href="#arrow-write_dictionary_message">arrow.write_dictionary_message</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/ipc/message.blood#L1049" target="_blank" rel="noopener" title="arrow.write_dictionary_message on GitHub">pkg/arrow/ipc/message.blood ↗</a></div>

```blood sig
pub fn write_dictionary_message(mut out: std.bytes.Bytes, dict_id: i64, values: Array, is_delta: bool, options: IpcWriteOptions, mut scratch: IpcCompressScratch ) -> (u64, u64) fails { Error }
```

Encode a single `DictionaryBatch` message into `out`, returning `(meta_bytes, body_bytes)`.

<div class="ref-item" id="arrow-write_encapsulated_message"><a class="ref-name" href="#arrow-write_encapsulated_message">arrow.write_encapsulated_message</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/ipc/message.blood#L231" target="_blank" rel="noopener" title="arrow.write_encapsulated_message on GitHub">pkg/arrow/ipc/message.blood ↗</a></div>

```blood sig
pub fn write_encapsulated_message(mut out: std.bytes.Bytes, fb_bytes: [u8], body: [u8], alignment: u64 ) -> (u64, u64) fails { Error }
```

Write an encapsulated IPC message (`0xFFFFFFFF` + padded `meta_len` + FlatBuffer + pad + body).
Returns `(encapsulated_meta_bytes, body_bytes)`.

<div class="ref-item" id="arrow-write_file"><a class="ref-name" href="#arrow-write_file">arrow.write_file</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/ipc/file.blood#L94" target="_blank" rel="noopener" title="arrow.write_file on GitHub">pkg/arrow/ipc/file.blood ↗</a></div>

```blood sig
pub fn write_file(schema: Schema, batches: [RecordBatch]) -> std.bytes.Bytes fails { Error }
```

<div class="ref-item" id="arrow-write_file_with"><a class="ref-name" href="#arrow-write_file_with">arrow.write_file_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/ipc/file.blood#L98" target="_blank" rel="noopener" title="arrow.write_file_with on GitHub">pkg/arrow/ipc/file.blood ↗</a></div>

```blood sig
pub fn write_file_with(schema: Schema, batches: [RecordBatch], options: IpcWriteOptions) -> std.bytes.Bytes fails { Error }
```

<div class="ref-item" id="arrow-write_record_batch_message"><a class="ref-name" href="#arrow-write_record_batch_message">arrow.write_record_batch_message</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/ipc/message.blood#L1352" target="_blank" rel="noopener" title="arrow.write_record_batch_message on GitHub">pkg/arrow/ipc/message.blood ↗</a></div>

```blood sig
pub fn write_record_batch_message(mut out: std.bytes.Bytes, batch: RecordBatch, options: IpcWriteOptions, mut scratch: IpcCompressScratch ) -> (u64, u64) fails { Error }
```

Encode a `RecordBatch` message into `out`, returning `(meta_bytes, body_bytes)`.
Uncompressed batches write directly into `out` in two passes with zero intermediate body copy.

<div class="ref-item" id="arrow-write_schema_message"><a class="ref-name" href="#arrow-write_schema_message">arrow.write_schema_message</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/ipc/message.blood#L1029" target="_blank" rel="noopener" title="arrow.write_schema_message on GitHub">pkg/arrow/ipc/message.blood ↗</a></div>

```blood sig
pub fn write_schema_message(mut out: std.bytes.Bytes, schema: Schema, options: IpcWriteOptions ) -> (u64, u64) fails { Error }
```

Validate and encode a `Schema` message into `out`, returning `(meta_bytes, body_bytes)`.

<div class="ref-item" id="arrow-write_stream"><a class="ref-name" href="#arrow-write_stream">arrow.write_stream</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/ipc/stream.blood#L55" target="_blank" rel="noopener" title="arrow.write_stream on GitHub">pkg/arrow/ipc/stream.blood ↗</a></div>

```blood sig
pub fn write_stream(schema: Schema, batches: [RecordBatch]) -> std.bytes.Bytes fails { Error }
```

Encode a slice of `RecordBatch`es as an Arrow IPC stream with default options.

<div class="ref-item" id="arrow-write_stream_with"><a class="ref-name" href="#arrow-write_stream_with">arrow.write_stream_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/ipc/stream.blood#L60" target="_blank" rel="noopener" title="arrow.write_stream_with on GitHub">pkg/arrow/ipc/stream.blood ↗</a></div>

```blood sig
pub fn write_stream_with(schema: Schema, batches: [RecordBatch], options: IpcWriteOptions) -> std.bytes.Bytes fails { Error }
```

Encode a slice of `RecordBatch`es as an Arrow IPC stream with explicit `IpcWriteOptions`.


## Constants

<div class="ref-item" id="arrow-DEFAULT_MAX_DECOMPRESSED_BYTES"><a class="ref-name" href="#arrow-DEFAULT_MAX_DECOMPRESSED_BYTES">arrow.DEFAULT_MAX_DECOMPRESSED_BYTES</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/ipc/message.blood#L16" target="_blank" rel="noopener" title="arrow.DEFAULT_MAX_DECOMPRESSED_BYTES on GitHub">pkg/arrow/ipc/message.blood ↗</a></div>

```blood sig
pub const DEFAULT_MAX_DECOMPRESSED_BYTES: u64
```

Default limit (256 MiB) for materialized buffers and cloned schema/array metadata
per owned record or collection, and separately for dictionary retention, decode
headroom and cumulative delta work.

<div class="ref-item" id="arrow-DEFAULT_MAX_MESSAGE_BYTES"><a class="ref-name" href="#arrow-DEFAULT_MAX_MESSAGE_BYTES">arrow.DEFAULT_MAX_MESSAGE_BYTES</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/ipc/message.blood#L12" target="_blank" rel="noopener" title="arrow.DEFAULT_MAX_MESSAGE_BYTES on GitHub">pkg/arrow/ipc/message.blood ↗</a></div>

```blood sig
pub const DEFAULT_MAX_MESSAGE_BYTES: u64
```

Default limit (64 MiB) for one IPC metadata header and, independently, logical
metadata in one owned record, collected result, or dictionary operation.

<div class="ref-item" id="arrow-MAX_NESTING_DEPTH"><a class="ref-name" href="#arrow-MAX_NESTING_DEPTH">arrow.MAX_NESTING_DEPTH</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/schema.blood#L5" target="_blank" rel="noopener" title="arrow.MAX_NESTING_DEPTH on GitHub">pkg/arrow/schema.blood ↗</a></div>

```blood sig
pub const MAX_NESTING_DEPTH: u64
```

Maximum nested type depth allowed during schema construction and IPC decoding.


## Trait implementations

<p class="ref-impls"><code id="arrow-Eq_for_BinaryKind">Eq for arrow.BinaryKind</code> <code id="arrow-Eq_for_ColumnSpan">Eq for arrow.ColumnSpan</code> <code id="arrow-Eq_for_DataType">Eq for arrow.DataType</code> <code id="arrow-Eq_for_DictionaryPolicy">Eq for arrow.DictionaryPolicy</code> <code id="arrow-Eq_for_DictKeyType">Eq for arrow.DictKeyType</code> <code id="arrow-Eq_for_Error">Eq for arrow.Error</code> <code id="arrow-Eq_for_Field">Eq for arrow.Field</code> <code id="arrow-Eq_for_FileBlock">Eq for arrow.FileBlock</code> <code id="arrow-Eq_for_IpcCompression">Eq for arrow.IpcCompression</code> <code id="arrow-Eq_for_IpcReadOptions">Eq for arrow.IpcReadOptions</code> <code id="arrow-Eq_for_IpcWriteOptions">Eq for arrow.IpcWriteOptions</code> <code id="arrow-Eq_for_MetadataEntry">Eq for arrow.MetadataEntry</code> <code id="arrow-Eq_for_Schema">Eq for arrow.Schema</code> <code id="arrow-Eq_for_TimeUnit">Eq for arrow.TimeUnit</code> <code id="arrow-Hash_for_BinaryKind">Hash for arrow.BinaryKind</code> <code id="arrow-Hash_for_DictKeyType">Hash for arrow.DictKeyType</code> <code id="arrow-Hash_for_MetadataEntry">Hash for arrow.MetadataEntry</code> <code id="arrow-Hash_for_TimeUnit">Hash for arrow.TimeUnit</code> <code id="arrow-Show_for_BinaryKind">Show for arrow.BinaryKind</code> <code id="arrow-Show_for_ColumnSpan">Show for arrow.ColumnSpan</code> <code id="arrow-Show_for_DataType">Show for arrow.DataType</code> <code id="arrow-Show_for_DictionaryPolicy">Show for arrow.DictionaryPolicy</code> <code id="arrow-Show_for_DictKeyType">Show for arrow.DictKeyType</code> <code id="arrow-Show_for_Error">Show for arrow.Error</code> <code id="arrow-Show_for_Field">Show for arrow.Field</code> <code id="arrow-Show_for_FileBlock">Show for arrow.FileBlock</code> <code id="arrow-Show_for_IpcCompression">Show for arrow.IpcCompression</code> <code id="arrow-Show_for_IpcReadOptions">Show for arrow.IpcReadOptions</code> <code id="arrow-Show_for_IpcWriteOptions">Show for arrow.IpcWriteOptions</code> <code id="arrow-Show_for_MetadataEntry">Show for arrow.MetadataEntry</code> <code id="arrow-Show_for_Schema">Show for arrow.Schema</code> <code id="arrow-Show_for_TimeUnit">Show for arrow.TimeUnit</code></p>


## Files

| File | Items |
|---|---|
| [pkg/arrow/array.blood](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/array.blood) | 176 |
| [pkg/arrow/batch.blood](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/batch.blood) | 22 |
| [pkg/arrow/bitmap.blood](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/bitmap.blood) | 55 |
| [pkg/arrow/buffer.blood](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/buffer.blood) | 24 |
| [pkg/arrow/builder.blood](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/builder.blood) | 108 |
| [pkg/arrow/compute.blood](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/compute.blood) | 22 |
| [pkg/arrow/error.blood](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/error.blood) | 1 |
| [pkg/arrow/flatbuf.blood](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/flatbuf.blood) | 41 |
| [pkg/arrow/ipc/file.blood](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/ipc/file.blood) | 17 |
| [pkg/arrow/ipc/message.blood](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/ipc/message.blood) | 23 |
| [pkg/arrow/ipc/schema_fb.blood](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/ipc/schema_fb.blood) | 3 |
| [pkg/arrow/ipc/stream.blood](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/ipc/stream.blood) | 15 |
| [pkg/arrow/schema.blood](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/arrow/schema.blood) | 19 |
