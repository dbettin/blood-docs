# blood-formats (`formats`)

Pure-[Blood](https://github.com/anomalyco/blood) (zero `unsafe`, zero FFI) columnar and semi-structured file formats built on [`blood-columnar`](https://github.com/adonm/blood-columnar) and [`blood-s3fifo`](https://github.com/adonm/blood-s3fifo): **Parquet v1/v2** ranged reader & writer with Split-Block Bloom Filters and ZSTD/Snappy/LZ4/Gzip compression, **CSV** auto-sniffing reader & writer, **JSON / NDJSON** reader/writer + full JSONPath/JSON operations, and **Apache Arrow IPC** stream codecs.

## Features

- **Apache Parquet v1/v2 ranged reader & writer** (`parquet_ranged.blood`, `parquet_writer.blood`, `parquet_bloom.blood`)
  - Ranged cloud reads via `s3fifo.ObjectCache`: tail-ranged Thrift footer parsing, column projection, row-group zone-map (`ColumnStats`) and Geospatial bbox pruning, and coalesced aligned byte-range fetches.
  - Encodings: `PLAIN`, `RLE_DICTIONARY`, `RLE`, `DELTA_BINARY_PACKED`, `DELTA_LENGTH_BYTE_ARRAY`, `DELTA_BYTE_ARRAY`, `BYTE_STREAM_SPLIT`, `INT96` timestamps, `FIXED_LEN_BYTE_ARRAY` decimals/UUIDs, IEEE-754 Float16, and nested Dremel list/struct assembly.
  - Compression: `Uncompressed`, `Snappy`, `Gzip`, `Lz4Raw`, and `Zstd`.
  - Split-Block Bloom Filters (`SplitBlockBloomFilter`) with pure-Blood `xxh64` and Thrift Compact header encode/decode.
  - Writer options (`ParquetWriteOptions`): Parquet v1/v2 pages, custom `kv_metadata`, `field_ids`, `dictionary_size_limit`, `row_group_size_bytes`, GeoParquet 1.1/2.0 metadata & nested `bbox`, and Bloom filter generation.
- **CSV / TSV reader & writer** (`csv_reader.blood`)
  - Dialect sniffing, explicit schemas/types, `nullstr`, `comment`, `skip`, `quote`/`escape`, `dateformat`/`timestampformat`, UTF-8 BOM handling, reject tracking (`read_csv_bytes_with_rejects_full`), column projection, transparent Gzip/Zstd decompression, and configurable RFC 4180 writer (`write_csv_bytes`, `write_csv_bytes_with_options`).
- **JSON / NDJSON & JSON operations** (`json_reader.blood`, `json_ops.blood`)
  - Auto-detecting reader for NDJSON, JSON arrays of objects, and single JSON objects (`read_json_bytes`, `read_json_auto_bytes`, `read_json_bytes_with_options`) plus NDJSON writer (`write_ndjson_bytes`).
  - Full SQL/JSONPath helper suite: `json_valid`, `json_exists`, `json_type`, `json_keys`, `json_array_length`, `json_structure`, `json_extract_raw`, `json_extract_unquoted`, `json_pretty`, `json_merge_patch`, `json_deep_merge`, `json_normalize`, `json_strip_nulls`, `json_set`, `json_insert`, `json_replace`, `json_remove`, `json_array_elements`, `json_each_entries`, and builders.
- **Apache Arrow IPC streams** (`arrow_ipc.blood`)
  - Streaming IPC encoder/decoder (`write_arrow_ipc_stream`, `read_arrow_ipc_stream_strict`, `read_arrow_ipc_bytes`, `write_arrow_ipc_bytes`) with 8-byte alignment, `None` / `Lz4Frame` / `Zstd` body compression, 0-batch schema-only streams, and Flight SQL / custom field metadata helpers (`ArrowMetaField`, `write_arrow_schema_ipc_stream_with_meta`, `write_arrow_batches_stream`).

## Installation

Add `formats` to your Blood package (targets Blood `v0.0.21`):

```sh
blood pkg add --name formats --path pkg/formats github:adonm/blood-data@v0.1.0
```

Or add the dependency directly in `package.blood`:

```blood
deps: [
    Dep {
        name: "formats"
        source: .Git { url: "https://github.com/adonm/blood-data.git", tag: "v0.1.0", path: "pkg/formats" }
        caps: [.Clock, .Scheduler]
    }
]
```

## Usage

### Write and ranged-read Parquet with zone-map pruning

```blood
let schema = columnar.Schema.new([
    columnar.ColumnDef { name: "id", ty: .Int64 },
    columnar.ColumnDef { name: "name", ty: .Varchar },
])
let chunk = columnar.DataChunk.from_columns([
    columnar.ColumnVector.from_i64([1, 2, 3]),
    columnar.ColumnVector.from_str(["alpha", "beta", "gamma"]),
])
let pq_bytes = formats.write_parquet_bytes(schema, [move chunk], .Zstd, 2048)?

let mem = s3fifo.MemoryStoreHandle.new()
defer s3fifo.MemoryStoreHandle.release(move mem)
let _ = mem.put("mem://events/part-0.parquet", pq_bytes.view_of())

let oc = s3fifo.ObjectCache.new(s3fifo.CacheConfig.default())
defer s3fifo.ObjectCache.release(move oc)

provide {
    s3fifo.ObjectStore.Memory(move mem.inner.share()),
    std.sys.Clock.Fixed,
    std.tasks.PoolTasks,
} {
    let scan = formats.read_parquet_ranged(
        oc,
        "mem://events/part-0.parquet",
        [0, 1],
        [formats.RowGroupFilter { col_idx: 0, op: .Ge, rhs: .Int64(2) }],
    )?
    assert scan.chunks.len() == 1
}
```

### CSV, JSON/NDJSON, and Arrow IPC roundtrips

```blood
// CSV
let csv_bytes = formats.write_csv_bytes(schema, chunks.view_of(), ',')
let (csv_schema, csv_chunks) = formats.read_csv_bytes(csv_bytes.view_of(), formats.CsvOptions.default())?

// NDJSON + JSONPath ops
let ndjson = formats.write_ndjson_bytes(schema, chunks.view_of())
let (json_schema, json_chunks) = formats.read_json_bytes(ndjson.view_of())?
assert formats.json_extract_unquoted("{\"user\":{\"id\":42}}", "$.user.id") == .Some("42")

// Arrow IPC stream (Zstd compressed)
let ipc = formats.write_arrow_ipc_stream(schema, chunks.view_of(), .Zstd)?
let (arrow_schema, arrow_chunks) = formats.read_arrow_ipc_stream_strict(ipc.view_of())?
```

## Public API (`namespace formats`)

| Module | Key Symbols |
|---|---|
| **Errors (`error.blood`)** | `Error` (`Vfs`, `Parquet`, `Csv`, `Json`, `Arrow`, `Unsupported`), `Error.message` |
| **Parquet Reader (`parquet_ranged.blood`)** | `PhysicalType`, `ParquetCodec`, `ColumnStats`, `GeospatialStats`, `ColumnChunkMeta`, `RowGroupMeta`, `ParquetLeaf`, `ParquetSchemaNode`, `ParquetFooter`, `RowGroupFilter`, `ParquetScanResult`, `parse_parquet_footer_bytes`, `read_parquet_footer`, `row_group_may_match`, `read_parquet_ranged`, `decode_int96_timestamp_us`, `parquet_encoding_name` |
| **Parquet Writer (`parquet_writer.blood`)** | `ParquetWriteOptions`, `BboxStructSpec`, `ParquetGeoColumnSpec`, `ParquetSchemaElemOverride`, `write_parquet_bytes`, `write_parquet_bytes_with_options` |
| **Parquet Bloom (`parquet_bloom.blood`)** | `SplitBlockBloomFilter`, `SBBF_BLOCK_BYTES`, `SBBF_MAX_BYTES`, `xxh64`, `sbbf_optimal_bytes`, `encode_parquet_bloom_payload`, `decode_parquet_bloom_payload` |
| **CSV (`csv_reader.blood`)** | `CsvOptions`, `CsvWriteOptions`, `CsvRejectEntry`, `CsvScanMeta`, `parse_csv_sql_type`, `decompress_by_format_or_magic`, `compress_by_format`, `read_csv_bytes`, `read_csv_bytes_with_rejects`, `read_csv_bytes_with_rejects_full`, `write_csv_bytes`, `write_csv_bytes_with_options` |
| **JSON (`json_reader.blood`, `json_ops.blood`)** | `JsonReadOptions`, `read_json_bytes`, `read_json_auto_bytes`, `read_json_bytes_with_options`, `write_ndjson_bytes`, `json_valid`, `json_exists`, `json_type`, `json_keys`, `json_array_length`, `json_structure`, `json_extract_raw`, `json_extract_unquoted`, `json_pretty`, `json_merge_patch`, `json_deep_merge`, `json_normalize`, `json_strip_nulls`, `json_set`, `json_insert`, `json_replace`, `json_remove`, `json_array_elements`, `json_each_entries` |
| **Arrow IPC (`arrow_ipc.blood`)** | `ArrowIpcCodec`, `ArrowMetaEntry`, `ArrowMetaField`, `META_FLIGHT_SQL_*`, `write_arrow_ipc_stream`, `write_arrow_schema_ipc_stream`, `write_arrow_schema_ipc_stream_with_meta`, `write_arrow_batches_stream`, `read_arrow_ipc_stream_strict`, `read_arrow_ipc_bytes`, `write_arrow_ipc_bytes` |

## Development

```sh
blood pkg fetch
blood check --all-errors
blood lint formats
blood test
```

## License

Apache-2.0 — see [LICENSE](LICENSE).
