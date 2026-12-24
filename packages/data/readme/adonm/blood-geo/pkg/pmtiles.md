# blood-pmtiles (`pmtiles`)

Pure-[Blood](https://github.com/anomalyco/blood) (zero `unsafe`, zero FFI, zero C `libsqlite3`) **PMTiles v3** and **MBTiles 1.3** cloud-native map tile archive reader & writer with exact Hilbert tile addressing, range-cached cloud reads over [`blood-data`](https://github.com/adonm/blood-data) (`pkg/s3fifo`), and None / Gzip / Zstd compression.

## Features

- **Exact PMTiles v3 Hilbert curve addressing (`0..=26`)** — Protomaps spec-compliant `zxy_to_tile_id` / `tile_id_to_zxy` and `TileCoord` helpers with verified bijection across zoom levels `0..=26` plus MBTiles TMS Y-axis flipping (`tms_y`).
- **Ranged cloud reads via `s3fifo.ObjectCache`** — `inspect_ranged`, `read_metadata_ranged`, `get_tile_ranged`, and `get_coord_ranged` fetch only the 127-byte header, root/leaf directories, and target tile byte range (skipping >90% of archive bytes with zero full-file downloads).
- **In-memory PMTiles v3 reader (`PmTilesArchive`)** — zero-capability in-memory reader supporting single-root and multi-leaf directories, consecutive RLE entries, JSON metadata decoding, and None / Gzip / Zstd payloads.
- **Hilbert-clustered PMTiles v3 writer (`write_pmtiles_v3` / `PmTilesArchive.encode`)** — automatic Hilbert clustering, last-write-wins coordinate deduplication, consecutive RLE payload deduplication, configurable leaf directory splitting (`max_root_entries`), WGS84 bounding-box calculation, and independent `internal_compression` / `tile_compression` (`COMPRESSION_NONE`, `COMPRESSION_GZIP`, `COMPRESSION_ZSTD`).
- **Pure-Blood MBTiles 1.3 reader & writer (`MbTilesArchive`)** — built directly on Blood's `bsqlite` with zero C/C++ SQLite dependencies; supports reusable on-disk handles (`open`, `metadata`, `get_tile`, `get_coord`, `close`), direct file helpers (`write_file`, `read_metadata_file`, `get_tile_file`), and in-memory byte buffers via `std.sys.MemFs` (`encode_bytes`, `read_metadata_bytes`, `get_tile_bytes`) with automatic XYZ ↔ TMS `tile_row` conversion.
- **Fuzz-hardened codecs** — rejects truncated headers, bad magic/version, `u64` range overflows, directory varint allocation bombs, 10th-byte LEB128 overflows, trailing garbage, and out-of-bounds coordinates with typed `pmtiles.Error` values instead of trapping.

## Installation

Add `pmtiles` to your Blood package (targets Blood `v0.0.22`):

```sh
blood pkg add --name pmtiles --path pkg/pmtiles github:adonm/blood-geo@v0.3.0
```

Or add the dependency directly in `package.blood`:

```blood
deps: [
    Dep {
        name: "pmtiles"
        source: .Git { url: "https://github.com/adonm/blood-geo.git", tag: "v0.3.0", path: "pkg/pmtiles" }
        caps: [.Clock, .Fs, .Scheduler, .Stdio]
    }
]
```

## Usage

### Write and read a PMTiles v3 archive in memory

```blood
let tiles: Vec<pmtiles.Tile> = [
    pmtiles.Tile { z: 0u8, x: 0u32, y: 0u32, data: root_mvt },
    pmtiles.Tile { z: 10u8, x: 164u32, y: 357u32, data: seattle_mvt },
]
let meta = pmtiles.Metadata.from_pairs([("name", "world"), ("format", "pbf")])
let raw = pmtiles.write_pmtiles_v3(
    tiles.view_of(),
    meta.to_json(),
    pmtiles.WriteOptions.zstd(pmtiles.TILE_TYPE_MVT),
)?

let archive = pmtiles.PmTilesArchive.from_bytes(move raw)?
let json = archive.metadata_json()?
if archive.get_tile(10u8, 164u32, 357u32)? is .Some(tile_bytes) {
    // Decompressed MVT payload
}
```

### Ranged cloud reads via `s3fifo.ObjectCache` (zero full-file download)

```blood
let oc = s3fifo.ObjectCache.new(s3fifo.CacheConfig.default())
defer s3fifo.ObjectCache.release(move oc)

provide {
    object_store_layer,
    std.sys.Clock.Fixed,
    std.tasks.PoolTasks,
} {
    let header = pmtiles.inspect_ranged(oc, "s3://tiles/world.pmtiles")?
    let meta = pmtiles.read_metadata_ranged(oc, "s3://tiles/world.pmtiles")?
    if pmtiles.get_tile_ranged(oc, "s3://tiles/world.pmtiles", 8u8, 49u32, 99u32)? is .Some(tile) {
        // Fetched only header + root/leaf directory + single tile range
    }
}
```

### Read and write MBTiles 1.3 (on-disk or in-memory, pure Blood)

```blood
// Direct on-disk archive with reusable handle (zero C libsqlite3)
pmtiles.MbTilesArchive.write_file("world.mbtiles", tiles.view_of(), [
    ("name", "world"),
    ("format", "pbf"),
])?

let mb = pmtiles.MbTilesArchive.open("world.mbtiles")?
defer { pmtiles.MbTilesArchive.close(move mb) }
let mb_meta = mb.metadata()?
let tile = mb.get_tile(10, 164, 357)?

// In-memory MBTiles byte roundtrip via MemFs
let sqlite_bytes = pmtiles.MbTilesArchive.encode_bytes(tiles.view_of(), [("format", "pbf")])?
let mem_tile = pmtiles.MbTilesArchive.get_tile_bytes(sqlite_bytes.view_of(), 10, 164, 357)?
```

## Public API (`namespace pmtiles`)

| Area | Key Symbols |
|---|---|
| **Domain Types** | `TileCoord`, `Tile`, `Header`, `DirEntry`, `Metadata`, `WriteOptions`, `Error`, `Error.message` |
| **Constants** | `PMTILES_HEADER_SIZE`, `MAX_ZOOM`, `MAX_DECOMPRESSED_BYTES`, `COMPRESSION_*` (`UNKNOWN`/`NONE`/`GZIP`/`BROTLI`/`ZSTD`), `TILE_TYPE_*` (`UNKNOWN`/`MVT`/`PNG`/`JPEG`/`WEBP`/`AVIF`) |
| **Hilbert Addressing** | `zxy_to_tile_id`, `tile_id_to_zxy`, `TileCoord.new`, `TileCoord.is_valid`, `TileCoord.tile_id`, `TileCoord.from_tile_id`, `TileCoord.tms_y` |
| **Binary Codecs** | `parse_header`, `encode_header`, `decode_directory`, `encode_directory` |
| **PMTiles v3 (Memory & Writer)** | `PmTilesArchive` (`from_bytes`, `len`, `metadata_json`, `get_tile`, `get_coord`, `encode`), `write_pmtiles_v3` |
| **PMTiles v3 (Ranged Cloud)** | `inspect_ranged`, `read_metadata_ranged`, `get_tile_ranged`, `get_coord_ranged` |
| **MBTiles 1.3 (`bsqlite`)** | `MbTilesArchive` (`open`, `close`, `metadata`, `get_tile`, `get_coord`, `encode_bytes`, `read_metadata_bytes`, `get_tile_bytes`, `write_file`, `read_metadata_file`, `get_tile_file`) |

## Development

```sh
blood pkg fetch
blood check --all-errors
blood lint pmtiles
blood test
```

## License

Apache-2.0 — see [LICENSE](../../LICENSE).
