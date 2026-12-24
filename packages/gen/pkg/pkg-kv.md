---
title: kv
description: An embedded key-value store. 207 public items.
---

```sh
blood pkg add kv
```

This page has the README from [pkg/kv](https://github.com/anomalyco/blood/tree/v0.0.21/pkg/kv) at v0.0.21, then [every public item](#api). Its code samples are upstream's and weren't compiled for this site.

LSM key/value engine in pure Blood. One `KvDb` owns a directory: a checksummed WAL, memtable, immutable `B2SST01` tables with WiscKey blobs, and atomic `MANIFEST`/`CURRENT`. No C, no FFI, no `unsafe`. Package `caps: [.Fs]`; storage declares `needs { std.sys.Fs }`; tests use `.Env` and `.Fs`.

## Design

- **WAL-first writes.** Writers append `B2W2` frames (XXH64 default, BLAKE3 optional). `Async` skips sync; `Ordered` uses `fdatasync`/`F_BARRIERFSYNC`; `Stable` (default) uses `fsync`/`F_FULLFSYNC`. A full memtable flushes before the next WAL append: a failed flush rejects that write with nothing logged.
- **Tables and reads.** `B2SST01` tables use key-packed blocks, a 512-bit split-block Bloom filter, and a footer with XXH64 checksums and a 32-byte `BLAKE3` seal. Clock cache serves compressed blocks and `Pread`; uncompressed `Mapped`/`Mem` blocks parse in place. Per-block XXH64 success is cached and cleared on open: verified-once covers only `Mapped`/`Mem`; `Pread` checks every read.
- **Blobs and compaction.** Values ≥ `blob_threshold` (1 KiB default; `0` disables) become `BlobPtr`s in sealed `B2BLOB01` segments; `blob_gc` reclaims dead space. Compaction isolates post-flush `auto_compact` faults.
- **MVCC.** Trailers are `((~seq) << 8) | kind`, newest first. Compaction keeps versions newer than the oldest snapshot, the newest at or below it, and drops unreachable bottom tombstones.
- **Ordered scans.** `scan`/`scan_at`/`scan_prefix` return ascending `Entry`s; `from` inclusive, `to` exclusive, `.None` unbounded (`.Some(b"")` bounds the empty key). `scan_each`/`scan_prefix_each` stream borrowed `(key, value)` views to `([u8], [u8]) -> ()`, returning `ScanStats` (`rows`, `key + value` `bytes`) without `Vec<Entry>`. `scan_each_while`/`scan_prefix_each_while` take `([u8], [u8]) -> bool`, stop immediately on `false`, counting delivered rows including the final `false` row. Opening `MergeIter` seeks the first matching block of every intersecting SST before the first callback; stopping defers later SST cursor advances, blocks and blobs, and `_while` variants defer advancing the winning cursor until the callback returns `true`.
- **Crash safety.** `MANIFEST-<08x>`/`CURRENT` stage to exclusive `.tmp` files, `Stable`-sync, close, swap `CURRENT` with dir fsync; ambiguous `CURRENT` dir-sync fails closed. Flush opens the replacement `WalWriter` before committing `CURRENT` (pre-commit errors keep the old WAL). A failed commit durably removes staged `MANIFEST-<08x>`; failed removal/dir-sync makes it ambiguous and poisons later flush and maintenance. Open sweeps orphan manifests; `next_seq` never rewinds.
- **Torn tails versus damage.** A crash only cuts an append short or loses trailing 512-byte sectors (zeros to EOF), never flips bits or leaves an interior hole before non-zero bytes. WAL v3 marks every sector after the first with `0xa5`; replay cuts after the last whole frame if all sectors touching the written prefix are marked, sequence/length invariants hold, and EOF or trailing zeros cut the frame's final sector or tag. Any non-zero byte after a lost sector, bad checksum-valid header, or flipped bit in a written frame (zero-filled or not) fails `Corrupt` untouched. Cut tails save durably to `wal-<id>.log.torn-<seq>` then truncate in place; `Stats.wal_torn_bytes` reports it.
- **Close and failure.** `close` `Stable`-syncs unsynced `Async`/`Ordered` frames and propagates active WAL close errors after releasing tables, blobs and lock. A failed append truncates back and `Stable`-syncs before failing closed: confirmed rollback returns `Error.Io` (the write cannot reappear); failed rollback truncation/sync returns `Error.CommitUnknown`. A failed WAL append/roll, compaction or `blob_gc` commit sets `Error.Poisoned`; `is_poisoned` reports it and later writes refuse until reopen (`kv.internal.poison` forces it).
- **Repair and first open.** `repair_current(dir)` points a lost/damaged `CURRENT` at the newest `MANIFEST-<id>` whose tables/blobs verify and WAL would replay, renaming newer failures `.bad`; unreadable files fail `Io` setting nothing aside, version 0 never decodes, live handles yield `Locked`; `open` never guesses. Bootstrap commits empty `MANIFEST`/`CURRENT` (`wal_id == 0`) before the first `wal-<id>.log`. Without `CURRENT`, open removes only engine temps and at most one bootstrap manifest (`wal_id == 0`); any other engine artifact (WAL-named `MANIFEST-*`, `wal-*.log`, `*.sst`, `*.b2b`, `*.torn-<seq>`) is refused `Corrupt` untouched; user `notes.tmp` survives.

## Ownership and transactions

`KvDb` is linear. `open`/`open_with` take exclusive `LOCK` via `std.sys.Fs`; `open_mapped` validates metadata then maps that descriptor read-only, and `remap_tables` maps only held descriptors, clears verified bits and cache. Unconsumed handles fail compile time (`linear_not_consumed`); end paths with `close(move db)` or `close_quiet(move db)`.

`begin(move db)` returns linear `WriteTx`; `commit(move tx)` returns `TxOutcome` (`Committed`/`RolledBack`/`Failed`) with the handle; `rollback(move tx)` returns `KvDb`. `write_tx(move db, body)` takes `fn(mut WriteTx) -> Result<(), Error>` and returns `TxOutcome`; `with_tx { tx => ... }` borrows `mut db` and restores it on both paths: a body `.Err` rolls back cleanly without poisoning `db` and propagates the error; `.Ok` commits, pre-append validation and uncommitted-flush errors (such as `Exhausted`, or `Error.Poisoned` if already poisoned) leave a healthy handle unpoisoned, while an ambiguous flush/WAL-roll commit or a failed WAL append (`Io`/`CommitUnknown`) poisons `db`. `WriteTx` uses `WriteBatch` (max `0xffff_ffff` ops, `Exhausted`).

`snapshot(mut db)` returns linear `Snapshot`; `release_snapshot(mut db, move snap)` returns `std.Result<(), Snapshot>` (`.Ok(())`; foreign/closed `.Err(snap)` leaves pins untouched). `get_at`/`get_at_into`/`scan_at` borrow a `Snapshot` and fail `Error.Usage` without consuming it when the snapshot belongs to another (or closed) handle. `Snapshot.release_closed(move snap)` returns `.Ok(())` if its owner closed, else `.Err(snap)`.

## API

| item | meaning |
|---|---|
| `open`/`open_with`/`open_mapped`/`remap_tables`/`close`/`close_quiet` | lifecycle |
| `get`/`get_at`/`contains` | lookup |
| `put`/`delete`/`write_batch`/`write_batch_with`/`write_group` | writes |
| `begin`/`write_tx`/`with_tx`/`snapshot`/`release_snapshot` | transactions |
| `flush`/`compact`/`blob_gc` | maintenance |
| `scan`/`scan_at`/`scan_prefix`/`scan_each`/`scan_prefix_each`/`scan_each_while`/`scan_prefix_each_while` | scans |
| `repair_current`/`is_poisoned` | repair/state |
| `Error` | `Corrupt`, `Io`, `CommitUnknown`, `KeyOutOfOrder`, `KeyTooLarge`, `InvalidOption`, `Locked`, `Poisoned`, `Exhausted`, `NotFound`, `Usage` |

Limits: keys ≤ `MAX_KEY_LEN` (65,535 bytes), values ≤ `MAX_VAL_LEN` (`0xffff_ffff` − 128 KiB; oversized blocks fail `Exhausted`), sequences ≤ `MAX_SEQ` (2^56 − 1), one writer per directory, no range delete, savepoint or cross-handle transaction.

## Tests

```sh
blood test pkg/kv/
```

## API

Generated with `blood map` and `blood show` from blood 0.0.21. Parameters borrow unless the signature says `mut` or `move`.

| File | Items |
|---|---|
| [pkg/kv/blob.blood](#pkg-kv-blob-blood) | 7 |
| [pkg/kv/config.blood](#pkg-kv-config-blood) | 19 |
| [pkg/kv/db.blood](#pkg-kv-db-blood) | 42 |
| [pkg/kv/manifest.blood](#pkg-kv-manifest-blood) | 10 |
| [pkg/kv/memtable.blood](#pkg-kv-memtable-blood) | 20 |
| [pkg/kv/merge.blood](#pkg-kv-merge-blood) | 0 |
| [pkg/kv/sst.blood](#pkg-kv-sst-blood) | 8 |
| [pkg/kv/sst/builder.blood](#pkg-kv-sst-builder-blood) | 25 |
| [pkg/kv/sst/cache.blood](#pkg-kv-sst-cache-blood) | 0 |
| [pkg/kv/sst/iter.blood](#pkg-kv-sst-iter-blood) | 13 |
| [pkg/kv/tx.blood](#pkg-kv-tx-blood) | 12 |
| [pkg/kv/types.blood](#pkg-kv-types-blood) | 20 |
| [pkg/kv/wal.blood](#pkg-kv-wal-blood) | 31 |

## pkg/kv/blob.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="kv-BlobFileWriter"><a class="ref-name" href="#kv-BlobFileWriter">kv.BlobFileWriter</a></div>

```blood sig
pub struct BlobFileWriter { buf: std.bytes.Bytes, .. }
```

Streaming `B2BLOB01` writer holding a 2 MiB staging buffer and an incremental `BLAKE3` seal.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="kv-BlobFileWriter-abort"><a class="ref-name" href="#kv-BlobFileWriter-abort">kv.BlobFileWriter.abort</a></div>

```blood sig
pub fn BlobFileWriter.abort(move w: BlobFileWriter) needs { std.sys.Fs }
```

Closes and removes an unfinished `.tmp` blob file on any error path.

<div class="ref-item" id="kv-BlobFileWriter-add"><a class="ref-name" href="#kv-BlobFileWriter-add">kv.BlobFileWriter.add</a></div>

```blood sig
pub fn BlobFileWriter.add(mut w: BlobFileWriter, user_key: [u8], seq: u64, val: [u8]) -> BlobPtr needs { std.sys.Fs } fails { Error }
```

Streams one large value record and returns its compact 16-byte `BlobPtr`.

<div class="ref-item" id="kv-BlobFileWriter-byte_len"><a class="ref-name" href="#kv-BlobFileWriter-byte_len">kv.BlobFileWriter.byte_len</a></div>

```blood sig
pub fn BlobFileWriter.byte_len(w: BlobFileWriter) -> u64
```

<div class="ref-item" id="kv-BlobFileWriter-finish"><a class="ref-name" href="#kv-BlobFileWriter-finish">kv.BlobFileWriter.finish</a></div>

```blood sig
pub fn BlobFileWriter.finish(move w: BlobFileWriter) -> (BlobFileMeta, OpenBlob) needs { std.sys.Fs } fails { Error }
```

Seals and fsyncs (`SyncMode.Stable`) the blob, closes its descriptor, atomically renames the
`.tmp` over the target, dir-syncs, and opens the blob via `Pread`. Spends the writer: `finish`
is the one successful way a blob file is released. The descriptor is closed before the rename
(Windows cannot rename an open file, and the name only ever points at synced, released bytes);
a failure before the rename removes the `.tmp`, and one after it removes the target, which no
manifest names yet.

<div class="ref-item" id="kv-BlobFileWriter-is_empty"><a class="ref-name" href="#kv-BlobFileWriter-is_empty">kv.BlobFileWriter.is_empty</a></div>

```blood sig
pub fn BlobFileWriter.is_empty(w: BlobFileWriter) -> bool
```

<div class="ref-item" id="kv-BlobFileWriter-open"><a class="ref-name" href="#kv-BlobFileWriter-open">kv.BlobFileWriter.open</a></div>

```blood sig
pub fn BlobFileWriter.open(dir: str, file_id: u32) -> BlobFileWriter needs { std.sys.Fs } fails { Error }
```


## pkg/kv/config.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="kv-BlobFileMeta"><a class="ref-name" href="#kv-BlobFileMeta">kv.BlobFileMeta</a></div>

```blood sig
pub struct BlobFileMeta { id: u32, file_size: u64, record_count: u64, total_val_bytes: u64, seal: [u8; 32] }
```

<div class="ref-item" id="kv-Config"><a class="ref-name" href="#kv-Config">kv.Config</a></div>

```blood sig
pub struct Config { memtable_bytes: u64, blob_threshold: u64, blob_file_max_bytes: u64, l0_trigger: u32, l1_max_bytes: u64, level_ratio: u64, target_file_bytes: u64, block_size: u64, cold_block_size: u64, bits_per_key: u32, checksum: ChecksumKind, durability: Durability, verify_on_open: VerifyMode, block_cache_slots: u64, auto_compact: bool }
```

<div class="ref-item" id="kv-Entry"><a class="ref-name" href="#kv-Entry">kv.Entry</a></div>

```blood sig
pub struct Entry { key: std.Vec<u8>, value: std.Vec<u8> }
```

One live key/value entry returned by `scan` / `scan_prefix`.

<div class="ref-item" id="kv-OpenBlob"><a class="ref-name" href="#kv-OpenBlob">kv.OpenBlob</a></div>

```blood sig
pub struct OpenBlob { id: u32, seal: [u8; 32], .. }
```

<div class="ref-item" id="kv-OpenTable"><a class="ref-name" href="#kv-OpenTable">kv.OpenTable</a></div>

```blood sig
pub struct OpenTable { id: u32, meta: TableMeta, bit_off: u64, idx_prefixes: std.Vec<u64>, idx_pfx: std.bytes.Bytes, .. }
```

- `bit_off: u64`: Base bit of this table's blocks in `KvDb.verified` (`block idx` = `bit_off + idx`).
- `idx_prefixes: std.Vec<u64>`: Compact per-block index for `Mapped`/`Mem` tables (empty for `Pread`/empty tables): `[0..bc)` holds 8-byte fence-key prefixes past `idx_pfx`; when `len == 2 * bc`, `[bc..2*bc)` holds validated packed `(block_off << 24) | block_len` spans; when `len == 2 * bc + 128`, the final 128 words pack a 256-bucket `u32` fanout on the first byte past `idx_pfx`.

<div class="ref-item" id="kv-ScanStats"><a class="ref-name" href="#kv-ScanStats">kv.ScanStats</a></div>

```blood sig
pub struct ScanStats { rows: u64, bytes: u64 }
```

Row and total `key + value` byte counts returned by streaming scans and `scan_stats`.

<div class="ref-item" id="kv-SstFileMeta"><a class="ref-name" href="#kv-SstFileMeta">kv.SstFileMeta</a></div>

```blood sig
pub struct SstFileMeta { id: u32, level: u8, file_size: u64, entries: u64, min_seq: u64, max_seq: u64, min_key: std.Vec<u8>, max_key: std.Vec<u8>, seal: [u8; 32] }
```

<div class="ref-item" id="kv-Stats"><a class="ref-name" href="#kv-Stats">kv.Stats</a></div>

```blood sig
pub struct Stats { mem_bytes: u64, mem_entries: u64, next_seq: u64, flushed_seq: u64, wal_id: u32, level_counts: [u32; 5], level_bytes: [u64; 5], blob_files: u32, blob_bytes: u64, active_snapshots: u64, poisoned: bool, wal_torn_bytes: u64, auto_compact_faults: u64, last_auto_compact_fault: std.Option<Error> }
```

- `wal_torn_bytes: u64`: Bytes of torn WAL tail this handle's open cut off (0 after a clean shutdown).
- `auto_compact_faults: u64`: Count of isolated post-flush auto-compaction steps that failed on this handle.
- `last_auto_compact_fault: std.Option<Error>`: Most recent fault returned by an isolated post-flush auto-compaction step.

<p class="ref-kind">Enums</p>

<div class="ref-item" id="kv-Durability"><a class="ref-name" href="#kv-Durability">kv.Durability</a></div>

```blood sig
pub enum Durability { Async, Ordered, Stable }
```

WAL commit durability mode: `Async` (no sync), `Ordered` (`fdatasync` / `F_BARRIERFSYNC`),
or `Stable` (`fsync` / `F_FULLFSYNC`).

<p class="ref-kind">Constants</p>

<div class="ref-item" id="kv-DEFAULT_BLOB_FILE_MAX"><a class="ref-name" href="#kv-DEFAULT_BLOB_FILE_MAX">kv.DEFAULT_BLOB_FILE_MAX</a></div>

```blood sig
pub const DEFAULT_BLOB_FILE_MAX: u64
```

<div class="ref-item" id="kv-DEFAULT_BLOB_THRESHOLD"><a class="ref-name" href="#kv-DEFAULT_BLOB_THRESHOLD">kv.DEFAULT_BLOB_THRESHOLD</a></div>

```blood sig
pub const DEFAULT_BLOB_THRESHOLD: u64
```

<div class="ref-item" id="kv-DEFAULT_CACHE_SLOTS"><a class="ref-name" href="#kv-DEFAULT_CACHE_SLOTS">kv.DEFAULT_CACHE_SLOTS</a></div>

```blood sig
pub const DEFAULT_CACHE_SLOTS: u64
```

<div class="ref-item" id="kv-DEFAULT_COLD_BLOCK_SIZE"><a class="ref-name" href="#kv-DEFAULT_COLD_BLOCK_SIZE">kv.DEFAULT_COLD_BLOCK_SIZE</a></div>

```blood sig
pub const DEFAULT_COLD_BLOCK_SIZE: u64
```

<div class="ref-item" id="kv-DEFAULT_L0_TRIGGER"><a class="ref-name" href="#kv-DEFAULT_L0_TRIGGER">kv.DEFAULT_L0_TRIGGER</a></div>

```blood sig
pub const DEFAULT_L0_TRIGGER: u32
```

<div class="ref-item" id="kv-DEFAULT_L1_MAX_BYTES"><a class="ref-name" href="#kv-DEFAULT_L1_MAX_BYTES">kv.DEFAULT_L1_MAX_BYTES</a></div>

```blood sig
pub const DEFAULT_L1_MAX_BYTES: u64
```

<div class="ref-item" id="kv-DEFAULT_LEVEL_RATIO"><a class="ref-name" href="#kv-DEFAULT_LEVEL_RATIO">kv.DEFAULT_LEVEL_RATIO</a></div>

```blood sig
pub const DEFAULT_LEVEL_RATIO: u64
```

<div class="ref-item" id="kv-DEFAULT_MEMTABLE_BYTES"><a class="ref-name" href="#kv-DEFAULT_MEMTABLE_BYTES">kv.DEFAULT_MEMTABLE_BYTES</a></div>

```blood sig
pub const DEFAULT_MEMTABLE_BYTES: u64
```

<div class="ref-item" id="kv-DEFAULT_TARGET_FILE_BYTES"><a class="ref-name" href="#kv-DEFAULT_TARGET_FILE_BYTES">kv.DEFAULT_TARGET_FILE_BYTES</a></div>

```blood sig
pub const DEFAULT_TARGET_FILE_BYTES: u64
```

<p class="ref-kind">Functions</p>

<div class="ref-item" id="kv-internal-fs_refuse_symlink"><a class="ref-name" href="#kv-internal-fs_refuse_symlink">kv.internal.fs_refuse_symlink</a></div>

```blood sig
pub fn kv.internal.fs_refuse_symlink(path: str) needs { std.sys.Fs } fails { Error }
```

Refuses anything but a regular file or nothing at `path`, judged without following a final
link (`stat` answers for the entry itself): a symlink fails `Io`, a directory or other node
`Corrupt`, and a path that cannot be examined fails `Io` rather than passing unchecked.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="kv-Eq_for_Durability">std.Eq for kv.Durability</code> <code id="kv-Show_for_Durability">std.Show for kv.Durability</code></p>


## pkg/kv/db.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="kv-KvDb"><a class="ref-name" href="#kv-KvDb">kv.KvDb</a></div>

```blood sig
pub linear struct KvDb
```

Linear database handle: owns the exclusive `LOCK` as a linear `std.os.Fd` and every open
table and blob backing, so dropping a live `KvDb` without `close(move db)` (or
`close_quiet(move db)`) is rejected at compile time (`linear_not_consumed`).

A `mut` projection into a field (`db.tables.pop_linear()`, `db.wal.append_body(...)`) is a
borrow that keeps the handle whole; only `close` disassembles it.

<div class="ref-item" id="kv-Snapshot"><a class="ref-name" href="#kv-Snapshot">kv.Snapshot</a></div>

```blood sig
pub linear struct Snapshot
```

A pinned MVCC sequence. Only `KvDb.snapshot` makes one, and `db_token` names the handle
that did, so a snapshot can never release a pin it does not own.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="kv-internal-poison"><a class="ref-name" href="#kv-internal-poison">kv.internal.poison</a></div>

```blood sig
pub fn kv.internal.poison(mut db: KvDb)
```

<div class="ref-item" id="kv-KvDb-active_manifest_path"><a class="ref-name" href="#kv-KvDb-active_manifest_path">kv.KvDb.active_manifest_path</a></div>

```blood sig
pub fn KvDb.active_manifest_path(db: KvDb) -> str
```

<div class="ref-item" id="kv-KvDb-active_wal_path"><a class="ref-name" href="#kv-KvDb-active_wal_path">kv.KvDb.active_wal_path</a></div>

```blood sig
pub fn KvDb.active_wal_path(db: KvDb) -> str
```

<div class="ref-item" id="kv-KvDb-blob_gc"><a class="ref-name" href="#kv-KvDb-blob_gc">kv.KvDb.blob_gc</a></div>

```blood sig
pub fn KvDb.blob_gc(mut db: KvDb, min_dead_pct: u64) -> u64 needs { std.sys.Fs } fails { Error }
```

<div class="ref-item" id="kv-KvDb-close"><a class="ref-name" href="#kv-KvDb-close">kv.KvDb.close</a></div>

```blood sig
pub fn KvDb.close(move db: KvDb) needs { std.sys.Fs } fails { Error }
```

Makes every acknowledged write durable, closes the WAL, all mapped/pread table & blob handles,
and releases the exclusive `LOCK`. `Async` and `Ordered` writes get their `Stable` sync here,
so only a crash can lose them, never a clean shutdown, and any untruncated rejected WAL tail is
truncated and synced here before closing; a failed repair, sync, or active WAL close still
releases all tables, blobs, and the lock, and then reports the fault.

<div class="ref-item" id="kv-KvDb-close_quiet"><a class="ref-name" href="#kv-KvDb-close_quiet">kv.KvDb.close_quiet</a></div>

```blood sig
pub fn KvDb.close_quiet(move db: KvDb) needs { std.sys.Fs }
```

Closes `db`, discarding the result: the shape a `defer` takes, where a later `fail` would
otherwise hide why the close failed.

<div class="ref-item" id="kv-KvDb-compact"><a class="ref-name" href="#kv-KvDb-compact">kv.KvDb.compact</a></div>

```blood sig
pub fn KvDb.compact(mut db: KvDb) needs { std.sys.Fs } fails { Error }
```

<div class="ref-item" id="kv-KvDb-compact_step"><a class="ref-name" href="#kv-KvDb-compact_step">kv.KvDb.compact_step</a></div>

```blood sig
pub fn KvDb.compact_step(mut db: KvDb) -> bool needs { std.sys.Fs } fails { Error }
```

<div class="ref-item" id="kv-KvDb-compact_to_level"><a class="ref-name" href="#kv-KvDb-compact_to_level">kv.KvDb.compact_to_level</a></div>

```blood sig
pub fn KvDb.compact_to_level(mut db: KvDb, target_level: u8) needs { std.sys.Fs } fails { Error }
```

<div class="ref-item" id="kv-KvDb-contains"><a class="ref-name" href="#kv-KvDb-contains">kv.KvDb.contains</a></div>

```blood sig
pub fn KvDb.contains(mut db: KvDb, key: [u8]) -> bool needs { std.sys.Fs } fails { Error }
```

<div class="ref-item" id="kv-KvDb-count"><a class="ref-name" href="#kv-KvDb-count">kv.KvDb.count</a></div>

```blood sig
pub fn KvDb.count(db: KvDb) -> u64 needs { std.sys.Fs } fails { Error }
```

<div class="ref-item" id="kv-KvDb-delete"><a class="ref-name" href="#kv-KvDb-delete">kv.KvDb.delete</a></div>

```blood sig
pub fn KvDb.delete(mut db: KvDb, key: [u8]) needs { std.sys.Fs } fails { Error }
```

<div class="ref-item" id="kv-KvDb-flush"><a class="ref-name" href="#kv-KvDb-flush">kv.KvDb.flush</a></div>

```blood sig
pub fn KvDb.flush(mut db: KvDb) needs { std.sys.Fs } fails { Error }
```

Flushes `MemTable` to an `L0` `B2SST01` table (WiscKey-separating values `>= blob_threshold`),
writes and opens the replacement `WalWriter` before committing `MANIFEST`/`CURRENT`, and runs
opportunistic `auto_compact` with fault isolation once the flush is committed. An ambiguous
`CURRENT` swap or a failed durable cleanup of a staged newer manifest (`dirty == true`)
poisons the handle; pre-commit errors leave
`old_wal_id` and `db.mem` intact, and post-commit `auto_compact` errors never poison `db.wal`
or report a committed flush as failed.

<div class="ref-item" id="kv-KvDb-fsck"><a class="ref-name" href="#kv-KvDb-fsck">kv.KvDb.fsck</a></div>

```blood sig
pub fn KvDb.fsck(db: KvDb) needs { std.sys.Fs } fails { Error }
```

Full integrity check: verifies 32-byte `BLAKE3` seals on every SSTable and blob file.

<div class="ref-item" id="kv-KvDb-get"><a class="ref-name" href="#kv-KvDb-get">kv.KvDb.get</a></div>

```blood sig
pub fn KvDb.get(mut db: KvDb, key: [u8]) -> Option<Vec<u8>> needs { std.sys.Fs } fails { Error }
```

<div class="ref-item" id="kv-KvDb-get_at"><a class="ref-name" href="#kv-KvDb-get_at">kv.KvDb.get_at</a></div>

```blood sig
pub fn KvDb.get_at(mut db: KvDb, key: [u8], snap: Snapshot) -> Option<Vec<u8>> needs { std.sys.Fs } fails { Error }
```

Return an owned value using the handle's scratch buffers. As before, bypass the block
cache and verify the block on first touch, including on pread backings. A snapshot from
another handle fails with `Error.Usage` without consuming it.

<div class="ref-item" id="kv-KvDb-get_at_into"><a class="ref-name" href="#kv-KvDb-get_at_into">kv.KvDb.get_at_into</a></div>

```blood sig
pub fn KvDb.get_at_into(mut db: KvDb, key: [u8], snap: Snapshot, mut out: std.bytes.Bytes) -> bool needs { std.sys.Fs } fails { Error }
```

Zero-allocation warm point lookup at `snap` (reuses `db.scratch`, `db.cache`, and the table
handle's verified-block bits, so an already-confirmed block is never re-hashed). A snapshot
from another handle fails with `Error.Usage` without consuming it.

<div class="ref-item" id="kv-KvDb-get_into"><a class="ref-name" href="#kv-KvDb-get_into">kv.KvDb.get_into</a></div>

```blood sig
pub fn KvDb.get_into(mut db: KvDb, key: [u8], mut out: std.bytes.Bytes) -> bool needs { std.sys.Fs } fails { Error }
```

Zero-allocation warm point lookup at the latest committed sequence.

<div class="ref-item" id="kv-KvDb-is_poisoned"><a class="ref-name" href="#kv-KvDb-is_poisoned">kv.KvDb.is_poisoned</a></div>

```blood sig
pub fn KvDb.is_poisoned(db: KvDb) -> bool
```

<div class="ref-item" id="kv-KvDb-open"><a class="ref-name" href="#kv-KvDb-open">kv.KvDb.open</a></div>

```blood sig
pub fn KvDb.open(dir: str) -> KvDb needs { std.sys.Fs } fails { Error }
```

Opens or creates a database at `dir` with default `Config` using pure `std.sys.Fs` (works on host OS and `SimFs`).

<div class="ref-item" id="kv-KvDb-open_mapped"><a class="ref-name" href="#kv-KvDb-open_mapped">kv.KvDb.open_mapped</a></div>

```blood sig
pub fn KvDb.open_mapped(dir: str, config: Config) -> KvDb needs { std.sys.Fs } fails { Error }
```

Opens `dir` and maps all immutable SSTables and blob files via `std.sys.Fs.mmap_ro_fd`.

<div class="ref-item" id="kv-KvDb-open_with"><a class="ref-name" href="#kv-KvDb-open_with">kv.KvDb.open_with</a></div>

```blood sig
pub fn KvDb.open_with(dir: str, config: Config) -> KvDb needs { std.sys.Fs } fails { Error }
```

Opens or creates a database at `dir` with explicit `config` using pure `std.sys.Fs` (works on host OS and `SimFs`).

<div class="ref-item" id="kv-KvDb-put"><a class="ref-name" href="#kv-KvDb-put">kv.KvDb.put</a></div>

```blood sig
pub fn KvDb.put(mut db: KvDb, key: [u8], val: [u8]) needs { std.sys.Fs } fails { Error }
```

<div class="ref-item" id="kv-KvDb-release_snapshot"><a class="ref-name" href="#kv-KvDb-release_snapshot">kv.KvDb.release_snapshot</a></div>

```blood sig
pub fn KvDb.release_snapshot(mut db: KvDb, move snap: Snapshot) -> std.Result<(), Snapshot>
```

Releases `snap`'s pin and returns `.Ok(())`. If `snap` was created by another handle
(or a closed one), leaves this handle's pins untouched (its id comes from that handle's counter)
and returns `.Err(snap)` so the caller retains the linear handle instead of leaking its pin
while the owning handle remains open. Once an owning handle has closed, consume any remaining
snapshot with `Snapshot.release_closed`.

<div class="ref-item" id="kv-KvDb-remap_tables"><a class="ref-name" href="#kv-KvDb-remap_tables">kv.KvDb.remap_tables</a></div>

```blood sig
pub fn KvDb.remap_tables(mut db: KvDb) needs { std.sys.Fs } fails { Error }
```

<div class="ref-item" id="kv-KvDb-scan"><a class="ref-name" href="#kv-KvDb-scan">kv.KvDb.scan</a></div>

```blood sig
pub fn KvDb.scan(db: KvDb, from: Option<[u8]>, to: Option<[u8]>) -> Vec<Entry> needs { std.sys.Fs } fails { Error }
```

Merged live range scan in half-open `[from, to)` (`.None` is unbounded).

<div class="ref-item" id="kv-KvDb-scan_at"><a class="ref-name" href="#kv-KvDb-scan_at">kv.KvDb.scan_at</a></div>

```blood sig
pub fn KvDb.scan_at(db: KvDb, from: Option<[u8]>, to: Option<[u8]>, snap: Snapshot) -> Vec<Entry> needs { std.sys.Fs } fails { Error }
```

Merged live range scan in half-open `[from, to)` at `snap` (`.None` is unbounded). A snapshot
from another handle fails with `Error.Usage` without consuming it.

<div class="ref-item" id="kv-KvDb-scan_each"><a class="ref-name" href="#kv-KvDb-scan_each">kv.KvDb.scan_each</a></div>

```blood sig
pub fn KvDb.scan_each(db: KvDb, from: Option<[u8]>, to: Option<[u8]>, each: |[u8], [u8]| -> ()) -> ScanStats needs { std.sys.Fs } fails { Error }
```

Streams every live entry in half-open `[from, to)` (`.None` is unbounded) into `each` as borrowed `(key, value)` views.
Returns `ScanStats` (`rows` and total `key + value` `bytes`).

<div class="ref-item" id="kv-KvDb-scan_each_while"><a class="ref-name" href="#kv-KvDb-scan_each_while">kv.KvDb.scan_each_while</a></div>

```blood sig
pub fn KvDb.scan_each_while(db: KvDb, from: Option<[u8]>, to: Option<[u8]>, each: |[u8], [u8]| -> bool) -> ScanStats needs { std.sys.Fs } fails { Error }
```

Streams every live entry in half-open `[from, to)` (`.None` is unbounded) into `each` as borrowed
`(key, value)` views. Opening `MergeIter` seeks the first matching block of every SST intersecting
the scan range before the first callback (matching `pkg/kv/README.md`); stopping when `each`
returns `false` defers subsequent SST cursor advances, blocks, and blobs. Returns `ScanStats`
counting every row passed to `each`, including the final row where `each` returned `false`.

<div class="ref-item" id="kv-KvDb-scan_prefix"><a class="ref-name" href="#kv-KvDb-scan_prefix">kv.KvDb.scan_prefix</a></div>

```blood sig
pub fn KvDb.scan_prefix(db: KvDb, prefix: [u8]) -> Vec<Entry> needs { std.sys.Fs } fails { Error }
```

<div class="ref-item" id="kv-KvDb-scan_prefix_each"><a class="ref-name" href="#kv-KvDb-scan_prefix_each">kv.KvDb.scan_prefix_each</a></div>

```blood sig
pub fn KvDb.scan_prefix_each(db: KvDb, prefix: [u8], each: |[u8], [u8]| -> ()) -> ScanStats needs { std.sys.Fs } fails { Error }
```

Streams every live entry starting with `prefix` into `each` as borrowed `(key, value)` views:
no `Vec<Entry>` and no per-row allocation. Returns `ScanStats` (`rows` and total `key + value` `bytes`).

<div class="ref-item" id="kv-KvDb-scan_prefix_each_while"><a class="ref-name" href="#kv-KvDb-scan_prefix_each_while">kv.KvDb.scan_prefix_each_while</a></div>

```blood sig
pub fn KvDb.scan_prefix_each_while(db: KvDb, prefix: [u8], each: |[u8], [u8]| -> bool) -> ScanStats needs { std.sys.Fs } fails { Error }
```

Streams every live entry starting with `prefix` into `each` as borrowed `(key, value)` views.
Opening `MergeIter` seeks the first matching block of every SST intersecting the prefix range
before the first callback (matching `pkg/kv/README.md`); stopping when `each` returns `false`
defers subsequent SST cursor advances, blocks, and blobs. Returns `ScanStats` counting every row
passed to `each`, including the final row where `each` returned `false`.

<div class="ref-item" id="kv-KvDb-scan_stats"><a class="ref-name" href="#kv-KvDb-scan_stats">kv.KvDb.scan_stats</a></div>

```blood sig
pub fn KvDb.scan_stats(db: KvDb) -> ScanStats needs { std.sys.Fs } fails { Error }
```

Streaming full sequential scan returning `ScanStats` (live key count and total `key + value` bytes).

<div class="ref-item" id="kv-KvDb-snapshot"><a class="ref-name" href="#kv-KvDb-snapshot">kv.KvDb.snapshot</a></div>

```blood sig
pub fn KvDb.snapshot(mut db: KvDb) -> Snapshot
```

Registers a linear MVCC snapshot pinning `seq` until `release_snapshot(move snap)`.

<div class="ref-item" id="kv-KvDb-stats"><a class="ref-name" href="#kv-KvDb-stats">kv.KvDb.stats</a></div>

```blood sig
pub fn KvDb.stats(db: KvDb) -> Stats
```

<div class="ref-item" id="kv-KvDb-write_batch"><a class="ref-name" href="#kv-KvDb-write_batch">kv.KvDb.write_batch</a></div>

```blood sig
pub fn KvDb.write_batch(mut db: KvDb, batch: WriteBatch) needs { std.sys.Fs } fails { Error }
```

<div class="ref-item" id="kv-KvDb-write_batch_with"><a class="ref-name" href="#kv-KvDb-write_batch_with">kv.KvDb.write_batch_with</a></div>

```blood sig
pub fn KvDb.write_batch_with(mut db: KvDb, batch: WriteBatch, dur: Durability) needs { std.sys.Fs } fails { Error }
```

<div class="ref-item" id="kv-KvDb-write_group"><a class="ref-name" href="#kv-KvDb-write_group">kv.KvDb.write_group</a></div>

```blood sig
pub fn KvDb.write_group(mut db: KvDb, batches: [WriteBatch], dur: Durability) needs { std.sys.Fs } fails { Error }
```

Group-commits multiple `WriteBatch`es as a single WAL frame and single sync.

<div class="ref-item" id="kv-Snapshot-release_closed"><a class="ref-name" href="#kv-Snapshot-release_closed">kv.Snapshot.release_closed</a></div>

```blood sig
pub fn Snapshot.release_closed(move snap: Snapshot) -> std.Result<(), Snapshot>
```

Consumes `snap` when its owning `KvDb` has already been closed, returning `.Ok(())`.
While the owning handle is still open, returns `.Err(snap)` unchanged so a live MVCC pin
can only be released through `KvDb.release_snapshot`.

<div class="ref-item" id="kv-Snapshot-seq"><a class="ref-name" href="#kv-Snapshot-seq">kv.Snapshot.seq</a></div>

```blood sig
pub fn Snapshot.seq(snap: Snapshot) -> u64
```


## pkg/kv/manifest.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="kv-ManifestState"><a class="ref-name" href="#kv-ManifestState">kv.ManifestState</a></div>

```blood sig
pub struct ManifestState { version_id: u32, next_seq: u64, flushed_seq: u64, wal_id: u32, next_file_id: u32, levels: std.Vec<std.Vec<SstFileMeta>>, blobs: std.Vec<BlobFileMeta> }
```

<p class="ref-kind">Functions</p>

<div class="ref-item" id="kv-internal-encode_manifest"><a class="ref-name" href="#kv-internal-encode_manifest">kv.internal.encode_manifest</a></div>

```blood sig
pub fn kv.internal.encode_manifest(st: ManifestState) -> Vec<u8>
```

<div class="ref-item" id="kv-internal-manifest_load"><a class="ref-name" href="#kv-internal-manifest_load">kv.internal.manifest_load</a></div>

```blood sig
pub fn kv.internal.manifest_load(dir: str) -> Option<ManifestState> needs { std.sys.Fs } fails { Error }
```

Loads `CURRENT` and its sealed `MANIFEST-<id>`. When `CURRENT` is absent, removes only engine
temp files and answers `None`, refusing `open` with `Error.Corrupt` if any committed
`MANIFEST-*`, `*.sst`, `*.b2b`, `*.wal`/`*.log`, or `.torn-*` artifact is present.

<div class="ref-item" id="kv-ManifestState-alloc_id"><a class="ref-name" href="#kv-ManifestState-alloc_id">kv.ManifestState.alloc_id</a></div>

```blood sig
pub fn ManifestState.alloc_id(mut st: ManifestState) -> u32 fails { Error }
```

<div class="ref-item" id="kv-ManifestState-bootstrap"><a class="ref-name" href="#kv-ManifestState-bootstrap">kv.ManifestState.bootstrap</a></div>

```blood sig
pub fn ManifestState.bootstrap() -> ManifestState
```

Pre-bootstrap state committed as the initial empty `MANIFEST`/`CURRENT` before creating the
first active WAL segment (`wal_id == 0` until the segment is created, opened, and committed).

<div class="ref-item" id="kv-ManifestState-empty"><a class="ref-name" href="#kv-ManifestState-empty">kv.ManifestState.empty</a></div>

```blood sig
pub fn ManifestState.empty() -> ManifestState
```

<div class="ref-item" id="kv-ManifestState-has_blob"><a class="ref-name" href="#kv-ManifestState-has_blob">kv.ManifestState.has_blob</a></div>

```blood sig
pub fn ManifestState.has_blob(st: ManifestState, id: u32) -> bool
```

<div class="ref-item" id="kv-ManifestState-has_sst"><a class="ref-name" href="#kv-ManifestState-has_sst">kv.ManifestState.has_sst</a></div>

```blood sig
pub fn ManifestState.has_sst(st: ManifestState, id: u32) -> bool
```

<div class="ref-item" id="kv-ManifestState-total_sst_count"><a class="ref-name" href="#kv-ManifestState-total_sst_count">kv.ManifestState.total_sst_count</a></div>

```blood sig
pub fn ManifestState.total_sst_count(st: ManifestState) -> u64
```

<div class="ref-item" id="kv-repair_current"><a class="ref-name" href="#kv-repair_current">kv.repair_current</a></div>

```blood sig
pub fn repair_current(dir: str) -> u32 needs { std.sys.Fs } fails { Error }
```

Durably points `CURRENT` at the newest `MANIFEST-<id>` in `dir` that `repair_verifies`, then
atomically hard-links every newer manifest that did not to a non-colliding
`MANIFEST-<id>.bad` (or `.bad.<n>`) name, unlinks the original, syncs `dir` (including on
partial quarantine failure once any link succeeded), and returns the adopted id. This is the
operator's answer to a lost or damaged `CURRENT`; `open` itself never guesses. Writes only an
unreadable newer state held are not recovered, and the next `open` sweeps the table and blob
files only that state named: copy the directory first if they matter. Fails `Corrupt` when no
manifest qualifies, `Io` (leaving manifests untouched) when a file cannot be read or `CURRENT`
cannot be published, and `Locked` while a handle holds `dir`.


## pkg/kv/memtable.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="kv-MemIter"><a class="ref-name" href="#kv-MemIter">kv.MemIter</a></div>

```blood sig
pub struct MemIter
```

<div class="ref-item" id="kv-MemTable"><a class="ref-name" href="#kv-MemTable">kv.MemTable</a></div>

```blood sig
pub struct MemTable
```

<p class="ref-kind">Functions</p>

<div class="ref-item" id="kv-MemIter-kind"><a class="ref-name" href="#kv-MemIter-kind">kv.MemIter.kind</a></div>

```blood sig
pub fn MemIter.kind(it: MemIter) -> ValueKind
```

<div class="ref-item" id="kv-MemIter-new"><a class="ref-name" href="#kv-MemIter-new">kv.MemIter.new</a></div>

```blood sig
pub fn MemIter.new() -> MemIter
```

<div class="ref-item" id="kv-MemIter-next"><a class="ref-name" href="#kv-MemIter-next">kv.MemIter.next</a></div>

```blood sig
pub fn MemIter.next(mut it: MemIter, m: MemTable) fails { Error }
```

<div class="ref-item" id="kv-MemIter-prefix_be"><a class="ref-name" href="#kv-MemIter-prefix_be">kv.MemIter.prefix_be</a></div>

```blood sig
pub fn MemIter.prefix_be(it: MemIter) -> u64
```

<div class="ref-item" id="kv-MemIter-seek"><a class="ref-name" href="#kv-MemIter-seek">kv.MemIter.seek</a></div>

```blood sig
pub fn MemIter.seek(mut it: MemIter, m: MemTable, target: [u8]) fails { Error }
```

<div class="ref-item" id="kv-MemIter-seek_first"><a class="ref-name" href="#kv-MemIter-seek_first">kv.MemIter.seek_first</a></div>

```blood sig
pub fn MemIter.seek_first(mut it: MemIter, m: MemTable) fails { Error }
```

<div class="ref-item" id="kv-MemIter-seq"><a class="ref-name" href="#kv-MemIter-seq">kv.MemIter.seq</a></div>

```blood sig
pub fn MemIter.seq(it: MemIter) -> u64
```

<div class="ref-item" id="kv-MemIter-valid"><a class="ref-name" href="#kv-MemIter-valid">kv.MemIter.valid</a></div>

```blood sig
pub fn MemIter.valid(it: MemIter) -> bool
```

<div class="ref-item" id="kv-MemTable-byte_size"><a class="ref-name" href="#kv-MemTable-byte_size">kv.MemTable.byte_size</a></div>

```blood sig
pub fn MemTable.byte_size(m: MemTable) -> u64
```

<div class="ref-item" id="kv-MemTable-clear"><a class="ref-name" href="#kv-MemTable-clear">kv.MemTable.clear</a></div>

```blood sig
pub fn MemTable.clear(mut m: MemTable)
```

Resets all 4 shards while retaining the record arena and page buffers for warm reuse.

<div class="ref-item" id="kv-MemTable-entry_count"><a class="ref-name" href="#kv-MemTable-entry_count">kv.MemTable.entry_count</a></div>

```blood sig
pub fn MemTable.entry_count(m: MemTable) -> u64
```

<div class="ref-item" id="kv-MemTable-get_into"><a class="ref-name" href="#kv-MemTable-get_into">kv.MemTable.get_into</a></div>

```blood sig
pub fn MemTable.get_into(m: MemTable, user_key: [u8], snap_seq: u64, mut out: std.bytes.Bytes) -> LookupHit fails { Error }
```

Zero-allocation point lookup in the MemTable at snap_seq.

<div class="ref-item" id="kv-MemTable-is_empty"><a class="ref-name" href="#kv-MemTable-is_empty">kv.MemTable.is_empty</a></div>

```blood sig
pub fn MemTable.is_empty(m: MemTable) -> bool
```

<div class="ref-item" id="kv-MemTable-iter_key"><a class="ref-name" href="#kv-MemTable-iter_key">kv.MemTable.iter_key</a></div>

```blood sig
pub fn MemTable.iter_key(m: MemTable, it: MemIter) -> [u8]
```

Borrow the picked record from the same unmodified table passed to seek/next.
The iterator owns only offsets, so flushing a large value needs no intermediate copy.

<div class="ref-item" id="kv-MemTable-iter_val"><a class="ref-name" href="#kv-MemTable-iter_val">kv.MemTable.iter_val</a></div>

```blood sig
pub fn MemTable.iter_val(m: MemTable, it: MemIter) -> [u8]
```

<div class="ref-item" id="kv-MemTable-new"><a class="ref-name" href="#kv-MemTable-new">kv.MemTable.new</a></div>

```blood sig
pub fn MemTable.new() -> MemTable
```

<div class="ref-item" id="kv-MemTable-put"><a class="ref-name" href="#kv-MemTable-put">kv.MemTable.put</a></div>

```blood sig
pub fn MemTable.put(mut m: MemTable, user_key: [u8], seq: u64, kind: ValueKind, val: [u8]) requires seq <= MAX_SEQ
```

Insert the record once, then index it by offset in its hash shard.

<div class="ref-item" id="kv-MemTable-with_capacity"><a class="ref-name" href="#kv-MemTable-with_capacity">kv.MemTable.with_capacity</a></div>

```blood sig
pub fn MemTable.with_capacity(cap: u64) -> MemTable
```

The shards share one append-only record arena in bounded chunks. Growing it never
copies earlier values or doubles a mostly full memtable for one last batch.


## pkg/kv/merge.blood

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="kv-Eq_for_ScanBounds">std.Eq for kv.ScanBounds</code> <code id="kv-Eq_for_StepOutcome">std.Eq for kv.StepOutcome</code></p>


## pkg/kv/sst.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="kv-SstReader"><a class="ref-name" href="#kv-SstReader">kv.SstReader</a></div>

```blood sig
pub linear struct SstReader
```

<p class="ref-kind">Functions</p>

<div class="ref-item" id="kv-SstReader-close"><a class="ref-name" href="#kv-SstReader-close">kv.SstReader.close</a></div>

```blood sig
pub fn SstReader.close(move r: SstReader) needs { std.sys.Fs } fails { Error }
```

<div class="ref-item" id="kv-SstReader-get_into"><a class="ref-name" href="#kv-SstReader-get_into">kv.SstReader.get_into</a></div>

```blood sig
pub fn SstReader.get_into(r: SstReader, key: [u8], snap_seq: u64, mut scratch: std.bytes.Bytes, mut out: std.bytes.Bytes) -> LookupHit needs { std.sys.Fs } fails { Error }
```

Point lookup at `snap_seq`. Zero per-lookup heap allocations when `scratch` & `out` are warm.

<div class="ref-item" id="kv-SstReader-meta"><a class="ref-name" href="#kv-SstReader-meta">kv.SstReader.meta</a></div>

```blood sig
pub fn SstReader.meta(r: SstReader) -> TableMeta
```

<div class="ref-item" id="kv-SstReader-open_mapped"><a class="ref-name" href="#kv-SstReader-open_mapped">kv.SstReader.open_mapped</a></div>

```blood sig
pub fn SstReader.open_mapped(path: str, verify: VerifyMode) -> SstReader needs { std.sys.Fs } fails { Error }
```

Maps `path` read-only via `std.sys.Fs.mmap_ro_fd` (descriptor map under `SystemFs`, e.g. `PROT_READ | MAP_PRIVATE` on POSIX, or an owned snapshot under `MemFs`/`SimFs`; fd closed on open).

<div class="ref-item" id="kv-SstReader-open_mem"><a class="ref-name" href="#kv-SstReader-open_mem">kv.SstReader.open_mem</a></div>

```blood sig
pub fn SstReader.open_mem(move bytes: Vec<u8>, verify: VerifyMode) -> SstReader fails { Error }
```

<div class="ref-item" id="kv-SstReader-open_pread"><a class="ref-name" href="#kv-SstReader-open_pread">kv.SstReader.open_pread</a></div>

```blood sig
pub fn SstReader.open_pread(path: str, verify: VerifyMode) -> SstReader needs { std.sys.Fs } fails { Error }
```

<div class="ref-item" id="kv-SstReader-verify_file"><a class="ref-name" href="#kv-SstReader-verify_file">kv.SstReader.verify_file</a></div>

```blood sig
pub fn SstReader.verify_file(r: SstReader) needs { std.sys.Fs } fails { Error }
```


## pkg/kv/sst/builder.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="kv-BuiltSst"><a class="ref-name" href="#kv-BuiltSst">kv.BuiltSst</a></div>

```blood sig
pub struct BuiltSst { meta: TableMeta, entries: u64, min_seq: u64, max_seq: u64, min_key: std.Vec<u8>, max_key: std.Vec<u8>, seal: [u8; 32], .. }
```

<div class="ref-item" id="kv-SstBuilder"><a class="ref-name" href="#kv-SstBuilder">kv.SstBuilder</a></div>

```blood sig
pub struct SstBuilder
```

<div class="ref-item" id="kv-SstSink"><a class="ref-name" href="#kv-SstSink">kv.SstSink</a></div>

```blood sig
pub struct SstSink
```

The one SST file a flush, compaction or blob GC streams into: `slot` holds zero or one open
`SstStream`, and its `mut` methods reach the stream through an index, so a rollover or a
failure closes the descriptor without ever laundering it.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="kv-BuiltSst-into_memory_bytes"><a class="ref-name" href="#kv-BuiltSst-into_memory_bytes">kv.BuiltSst.into_memory_bytes</a></div>

```blood sig
pub fn BuiltSst.into_memory_bytes(move b: BuiltSst) -> Option<Vec<u8>>
```

The table's bytes when it was built in memory; a streamed table's bytes are already on disk,
so this answers `.None` and leaves its already-written `.tmp` file untouched.

<div class="ref-item" id="kv-SstBuilder-add"><a class="ref-name" href="#kv-SstBuilder-add">kv.SstBuilder.add</a></div>

```blood sig
pub fn SstBuilder.add(mut b: SstBuilder, user_key: [u8], seq: u64, kind: ValueKind, val: [u8]) fails { Error }
```

Appends one sorted internal entry `(user_key, seq, kind, val)`.
Requires `user_key` non-decreasing and strictly decreasing `seq` for equal `user_key`s.
Every `u32` the table records (a block frame's length, a fence offset, the block count) is
checked here, before the entry goes in: a table that cannot hold it fails `Exhausted` instead
of sealing a wrapped length under a valid seal.

<div class="ref-item" id="kv-SstBuilder-entries"><a class="ref-name" href="#kv-SstBuilder-entries">kv.SstBuilder.entries</a></div>

```blood sig
pub fn SstBuilder.entries(b: SstBuilder) -> u64
```

<div class="ref-item" id="kv-SstBuilder-estimated_file_bytes"><a class="ref-name" href="#kv-SstBuilder-estimated_file_bytes">kv.SstBuilder.estimated_file_bytes</a></div>

```blood sig
pub fn SstBuilder.estimated_file_bytes(b: SstBuilder) -> u64
```

Absolute bytes the table will occupy when finished, including what already left memory.

<div class="ref-item" id="kv-SstBuilder-finish_built"><a class="ref-name" href="#kv-SstBuilder-finish_built">kv.SstBuilder.finish_built</a></div>

```blood sig
pub fn SstBuilder.finish_built(move b: SstBuilder) -> BuiltSst
```

Finalizes the `B2SST01` table with its key bounds, `TableMeta`, and 32-byte domain `BLAKE3` seal.

<div class="ref-item" id="kv-SstBuilder-finish_vec"><a class="ref-name" href="#kv-SstBuilder-finish_vec">kv.SstBuilder.finish_vec</a></div>

```blood sig
pub fn SstBuilder.finish_vec(move b: SstBuilder) -> Vec<u8>
```

Finalizes the `B2SST01` table into an owned `Vec<u8>` sealed with a 32-byte domain `BLAKE3` seal.

<div class="ref-item" id="kv-SstBuilder-flushed_bytes"><a class="ref-name" href="#kv-SstBuilder-flushed_bytes">kv.SstBuilder.flushed_bytes</a></div>

```blood sig
pub fn SstBuilder.flushed_bytes(b: SstBuilder) -> u64
```

Bytes already handed to a file sink (zero in memory mode).

<div class="ref-item" id="kv-SstBuilder-has_duplicates"><a class="ref-name" href="#kv-SstBuilder-has_duplicates">kv.SstBuilder.has_duplicates</a></div>

```blood sig
pub fn SstBuilder.has_duplicates(b: SstBuilder) -> bool
```

<div class="ref-item" id="kv-SstBuilder-new"><a class="ref-name" href="#kv-SstBuilder-new">kv.SstBuilder.new</a></div>

```blood sig
pub fn SstBuilder.new(options: SstOptions) -> SstBuilder fails { Error }
```

<div class="ref-item" id="kv-SstBuilder-out_view"><a class="ref-name" href="#kv-SstBuilder-out_view">kv.SstBuilder.out_view</a></div>

```blood sig
pub fn SstBuilder.out_view(b: SstBuilder) -> [u8]
```

<div class="ref-item" id="kv-SstBuilder-ready"><a class="ref-name" href="#kv-SstBuilder-ready">kv.SstBuilder.ready</a></div>

```blood sig
pub fn SstBuilder.ready(b: SstBuilder) -> bool
```

Whether streaming mode should hand `out` to its file now.

<div class="ref-item" id="kv-SstBuilder-with_capacity"><a class="ref-name" href="#kv-SstBuilder-with_capacity">kv.SstBuilder.with_capacity</a></div>

```blood sig
pub fn SstBuilder.with_capacity(options: SstOptions, est_bytes: u64, est_keys: u64) -> SstBuilder fails { Error }
```

<div class="ref-item" id="kv-SstSink-add"><a class="ref-name" href="#kv-SstSink-add">kv.SstSink.add</a></div>

```blood sig
pub fn SstSink.add(mut s: SstSink, user_key: [u8], seq: u64, kind: ValueKind, val: [u8]) needs { std.sys.Fs } fails { Error }
```

Streams one sorted internal entry into the open table.

<div class="ref-item" id="kv-SstSink-close"><a class="ref-name" href="#kv-SstSink-close">kv.SstSink.close</a></div>

```blood sig
pub fn SstSink.close(move s: SstSink) needs { std.sys.Fs }
```

Spends the sink, aborting a stream that is still open (an error path or an unfinished run).

<div class="ref-item" id="kv-SstSink-entries"><a class="ref-name" href="#kv-SstSink-entries">kv.SstSink.entries</a></div>

```blood sig
pub fn SstSink.entries(s: SstSink) -> u64
```

<div class="ref-item" id="kv-SstSink-estimated_file_bytes"><a class="ref-name" href="#kv-SstSink-estimated_file_bytes">kv.SstSink.estimated_file_bytes</a></div>

```blood sig
pub fn SstSink.estimated_file_bytes(s: SstSink) -> u64
```

<div class="ref-item" id="kv-SstSink-flushed_bytes"><a class="ref-name" href="#kv-SstSink-flushed_bytes">kv.SstSink.flushed_bytes</a></div>

```blood sig
pub fn SstSink.flushed_bytes(s: SstSink) -> u64
```

<div class="ref-item" id="kv-SstSink-has_duplicates"><a class="ref-name" href="#kv-SstSink-has_duplicates">kv.SstSink.has_duplicates</a></div>

```blood sig
pub fn SstSink.has_duplicates(s: SstSink) -> bool
```

<div class="ref-item" id="kv-SstSink-install"><a class="ref-name" href="#kv-SstSink-install">kv.SstSink.install</a></div>

```blood sig
pub fn SstSink.install(mut s: SstSink, dir: str, id: u32, level: u8) -> (SstFileMeta, OpenTable) needs { std.sys.Fs } fails { Error }
```

Seals the open stream and installs it as `dir/id` at `level`.

<div class="ref-item" id="kv-SstSink-install_if_entries"><a class="ref-name" href="#kv-SstSink-install_if_entries">kv.SstSink.install_if_entries</a></div>

```blood sig
pub fn SstSink.install_if_entries(mut s: SstSink, dir: str, id: u32, level: u8) -> Option<(SstFileMeta, OpenTable)> needs { std.sys.Fs } fails { Error }
```

Seals and installs the open stream only when it kept an entry; an output that filtered every
key away is dropped and answers `None`.

<div class="ref-item" id="kv-SstSink-new"><a class="ref-name" href="#kv-SstSink-new">kv.SstSink.new</a></div>

```blood sig
pub fn SstSink.new() -> SstSink
```

<div class="ref-item" id="kv-SstSink-open"><a class="ref-name" href="#kv-SstSink-open">kv.SstSink.open</a></div>

```blood sig
pub fn SstSink.open(mut s: SstSink, dir: str, id: u32, options: SstOptions, est_bytes: u64, est_keys: u64, bound: u64) needs { std.sys.Fs } fails { Error }
```

Opens `dir/id`'s `.tmp` and starts a bounded stream into it.


## pkg/kv/sst/cache.blood

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="kv-Eq_for_CacheStats">std.Eq for kv.CacheStats</code> <code id="kv-Show_for_CacheStats">std.Show for kv.CacheStats</code></p>


## pkg/kv/sst/iter.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="kv-TableIter"><a class="ref-name" href="#kv-TableIter">kv.TableIter</a></div>

```blood sig
pub struct TableIter
```

<p class="ref-kind">Functions</p>

<div class="ref-item" id="kv-TableIter-blob_ptr"><a class="ref-name" href="#kv-TableIter-blob_ptr">kv.TableIter.blob_ptr</a></div>

```blood sig
pub fn TableIter.blob_ptr(it: TableIter) -> BlobPtr fails { Error }
```

<div class="ref-item" id="kv-TableIter-key_view"><a class="ref-name" href="#kv-TableIter-key_view">kv.TableIter.key_view</a></div>

```blood sig
pub fn TableIter.key_view(it: TableIter) -> [u8]
```

<div class="ref-item" id="kv-TableIter-kind"><a class="ref-name" href="#kv-TableIter-kind">kv.TableIter.kind</a></div>

```blood sig
pub fn TableIter.kind(it: TableIter) -> ValueKind
```

<div class="ref-item" id="kv-TableIter-new"><a class="ref-name" href="#kv-TableIter-new">kv.TableIter.new</a></div>

```blood sig
pub fn TableIter.new(snap_seq: u64) -> TableIter
```

<div class="ref-item" id="kv-TableIter-new_raw"><a class="ref-name" href="#kv-TableIter-new_raw">kv.TableIter.new_raw</a></div>

```blood sig
pub fn TableIter.new_raw() -> TableIter
```

Creates an iterator that yields every internal entry (`Put`, `Delete`, `BlobRef`) uncollapsed.

<div class="ref-item" id="kv-TableIter-next"><a class="ref-name" href="#kv-TableIter-next">kv.TableIter.next</a></div>

```blood sig
pub fn TableIter.next(mut it: TableIter, r: SstReader) needs { std.sys.Fs } fails { Error }
```

Advances to the next entry visible at `snap_seq`.

<div class="ref-item" id="kv-TableIter-prefix_be"><a class="ref-name" href="#kv-TableIter-prefix_be">kv.TableIter.prefix_be</a></div>

```blood sig
pub fn TableIter.prefix_be(it: TableIter) -> u64
```

<div class="ref-item" id="kv-TableIter-seek"><a class="ref-name" href="#kv-TableIter-seek">kv.TableIter.seek</a></div>

```blood sig
pub fn TableIter.seek(mut it: TableIter, r: SstReader, target: [u8]) needs { std.sys.Fs } fails { Error }
```

Positions the iterator at the first entry `>= target` visible at `snap_seq`.

<div class="ref-item" id="kv-TableIter-seek_first"><a class="ref-name" href="#kv-TableIter-seek_first">kv.TableIter.seek_first</a></div>

```blood sig
pub fn TableIter.seek_first(mut it: TableIter, r: SstReader) needs { std.sys.Fs } fails { Error }
```

Positions the iterator at the first entry visible at `snap_seq`.

<div class="ref-item" id="kv-TableIter-seq"><a class="ref-name" href="#kv-TableIter-seq">kv.TableIter.seq</a></div>

```blood sig
pub fn TableIter.seq(it: TableIter) -> u64
```

<div class="ref-item" id="kv-TableIter-val_view"><a class="ref-name" href="#kv-TableIter-val_view">kv.TableIter.val_view</a></div>

```blood sig
pub fn TableIter.val_view(it: TableIter) -> [u8]
```

<div class="ref-item" id="kv-TableIter-valid"><a class="ref-name" href="#kv-TableIter-valid">kv.TableIter.valid</a></div>

```blood sig
pub fn TableIter.valid(it: TableIter) -> bool
```

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="kv-Eq_for_DupState">std.Eq for kv.DupState</code></p>


## pkg/kv/tx.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="kv-WriteTx"><a class="ref-name" href="#kv-WriteTx">kv.WriteTx</a></div>

```blood sig
pub struct WriteTx
```

Compile-time linear write transaction: owns linear `KvDb`, so dropping without `commit` or
`rollback` is rejected at compile time.

<p class="ref-kind">Enums</p>

<div class="ref-item" id="kv-TxOutcome"><a class="ref-name" href="#kv-TxOutcome">kv.TxOutcome</a></div>

```blood sig
pub enum TxOutcome { Committed { db: KvDb }, RolledBack { db: KvDb, fault: Error }, Failed { db: KvDb, fault: Error } }
```

<p class="ref-kind">Functions</p>

<div class="ref-item" id="kv-KvDb-begin"><a class="ref-name" href="#kv-KvDb-begin">kv.KvDb.begin</a></div>

```blood sig
pub fn KvDb.begin(move db: KvDb) -> WriteTx
```

Starts a linear write transaction owning `db` until `commit` or `rollback`.

<div class="ref-item" id="kv-KvDb-with_tx"><a class="ref-name" href="#kv-KvDb-with_tx">kv.KvDb.with_tx</a></div>

```blood sig
pub fn KvDb.with_tx(mut db: KvDb, body: |mut WriteTx| -> Result<(), Error>) -> () needs { std.sys.Fs } fails { Error }
```

Runs `body` on a fresh `WriteTx` and commits it on `Ok`, handing `db` back to the caller: `db` is
borrowed, so a caller keeps owning it and can `defer KvDb.close_quiet(move db)`. `body` reports
its work as a `std.Result<(), Error>` because a linear `WriteTx` cannot be observed failing,
and a value returned from the callback would borrow the transaction it must then commit;
a body error rolls back, and a commit error hands back the poisoned `db` (failing with
`Error.Io` on confirmed rollback or `Error.CommitUnknown` when rollback truncation or its
`Stable` sync failed). Either way `db` is restored before this function fails, so the caller's
own cleanup always has a database.

<div class="ref-item" id="kv-KvDb-write_tx"><a class="ref-name" href="#kv-KvDb-write_tx">kv.KvDb.write_tx</a></div>

```blood sig
pub fn KvDb.write_tx(move db: KvDb, body: fn(mut WriteTx) -> Result<(), Error>) -> TxOutcome needs { std.sys.Fs }
```

Runs `body` inside a linear `WriteTx`, committing on `Ok` or rolling back on `Err`.

<div class="ref-item" id="kv-WriteTx-commit"><a class="ref-name" href="#kv-WriteTx-commit">kv.WriteTx.commit</a></div>

```blood sig
pub fn WriteTx.commit(move tx: WriteTx) -> TxOutcome needs { std.sys.Fs }
```

Atomically commits all staged writes in one WAL frame and returns `db` in `TxOutcome`.
On commit error, `TxOutcome.Failed` carries `Error.Io` when WAL rollback succeeded and
`Error.CommitUnknown` when rollback truncation or its `Stable` sync failed (reopen to reconcile).

<div class="ref-item" id="kv-WriteTx-delete"><a class="ref-name" href="#kv-WriteTx-delete">kv.WriteTx.delete</a></div>

```blood sig
pub fn WriteTx.delete(mut tx: WriteTx, key: [u8]) fails { Error }
```

Stages a delete and makes it immediately visible to `tx.get`.

<div class="ref-item" id="kv-WriteTx-get"><a class="ref-name" href="#kv-WriteTx-get">kv.WriteTx.get</a></div>

```blood sig
pub fn WriteTx.get(mut tx: WriteTx, key: [u8]) -> Option<Vec<u8>> needs { std.sys.Fs } fails { Error }
```

Read-your-writes lookup: inspects staged ops in `O(1)`, falling back to `db.get`.

<div class="ref-item" id="kv-WriteTx-new"><a class="ref-name" href="#kv-WriteTx-new">kv.WriteTx.new</a></div>

```blood sig
pub fn WriteTx.new(move db: KvDb) -> WriteTx
```

<div class="ref-item" id="kv-WriteTx-op_count"><a class="ref-name" href="#kv-WriteTx-op_count">kv.WriteTx.op_count</a></div>

```blood sig
pub fn WriteTx.op_count(tx: WriteTx) -> u32
```

Number of staged operations in `tx`.

<div class="ref-item" id="kv-WriteTx-put"><a class="ref-name" href="#kv-WriteTx-put">kv.WriteTx.put</a></div>

```blood sig
pub fn WriteTx.put(mut tx: WriteTx, key: [u8], val: [u8]) fails { Error }
```

Stages an upsert and makes it immediately visible to `tx.get`.

<div class="ref-item" id="kv-WriteTx-rollback"><a class="ref-name" href="#kv-WriteTx-rollback">kv.WriteTx.rollback</a></div>

```blood sig
pub fn WriteTx.rollback(move tx: WriteTx) -> KvDb
```

Discards all staged writes and returns `db` untouched.


## pkg/kv/types.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="kv-BlobPtr"><a class="ref-name" href="#kv-BlobPtr">kv.BlobPtr</a></div>

```blood sig
pub struct BlobPtr { file_id: u32, len: u32, off: u64 }
```

<div class="ref-item" id="kv-SstOptions"><a class="ref-name" href="#kv-SstOptions">kv.SstOptions</a></div>

```blood sig
pub struct SstOptions { block_size: u64, bits_per_key: u32, checksum: ChecksumKind, compression: CompressionKind }
```

<div class="ref-item" id="kv-TableMeta"><a class="ref-name" href="#kv-TableMeta">kv.TableMeta</a></div>

```blood sig
pub struct TableMeta { entries: u64, min_seq: u64, max_seq: u64, block_count: u32, filter_blocks: u32, filter_off: u64, index_off: u64, file_len: u64, checksum: ChecksumKind, compression: CompressionKind, has_split_key: bool, meta_crc: u64, seal: [u8; 32] }
```

<p class="ref-kind">Enums</p>

<div class="ref-item" id="kv-ChecksumKind"><a class="ref-name" href="#kv-ChecksumKind">kv.ChecksumKind</a></div>

```blood sig
pub enum ChecksumKind { Xxh64, Blake3 }
```

<div class="ref-item" id="kv-CompressionKind"><a class="ref-name" href="#kv-CompressionKind">kv.CompressionKind</a></div>

```blood sig
pub enum CompressionKind { None, Zstd }
```

<div class="ref-item" id="kv-Error"><a class="ref-name" href="#kv-Error">kv.Error</a></div>

```blood sig
pub enum Error { Corrupt, Io, CommitUnknown, KeyOutOfOrder, KeyTooLarge, InvalidOption, Locked, Poisoned, Exhausted, NotFound, Usage }
```

- `CommitUnknown`: A WAL append failed and its rollback truncation or `Stable` sync also failed, so the frame may remain on disk and reappear after reopen or power loss. The handle is poisoned until reopened to reconcile.

<div class="ref-item" id="kv-LookupHit"><a class="ref-name" href="#kv-LookupHit">kv.LookupHit</a></div>

```blood sig
pub enum LookupHit { Missing, Deleted { seq: u64 }, Put { seq: u64 }, BlobRef { seq: u64, ptr: BlobPtr } }
```

<div class="ref-item" id="kv-ValueKind"><a class="ref-name" href="#kv-ValueKind">kv.ValueKind</a></div>

```blood sig
pub enum ValueKind { Put, Delete, BlobRef }
```

<div class="ref-item" id="kv-VerifyMode"><a class="ref-name" href="#kv-VerifyMode">kv.VerifyMode</a></div>

```blood sig
pub enum VerifyMode { Fast, Full }
```

<p class="ref-kind">Constants</p>

<div class="ref-item" id="kv-DEFAULT_BITS_PER_KEY"><a class="ref-name" href="#kv-DEFAULT_BITS_PER_KEY">kv.DEFAULT_BITS_PER_KEY</a></div>

```blood sig
pub const DEFAULT_BITS_PER_KEY: u32
```

<div class="ref-item" id="kv-DEFAULT_BLOCK_SIZE"><a class="ref-name" href="#kv-DEFAULT_BLOCK_SIZE">kv.DEFAULT_BLOCK_SIZE</a></div>

```blood sig
pub const DEFAULT_BLOCK_SIZE: u64
```

<div class="ref-item" id="kv-internal-FLAG_SPLIT_KEY"><a class="ref-name" href="#kv-internal-FLAG_SPLIT_KEY">kv.internal.FLAG_SPLIT_KEY</a></div>

```blood sig
pub const kv.internal.FLAG_SPLIT_KEY: u32
```

<div class="ref-item" id="kv-internal-SST_FOOTER_CRC_AT"><a class="ref-name" href="#kv-internal-SST_FOOTER_CRC_AT">kv.internal.SST_FOOTER_CRC_AT</a></div>

```blood sig
pub const kv.internal.SST_FOOTER_CRC_AT: u64
```

<div class="ref-item" id="kv-internal-SST_FOOTER_CRC_SPAN"><a class="ref-name" href="#kv-internal-SST_FOOTER_CRC_SPAN">kv.internal.SST_FOOTER_CRC_SPAN</a></div>

```blood sig
pub const kv.internal.SST_FOOTER_CRC_SPAN: u64
```

<div class="ref-item" id="kv-internal-SST_FOOTER_FLAGS_AT"><a class="ref-name" href="#kv-internal-SST_FOOTER_FLAGS_AT">kv.internal.SST_FOOTER_FLAGS_AT</a></div>

```blood sig
pub const kv.internal.SST_FOOTER_FLAGS_AT: u64
```

<div class="ref-item" id="kv-internal-SST_FOOTER_LEN"><a class="ref-name" href="#kv-internal-SST_FOOTER_LEN">kv.internal.SST_FOOTER_LEN</a></div>

```blood sig
pub const kv.internal.SST_FOOTER_LEN: u64
```

<div class="ref-item" id="kv-MAX_KEY_LEN"><a class="ref-name" href="#kv-MAX_KEY_LEN">kv.MAX_KEY_LEN</a></div>

```blood sig
pub const MAX_KEY_LEN: u64
```

<div class="ref-item" id="kv-MAX_SEQ"><a class="ref-name" href="#kv-MAX_SEQ">kv.MAX_SEQ</a></div>

```blood sig
pub const MAX_SEQ: u64
```

<p class="ref-kind">Functions</p>

<div class="ref-item" id="kv-BlobPtr-decode"><a class="ref-name" href="#kv-BlobPtr-decode">kv.BlobPtr.decode</a></div>

```blood sig
pub fn BlobPtr.decode(src: [u8]) -> BlobPtr fails { Error }
```

Decodes a 16-byte little-endian `BlobPtr` or fails `Error.Corrupt`.

<div class="ref-item" id="kv-BlobPtr-encode_into"><a class="ref-name" href="#kv-BlobPtr-encode_into">kv.BlobPtr.encode_into</a></div>

```blood sig
pub fn BlobPtr.encode_into(p: BlobPtr, mut dst: std.bytes.Bytes)
```

Appends the 16-byte little-endian representation of `p` to `dst`.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="kv-Eq_for_BlobPtr">std.Eq for kv.BlobPtr</code> <code id="kv-Eq_for_ChecksumKind">std.Eq for kv.ChecksumKind</code> <code id="kv-Eq_for_CompressionKind">std.Eq for kv.CompressionKind</code> <code id="kv-Eq_for_Error">std.Eq for kv.Error</code> <code id="kv-Eq_for_LookupHit">std.Eq for kv.LookupHit</code> <code id="kv-Eq_for_ValueKind">std.Eq for kv.ValueKind</code> <code id="kv-Eq_for_VerifyMode">std.Eq for kv.VerifyMode</code> <code id="kv-Show_for_BlobPtr">std.Show for kv.BlobPtr</code> <code id="kv-Show_for_ChecksumKind">std.Show for kv.ChecksumKind</code> <code id="kv-Show_for_CompressionKind">std.Show for kv.CompressionKind</code> <code id="kv-Show_for_Error">std.Show for kv.Error</code> <code id="kv-Show_for_LookupHit">std.Show for kv.LookupHit</code> <code id="kv-Show_for_ValueKind">std.Show for kv.ValueKind</code> <code id="kv-Show_for_VerifyMode">std.Show for kv.VerifyMode</code></p>


## pkg/kv/wal.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="kv-WalFrame"><a class="ref-name" href="#kv-WalFrame">kv.WalFrame</a></div>

```blood sig
pub struct WalFrame { end: u64, base_seq: u64, op_count: u32, body_off: u64, body_len: u64, checksum: ChecksumKind }
```

<div class="ref-item" id="kv-WalWriter"><a class="ref-name" href="#kv-WalWriter">kv.WalWriter</a></div>

```blood sig
pub struct WalWriter
```

<div class="ref-item" id="kv-WriteBatch"><a class="ref-name" href="#kv-WriteBatch">kv.WriteBatch</a></div>

```blood sig
pub struct WriteBatch { buf: std.bytes.Bytes, .. }
```

One encoded WAL transaction batch; multiple batches coalesce in `KvDb.write_group`. An
operation the batch cannot hold (a value over `MAX_VAL_LEN`, a key over `MAX_KEY_LEN`, the
`0xffff_ffff`th operation) is not encoded: the first such fault is kept in `fault`, later
operations are dropped, and every write of the batch fails with it.

<p class="ref-kind">Constants</p>

<div class="ref-item" id="kv-internal-WAL_HEADER_LEN"><a class="ref-name" href="#kv-internal-WAL_HEADER_LEN">kv.internal.WAL_HEADER_LEN</a></div>

```blood sig
pub const kv.internal.WAL_HEADER_LEN: u64
```

<div class="ref-item" id="kv-internal-WAL_OP_HDR_LEN"><a class="ref-name" href="#kv-internal-WAL_OP_HDR_LEN">kv.internal.WAL_OP_HDR_LEN</a></div>

```blood sig
pub const kv.internal.WAL_OP_HDR_LEN: u64
```

<div class="ref-item" id="kv-internal-WAL_SEG_HEADER_LEN"><a class="ref-name" href="#kv-internal-WAL_SEG_HEADER_LEN">kv.internal.WAL_SEG_HEADER_LEN</a></div>

```blood sig
pub const kv.internal.WAL_SEG_HEADER_LEN: u64
```

<p class="ref-kind">Functions</p>

<div class="ref-item" id="kv-internal-wal_encode_frame_into"><a class="ref-name" href="#kv-internal-wal_encode_frame_into">kv.internal.wal_encode_frame_into</a></div>

```blood sig
pub fn kv.internal.wal_encode_frame_into(body: [u8], op_count: u32, base_seq: u64, csum: ChecksumKind, mut out: std.bytes.Bytes)
```

Encodes a complete checksummed frame in one reservation, as an `Async` append writes it.
The bytes are the frame itself; `wal_mark_into` lays them out with their sector marks.

<div class="ref-item" id="kv-internal-wal_frame_at"><a class="ref-name" href="#kv-internal-wal_frame_at">kv.internal.wal_frame_at</a></div>

```blood sig
pub fn kv.internal.wal_frame_at(bytes: [u8], at: u64) -> Option<WalFrame>
```

Decodes and checksum-verifies the single complete frame at `at`, or `None`.

<div class="ref-item" id="kv-internal-wal_open"><a class="ref-name" href="#kv-internal-wal_open">kv.internal.wal_open</a></div>

```blood sig
pub fn kv.internal.wal_open(path: str, wal_id: u32, checksum: ChecksumKind, initial_len: u64) -> WalWriter needs { std.sys.Fs } fails { Error }
```

Package-internal shorthand for [`kv.internal.wal_open_pinned`](pkg-kv.html#kv-internal-wal_open_pinned) without an expected `FileId`.
Length must equal `initial_len` in `kv.internal.WAL_SEG_HEADER_LEN..=std.sys.MAX_FILE_LEN`;
header contents are not validated.

<div class="ref-item" id="kv-internal-wal_open_pinned"><a class="ref-name" href="#kv-internal-wal_open_pinned">kv.internal.wal_open_pinned</a></div>

```blood sig
pub fn kv.internal.wal_open_pinned(path: str, wal_id: u32, checksum: ChecksumKind, initial_len: u64, expected_id: Option<std.sys.FileId>) -> WalWriter needs { std.sys.Fs } fails { Error }
```

Package-internal helper that opens an existing WAL segment for positional `write_at` appends
starting at `initial_len` without following a trailing symlink. Fails `Io` if `initial_len` is
outside `kv.internal.WAL_SEG_HEADER_LEN..=std.sys.MAX_FILE_LEN` or the opened descriptor's
`stat_fd` length differs from `initial_len` (validates length only, not header contents).
Segments are created by `KvDb.open` or by durably writing the bytes returned by `wal_encode_seg_header`; callers must hold an external
single-writer lock (such as `KvDb`'s `LOCK`) because positional writes do not use `O_APPEND`.

<div class="ref-item" id="kv-WalWriter-append_body"><a class="ref-name" href="#kv-WalWriter-append_body">kv.WalWriter.append_body</a></div>

```blood sig
pub fn WalWriter.append_body(mut w: WalWriter, body: [u8], op_count: u32, base_seq: u64, dur: Durability) needs { std.sys.Fs } fails { Error }
```

Appends one WAL frame after validating its header fields and body, marking the writer
`poisoned` on any I/O failure.

<div class="ref-item" id="kv-WalWriter-close"><a class="ref-name" href="#kv-WalWriter-close">kv.WalWriter.close</a></div>

```blood sig
pub fn WalWriter.close(move w: WalWriter) needs { std.sys.Fs } fails { Error }
```

Spends the owned descriptor: unless a prior sync failure left `durability_uncertain` (in
which case writing past `written_bytes` could create a zero hole), repairs and `Stable`-syncs
any untruncated rejected tail together with any staged `Async` bytes, and otherwise flushes any
staged `Async` bytes; reports a fault if durability is uncertain, tail repair or sync fails, or
staged bytes cannot be written.

<div class="ref-item" id="kv-WalWriter-flush_pending_and_sync"><a class="ref-name" href="#kv-WalWriter-flush_pending_and_sync">kv.WalWriter.flush_pending_and_sync</a></div>

```blood sig
pub fn WalWriter.flush_pending_and_sync(mut w: WalWriter) needs { std.sys.Fs } fails { Error }
```

Repairs any untruncated rejected tail, writes staged `Async` frames, and issues a `Stable`
sync. `pending_buf` and `written_bytes` advance only after `sync` succeeds, so a sync EIO that
discards dirty pages keeps staged frames intact for retry without truncating on-disk bytes; if
unretained bytes in `synced_bytes..written_bytes` were already written, sync failure marks
`durability_uncertain` so a bare retry `sync` fails instead of claiming durability.

<div class="ref-item" id="kv-WalWriter-has_unsynced_ack"><a class="ref-name" href="#kv-WalWriter-has_unsynced_ack">kv.WalWriter.has_unsynced_ack</a></div>

```blood sig
pub fn WalWriter.has_unsynced_ack(w: WalWriter) -> bool
```

<div class="ref-item" id="kv-WalWriter-id"><a class="ref-name" href="#kv-WalWriter-id">kv.WalWriter.id</a></div>

```blood sig
pub fn WalWriter.id(w: WalWriter) -> u32
```

<div class="ref-item" id="kv-WalWriter-is_poisoned"><a class="ref-name" href="#kv-WalWriter-is_poisoned">kv.WalWriter.is_poisoned</a></div>

```blood sig
pub fn WalWriter.is_poisoned(w: WalWriter) -> bool
```

<div class="ref-item" id="kv-WalWriter-mark_poisoned"><a class="ref-name" href="#kv-WalWriter-mark_poisoned">kv.WalWriter.mark_poisoned</a></div>

```blood sig
pub fn WalWriter.mark_poisoned(mut w: WalWriter)
```

<div class="ref-item" id="kv-WalWriter-needs_stable_sync"><a class="ref-name" href="#kv-WalWriter-needs_stable_sync">kv.WalWriter.needs_stable_sync</a></div>

```blood sig
pub fn WalWriter.needs_stable_sync(w: WalWriter) -> bool
```

<div class="ref-item" id="kv-WalWriter-sync_stable"><a class="ref-name" href="#kv-WalWriter-sync_stable">kv.WalWriter.sync_stable</a></div>

```blood sig
pub fn WalWriter.sync_stable(mut w: WalWriter) needs { std.sys.Fs } fails { Error }
```

Forces any buffered/async WAL frames to stable storage before a `MANIFEST` commit records `next_seq`.

<div class="ref-item" id="kv-WalWriter-take_over"><a class="ref-name" href="#kv-WalWriter-take_over">kv.WalWriter.take_over</a></div>

```blood sig
pub fn WalWriter.take_over(mut w: WalWriter, move next: WalWriter) needs { std.sys.Fs }
```

Hands the writer `next`'s descriptor and counters, spending the current descriptor first. Any
staged `Async` bytes on `w` are discarded because the caller rotates only after committing the
flushed SST to `MANIFEST`; staged `Async` bytes already buffered on `next` are preserved.

<div class="ref-item" id="kv-WriteBatch-append_batch"><a class="ref-name" href="#kv-WriteBatch-append_batch">kv.WriteBatch.append_batch</a></div>

```blood sig
pub fn WriteBatch.append_batch(mut b: WriteBatch, other: WriteBatch)
```

Appends every operation from `other` into `b` for group-commit coalescing.

<div class="ref-item" id="kv-WriteBatch-byte_len"><a class="ref-name" href="#kv-WriteBatch-byte_len">kv.WriteBatch.byte_len</a></div>

```blood sig
pub fn WriteBatch.byte_len(b: WriteBatch) -> u64
```

<div class="ref-item" id="kv-WriteBatch-clear"><a class="ref-name" href="#kv-WriteBatch-clear">kv.WriteBatch.clear</a></div>

```blood sig
pub fn WriteBatch.clear(mut b: WriteBatch)
```

<div class="ref-item" id="kv-WriteBatch-delete"><a class="ref-name" href="#kv-WriteBatch-delete">kv.WriteBatch.delete</a></div>

```blood sig
pub fn WriteBatch.delete(mut b: WriteBatch, key: [u8])
```

<div class="ref-item" id="kv-WriteBatch-fault"><a class="ref-name" href="#kv-WriteBatch-fault">kv.WriteBatch.fault</a></div>

```blood sig
pub fn WriteBatch.fault(b: WriteBatch) -> Option<Error>
```

The first operation this batch refused, if any (see `WriteBatch`).

<div class="ref-item" id="kv-WriteBatch-is_empty"><a class="ref-name" href="#kv-WriteBatch-is_empty">kv.WriteBatch.is_empty</a></div>

```blood sig
pub fn WriteBatch.is_empty(b: WriteBatch) -> bool
```

<div class="ref-item" id="kv-WriteBatch-len"><a class="ref-name" href="#kv-WriteBatch-len">kv.WriteBatch.len</a></div>

```blood sig
pub fn WriteBatch.len(b: WriteBatch) -> u32
```

<div class="ref-item" id="kv-WriteBatch-new"><a class="ref-name" href="#kv-WriteBatch-new">kv.WriteBatch.new</a></div>

```blood sig
pub fn WriteBatch.new() -> WriteBatch
```

<div class="ref-item" id="kv-WriteBatch-put"><a class="ref-name" href="#kv-WriteBatch-put">kv.WriteBatch.put</a></div>

```blood sig
pub fn WriteBatch.put(mut b: WriteBatch, key: [u8], val: [u8])
```

<div class="ref-item" id="kv-WriteBatch-view_of"><a class="ref-name" href="#kv-WriteBatch-view_of">kv.WriteBatch.view_of</a></div>

```blood sig
pub fn WriteBatch.view_of(b: WriteBatch) -> [u8]
```

<div class="ref-item" id="kv-WriteBatch-with_capacity"><a class="ref-name" href="#kv-WriteBatch-with_capacity">kv.WriteBatch.with_capacity</a></div>

```blood sig
pub fn WriteBatch.with_capacity(cap: u64) -> WriteBatch
```

