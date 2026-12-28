---
title: parquet
description: Early. Reads Apache Parquet files. 49 public items.
---

```sh
blood pkg add parquet
```

This page has the README from [pkg/parquet](https://github.com/anomalyco/blood/tree/v0.0.26/pkg/parquet) at v0.0.26, then [every public item](#api). The README's code samples are upstream's and weren't compiled for this site.

Pure-Blood, byte-slice Apache Parquet columnar reader (`namespace parquet`) with Thrift
TCompactProtocol metadata decoding, row-group statistics pruning, and bounded allocation guards.

**Status:** early (alpha) · `caps: []` (no host I/O) · zero `unsafe` · zero FFI · promoted from
the Blood Parquet benchmark reader

## Usage

Callers supply the file bytes as a `[u8]` slice (for example, read or memory-mapped via
`std.sys.Fs` in the calling application). Only the requested columns' chunks are decoded.

```blood show
fn sum_price_for_region(file: [u8], region_id: i64) -> parquet.FilterSumResult fails { parquet.Error } {
    let meta = parquet.read_metadata_slice(file)?
    let region_col = parquet.find_column(meta, "region")?
    let price_col = parquet.find_column(meta, "price")?
    let preds: Vec<parquet.Predicate> = Vec.new()
    preds.push(parquet.Predicate {
        col_index: region_col,
        op: .Eq,
        value: .Int { v: region_id },
    })
    let sum_cols: Vec<u64> = Vec.new()
    sum_cols.push(price_col)
    parquet.filter_sum_slice(file, meta, preds, sum_cols)?
}
```

Other entry points over `[u8]`:

- `parquet.read_metadata_slice(file)` — validates header/trailer `PAR1` magic and parses the Thrift footer without reading data pages.
- `parquet.sum_column_slice(file, meta, col_idx)` — exact 128-bit signed sum (`I128`), non-null count, and null count for `INT32` / `INT64` columns.
- `parquet.stats_column_slice(file, meta, col_idx)` — exact count, nulls, and min/max across `INT32`, `INT64`, `DOUBLE`, and `BYTE_ARRAY` columns.
- `parquet.row_group_can_match(meta, rg_idx, preds)` / `parquet.stats_can_match(st, num_rows, leaf, pred)` — conservative row-group pruning checks.

For unsigned integer columns, sums and comparisons use the full unsigned value.
Integer predicate literals are signed 64-bit values. For non-null unsigned values,
`has_uint` marks exact `min_uint` and `max_uint` bounds. The signed fields
`min_int` and `max_int` are also available (`has_int`) when both bounds fit in `i64`.

## Modules

- `thrift.blood` — `Error`, exact two's-complement `I128`, allocation bounds (`MAX_THRIFT_DEPTH`, `MAX_FOOTER_BYTES`, `MAX_PAGE_BYTES`, `MAX_RG_ROWS`, `MAX_PAGE_VALUES`, `MAX_LIST_LEN`), and TCompactProtocol cursor/decoder.
- `meta.blood` — Parquet Thrift metadata types (`FileMetaData`, `RowGroup`, `ColumnChunk`, `PageHeader`, `Statistics`, `LeafColumn`) and footer/page-header parsers.
- `snappy.blood` — pure-Blood raw Snappy block decompressor (with 22x expansion-ratio guard) and page codec dispatch reusing `std.compress.zstd` and `std.compress.gzip`.
- `encoding.blood` — selection/null bitsets, RLE/Bit-Packed hybrid decoder, SWAR dictionary-code filter and sum kernels, and `DELTA_BINARY_PACKED` decoder.
- `reader.blood` — pure byte-slice reader (`read_metadata_slice`, `sum_column_slice`, `stats_column_slice`, `filter_sum_slice`), dictionary pushdown, late materialization, and row-group pruning.

## Supported vs Missing

| Area | Supported | Missing |
|---|---|---|
| Direction | Read-only (`[u8]` slices) | Writer; streaming or positioned file I/O |
| Pages | Flat Parquet V1 (`DataPage`) and V2 (`DataPageV2`) | Nested schemas, `REPEATED` columns, external `file_path` chunks |
| Metadata | Thrift TCompactProtocol footer and page headers, `FileMetaData.column_orders` | Bloom filters, Parquet `ColumnIndex` / `OffsetIndex` |
| Repetition | `REQUIRED` and `OPTIONAL` (definition-level null bitmaps) | Repetition levels (`REPEATED`) |
| Physical types | `INT32`, `INT64`, `DOUBLE`, `BYTE_ARRAY` (sums over `INT32`/`INT64` into `I128`) | `BOOLEAN`, `FLOAT`, `INT96`, `FIXED_LEN_BYTE_ARRAY`, `DECIMAL` decoding |
| Encodings | `PLAIN`, `PLAIN_DICTIONARY`, `RLE_DICTIONARY`, `RLE` and legacy `BIT_PACKED` def levels, `DELTA_BINARY_PACKED` (`INT32`/`INT64`) | `DELTA_LENGTH_BYTE_ARRAY`, `DELTA_BYTE_ARRAY`, `BYTE_STREAM_SPLIT` |
| Compression | `UNCOMPRESSED`, `SNAPPY`, `ZSTD` (`std.compress.zstd`), `GZIP` (`std.compress.gzip`) | `LZ4`, `LZ4_RAW`, `BROTLI`, `LZO` |
| Statistics pruning | Row-group min/max pruning (requires `TYPE_DEFINED_ORDER` and modern `min_value`/`max_value`; signed integers, finite `DOUBLE` excluding `!=`, and lexicographic `BYTE_ARRAY`; skips unsigned integers and `DECIMAL`/`INTERVAL`/`UUID`; NaN-safe; prunes empty/all-null row groups) plus exported `stats_can_match` helper | Automatic per-page statistics pruning, unsigned min/max pruning |
| Integrity & security | Bounded Thrift nesting, footer/page/list/row-group size limits, expansion-ratio guard, duplicate-dictionary and signed-zero handling | Page CRC verification, modular encryption |
| Query API | Metadata inspection, exact `sum`, exact `stats`, predicate `filter_sum` | General row or column-vector materialization API |

## API

Generated with `blood map` and `blood show` from blood 0.0.26. Parameters borrow unless the signature says `mut` or `move`.

<div class="ref-start"></div>

## Structs

<div class="ref-item" id="parquet-ColStatsResult"><a class="ref-name" href="#parquet-ColStatsResult">parquet.ColStatsResult</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/parquet/reader.blood#L76" target="_blank" rel="noopener" title="parquet.ColStatsResult on GitHub">pkg/parquet/reader.blood ↗</a></div>

```blood sig
pub struct parquet.ColStatsResult { count: u64, nulls: u64, has_int: bool, min_int: i64, max_int: i64, has_uint: bool, min_uint: u64, max_uint: u64, has_bytes: bool, min_bytes: std.Vec<u8>, max_bytes: std.Vec<u8>, has_float: bool, min_float: f64, max_float: f64 }
```

Result of exact `stats` over a single column.

- `has_int: bool`: Signed bounds are available when both extrema fit in i64.
- `has_uint: bool`: Exact bounds for any non-empty unsigned integer column.

<div class="ref-item" id="parquet-ColumnChunk"><a class="ref-name" href="#parquet-ColumnChunk">parquet.ColumnChunk</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/parquet/meta.blood#L276" target="_blank" rel="noopener" title="parquet.ColumnChunk on GitHub">pkg/parquet/meta.blood ↗</a></div>

```blood sig
pub struct parquet.ColumnChunk { file_path: std.Option<str>, file_offset: i64, meta_data: std.Option<ColumnMetaData> }
```

Parquet `ColumnChunk`.

<div class="ref-item" id="parquet-ColumnMetaData"><a class="ref-name" href="#parquet-ColumnMetaData">parquet.ColumnMetaData</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/parquet/meta.blood#L259" target="_blank" rel="noopener" title="parquet.ColumnMetaData on GitHub">pkg/parquet/meta.blood ↗</a></div>

```blood sig
pub struct parquet.ColumnMetaData { phys_type: PhysicalType, encodings: std.Vec<Encoding>, path_in_schema: std.Vec<str>, codec: CompressionCodec, num_values: i64, total_uncompressed_size: i64, total_compressed_size: i64, data_page_offset: i64, index_page_offset: std.Option<i64>, dictionary_page_offset: std.Option<i64>, statistics: std.Option<Statistics> }
```

Parquet `ColumnMetaData`.

- `dictionary_page_offset: std.Option<i64>`: Preserves the file's offset, including zero when parquet-mr omits the dictionary.

<div class="ref-item" id="parquet-DataPageHeader"><a class="ref-name" href="#parquet-DataPageHeader">parquet.DataPageHeader</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/parquet/meta.blood#L306" target="_blank" rel="noopener" title="parquet.DataPageHeader on GitHub">pkg/parquet/meta.blood ↗</a></div>

```blood sig
pub struct parquet.DataPageHeader { num_values: i32, encoding: Encoding, def_level_encoding: Encoding, rep_level_encoding: Encoding }
```

Parquet `DataPageHeader` (V1).

<div class="ref-item" id="parquet-DataPageHeaderV2"><a class="ref-name" href="#parquet-DataPageHeaderV2">parquet.DataPageHeaderV2</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/parquet/meta.blood#L315" target="_blank" rel="noopener" title="parquet.DataPageHeaderV2 on GitHub">pkg/parquet/meta.blood ↗</a></div>

```blood sig
pub struct parquet.DataPageHeaderV2 { num_values: i32, num_nulls: i32, num_rows: i32, encoding: Encoding, def_levels_byte_length: i32, rep_levels_byte_length: i32, is_compressed: bool }
```

Parquet `DataPageHeaderV2` (V2).

<div class="ref-item" id="parquet-DictionaryPageHeader"><a class="ref-name" href="#parquet-DictionaryPageHeader">parquet.DictionaryPageHeader</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/parquet/meta.blood#L327" target="_blank" rel="noopener" title="parquet.DictionaryPageHeader on GitHub">pkg/parquet/meta.blood ↗</a></div>

```blood sig
pub struct parquet.DictionaryPageHeader { num_values: i32, encoding: Encoding, is_sorted: bool }
```

Parquet `DictionaryPageHeader`.

<div class="ref-item" id="parquet-FileMetaData"><a class="ref-name" href="#parquet-FileMetaData">parquet.FileMetaData</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/parquet/meta.blood#L294" target="_blank" rel="noopener" title="parquet.FileMetaData on GitHub">pkg/parquet/meta.blood ↗</a></div>

```blood sig
pub struct parquet.FileMetaData { version: i32, schema: std.Vec<SchemaElement>, leaves: std.Vec<LeafColumn>, num_rows: i64, row_groups: std.Vec<RowGroup>, key_value_metadata: std.Vec<KeyValue>, created_by: std.Option<str> }
```

Parquet `FileMetaData`.

<div class="ref-item" id="parquet-FilterSumResult"><a class="ref-name" href="#parquet-FilterSumResult">parquet.FilterSumResult</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/parquet/reader.blood#L97" target="_blank" rel="noopener" title="parquet.FilterSumResult on GitHub">pkg/parquet/reader.blood ↗</a></div>

```blood sig
pub struct parquet.FilterSumResult { count: u64, sums: std.Vec<I128>, has_val: std.Vec<bool> }
```

Result of `filter-sum`.

<div class="ref-item" id="parquet-I128"><a class="ref-name" href="#parquet-I128">parquet.I128</a><a class="ref-of" href="#of-parquet-I128">4 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/parquet/thrift.blood#L67" target="_blank" rel="noopener" title="parquet.I128 on GitHub">pkg/parquet/thrift.blood ↗</a></div>

```blood sig
pub struct parquet.I128 { hi: i64, lo: u64 }
```

Exact two's-complement signed 128-bit integer accumulator (`hi * 2^64 + lo`).

<div class="ref-members" id="of-parquet-I128">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="parquet-I128-add_assign" data-of="parquet.I128"><a class="ref-name" href="#parquet-I128-add_assign">parquet.I128.add_assign</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/parquet/thrift.blood#L83" target="_blank" rel="noopener" title="parquet.I128.add_assign on GitHub">pkg/parquet/thrift.blood ↗</a></div>

```blood sig
pub fn parquet.I128.add_assign(mut a: I128, other: I128)
```

<div class="ref-item" id="parquet-I128-add_i64" data-of="parquet.I128"><a class="ref-name" href="#parquet-I128-add_i64">parquet.I128.add_i64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/parquet/thrift.blood#L77" target="_blank" rel="noopener" title="parquet.I128.add_i64 on GitHub">pkg/parquet/thrift.blood ↗</a></div>

```blood sig
pub fn parquet.I128.add_i64(mut a: I128, x: i64)
```

<div class="ref-item" id="parquet-I128-push_decimal" data-of="parquet.I128"><a class="ref-name" href="#parquet-I128-push_decimal">parquet.I128.push_decimal</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/parquet/thrift.blood#L107" target="_blank" rel="noopener" title="parquet.I128.push_decimal on GitHub">pkg/parquet/thrift.blood ↗</a></div>

```blood sig
pub fn parquet.I128.push_decimal(a: I128, mut out: std.bytes.Bytes)
```

Append the canonical base-10 decimal representation of `a` to `out`.

<div class="ref-item" id="parquet-I128-zero" data-of="parquet.I128"><a class="ref-name" href="#parquet-I128-zero">parquet.I128.zero</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/parquet/thrift.blood#L72" target="_blank" rel="noopener" title="parquet.I128.zero on GitHub">pkg/parquet/thrift.blood ↗</a></div>

```blood sig
pub fn parquet.I128.zero() -> I128
```

</div>

<div class="ref-item" id="parquet-KeyValue"><a class="ref-name" href="#parquet-KeyValue">parquet.KeyValue</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/parquet/meta.blood#L189" target="_blank" rel="noopener" title="parquet.KeyValue on GitHub">pkg/parquet/meta.blood ↗</a></div>

```blood sig
pub struct parquet.KeyValue { key: str, value: std.Option<str> }
```

Parquet `KeyValue` metadata entry.

<div class="ref-item" id="parquet-LeafColumn"><a class="ref-name" href="#parquet-LeafColumn">parquet.LeafColumn</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/parquet/meta.blood#L246" target="_blank" rel="noopener" title="parquet.LeafColumn on GitHub">pkg/parquet/meta.blood ↗</a></div>

```blood sig
pub struct parquet.LeafColumn { col_index: u64, name: str, phys_type: PhysicalType, repetition: RepetitionType, type_length: i32, is_unsigned: bool, is_non_lex_bytes: bool, has_type_defined_order: bool }
```

Resolved flat leaf column descriptor.

<div class="ref-item" id="parquet-PageHeader"><a class="ref-name" href="#parquet-PageHeader">parquet.PageHeader</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/parquet/meta.blood#L335" target="_blank" rel="noopener" title="parquet.PageHeader on GitHub">pkg/parquet/meta.blood ↗</a></div>

```blood sig
pub struct parquet.PageHeader { page_type: PageType, uncompressed_page_size: i32, compressed_page_size: i32, crc: std.Option<i32>, data_v1: std.Option<DataPageHeader>, data_v2: std.Option<DataPageHeaderV2>, dictionary: std.Option<DictionaryPageHeader> }
```

Parquet `PageHeader`.

<div class="ref-item" id="parquet-Predicate"><a class="ref-name" href="#parquet-Predicate">parquet.Predicate</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/parquet/reader.blood#L27" target="_blank" rel="noopener" title="parquet.Predicate on GitHub">pkg/parquet/reader.blood ↗</a></div>

```blood sig
pub struct parquet.Predicate { col_index: u64, op: CmpOp, value: PredValue }
```

Resolved predicate bound to a leaf column index.

<div class="ref-item" id="parquet-QueryScratch"><a class="ref-name" href="#parquet-QueryScratch">parquet.QueryScratch</a><a class="ref-of" href="#of-parquet-QueryScratch">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/parquet/reader.blood#L34" target="_blank" rel="noopener" title="parquet.QueryScratch on GitHub">pkg/parquet/reader.blood ↗</a></div>

```blood sig
pub struct parquet.QueryScratch
```

Reusable scratch buffers shared across row groups and pages to avoid heap churn.

<div class="ref-members" id="of-parquet-QueryScratch">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="parquet-QueryScratch-new" data-of="parquet.QueryScratch"><a class="ref-name" href="#parquet-QueryScratch-new">parquet.QueryScratch.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/parquet/reader.blood#L49" target="_blank" rel="noopener" title="parquet.QueryScratch.new on GitHub">pkg/parquet/reader.blood ↗</a></div>

```blood sig
pub fn parquet.QueryScratch.new() -> QueryScratch
```

</div>

<div class="ref-item" id="parquet-RowGroup"><a class="ref-name" href="#parquet-RowGroup">parquet.RowGroup</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/parquet/meta.blood#L284" target="_blank" rel="noopener" title="parquet.RowGroup on GitHub">pkg/parquet/meta.blood ↗</a></div>

```blood sig
pub struct parquet.RowGroup { columns: std.Vec<ColumnChunk>, total_byte_size: i64, num_rows: i64, file_offset: std.Option<i64>, total_compressed_size: std.Option<i64> }
```

Parquet `RowGroup`.

<div class="ref-item" id="parquet-SchemaElement"><a class="ref-name" href="#parquet-SchemaElement">parquet.SchemaElement</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/parquet/meta.blood#L230" target="_blank" rel="noopener" title="parquet.SchemaElement on GitHub">pkg/parquet/meta.blood ↗</a></div>

```blood sig
pub struct parquet.SchemaElement { phys_type: std.Option<PhysicalType>, type_length: std.Option<i32>, repetition: std.Option<RepetitionType>, name: str, num_children: std.Option<i32>, converted_type: std.Option<i32>, scale: std.Option<i32>, precision: std.Option<i32>, field_id: std.Option<i32>, is_unsigned: bool, is_non_lex_bytes: bool }
```

Parquet `SchemaElement`.

<div class="ref-item" id="parquet-Statistics"><a class="ref-name" href="#parquet-Statistics">parquet.Statistics</a><a class="ref-of" href="#of-parquet-Statistics">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/parquet/meta.blood#L196" target="_blank" rel="noopener" title="parquet.Statistics on GitHub">pkg/parquet/meta.blood ↗</a></div>

```blood sig
pub struct parquet.Statistics { has_min_value: bool, has_max_value: bool, min_value: std.Vec<u8>, max_value: std.Vec<u8>, has_legacy_min: bool, has_legacy_max: bool, legacy_min: std.Vec<u8>, legacy_max: std.Vec<u8>, null_count: std.Option<i64>, distinct_count: std.Option<i64>, is_min_value_exact: std.Option<bool>, is_max_value_exact: std.Option<bool> }
```

Parquet `Statistics` for a column chunk or data page.

<div class="ref-members" id="of-parquet-Statistics">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="parquet-Statistics-empty" data-of="parquet.Statistics"><a class="ref-name" href="#parquet-Statistics-empty">parquet.Statistics.empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/parquet/meta.blood#L211" target="_blank" rel="noopener" title="parquet.Statistics.empty on GitHub">pkg/parquet/meta.blood ↗</a></div>

```blood sig
pub fn parquet.Statistics.empty() -> Statistics
```

</div>

<div class="ref-item" id="parquet-SumResult"><a class="ref-name" href="#parquet-SumResult">parquet.SumResult</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/parquet/reader.blood#L68" target="_blank" rel="noopener" title="parquet.SumResult on GitHub">pkg/parquet/reader.blood ↗</a></div>

```blood sig
pub struct parquet.SumResult { count: u64, nulls: u64, sum: I128 }
```

Result of `sum` over a single integer column.

<div class="ref-item" id="parquet-ThriftCursor"><a class="ref-name" href="#parquet-ThriftCursor">parquet.ThriftCursor</a><a class="ref-of" href="#of-parquet-ThriftCursor">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/parquet/thrift.blood#L147" target="_blank" rel="noopener" title="parquet.ThriftCursor on GitHub">pkg/parquet/thrift.blood ↗</a></div>

```blood sig
pub struct parquet.ThriftCursor
```

Cursor tracking the current offset within a byte slice for TCompactProtocol decoding.

<div class="ref-members" id="of-parquet-ThriftCursor">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="parquet-ThriftCursor-new" data-of="parquet.ThriftCursor"><a class="ref-name" href="#parquet-ThriftCursor-new">parquet.ThriftCursor.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/parquet/thrift.blood#L152" target="_blank" rel="noopener" title="parquet.ThriftCursor.new on GitHub">pkg/parquet/thrift.blood ↗</a></div>

```blood sig
pub fn parquet.ThriftCursor.new(start: u64, end: u64) -> ThriftCursor
```

</div>


## Enums

<div class="ref-item" id="parquet-CmpOp"><a class="ref-name" href="#parquet-CmpOp">parquet.CmpOp</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/parquet/reader.blood#L8" target="_blank" rel="noopener" title="parquet.CmpOp on GitHub">pkg/parquet/reader.blood ↗</a></div>

```blood sig
pub enum parquet.CmpOp { Eq, Ne, Lt, Le, Gt, Ge }
```

Comparison operator for `filter-sum` predicates.

<div class="ref-item" id="parquet-CompressionCodec"><a class="ref-name" href="#parquet-CompressionCodec">parquet.CompressionCodec</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/parquet/meta.blood#L134" target="_blank" rel="noopener" title="parquet.CompressionCodec on GitHub">pkg/parquet/meta.blood ↗</a></div>

```blood sig
pub enum parquet.CompressionCodec { Uncompressed, Snappy, Gzip, Lzo, Brotli, Lz4, Zstd, Lz4Raw }
```

Parquet compression codecs (`parquet.thrift` `CompressionCodec`).

<div class="ref-item" id="parquet-Encoding"><a class="ref-name" href="#parquet-Encoding">parquet.Encoding</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/parquet/meta.blood#L93" target="_blank" rel="noopener" title="parquet.Encoding on GitHub">pkg/parquet/meta.blood ↗</a></div>

```blood sig
pub enum parquet.Encoding { Plain, PlainDictionary, Rle, BitPacked, DeltaBinaryPacked, DeltaLengthByteArray, DeltaByteArray, RleDictionary, ByteStreamSplit }
```

Parquet page/value encodings (`parquet.thrift` `Encoding`).

<div class="ref-item" id="parquet-Error"><a class="ref-name" href="#parquet-Error">parquet.Error</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/parquet/thrift.blood#L41" target="_blank" rel="noopener" title="parquet.Error on GitHub">pkg/parquet/thrift.blood ↗</a></div>

```blood sig
pub enum parquet.Error { InvalidMagic, Truncated, InvalidFooterLength, InvalidThrift, DepthLimit, Overflow, UnsupportedCodec { code: i32 }, UnsupportedEncoding { code: i32 }, UnsupportedType { code: i32 }, UnsupportedSchema { msg: str }, InvalidSnappy, InvalidZstd, InvalidGzip, InvalidBitWidth { width: u64 }, InvalidRle, InvalidDictionary, InvalidPage, InvalidDelta, ColumnNotFound { name: str }, InvalidQuery { msg: str }, SizeLimit }
```

Typed errors returned by `parquet` on malformed files or unsupported features.

<div class="ref-item" id="parquet-PageType"><a class="ref-name" href="#parquet-PageType">parquet.PageType</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/parquet/meta.blood#L172" target="_blank" rel="noopener" title="parquet.PageType on GitHub">pkg/parquet/meta.blood ↗</a></div>

```blood sig
pub enum parquet.PageType { DataPage, IndexPage, DictionaryPage, DataPageV2 }
```

Parquet page types (`parquet.thrift` `PageType`).

<div class="ref-item" id="parquet-PhysicalType"><a class="ref-name" href="#parquet-PhysicalType">parquet.PhysicalType</a><a class="ref-of" href="#of-parquet-PhysicalType">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/parquet/meta.blood#L19" target="_blank" rel="noopener" title="parquet.PhysicalType on GitHub">pkg/parquet/meta.blood ↗</a></div>

```blood sig
pub enum parquet.PhysicalType { Boolean, Int32, Int64, Int96, Float, Double, ByteArray, FixedLenByteArray }
```

Parquet physical column types (`parquet.thrift` `Type`).

<div class="ref-members" id="of-parquet-PhysicalType">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="parquet-PhysicalType-label" data-of="parquet.PhysicalType"><a class="ref-name" href="#parquet-PhysicalType-label">parquet.PhysicalType.label</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/parquet/meta.blood#L55" target="_blank" rel="noopener" title="parquet.PhysicalType.label on GitHub">pkg/parquet/meta.blood ↗</a></div>

```blood sig
pub fn parquet.PhysicalType.label(pt: PhysicalType) -> str
```

</div>

<div class="ref-item" id="parquet-PredValue"><a class="ref-name" href="#parquet-PredValue">parquet.PredValue</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/parquet/reader.blood#L19" target="_blank" rel="noopener" title="parquet.PredValue on GitHub">pkg/parquet/reader.blood ↗</a></div>

```blood sig
pub enum parquet.PredValue { Int { v: i64 }, Float { v: f64 }, Bytes { v: std.Vec<u8> } }
```

Typed scalar literal for a filter predicate.

<div class="ref-item" id="parquet-RepetitionType"><a class="ref-name" href="#parquet-RepetitionType">parquet.RepetitionType</a><a class="ref-of" href="#of-parquet-RepetitionType">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/parquet/meta.blood#L70" target="_blank" rel="noopener" title="parquet.RepetitionType on GitHub">pkg/parquet/meta.blood ↗</a></div>

```blood sig
pub enum parquet.RepetitionType { Required, Optional, Repeated }
```

Parquet field repetition types (`parquet.thrift` `FieldRepetitionType`).

<div class="ref-members" id="of-parquet-RepetitionType">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="parquet-RepetitionType-label" data-of="parquet.RepetitionType"><a class="ref-name" href="#parquet-RepetitionType-label">parquet.RepetitionType.label</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/parquet/meta.blood#L83" target="_blank" rel="noopener" title="parquet.RepetitionType.label on GitHub">pkg/parquet/meta.blood ↗</a></div>

```blood sig
pub fn parquet.RepetitionType.label(rt: RepetitionType) -> str
```

</div>


## Functions

<div class="ref-item" id="parquet-filter_sum_slice"><a class="ref-name" href="#parquet-filter_sum_slice">parquet.filter_sum_slice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/parquet/reader.blood#L217" target="_blank" rel="noopener" title="parquet.filter_sum_slice on GitHub">pkg/parquet/reader.blood ↗</a></div>

```blood sig
pub fn parquet.filter_sum_slice(file: [u8], meta: FileMetaData, preds: Vec<Predicate>, sum_cols: Vec<u64>) -> FilterSumResult fails { Error }
```

Execute `filter-sum` over an in-memory Parquet file slice.

<div class="ref-item" id="parquet-find_column"><a class="ref-name" href="#parquet-find_column">parquet.find_column</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/parquet/meta.blood#L939" target="_blank" rel="noopener" title="parquet.find_column on GitHub">pkg/parquet/meta.blood ↗</a></div>

```blood sig
pub fn parquet.find_column(meta: FileMetaData, name: str) -> u64 fails { Error }
```

Find a leaf column index by exact column name.

<div class="ref-item" id="parquet-read_metadata_slice"><a class="ref-name" href="#parquet-read_metadata_slice">parquet.read_metadata_slice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/parquet/reader.blood#L104" target="_blank" rel="noopener" title="parquet.read_metadata_slice on GitHub">pkg/parquet/reader.blood ↗</a></div>

```blood sig
pub fn parquet.read_metadata_slice(file: [u8]) -> FileMetaData fails { Error }
```

Read and validate `FileMetaData` from an in-memory Parquet file byte slice.

<div class="ref-item" id="parquet-row_group_can_match"><a class="ref-name" href="#parquet-row_group_can_match">parquet.row_group_can_match</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/parquet/reader/stats.blood#L203" target="_blank" rel="noopener" title="parquet.row_group_can_match on GitHub">pkg/parquet/reader/stats.blood ↗</a></div>

```blood sig
pub fn parquet.row_group_can_match(meta: FileMetaData, rg_idx: u64, preds: Vec<Predicate>) -> bool fails { Error }
```

Return true if row group `rg_idx` survives all predicate statistics checks.

<div class="ref-item" id="parquet-stats_can_match"><a class="ref-name" href="#parquet-stats_can_match">parquet.stats_can_match</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/parquet/reader/stats.blood#L108" target="_blank" rel="noopener" title="parquet.stats_can_match on GitHub">pkg/parquet/reader/stats.blood ↗</a></div>

```blood sig
pub fn parquet.stats_can_match(st: Statistics, num_rows: i64, leaf: LeafColumn, pred: Predicate) -> bool
```

Check whether a row group's `Statistics` can possibly satisfy `pred`.
Returns `false` only when pruning is provably sound:
- Empty or all-null row groups always prune.
- Min/max pruning requires `FileMetaData.column_orders` = `TYPE_DEFINED_ORDER` and
  modern `min_value`/`max_value` (never the older `min`/`max` fields).
- Unsigned integer columns (`UINT_8..UINT_64` or `LogicalType.INTEGER(isSigned=false)`)
  and non-lexicographic byte arrays (`DECIMAL`, `INTERVAL`, `UUID`) skip min/max pruning.
- Floating-point `!=` never prunes because `Statistics` carries no `nan_count == 0`
  (and `x != NaN` is true for every non-null row).

<div class="ref-item" id="parquet-stats_column_slice"><a class="ref-name" href="#parquet-stats_column_slice">parquet.stats_column_slice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/parquet/reader.blood#L172" target="_blank" rel="noopener" title="parquet.stats_column_slice on GitHub">pkg/parquet/reader.blood ↗</a></div>

```blood sig
pub fn parquet.stats_column_slice(file: [u8], meta: FileMetaData, col_idx: u64) -> ColStatsResult fails { Error }
```

Compute exact `count`/`nulls`/`min`/`max` for a column over a byte slice.

<div class="ref-item" id="parquet-sum_column_slice"><a class="ref-name" href="#parquet-sum_column_slice">parquet.sum_column_slice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/parquet/reader.blood#L147" target="_blank" rel="noopener" title="parquet.sum_column_slice on GitHub">pkg/parquet/reader.blood ↗</a></div>

```blood sig
pub fn parquet.sum_column_slice(file: [u8], meta: FileMetaData, col_idx: u64) -> SumResult fails { Error }
```

Sum an `INT32` or `INT64` column over an in-memory Parquet file slice.


## Constants

<div class="ref-item" id="parquet-MAX_FOOTER_BYTES"><a class="ref-name" href="#parquet-MAX_FOOTER_BYTES">parquet.MAX_FOOTER_BYTES</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/parquet/thrift.blood#L9" target="_blank" rel="noopener" title="parquet.MAX_FOOTER_BYTES on GitHub">pkg/parquet/thrift.blood ↗</a></div>

```blood sig
pub const parquet.MAX_FOOTER_BYTES: u64
```

Maximum footer length accepted (128 MiB).

<div class="ref-item" id="parquet-MAX_LIST_LEN"><a class="ref-name" href="#parquet-MAX_LIST_LEN">parquet.MAX_LIST_LEN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/parquet/thrift.blood#L21" target="_blank" rel="noopener" title="parquet.MAX_LIST_LEN on GitHub">pkg/parquet/thrift.blood ↗</a></div>

```blood sig
pub const parquet.MAX_LIST_LEN: u64
```

Maximum number of elements allowed in a single Thrift list or map.

<div class="ref-item" id="parquet-MAX_PAGE_BYTES"><a class="ref-name" href="#parquet-MAX_PAGE_BYTES">parquet.MAX_PAGE_BYTES</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/parquet/thrift.blood#L12" target="_blank" rel="noopener" title="parquet.MAX_PAGE_BYTES on GitHub">pkg/parquet/thrift.blood ↗</a></div>

```blood sig
pub const parquet.MAX_PAGE_BYTES: u64
```

Maximum uncompressed or compressed page size accepted (64 MiB).

<div class="ref-item" id="parquet-MAX_PAGE_VALUES"><a class="ref-name" href="#parquet-MAX_PAGE_VALUES">parquet.MAX_PAGE_VALUES</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/parquet/thrift.blood#L18" target="_blank" rel="noopener" title="parquet.MAX_PAGE_VALUES on GitHub">pkg/parquet/thrift.blood ↗</a></div>

```blood sig
pub const parquet.MAX_PAGE_VALUES: u64
```

Maximum number of values allowed in a single data or dictionary page (16M).

<div class="ref-item" id="parquet-MAX_RG_ROWS"><a class="ref-name" href="#parquet-MAX_RG_ROWS">parquet.MAX_RG_ROWS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/parquet/thrift.blood#L15" target="_blank" rel="noopener" title="parquet.MAX_RG_ROWS on GitHub">pkg/parquet/thrift.blood ↗</a></div>

```blood sig
pub const parquet.MAX_RG_ROWS: u64
```

Maximum number of rows allowed in a single row group (64M; caps selection bitset at 8 MiB).

<div class="ref-item" id="parquet-MAX_THRIFT_DEPTH"><a class="ref-name" href="#parquet-MAX_THRIFT_DEPTH">parquet.MAX_THRIFT_DEPTH</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/parquet/thrift.blood#L6" target="_blank" rel="noopener" title="parquet.MAX_THRIFT_DEPTH on GitHub">pkg/parquet/thrift.blood ↗</a></div>

```blood sig
pub const parquet.MAX_THRIFT_DEPTH: u64
```

Maximum Thrift struct/container nesting depth allowed during decode/skip.


## Trait implementations

<p class="ref-impls"><code id="parquet-Eq_for_CmpOp">Eq for parquet.CmpOp</code> <code id="parquet-Eq_for_ColStatsResult">Eq for parquet.ColStatsResult</code> <code id="parquet-Eq_for_ColumnChunk">Eq for parquet.ColumnChunk</code> <code id="parquet-Eq_for_ColumnMetaData">Eq for parquet.ColumnMetaData</code> <code id="parquet-Eq_for_CompressionCodec">Eq for parquet.CompressionCodec</code> <code id="parquet-Eq_for_DataPageHeader">Eq for parquet.DataPageHeader</code> <code id="parquet-Eq_for_DataPageHeaderV2">Eq for parquet.DataPageHeaderV2</code> <code id="parquet-Eq_for_DictionaryPageHeader">Eq for parquet.DictionaryPageHeader</code> <code id="parquet-Eq_for_Encoding">Eq for parquet.Encoding</code> <code id="parquet-Eq_for_Error">Eq for parquet.Error</code> <code id="parquet-Eq_for_FieldHeader">Eq for parquet.FieldHeader</code> <code id="parquet-Eq_for_FileMetaData">Eq for parquet.FileMetaData</code> <code id="parquet-Eq_for_FilterSumResult">Eq for parquet.FilterSumResult</code> <code id="parquet-Eq_for_I128">Eq for parquet.I128</code> <code id="parquet-Eq_for_KeyValue">Eq for parquet.KeyValue</code> <code id="parquet-Eq_for_LeafColumn">Eq for parquet.LeafColumn</code> <code id="parquet-Eq_for_PageHeader">Eq for parquet.PageHeader</code> <code id="parquet-Eq_for_PageType">Eq for parquet.PageType</code> <code id="parquet-Eq_for_PhysicalType">Eq for parquet.PhysicalType</code> <code id="parquet-Eq_for_Predicate">Eq for parquet.Predicate</code> <code id="parquet-Eq_for_PredValue">Eq for parquet.PredValue</code> <code id="parquet-Eq_for_PreparedPage">Eq for parquet.PreparedPage</code> <code id="parquet-Eq_for_RepetitionType">Eq for parquet.RepetitionType</code> <code id="parquet-Eq_for_RowGroup">Eq for parquet.RowGroup</code> <code id="parquet-Eq_for_SchemaElement">Eq for parquet.SchemaElement</code> <code id="parquet-Eq_for_Statistics">Eq for parquet.Statistics</code> <code id="parquet-Eq_for_SumResult">Eq for parquet.SumResult</code> <code id="parquet-Eq_for_ThriftCursor">Eq for parquet.ThriftCursor</code> <code id="parquet-Show_for_CmpOp">Show for parquet.CmpOp</code> <code id="parquet-Show_for_ColStatsResult">Show for parquet.ColStatsResult</code> <code id="parquet-Show_for_ColumnChunk">Show for parquet.ColumnChunk</code> <code id="parquet-Show_for_ColumnMetaData">Show for parquet.ColumnMetaData</code> <code id="parquet-Show_for_CompressionCodec">Show for parquet.CompressionCodec</code> <code id="parquet-Show_for_DataPageHeader">Show for parquet.DataPageHeader</code> <code id="parquet-Show_for_DataPageHeaderV2">Show for parquet.DataPageHeaderV2</code> <code id="parquet-Show_for_DictionaryPageHeader">Show for parquet.DictionaryPageHeader</code> <code id="parquet-Show_for_Encoding">Show for parquet.Encoding</code> <code id="parquet-Show_for_Error">Show for parquet.Error</code> <code id="parquet-Show_for_FieldHeader">Show for parquet.FieldHeader</code> <code id="parquet-Show_for_FileMetaData">Show for parquet.FileMetaData</code> <code id="parquet-Show_for_FilterSumResult">Show for parquet.FilterSumResult</code> <code id="parquet-Show_for_I128">Show for parquet.I128</code> <code id="parquet-Show_for_KeyValue">Show for parquet.KeyValue</code> <code id="parquet-Show_for_LeafColumn">Show for parquet.LeafColumn</code> <code id="parquet-Show_for_PageHeader">Show for parquet.PageHeader</code> <code id="parquet-Show_for_PageType">Show for parquet.PageType</code> <code id="parquet-Show_for_PhysicalType">Show for parquet.PhysicalType</code> <code id="parquet-Show_for_Predicate">Show for parquet.Predicate</code> <code id="parquet-Show_for_PredValue">Show for parquet.PredValue</code> <code id="parquet-Show_for_PreparedPage">Show for parquet.PreparedPage</code> <code id="parquet-Show_for_RepetitionType">Show for parquet.RepetitionType</code> <code id="parquet-Show_for_RowGroup">Show for parquet.RowGroup</code> <code id="parquet-Show_for_SchemaElement">Show for parquet.SchemaElement</code> <code id="parquet-Show_for_Statistics">Show for parquet.Statistics</code> <code id="parquet-Show_for_SumResult">Show for parquet.SumResult</code> <code id="parquet-Show_for_ThriftCursor">Show for parquet.ThriftCursor</code></p>


## Files

| File | Items |
|---|---|
| [pkg/parquet/meta.blood](https://github.com/anomalyco/blood/blob/v0.0.26/pkg/parquet/meta.blood) | 21 |
| [pkg/parquet/reader.blood](https://github.com/anomalyco/blood/blob/v0.0.26/pkg/parquet/reader.blood) | 12 |
| [pkg/parquet/reader/page.blood](https://github.com/anomalyco/blood/blob/v0.0.26/pkg/parquet/reader/page.blood) | 0 |
| [pkg/parquet/reader/stats.blood](https://github.com/anomalyco/blood/blob/v0.0.26/pkg/parquet/reader/stats.blood) | 2 |
| [pkg/parquet/thrift.blood](https://github.com/anomalyco/blood/blob/v0.0.26/pkg/parquet/thrift.blood) | 14 |
