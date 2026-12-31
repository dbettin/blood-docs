---
title: parquet
description: Early. Reads and writes Parquet. 68 public items.
---

```sh
blood pkg add parquet
```

This page has the README from [pkg/parquet](https://github.com/anomalyco/blood/tree/v0.0.29/pkg/parquet) at v0.0.29, then [every public item](#api). The README's code samples are upstream's and weren't compiled for this site.

Pure-Blood Apache Parquet columnar reader and writer (`namespace parquet`) with Thrift
TCompactProtocol metadata coding, row-group statistics pruning, and bounded allocation guards.

**Status:** early (alpha) · `caps: []` (no host I/O) · zero `unsafe` · zero FFI

## Reading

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

Other reader entry points over `[u8]`:

- `parquet.read_metadata_slice(file)` — validates header/trailer `PAR1` magic and parses the Thrift footer without reading data pages.
- `parquet.sum_column_slice(file, meta, col_idx)` — exact 128-bit signed sum (`I128`), non-null count, and null count for `INT32` / `INT64` columns.
- `parquet.stats_column_slice(file, meta, col_idx)` — exact count, nulls, and min/max across `INT32`, `INT64`, `DOUBLE`, and `BYTE_ARRAY` columns.
- `parquet.row_group_can_match(meta, rg_idx, preds)` / `parquet.stats_can_match(st, num_rows, leaf, pred)` — conservative row-group pruning checks.

For unsigned integer columns, sums and comparisons use the full unsigned value.
Integer predicate literals are signed 64-bit values. For non-null unsigned values,
`uint_bounds` holds the exact inclusive `(min, max)` pair as `Option<(u64, u64)>`.
`int_bounds` is also populated as `.Some((min, max))` when both bounds fit in `i64`.
`FilterSumResult.sums` stores `Vec<Option<I128>>`, with `.None` when no non-null row matched.

## Writing

`parquet.Writer` writes flat format-version-1 Parquet files (`DataPageV1`) with zero capabilities,
so it works in memory, streamed across row groups, and on `wasm32`. Each `write_row_group` and
`finish` appends to a caller-supplied `Vec<u8>` while tracking exact cumulative file offsets; drain
and `clear()` the buffer between calls to stream large files with bounded memory, or call
`parquet.encode` for a single row group.

```blood show
fn encode_orders() -> Vec<u8> fails { parquet.Writer.Error } {
    let schema: Vec<parquet.Field> = [
        parquet.Field { name: "id", column_type: .Int64 },
        parquet.Field { name: "region", column_type: .String, nullable: true },
        parquet.Field { name: "cents", column_type: .Decimal64 { precision: 12, scale: 2 } },
    ]
    let opts = parquet.Writer.Options { codec: .Zstd, page_crc: true }
    let w = parquet.Writer.new(schema, opts)?
    w.push_metadata("producer", .Some("orders"))?
    let cols: Vec<parquet.Column> = [
        parquet.Column { values: .Int64([1, 2, 3]) },
        parquet.Column { values: .String(["us", "", "eu"]), valid: .Some([true, false, true]) },
        parquet.Column { values: .Int64([1250, 0, 9900]) },
    ]
    let out: Vec<u8> = []
    w.write_row_group(cols, mut out)?
    w.finish(mut out)?
    out
}
```

Writer capabilities and limits:

- **Schema:** flat `REQUIRED` and `OPTIONAL` columns with unique non-empty names, optional `field_id`, per-column `codec` and `dictionary` overrides, file-level `key_value_metadata`, and `created_by` (default `"blood parquet"`).
- **Physical types:** `BOOLEAN`, `INT32`, `INT64`, `FLOAT`, `DOUBLE`, `BYTE_ARRAY`, `FIXED_LEN_BYTE_ARRAY(len)` (deprecated `INT96` is omitted).
- **Logical types:** `STRING`, `INTEGER` (`Int8`..`Int64`, `Uint8`..`Uint64`), `DATE`, `TIME` (`Millis`/`Micros`/`Nanos`, `utc`), `TIMESTAMP` (`Millis`/`Micros`/`Nanos`, `utc`), `DECIMAL` (`Decimal32`, `Decimal64`, `DecimalFixed` with `len` in `1..=1024`), `UUID`, `JSON`, `BSON`, plus unannotated `Binary` and `FixedBinary`. Emits both `LogicalType` and compatible `ConvertedType` annotations.
- **Encodings & pages:** `DataPageV1`, `PLAIN` (including LSB-first `BOOLEAN`), RLE/bit-packed hybrid definition levels, and `PLAIN` dictionary pages + `RLE_DICTIONARY` data pages (bit-exact float keying) with automatic fallback to `PLAIN` when a column chunk exceeds `max_dictionary_bytes` or `max_dictionary_entries`. Splits pages at `max_page_bytes` (capped at `MAX_PAGE_BYTES` and `MAX_PAGE_VALUES`). Optional IEEE CRC-32 (`page_crc`) over compressed page payloads.
- **Compression:** `Uncompressed`, `Snappy` (raw block via `pkg/snappy`), `Gzip` (`std.compress.gzip`), and `Zstd` (`std.compress.zstd`), reusing lazily allocated scratch buffers across pages.
- **Statistics:** emits `ColumnOrder.TYPE_ORDER`, `null_count`, and modern `min_value`/`max_value` (with `is_min_value_exact`/`is_max_value_exact`), including unsigned integer ordering, unsigned lexicographic byte ordering, signed big-endian two's-complement ordering for `DecimalFixed`, and IEEE-754 float handling (`NaN` skipped; `min` `+0.0 -> -0.0`, `max` `-0.0 -> +0.0`). Byte-array bounds longer than `max_statistics_bytes` are omitted rather than truncated.
- **Not yet in the writer:** nested `LIST`/`MAP`/`STRUCT` or `REPEATED` columns, `DataPageV2`, `DELTA_*`/`BYTE_STREAM_SPLIT` encodings, Bloom filters, `ColumnIndex`/`OffsetIndex`, modular encryption, and `LZ4`/`BROTLI`/`LZO`.

## Modules

- `thrift.blood` — `Error`, exact two's-complement `I128`, allocation bounds (`MAX_THRIFT_DEPTH`, `MAX_FOOTER_BYTES`, `MAX_PAGE_BYTES`, `MAX_RG_ROWS`, `MAX_PAGE_VALUES`, `MAX_LIST_LEN`), and TCompactProtocol cursor/decoder.
- `meta.blood` — Parquet Thrift metadata types (`FileMetaData`, `RowGroup`, `ColumnChunk`, `PageHeader`, `Statistics`, `LeafColumn`) and footer/page-header parsers.
- `snappy.blood` — pure-Blood raw Snappy block decompressor (with 22x expansion-ratio guard) and page codec dispatch reusing `std.compress.zstd` and `std.compress.gzip`.
- `encoding.blood` — selection/null bitsets, RLE/Bit-Packed hybrid decoder, SWAR dictionary-code filter and sum kernels, and `DELTA_BINARY_PACKED` decoder.
- `reader.blood` — pure byte-slice reader (`read_metadata_slice`, `sum_column_slice`, `stats_column_slice`, `filter_sum_slice`), dictionary pushdown, late materialization, and row-group pruning.
- `writer.blood` (and `writer/{thrift,schema,encode,stats,page}.blood`) — streaming and one-shot flat Parquet writer (`Writer`, `Writer.Options`, `Writer.Error`, `Field`, `ColumnType`, `TimeUnit`, `Column`, `Column.Values`, `encode`).

## Supported vs Missing (Reader)

| Area | Supported | Missing |
|---|---|---|
| Direction | Read (`[u8]` slices); see Writing above for `Writer` | Positioned file I/O (callers wrap `std.sys.Fs`) |
| Pages | Flat Parquet V1 (`DataPage`) and V2 (`DataPageV2`) | Nested schemas, `REPEATED` columns, external `file_path` chunks |
| Metadata | Thrift TCompactProtocol footer and page headers, `FileMetaData.column_orders` | Bloom filters, Parquet `ColumnIndex` / `OffsetIndex` |
| Repetition | `REQUIRED` and `OPTIONAL` (definition-level null bitmaps) | Repetition levels (`REPEATED`) |
| Physical types | `INT32`, `INT64`, `DOUBLE`, `BYTE_ARRAY` (sums over `INT32`/`INT64` into `I128`) | `BOOLEAN`, `FLOAT`, `INT96`, `FIXED_LEN_BYTE_ARRAY`, `DECIMAL` decoding |
| Encodings | `PLAIN`, `PLAIN_DICTIONARY`, `RLE_DICTIONARY`, `RLE` and legacy `BIT_PACKED` def levels, `DELTA_BINARY_PACKED` (`INT32`/`INT64`) | `DELTA_LENGTH_BYTE_ARRAY`, `DELTA_BYTE_ARRAY`, `BYTE_STREAM_SPLIT` |
| Compression | `UNCOMPRESSED`, `SNAPPY`, `ZSTD` (`std.compress.zstd`), `GZIP` (`std.compress.gzip`) | `LZ4`, `LZ4_RAW`, `BROTLI`, `LZO` |
| Statistics pruning | Row-group min/max pruning (requires `TYPE_DEFINED_ORDER` and modern `min_value`/`max_value`; signed integers, finite `DOUBLE` excluding `!=`, and lexicographic `BYTE_ARRAY`; skips unsigned integers and `DECIMAL`/`INTERVAL`/`UUID`; NaN-safe; prunes empty/all-null row groups) plus exported `stats_can_match` helper | Automatic per-page statistics pruning, unsigned min/max pruning |
| Integrity & security | Bounded Thrift nesting, footer/page/list/row-group size limits, expansion-ratio guard, duplicate-dictionary and signed-zero handling | Page CRC verification on read, modular encryption |
| Query API | Metadata inspection, exact `sum`, exact `stats`, predicate `filter_sum` | General row or column-vector materialization API |

## API

Generated with `blood map` and `blood show` from blood 0.0.29. Parameters borrow unless the signature says `mut` or `move`.

<div class="ref-start"></div>

## Structs

<div class="ref-item" id="parquet-ColStatsResult"><a class="ref-name" href="#parquet-ColStatsResult">parquet.ColStatsResult</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/parquet/reader.blood#L76" target="_blank" rel="noopener" title="parquet.ColStatsResult on GitHub">pkg/parquet/reader.blood ↗</a></div>

```blood sig
pub struct parquet.ColStatsResult { count: u64, nulls: u64, int_bounds: std.Option<(i64, i64)>, uint_bounds: std.Option<(u64, u64)>, bytes_bounds: std.Option<(std.Vec<u8>, std.Vec<u8>)>, float_bounds: std.Option<(f64, f64)> }
```

Result of exact `stats` over a single column.

- `int_bounds: std.Option<(i64, i64)>`: Inclusive `(min, max)` signed bounds when non-empty and both extrema fit in `i64` (also populated for unsigned columns whose maximum is at most `std.i64.MAX`).
- `uint_bounds: std.Option<(u64, u64)>`: Exact inclusive `(min, max)` bounds for any non-empty unsigned integer column.
- `bytes_bounds: std.Option<(std.Vec<u8>, std.Vec<u8>)>`: Inclusive `(min, max)` lexicographic byte bounds for a non-empty `BYTE_ARRAY` column.
- `float_bounds: std.Option<(f64, f64)>`: Inclusive `(min, max)` non-NaN bounds for a `DOUBLE` column with at least one non-NaN value.

<div class="ref-item" id="parquet-Column"><a class="ref-name" href="#parquet-Column">parquet.Column</a><a class="ref-of" href="#of-parquet-Column">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/parquet/writer.blood#L124" target="_blank" rel="noopener" title="parquet.Column on GitHub">pkg/parquet/writer.blood ↗</a></div>

```blood sig
pub struct parquet.Column { values: parquet.Column.Values, valid: std.Option<std.Vec<bool>> }
```

One column's values and optional per-row validity mask for a single row group.

When `valid` is `.Some(mask)`, `mask.len()` must equal the value count; `true` marks a
present value and `false` marks null (placeholder entries at null rows are ignored).

<div class="ref-members" id="of-parquet-Column">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="parquet-Column-len" data-of="parquet.Column"><a class="ref-name" href="#parquet-Column-len">parquet.Column.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/parquet/writer.blood#L130" target="_blank" rel="noopener" title="parquet.Column.len on GitHub">pkg/parquet/writer.blood ↗</a></div>

```blood sig
pub fn parquet.Column.len(col: Column) -> u64
```

Number of rows (including nulls) in `col`.

</div>

<div class="ref-item" id="parquet-ColumnChunk"><a class="ref-name" href="#parquet-ColumnChunk">parquet.ColumnChunk</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/parquet/meta.blood#L276" target="_blank" rel="noopener" title="parquet.ColumnChunk on GitHub">pkg/parquet/meta.blood ↗</a></div>

```blood sig
pub struct parquet.ColumnChunk { file_path: std.Option<str>, file_offset: i64, meta_data: std.Option<ColumnMetaData> }
```

Parquet `ColumnChunk`.

<div class="ref-item" id="parquet-ColumnMetaData"><a class="ref-name" href="#parquet-ColumnMetaData">parquet.ColumnMetaData</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/parquet/meta.blood#L259" target="_blank" rel="noopener" title="parquet.ColumnMetaData on GitHub">pkg/parquet/meta.blood ↗</a></div>

```blood sig
pub struct parquet.ColumnMetaData { phys_type: PhysicalType, encodings: std.Vec<Encoding>, path_in_schema: std.Vec<str>, codec: CompressionCodec, num_values: i64, total_uncompressed_size: i64, total_compressed_size: i64, data_page_offset: i64, index_page_offset: std.Option<i64>, dictionary_page_offset: std.Option<i64>, statistics: std.Option<Statistics> }
```

Parquet `ColumnMetaData`.

- `dictionary_page_offset: std.Option<i64>`: Preserves the file's offset, including zero when parquet-mr omits the dictionary.

<div class="ref-item" id="parquet-DataPageHeader"><a class="ref-name" href="#parquet-DataPageHeader">parquet.DataPageHeader</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/parquet/meta.blood#L306" target="_blank" rel="noopener" title="parquet.DataPageHeader on GitHub">pkg/parquet/meta.blood ↗</a></div>

```blood sig
pub struct parquet.DataPageHeader { num_values: i32, encoding: Encoding, def_level_encoding: Encoding, rep_level_encoding: Encoding }
```

Parquet `DataPageHeader` (V1).

<div class="ref-item" id="parquet-DataPageHeaderV2"><a class="ref-name" href="#parquet-DataPageHeaderV2">parquet.DataPageHeaderV2</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/parquet/meta.blood#L315" target="_blank" rel="noopener" title="parquet.DataPageHeaderV2 on GitHub">pkg/parquet/meta.blood ↗</a></div>

```blood sig
pub struct parquet.DataPageHeaderV2 { num_values: i32, num_nulls: i32, num_rows: i32, encoding: Encoding, def_levels_byte_length: i32, rep_levels_byte_length: i32, is_compressed: bool }
```

Parquet `DataPageHeaderV2` (V2).

<div class="ref-item" id="parquet-DictionaryPageHeader"><a class="ref-name" href="#parquet-DictionaryPageHeader">parquet.DictionaryPageHeader</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/parquet/meta.blood#L327" target="_blank" rel="noopener" title="parquet.DictionaryPageHeader on GitHub">pkg/parquet/meta.blood ↗</a></div>

```blood sig
pub struct parquet.DictionaryPageHeader { num_values: i32, encoding: Encoding, is_sorted: bool }
```

Parquet `DictionaryPageHeader`.

<div class="ref-item" id="parquet-Field"><a class="ref-name" href="#parquet-Field">parquet.Field</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/parquet/writer.blood#L88" target="_blank" rel="noopener" title="parquet.Field on GitHub">pkg/parquet/writer.blood ↗</a></div>

```blood sig
pub struct parquet.Field { name: str, column_type: ColumnType, nullable: bool, field_id: std.Option<i32>, dictionary: std.Option<bool>, codec: std.Option<CompressionCodec> }
```

One flat column descriptor in a `Writer` schema.

- `dictionary: std.Option<bool>`: Per-column dictionary override; `.None` inherits `dictionary` on `Writer.Options`.
- `codec: std.Option<CompressionCodec>`: Per-column codec override; `.None` inherits `codec` on `Writer.Options`.

<div class="ref-item" id="parquet-FileMetaData"><a class="ref-name" href="#parquet-FileMetaData">parquet.FileMetaData</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/parquet/meta.blood#L294" target="_blank" rel="noopener" title="parquet.FileMetaData on GitHub">pkg/parquet/meta.blood ↗</a></div>

```blood sig
pub struct parquet.FileMetaData { version: i32, schema: std.Vec<SchemaElement>, leaves: std.Vec<LeafColumn>, num_rows: i64, row_groups: std.Vec<RowGroup>, key_value_metadata: std.Vec<KeyValue>, created_by: std.Option<str> }
```

Parquet `FileMetaData`.

<div class="ref-item" id="parquet-FilterSumResult"><a class="ref-name" href="#parquet-FilterSumResult">parquet.FilterSumResult</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/parquet/reader.blood#L92" target="_blank" rel="noopener" title="parquet.FilterSumResult on GitHub">pkg/parquet/reader.blood ↗</a></div>

```blood sig
pub struct parquet.FilterSumResult { count: u64, sums: std.Vec<std.Option<I128>> }
```

Result of `filter-sum`.

- `sums: std.Vec<std.Option<I128>>`: Per-requested-column sum, or `.None` when no non-null value matched.

<div class="ref-item" id="parquet-I128"><a class="ref-name" href="#parquet-I128">parquet.I128</a><a class="ref-of" href="#of-parquet-I128">4 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/parquet/thrift.blood#L67" target="_blank" rel="noopener" title="parquet.I128 on GitHub">pkg/parquet/thrift.blood ↗</a></div>

```blood sig
pub struct parquet.I128 { hi: i64, lo: u64 }
```

Exact two's-complement signed 128-bit integer accumulator (`hi * 2^64 + lo`).

<div class="ref-members" id="of-parquet-I128">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="parquet-I128-add_assign" data-of="parquet.I128"><a class="ref-name" href="#parquet-I128-add_assign">parquet.I128.add_assign</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/parquet/thrift.blood#L83" target="_blank" rel="noopener" title="parquet.I128.add_assign on GitHub">pkg/parquet/thrift.blood ↗</a></div>

```blood sig
pub fn parquet.I128.add_assign(mut a: I128, other: I128)
```

<div class="ref-item" id="parquet-I128-add_i64" data-of="parquet.I128"><a class="ref-name" href="#parquet-I128-add_i64">parquet.I128.add_i64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/parquet/thrift.blood#L77" target="_blank" rel="noopener" title="parquet.I128.add_i64 on GitHub">pkg/parquet/thrift.blood ↗</a></div>

```blood sig
pub fn parquet.I128.add_i64(mut a: I128, x: i64)
```

<div class="ref-item" id="parquet-I128-push_decimal" data-of="parquet.I128"><a class="ref-name" href="#parquet-I128-push_decimal">parquet.I128.push_decimal</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/parquet/thrift.blood#L107" target="_blank" rel="noopener" title="parquet.I128.push_decimal on GitHub">pkg/parquet/thrift.blood ↗</a></div>

```blood sig
pub fn parquet.I128.push_decimal(a: I128, mut out: std.bytes.Bytes)
```

Append the canonical base-10 decimal representation of `a` to `out`.

<div class="ref-item" id="parquet-I128-zero" data-of="parquet.I128"><a class="ref-name" href="#parquet-I128-zero">parquet.I128.zero</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/parquet/thrift.blood#L72" target="_blank" rel="noopener" title="parquet.I128.zero on GitHub">pkg/parquet/thrift.blood ↗</a></div>

```blood sig
pub fn parquet.I128.zero() -> I128
```

</div>

<div class="ref-item" id="parquet-KeyValue"><a class="ref-name" href="#parquet-KeyValue">parquet.KeyValue</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/parquet/meta.blood#L189" target="_blank" rel="noopener" title="parquet.KeyValue on GitHub">pkg/parquet/meta.blood ↗</a></div>

```blood sig
pub struct parquet.KeyValue { key: str, value: std.Option<str> }
```

Parquet `KeyValue` metadata entry.

<div class="ref-item" id="parquet-LeafColumn"><a class="ref-name" href="#parquet-LeafColumn">parquet.LeafColumn</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/parquet/meta.blood#L246" target="_blank" rel="noopener" title="parquet.LeafColumn on GitHub">pkg/parquet/meta.blood ↗</a></div>

```blood sig
pub struct parquet.LeafColumn { col_index: u64, name: str, phys_type: PhysicalType, repetition: RepetitionType, type_length: i32, is_unsigned: bool, is_non_lex_bytes: bool, has_type_defined_order: bool }
```

Resolved flat leaf column descriptor.

<div class="ref-item" id="parquet-PageHeader"><a class="ref-name" href="#parquet-PageHeader">parquet.PageHeader</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/parquet/meta.blood#L335" target="_blank" rel="noopener" title="parquet.PageHeader on GitHub">pkg/parquet/meta.blood ↗</a></div>

```blood sig
pub struct parquet.PageHeader { page_type: PageType, uncompressed_page_size: i32, compressed_page_size: i32, crc: std.Option<i32>, data_v1: std.Option<DataPageHeader>, data_v2: std.Option<DataPageHeaderV2>, dictionary: std.Option<DictionaryPageHeader> }
```

Parquet `PageHeader`.

<div class="ref-item" id="parquet-Predicate"><a class="ref-name" href="#parquet-Predicate">parquet.Predicate</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/parquet/reader.blood#L27" target="_blank" rel="noopener" title="parquet.Predicate on GitHub">pkg/parquet/reader.blood ↗</a></div>

```blood sig
pub struct parquet.Predicate { col_index: u64, op: CmpOp, value: PredValue }
```

Resolved predicate bound to a leaf column index.

<div class="ref-item" id="parquet-QueryScratch"><a class="ref-name" href="#parquet-QueryScratch">parquet.QueryScratch</a><a class="ref-of" href="#of-parquet-QueryScratch">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/parquet/reader.blood#L34" target="_blank" rel="noopener" title="parquet.QueryScratch on GitHub">pkg/parquet/reader.blood ↗</a></div>

```blood sig
pub struct parquet.QueryScratch
```

Reusable scratch buffers shared across row groups and pages to avoid heap churn.

<div class="ref-members" id="of-parquet-QueryScratch">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="parquet-QueryScratch-new" data-of="parquet.QueryScratch"><a class="ref-name" href="#parquet-QueryScratch-new">parquet.QueryScratch.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/parquet/reader.blood#L49" target="_blank" rel="noopener" title="parquet.QueryScratch.new on GitHub">pkg/parquet/reader.blood ↗</a></div>

```blood sig
pub fn parquet.QueryScratch.new() -> QueryScratch
```

</div>

<div class="ref-item" id="parquet-RowGroup"><a class="ref-name" href="#parquet-RowGroup">parquet.RowGroup</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/parquet/meta.blood#L284" target="_blank" rel="noopener" title="parquet.RowGroup on GitHub">pkg/parquet/meta.blood ↗</a></div>

```blood sig
pub struct parquet.RowGroup { columns: std.Vec<ColumnChunk>, total_byte_size: i64, num_rows: i64, file_offset: std.Option<i64>, total_compressed_size: std.Option<i64> }
```

Parquet `RowGroup`.

<div class="ref-item" id="parquet-SchemaElement"><a class="ref-name" href="#parquet-SchemaElement">parquet.SchemaElement</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/parquet/meta.blood#L230" target="_blank" rel="noopener" title="parquet.SchemaElement on GitHub">pkg/parquet/meta.blood ↗</a></div>

```blood sig
pub struct parquet.SchemaElement { phys_type: std.Option<PhysicalType>, type_length: std.Option<i32>, repetition: std.Option<RepetitionType>, name: str, num_children: std.Option<i32>, converted_type: std.Option<i32>, scale: std.Option<i32>, precision: std.Option<i32>, field_id: std.Option<i32>, is_unsigned: bool, is_non_lex_bytes: bool }
```

Parquet `SchemaElement`.

<div class="ref-item" id="parquet-Statistics"><a class="ref-name" href="#parquet-Statistics">parquet.Statistics</a><a class="ref-of" href="#of-parquet-Statistics">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/parquet/meta.blood#L196" target="_blank" rel="noopener" title="parquet.Statistics on GitHub">pkg/parquet/meta.blood ↗</a></div>

```blood sig
pub struct parquet.Statistics { has_min_value: bool, has_max_value: bool, min_value: std.Vec<u8>, max_value: std.Vec<u8>, has_legacy_min: bool, has_legacy_max: bool, legacy_min: std.Vec<u8>, legacy_max: std.Vec<u8>, null_count: std.Option<i64>, distinct_count: std.Option<i64>, is_min_value_exact: std.Option<bool>, is_max_value_exact: std.Option<bool> }
```

Parquet `Statistics` for a column chunk or data page.

<div class="ref-members" id="of-parquet-Statistics">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="parquet-Statistics-empty" data-of="parquet.Statistics"><a class="ref-name" href="#parquet-Statistics-empty">parquet.Statistics.empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/parquet/meta.blood#L211" target="_blank" rel="noopener" title="parquet.Statistics.empty on GitHub">pkg/parquet/meta.blood ↗</a></div>

```blood sig
pub fn parquet.Statistics.empty() -> Statistics
```

</div>

<div class="ref-item" id="parquet-SumResult"><a class="ref-name" href="#parquet-SumResult">parquet.SumResult</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/parquet/reader.blood#L68" target="_blank" rel="noopener" title="parquet.SumResult on GitHub">pkg/parquet/reader.blood ↗</a></div>

```blood sig
pub struct parquet.SumResult { count: u64, nulls: u64, sum: I128 }
```

Result of `sum` over a single integer column.

<div class="ref-item" id="parquet-ThriftCursor"><a class="ref-name" href="#parquet-ThriftCursor">parquet.ThriftCursor</a><a class="ref-of" href="#of-parquet-ThriftCursor">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/parquet/thrift.blood#L147" target="_blank" rel="noopener" title="parquet.ThriftCursor on GitHub">pkg/parquet/thrift.blood ↗</a></div>

```blood sig
pub struct parquet.ThriftCursor
```

Cursor tracking the current offset within a byte slice for TCompactProtocol decoding.

<div class="ref-members" id="of-parquet-ThriftCursor">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="parquet-ThriftCursor-new" data-of="parquet.ThriftCursor"><a class="ref-name" href="#parquet-ThriftCursor-new">parquet.ThriftCursor.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/parquet/thrift.blood#L152" target="_blank" rel="noopener" title="parquet.ThriftCursor.new on GitHub">pkg/parquet/thrift.blood ↗</a></div>

```blood sig
pub fn parquet.ThriftCursor.new(start: u64, end: u64) -> ThriftCursor
```

</div>

<div class="ref-item" id="parquet-Writer"><a class="ref-name" href="#parquet-Writer">parquet.Writer</a><a class="ref-of" href="#of-parquet-Writer">8 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/parquet/writer.blood#L188" target="_blank" rel="noopener" title="parquet.Writer on GitHub">pkg/parquet/writer.blood ↗</a></div>

```blood sig
pub struct parquet.Writer
```

Streaming Apache Parquet writer (format version 1, `DataPageV1`, `caps: []`).

Each `Writer.write_row_group` and `Writer.finish` appends bytes to the caller's `out`
buffer while tracking exact cumulative file offsets, so callers may either pass one buffer
for the whole file or drain and `clear()` `out` after each call.

<div class="ref-members" id="of-parquet-Writer">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="parquet-Writer-bytes_written" data-of="parquet.Writer"><a class="ref-name" href="#parquet-Writer-bytes_written">parquet.Writer.bytes_written</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/parquet/writer.blood#L288" target="_blank" rel="noopener" title="parquet.Writer.bytes_written on GitHub">pkg/parquet/writer.blood ↗</a></div>

```blood sig
pub fn parquet.Writer.bytes_written(w: Writer) -> u64
```

Total bytes emitted across all calls so far (excluding the unwritten footer).

<div class="ref-item" id="parquet-Writer-finish" data-of="parquet.Writer"><a class="ref-name" href="#parquet-Writer-finish">parquet.Writer.finish</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/parquet/writer.blood#L379" target="_blank" rel="noopener" title="parquet.Writer.finish on GitHub">pkg/parquet/writer.blood ↗</a></div>

```blood sig
pub fn parquet.Writer.finish(move w: Writer, mut out: Vec<u8>) fails { Writer.Error }
```

Emit the Thrift `FileMetaData` footer, 4-byte LE footer length, and trailing `PAR1` magic,
consuming `w`. Emits the leading `PAR1` magic first if no row group was written.
On error, `out` is truncated back to its entry length.

<div class="ref-item" id="parquet-Writer-new" data-of="parquet.Writer"><a class="ref-name" href="#parquet-Writer-new">parquet.Writer.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/parquet/writer.blood#L216" target="_blank" rel="noopener" title="parquet.Writer.new on GitHub">pkg/parquet/writer.blood ↗</a></div>

```blood sig
pub fn parquet.Writer.new(schema: [Field], options: Writer.Options = Writer.Options {}) -> Writer fails { Writer.Error }
```

Create a writer after validating `schema` and `options`.

<div class="ref-item" id="parquet-Writer-num_row_groups" data-of="parquet.Writer"><a class="ref-name" href="#parquet-Writer-num_row_groups">parquet.Writer.num_row_groups</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/parquet/writer.blood#L298" target="_blank" rel="noopener" title="parquet.Writer.num_row_groups on GitHub">pkg/parquet/writer.blood ↗</a></div>

```blood sig
pub fn parquet.Writer.num_row_groups(w: Writer) -> u64
```

Number of completed row groups written so far.

<div class="ref-item" id="parquet-Writer-num_rows" data-of="parquet.Writer"><a class="ref-name" href="#parquet-Writer-num_rows">parquet.Writer.num_rows</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/parquet/writer.blood#L293" target="_blank" rel="noopener" title="parquet.Writer.num_rows on GitHub">pkg/parquet/writer.blood ↗</a></div>

```blood sig
pub fn parquet.Writer.num_rows(w: Writer) -> u64
```

Total rows written across all completed row groups.

<div class="ref-item" id="parquet-Writer-push_metadata" data-of="parquet.Writer"><a class="ref-name" href="#parquet-Writer-push_metadata">parquet.Writer.push_metadata</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/parquet/writer.blood#L269" target="_blank" rel="noopener" title="parquet.Writer.push_metadata on GitHub">pkg/parquet/writer.blood ↗</a></div>

```blood sig
pub fn parquet.Writer.push_metadata(mut w: Writer, key: str, value: Option<str>) fails { Writer.Error }
```

Append a file-level `KeyValue` metadata entry emitted in the footer.

<div class="ref-item" id="parquet-Writer-set_created_by" data-of="parquet.Writer"><a class="ref-name" href="#parquet-Writer-set_created_by">parquet.Writer.set_created_by</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/parquet/writer.blood#L258" target="_blank" rel="noopener" title="parquet.Writer.set_created_by on GitHub">pkg/parquet/writer.blood ↗</a></div>

```blood sig
pub fn parquet.Writer.set_created_by(mut w: Writer, created_by: Option<str>) fails { Writer.Error }
```

Set `FileMetaData.created_by` (defaults to `.Some("blood parquet")`; `.None` omits it).
Fails with `.SizeLimit` without modifying `w` if the new value exceeds the footer budget.

<div class="ref-item" id="parquet-Writer-write_row_group" data-of="parquet.Writer"><a class="ref-name" href="#parquet-Writer-write_row_group">parquet.Writer.write_row_group</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/parquet/writer.blood#L306" target="_blank" rel="noopener" title="parquet.Writer.write_row_group on GitHub">pkg/parquet/writer.blood ↗</a></div>

```blood sig
pub fn parquet.Writer.write_row_group(mut w: Writer, columns: [Column], mut out: Vec<u8>) fails { Writer.Error }
```

Validate and append one row group (columns in schema order) to `out`.

Emits the leading `PAR1` magic on the first call. On error, `out` is truncated back to its
entry length and `w` remains unchanged.

</div>

<div class="ref-item" id="parquet-Writer-Options"><a class="ref-name" href="#parquet-Writer-Options">parquet.Writer.Options</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/parquet/writer.blood#L157" target="_blank" rel="noopener" title="parquet.Writer.Options on GitHub">pkg/parquet/writer.blood ↗</a></div>

```blood sig
pub struct parquet.Writer.Options { codec: parquet.CompressionCodec, dictionary: bool, max_page_bytes: u64, max_dictionary_bytes: u64, max_dictionary_entries: u64, max_statistics_bytes: u64, statistics: bool, page_crc: bool }
```

Configuration for `Writer`.

- `codec: parquet.CompressionCodec`: Default compression codec (`Uncompressed`, `Snappy`, `Gzip`, or `Zstd`).
- `dictionary: bool`: Enable dictionary encoding (`PLAIN` dictionary + `RLE_DICTIONARY` data pages) for non-boolean columns by default.
- `max_page_bytes: u64`: Target maximum uncompressed data page size in bytes (`1..=MAX_PAGE_BYTES`). Reduced when needed to leave codec expansion headroom below `MAX_PAGE_BYTES`. A single row exceeding this target still forms its own page, failing with `.SizeLimit` if either its uncompressed or compressed page exceeds `MAX_PAGE_BYTES`.
- `max_dictionary_bytes: u64`: Maximum uncompressed dictionary page size in bytes before falling back to `PLAIN` (`<= MAX_PAGE_BYTES`).
- `max_dictionary_entries: u64`: Maximum distinct dictionary entries before falling back to `PLAIN` (`<= MAX_PAGE_VALUES`).
- `max_statistics_bytes: u64`: Maximum byte length of a stored `min_value` or `max_value` for `BYTE_ARRAY` and `FIXED_LEN_BYTE_ARRAY` (`FixedBinary`, `Uuid`, `DecimalFixed`) columns; longer bounds are omitted rather than truncated.
- `statistics: bool`: Emit `TypeDefinedOrder` statistics on column chunks and data pages.
- `page_crc: bool`: Emit IEEE CRC-32 checksums (`PageHeader.crc`) over each compressed page payload.


## Enums

<div class="ref-item" id="parquet-CmpOp"><a class="ref-name" href="#parquet-CmpOp">parquet.CmpOp</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/parquet/reader.blood#L8" target="_blank" rel="noopener" title="parquet.CmpOp on GitHub">pkg/parquet/reader.blood ↗</a></div>

```blood sig
pub enum parquet.CmpOp { Eq, Ne, Lt, Le, Gt, Ge }
```

Comparison operator for `filter-sum` predicates.

<div class="ref-item" id="parquet-Column-Values"><a class="ref-name" href="#parquet-Column-Values">parquet.Column.Values</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/parquet/writer.blood#L107" target="_blank" rel="noopener" title="parquet.Column.Values on GitHub">pkg/parquet/writer.blood ↗</a></div>

```blood sig
pub enum parquet.Column.Values { Boolean (std.Vec<bool>), Int32 (std.Vec<i32>), Int64 (std.Vec<i64>), Uint32 (std.Vec<u32>), Uint64 (std.Vec<u64>), Float (std.Vec<f32>), Double (std.Vec<f64>), String (std.Vec<str>), Binary (std.Vec<std.Vec<u8>>) }
```

Typed column value storage for one row group.

Mapping from `ColumnType`: `Int8`, `Int16`, `Int32`, `Date`, `Time(.Millis)`, and
`Decimal32` take `Int32`; `Uint8`, `Uint16`, and `Uint32` take `Uint32`; `Int64`,
`Time(.Micros | .Nanos)`, `Timestamp`, and `Decimal64` take `Int64`; `Uint64` takes
`Uint64`; `String` and `Json` take `String` or UTF-8-checked `Binary`; `Binary`, `Bson`,
`FixedBinary`, `Uuid`, and `DecimalFixed` take `Binary`.

<div class="ref-item" id="parquet-ColumnType"><a class="ref-name" href="#parquet-ColumnType">parquet.ColumnType</a><a class="ref-of" href="#of-parquet-ColumnType">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/parquet/writer.blood#L17" target="_blank" rel="noopener" title="parquet.ColumnType on GitHub">pkg/parquet/writer.blood ↗</a></div>

```blood sig
pub enum parquet.ColumnType { Boolean, Int8, Int16, Int32, Int64, Uint8, Uint16, Uint32, Uint64, Float, Double, Binary, String, Json, Bson, FixedBinary { len: u32 }, Uuid, Date, Time { unit: TimeUnit, utc: bool }, Timestamp { unit: TimeUnit, utc: bool }, Decimal32 { precision: u32, scale: u32 }, Decimal64 { precision: u32, scale: u32 }, DecimalFixed { len: u32, precision: u32, scale: u32 } }
```

Flat Parquet column type pairing a physical storage type with its logical annotation.

`INT96` and nested `LIST`/`MAP`/`STRUCT` types are intentionally excluded.

- `Boolean`: Physical `BOOLEAN` (LSB-first bit-packed `PLAIN`).
- `Int8`: Signed 8-bit integer stored as `INT32` (`INTEGER(8, true)` + `INT_8`).
- `Int16`: Signed 16-bit integer stored as `INT32` (`INTEGER(16, true)` + `INT_16`).
- `Int32`: Signed 32-bit integer stored as `INT32` (`INTEGER(32, true)` + `INT_32`).
- `Int64`: Signed 64-bit integer stored as `INT64` (`INTEGER(64, true)` + `INT_64`).
- `Uint8`: Unsigned 8-bit integer stored as `INT32` (`INTEGER(8, false)` + `UINT_8`).
- `Uint16`: Unsigned 16-bit integer stored as `INT32` (`INTEGER(16, false)` + `UINT_16`).
- `Uint32`: Unsigned 32-bit integer stored as `INT32` (`INTEGER(32, false)` + `UINT_32`).
- `Uint64`: Unsigned 64-bit integer stored as `INT64` (`INTEGER(64, false)` + `UINT_64`).
- `Float`: IEEE-754 32-bit float (`FLOAT`).
- `Double`: IEEE-754 64-bit float (`DOUBLE`).
- `Binary`: Unannotated variable-length `BYTE_ARRAY`.
- `String`: UTF-8 string stored as `BYTE_ARRAY` (`STRING` + `UTF8`).
- `Json`: UTF-8 JSON document stored as `BYTE_ARRAY` (`JSON`). Validates UTF-8 only, not JSON syntax.
- `Bson`: BSON document stored as `BYTE_ARRAY` (`BSON`). Does not validate BSON framing.
- `FixedBinary { len: u32 }`: Unannotated `FIXED_LEN_BYTE_ARRAY` of `len` bytes (`1..=MAX_PAGE_BYTES`; larger values fail with `.SizeLimit`).
- `Uuid`: 16-byte big-endian UUID stored as `FIXED_LEN_BYTE_ARRAY(16)`.
- `Date`: Days since the Unix epoch stored as `INT32` (`DATE`).
- `Time { unit: TimeUnit, utc: bool }`: Time of day as signed `unit`s after midnight (`INT32` for `Millis`, `INT64` for `Micros`/`Nanos`); `utc` is `isAdjustedToUTC`. Values are not range-checked.
- `Timestamp { unit: TimeUnit, utc: bool }`: Timestamp since the Unix epoch stored as `INT64`; `utc` is `isAdjustedToUTC`.
- `Decimal32 { precision: u32, scale: u32 }`: Scaled decimal stored as `INT32` (`1 <= precision <= 9`, `scale <= precision`).
- `Decimal64 { precision: u32, scale: u32 }`: Scaled decimal stored as `INT64` (`1 <= precision <= 18`, `scale <= precision`).
- `DecimalFixed { len: u32, precision: u32, scale: u32 }`: Big-endian two's-complement scaled decimal stored as `FIXED_LEN_BYTE_ARRAY(len)` (`1 <= len <= 1024`, up to 2,465 digits). Validates `|v| < 10^precision` on non-null rows.

<div class="ref-members" id="of-parquet-ColumnType">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="parquet-ColumnType-physical_type" data-of="parquet.ColumnType"><a class="ref-name" href="#parquet-ColumnType-physical_type">parquet.ColumnType.physical_type</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/parquet/writer.blood#L70" target="_blank" rel="noopener" title="parquet.ColumnType.physical_type on GitHub">pkg/parquet/writer.blood ↗</a></div>

```blood sig
pub fn parquet.ColumnType.physical_type(t: ColumnType) -> PhysicalType
```

Return the underlying Parquet `PhysicalType` for `t`.

</div>

<div class="ref-item" id="parquet-CompressionCodec"><a class="ref-name" href="#parquet-CompressionCodec">parquet.CompressionCodec</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/parquet/meta.blood#L134" target="_blank" rel="noopener" title="parquet.CompressionCodec on GitHub">pkg/parquet/meta.blood ↗</a></div>

```blood sig
pub enum parquet.CompressionCodec { Uncompressed, Snappy, Gzip, Lzo, Brotli, Lz4, Zstd, Lz4Raw }
```

Parquet compression codecs (`parquet.thrift` `CompressionCodec`).

<div class="ref-item" id="parquet-Encoding"><a class="ref-name" href="#parquet-Encoding">parquet.Encoding</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/parquet/meta.blood#L93" target="_blank" rel="noopener" title="parquet.Encoding on GitHub">pkg/parquet/meta.blood ↗</a></div>

```blood sig
pub enum parquet.Encoding { Plain, PlainDictionary, Rle, BitPacked, DeltaBinaryPacked, DeltaLengthByteArray, DeltaByteArray, RleDictionary, ByteStreamSplit }
```

Parquet page/value encodings (`parquet.thrift` `Encoding`).

<div class="ref-item" id="parquet-Error"><a class="ref-name" href="#parquet-Error">parquet.Error</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/parquet/thrift.blood#L41" target="_blank" rel="noopener" title="parquet.Error on GitHub">pkg/parquet/thrift.blood ↗</a></div>

```blood sig
pub enum parquet.Error { InvalidMagic, Truncated, InvalidFooterLength, InvalidThrift, DepthLimit, Overflow, UnsupportedCodec { code: i32 }, UnsupportedEncoding { code: i32 }, UnsupportedType { code: i32 }, UnsupportedSchema { msg: str }, InvalidSnappy, InvalidZstd, InvalidGzip, InvalidBitWidth { width: u64 }, InvalidRle, InvalidDictionary, InvalidPage, InvalidDelta, ColumnNotFound { name: str }, InvalidQuery { msg: str }, SizeLimit }
```

Typed errors returned by `parquet` on malformed files or unsupported features.

<div class="ref-item" id="parquet-PageType"><a class="ref-name" href="#parquet-PageType">parquet.PageType</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/parquet/meta.blood#L172" target="_blank" rel="noopener" title="parquet.PageType on GitHub">pkg/parquet/meta.blood ↗</a></div>

```blood sig
pub enum parquet.PageType { DataPage, IndexPage, DictionaryPage, DataPageV2 }
```

Parquet page types (`parquet.thrift` `PageType`).

<div class="ref-item" id="parquet-PhysicalType"><a class="ref-name" href="#parquet-PhysicalType">parquet.PhysicalType</a><a class="ref-of" href="#of-parquet-PhysicalType">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/parquet/meta.blood#L19" target="_blank" rel="noopener" title="parquet.PhysicalType on GitHub">pkg/parquet/meta.blood ↗</a></div>

```blood sig
pub enum parquet.PhysicalType { Boolean, Int32, Int64, Int96, Float, Double, ByteArray, FixedLenByteArray }
```

Parquet physical column types (`parquet.thrift` `Type`).

<div class="ref-members" id="of-parquet-PhysicalType">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="parquet-PhysicalType-label" data-of="parquet.PhysicalType"><a class="ref-name" href="#parquet-PhysicalType-label">parquet.PhysicalType.label</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/parquet/meta.blood#L55" target="_blank" rel="noopener" title="parquet.PhysicalType.label on GitHub">pkg/parquet/meta.blood ↗</a></div>

```blood sig
pub fn parquet.PhysicalType.label(pt: PhysicalType) -> str
```

</div>

<div class="ref-item" id="parquet-PredValue"><a class="ref-name" href="#parquet-PredValue">parquet.PredValue</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/parquet/reader.blood#L19" target="_blank" rel="noopener" title="parquet.PredValue on GitHub">pkg/parquet/reader.blood ↗</a></div>

```blood sig
pub enum parquet.PredValue { Int { v: i64 }, Float { v: f64 }, Bytes { v: std.Vec<u8> } }
```

Typed scalar literal for a filter predicate.

<div class="ref-item" id="parquet-RepetitionType"><a class="ref-name" href="#parquet-RepetitionType">parquet.RepetitionType</a><a class="ref-of" href="#of-parquet-RepetitionType">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/parquet/meta.blood#L70" target="_blank" rel="noopener" title="parquet.RepetitionType on GitHub">pkg/parquet/meta.blood ↗</a></div>

```blood sig
pub enum parquet.RepetitionType { Required, Optional, Repeated }
```

Parquet field repetition types (`parquet.thrift` `FieldRepetitionType`).

<div class="ref-members" id="of-parquet-RepetitionType">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="parquet-RepetitionType-label" data-of="parquet.RepetitionType"><a class="ref-name" href="#parquet-RepetitionType-label">parquet.RepetitionType.label</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/parquet/meta.blood#L83" target="_blank" rel="noopener" title="parquet.RepetitionType.label on GitHub">pkg/parquet/meta.blood ↗</a></div>

```blood sig
pub fn parquet.RepetitionType.label(rt: RepetitionType) -> str
```

</div>

<div class="ref-item" id="parquet-TimeUnit"><a class="ref-name" href="#parquet-TimeUnit">parquet.TimeUnit</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/parquet/writer.blood#L7" target="_blank" rel="noopener" title="parquet.TimeUnit on GitHub">pkg/parquet/writer.blood ↗</a></div>

```blood sig
pub enum parquet.TimeUnit { Millis, Micros, Nanos }
```

Time resolution for Parquet `TIME` and `TIMESTAMP` logical types.

<div class="ref-item" id="parquet-Writer-Error"><a class="ref-name" href="#parquet-Writer-Error">parquet.Writer.Error</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/parquet/writer.blood#L146" target="_blank" rel="noopener" title="parquet.Writer.Error on GitHub">pkg/parquet/writer.blood ↗</a></div>

```blood sig
pub enum parquet.Writer.Error { InvalidOptions { message: str }, InvalidSchema { message: str }, InvalidData { message: str }, UnsupportedCodec { codec: parquet.CompressionCodec }, SizeLimit, Overflow }
```

Errors returned by `Writer` and `encode`.


## Functions

<div class="ref-item" id="parquet-encode"><a class="ref-name" href="#parquet-encode">parquet.encode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/parquet/writer.blood#L408" target="_blank" rel="noopener" title="parquet.encode on GitHub">pkg/parquet/writer.blood ↗</a></div>

```blood sig
pub fn parquet.encode(schema: [Field], columns: [Column], options: Writer.Options = Writer.Options {}) -> Vec<u8> fails { Writer.Error }
```

Encode a single-row-group Parquet file, or a 0-row-group file when every column has 0 rows
(`columns.len()` must still equal `schema.len()`), into a new `Vec<u8>`.

<div class="ref-item" id="parquet-filter_sum_slice"><a class="ref-name" href="#parquet-filter_sum_slice">parquet.filter_sum_slice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/parquet/reader.blood#L198" target="_blank" rel="noopener" title="parquet.filter_sum_slice on GitHub">pkg/parquet/reader.blood ↗</a></div>

```blood sig
pub fn parquet.filter_sum_slice(file: [u8], meta: FileMetaData, preds: Vec<Predicate>, sum_cols: Vec<u64>) -> FilterSumResult fails { Error }
```

Execute `filter-sum` over an in-memory Parquet file slice.

<div class="ref-item" id="parquet-find_column"><a class="ref-name" href="#parquet-find_column">parquet.find_column</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/parquet/meta.blood#L939" target="_blank" rel="noopener" title="parquet.find_column on GitHub">pkg/parquet/meta.blood ↗</a></div>

```blood sig
pub fn parquet.find_column(meta: FileMetaData, name: str) -> u64 fails { Error }
```

Find a leaf column index by exact column name.

<div class="ref-item" id="parquet-read_metadata_slice"><a class="ref-name" href="#parquet-read_metadata_slice">parquet.read_metadata_slice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/parquet/reader.blood#L99" target="_blank" rel="noopener" title="parquet.read_metadata_slice on GitHub">pkg/parquet/reader.blood ↗</a></div>

```blood sig
pub fn parquet.read_metadata_slice(file: [u8]) -> FileMetaData fails { Error }
```

Read and validate `FileMetaData` from an in-memory Parquet file byte slice.

<div class="ref-item" id="parquet-row_group_can_match"><a class="ref-name" href="#parquet-row_group_can_match">parquet.row_group_can_match</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/parquet/reader/stats.blood#L203" target="_blank" rel="noopener" title="parquet.row_group_can_match on GitHub">pkg/parquet/reader/stats.blood ↗</a></div>

```blood sig
pub fn parquet.row_group_can_match(meta: FileMetaData, rg_idx: u64, preds: Vec<Predicate>) -> bool fails { Error }
```

Return true if row group `rg_idx` survives all predicate statistics checks.

<div class="ref-item" id="parquet-stats_can_match"><a class="ref-name" href="#parquet-stats_can_match">parquet.stats_can_match</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/parquet/reader/stats.blood#L108" target="_blank" rel="noopener" title="parquet.stats_can_match on GitHub">pkg/parquet/reader/stats.blood ↗</a></div>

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

<div class="ref-item" id="parquet-stats_column_slice"><a class="ref-name" href="#parquet-stats_column_slice">parquet.stats_column_slice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/parquet/reader.blood#L167" target="_blank" rel="noopener" title="parquet.stats_column_slice on GitHub">pkg/parquet/reader.blood ↗</a></div>

```blood sig
pub fn parquet.stats_column_slice(file: [u8], meta: FileMetaData, col_idx: u64) -> ColStatsResult fails { Error }
```

Compute exact `count`/`nulls`/`min`/`max` for a column over a byte slice.

<div class="ref-item" id="parquet-sum_column_slice"><a class="ref-name" href="#parquet-sum_column_slice">parquet.sum_column_slice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/parquet/reader.blood#L142" target="_blank" rel="noopener" title="parquet.sum_column_slice on GitHub">pkg/parquet/reader.blood ↗</a></div>

```blood sig
pub fn parquet.sum_column_slice(file: [u8], meta: FileMetaData, col_idx: u64) -> SumResult fails { Error }
```

Sum an `INT32` or `INT64` column over an in-memory Parquet file slice.


## Constants

<div class="ref-item" id="parquet-MAX_FOOTER_BYTES"><a class="ref-name" href="#parquet-MAX_FOOTER_BYTES">parquet.MAX_FOOTER_BYTES</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/parquet/thrift.blood#L9" target="_blank" rel="noopener" title="parquet.MAX_FOOTER_BYTES on GitHub">pkg/parquet/thrift.blood ↗</a></div>

```blood sig
pub const parquet.MAX_FOOTER_BYTES: u64
```

Maximum footer length accepted (128 MiB).

<div class="ref-item" id="parquet-MAX_LIST_LEN"><a class="ref-name" href="#parquet-MAX_LIST_LEN">parquet.MAX_LIST_LEN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/parquet/thrift.blood#L21" target="_blank" rel="noopener" title="parquet.MAX_LIST_LEN on GitHub">pkg/parquet/thrift.blood ↗</a></div>

```blood sig
pub const parquet.MAX_LIST_LEN: u64
```

Maximum number of elements allowed in a single Thrift list or map.

<div class="ref-item" id="parquet-MAX_PAGE_BYTES"><a class="ref-name" href="#parquet-MAX_PAGE_BYTES">parquet.MAX_PAGE_BYTES</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/parquet/thrift.blood#L12" target="_blank" rel="noopener" title="parquet.MAX_PAGE_BYTES on GitHub">pkg/parquet/thrift.blood ↗</a></div>

```blood sig
pub const parquet.MAX_PAGE_BYTES: u64
```

Maximum uncompressed or compressed page size accepted (64 MiB).

<div class="ref-item" id="parquet-MAX_PAGE_VALUES"><a class="ref-name" href="#parquet-MAX_PAGE_VALUES">parquet.MAX_PAGE_VALUES</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/parquet/thrift.blood#L18" target="_blank" rel="noopener" title="parquet.MAX_PAGE_VALUES on GitHub">pkg/parquet/thrift.blood ↗</a></div>

```blood sig
pub const parquet.MAX_PAGE_VALUES: u64
```

Maximum number of values allowed in a single data or dictionary page (16M).

<div class="ref-item" id="parquet-MAX_RG_ROWS"><a class="ref-name" href="#parquet-MAX_RG_ROWS">parquet.MAX_RG_ROWS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/parquet/thrift.blood#L15" target="_blank" rel="noopener" title="parquet.MAX_RG_ROWS on GitHub">pkg/parquet/thrift.blood ↗</a></div>

```blood sig
pub const parquet.MAX_RG_ROWS: u64
```

Maximum number of rows allowed in a single row group (64M; caps selection bitset at 8 MiB).

<div class="ref-item" id="parquet-MAX_THRIFT_DEPTH"><a class="ref-name" href="#parquet-MAX_THRIFT_DEPTH">parquet.MAX_THRIFT_DEPTH</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/parquet/thrift.blood#L6" target="_blank" rel="noopener" title="parquet.MAX_THRIFT_DEPTH on GitHub">pkg/parquet/thrift.blood ↗</a></div>

```blood sig
pub const parquet.MAX_THRIFT_DEPTH: u64
```

Maximum Thrift struct/container nesting depth allowed during decode/skip.


## Trait implementations

<p class="ref-impls"><code id="parquet-Column-Eq_for_Values">Eq for parquet.Column.Values</code> <code id="parquet-Column-Show_for_Values">Show for parquet.Column.Values</code> <code id="parquet-Eq_for_CmpOp">Eq for parquet.CmpOp</code> <code id="parquet-Eq_for_ColStatsResult">Eq for parquet.ColStatsResult</code> <code id="parquet-Eq_for_Column">Eq for parquet.Column</code> <code id="parquet-Eq_for_ColumnChunk">Eq for parquet.ColumnChunk</code> <code id="parquet-Eq_for_ColumnMetaData">Eq for parquet.ColumnMetaData</code> <code id="parquet-Eq_for_ColumnType">Eq for parquet.ColumnType</code> <code id="parquet-Eq_for_CompressionCodec">Eq for parquet.CompressionCodec</code> <code id="parquet-Eq_for_DataPageHeader">Eq for parquet.DataPageHeader</code> <code id="parquet-Eq_for_DataPageHeaderV2">Eq for parquet.DataPageHeaderV2</code> <code id="parquet-Eq_for_DictionaryPageHeader">Eq for parquet.DictionaryPageHeader</code> <code id="parquet-Eq_for_Encoding">Eq for parquet.Encoding</code> <code id="parquet-Eq_for_Error">Eq for parquet.Error</code> <code id="parquet-Eq_for_Field">Eq for parquet.Field</code> <code id="parquet-Eq_for_FieldHeader">Eq for parquet.FieldHeader</code> <code id="parquet-Eq_for_FileMetaData">Eq for parquet.FileMetaData</code> <code id="parquet-Eq_for_FilterSumResult">Eq for parquet.FilterSumResult</code> <code id="parquet-Eq_for_I128">Eq for parquet.I128</code> <code id="parquet-Eq_for_KeyValue">Eq for parquet.KeyValue</code> <code id="parquet-Eq_for_LeafColumn">Eq for parquet.LeafColumn</code> <code id="parquet-Eq_for_PageHeader">Eq for parquet.PageHeader</code> <code id="parquet-Eq_for_PageType">Eq for parquet.PageType</code> <code id="parquet-Eq_for_PhysicalType">Eq for parquet.PhysicalType</code> <code id="parquet-Eq_for_Predicate">Eq for parquet.Predicate</code> <code id="parquet-Eq_for_PredValue">Eq for parquet.PredValue</code> <code id="parquet-Eq_for_PreparedPage">Eq for parquet.PreparedPage</code> <code id="parquet-Eq_for_RepetitionType">Eq for parquet.RepetitionType</code> <code id="parquet-Eq_for_RowGroup">Eq for parquet.RowGroup</code> <code id="parquet-Eq_for_SchemaElement">Eq for parquet.SchemaElement</code> <code id="parquet-Eq_for_Statistics">Eq for parquet.Statistics</code> <code id="parquet-Eq_for_SumResult">Eq for parquet.SumResult</code> <code id="parquet-Eq_for_ThriftCursor">Eq for parquet.ThriftCursor</code> <code id="parquet-Eq_for_TimeUnit">Eq for parquet.TimeUnit</code> <code id="parquet-Show_for_CmpOp">Show for parquet.CmpOp</code> <code id="parquet-Show_for_ColStatsResult">Show for parquet.ColStatsResult</code> <code id="parquet-Show_for_Column">Show for parquet.Column</code> <code id="parquet-Show_for_ColumnChunk">Show for parquet.ColumnChunk</code> <code id="parquet-Show_for_ColumnMetaData">Show for parquet.ColumnMetaData</code> <code id="parquet-Show_for_ColumnType">Show for parquet.ColumnType</code> <code id="parquet-Show_for_CompressionCodec">Show for parquet.CompressionCodec</code> <code id="parquet-Show_for_DataPageHeader">Show for parquet.DataPageHeader</code> <code id="parquet-Show_for_DataPageHeaderV2">Show for parquet.DataPageHeaderV2</code> <code id="parquet-Show_for_DictionaryPageHeader">Show for parquet.DictionaryPageHeader</code> <code id="parquet-Show_for_Encoding">Show for parquet.Encoding</code> <code id="parquet-Show_for_Error">Show for parquet.Error</code> <code id="parquet-Show_for_Field">Show for parquet.Field</code> <code id="parquet-Show_for_FieldHeader">Show for parquet.FieldHeader</code> <code id="parquet-Show_for_FileMetaData">Show for parquet.FileMetaData</code> <code id="parquet-Show_for_FilterSumResult">Show for parquet.FilterSumResult</code> <code id="parquet-Show_for_I128">Show for parquet.I128</code> <code id="parquet-Show_for_KeyValue">Show for parquet.KeyValue</code> <code id="parquet-Show_for_LeafColumn">Show for parquet.LeafColumn</code> <code id="parquet-Show_for_PageHeader">Show for parquet.PageHeader</code> <code id="parquet-Show_for_PageType">Show for parquet.PageType</code> <code id="parquet-Show_for_PhysicalType">Show for parquet.PhysicalType</code> <code id="parquet-Show_for_Predicate">Show for parquet.Predicate</code> <code id="parquet-Show_for_PredValue">Show for parquet.PredValue</code> <code id="parquet-Show_for_PreparedPage">Show for parquet.PreparedPage</code> <code id="parquet-Show_for_RepetitionType">Show for parquet.RepetitionType</code> <code id="parquet-Show_for_RowGroup">Show for parquet.RowGroup</code> <code id="parquet-Show_for_SchemaElement">Show for parquet.SchemaElement</code> <code id="parquet-Show_for_Statistics">Show for parquet.Statistics</code> <code id="parquet-Show_for_SumResult">Show for parquet.SumResult</code> <code id="parquet-Show_for_ThriftCursor">Show for parquet.ThriftCursor</code> <code id="parquet-Show_for_TimeUnit">Show for parquet.TimeUnit</code> <code id="parquet-Writer-Eq_for_Error">Eq for parquet.Writer.Error</code> <code id="parquet-Writer-Eq_for_Options">Eq for parquet.Writer.Options</code> <code id="parquet-Writer-Show_for_Error">Show for parquet.Writer.Error</code> <code id="parquet-Writer-Show_for_Options">Show for parquet.Writer.Options</code></p>


## Files

| File | Items |
|---|---|
| [pkg/parquet/meta.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/parquet/meta.blood) | 21 |
| [pkg/parquet/reader.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/parquet/reader.blood) | 12 |
| [pkg/parquet/reader/page.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/parquet/reader/page.blood) | 0 |
| [pkg/parquet/reader/stats.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/parquet/reader/stats.blood) | 2 |
| [pkg/parquet/thrift.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/parquet/thrift.blood) | 14 |
| [pkg/parquet/writer.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/parquet/writer.blood) | 19 |
