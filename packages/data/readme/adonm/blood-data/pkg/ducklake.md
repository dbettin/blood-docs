# blood-ducklake (`ducklake`)

Pure-[Blood](https://github.com/anomalyco/blood) (zero `unsafe`, zero FFI) **DuckLake** lakehouse catalog format backed by `bsqlite` (SQLite ACID WAL) and [`blood-formats`](https://github.com/adonm/blood-formats) (ZSTD Parquet v2 with zone-map pruning), built on [`blood-columnar`](https://github.com/adonm/blood-columnar) and [`blood-s3fifo`](https://github.com/adonm/blood-s3fifo).

## Features

- **SQLite ACID WAL metadata catalog (`bsqlite`)**
  - Implements the official 8-table DuckLake relational schema: `ducklake_metadata`, `ducklake_snapshot`, `ducklake_schema`, `ducklake_table`, `ducklake_column`, `ducklake_data_file`, `ducklake_delete_file`, and `ducklake_file_column_statistics`.
  - Direct on-disk ACID WAL persistence (`CatalogState.open_or_init_sqlite_file`, `CatalogState.save_sqlite_file`, `CatalogState.load_sqlite_file`) with `PRAGMA journal_mode = WAL` and atomic `BEGIN ... COMMIT` transactions.
  - Self-contained in-memory SQLite 3 image roundtrips (`CatalogState.save_sqlite_bytes`, `CatalogState.load_sqlite_bytes`) via `std.sys.MemFs`, plus automatic SQLite/JSON format detection (`CatalogState.is_sqlite_bytes`, `CatalogState.decode_auto`) and URI helpers (`CatalogState.is_sqlite_uri`, `CatalogState.sqlite_path_from_uri`).
- **Portable JSON catalog codec**
  - Serverless `_ducklake_catalog.json` persistence (`encode_catalog_json`, `decode_catalog_json`, `open_or_create`, `persist_catalog`) over any `s3fifo.ObjectStore` + `s3fifo.ObjectCache`.
- **Snapshots, time travel, positional deletes, and file-level pruning**
  - Atomic snapshot evolution for multi-schema tables (`create_table`, `append_chunks`, `write_delete_file`).
  - Point-in-time table scans (`scan_table`) at the latest snapshot or any historical `version_opt`.
  - File-level column min/max statistics pruning (`FileColStat`) before touching `ObjectStore`, combined with Parquet row-group zone-map pruning and ranged reads through `formats.read_parquet_ranged` and S3-FIFO `ObjectCache`.
  - Parquet-backed positional delete files applied on read with deletion telemetry (`rows_deleted`).
- **Change Data Feed (CDF)**
  - `scan_table_changes` emits every inserted and deleted row across `(start_snap, end_snap]` with leading `(snapshot_id, rowid, change_type, ...)` metadata columns.

## Installation

Add `ducklake` to your Blood package (targets Blood `v0.0.21`):

```sh
blood pkg add --name ducklake --path pkg/ducklake github:adonm/blood-data@v0.1.0
```

Or add the dependency directly in `package.blood`:

```blood
deps: [
    Dep {
        name: "ducklake"
        source: .Git { url: "https://github.com/adonm/blood-data.git", tag: "v0.1.0", path: "pkg/ducklake" }
        caps: [.Clock, .Fs, .Stdio, .Scheduler]
    }
]
```

## Usage

### Create tables, append Parquet files, delete rows, prune, and time-travel

```blood
let mem = s3fifo.MemoryStoreHandle.new()
defer s3fifo.MemoryStoreHandle.release(move mem)
let oc = s3fifo.ObjectCache.new(s3fifo.CacheConfig.default())
defer s3fifo.ObjectCache.release(move oc)

let schema = columnar.Schema.new([
    columnar.ColumnDef { name: "site_id", ty: .Int64 },
    columnar.ColumnDef { name: "value", ty: .Float64 },
])
let ch1 = columnar.DataChunk.from_columns([
    columnar.ColumnVector.from_i64([1, 2, 3]),
    columnar.ColumnVector.from_f64([1.0, 2.0, 3.0]),
])
let ch2 = columnar.DataChunk.from_columns([
    columnar.ColumnVector.from_i64([100, 200]),
    columnar.ColumnVector.from_f64([10.0, 20.0]),
])

provide {
    s3fifo.ObjectStore.Memory(move mem.inner.share()),
    std.sys.Clock.Fixed,
    std.tasks.PoolTasks,
} {
    let lake = ducklake.open_or_create(oc, "lake", "ducklake:mem", "s3://lake/ducklake/")?
    let _ = ducklake.create_table(mut lake, oc, "events", schema)?
    let (snap1, fid1) = ducklake.append_chunks(mut lake, oc, "events", [move ch1])?
    let (snap2, _) = ducklake.append_chunks(mut lake, oc, "events", [move ch2])?
    let snap_del = ducklake.write_delete_file(mut lake, oc, "events", fid1, [1])?

    // Time travel to snapshot before the second insert & delete
    let hist = ducklake.scan_table(lake, oc, "events", .Some(snap1), [], [])?
    assert hist.snapshot_id == snap1

    // File-level stats pruning before opening Parquet
    let filters: Vec<formats.RowGroupFilter> = [
        formats.RowGroupFilter { col_idx: 0, op: .Ge, value: .Int64(100) },
    ]
    let pruned = ducklake.scan_table(lake, oc, "events", .Some(snap2), [], filters.view_of())?
    assert pruned.data_files_pruned == 1

    // Change Data Feed across (snap1, snap_del]
    let (_cdf_schema, _cdf_chunks) = ducklake.scan_table_changes(lake, oc, "events", snap1, snap_del)?
}
```

### Persist to an on-disk SQLite ACID WAL catalog

```blood
provide {
    std.sys.SystemFs,
    std.sys.Clock.Live,
} {
    let lake = ducklake.CatalogState.open_or_init_sqlite_file(
        "/tmp/warehouse.ducklake",
        "warehouse",
        "s3://bucket/warehouse/",
    )?
    // ... mutate catalog ...
    ducklake.CatalogState.save_sqlite_file(lake, "/tmp/warehouse.ducklake")?
    let reloaded = ducklake.CatalogState.load_sqlite_file("/tmp/warehouse.ducklake")?
    assert reloaded == lake
}
```

## Public API (`namespace ducklake`)

| Category | Key Symbols |
|---|---|
| **Errors** | `Error` (`Vfs`, `Format`, `Catalog`), `Error.message` |
| **Catalog Model** | `Snapshot`, `LakeColumn`, `LakeTable`, `LakeTable.schema`, `FileColStat`, `DataFile`, `DeleteFile`, `CatalogState`, `CatalogState.resolve_data_uri`, `CatalogState.manifest_uri`, `CatalogState.find_table`, `LakeScanResult` |
| **JSON Codec** | `encode_catalog_json`, `decode_catalog_json`, `CatalogState.decode_auto` |
| **SQLite ACID WAL** | `CatalogState.is_sqlite_bytes`, `CatalogState.is_sqlite_uri`, `CatalogState.sqlite_path_from_uri`, `CatalogState.is_sqlite_backed`, `CatalogState.save_sqlite_bytes`, `CatalogState.load_sqlite_bytes`, `CatalogState.open_or_init_sqlite_file`, `CatalogState.save_sqlite_file`, `CatalogState.load_sqlite_file` |
| **Lakehouse Ops** | `open_or_create`, `persist_catalog`, `create_table`, `append_chunks`, `write_delete_file`, `scan_table`, `scan_table_changes` |

## Development

```sh
blood pkg fetch
blood check --all-errors
blood lint ducklake
blood test
```

## License

Apache-2.0 — see [LICENSE](LICENSE).
