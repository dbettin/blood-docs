---
title: kv
description: An embedded key-value store. 207 public items.
---

```sh
blood pkg add kv
```

This page has the README from [pkg/kv](https://github.com/anomalyco/blood/tree/v0.0.26/pkg/kv) at v0.0.26, then [every public item](#api). The README's code samples are upstream's and weren't compiled for this site.

LSM key/value engine in pure Blood. One `KvDb` owns a directory: a checksummed WAL, memtable, immutable `B2SST01` tables with WiscKey blobs, and atomic `MANIFEST`/`CURRENT`. No C, no FFI, no `unsafe`. Package `caps: [.Fs]`; storage declares `needs { std.sys.Fs }`; tests use `.Env` and `.Fs`.

## Design

- **WAL-first writes.** Writers append `B2W2` frames (XXH64 default, BLAKE3 optional). `Async` skips sync; `Ordered` uses `fdatasync`/`F_BARRIERFSYNC`; `Stable` (default) uses `fsync`/`F_FULLFSYNC`. A full memtable flushes before the next WAL append: a failed flush rejects that write with nothing logged.
- **Tables and reads.** `B2SST01` tables use key-packed blocks, a 512-bit split-block Bloom filter, and a footer with XXH64 checksums and a 32-byte `BLAKE3` seal. Clock cache serves compressed blocks and `Pread` (parsing cached hits in place); uncompressed `Mapped`/`Mem` blocks parse in place. Open `Pread` tables retain their verified `[filter_off .. footer_off)` metadata tail (up to `SST_STREAM_BOUND`, 4 MiB per table, not per handle) plus a compact `idx_prefixes` index, so total retained memory scales with the number of open `Pread` tables; `repair_current` drops tails during verification, and mapped handles briefly hold newly sealed output tails until pre-commit mapping drops them. Per-block XXH64 success is cached and cleared on open: verified-once covers only `Mapped`/`Mem`; `Pread` checks every disk read.
- **Blobs and compaction.** Values ≥ `blob_threshold` (1 KiB default; `0` disables) become `BlobPtr`s in sealed `B2BLOB01` segments; `blob_gc` reclaims dead space. Compaction isolates post-flush `auto_compact` faults.
- **MVCC.** Trailers are `((~seq) << 8) | kind`, newest first. Compaction keeps versions newer than the oldest snapshot, the newest at or below it, and drops unreachable bottom tombstones.
- **Ordered scans.** `scan`/`scan_at`/`scan_prefix` return ascending `Entry`s; `from` inclusive, `to` exclusive, `.None` unbounded (`.Some(b"")` bounds the empty key). `scan_each`/`scan_prefix_each` stream borrowed `(key, value)` views to `([u8], [u8]) -> ()`, returning `ScanStats` (`rows`, `key + value` `bytes`) without `Vec<Entry>`. `scan_each_while`/`scan_prefix_each_while` take `([u8], [u8]) -> bool`, stop immediately on `false`, counting delivered rows including the final `false` row. Opening `MergeIter` seeks the first matching block of every intersecting SST before the first callback; stopping defers later SST cursor advances, blocks and blobs, and `_while` variants defer advancing the winning cursor until the callback returns `true`.
- **Crash safety.** `MANIFEST-<08x>`/`CURRENT` stage to exclusive `.tmp` files, `Stable`-sync, close, swap `CURRENT` with dir fsync; ambiguous `CURRENT` dir-sync fails closed. Flush opens the replacement `WalWriter` before committing `CURRENT` (pre-commit errors keep the old WAL). A failed commit durably removes staged `MANIFEST-<08x>`; failed removal/dir-sync makes it ambiguous and poisons later flush and maintenance. Open sweeps orphan manifests; `next_seq` never rewinds.
- **Torn tails versus damage.** A crash only cuts an append short or loses trailing 512-byte sectors (zeros to EOF), never flips bits or leaves an interior hole before non-zero bytes. WAL v3 marks every sector after the first with `0xa5`; replay cuts after the last whole frame if all sectors touching the written prefix are marked, sequence/length invariants hold, and EOF or trailing zeros cut the frame's final sector or tag. Any non-zero byte after a lost sector, bad checksum-valid header, or flipped bit in a written frame (zero-filled or not) fails `Corrupt` untouched. Cut tails save durably to `wal-<id>.log.torn-<seq>` then truncate in place; `Stats.wal_torn_bytes` reports it.
- **Close and failure.** `close` `Stable`-syncs unsynced `Async`/`Ordered` frames and propagates active WAL close errors after releasing tables, blobs and lock. A failed append truncates back and `Stable`-syncs before failing closed: confirmed rollback returns `Error.Io` (the write cannot reappear); failed rollback truncation/sync returns `Error.CommitUnknown`. A failed WAL append/roll, compaction or `blob_gc` commit sets `Error.Poisoned`; `is_poisoned` reports it and later writes refuse until reopen (`kv.internal.poison` forces it).
- **Repair and first open.** `repair_current(dir)` points a lost/damaged `CURRENT` at the newest `MANIFEST-<id>` whose tables/blobs verify and WAL contents would replay, renaming newer failures `.bad`; unreadable files fail `Io` setting nothing aside, version 0 never decodes, live handles yield `Locked`; `open` never guesses. Bootstrap commits empty `MANIFEST`/`CURRENT` (`wal_id == 0`) before the first `wal-<id>.log`. Without `CURRENT`, open removes only engine temps and at most one bootstrap manifest (`wal_id == 0`); any other engine artifact (WAL-named `MANIFEST-*`, `wal-*.log`, `*.sst`, `*.b2b`, `*.torn-<seq>`) is refused `Corrupt` untouched; user `notes.tmp` survives.

## Ownership and transactions

`KvDb` is linear. `open`/`open_with` take exclusive `LOCK` via `std.sys.Fs`; `open_mapped` maps held descriptors read-only and validates them under `verify_on_open` (`.Fast` checks SST metadata and blob header/trailer; `.Full` hashes the whole mapped file), failing strictly on `Error.Io` or `Error.Corrupt`. Later `flush`, `compact`, and `blob_gc` installs on that handle likewise map and validate new tables and blobs from their held descriptors before commit, keeping `Pread` on `Error.Io` and failing `Error.Corrupt` on mismatched or invalid maps. `remap_tables` strictly maps only held descriptors, clears verified bits and cache. Unconsumed handles fail compile time (`linear_not_consumed`); end paths with `close(move db)` or `close_quiet(move db)`.

The active WAL and `LOCK` must each have exactly one hard link. Mutable opens fail `Io` if `Fs.stat` or `Fs.stat_fd` reports `nlink == 0` (unknown or unlinked) or more than one link. A missing `LOCK` is created exclusively; if another entry appears first, open fails rather than adopting it. Custom `Fs` layers must report reliable link counts for these files and a stable file ID for `LOCK`. Read-only verification and immutable tables, blobs, manifests and `CURRENT` may use hard links; their contents are replaced by installing new files. The database root, its parents and directory entries must be under trusted control while in use. Link counts are checked on admission, not continuously: an attacker must also be unable to create new aliases elsewhere while the database is open. Concurrent hostile linking, renaming and other directory mutation are outside this boundary.

`begin(move db)` returns linear `WriteTx`; `commit(move tx)` returns `TxOutcome` (`Committed`/`RolledBack`/`Failed`) with the handle; `rollback(move tx)` returns `KvDb`. `write_tx(move db, body)` takes `(mut WriteTx) -> Result<(), Error>` and returns `TxOutcome`; `with_tx { tx => ... }` borrows `mut db` and restores it on both paths: a body `.Err` rolls back cleanly without poisoning `db` and propagates the error; `.Ok` commits, pre-append validation and uncommitted-flush errors (such as `Exhausted`, or `Error.Poisoned` if already poisoned) leave a healthy handle unpoisoned, while an ambiguous flush/WAL-roll commit or a failed WAL append (`Io`/`CommitUnknown`) poisons `db`. `WriteTx` uses `WriteBatch` (max `0xffff_ffff` ops, `Exhausted`).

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

Generated with `blood map` and `blood show` from blood 0.0.26. Parameters borrow unless the signature says `mut` or `move`.

<div class="ref-start"></div>

## Structs

<div class="ref-item" id="kv-BlobFileMeta"><a class="ref-name" href="#kv-BlobFileMeta">kv.BlobFileMeta</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/config.blood#L53" target="_blank" rel="noopener" title="kv.BlobFileMeta on GitHub">pkg/kv/config.blood ↗</a></div>

```blood sig
pub struct kv.BlobFileMeta { id: u32, file_size: u64, record_count: u64, total_val_bytes: u64, seal: [u8; 32] }
```

<div class="ref-item" id="kv-BlobFileWriter"><a class="ref-name" href="#kv-BlobFileWriter">kv.BlobFileWriter</a><a class="ref-of" href="#of-kv-BlobFileWriter">6 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/blob.blood#L18" target="_blank" rel="noopener" title="kv.BlobFileWriter on GitHub">pkg/kv/blob.blood ↗</a></div>

```blood sig
pub struct kv.BlobFileWriter { buf: std.bytes.Bytes, .. }
```

Streaming `B2BLOB01` writer holding a 2 MiB staging buffer and an incremental `BLAKE3` seal.

<div class="ref-members" id="of-kv-BlobFileWriter">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="kv-BlobFileWriter-abort" data-of="kv.BlobFileWriter"><a class="ref-name" href="#kv-BlobFileWriter-abort">kv.BlobFileWriter.abort</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/blob.blood#L97" target="_blank" rel="noopener" title="kv.BlobFileWriter.abort on GitHub">pkg/kv/blob.blood ↗</a></div>

```blood sig
pub fn kv.BlobFileWriter.abort(move w: BlobFileWriter) needs { std.sys.Fs }
```

Closes and removes an unfinished `.tmp` blob file on any error path.

<div class="ref-item" id="kv-BlobFileWriter-add" data-of="kv.BlobFileWriter"><a class="ref-name" href="#kv-BlobFileWriter-add">kv.BlobFileWriter.add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/blob.blood#L113" target="_blank" rel="noopener" title="kv.BlobFileWriter.add on GitHub">pkg/kv/blob.blood ↗</a></div>

```blood sig
pub fn kv.BlobFileWriter.add(mut w: BlobFileWriter, user_key: [u8], seq: u64, val: [u8]) -> BlobPtr needs { std.sys.Fs } fails { Error }
```

Streams one large value record and returns its compact 16-byte `BlobPtr`.

<div class="ref-item" id="kv-BlobFileWriter-byte_len" data-of="kv.BlobFileWriter"><a class="ref-name" href="#kv-BlobFileWriter-byte_len">kv.BlobFileWriter.byte_len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/blob.blood#L53" target="_blank" rel="noopener" title="kv.BlobFileWriter.byte_len on GitHub">pkg/kv/blob.blood ↗</a></div>

```blood sig
pub fn kv.BlobFileWriter.byte_len(w: BlobFileWriter) -> u64
```

<div class="ref-item" id="kv-BlobFileWriter-finish" data-of="kv.BlobFileWriter"><a class="ref-name" href="#kv-BlobFileWriter-finish">kv.BlobFileWriter.finish</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/blob.blood#L160" target="_blank" rel="noopener" title="kv.BlobFileWriter.finish on GitHub">pkg/kv/blob.blood ↗</a></div>

```blood sig
pub fn kv.BlobFileWriter.finish(move w: BlobFileWriter) -> (BlobFileMeta, OpenBlob) needs { std.sys.Fs } fails { Error }
```

Seals and fsyncs (`SyncMode.Stable`) the blob, closes its descriptor, atomically renames the
`.tmp` over the target, dir-syncs, and opens the blob via `Pread`. Spends the writer: `finish`
is the one successful way a blob file is released. The descriptor is closed before the rename
(Windows cannot rename an open file, and the name only ever points at synced, released bytes);
a failure before the rename removes the `.tmp`, and one after it removes the target, which no
manifest names yet.

<div class="ref-item" id="kv-BlobFileWriter-is_empty" data-of="kv.BlobFileWriter"><a class="ref-name" href="#kv-BlobFileWriter-is_empty">kv.BlobFileWriter.is_empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/blob.blood#L52" target="_blank" rel="noopener" title="kv.BlobFileWriter.is_empty on GitHub">pkg/kv/blob.blood ↗</a></div>

```blood sig
pub fn kv.BlobFileWriter.is_empty(w: BlobFileWriter) -> bool
```

<div class="ref-item" id="kv-BlobFileWriter-open" data-of="kv.BlobFileWriter"><a class="ref-name" href="#kv-BlobFileWriter-open">kv.BlobFileWriter.open</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/blob.blood#L34" target="_blank" rel="noopener" title="kv.BlobFileWriter.open on GitHub">pkg/kv/blob.blood ↗</a></div>

```blood sig
pub fn kv.BlobFileWriter.open(dir: str, file_id: u32) -> BlobFileWriter needs { std.sys.Fs } fails { Error }
```

</div>

<div class="ref-item" id="kv-BlobPtr"><a class="ref-name" href="#kv-BlobPtr">kv.BlobPtr</a><a class="ref-of" href="#of-kv-BlobPtr">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/types.blood#L85" target="_blank" rel="noopener" title="kv.BlobPtr on GitHub">pkg/kv/types.blood ↗</a></div>

```blood sig
pub struct kv.BlobPtr { file_id: u32, len: u32, off: u64 }
```

<div class="ref-members" id="of-kv-BlobPtr">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="kv-BlobPtr-decode" data-of="kv.BlobPtr"><a class="ref-name" href="#kv-BlobPtr-decode">kv.BlobPtr.decode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/types.blood#L215" target="_blank" rel="noopener" title="kv.BlobPtr.decode on GitHub">pkg/kv/types.blood ↗</a></div>

```blood sig
pub fn kv.BlobPtr.decode(src: [u8]) -> BlobPtr fails { Error }
```

Decodes a 16-byte little-endian `BlobPtr` or fails `Error.Corrupt`.

<div class="ref-item" id="kv-BlobPtr-encode_into" data-of="kv.BlobPtr"><a class="ref-name" href="#kv-BlobPtr-encode_into">kv.BlobPtr.encode_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/types.blood#L208" target="_blank" rel="noopener" title="kv.BlobPtr.encode_into on GitHub">pkg/kv/types.blood ↗</a></div>

```blood sig
pub fn kv.BlobPtr.encode_into(p: BlobPtr, mut dst: std.bytes.Bytes)
```

Appends the 16-byte little-endian representation of `p` to `dst`.

</div>

<div class="ref-item" id="kv-BuiltSst"><a class="ref-name" href="#kv-BuiltSst">kv.BuiltSst</a><a class="ref-of" href="#of-kv-BuiltSst">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/sst/builder.blood#L22" target="_blank" rel="noopener" title="kv.BuiltSst on GitHub">pkg/kv/sst/builder.blood ↗</a></div>

```blood sig
pub struct kv.BuiltSst { meta: TableMeta, entries: u64, min_seq: u64, max_seq: u64, min_key: std.Vec<u8>, max_key: std.Vec<u8>, seal: [u8; 32], .. }
```

<div class="ref-members" id="of-kv-BuiltSst">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="kv-BuiltSst-into_memory_bytes" data-of="kv.BuiltSst"><a class="ref-name" href="#kv-BuiltSst-into_memory_bytes">kv.BuiltSst.into_memory_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/sst/builder.blood#L35" target="_blank" rel="noopener" title="kv.BuiltSst.into_memory_bytes on GitHub">pkg/kv/sst/builder.blood ↗</a></div>

```blood sig
pub fn kv.BuiltSst.into_memory_bytes(move b: BuiltSst) -> Option<Vec<u8>>
```

The table's bytes when it was built in memory; a streamed table's bytes are already on disk,
so this answers `.None` and leaves its already-written `.tmp` file untouched.

</div>

<div class="ref-item" id="kv-Config"><a class="ref-name" href="#kv-Config">kv.Config</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/config.blood#L22" target="_blank" rel="noopener" title="kv.Config on GitHub">pkg/kv/config.blood ↗</a></div>

```blood sig
pub struct kv.Config { memtable_bytes: u64, blob_threshold: u64, blob_file_max_bytes: u64, l0_trigger: u32, l1_max_bytes: u64, level_ratio: u64, target_file_bytes: u64, block_size: u64, cold_block_size: u64, bits_per_key: u32, checksum: ChecksumKind, durability: Durability, verify_on_open: VerifyMode, block_cache_slots: u64, auto_compact: bool }
```

<div class="ref-item" id="kv-Entry"><a class="ref-name" href="#kv-Entry">kv.Entry</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/config.blood#L62" target="_blank" rel="noopener" title="kv.Entry on GitHub">pkg/kv/config.blood ↗</a></div>

```blood sig
pub struct kv.Entry { key: std.Vec<u8>, value: std.Vec<u8> }
```

One live key/value entry returned by `scan` / `scan_prefix`.

<div class="ref-item" id="kv-KvDb"><a class="ref-name" href="#kv-KvDb">kv.KvDb</a><a class="ref-of" href="#of-kv-KvDb">40 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/db.blood#L61" target="_blank" rel="noopener" title="kv.KvDb on GitHub">pkg/kv/db.blood ↗</a></div>

```blood sig
pub linear struct kv.KvDb
```

Linear database handle: owns the exclusive `LOCK` as a linear `std.os.Fd` and every open
table and blob backing, so dropping a live `KvDb` without `close(move db)` (or
`close_quiet(move db)`) is rejected at compile time (`linear_not_consumed`).

A `mut` projection into a field (`db.tables.pop_linear()`, `db.wal.append_body(...)`) is a
borrow that keeps the handle whole; only `close` disassembles it.

<div class="ref-members" id="of-kv-KvDb">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="kv-KvDb-active_manifest_path" data-of="kv.KvDb"><a class="ref-name" href="#kv-KvDb-active_manifest_path">kv.KvDb.active_manifest_path</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/db.blood#L1174" target="_blank" rel="noopener" title="kv.KvDb.active_manifest_path on GitHub">pkg/kv/db.blood ↗</a></div>

```blood sig
pub fn kv.KvDb.active_manifest_path(db: KvDb) -> str
```

<div class="ref-item" id="kv-KvDb-active_wal_path" data-of="kv.KvDb"><a class="ref-name" href="#kv-KvDb-active_wal_path">kv.KvDb.active_wal_path</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/db.blood#L1173" target="_blank" rel="noopener" title="kv.KvDb.active_wal_path on GitHub">pkg/kv/db.blood ↗</a></div>

```blood sig
pub fn kv.KvDb.active_wal_path(db: KvDb) -> str
```

<div class="ref-item" id="kv-KvDb-begin" data-of="kv.KvDb"><a class="ref-name" href="#kv-KvDb-begin">kv.KvDb.begin</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/tx.blood#L66" target="_blank" rel="noopener" title="kv.KvDb.begin on GitHub">pkg/kv/tx.blood ↗</a></div>

```blood sig
pub fn kv.KvDb.begin(move db: KvDb) -> WriteTx
```

Starts a linear write transaction owning `db` until `commit` or `rollback`.

<div class="ref-item" id="kv-KvDb-blob_gc" data-of="kv.KvDb"><a class="ref-name" href="#kv-KvDb-blob_gc">kv.KvDb.blob_gc</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/db.blood#L1079" target="_blank" rel="noopener" title="kv.KvDb.blob_gc on GitHub">pkg/kv/db.blood ↗</a></div>

```blood sig
pub fn kv.KvDb.blob_gc(mut db: KvDb, min_dead_pct: u64) -> u64 needs { std.sys.Fs } fails { Error }
```

<div class="ref-item" id="kv-KvDb-close" data-of="kv.KvDb"><a class="ref-name" href="#kv-KvDb-close">kv.KvDb.close</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/db.blood#L647" target="_blank" rel="noopener" title="kv.KvDb.close on GitHub">pkg/kv/db.blood ↗</a></div>

```blood sig
pub fn kv.KvDb.close(move db: KvDb) needs { std.sys.Fs } fails { Error }
```

Makes every acknowledged write durable, closes the WAL, all mapped/pread table & blob handles,
and releases the exclusive `LOCK`. `Async` and `Ordered` writes get their `Stable` sync here,
so only a crash can lose them, never a clean shutdown, and any untruncated rejected WAL tail is
truncated and synced here before closing; a failed repair, sync, or active WAL close still
releases all tables, blobs, and the lock, and then reports the fault.

<div class="ref-item" id="kv-KvDb-close_quiet" data-of="kv.KvDb"><a class="ref-name" href="#kv-KvDb-close_quiet">kv.KvDb.close_quiet</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/db.blood#L700" target="_blank" rel="noopener" title="kv.KvDb.close_quiet on GitHub">pkg/kv/db.blood ↗</a></div>

```blood sig
pub fn kv.KvDb.close_quiet(move db: KvDb) needs { std.sys.Fs }
```

Closes `db`, discarding the result: the shape a `defer` takes, where a later `fail` would
otherwise hide why the close failed.

<div class="ref-item" id="kv-KvDb-compact" data-of="kv.KvDb"><a class="ref-name" href="#kv-KvDb-compact">kv.KvDb.compact</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/db.blood#L1063" target="_blank" rel="noopener" title="kv.KvDb.compact on GitHub">pkg/kv/db.blood ↗</a></div>

```blood sig
pub fn kv.KvDb.compact(mut db: KvDb) needs { std.sys.Fs } fails { Error }
```

<div class="ref-item" id="kv-KvDb-compact_step" data-of="kv.KvDb"><a class="ref-name" href="#kv-KvDb-compact_step">kv.KvDb.compact_step</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/db.blood#L1058" target="_blank" rel="noopener" title="kv.KvDb.compact_step on GitHub">pkg/kv/db.blood ↗</a></div>

```blood sig
pub fn kv.KvDb.compact_step(mut db: KvDb) -> bool needs { std.sys.Fs } fails { Error }
```

<div class="ref-item" id="kv-KvDb-compact_to_level" data-of="kv.KvDb"><a class="ref-name" href="#kv-KvDb-compact_to_level">kv.KvDb.compact_to_level</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/db.blood#L1067" target="_blank" rel="noopener" title="kv.KvDb.compact_to_level on GitHub">pkg/kv/db.blood ↗</a></div>

```blood sig
pub fn kv.KvDb.compact_to_level(mut db: KvDb, target_level: u8) needs { std.sys.Fs } fails { Error }
```

<div class="ref-item" id="kv-KvDb-contains" data-of="kv.KvDb"><a class="ref-name" href="#kv-KvDb-contains">kv.KvDb.contains</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/db.blood#L765" target="_blank" rel="noopener" title="kv.KvDb.contains on GitHub">pkg/kv/db.blood ↗</a></div>

```blood sig
pub fn kv.KvDb.contains(mut db: KvDb, key: [u8]) -> bool needs { std.sys.Fs } fails { Error }
```

<div class="ref-item" id="kv-KvDb-count" data-of="kv.KvDb"><a class="ref-name" href="#kv-KvDb-count">kv.KvDb.count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/db.blood#L1169" target="_blank" rel="noopener" title="kv.KvDb.count on GitHub">pkg/kv/db.blood ↗</a></div>

```blood sig
pub fn kv.KvDb.count(db: KvDb) -> u64 needs { std.sys.Fs } fails { Error }
```

<div class="ref-item" id="kv-KvDb-delete" data-of="kv.KvDb"><a class="ref-name" href="#kv-KvDb-delete">kv.KvDb.delete</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/db.blood#L860" target="_blank" rel="noopener" title="kv.KvDb.delete on GitHub">pkg/kv/db.blood ↗</a></div>

```blood sig
pub fn kv.KvDb.delete(mut db: KvDb, key: [u8]) needs { std.sys.Fs } fails { Error }
```

<div class="ref-item" id="kv-KvDb-flush" data-of="kv.KvDb"><a class="ref-name" href="#kv-KvDb-flush">kv.KvDb.flush</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/db.blood#L904" target="_blank" rel="noopener" title="kv.KvDb.flush on GitHub">pkg/kv/db.blood ↗</a></div>

```blood sig
pub fn kv.KvDb.flush(mut db: KvDb) needs { std.sys.Fs } fails { Error }
```

Flushes `MemTable` to an `L0` `B2SST01` table (WiscKey-separating values `>= blob_threshold`),
writes and opens the replacement `WalWriter` before committing `MANIFEST`/`CURRENT`, and runs
opportunistic `auto_compact` with fault isolation once the flush is committed. An ambiguous
`CURRENT` swap or a failed durable cleanup of a staged newer manifest (`dirty == true`)
poisons the handle; pre-commit errors leave
`old_wal_id` and `db.mem` intact, and post-commit `auto_compact` errors never poison `db.wal`
or report a committed flush as failed.

<div class="ref-item" id="kv-KvDb-fsck" data-of="kv.KvDb"><a class="ref-name" href="#kv-KvDb-fsck">kv.KvDb.fsck</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/db.blood#L1177" target="_blank" rel="noopener" title="kv.KvDb.fsck on GitHub">pkg/kv/db.blood ↗</a></div>

```blood sig
pub fn kv.KvDb.fsck(db: KvDb) needs { std.sys.Fs } fails { Error }
```

Full integrity check: verifies 32-byte `BLAKE3` seals on every SSTable and blob file.

<div class="ref-item" id="kv-KvDb-get" data-of="kv.KvDb"><a class="ref-name" href="#kv-KvDb-get">kv.KvDb.get</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/db.blood#L761" target="_blank" rel="noopener" title="kv.KvDb.get on GitHub">pkg/kv/db.blood ↗</a></div>

```blood sig
pub fn kv.KvDb.get(mut db: KvDb, key: [u8]) -> Option<Vec<u8>> needs { std.sys.Fs } fails { Error }
```

<div class="ref-item" id="kv-KvDb-get_at" data-of="kv.KvDb"><a class="ref-name" href="#kv-KvDb-get_at">kv.KvDb.get_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/db.blood#L742" target="_blank" rel="noopener" title="kv.KvDb.get_at on GitHub">pkg/kv/db.blood ↗</a></div>

```blood sig
pub fn kv.KvDb.get_at(mut db: KvDb, key: [u8], snap: Snapshot) -> Option<Vec<u8>> needs { std.sys.Fs } fails { Error }
```

Return an owned value using the handle's scratch buffers. As before, bypass the block
cache and verify the block on first touch, including on pread backings. A snapshot from
another handle fails with `Error.Usage` without consuming it.

<div class="ref-item" id="kv-KvDb-get_at_into" data-of="kv.KvDb"><a class="ref-name" href="#kv-KvDb-get_at_into">kv.KvDb.get_at_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/db.blood#L728" target="_blank" rel="noopener" title="kv.KvDb.get_at_into on GitHub">pkg/kv/db.blood ↗</a></div>

```blood sig
pub fn kv.KvDb.get_at_into(mut db: KvDb, key: [u8], snap: Snapshot, mut out: std.bytes.Bytes) -> bool needs { std.sys.Fs } fails { Error }
```

Zero-allocation warm point lookup at `snap` (reuses `db.scratch`, `db.cache`, and the table
handle's verified-block bits, so an already-confirmed block is never re-hashed). A snapshot
from another handle fails with `Error.Usage` without consuming it.

<div class="ref-item" id="kv-KvDb-get_into" data-of="kv.KvDb"><a class="ref-name" href="#kv-KvDb-get_into">kv.KvDb.get_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/db.blood#L735" target="_blank" rel="noopener" title="kv.KvDb.get_into on GitHub">pkg/kv/db.blood ↗</a></div>

```blood sig
pub fn kv.KvDb.get_into(mut db: KvDb, key: [u8], mut out: std.bytes.Bytes) -> bool needs { std.sys.Fs } fails { Error }
```

Zero-allocation warm point lookup at the latest committed sequence.

<div class="ref-item" id="kv-KvDb-is_poisoned" data-of="kv.KvDb"><a class="ref-name" href="#kv-KvDb-is_poisoned">kv.KvDb.is_poisoned</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/db.blood#L1170" target="_blank" rel="noopener" title="kv.KvDb.is_poisoned on GitHub">pkg/kv/db.blood ↗</a></div>

```blood sig
pub fn kv.KvDb.is_poisoned(db: KvDb) -> bool
```

<div class="ref-item" id="kv-KvDb-open" data-of="kv.KvDb"><a class="ref-name" href="#kv-KvDb-open">kv.KvDb.open</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/db.blood#L376" target="_blank" rel="noopener" title="kv.KvDb.open on GitHub">pkg/kv/db.blood ↗</a></div>

```blood sig
pub fn kv.KvDb.open(dir: str) -> KvDb needs { std.sys.Fs } fails { Error }
```

Opens or creates a database at `dir` with default `Config` using pure `std.sys.Fs` (works on host OS and `SimFs`).

<div class="ref-item" id="kv-KvDb-open_mapped" data-of="kv.KvDb"><a class="ref-name" href="#kv-KvDb-open_mapped">kv.KvDb.open_mapped</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/db.blood#L636" target="_blank" rel="noopener" title="kv.KvDb.open_mapped on GitHub">pkg/kv/db.blood ↗</a></div>

```blood sig
pub fn kv.KvDb.open_mapped(dir: str, config: Config) -> KvDb needs { std.sys.Fs } fails { Error }
```

Opens `dir` and maps all immutable SSTables and blob files via `std.sys.Fs.mmap_ro_fd`,
failing on any `Error.Io` or `Error.Corrupt` (like `KvDb.remap_tables`). Subsequent `flush`,
`compact`, and `blob_gc` calls on the returned handle also map newly installed SSTables and
blob files from their held descriptors before commit and validate them under `verify_on_open`
(`.Fast` checks SST metadata and blob header/trailer; `.Full` re-hashes the whole mapped file).
Unlike initial open and `remap_tables`, those later installs keep `Pread` when mapping fails
with `Error.Io`, while still failing `Error.Corrupt` on mismatched or invalid maps.

<div class="ref-item" id="kv-KvDb-open_with" data-of="kv.KvDb"><a class="ref-name" href="#kv-KvDb-open_with">kv.KvDb.open_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/db.blood#L334" target="_blank" rel="noopener" title="kv.KvDb.open_with on GitHub">pkg/kv/db.blood ↗</a></div>

```blood sig
pub fn kv.KvDb.open_with(dir: str, config: Config) -> KvDb needs { std.sys.Fs } fails { Error }
```

Opens or creates a database at `dir` with explicit `config` using pure `std.sys.Fs` (works on host OS and `SimFs`).

<div class="ref-item" id="kv-KvDb-put" data-of="kv.KvDb"><a class="ref-name" href="#kv-KvDb-put">kv.KvDb.put</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/db.blood#L856" target="_blank" rel="noopener" title="kv.KvDb.put on GitHub">pkg/kv/db.blood ↗</a></div>

```blood sig
pub fn kv.KvDb.put(mut db: KvDb, key: [u8], val: [u8]) needs { std.sys.Fs } fails { Error }
```

<div class="ref-item" id="kv-KvDb-release_snapshot" data-of="kv.KvDb"><a class="ref-name" href="#kv-KvDb-release_snapshot">kv.KvDb.release_snapshot</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/db.blood#L783" target="_blank" rel="noopener" title="kv.KvDb.release_snapshot on GitHub">pkg/kv/db.blood ↗</a></div>

```blood sig
pub fn kv.KvDb.release_snapshot(mut db: KvDb, move snap: Snapshot) -> std.Result<(), Snapshot>
```

Releases `snap`'s pin and returns `.Ok(())`. If `snap` was created by another handle
(or a closed one), leaves this handle's pins untouched (its id comes from that handle's counter)
and returns `.Err(snap)` so the caller retains the linear handle instead of leaking its pin
while the owning handle remains open. Once an owning handle has closed, consume any remaining
snapshot with `Snapshot.release_closed`.

<div class="ref-item" id="kv-KvDb-remap_tables" data-of="kv.KvDb"><a class="ref-name" href="#kv-KvDb-remap_tables">kv.KvDb.remap_tables</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/db.blood#L586" target="_blank" rel="noopener" title="kv.KvDb.remap_tables on GitHub">pkg/kv/db.blood ↗</a></div>

```blood sig
pub fn kv.KvDb.remap_tables(mut db: KvDb) needs { std.sys.Fs } fails { Error }
```

Switches all open SSTable and blob backings to read-only `mmap_ro` (closes their fds). Each map
is made from the descriptor the handle already holds, never by reopening a path that may now
name another file, and is validated (lengths, footers, seals as `verify_on_open` asks) before
it replaces the old backing. Every verified-block bit is cleared: the mapped bytes are checked
again on first touch.

<div class="ref-item" id="kv-KvDb-scan" data-of="kv.KvDb"><a class="ref-name" href="#kv-KvDb-scan">kv.KvDb.scan</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/db.blood#L1092" target="_blank" rel="noopener" title="kv.KvDb.scan on GitHub">pkg/kv/db.blood ↗</a></div>

```blood sig
pub fn kv.KvDb.scan(db: KvDb, from: Option<[u8]>, to: Option<[u8]>) -> Vec<Entry> needs { std.sys.Fs } fails { Error }
```

Merged live range scan in half-open `[from, to)` (`.None` is unbounded).

<div class="ref-item" id="kv-KvDb-scan_at" data-of="kv.KvDb"><a class="ref-name" href="#kv-KvDb-scan_at">kv.KvDb.scan_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/db.blood#L1101" target="_blank" rel="noopener" title="kv.KvDb.scan_at on GitHub">pkg/kv/db.blood ↗</a></div>

```blood sig
pub fn kv.KvDb.scan_at(db: KvDb, from: Option<[u8]>, to: Option<[u8]>, snap: Snapshot) -> Vec<Entry> needs { std.sys.Fs } fails { Error }
```

Merged live range scan in half-open `[from, to)` at `snap` (`.None` is unbounded). A snapshot
from another handle fails with `Error.Usage` without consuming it.

<div class="ref-item" id="kv-KvDb-scan_each" data-of="kv.KvDb"><a class="ref-name" href="#kv-KvDb-scan_each">kv.KvDb.scan_each</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/db.blood#L1127" target="_blank" rel="noopener" title="kv.KvDb.scan_each on GitHub">pkg/kv/db.blood ↗</a></div>

```blood sig
pub fn kv.KvDb.scan_each(db: KvDb, from: Option<[u8]>, to: Option<[u8]>, each: |[u8], [u8]| -> ()) -> ScanStats needs { std.sys.Fs } fails { Error }
```

Streams every live entry in half-open `[from, to)` (`.None` is unbounded) into `each` as borrowed `(key, value)` views.
Returns `ScanStats` (`rows` and total `key + value` `bytes`).

<div class="ref-item" id="kv-KvDb-scan_each_while" data-of="kv.KvDb"><a class="ref-name" href="#kv-KvDb-scan_each_while">kv.KvDb.scan_each_while</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/db.blood#L1155" target="_blank" rel="noopener" title="kv.KvDb.scan_each_while on GitHub">pkg/kv/db.blood ↗</a></div>

```blood sig
pub fn kv.KvDb.scan_each_while(db: KvDb, from: Option<[u8]>, to: Option<[u8]>, each: |[u8], [u8]| -> bool) -> ScanStats needs { std.sys.Fs } fails { Error }
```

Streams every live entry in half-open `[from, to)` (`.None` is unbounded) into `each` as borrowed
`(key, value)` views. Opening `MergeIter` seeks the first matching block of every SST intersecting
the scan range before the first callback (matching `pkg/kv/README.md`); stopping when `each`
returns `false` defers subsequent SST cursor advances, blocks, and blobs. Returns `ScanStats`
counting every row passed to `each`, including the final row where `each` returned `false`.

<div class="ref-item" id="kv-KvDb-scan_prefix" data-of="kv.KvDb"><a class="ref-name" href="#kv-KvDb-scan_prefix">kv.KvDb.scan_prefix</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/db.blood#L1109" target="_blank" rel="noopener" title="kv.KvDb.scan_prefix on GitHub">pkg/kv/db.blood ↗</a></div>

```blood sig
pub fn kv.KvDb.scan_prefix(db: KvDb, prefix: [u8]) -> Vec<Entry> needs { std.sys.Fs } fails { Error }
```

<div class="ref-item" id="kv-KvDb-scan_prefix_each" data-of="kv.KvDb"><a class="ref-name" href="#kv-KvDb-scan_prefix_each">kv.KvDb.scan_prefix_each</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/db.blood#L1115" target="_blank" rel="noopener" title="kv.KvDb.scan_prefix_each on GitHub">pkg/kv/db.blood ↗</a></div>

```blood sig
pub fn kv.KvDb.scan_prefix_each(db: KvDb, prefix: [u8], each: |[u8], [u8]| -> ()) -> ScanStats needs { std.sys.Fs } fails { Error }
```

Streams every live entry starting with `prefix` into `each` as borrowed `(key, value)` views:
no `Vec<Entry>` and no per-row allocation. Returns `ScanStats` (`rows` and total `key + value` `bytes`).

<div class="ref-item" id="kv-KvDb-scan_prefix_each_while" data-of="kv.KvDb"><a class="ref-name" href="#kv-KvDb-scan_prefix_each_while">kv.KvDb.scan_prefix_each_while</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/db.blood#L1145" target="_blank" rel="noopener" title="kv.KvDb.scan_prefix_each_while on GitHub">pkg/kv/db.blood ↗</a></div>

```blood sig
pub fn kv.KvDb.scan_prefix_each_while(db: KvDb, prefix: [u8], each: |[u8], [u8]| -> bool) -> ScanStats needs { std.sys.Fs } fails { Error }
```

Streams every live entry starting with `prefix` into `each` as borrowed `(key, value)` views.
Opening `MergeIter` seeks the first matching block of every SST intersecting the prefix range
before the first callback (matching `pkg/kv/README.md`); stopping when `each` returns `false`
defers subsequent SST cursor advances, blocks, and blobs. Returns `ScanStats` counting every row
passed to `each`, including the final row where `each` returned `false`.

<div class="ref-item" id="kv-KvDb-scan_stats" data-of="kv.KvDb"><a class="ref-name" href="#kv-KvDb-scan_stats">kv.KvDb.scan_stats</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/db.blood#L1164" target="_blank" rel="noopener" title="kv.KvDb.scan_stats on GitHub">pkg/kv/db.blood ↗</a></div>

```blood sig
pub fn kv.KvDb.scan_stats(db: KvDb) -> ScanStats needs { std.sys.Fs } fails { Error }
```

Streaming full sequential scan returning `ScanStats` (live key count and total `key + value` bytes).

<div class="ref-item" id="kv-KvDb-snapshot" data-of="kv.KvDb"><a class="ref-name" href="#kv-KvDb-snapshot">kv.KvDb.snapshot</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/db.blood#L770" target="_blank" rel="noopener" title="kv.KvDb.snapshot on GitHub">pkg/kv/db.blood ↗</a></div>

```blood sig
pub fn kv.KvDb.snapshot(mut db: KvDb) -> Snapshot
```

Registers a linear MVCC snapshot pinning `seq` until `release_snapshot(move snap)`.

<div class="ref-item" id="kv-KvDb-stats" data-of="kv.KvDb"><a class="ref-name" href="#kv-KvDb-stats">kv.KvDb.stats</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/db.blood#L1186" target="_blank" rel="noopener" title="kv.KvDb.stats on GitHub">pkg/kv/db.blood ↗</a></div>

```blood sig
pub fn kv.KvDb.stats(db: KvDb) -> Stats
```

<div class="ref-item" id="kv-KvDb-with_tx" data-of="kv.KvDb"><a class="ref-name" href="#kv-KvDb-with_tx">kv.KvDb.with_tx</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/tx.blood#L156" target="_blank" rel="noopener" title="kv.KvDb.with_tx on GitHub">pkg/kv/tx.blood ↗</a></div>

```blood sig
pub fn kv.KvDb.with_tx(mut db: KvDb, body: |mut WriteTx| -> Result<(), Error>) -> () needs { std.sys.Fs } fails { Error }
```

Runs `body` on a fresh `WriteTx` and commits it on `Ok`, handing `db` back to the caller: `db` is
borrowed, so a caller keeps owning it and can `defer KvDb.close_quiet(move db)`. `body` reports
its work as a `std.Result<(), Error>` because a linear `WriteTx` cannot be observed failing,
and a value returned from the callback would borrow the transaction it must then commit;
a body error rolls back, and a commit error hands back the poisoned `db` (failing with
`Error.Io` on confirmed rollback or `Error.CommitUnknown` when rollback truncation or its
`Stable` sync failed). Either way `db` is restored before this function fails, so the caller's
own cleanup always has a database.

<div class="ref-item" id="kv-KvDb-write_batch" data-of="kv.KvDb"><a class="ref-name" href="#kv-KvDb-write_batch">kv.KvDb.write_batch</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/db.blood#L822" target="_blank" rel="noopener" title="kv.KvDb.write_batch on GitHub">pkg/kv/db.blood ↗</a></div>

```blood sig
pub fn kv.KvDb.write_batch(mut db: KvDb, batch: WriteBatch) needs { std.sys.Fs } fails { Error }
```

<div class="ref-item" id="kv-KvDb-write_batch_with" data-of="kv.KvDb"><a class="ref-name" href="#kv-KvDb-write_batch_with">kv.KvDb.write_batch_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/db.blood#L799" target="_blank" rel="noopener" title="kv.KvDb.write_batch_with on GitHub">pkg/kv/db.blood ↗</a></div>

```blood sig
pub fn kv.KvDb.write_batch_with(mut db: KvDb, batch: WriteBatch, dur: Durability) needs { std.sys.Fs } fails { Error }
```

<div class="ref-item" id="kv-KvDb-write_group" data-of="kv.KvDb"><a class="ref-name" href="#kv-KvDb-write_group">kv.KvDb.write_group</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/db.blood#L827" target="_blank" rel="noopener" title="kv.KvDb.write_group on GitHub">pkg/kv/db.blood ↗</a></div>

```blood sig
pub fn kv.KvDb.write_group(mut db: KvDb, batches: [WriteBatch], dur: Durability) needs { std.sys.Fs } fails { Error }
```

Group-commits multiple `WriteBatch`es as a single WAL frame and single sync.

<div class="ref-item" id="kv-KvDb-write_tx" data-of="kv.KvDb"><a class="ref-name" href="#kv-KvDb-write_tx">kv.KvDb.write_tx</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/tx.blood#L140" target="_blank" rel="noopener" title="kv.KvDb.write_tx on GitHub">pkg/kv/tx.blood ↗</a></div>

```blood sig
pub fn kv.KvDb.write_tx(move db: KvDb, body: (mut WriteTx) -> Result<(), Error>) -> TxOutcome needs { std.sys.Fs }
```

Runs `body` inside a linear `WriteTx`, committing on `Ok` or rolling back on `Err`.

</div>

<div class="ref-item" id="kv-ManifestState"><a class="ref-name" href="#kv-ManifestState">kv.ManifestState</a><a class="ref-of" href="#of-kv-ManifestState">6 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/manifest.blood#L16" target="_blank" rel="noopener" title="kv.ManifestState on GitHub">pkg/kv/manifest.blood ↗</a></div>

```blood sig
pub struct kv.ManifestState { version_id: u32, next_seq: u64, flushed_seq: u64, wal_id: u32, next_file_id: u32, levels: std.Vec<std.Vec<SstFileMeta>>, blobs: std.Vec<BlobFileMeta> }
```

<div class="ref-members" id="of-kv-ManifestState">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="kv-ManifestState-alloc_id" data-of="kv.ManifestState"><a class="ref-name" href="#kv-ManifestState-alloc_id">kv.ManifestState.alloc_id</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/manifest.blood#L46" target="_blank" rel="noopener" title="kv.ManifestState.alloc_id on GitHub">pkg/kv/manifest.blood ↗</a></div>

```blood sig
pub fn kv.ManifestState.alloc_id(mut st: ManifestState) -> u32 fails { Error }
```

<div class="ref-item" id="kv-ManifestState-bootstrap" data-of="kv.ManifestState"><a class="ref-name" href="#kv-ManifestState-bootstrap">kv.ManifestState.bootstrap</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/manifest.blood#L37" target="_blank" rel="noopener" title="kv.ManifestState.bootstrap on GitHub">pkg/kv/manifest.blood ↗</a></div>

```blood sig
pub fn kv.ManifestState.bootstrap() -> ManifestState
```

Pre-bootstrap state committed as the initial empty `MANIFEST`/`CURRENT` before creating the
first active WAL segment (`wal_id == 0` until the segment is created, opened, and committed).

<div class="ref-item" id="kv-ManifestState-empty" data-of="kv.ManifestState"><a class="ref-name" href="#kv-ManifestState-empty">kv.ManifestState.empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/manifest.blood#L26" target="_blank" rel="noopener" title="kv.ManifestState.empty on GitHub">pkg/kv/manifest.blood ↗</a></div>

```blood sig
pub fn kv.ManifestState.empty() -> ManifestState
```

<div class="ref-item" id="kv-ManifestState-has_blob" data-of="kv.ManifestState"><a class="ref-name" href="#kv-ManifestState-has_blob">kv.ManifestState.has_blob</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/manifest.blood#L60" target="_blank" rel="noopener" title="kv.ManifestState.has_blob on GitHub">pkg/kv/manifest.blood ↗</a></div>

```blood sig
pub fn kv.ManifestState.has_blob(st: ManifestState, id: u32) -> bool
```

<div class="ref-item" id="kv-ManifestState-has_sst" data-of="kv.ManifestState"><a class="ref-name" href="#kv-ManifestState-has_sst">kv.ManifestState.has_sst</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/manifest.blood#L53" target="_blank" rel="noopener" title="kv.ManifestState.has_sst on GitHub">pkg/kv/manifest.blood ↗</a></div>

```blood sig
pub fn kv.ManifestState.has_sst(st: ManifestState, id: u32) -> bool
```

<div class="ref-item" id="kv-ManifestState-total_sst_count" data-of="kv.ManifestState"><a class="ref-name" href="#kv-ManifestState-total_sst_count">kv.ManifestState.total_sst_count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/manifest.blood#L65" target="_blank" rel="noopener" title="kv.ManifestState.total_sst_count on GitHub">pkg/kv/manifest.blood ↗</a></div>

```blood sig
pub fn kv.ManifestState.total_sst_count(st: ManifestState) -> u64
```

</div>

<div class="ref-item" id="kv-MemIter"><a class="ref-name" href="#kv-MemIter">kv.MemIter</a><a class="ref-of" href="#of-kv-MemIter">8 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/memtable.blood#L33" target="_blank" rel="noopener" title="kv.MemIter on GitHub">pkg/kv/memtable.blood ↗</a></div>

```blood sig
pub struct kv.MemIter
```

<div class="ref-members" id="of-kv-MemIter">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="kv-MemIter-kind" data-of="kv.MemIter"><a class="ref-name" href="#kv-MemIter-kind">kv.MemIter.kind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/memtable.blood#L347" target="_blank" rel="noopener" title="kv.MemIter.kind on GitHub">pkg/kv/memtable.blood ↗</a></div>

```blood sig
pub fn kv.MemIter.kind(it: MemIter) -> ValueKind
```

<div class="ref-item" id="kv-MemIter-new" data-of="kv.MemIter"><a class="ref-name" href="#kv-MemIter-new">kv.MemIter.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/memtable.blood#L324" target="_blank" rel="noopener" title="kv.MemIter.new on GitHub">pkg/kv/memtable.blood ↗</a></div>

```blood sig
pub fn kv.MemIter.new() -> MemIter
```

<div class="ref-item" id="kv-MemIter-next" data-of="kv.MemIter"><a class="ref-name" href="#kv-MemIter-next">kv.MemIter.next</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/memtable.blood#L413" target="_blank" rel="noopener" title="kv.MemIter.next on GitHub">pkg/kv/memtable.blood ↗</a></div>

```blood sig
pub fn kv.MemIter.next(mut it: MemIter, m: MemTable) fails { Error }
```

<div class="ref-item" id="kv-MemIter-prefix_be" data-of="kv.MemIter"><a class="ref-name" href="#kv-MemIter-prefix_be">kv.MemIter.prefix_be</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/memtable.blood#L348" target="_blank" rel="noopener" title="kv.MemIter.prefix_be on GitHub">pkg/kv/memtable.blood ↗</a></div>

```blood sig
pub fn kv.MemIter.prefix_be(it: MemIter) -> u64
```

<div class="ref-item" id="kv-MemIter-seek" data-of="kv.MemIter"><a class="ref-name" href="#kv-MemIter-seek">kv.MemIter.seek</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/memtable.blood#L401" target="_blank" rel="noopener" title="kv.MemIter.seek on GitHub">pkg/kv/memtable.blood ↗</a></div>

```blood sig
pub fn kv.MemIter.seek(mut it: MemIter, m: MemTable, target: [u8]) fails { Error }
```

<div class="ref-item" id="kv-MemIter-seek_first" data-of="kv.MemIter"><a class="ref-name" href="#kv-MemIter-seek_first">kv.MemIter.seek_first</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/memtable.blood#L388" target="_blank" rel="noopener" title="kv.MemIter.seek_first on GitHub">pkg/kv/memtable.blood ↗</a></div>

```blood sig
pub fn kv.MemIter.seek_first(mut it: MemIter, m: MemTable) fails { Error }
```

<div class="ref-item" id="kv-MemIter-seq" data-of="kv.MemIter"><a class="ref-name" href="#kv-MemIter-seq">kv.MemIter.seq</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/memtable.blood#L346" target="_blank" rel="noopener" title="kv.MemIter.seq on GitHub">pkg/kv/memtable.blood ↗</a></div>

```blood sig
pub fn kv.MemIter.seq(it: MemIter) -> u64
```

<div class="ref-item" id="kv-MemIter-valid" data-of="kv.MemIter"><a class="ref-name" href="#kv-MemIter-valid">kv.MemIter.valid</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/memtable.blood#L334" target="_blank" rel="noopener" title="kv.MemIter.valid on GitHub">pkg/kv/memtable.blood ↗</a></div>

```blood sig
pub fn kv.MemIter.valid(it: MemIter) -> bool
```

</div>

<div class="ref-item" id="kv-MemTable"><a class="ref-name" href="#kv-MemTable">kv.MemTable</a><a class="ref-of" href="#of-kv-MemTable">10 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/memtable.blood#L24" target="_blank" rel="noopener" title="kv.MemTable on GitHub">pkg/kv/memtable.blood ↗</a></div>

```blood sig
pub struct kv.MemTable
```

<div class="ref-members" id="of-kv-MemTable">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="kv-MemTable-byte_size" data-of="kv.MemTable"><a class="ref-name" href="#kv-MemTable-byte_size">kv.MemTable.byte_size</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/memtable.blood#L63" target="_blank" rel="noopener" title="kv.MemTable.byte_size on GitHub">pkg/kv/memtable.blood ↗</a></div>

```blood sig
pub fn kv.MemTable.byte_size(m: MemTable) -> u64
```

<div class="ref-item" id="kv-MemTable-clear" data-of="kv.MemTable"><a class="ref-name" href="#kv-MemTable-clear">kv.MemTable.clear</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/memtable.blood#L68" target="_blank" rel="noopener" title="kv.MemTable.clear on GitHub">pkg/kv/memtable.blood ↗</a></div>

```blood sig
pub fn kv.MemTable.clear(mut m: MemTable)
```

Resets all 4 shards while retaining the record arena and page buffers for warm reuse.

<div class="ref-item" id="kv-MemTable-entry_count" data-of="kv.MemTable"><a class="ref-name" href="#kv-MemTable-entry_count">kv.MemTable.entry_count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/memtable.blood#L64" target="_blank" rel="noopener" title="kv.MemTable.entry_count on GitHub">pkg/kv/memtable.blood ↗</a></div>

```blood sig
pub fn kv.MemTable.entry_count(m: MemTable) -> u64
```

<div class="ref-item" id="kv-MemTable-get_into" data-of="kv.MemTable"><a class="ref-name" href="#kv-MemTable-get_into">kv.MemTable.get_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/memtable.blood#L318" target="_blank" rel="noopener" title="kv.MemTable.get_into on GitHub">pkg/kv/memtable.blood ↗</a></div>

```blood sig
pub fn kv.MemTable.get_into(m: MemTable, user_key: [u8], snap_seq: u64, mut out: std.bytes.Bytes) -> LookupHit fails { Error }
```

Zero-allocation point lookup in the MemTable at snap_seq.

<div class="ref-item" id="kv-MemTable-is_empty" data-of="kv.MemTable"><a class="ref-name" href="#kv-MemTable-is_empty">kv.MemTable.is_empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/memtable.blood#L65" target="_blank" rel="noopener" title="kv.MemTable.is_empty on GitHub">pkg/kv/memtable.blood ↗</a></div>

```blood sig
pub fn kv.MemTable.is_empty(m: MemTable) -> bool
```

<div class="ref-item" id="kv-MemTable-iter_key" data-of="kv.MemTable"><a class="ref-name" href="#kv-MemTable-iter_key">kv.MemTable.iter_key</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/memtable.blood#L338" target="_blank" rel="noopener" title="kv.MemTable.iter_key on GitHub">pkg/kv/memtable.blood ↗</a></div>

```blood sig
pub fn kv.MemTable.iter_key(m: MemTable, it: MemIter) -> [u8]
```

Borrow the picked record from the same unmodified table passed to seek/next.
The iterator owns only offsets, so flushing a large value needs no intermediate copy.

<div class="ref-item" id="kv-MemTable-iter_val" data-of="kv.MemTable"><a class="ref-name" href="#kv-MemTable-iter_val">kv.MemTable.iter_val</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/memtable.blood#L342" target="_blank" rel="noopener" title="kv.MemTable.iter_val on GitHub">pkg/kv/memtable.blood ↗</a></div>

```blood sig
pub fn kv.MemTable.iter_val(m: MemTable, it: MemIter) -> [u8]
```

<div class="ref-item" id="kv-MemTable-new" data-of="kv.MemTable"><a class="ref-name" href="#kv-MemTable-new">kv.MemTable.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/memtable.blood#L48" target="_blank" rel="noopener" title="kv.MemTable.new on GitHub">pkg/kv/memtable.blood ↗</a></div>

```blood sig
pub fn kv.MemTable.new() -> MemTable
```

<div class="ref-item" id="kv-MemTable-put" data-of="kv.MemTable"><a class="ref-name" href="#kv-MemTable-put">kv.MemTable.put</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/memtable.blood#L238" target="_blank" rel="noopener" title="kv.MemTable.put on GitHub">pkg/kv/memtable.blood ↗</a></div>

```blood sig
pub fn kv.MemTable.put(mut m: MemTable, user_key: [u8], seq: u64, kind: ValueKind, val: [u8]) requires seq <= MAX_SEQ
```

Insert the record once, then index it by offset in its hash shard.

<div class="ref-item" id="kv-MemTable-with_capacity" data-of="kv.MemTable"><a class="ref-name" href="#kv-MemTable-with_capacity">kv.MemTable.with_capacity</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/memtable.blood#L52" target="_blank" rel="noopener" title="kv.MemTable.with_capacity on GitHub">pkg/kv/memtable.blood ↗</a></div>

```blood sig
pub fn kv.MemTable.with_capacity(cap: u64) -> MemTable
```

The shards share one append-only record arena in bounded chunks. Growing it never
copies earlier values or doubles a mostly full memtable for one last batch.

</div>

<div class="ref-item" id="kv-OpenBlob"><a class="ref-name" href="#kv-OpenBlob">kv.OpenBlob</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/config.blood#L93" target="_blank" rel="noopener" title="kv.OpenBlob on GitHub">pkg/kv/config.blood ↗</a></div>

```blood sig
pub struct kv.OpenBlob { id: u32, seal: [u8; 32], .. }
```

<div class="ref-item" id="kv-OpenTable"><a class="ref-name" href="#kv-OpenTable">kv.OpenTable</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/config.blood#L72" target="_blank" rel="noopener" title="kv.OpenTable on GitHub">pkg/kv/config.blood ↗</a></div>

```blood sig
pub struct kv.OpenTable { id: u32, meta: TableMeta, bit_off: u64, idx_prefixes: std.Vec<u64>, idx_pfx: std.bytes.Bytes, .. }
```

- `bit_off: u64`: Base bit of this table's blocks in `KvDb.verified` (`block idx` = `bit_off + idx`).
- `idx_prefixes: std.Vec<u64>`: Compact per-block index for `Mapped`/`Mem` tables and `Pread` tables with resident `meta_bytes` (empty for empty tables and `Pread` tables over `SST_STREAM_BOUND`): `[0..bc)` holds 8-byte fence-key prefixes past `idx_pfx`; when `len == 2 * bc`, `[bc..2*bc)` holds validated packed `(block_off << 24) | block_len` spans; when `len == 2 * bc + 128`, the final 128 words pack a 256-bucket `u32` fanout on the first byte past `idx_pfx`.

<div class="ref-item" id="kv-ScanStats"><a class="ref-name" href="#kv-ScanStats">kv.ScanStats</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/config.blood#L101" target="_blank" rel="noopener" title="kv.ScanStats on GitHub">pkg/kv/config.blood ↗</a></div>

```blood sig
pub struct kv.ScanStats { rows: u64, bytes: u64 }
```

Row and total `key + value` byte counts returned by streaming scans and `scan_stats`.

<div class="ref-item" id="kv-Snapshot"><a class="ref-name" href="#kv-Snapshot">kv.Snapshot</a><a class="ref-of" href="#of-kv-Snapshot">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/db.blood#L6" target="_blank" rel="noopener" title="kv.Snapshot on GitHub">pkg/kv/db.blood ↗</a></div>

```blood sig
pub linear struct kv.Snapshot
```

A pinned MVCC sequence. Only `KvDb.snapshot` makes one, and `db_token` names the handle
that did, so a snapshot can never release a pin it does not own.

<div class="ref-members" id="of-kv-Snapshot">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="kv-Snapshot-release_closed" data-of="kv.Snapshot"><a class="ref-name" href="#kv-Snapshot-release_closed">kv.Snapshot.release_closed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/db.blood#L13" target="_blank" rel="noopener" title="kv.Snapshot.release_closed on GitHub">pkg/kv/db.blood ↗</a></div>

```blood sig
pub fn kv.Snapshot.release_closed(move snap: Snapshot) -> std.Result<(), Snapshot>
```

Consumes `snap` when its owning `KvDb` has already been closed, returning `.Ok(())`.
While the owning handle is still open, returns `.Err(snap)` unchanged so a live MVCC pin
can only be released through `KvDb.release_snapshot`.

<div class="ref-item" id="kv-Snapshot-seq" data-of="kv.Snapshot"><a class="ref-name" href="#kv-Snapshot-seq">kv.Snapshot.seq</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/db.blood#L8" target="_blank" rel="noopener" title="kv.Snapshot.seq on GitHub">pkg/kv/db.blood ↗</a></div>

```blood sig
pub fn kv.Snapshot.seq(snap: Snapshot) -> u64
```

</div>

<div class="ref-item" id="kv-SstBuilder"><a class="ref-name" href="#kv-SstBuilder">kv.SstBuilder</a><a class="ref-of" href="#of-kv-SstBuilder">11 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/sst/builder.blood#L130" target="_blank" rel="noopener" title="kv.SstBuilder on GitHub">pkg/kv/sst/builder.blood ↗</a></div>

```blood sig
pub struct kv.SstBuilder
```

<div class="ref-members" id="of-kv-SstBuilder">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="kv-SstBuilder-add" data-of="kv.SstBuilder"><a class="ref-name" href="#kv-SstBuilder-add">kv.SstBuilder.add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/sst/builder.blood#L227" target="_blank" rel="noopener" title="kv.SstBuilder.add on GitHub">pkg/kv/sst/builder.blood ↗</a></div>

```blood sig
pub fn kv.SstBuilder.add(mut b: SstBuilder, user_key: [u8], seq: u64, kind: ValueKind, val: [u8]) fails { Error }
```

Appends one sorted internal entry `(user_key, seq, kind, val)`.
Requires `user_key` non-decreasing and strictly decreasing `seq` for equal `user_key`s.
Every `u32` the table records (a block frame's length, a fence offset, the block count) is
checked here, before the entry goes in: a table that cannot hold it fails `Exhausted` instead
of sealing a wrapped length under a valid seal.

<div class="ref-item" id="kv-SstBuilder-entries" data-of="kv.SstBuilder"><a class="ref-name" href="#kv-SstBuilder-entries">kv.SstBuilder.entries</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/sst/builder.blood#L285" target="_blank" rel="noopener" title="kv.SstBuilder.entries on GitHub">pkg/kv/sst/builder.blood ↗</a></div>

```blood sig
pub fn kv.SstBuilder.entries(b: SstBuilder) -> u64
```

<div class="ref-item" id="kv-SstBuilder-estimated_file_bytes" data-of="kv.SstBuilder"><a class="ref-name" href="#kv-SstBuilder-estimated_file_bytes">kv.SstBuilder.estimated_file_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/sst/builder.blood#L290" target="_blank" rel="noopener" title="kv.SstBuilder.estimated_file_bytes on GitHub">pkg/kv/sst/builder.blood ↗</a></div>

```blood sig
pub fn kv.SstBuilder.estimated_file_bytes(b: SstBuilder) -> u64
```

Absolute bytes the table will occupy when finished, including what already left memory.

<div class="ref-item" id="kv-SstBuilder-finish_built" data-of="kv.SstBuilder"><a class="ref-name" href="#kv-SstBuilder-finish_built">kv.SstBuilder.finish_built</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/sst/builder.blood#L434" target="_blank" rel="noopener" title="kv.SstBuilder.finish_built on GitHub">pkg/kv/sst/builder.blood ↗</a></div>

```blood sig
pub fn kv.SstBuilder.finish_built(move b: SstBuilder) -> BuiltSst
```

Finalizes the `B2SST01` table with its key bounds, `TableMeta`, and 32-byte domain `BLAKE3` seal.

<div class="ref-item" id="kv-SstBuilder-finish_vec" data-of="kv.SstBuilder"><a class="ref-name" href="#kv-SstBuilder-finish_vec">kv.SstBuilder.finish_vec</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/sst/builder.blood#L439" target="_blank" rel="noopener" title="kv.SstBuilder.finish_vec on GitHub">pkg/kv/sst/builder.blood ↗</a></div>

```blood sig
pub fn kv.SstBuilder.finish_vec(move b: SstBuilder) -> Vec<u8>
```

Finalizes the `B2SST01` table into an owned `Vec<u8>` sealed with a 32-byte domain `BLAKE3` seal.

<div class="ref-item" id="kv-SstBuilder-flushed_bytes" data-of="kv.SstBuilder"><a class="ref-name" href="#kv-SstBuilder-flushed_bytes">kv.SstBuilder.flushed_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/sst/builder.blood#L300" target="_blank" rel="noopener" title="kv.SstBuilder.flushed_bytes on GitHub">pkg/kv/sst/builder.blood ↗</a></div>

```blood sig
pub fn kv.SstBuilder.flushed_bytes(b: SstBuilder) -> u64
```

Bytes already handed to a file sink (zero in memory mode).

<div class="ref-item" id="kv-SstBuilder-has_duplicates" data-of="kv.SstBuilder"><a class="ref-name" href="#kv-SstBuilder-has_duplicates">kv.SstBuilder.has_duplicates</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/sst/builder.blood#L287" target="_blank" rel="noopener" title="kv.SstBuilder.has_duplicates on GitHub">pkg/kv/sst/builder.blood ↗</a></div>

```blood sig
pub fn kv.SstBuilder.has_duplicates(b: SstBuilder) -> bool
```

<div class="ref-item" id="kv-SstBuilder-new" data-of="kv.SstBuilder"><a class="ref-name" href="#kv-SstBuilder-new">kv.SstBuilder.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/sst/builder.blood#L157" target="_blank" rel="noopener" title="kv.SstBuilder.new on GitHub">pkg/kv/sst/builder.blood ↗</a></div>

```blood sig
pub fn kv.SstBuilder.new(options: SstOptions) -> SstBuilder fails { Error }
```

<div class="ref-item" id="kv-SstBuilder-out_view" data-of="kv.SstBuilder"><a class="ref-name" href="#kv-SstBuilder-out_view">kv.SstBuilder.out_view</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/sst/builder.blood#L303" target="_blank" rel="noopener" title="kv.SstBuilder.out_view on GitHub">pkg/kv/sst/builder.blood ↗</a></div>

```blood sig
pub fn kv.SstBuilder.out_view(b: SstBuilder) -> [u8]
```

<div class="ref-item" id="kv-SstBuilder-ready" data-of="kv.SstBuilder"><a class="ref-name" href="#kv-SstBuilder-ready">kv.SstBuilder.ready</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/sst/builder.blood#L296" target="_blank" rel="noopener" title="kv.SstBuilder.ready on GitHub">pkg/kv/sst/builder.blood ↗</a></div>

```blood sig
pub fn kv.SstBuilder.ready(b: SstBuilder) -> bool
```

Whether streaming mode should hand `out` to its file now.

<div class="ref-item" id="kv-SstBuilder-with_capacity" data-of="kv.SstBuilder"><a class="ref-name" href="#kv-SstBuilder-with_capacity">kv.SstBuilder.with_capacity</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/sst/builder.blood#L153" target="_blank" rel="noopener" title="kv.SstBuilder.with_capacity on GitHub">pkg/kv/sst/builder.blood ↗</a></div>

```blood sig
pub fn kv.SstBuilder.with_capacity(options: SstOptions, est_bytes: u64, est_keys: u64) -> SstBuilder fails { Error }
```

</div>

<div class="ref-item" id="kv-SstFileMeta"><a class="ref-name" href="#kv-SstFileMeta">kv.SstFileMeta</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/config.blood#L40" target="_blank" rel="noopener" title="kv.SstFileMeta on GitHub">pkg/kv/config.blood ↗</a></div>

```blood sig
pub struct kv.SstFileMeta { id: u32, level: u8, file_size: u64, entries: u64, min_seq: u64, max_seq: u64, min_key: std.Vec<u8>, max_key: std.Vec<u8>, seal: [u8; 32] }
```

<div class="ref-item" id="kv-SstOptions"><a class="ref-name" href="#kv-SstOptions">kv.SstOptions</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/types.blood#L175" target="_blank" rel="noopener" title="kv.SstOptions on GitHub">pkg/kv/types.blood ↗</a></div>

```blood sig
pub struct kv.SstOptions { block_size: u64, bits_per_key: u32, checksum: ChecksumKind, compression: CompressionKind }
```

<div class="ref-item" id="kv-SstReader"><a class="ref-name" href="#kv-SstReader">kv.SstReader</a><a class="ref-of" href="#of-kv-SstReader">7 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/sst.blood#L4" target="_blank" rel="noopener" title="kv.SstReader on GitHub">pkg/kv/sst.blood ↗</a></div>

```blood sig
pub linear struct kv.SstReader
```

<div class="ref-members" id="of-kv-SstReader">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="kv-SstReader-close" data-of="kv.SstReader"><a class="ref-name" href="#kv-SstReader-close">kv.SstReader.close</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/sst.blood#L155" target="_blank" rel="noopener" title="kv.SstReader.close on GitHub">pkg/kv/sst.blood ↗</a></div>

```blood sig
pub fn kv.SstReader.close(move r: SstReader) needs { std.sys.Fs } fails { Error }
```

<div class="ref-item" id="kv-SstReader-get_into" data-of="kv.SstReader"><a class="ref-name" href="#kv-SstReader-get_into">kv.SstReader.get_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/sst.blood#L570" target="_blank" rel="noopener" title="kv.SstReader.get_into on GitHub">pkg/kv/sst.blood ↗</a></div>

```blood sig
pub fn kv.SstReader.get_into(r: SstReader, key: [u8], snap_seq: u64, mut scratch: std.bytes.Bytes, mut out: std.bytes.Bytes) -> LookupHit needs { std.sys.Fs } fails { Error }
```

Point lookup at `snap_seq`. Zero per-lookup heap allocations when `scratch` & `out` are warm.

<div class="ref-item" id="kv-SstReader-meta" data-of="kv.SstReader"><a class="ref-name" href="#kv-SstReader-meta">kv.SstReader.meta</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/sst.blood#L159" target="_blank" rel="noopener" title="kv.SstReader.meta on GitHub">pkg/kv/sst.blood ↗</a></div>

```blood sig
pub fn kv.SstReader.meta(r: SstReader) -> TableMeta
```

<div class="ref-item" id="kv-SstReader-open_mapped" data-of="kv.SstReader"><a class="ref-name" href="#kv-SstReader-open_mapped">kv.SstReader.open_mapped</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/sst.blood#L146" target="_blank" rel="noopener" title="kv.SstReader.open_mapped on GitHub">pkg/kv/sst.blood ↗</a></div>

```blood sig
pub fn kv.SstReader.open_mapped(path: str, verify: VerifyMode) -> SstReader needs { std.sys.Fs } fails { Error }
```

Maps `path` read-only via `std.sys.Fs.mmap_ro_fd` (descriptor map under `SystemFs`, e.g. `PROT_READ | MAP_PRIVATE` on POSIX, or an owned snapshot under `MemFs`/`SimFs`; fd closed on open).

<div class="ref-item" id="kv-SstReader-open_mem" data-of="kv.SstReader"><a class="ref-name" href="#kv-SstReader-open_mem">kv.SstReader.open_mem</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/sst.blood#L141" target="_blank" rel="noopener" title="kv.SstReader.open_mem on GitHub">pkg/kv/sst.blood ↗</a></div>

```blood sig
pub fn kv.SstReader.open_mem(move bytes: Vec<u8>, verify: VerifyMode) -> SstReader fails { Error }
```

<div class="ref-item" id="kv-SstReader-open_pread" data-of="kv.SstReader"><a class="ref-name" href="#kv-SstReader-open_pread">kv.SstReader.open_pread</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/sst.blood#L150" target="_blank" rel="noopener" title="kv.SstReader.open_pread on GitHub">pkg/kv/sst.blood ↗</a></div>

```blood sig
pub fn kv.SstReader.open_pread(path: str, verify: VerifyMode) -> SstReader needs { std.sys.Fs } fails { Error }
```

<div class="ref-item" id="kv-SstReader-verify_file" data-of="kv.SstReader"><a class="ref-name" href="#kv-SstReader-verify_file">kv.SstReader.verify_file</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/sst.blood#L168" target="_blank" rel="noopener" title="kv.SstReader.verify_file on GitHub">pkg/kv/sst.blood ↗</a></div>

```blood sig
pub fn kv.SstReader.verify_file(r: SstReader) needs { std.sys.Fs } fails { Error }
```

</div>

<div class="ref-item" id="kv-SstSink"><a class="ref-name" href="#kv-SstSink">kv.SstSink</a><a class="ref-of" href="#of-kv-SstSink">10 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/sst/builder.blood#L523" target="_blank" rel="noopener" title="kv.SstSink on GitHub">pkg/kv/sst/builder.blood ↗</a></div>

```blood sig
pub struct kv.SstSink
```

The one SST file a flush, compaction or blob GC streams into: `slot` holds zero or one open
`SstStream`, and its `mut` methods reach the stream through an index, so a rollover or a
failure closes the descriptor without ever laundering it.

<div class="ref-members" id="of-kv-SstSink">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="kv-SstSink-add" data-of="kv.SstSink"><a class="ref-name" href="#kv-SstSink-add">kv.SstSink.add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/sst/builder.blood#L540" target="_blank" rel="noopener" title="kv.SstSink.add on GitHub">pkg/kv/sst/builder.blood ↗</a></div>

```blood sig
pub fn kv.SstSink.add(mut s: SstSink, user_key: [u8], seq: u64, kind: ValueKind, val: [u8]) needs { std.sys.Fs } fails { Error }
```

Streams one sorted internal entry into the open table.

<div class="ref-item" id="kv-SstSink-close" data-of="kv.SstSink"><a class="ref-name" href="#kv-SstSink-close">kv.SstSink.close</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/sst/builder.blood#L602" target="_blank" rel="noopener" title="kv.SstSink.close on GitHub">pkg/kv/sst/builder.blood ↗</a></div>

```blood sig
pub fn kv.SstSink.close(move s: SstSink) needs { std.sys.Fs }
```

Spends the sink, aborting a stream that is still open (an error path or an unfinished run).

<div class="ref-item" id="kv-SstSink-entries" data-of="kv.SstSink"><a class="ref-name" href="#kv-SstSink-entries">kv.SstSink.entries</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/sst/builder.blood#L552" target="_blank" rel="noopener" title="kv.SstSink.entries on GitHub">pkg/kv/sst/builder.blood ↗</a></div>

```blood sig
pub fn kv.SstSink.entries(s: SstSink) -> u64
```

<div class="ref-item" id="kv-SstSink-estimated_file_bytes" data-of="kv.SstSink"><a class="ref-name" href="#kv-SstSink-estimated_file_bytes">kv.SstSink.estimated_file_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/sst/builder.blood#L562" target="_blank" rel="noopener" title="kv.SstSink.estimated_file_bytes on GitHub">pkg/kv/sst/builder.blood ↗</a></div>

```blood sig
pub fn kv.SstSink.estimated_file_bytes(s: SstSink) -> u64
```

<div class="ref-item" id="kv-SstSink-flushed_bytes" data-of="kv.SstSink"><a class="ref-name" href="#kv-SstSink-flushed_bytes">kv.SstSink.flushed_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/sst/builder.blood#L547" target="_blank" rel="noopener" title="kv.SstSink.flushed_bytes on GitHub">pkg/kv/sst/builder.blood ↗</a></div>

```blood sig
pub fn kv.SstSink.flushed_bytes(s: SstSink) -> u64
```

<div class="ref-item" id="kv-SstSink-has_duplicates" data-of="kv.SstSink"><a class="ref-name" href="#kv-SstSink-has_duplicates">kv.SstSink.has_duplicates</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/sst/builder.blood#L557" target="_blank" rel="noopener" title="kv.SstSink.has_duplicates on GitHub">pkg/kv/sst/builder.blood ↗</a></div>

```blood sig
pub fn kv.SstSink.has_duplicates(s: SstSink) -> bool
```

<div class="ref-item" id="kv-SstSink-install" data-of="kv.SstSink"><a class="ref-name" href="#kv-SstSink-install">kv.SstSink.install</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/sst/builder.blood#L582" target="_blank" rel="noopener" title="kv.SstSink.install on GitHub">pkg/kv/sst/builder.blood ↗</a></div>

```blood sig
pub fn kv.SstSink.install(mut s: SstSink, dir: str, id: u32, level: u8) -> (SstFileMeta, OpenTable) needs { std.sys.Fs } fails { Error }
```

Seals the open stream and installs it as `dir/id` at `level`.

<div class="ref-item" id="kv-SstSink-install_if_entries" data-of="kv.SstSink"><a class="ref-name" href="#kv-SstSink-install_if_entries">kv.SstSink.install_if_entries</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/sst/builder.blood#L589" target="_blank" rel="noopener" title="kv.SstSink.install_if_entries on GitHub">pkg/kv/sst/builder.blood ↗</a></div>

```blood sig
pub fn kv.SstSink.install_if_entries(mut s: SstSink, dir: str, id: u32, level: u8) -> Option<(SstFileMeta, OpenTable)> needs { std.sys.Fs } fails { Error }
```

Seals and installs the open stream only when it kept an entry; an output that filtered every
key away is dropped and answers `None`.

<div class="ref-item" id="kv-SstSink-new" data-of="kv.SstSink"><a class="ref-name" href="#kv-SstSink-new">kv.SstSink.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/sst/builder.blood#L527" target="_blank" rel="noopener" title="kv.SstSink.new on GitHub">pkg/kv/sst/builder.blood ↗</a></div>

```blood sig
pub fn kv.SstSink.new() -> SstSink
```

<div class="ref-item" id="kv-SstSink-open" data-of="kv.SstSink"><a class="ref-name" href="#kv-SstSink-open">kv.SstSink.open</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/sst/builder.blood#L532" target="_blank" rel="noopener" title="kv.SstSink.open on GitHub">pkg/kv/sst/builder.blood ↗</a></div>

```blood sig
pub fn kv.SstSink.open(mut s: SstSink, dir: str, id: u32, options: SstOptions, est_bytes: u64, est_keys: u64, bound: u64) needs { std.sys.Fs } fails { Error }
```

Opens `dir/id`'s `.tmp` and starts a bounded stream into it.

</div>

<div class="ref-item" id="kv-Stats"><a class="ref-name" href="#kv-Stats">kv.Stats</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/config.blood#L107" target="_blank" rel="noopener" title="kv.Stats on GitHub">pkg/kv/config.blood ↗</a></div>

```blood sig
pub struct kv.Stats { mem_bytes: u64, mem_entries: u64, next_seq: u64, flushed_seq: u64, wal_id: u32, level_counts: [u32; 5], level_bytes: [u64; 5], blob_files: u32, blob_bytes: u64, active_snapshots: u64, poisoned: bool, wal_torn_bytes: u64, auto_compact_faults: u64, last_auto_compact_fault: std.Option<Error> }
```

- `wal_torn_bytes: u64`: Bytes of torn WAL tail this handle's open cut off (0 after a clean shutdown).
- `auto_compact_faults: u64`: Count of isolated post-flush auto-compaction steps that failed on this handle.
- `last_auto_compact_fault: std.Option<Error>`: Most recent fault returned by an isolated post-flush auto-compaction step.

<div class="ref-item" id="kv-TableIter"><a class="ref-name" href="#kv-TableIter">kv.TableIter</a><a class="ref-of" href="#of-kv-TableIter">12 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/sst/iter.blood#L16" target="_blank" rel="noopener" title="kv.TableIter on GitHub">pkg/kv/sst/iter.blood ↗</a></div>

```blood sig
pub struct kv.TableIter
```

<div class="ref-members" id="of-kv-TableIter">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="kv-TableIter-blob_ptr" data-of="kv.TableIter"><a class="ref-name" href="#kv-TableIter-blob_ptr">kv.TableIter.blob_ptr</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/sst/iter.blood#L96" target="_blank" rel="noopener" title="kv.TableIter.blob_ptr on GitHub">pkg/kv/sst/iter.blood ↗</a></div>

```blood sig
pub fn kv.TableIter.blob_ptr(it: TableIter) -> BlobPtr fails { Error }
```

<div class="ref-item" id="kv-TableIter-key_view" data-of="kv.TableIter"><a class="ref-name" href="#kv-TableIter-key_view">kv.TableIter.key_view</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/sst/iter.blood#L80" target="_blank" rel="noopener" title="kv.TableIter.key_view on GitHub">pkg/kv/sst/iter.blood ↗</a></div>

```blood sig
pub fn kv.TableIter.key_view(it: TableIter) -> [u8]
```

<div class="ref-item" id="kv-TableIter-kind" data-of="kv.TableIter"><a class="ref-name" href="#kv-TableIter-kind">kv.TableIter.kind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/sst/iter.blood#L91" target="_blank" rel="noopener" title="kv.TableIter.kind on GitHub">pkg/kv/sst/iter.blood ↗</a></div>

```blood sig
pub fn kv.TableIter.kind(it: TableIter) -> ValueKind
```

<div class="ref-item" id="kv-TableIter-new" data-of="kv.TableIter"><a class="ref-name" href="#kv-TableIter-new">kv.TableIter.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/sst/iter.blood#L71" target="_blank" rel="noopener" title="kv.TableIter.new on GitHub">pkg/kv/sst/iter.blood ↗</a></div>

```blood sig
pub fn kv.TableIter.new(snap_seq: u64) -> TableIter
```

<div class="ref-item" id="kv-TableIter-new_raw" data-of="kv.TableIter"><a class="ref-name" href="#kv-TableIter-new_raw">kv.TableIter.new_raw</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/sst/iter.blood#L74" target="_blank" rel="noopener" title="kv.TableIter.new_raw on GitHub">pkg/kv/sst/iter.blood ↗</a></div>

```blood sig
pub fn kv.TableIter.new_raw() -> TableIter
```

Creates an iterator that yields every internal entry (`Put`, `Delete`, `BlobRef`) uncollapsed.

<div class="ref-item" id="kv-TableIter-next" data-of="kv.TableIter"><a class="ref-name" href="#kv-TableIter-next">kv.TableIter.next</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/sst/iter.blood#L269" target="_blank" rel="noopener" title="kv.TableIter.next on GitHub">pkg/kv/sst/iter.blood ↗</a></div>

```blood sig
pub fn kv.TableIter.next(mut it: TableIter, r: SstReader) needs { std.sys.Fs } fails { Error }
```

Advances to the next entry visible at `snap_seq`.

<div class="ref-item" id="kv-TableIter-prefix_be" data-of="kv.TableIter"><a class="ref-name" href="#kv-TableIter-prefix_be">kv.TableIter.prefix_be</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/sst/iter.blood#L94" target="_blank" rel="noopener" title="kv.TableIter.prefix_be on GitHub">pkg/kv/sst/iter.blood ↗</a></div>

```blood sig
pub fn kv.TableIter.prefix_be(it: TableIter) -> u64
```

<div class="ref-item" id="kv-TableIter-seek" data-of="kv.TableIter"><a class="ref-name" href="#kv-TableIter-seek">kv.TableIter.seek</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/sst/iter.blood#L264" target="_blank" rel="noopener" title="kv.TableIter.seek on GitHub">pkg/kv/sst/iter.blood ↗</a></div>

```blood sig
pub fn kv.TableIter.seek(mut it: TableIter, r: SstReader, target: [u8]) needs { std.sys.Fs } fails { Error }
```

Positions the iterator at the first entry `>= target` visible at `snap_seq`.

<div class="ref-item" id="kv-TableIter-seek_first" data-of="kv.TableIter"><a class="ref-name" href="#kv-TableIter-seek_first">kv.TableIter.seek_first</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/sst/iter.blood#L259" target="_blank" rel="noopener" title="kv.TableIter.seek_first on GitHub">pkg/kv/sst/iter.blood ↗</a></div>

```blood sig
pub fn kv.TableIter.seek_first(mut it: TableIter, r: SstReader) needs { std.sys.Fs } fails { Error }
```

Positions the iterator at the first entry visible at `snap_seq`.

<div class="ref-item" id="kv-TableIter-seq" data-of="kv.TableIter"><a class="ref-name" href="#kv-TableIter-seq">kv.TableIter.seq</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/sst/iter.blood#L88" target="_blank" rel="noopener" title="kv.TableIter.seq on GitHub">pkg/kv/sst/iter.blood ↗</a></div>

```blood sig
pub fn kv.TableIter.seq(it: TableIter) -> u64
```

<div class="ref-item" id="kv-TableIter-val_view" data-of="kv.TableIter"><a class="ref-name" href="#kv-TableIter-val_view">kv.TableIter.val_view</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/sst/iter.blood#L83" target="_blank" rel="noopener" title="kv.TableIter.val_view on GitHub">pkg/kv/sst/iter.blood ↗</a></div>

```blood sig
pub fn kv.TableIter.val_view(it: TableIter) -> [u8]
```

<div class="ref-item" id="kv-TableIter-valid" data-of="kv.TableIter"><a class="ref-name" href="#kv-TableIter-valid">kv.TableIter.valid</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/sst/iter.blood#L77" target="_blank" rel="noopener" title="kv.TableIter.valid on GitHub">pkg/kv/sst/iter.blood ↗</a></div>

```blood sig
pub fn kv.TableIter.valid(it: TableIter) -> bool
```

</div>

<div class="ref-item" id="kv-TableMeta"><a class="ref-name" href="#kv-TableMeta">kv.TableMeta</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/types.blood#L100" target="_blank" rel="noopener" title="kv.TableMeta on GitHub">pkg/kv/types.blood ↗</a></div>

```blood sig
pub struct kv.TableMeta { entries: u64, min_seq: u64, max_seq: u64, block_count: u32, filter_blocks: u32, filter_off: u64, index_off: u64, file_len: u64, checksum: ChecksumKind, compression: CompressionKind, has_split_key: bool, meta_crc: u64, seal: [u8; 32] }
```

<div class="ref-item" id="kv-WalFrame"><a class="ref-name" href="#kv-WalFrame">kv.WalFrame</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/wal.blood#L39" target="_blank" rel="noopener" title="kv.WalFrame on GitHub">pkg/kv/wal.blood ↗</a></div>

```blood sig
pub struct kv.WalFrame { end: u64, base_seq: u64, op_count: u32, body_off: u64, body_len: u64, checksum: ChecksumKind }
```

<div class="ref-item" id="kv-WalWriter"><a class="ref-name" href="#kv-WalWriter">kv.WalWriter</a><a class="ref-of" href="#of-kv-WalWriter">10 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/wal.blood#L56" target="_blank" rel="noopener" title="kv.WalWriter on GitHub">pkg/kv/wal.blood ↗</a></div>

```blood sig
pub struct kv.WalWriter
```

<div class="ref-members" id="of-kv-WalWriter">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="kv-WalWriter-append_body" data-of="kv.WalWriter"><a class="ref-name" href="#kv-WalWriter-append_body">kv.WalWriter.append_body</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/wal.blood#L474" target="_blank" rel="noopener" title="kv.WalWriter.append_body on GitHub">pkg/kv/wal.blood ↗</a></div>

```blood sig
pub fn kv.WalWriter.append_body(mut w: WalWriter, body: [u8], op_count: u32, base_seq: u64, dur: Durability) needs { std.sys.Fs } fails { Error }
```

Appends one WAL frame after validating its header fields and body, marking the writer
`poisoned` on any I/O failure.

<div class="ref-item" id="kv-WalWriter-close" data-of="kv.WalWriter"><a class="ref-name" href="#kv-WalWriter-close">kv.WalWriter.close</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/wal.blood#L728" target="_blank" rel="noopener" title="kv.WalWriter.close on GitHub">pkg/kv/wal.blood ↗</a></div>

```blood sig
pub fn kv.WalWriter.close(move w: WalWriter) needs { std.sys.Fs } fails { Error }
```

Spends the owned descriptor: unless a prior sync failure left `durability_uncertain` (in
which case writing past `written_bytes` could create a zero hole), repairs and `Stable`-syncs
any untruncated rejected tail together with any staged `Async` bytes, and otherwise flushes any
staged `Async` bytes; reports a fault if durability is uncertain, tail repair or sync fails, or
staged bytes cannot be written.

<div class="ref-item" id="kv-WalWriter-flush_pending_and_sync" data-of="kv.WalWriter"><a class="ref-name" href="#kv-WalWriter-flush_pending_and_sync">kv.WalWriter.flush_pending_and_sync</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/wal.blood#L676" target="_blank" rel="noopener" title="kv.WalWriter.flush_pending_and_sync on GitHub">pkg/kv/wal.blood ↗</a></div>

```blood sig
pub fn kv.WalWriter.flush_pending_and_sync(mut w: WalWriter) needs { std.sys.Fs } fails { Error }
```

Repairs any untruncated rejected tail, writes staged `Async` frames, and issues a `Stable`
sync. `pending_buf` and `written_bytes` advance only after `sync` succeeds, so a sync EIO that
discards dirty pages keeps staged frames intact for retry without truncating on-disk bytes; if
unretained bytes in `synced_bytes..written_bytes` were already written, sync failure marks
`durability_uncertain` so a bare retry `sync` fails instead of claiming durability.

<div class="ref-item" id="kv-WalWriter-has_unsynced_ack" data-of="kv.WalWriter"><a class="ref-name" href="#kv-WalWriter-has_unsynced_ack">kv.WalWriter.has_unsynced_ack</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/wal.blood#L461" target="_blank" rel="noopener" title="kv.WalWriter.has_unsynced_ack on GitHub">pkg/kv/wal.blood ↗</a></div>

```blood sig
pub fn kv.WalWriter.has_unsynced_ack(w: WalWriter) -> bool
```

<div class="ref-item" id="kv-WalWriter-id" data-of="kv.WalWriter"><a class="ref-name" href="#kv-WalWriter-id">kv.WalWriter.id</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/wal.blood#L458" target="_blank" rel="noopener" title="kv.WalWriter.id on GitHub">pkg/kv/wal.blood ↗</a></div>

```blood sig
pub fn kv.WalWriter.id(w: WalWriter) -> u32
```

<div class="ref-item" id="kv-WalWriter-is_poisoned" data-of="kv.WalWriter"><a class="ref-name" href="#kv-WalWriter-is_poisoned">kv.WalWriter.is_poisoned</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/wal.blood#L459" target="_blank" rel="noopener" title="kv.WalWriter.is_poisoned on GitHub">pkg/kv/wal.blood ↗</a></div>

```blood sig
pub fn kv.WalWriter.is_poisoned(w: WalWriter) -> bool
```

<div class="ref-item" id="kv-WalWriter-mark_poisoned" data-of="kv.WalWriter"><a class="ref-name" href="#kv-WalWriter-mark_poisoned">kv.WalWriter.mark_poisoned</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/wal.blood#L463" target="_blank" rel="noopener" title="kv.WalWriter.mark_poisoned on GitHub">pkg/kv/wal.blood ↗</a></div>

```blood sig
pub fn kv.WalWriter.mark_poisoned(mut w: WalWriter)
```

<div class="ref-item" id="kv-WalWriter-needs_stable_sync" data-of="kv.WalWriter"><a class="ref-name" href="#kv-WalWriter-needs_stable_sync">kv.WalWriter.needs_stable_sync</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/wal.blood#L460" target="_blank" rel="noopener" title="kv.WalWriter.needs_stable_sync on GitHub">pkg/kv/wal.blood ↗</a></div>

```blood sig
pub fn kv.WalWriter.needs_stable_sync(w: WalWriter) -> bool
```

<div class="ref-item" id="kv-WalWriter-sync_stable" data-of="kv.WalWriter"><a class="ref-name" href="#kv-WalWriter-sync_stable">kv.WalWriter.sync_stable</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/wal.blood#L718" target="_blank" rel="noopener" title="kv.WalWriter.sync_stable on GitHub">pkg/kv/wal.blood ↗</a></div>

```blood sig
pub fn kv.WalWriter.sync_stable(mut w: WalWriter) needs { std.sys.Fs } fails { Error }
```

Forces any buffered/async WAL frames to stable storage before a `MANIFEST` commit records `next_seq`.

<div class="ref-item" id="kv-WalWriter-take_over" data-of="kv.WalWriter"><a class="ref-name" href="#kv-WalWriter-take_over">kv.WalWriter.take_over</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/wal.blood#L645" target="_blank" rel="noopener" title="kv.WalWriter.take_over on GitHub">pkg/kv/wal.blood ↗</a></div>

```blood sig
pub fn kv.WalWriter.take_over(mut w: WalWriter, move next: WalWriter) needs { std.sys.Fs }
```

Hands the writer `next`'s descriptor and counters, spending the current descriptor first. Any
staged `Async` bytes on `w` are discarded because the caller rotates only after committing the
flushed SST to `MANIFEST`; staged `Async` bytes already buffered on `next` are preserved.

</div>

<div class="ref-item" id="kv-WriteBatch"><a class="ref-name" href="#kv-WriteBatch">kv.WriteBatch</a><a class="ref-of" href="#of-kv-WriteBatch">11 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/wal.blood#L32" target="_blank" rel="noopener" title="kv.WriteBatch on GitHub">pkg/kv/wal.blood ↗</a></div>

```blood sig
pub struct kv.WriteBatch { buf: std.bytes.Bytes, .. }
```

One encoded WAL transaction batch; multiple batches coalesce in `KvDb.write_group`. An
operation the batch cannot hold (a value over `MAX_VAL_LEN`, a key over `MAX_KEY_LEN`, the
`0xffff_ffff`th operation) is not encoded: the first such fault is kept in `fault`, later
operations are dropped, and every write of the batch fails with it.

<div class="ref-members" id="of-kv-WriteBatch">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="kv-WriteBatch-append_batch" data-of="kv.WriteBatch"><a class="ref-name" href="#kv-WriteBatch-append_batch">kv.WriteBatch.append_batch</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/wal.blood#L149" target="_blank" rel="noopener" title="kv.WriteBatch.append_batch on GitHub">pkg/kv/wal.blood ↗</a></div>

```blood sig
pub fn kv.WriteBatch.append_batch(mut b: WriteBatch, other: WriteBatch)
```

Appends every operation from `other` into `b` for group-commit coalescing.

<div class="ref-item" id="kv-WriteBatch-byte_len" data-of="kv.WriteBatch"><a class="ref-name" href="#kv-WriteBatch-byte_len">kv.WriteBatch.byte_len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/wal.blood#L102" target="_blank" rel="noopener" title="kv.WriteBatch.byte_len on GitHub">pkg/kv/wal.blood ↗</a></div>

```blood sig
pub fn kv.WriteBatch.byte_len(b: WriteBatch) -> u64
```

<div class="ref-item" id="kv-WriteBatch-clear" data-of="kv.WriteBatch"><a class="ref-name" href="#kv-WriteBatch-clear">kv.WriteBatch.clear</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/wal.blood#L107" target="_blank" rel="noopener" title="kv.WriteBatch.clear on GitHub">pkg/kv/wal.blood ↗</a></div>

```blood sig
pub fn kv.WriteBatch.clear(mut b: WriteBatch)
```

<div class="ref-item" id="kv-WriteBatch-delete" data-of="kv.WriteBatch"><a class="ref-name" href="#kv-WriteBatch-delete">kv.WriteBatch.delete</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/wal.blood#L144" target="_blank" rel="noopener" title="kv.WriteBatch.delete on GitHub">pkg/kv/wal.blood ↗</a></div>

```blood sig
pub fn kv.WriteBatch.delete(mut b: WriteBatch, key: [u8])
```

<div class="ref-item" id="kv-WriteBatch-fault" data-of="kv.WriteBatch"><a class="ref-name" href="#kv-WriteBatch-fault">kv.WriteBatch.fault</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/wal.blood#L114" target="_blank" rel="noopener" title="kv.WriteBatch.fault on GitHub">pkg/kv/wal.blood ↗</a></div>

```blood sig
pub fn kv.WriteBatch.fault(b: WriteBatch) -> Option<Error>
```

The first operation this batch refused, if any (see `WriteBatch`).

<div class="ref-item" id="kv-WriteBatch-is_empty" data-of="kv.WriteBatch"><a class="ref-name" href="#kv-WriteBatch-is_empty">kv.WriteBatch.is_empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/wal.blood#L99" target="_blank" rel="noopener" title="kv.WriteBatch.is_empty on GitHub">pkg/kv/wal.blood ↗</a></div>

```blood sig
pub fn kv.WriteBatch.is_empty(b: WriteBatch) -> bool
```

<div class="ref-item" id="kv-WriteBatch-len" data-of="kv.WriteBatch"><a class="ref-name" href="#kv-WriteBatch-len">kv.WriteBatch.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/wal.blood#L96" target="_blank" rel="noopener" title="kv.WriteBatch.len on GitHub">pkg/kv/wal.blood ↗</a></div>

```blood sig
pub fn kv.WriteBatch.len(b: WriteBatch) -> u32
```

<div class="ref-item" id="kv-WriteBatch-new" data-of="kv.WriteBatch"><a class="ref-name" href="#kv-WriteBatch-new">kv.WriteBatch.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/wal.blood#L87" target="_blank" rel="noopener" title="kv.WriteBatch.new on GitHub">pkg/kv/wal.blood ↗</a></div>

```blood sig
pub fn kv.WriteBatch.new() -> WriteBatch
```

<div class="ref-item" id="kv-WriteBatch-put" data-of="kv.WriteBatch"><a class="ref-name" href="#kv-WriteBatch-put">kv.WriteBatch.put</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/wal.blood#L140" target="_blank" rel="noopener" title="kv.WriteBatch.put on GitHub">pkg/kv/wal.blood ↗</a></div>

```blood sig
pub fn kv.WriteBatch.put(mut b: WriteBatch, key: [u8], val: [u8])
```

<div class="ref-item" id="kv-WriteBatch-view_of" data-of="kv.WriteBatch"><a class="ref-name" href="#kv-WriteBatch-view_of">kv.WriteBatch.view_of</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/wal.blood#L105" target="_blank" rel="noopener" title="kv.WriteBatch.view_of on GitHub">pkg/kv/wal.blood ↗</a></div>

```blood sig
pub fn kv.WriteBatch.view_of(b: WriteBatch) -> [u8]
```

<div class="ref-item" id="kv-WriteBatch-with_capacity" data-of="kv.WriteBatch"><a class="ref-name" href="#kv-WriteBatch-with_capacity">kv.WriteBatch.with_capacity</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/wal.blood#L91" target="_blank" rel="noopener" title="kv.WriteBatch.with_capacity on GitHub">pkg/kv/wal.blood ↗</a></div>

```blood sig
pub fn kv.WriteBatch.with_capacity(cap: u64) -> WriteBatch
```

</div>

<div class="ref-item" id="kv-WriteTx"><a class="ref-name" href="#kv-WriteTx">kv.WriteTx</a><a class="ref-of" href="#of-kv-WriteTx">7 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/tx.blood#L13" target="_blank" rel="noopener" title="kv.WriteTx on GitHub">pkg/kv/tx.blood ↗</a></div>

```blood sig
pub struct kv.WriteTx
```

Compile-time linear write transaction: owns linear `KvDb`, so dropping without `commit` or
`rollback` is rejected at compile time.

<div class="ref-members" id="of-kv-WriteTx">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="kv-WriteTx-commit" data-of="kv.WriteTx"><a class="ref-name" href="#kv-WriteTx-commit">kv.WriteTx.commit</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/tx.blood#L123" target="_blank" rel="noopener" title="kv.WriteTx.commit on GitHub">pkg/kv/tx.blood ↗</a></div>

```blood sig
pub fn kv.WriteTx.commit(move tx: WriteTx) -> TxOutcome needs { std.sys.Fs }
```

Atomically commits all staged writes in one WAL frame and returns `db` in `TxOutcome`.
On commit error, `TxOutcome.Failed` carries `Error.Io` when WAL rollback succeeded and
`Error.CommitUnknown` when rollback truncation or its `Stable` sync failed (reopen to reconcile).

<div class="ref-item" id="kv-WriteTx-delete" data-of="kv.WriteTx"><a class="ref-name" href="#kv-WriteTx-delete">kv.WriteTx.delete</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/tx.blood#L107" target="_blank" rel="noopener" title="kv.WriteTx.delete on GitHub">pkg/kv/tx.blood ↗</a></div>

```blood sig
pub fn kv.WriteTx.delete(mut tx: WriteTx, key: [u8]) fails { Error }
```

Stages a delete and makes it immediately visible to `tx.get`.

<div class="ref-item" id="kv-WriteTx-get" data-of="kv.WriteTx"><a class="ref-name" href="#kv-WriteTx-get">kv.WriteTx.get</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/tx.blood#L72" target="_blank" rel="noopener" title="kv.WriteTx.get on GitHub">pkg/kv/tx.blood ↗</a></div>

```blood sig
pub fn kv.WriteTx.get(mut tx: WriteTx, key: [u8]) -> Option<Vec<u8>> needs { std.sys.Fs } fails { Error }
```

Read-your-writes lookup: inspects staged ops in `O(1)`, falling back to `db.get`.

<div class="ref-item" id="kv-WriteTx-new" data-of="kv.WriteTx"><a class="ref-name" href="#kv-WriteTx-new">kv.WriteTx.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/tx.blood#L61" target="_blank" rel="noopener" title="kv.WriteTx.new on GitHub">pkg/kv/tx.blood ↗</a></div>

```blood sig
pub fn kv.WriteTx.new(move db: KvDb) -> WriteTx
```

<div class="ref-item" id="kv-WriteTx-op_count" data-of="kv.WriteTx"><a class="ref-name" href="#kv-WriteTx-op_count">kv.WriteTx.op_count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/tx.blood#L69" target="_blank" rel="noopener" title="kv.WriteTx.op_count on GitHub">pkg/kv/tx.blood ↗</a></div>

```blood sig
pub fn kv.WriteTx.op_count(tx: WriteTx) -> u32
```

Number of staged operations in `tx`.

<div class="ref-item" id="kv-WriteTx-put" data-of="kv.WriteTx"><a class="ref-name" href="#kv-WriteTx-put">kv.WriteTx.put</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/tx.blood#L97" target="_blank" rel="noopener" title="kv.WriteTx.put on GitHub">pkg/kv/tx.blood ↗</a></div>

```blood sig
pub fn kv.WriteTx.put(mut tx: WriteTx, key: [u8], val: [u8]) fails { Error }
```

Stages an upsert and makes it immediately visible to `tx.get`.

<div class="ref-item" id="kv-WriteTx-rollback" data-of="kv.WriteTx"><a class="ref-name" href="#kv-WriteTx-rollback">kv.WriteTx.rollback</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/tx.blood#L116" target="_blank" rel="noopener" title="kv.WriteTx.rollback on GitHub">pkg/kv/tx.blood ↗</a></div>

```blood sig
pub fn kv.WriteTx.rollback(move tx: WriteTx) -> KvDb
```

Discards all staged writes and returns `db` untouched.

</div>


## Enums

<div class="ref-item" id="kv-ChecksumKind"><a class="ref-name" href="#kv-ChecksumKind">kv.ChecksumKind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/types.blood#L55" target="_blank" rel="noopener" title="kv.ChecksumKind on GitHub">pkg/kv/types.blood ↗</a></div>

```blood sig
pub enum kv.ChecksumKind { Xxh64, Blake3 }
```

<div class="ref-item" id="kv-CompressionKind"><a class="ref-name" href="#kv-CompressionKind">kv.CompressionKind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/types.blood#L58" target="_blank" rel="noopener" title="kv.CompressionKind on GitHub">pkg/kv/types.blood ↗</a></div>

```blood sig
pub enum kv.CompressionKind { None, Zstd }
```

<div class="ref-item" id="kv-Durability"><a class="ref-name" href="#kv-Durability">kv.Durability</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/config.blood#L19" target="_blank" rel="noopener" title="kv.Durability on GitHub">pkg/kv/config.blood ↗</a></div>

```blood sig
pub enum kv.Durability { Async, Ordered, Stable }
```

WAL commit durability mode: `Async` (no sync), `Ordered` (`fdatasync` / `F_BARRIERFSYNC`),
or `Stable` (`fsync` / `F_FULLFSYNC`).

<div class="ref-item" id="kv-Error"><a class="ref-name" href="#kv-Error">kv.Error</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/types.blood#L67" target="_blank" rel="noopener" title="kv.Error on GitHub">pkg/kv/types.blood ↗</a></div>

```blood sig
pub enum kv.Error { Corrupt, Io, CommitUnknown, KeyOutOfOrder, KeyTooLarge, InvalidOption, Locked, Poisoned, Exhausted, NotFound, Usage }
```

- `CommitUnknown`: A WAL append failed and its rollback truncation or `Stable` sync also failed, so the frame may remain on disk and reappear after reopen or power loss. The handle is poisoned until reopened to reconcile.

<div class="ref-item" id="kv-LookupHit"><a class="ref-name" href="#kv-LookupHit">kv.LookupHit</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/types.blood#L183" target="_blank" rel="noopener" title="kv.LookupHit on GitHub">pkg/kv/types.blood ↗</a></div>

```blood sig
pub enum kv.LookupHit { Missing, Deleted { seq: u64 }, Put { seq: u64 }, BlobRef { seq: u64, ptr: BlobPtr } }
```

<div class="ref-item" id="kv-TxOutcome"><a class="ref-name" href="#kv-TxOutcome">kv.TxOutcome</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/tx.blood#L5" target="_blank" rel="noopener" title="kv.TxOutcome on GitHub">pkg/kv/tx.blood ↗</a></div>

```blood sig
pub enum kv.TxOutcome { Committed { db: KvDb }, RolledBack { db: KvDb, fault: Error }, Failed { db: KvDb, fault: Error } }
```

<div class="ref-item" id="kv-ValueKind"><a class="ref-name" href="#kv-ValueKind">kv.ValueKind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/types.blood#L61" target="_blank" rel="noopener" title="kv.ValueKind on GitHub">pkg/kv/types.blood ↗</a></div>

```blood sig
pub enum kv.ValueKind { Put, Delete, BlobRef }
```

<div class="ref-item" id="kv-VerifyMode"><a class="ref-name" href="#kv-VerifyMode">kv.VerifyMode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/types.blood#L64" target="_blank" rel="noopener" title="kv.VerifyMode on GitHub">pkg/kv/types.blood ↗</a></div>

```blood sig
pub enum kv.VerifyMode { Fast, Full }
```


## Functions

<div class="ref-item" id="kv-internal-encode_manifest"><a class="ref-name" href="#kv-internal-encode_manifest">kv.internal.encode_manifest</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/manifest.blood" target="_blank" rel="noopener" title="kv.internal.encode_manifest on GitHub">pkg/kv/manifest.blood ↗</a></div>

```blood sig
pub fn kv.internal.encode_manifest(st: ManifestState) -> Vec<u8>
```

<div class="ref-item" id="kv-internal-fs_refuse_symlink"><a class="ref-name" href="#kv-internal-fs_refuse_symlink">kv.internal.fs_refuse_symlink</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/config.blood" target="_blank" rel="noopener" title="kv.internal.fs_refuse_symlink on GitHub">pkg/kv/config.blood ↗</a></div>

```blood sig
pub fn kv.internal.fs_refuse_symlink(path: str) needs { std.sys.Fs } fails { Error }
```

Refuses anything but a regular file or nothing at `path`, judged without following a final
link (`stat` answers for the entry itself): a symlink fails `Io`, a directory or other node
`Corrupt`, and a path that cannot be examined fails `Io` rather than passing unchecked.

<div class="ref-item" id="kv-internal-manifest_load"><a class="ref-name" href="#kv-internal-manifest_load">kv.internal.manifest_load</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/manifest.blood" target="_blank" rel="noopener" title="kv.internal.manifest_load on GitHub">pkg/kv/manifest.blood ↗</a></div>

```blood sig
pub fn kv.internal.manifest_load(dir: str) -> Option<ManifestState> needs { std.sys.Fs } fails { Error }
```

Loads `CURRENT` and its sealed `MANIFEST-<id>`. When `CURRENT` is absent, removes only engine
temp files and answers `None`, refusing `open` with `Error.Corrupt` if any committed
`MANIFEST-*`, `*.sst`, `*.b2b`, `*.wal`/`*.log`, or `.torn-*` artifact is present.

<div class="ref-item" id="kv-internal-poison"><a class="ref-name" href="#kv-internal-poison">kv.internal.poison</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/db.blood" target="_blank" rel="noopener" title="kv.internal.poison on GitHub">pkg/kv/db.blood ↗</a></div>

```blood sig
pub fn kv.internal.poison(mut db: KvDb)
```

<div class="ref-item" id="kv-internal-wal_encode_frame_into"><a class="ref-name" href="#kv-internal-wal_encode_frame_into">kv.internal.wal_encode_frame_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/wal.blood" target="_blank" rel="noopener" title="kv.internal.wal_encode_frame_into on GitHub">pkg/kv/wal.blood ↗</a></div>

```blood sig
pub fn kv.internal.wal_encode_frame_into(body: [u8], op_count: u32, base_seq: u64, csum: ChecksumKind, mut out: std.bytes.Bytes)
```

Encodes a complete checksummed frame in one reservation, as an `Async` append writes it.
The bytes are the frame itself; `wal_mark_into` lays them out with their sector marks.

<div class="ref-item" id="kv-internal-wal_frame_at"><a class="ref-name" href="#kv-internal-wal_frame_at">kv.internal.wal_frame_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/wal.blood" target="_blank" rel="noopener" title="kv.internal.wal_frame_at on GitHub">pkg/kv/wal.blood ↗</a></div>

```blood sig
pub fn kv.internal.wal_frame_at(bytes: [u8], at: u64) -> Option<WalFrame>
```

Decodes and checksum-verifies the single complete frame at `at`, or `None`.

<div class="ref-item" id="kv-internal-wal_open"><a class="ref-name" href="#kv-internal-wal_open">kv.internal.wal_open</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/wal.blood" target="_blank" rel="noopener" title="kv.internal.wal_open on GitHub">pkg/kv/wal.blood ↗</a></div>

```blood sig
pub fn kv.internal.wal_open(path: str, wal_id: u32, checksum: ChecksumKind, initial_len: u64) -> WalWriter needs { std.sys.Fs } fails { Error }
```

Package-internal shorthand for [`kv.internal.wal_open_pinned`](pkg-kv.html#kv-internal-wal_open_pinned) without an expected `FileId`.
Length must equal `initial_len` in `kv.internal.WAL_SEG_HEADER_LEN..=std.sys.MAX_FILE_LEN`;
header contents are not validated.

<div class="ref-item" id="kv-internal-wal_open_pinned"><a class="ref-name" href="#kv-internal-wal_open_pinned">kv.internal.wal_open_pinned</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/wal.blood" target="_blank" rel="noopener" title="kv.internal.wal_open_pinned on GitHub">pkg/kv/wal.blood ↗</a></div>

```blood sig
pub fn kv.internal.wal_open_pinned(path: str, wal_id: u32, checksum: ChecksumKind, initial_len: u64, expected_id: Option<std.sys.FileId>) -> WalWriter needs { std.sys.Fs } fails { Error }
```

Package-internal helper that opens an existing WAL segment for positional `write_at` appends
starting at `initial_len` without following a trailing symlink. Fails `Io` if `initial_len` is
outside `kv.internal.WAL_SEG_HEADER_LEN..=std.sys.MAX_FILE_LEN`, the file does not have one
known hard link, or the opened descriptor's `stat_fd` length differs from `initial_len`
(validates length only, not header contents).
Segments are created by `KvDb.open` or by durably writing the bytes returned by `wal_encode_seg_header`; callers must hold an external
single-writer lock (such as `KvDb`'s `LOCK`) because positional writes do not use `O_APPEND`.

<div class="ref-item" id="kv-repair_current"><a class="ref-name" href="#kv-repair_current">kv.repair_current</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/manifest.blood#L620" target="_blank" rel="noopener" title="kv.repair_current on GitHub">pkg/kv/manifest.blood ↗</a></div>

```blood sig
pub fn kv.repair_current(dir: str) -> u32 needs { std.sys.Fs } fails { Error }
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


## Constants

<div class="ref-item" id="kv-DEFAULT_BITS_PER_KEY"><a class="ref-name" href="#kv-DEFAULT_BITS_PER_KEY">kv.DEFAULT_BITS_PER_KEY</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/types.blood#L34" target="_blank" rel="noopener" title="kv.DEFAULT_BITS_PER_KEY on GitHub">pkg/kv/types.blood ↗</a></div>

```blood sig
pub const kv.DEFAULT_BITS_PER_KEY: u32
```

<div class="ref-item" id="kv-DEFAULT_BLOB_FILE_MAX"><a class="ref-name" href="#kv-DEFAULT_BLOB_FILE_MAX">kv.DEFAULT_BLOB_FILE_MAX</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/config.blood#L7" target="_blank" rel="noopener" title="kv.DEFAULT_BLOB_FILE_MAX on GitHub">pkg/kv/config.blood ↗</a></div>

```blood sig
pub const kv.DEFAULT_BLOB_FILE_MAX: u64
```

<div class="ref-item" id="kv-DEFAULT_BLOB_THRESHOLD"><a class="ref-name" href="#kv-DEFAULT_BLOB_THRESHOLD">kv.DEFAULT_BLOB_THRESHOLD</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/config.blood#L6" target="_blank" rel="noopener" title="kv.DEFAULT_BLOB_THRESHOLD on GitHub">pkg/kv/config.blood ↗</a></div>

```blood sig
pub const kv.DEFAULT_BLOB_THRESHOLD: u64
```

<div class="ref-item" id="kv-DEFAULT_BLOCK_SIZE"><a class="ref-name" href="#kv-DEFAULT_BLOCK_SIZE">kv.DEFAULT_BLOCK_SIZE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/types.blood#L33" target="_blank" rel="noopener" title="kv.DEFAULT_BLOCK_SIZE on GitHub">pkg/kv/types.blood ↗</a></div>

```blood sig
pub const kv.DEFAULT_BLOCK_SIZE: u64
```

<div class="ref-item" id="kv-DEFAULT_CACHE_SLOTS"><a class="ref-name" href="#kv-DEFAULT_CACHE_SLOTS">kv.DEFAULT_CACHE_SLOTS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/config.blood#L13" target="_blank" rel="noopener" title="kv.DEFAULT_CACHE_SLOTS on GitHub">pkg/kv/config.blood ↗</a></div>

```blood sig
pub const kv.DEFAULT_CACHE_SLOTS: u64
```

<div class="ref-item" id="kv-DEFAULT_COLD_BLOCK_SIZE"><a class="ref-name" href="#kv-DEFAULT_COLD_BLOCK_SIZE">kv.DEFAULT_COLD_BLOCK_SIZE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/config.blood#L12" target="_blank" rel="noopener" title="kv.DEFAULT_COLD_BLOCK_SIZE on GitHub">pkg/kv/config.blood ↗</a></div>

```blood sig
pub const kv.DEFAULT_COLD_BLOCK_SIZE: u64
```

<div class="ref-item" id="kv-DEFAULT_L0_TRIGGER"><a class="ref-name" href="#kv-DEFAULT_L0_TRIGGER">kv.DEFAULT_L0_TRIGGER</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/config.blood#L8" target="_blank" rel="noopener" title="kv.DEFAULT_L0_TRIGGER on GitHub">pkg/kv/config.blood ↗</a></div>

```blood sig
pub const kv.DEFAULT_L0_TRIGGER: u32
```

<div class="ref-item" id="kv-DEFAULT_L1_MAX_BYTES"><a class="ref-name" href="#kv-DEFAULT_L1_MAX_BYTES">kv.DEFAULT_L1_MAX_BYTES</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/config.blood#L9" target="_blank" rel="noopener" title="kv.DEFAULT_L1_MAX_BYTES on GitHub">pkg/kv/config.blood ↗</a></div>

```blood sig
pub const kv.DEFAULT_L1_MAX_BYTES: u64
```

<div class="ref-item" id="kv-DEFAULT_LEVEL_RATIO"><a class="ref-name" href="#kv-DEFAULT_LEVEL_RATIO">kv.DEFAULT_LEVEL_RATIO</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/config.blood#L10" target="_blank" rel="noopener" title="kv.DEFAULT_LEVEL_RATIO on GitHub">pkg/kv/config.blood ↗</a></div>

```blood sig
pub const kv.DEFAULT_LEVEL_RATIO: u64
```

<div class="ref-item" id="kv-DEFAULT_MEMTABLE_BYTES"><a class="ref-name" href="#kv-DEFAULT_MEMTABLE_BYTES">kv.DEFAULT_MEMTABLE_BYTES</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/config.blood#L5" target="_blank" rel="noopener" title="kv.DEFAULT_MEMTABLE_BYTES on GitHub">pkg/kv/config.blood ↗</a></div>

```blood sig
pub const kv.DEFAULT_MEMTABLE_BYTES: u64
```

<div class="ref-item" id="kv-DEFAULT_TARGET_FILE_BYTES"><a class="ref-name" href="#kv-DEFAULT_TARGET_FILE_BYTES">kv.DEFAULT_TARGET_FILE_BYTES</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/config.blood#L11" target="_blank" rel="noopener" title="kv.DEFAULT_TARGET_FILE_BYTES on GitHub">pkg/kv/config.blood ↗</a></div>

```blood sig
pub const kv.DEFAULT_TARGET_FILE_BYTES: u64
```

<div class="ref-item" id="kv-internal-FLAG_SPLIT_KEY"><a class="ref-name" href="#kv-internal-FLAG_SPLIT_KEY">kv.internal.FLAG_SPLIT_KEY</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/types.blood" target="_blank" rel="noopener" title="kv.internal.FLAG_SPLIT_KEY on GitHub">pkg/kv/types.blood ↗</a></div>

```blood sig
pub const kv.internal.FLAG_SPLIT_KEY: u32
```

<div class="ref-item" id="kv-internal-SST_FOOTER_CRC_AT"><a class="ref-name" href="#kv-internal-SST_FOOTER_CRC_AT">kv.internal.SST_FOOTER_CRC_AT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/types.blood" target="_blank" rel="noopener" title="kv.internal.SST_FOOTER_CRC_AT on GitHub">pkg/kv/types.blood ↗</a></div>

```blood sig
pub const kv.internal.SST_FOOTER_CRC_AT: u64
```

<div class="ref-item" id="kv-internal-SST_FOOTER_CRC_SPAN"><a class="ref-name" href="#kv-internal-SST_FOOTER_CRC_SPAN">kv.internal.SST_FOOTER_CRC_SPAN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/types.blood" target="_blank" rel="noopener" title="kv.internal.SST_FOOTER_CRC_SPAN on GitHub">pkg/kv/types.blood ↗</a></div>

```blood sig
pub const kv.internal.SST_FOOTER_CRC_SPAN: u64
```

<div class="ref-item" id="kv-internal-SST_FOOTER_FLAGS_AT"><a class="ref-name" href="#kv-internal-SST_FOOTER_FLAGS_AT">kv.internal.SST_FOOTER_FLAGS_AT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/types.blood" target="_blank" rel="noopener" title="kv.internal.SST_FOOTER_FLAGS_AT on GitHub">pkg/kv/types.blood ↗</a></div>

```blood sig
pub const kv.internal.SST_FOOTER_FLAGS_AT: u64
```

<div class="ref-item" id="kv-internal-SST_FOOTER_LEN"><a class="ref-name" href="#kv-internal-SST_FOOTER_LEN">kv.internal.SST_FOOTER_LEN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/types.blood" target="_blank" rel="noopener" title="kv.internal.SST_FOOTER_LEN on GitHub">pkg/kv/types.blood ↗</a></div>

```blood sig
pub const kv.internal.SST_FOOTER_LEN: u64
```

<div class="ref-item" id="kv-internal-WAL_HEADER_LEN"><a class="ref-name" href="#kv-internal-WAL_HEADER_LEN">kv.internal.WAL_HEADER_LEN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/wal.blood" target="_blank" rel="noopener" title="kv.internal.WAL_HEADER_LEN on GitHub">pkg/kv/wal.blood ↗</a></div>

```blood sig
pub const kv.internal.WAL_HEADER_LEN: u64
```

<div class="ref-item" id="kv-internal-WAL_OP_HDR_LEN"><a class="ref-name" href="#kv-internal-WAL_OP_HDR_LEN">kv.internal.WAL_OP_HDR_LEN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/wal.blood" target="_blank" rel="noopener" title="kv.internal.WAL_OP_HDR_LEN on GitHub">pkg/kv/wal.blood ↗</a></div>

```blood sig
pub const kv.internal.WAL_OP_HDR_LEN: u64
```

<div class="ref-item" id="kv-internal-WAL_SEG_HEADER_LEN"><a class="ref-name" href="#kv-internal-WAL_SEG_HEADER_LEN">kv.internal.WAL_SEG_HEADER_LEN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/wal.blood" target="_blank" rel="noopener" title="kv.internal.WAL_SEG_HEADER_LEN on GitHub">pkg/kv/wal.blood ↗</a></div>

```blood sig
pub const kv.internal.WAL_SEG_HEADER_LEN: u64
```

<div class="ref-item" id="kv-MAX_KEY_LEN"><a class="ref-name" href="#kv-MAX_KEY_LEN">kv.MAX_KEY_LEN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/types.blood#L35" target="_blank" rel="noopener" title="kv.MAX_KEY_LEN on GitHub">pkg/kv/types.blood ↗</a></div>

```blood sig
pub const kv.MAX_KEY_LEN: u64
```

<div class="ref-item" id="kv-MAX_SEQ"><a class="ref-name" href="#kv-MAX_SEQ">kv.MAX_SEQ</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/types.blood#L40" target="_blank" rel="noopener" title="kv.MAX_SEQ on GitHub">pkg/kv/types.blood ↗</a></div>

```blood sig
pub const kv.MAX_SEQ: u64
```


## Trait implementations

<p class="ref-impls"><code id="kv-Eq_for_BlobPtr">std.Eq for kv.BlobPtr</code> <code id="kv-Eq_for_CacheStats">std.Eq for kv.CacheStats</code> <code id="kv-Eq_for_ChecksumKind">std.Eq for kv.ChecksumKind</code> <code id="kv-Eq_for_CompressionKind">std.Eq for kv.CompressionKind</code> <code id="kv-Eq_for_DupState">std.Eq for kv.DupState</code> <code id="kv-Eq_for_Durability">std.Eq for kv.Durability</code> <code id="kv-Eq_for_Error">std.Eq for kv.Error</code> <code id="kv-Eq_for_LookupHit">std.Eq for kv.LookupHit</code> <code id="kv-Eq_for_ScanBounds">std.Eq for kv.ScanBounds</code> <code id="kv-Eq_for_StepOutcome">std.Eq for kv.StepOutcome</code> <code id="kv-Eq_for_ValueKind">std.Eq for kv.ValueKind</code> <code id="kv-Eq_for_VerifyMode">std.Eq for kv.VerifyMode</code> <code id="kv-Show_for_BlobPtr">std.Show for kv.BlobPtr</code> <code id="kv-Show_for_CacheStats">std.Show for kv.CacheStats</code> <code id="kv-Show_for_ChecksumKind">std.Show for kv.ChecksumKind</code> <code id="kv-Show_for_CompressionKind">std.Show for kv.CompressionKind</code> <code id="kv-Show_for_Durability">std.Show for kv.Durability</code> <code id="kv-Show_for_Error">std.Show for kv.Error</code> <code id="kv-Show_for_LookupHit">std.Show for kv.LookupHit</code> <code id="kv-Show_for_ValueKind">std.Show for kv.ValueKind</code> <code id="kv-Show_for_VerifyMode">std.Show for kv.VerifyMode</code></p>


## Files

| File | Items |
|---|---|
| [pkg/kv/blob.blood](https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/blob.blood) | 7 |
| [pkg/kv/config.blood](https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/config.blood) | 19 |
| [pkg/kv/db.blood](https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/db.blood) | 42 |
| [pkg/kv/manifest.blood](https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/manifest.blood) | 10 |
| [pkg/kv/memtable.blood](https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/memtable.blood) | 20 |
| [pkg/kv/merge.blood](https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/merge.blood) | 0 |
| [pkg/kv/sst.blood](https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/sst.blood) | 8 |
| [pkg/kv/sst/builder.blood](https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/sst/builder.blood) | 25 |
| [pkg/kv/sst/cache.blood](https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/sst/cache.blood) | 0 |
| [pkg/kv/sst/iter.blood](https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/sst/iter.blood) | 13 |
| [pkg/kv/tx.blood](https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/tx.blood) | 12 |
| [pkg/kv/types.blood](https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/types.blood) | 20 |
| [pkg/kv/wal.blood](https://github.com/anomalyco/blood/blob/v0.0.26/pkg/kv/wal.blood) | 31 |
