# blood-s3fifo (`s3fifo`)

Pure-[Blood](https://github.com/anomalyco/blood) (`caps: [.Clock, .Scheduler]`, zero runtime dependencies, zero FFI) **16-shard S3-FIFO** scan-resistant block cache, aligned range coalescer, singleflight deduplicator, and capability-typed `ObjectStore` VFS abstraction.

## Features

- **16-shard cache-line-padded S3-FIFO (`ShardedBlockCache` / `S3FifoShard`)** — Small (10% FIFO) + Main (90% FIFO with 2-bit saturating frequency counters) + bounded Ghost ring buffer using intrusive `Vec<Slot>` indexing (O(1) operations, zero pointer chasing, zero RC). Retains **100% of a hot working set vs. 0% for LRU** under 4x-capacity one-hit sequential scan pollution, with immutable `(uri_hash, etag_hash, block_idx)` block keys that eliminate stale reads without cross-worker invalidation.
- **Aligned range coalescer & adaptive readahead** — aligns arbitrary byte ranges to fixed chunks, merges adjacent/near-adjacent missing blocks (within `coalesce_gap_bytes`, capped at `max_coalesced_fetch`) into minimal Range GETs, runs multi-span batch reads in parallel via `std.tasks.par_map`, and ramps sequential readahead automatically.
- **Singleflight deduplication** — coalesces concurrent `HEAD` calls, whole-file fills, and range-span fills across worker threads via `std.sync.WaitFlag`.
- **TTL metadata, negative tombstones & auxiliary cache** — caches positive `HEAD` metadata (`metadata_ttl_ns`), negative `NotFound` tombstones (`negative_ttl_ns`), and immutable auxiliary artifacts (such as Parquet footers or decoded dictionaries) keyed by `(uri, etag, aux_tag)`.
- **Zero-extraction Archive Virtual Folders** — resolves `.zip` (Store cut-through, Deflate, Zstd method 93 + IEEE CRC32), `.tar` (USTAR, POSIX PAX `'x'`, GNU LongName `'L'`), and `.tar.zst`/`.tzst` (Seekable Zstd `0x8F92EAB1` frame-level random access with streaming fallback) directly over ranged reads without downloading whole archives.
- **Capability-typed `ObjectStore` VFS** — `pub shareable service ObjectStore` plus a deterministic in-memory `ObjectStore.Memory` layer (`MemoryStoreHandle`) with monotonic versioned ETags and exact origin I/O metrics for testing and benchmarks.
- **Exhaustive `verify.Model<S, A>` formal & PBT proof** — verified with Blood's `verify` package via exhaustive BFS state-space exploration (`Spec.explore`), full transition-graph conformance against `S3FifoShard` (`Spec.conform`), stateful simulation with `ReachTracker` invariants (including strict ghost-ring ↔ `ghost_set` bijection across ring wraparound), full `ObjectCache` stateful read/write/delete soundness, and randomized scan-pollution resistance checks.

## Installation

Add `s3fifo` to your Blood package (targets Blood `v0.0.21`):

```sh
blood pkg add --name s3fifo --path pkg/s3fifo github:adonm/blood-data@v0.1.0
```

Or add the dependency directly in `package.blood`:

```blood
deps: [Dep { name: "s3fifo", source: .Git { url: "https://github.com/adonm/blood-data.git", tag: "v0.1.0", path: "pkg/s3fifo" }, caps: [.Clock, .Scheduler] }]
```

## Usage

### Cached ranged object reads & batch coalescing with `ObjectCache`

```blood
let mem = s3fifo.MemoryStoreHandle.new()
defer s3fifo.MemoryStoreHandle.release(move mem)
let _ = mem.put("s3://lake/part-0.parquet", raw_bytes)

let cache = s3fifo.ObjectCache.new(s3fifo.CacheConfig.default())
defer s3fifo.ObjectCache.release(move cache)

provide {
    s3fifo.ObjectStore.Memory(move mem.inner.share()),
    std.sys.Clock.Fixed,
    std.tasks.PoolTasks,
} {
    // Aligned range read through 16-shard S3-FIFO
    let footer = cache.read_range(
        "s3://lake/part-0.parquet",
        s3fifo.ByteRange.new(offset, 4096),
    )?

    // Multi-column batch read coalesces nearby missing spans in parallel
    let cols = cache.read_ranges_batch("s3://lake/part-0.parquet", [
        s3fifo.ByteRange.new(0, 8192),
        s3fifo.ByteRange.new(65536, 4096),
    ])?

    // Transparent archive virtual folder cut-through read
    let slice = cache.read_range(
        "s3://lake/batch.zip/events/part-0.parquet",
        s3fifo.ByteRange.new(0, 1024),
    )?

    let stats = cache.stats()
}
```

### Direct 16-shard S3-FIFO block cache (`ShardedBlockCache`)

```blood
let cache = s3fifo.ShardedBlockCache.new(64 * 1024 * 1024, 262_144)
defer s3fifo.ShardedBlockCache.close(move cache)

let key = s3fifo.BlockKey {
    uri_hash: s3fifo.hash_str64("s3://bucket/data.bin")
    etag_hash: s3fifo.hash_str64("\"v1\"")
    block_idx: 0
}
cache.put(key, move block_bytes)
if cache.get(key) is .Some(hit) {
    // Served from scan-resistant S3-FIFO shard
}
```

## Public API (`namespace s3fifo`)

| Area | Key Symbols |
|---|---|
| **S3-FIFO Core** | `S3FifoShard`, `ShardedBlockCache`, `LruBlockCache`, `BlockKey`, `PutOutcome`, `BlockCacheStats`, `BLOCK_SHARDS`, `WHOLE_FILE_BLOCK`, `hash_str64` |
| **Object Cache** | `ObjectCache`, `CacheConfig`, `CacheStats`, `CacheCore`, `FetchSpan`, `aligned_blocks_for_range`, `block_byte_range`, `coalesce_missing_blocks`, `clip_block_bytes` |
| **ObjectStore VFS** | `ObjectStore` (`shareable service`), `ObjectStore.Memory`, `MemoryStoreHandle`, `MemoryStoreState`, `ByteRange`, `ObjectMeta`, `ObjectEntry`, `OriginMetrics`, `RecordedOp`, `Error` |
| **URI & Archives** | `Uri`, `Scheme`, `ArchiveKind`, `S3UrlConfig`, `ArchiveIndex`, `ArchiveMember`, `SeekFrame`, `ArchiveInput`, `build_zip_archive`, `build_tar_archive`, `build_seekable_zstd`, `parse_zip_index_from_tail`, `parse_seekable_zstd_table`, `parse_tar_header_ext` |

## Development

```sh
blood pkg fetch
blood check --all-errors
blood lint s3fifo
blood test
```

## License

Apache-2.0 — see [LICENSE](LICENSE).
