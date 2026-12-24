# blood-delta (`delta`)

Pure-[Blood](https://github.com/anomalyco/blood) (zero `unsafe`, zero FFI) Delta Lake transaction log, checkpoint, and snapshot reader/writer built on [`blood-s3fifo`](https://github.com/adonm/blood-s3fifo), [`blood-columnar`](https://github.com/adonm/blood-columnar), and [`blood-formats`](https://github.com/adonm/blood-formats).

## Features

- **Transaction log replay (`load_delta_table`)**
  - Replays `_delta_log/00000000000000000000.json`..`N.json` NDJSON commits (`protocol`, `metaData`, `add`, `remove`, `commitInfo`).
  - Reads `_last_checkpoint` JSON and single- or multi-part `*.checkpoint.parquet` Parquet checkpoints, then replays subsequent JSON commits.
  - Supports time travel to any historical table version (`target_version: Option<u64>`) and tracks full commit history (`VersionInfo`).
- **Schema parsing (`parse_delta_schema_json`)**
  - Parses Delta Lake Spark `StructType` JSON schemas into `columnar.Schema`, with fallback inference from active Parquet files plus partition columns when `schemaString` is absent.
- **Pruned snapshot scans (`scan_delta_table`)**
  - File-level pruning before reading Parquet via exact `partition_values`, all-null `null_counts`, and `min_values`/`max_values` zone-map statistics.
  - Column projection, filter pushdown into ranged Parquet scans (`formats.read_parquet_ranged`), type casting for schema evolution, and automatic synthesis of missing partition columns.
- **Transactional commits (`write_delta_commit`)**
  - Writes ZSTD-compressed Parquet data files and commits sequential `_delta_log/*.json` versions with `commitInfo`, `protocol`, `metaData`, full JSON statistics (`numRecords`, `minValues`, `maxValues`, `nullCount`), and `Append` / `Overwrite` (`remove` tombstones) modes.

## Installation

Add `delta` to your Blood package (targets Blood `v0.0.21`):

```sh
blood pkg add --name delta --path pkg/delta github:adonm/blood-data@v0.1.0
```

Or add the dependency directly in `package.blood`:

```blood
deps: [
    Dep {
        name: "delta"
        source: .Git { url: "https://github.com/adonm/blood-data.git", tag: "v0.1.0", path: "pkg/delta" }
        caps: [.Clock, .Scheduler]
    }
]
```

## Usage

### Write, time-travel, and scan a Delta Lake table with stats pruning

```blood
let mem = s3fifo.MemoryStoreHandle.new()
defer s3fifo.MemoryStoreHandle.release(move mem)
let oc = s3fifo.ObjectCache.new(s3fifo.CacheConfig.default())
defer s3fifo.ObjectCache.release(move oc)

let schema = columnar.Schema.new([
    columnar.ColumnDef { name: "id", ty: .Int64 },
    columnar.ColumnDef { name: "city", ty: .Varchar },
])
let c0 = columnar.DataChunk.from_columns([
    columnar.ColumnVector.from_i64([1i64, 2i64]),
    columnar.ColumnVector.from_str(["seattle", "portland"]),
])
let c1 = columnar.DataChunk.from_columns([
    columnar.ColumnVector.from_i64([100i64, 101i64]),
    columnar.ColumnVector.from_str(["tokyo", "osaka"]),
])

provide {
    s3fifo.ObjectStore.Memory(move mem.inner.share()),
    std.sys.Clock.Fixed,
    std.tasks.PoolTasks,
} {
    let v0 = delta.write_delta_commit(oc, "s3://lake/sales", schema, [c0], false)?
    let v1 = delta.write_delta_commit(oc, "s3://lake/sales", schema, [c1], false)?
    assert v0 == 0 && v1 == 1

    // Prunes v0 before reading Parquet using min/max stats from `_delta_log`
    let filters: Vec<formats.RowGroupFilter> = [
        formats.RowGroupFilter { col_idx: 0, op: .Ge, value: .Int64(100) },
    ]
    let (out_schema, chunks, total_files, pruned_files) = delta.scan_delta_table(
        oc,
        "s3://lake/sales",
        .None,
        ["id", "city"],
        filters.view_of(),
    )?
    assert out_schema.len() == 2
    assert total_files == 2 && pruned_files == 1
    assert chunks.len() == 1 && chunks[0].row_count == 2
}
```

## Public API (`namespace delta`)

| Symbol | Kind | Description |
|---|---|---|
| `Error`, `Error.message` | `enum` / `fn` | Delta error variants (`Vfs`, `Format`, `Invalid`) |
| `AddFile` | `struct` | Active Parquet data file metadata, partition values, and column stats |
| `VersionInfo` | `struct` | Commit summary (`version`, `timestamp`, `operation`, `added_files`, `removed_files`) |
| `TableState` | `struct` | Reconstructed table metadata, protocol versions, active files, and history |
| `parse_delta_schema_json` | `fn` | Parse Delta Spark `StructType` JSON into `columnar.Schema` |
| `load_delta_table` | `fn` | Replay checkpoints and `_delta_log/*.json` up to latest or target version |
| `scan_delta_table` | `fn` | Scan a Delta table with partition/stats pruning, projection, and time travel |
| `write_delta_commit` | `fn` | Write a ZSTD Parquet file and commit the next Delta log version (`Append` / `Overwrite`) |

## Development

```sh
blood pkg fetch
blood check --all-errors
blood lint delta
blood test
```

## License

Apache-2.0 — see [LICENSE](LICENSE).
