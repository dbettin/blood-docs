# blood-iceberg (`iceberg`)

Pure-[Blood](https://github.com/anomalyco/blood) (zero `unsafe`, zero FFI) **Apache Iceberg v2** table format reader & writer built on [`blood-s3fifo`](https://github.com/adonm/blood-s3fifo), [`blood-columnar`](https://github.com/adonm/blood-columnar), and [`blood-formats`](https://github.com/adonm/blood-formats), with pure-Blood **Apache Avro OCF** manifest codecs and **ZSTD/Snappy Parquet** support.

## Features

- **Apache Avro Object Container File (OCF) reader & writer** (`avro.blood`)
  - Reads real Spark / Trino / PyIceberg / DuckDB / AWS S3 Tables manifest-list and manifest files (`Obj\x01`, `null`, `deflate`, and `snappy` block codecs with sync-marker verification).
  - Writes spec-compliant Avro OCF files with custom Iceberg v2 header metadata (`build_avro_ocf`, `build_avro_ocf_with_meta`, `avro_write_zigzag`, `avro_write_bytes`, `avro_write_str`).
- **Apache Iceberg v1/v2 metadata & catalog resolution** (`metadata.blood`)
  - Zero-alloc `std.json.Cursor` parser (`parse_table_metadata_json`) for `vN.metadata.json` tables, schemas, and snapshot histories.
  - Resolves table roots via `metadata/version-hint.text` (with lexicographic `metadata/*.metadata.json` fallback) or explicit metadata URIs through `s3fifo.ObjectCache` (`load_table_metadata`).
- **Snapshot scanning, pruning, time travel & positional deletes** (`metadata.blood`)
  - Manifest-level lower/upper column bounds pruning (keyed by Iceberg `field_id`) and identity partition-value pruning **before** opening Parquet data objects.
  - Iceberg `field_id`-based schema evolution mapping (renamed, reordered, or newly added nullable columns).
  - Snapshot time travel (`snapshot_id_opt`), column projection, row-group zone-map pushdown, and v2 positional delete application (`content = 1`).
- **Apache Iceberg v2 snapshot & delete writer** (`metadata.blood`)
  - `append_iceberg_snapshot`: writes ZSTD-compressed Parquet data files, Avro OCF manifests with per-column bounds, Avro OCF manifest lists carrying forward prior manifests, `vN.metadata.json`, and `version-hint.text`.
  - `write_iceberg_position_deletes`: writes positional delete Parquet files (`file_path`, `pos`), delete manifests (`content = 1`), updated manifest lists, and metadata snapshots.

## Installation

Add `iceberg` to your Blood package (targets Blood `v0.0.21`):

```sh
blood pkg add --name iceberg --path pkg/iceberg github:adonm/blood-data@v0.1.0
```

Or add the dependency directly in `package.blood`:

```blood
deps: [
    Dep {
        name: "iceberg"
        source: .Git { url: "https://github.com/adonm/blood-data.git", tag: "v0.1.0", path: "pkg/iceberg" }
        caps: [.Clock, .Scheduler]
    }
]
```

## Usage

### Write snapshots, apply positional deletes, time travel, and prune by manifest bounds

```blood
let mem = s3fifo.MemoryStoreHandle.new()
defer s3fifo.MemoryStoreHandle.release(move mem)
let oc = s3fifo.ObjectCache.new(s3fifo.CacheConfig.default())
defer s3fifo.ObjectCache.release(move oc)

let schema = columnar.Schema.new([
    columnar.ColumnDef { name: "id", ty: .Int64 },
    columnar.ColumnDef { name: "val", ty: .Float64 },
])

let chunk1 = columnar.DataChunk.from_columns([
    columnar.ColumnVector.from_i64([1i64, 2i64, 3i64, 4i64]),
    columnar.ColumnVector.from_f64([10.0, 20.0, 30.0, 40.0]),
])
let chunk2 = columnar.DataChunk.from_columns([
    columnar.ColumnVector.from_i64([100i64, 101i64, 102i64]),
    columnar.ColumnVector.from_f64([1000.0, 1010.0, 1020.0]),
])

provide {
    s3fifo.ObjectStore.Memory(move mem.inner.share()),
    std.sys.Clock.Fixed,
    std.tasks.PoolTasks,
} {
    let s1 = iceberg.append_iceberg_snapshot(oc, "s3://lake/ice/orders", schema, [chunk1])?
    let s2 = iceberg.append_iceberg_snapshot(oc, "s3://lake/ice/orders", schema, [chunk2])?
    let _s3 = iceberg.write_iceberg_position_deletes(
        oc,
        "s3://lake/ice/orders",
        "s3://lake/ice/orders/data/part-$s1.parquet",
        [1u64, 3u64],
    )?

    // Latest snapshot applies positional deletes (4 + 3 - 2 = 5 rows)
    let cur = iceberg.scan_iceberg_table(oc, "s3://lake/ice/orders", .None, [], [])?
    assert cur.rows_deleted == 2

    // Time travel back to snapshot s1 (original 4 rows)
    let hist = iceberg.scan_iceberg_table(oc, "s3://lake/ice/orders", .Some(s1), [], [])?

    // Manifest-level bounds pruning skips s1's data file before opening Parquet
    let filters = [formats.RowGroupFilter { col_idx: 0, op: .Ge, value: .Int64(100) }]
    let pruned = iceberg.scan_iceberg_table(oc, "s3://lake/ice/orders", .Some(s2), [], filters.view_of())?
    assert pruned.data_files_total == 2 && pruned.data_files_pruned == 1
}
```

## Public API (`namespace iceberg`)

| Module | Key Symbols |
|---|---|
| **Avro OCF & Errors (`avro.blood`)** | `Error` (`Vfs`, `Format`, `Avro`, `Metadata`), `Error.message`, `AvroTypeId`, `AvroField`, `AvroType`, `AvroSchemaArena`, `AvroVal` (`.field`, `.as_str`, `.as_i64`, `.as_bytes`), `read_avro_ocf`, `avro_write_zigzag`, `avro_write_bytes`, `avro_write_str`, `build_avro_ocf`, `build_avro_ocf_with_meta` |
| **Iceberg Metadata, Scanner & Writer (`metadata.blood`)** | `Field`, `Snapshot`, `TableMetadata` (`.schema`), `ManifestFile`, `DataFileEntry`, `ScanResult`, `parse_table_metadata_json`, `load_table_metadata`, `scan_iceberg_table`, `append_iceberg_snapshot`, `write_iceberg_position_deletes` |

## Development

```sh
blood pkg fetch
blood check --all-errors
blood lint iceberg
blood test
```

## License

Apache-2.0 — see [LICENSE](LICENSE).
