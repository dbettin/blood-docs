---
title: bsqlite
description: Reads and writes SQLite 3 files, also from C and WebAssembly. 447 public items.
---

```sh
blood pkg add bsqlite
```

This page has the README from [pkg/bsqlite](https://github.com/anomalyco/blood/tree/v0.0.24/pkg/bsqlite) at v0.0.24, then [every public item](#api). Its code samples are upstream's and weren't compiled for this site.

| Package | What it does |
|---|---|
| `bsqlite` | Reads and writes SQLite 3 files, also from C and WebAssembly. |
| `bsqlite.cabi` | Reads and writes SQLite 3 files, also from C and WebAssembly. |
| `bsqlite.acid` |  |

Pure-Blood SQLite 3 reader, transaction engine and WAL writer. Reads real databases and uncheckpointed WAL frames, runs SQL scripts, edits B-trees page by page, and publishes via rollback journals or WAL transactions. No `unsafe`, no `.copy()`. Read [file access and limits](#file-access-and-limits) before sharing a file with SQLite.

## Quick start

CLI: `apps/bsqlite/` (`bsqlitecli.main`).

```sh
blood build bsqlitecli.main -o /tmp/bsqlite
/tmp/bsqlite [--header] [--plan] path/to/file.db ["SQL script"]
```

`--header` prints column names before each nonempty result; `--plan` prints the access path on stderr so stdout stays comparable with `sqlite3`. Stdin scripts and `:memory:` work. **A SQL error leaves stdout empty for the entire script**; an error discards the open transaction, earlier commits survive, and an open transaction at end of input rolls back.

## Library API

Dependency: `Dep { name: "bsqlite", caps: [.Clock, .Fs, .Stdio] }`. `Database` owns one validated snapshot and catalog with typed `?`/`?NNN` binding (1–32,766; values are bound, never interpolated):

```blood show
let db: bsqlite.Database = bsqlite.Database.open("/path/to/app.db")?
defer bsqlite.Database.close(move db)
let params: Vec<bsqlite.OwnedVal> = [bsqlite.OwnedVal.Int(42)]
let rows: bsqlite.RowSet = db.query_params("SELECT id, name FROM items WHERE id = ?", params.view_of())?
```

**Set the clock before using SQL dates.** Until you do, it is stopped at 2026-12-15 16:00:00 UTC, so results repeat exactly. That affects `'now'`, `CURRENT_DATE`, `CURRENT_TIME`, `CURRENT_TIMESTAMP` and columns that default to them. The clock stays at the time you set, so set it before each statement that needs the current time:

```blood show
db.set_clock_wall_ns(std.sys.Clock.wall().ns)
```

- `'localtime'` is UTC unless you call `db.set_zone_offset_s`.
- [`sql.sqlite`](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/sql/sqlite/README.md), `execute_script_stdio` and the command-line tool set the clock for you, in UTC. A script keeps the time it started.
- `execute_script` and `execute_script_in` always use the stopped clock.
- From C, `bsqlite_set_real_clock(db, 1)` turns on the current time, in UTC. `bsqlite_set_clock_ns` sets a fixed time and time-zone offset. Use that one in Wasm, where the clock otherwise stays stopped.

`Database.open` stays a reader. Writers use `open_rw(path)` or `open_writer(path, scratch)`; existing files must pass writer admission. `exec` discards output, returns the final `Outcome`, stops at first error, and does not roll back at end of input (close does). `write_tsv_params` writes bound queries. After a failed publish, close and reopen; never assume the commit is absent. Typed SQL: [pkg/sql](pkg-sql), [pkg/sql/sqlite](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/sql/sqlite/README.md); script helpers: `execute_script`, `execute_script_in`, `execute_script_stdio`.

`prepare` takes one statement (DML/DDL on a reader fails `Transaction`); handle **both** the try result and `bsqlite.Statement.finish(move st, mut db)` (consumes the linear statement even on `Failed(e)`; `WrongOwner(st)` returns it for the right database; if the parent closed first, consume orphans with `Statement.release_closed(move st)`). Many idle statements can coexist; while one yields rows, interleaved/re-entrant calls on the same database return `Busy`. A poisoned pager requires finishing all statements and closing without retry. For `RETURNING` writes, a yielded row is **not** a commit acknowledgment: `Done`, early `reset`, or `finish` completes the write once (and runs autocommit deferred FK checks) — always check its error.

Controls: `BEGIN/COMMIT/ROLLBACK`, `SAVEPOINT/RELEASE/ROLLBACK TO` (up to 64 savepoints). Default `open*` constructors currently retain an all-zero hash key; call `*_with_key(..., key: std.crypto.SipKey)` with a key from `std.sys.Random` when querying untrusted data (HashDoS protection). `open_rw_trusted` / `open_writer_trusted` skip full B-tree/freelist admission and trust secondary indexes: caller-vouched local files only. `PRAGMA integrity_check` checks live B-trees and secondary indexes, not full freelist or page ownership (`prove_free`); use `Database.open_writer` when full verification is required.

## File format and SQL support

Format follows SQLite 3: 100-byte header (page size 1→65536, format 1–2, `usable >= 480`, schema format 1–4, UTF-8), B-trees with overflow chains, and `sqlite_schema` parsing (`STRICT`, `WITHOUT ROWID`, `INTEGER PRIMARY KEY`, `COLLATE`, `DEFAULT`, generated columns, indexes, views). `-wal` verification streams with a bounded `page -> frame` map; hot rollback journals overlay read-only. Writes require UTF-8, schema format 4 or empty, `usable >= 480`, no auto-vacuum; reserved trailers are preserved; unsupported schema objects (expression indexes, non-FTS5 virtual tables) are refused on write.

**Supported:** SELECT/VALUES/non-recursive WITH, joins, set ops, subqueries (plus plain per-row correlated SELECT projection subqueries), `BINARY`/`NOCASE`/`RTRIM`, `GLOB`/`NOT GLOB`, grouping/ordering/limits, aggregates with `FILTER` (including `string_agg` without `ORDER BY`), 11 built-in window functions, SQLite scalar/JSON1/date-time functions, built-in unqualified `json_each`/`json_tree` table-valued functions (text/JSON5, including lateral joins; predicates on hidden `json`/`root` columns act as post-filters), `RETURNING`, conflict policies, upserts, foreign keys, `ALTER TABLE`, triggers, views, `VACUUM` / `VACUUM MAIN`. **Unsupported:** `WITH RECURSIVE`, `RIGHT`/`FULL`/`NATURAL` joins, `REGEXP`, `MATCH` outside non-negated FTS5 queries (including `NOT MATCH` and schema expressions), custom collations, virtual tables (except FTS5 — default content-bearing, contentless `content=''` with `contentless_delete=0|1`, and external-content `content='...'` / `content_rowid='...'`, using `[porter] [unicode61 [remove_diacritics 0|1|2]]` with `columnsize=1` and `detail=full`; other options such as `prefix=` fail — and the built-in `json_each`/`json_tree` TVFs), UTF-16, `VACUUM INTO` / `VACUUM <other>`, `ATTACH`/`DETACH`, `ANALYZE`, `EXPLAIN` (including `EXPLAIN QUERY PLAN`), `ORDER BY` inside aggregates, `json_group_array`, `json_group_object`, `json_pretty`, `jsonb_*`, super-journal, general correlated subqueries (beyond plain per-row SELECT projections); TEMP objects and trigger-body restrictions apply.

**Durability:** `PRAGMA foreign_keys` defaults OFF per connection and must be toggled outside transactions (changing it inside one is a no-op); deferred checks run at `COMMIT`, transaction-opening `RELEASE`, or autocommit completion (including `RETURNING` reset/finish), and toggling `defer_foreign_keys` off mid-transaction can forget violations. WAL commits flush every commit by default (and under explicit `FULL`/`EXTRA`). `synchronous=NORMAL` defers the WAL commit flush to checkpoint (**can lose recent commits on power failure**) and in `DELETE` mode omits the pre-arm journal sync and the post-unlink directory sync. `OFF` behaves like `NORMAL` in WAL mode (skips the per-commit drain; checkpoints still drain the log) and performs no syncs in `DELETE` mode. `fullfsync` defaults `OFF` (`fdatasync` on Linux; `F_BARRIERFSYNC` or `fsync` on macOS); when `ON` and a per-commit WAL drain runs (i.e. default/`FULL`/`EXTRA`, not `NORMAL` or `OFF`), it upgrades that drain to `fsync` on Linux or `F_FULLFSYNC` on macOS.

## File access and limits

On POSIX a read-only batch runs while SQLite commits and checkpoints in WAL mode: one snapshot per statement or one pinned snapshot for an explicit read transaction. Idle readers hold only shared presence locks, not a read mark; long transactions delay checkpoints and WAL reuse. Unrecognized rollback journals, unknown WAL versions, mismatched page sizes, or WAL headers disagreeing with a live `-shm` fail closed; contention returns `database is locked` — retry the batch. Without a live index, main plus `-wal` can be read without `-shm` (a zeroed/torn header means an empty log, as in SQLite recovery); an index appearing mid-scan discards the batch.

**Locking:** nonblocking `fcntl` open-file-description locks on Linux/macOS; a read-only `-shm` (cannot be opened writable) fails closed with `database is locked`, and a POSIX reader refuses the no-`-shm` WAL fallback when another main-file lock is visible. Rollback-mode writers hold one exclusive lease excluding all other users. POSIX WAL writers share the database, join the live `-shm`, and take the WAL write lock only per write transaction; `locking_mode=EXCLUSIVE` takes the lease at once (unlike SQLite's lazy acquire), `NORMAL` returns it. On Windows (`LockFileEx`), writers hold an exclusive main lock until close in both modes, even across `locking_mode=NORMAL`, and flush file handles with `FlushFileBuffers` (no directory sync). An idle `-shm` is pinned and invalidated by an exclusive Windows writer, while shared WAL mode, a reader seeing `-shm`, a live foreign `-shm`, a `-shm` not a whole 32 KiB multiple, or a 0-byte `-shm` (on write or checkpoint) are refused.

**Files/writes:** a lease holding its `-wal` can run statements through its descriptors after rename or unlink. On Linux and macOS, prepared DELETE-mode writes without `RETURNING` can continue editing private pages under the transaction's exclusive main lock after rename or unlink. A changed name makes commit fail before journal creation or publication. On Windows without a `-shm` file, the exclusive writer checks file identities on cache misses and before commit and checkpoint. New opens, mode switches and lease handback verify names against the descriptors. A mutable sidecar must report exactly one hard link when admitted: this includes `-shm` even for readers, and `-wal` and `-journal` for writers. The main file and read-only WAL/journal inputs may have hard links. Closing a writable connection when no other connection has the database open checkpoints committed frames into main and removes `-wal` and `-shm`; keep `-wal` with main while any connection is open or after an unclean exit. Use a private directory: admission does not prevent someone from adding links later. On POSIX, new main database files use mode `0o644` masked by umask; new `-journal`, `-wal`, and `-shm` sidecars derive their creation mode from the open main descriptor (`(mode & 0o777) | 0o600`, or `0o644` when a virtual filesystem reports mode `0`), masked by umask, and user/group ownership is not copied. On Windows, POSIX mode bits are ignored and new sidecars inherit the parent directory's ACL rather than the main file's ACL. Writes edit pages in place, keep changes private until commit, spill to scratch when full, journal overwritten pages before DELETE commits, and append page 1 last for WAL commits. Malformed input fails closed with a typed `Error`.

**WAL frame limit:** a WAL commit fails with `Error.ResourceLimit` (and leaves the committed database unchanged) when the committed frames already in the current `-wal` generation plus the pages written by the commit exceed 262,144 frames (1 GiB of page data at 4 KiB pages, excluding the 24-byte frame headers). Earlier uncheckpointed commits count toward this limit, so a transaction that fits on its own can still fail until a complete checkpoint (such as `PRAGMA wal_checkpoint(FULL)`) with no blocking readers lets the next commit reuse the WAL from frame 1. A partial checkpoint backfill pass (when a shared `PASSIVE` checkpoint stops short of the last committed frame at a reader mark) also caps distinct pages at 262,144 (`Error.ResourceLimit`); full backfills walk the existing WAL page map without that cap (bsqlite's own commits stay bounded to 262,144 frames). WAL byte-buffer replay caps distinct mapped pages at 262,144 (`Error.Unsupported`). `DELETE` journal mode does not have this frame limit.

## Foreign callers (C ABI) and Wasm

ABI version 1 exports `bsqlite_*` — **not** the SQLite C ABI — from the nested `pkg/bsqlite/cabi` package (`bsqlite.cabi`) so pure-Blood callers of `bsqlite` need no FFI authority. `blood build bsqlite.cabi --cdylib --emit-header blood_sqlite.h -o libblood_sqlite.so` generates `blood_sqlite.h` with declarations, `BSQLITE_*` constants and status codes.

- Enter each native thread with `blood_thread_enter()` (**0 on success**) and leave with `blood_thread_leave()`. Keep the originating library image loaded until all handles and threads finish. `bsqlite_abi_version()` returns `1`. **Other `bsqlite_*` calls** return `1` on success, `100`/`101` for ROW/DONE from step, negative on error, and **zero is a fatal runtime trap** — immediately inspect `blood_last_trap_code()` / `blood_last_trap_msg()`; never retry an uncertain write.
- `open` takes a nonempty NUL-free UTF-8 path and exactly READONLY or WRITER; do not mix with another engine on the same inode **in the same process**. `exec` discards rows; `prepare` takes one statement; bind slots start at 1, columns at 0; `reset` retains bindings until cleared explicitly (`bsqlite_clear_bindings`). `open_image` imports into a private memory volume without acquiring a lease on the source file; `export_image` exports only an idle, committed volume.
- Opaque `uint64_t` handles allow many idle children and one active execution; BUSY means retry, FILE_BUSY is a lock error, and an entered finalize consumes the child even on error. Buffers must be live, disjoint, and aligned; `(NULL,0)` binds **empty** TEXT/BLOB (use `bsqlite_bind_null` for NULL; `NaN` becomes NULL). Byte outputs report full length via `needed` and write only the prefix that fits; check status before use and discard even a partially written image on error. Non-integer rowid coercion (including `NULL` on `UPDATE`) returns `BSQLITE_MISMATCH` (−20), while `NULL` on `INSERT` requests an automatic ID; duplicate keys return `BSQLITE_CONSTRAINT` (−19).
- Freestanding wasm32 has no file access: one serialized owner per instance, discard after a trap, 32-bit pointers/lengths, BigInt handles/i64, little-endian, reacquire views after every call. Snapshot interface only, not file-backed WAL or durable storage.

## Interop and related packages

Run `sh pkg/bsqlite/oracle/acid.sh BSQLITE SQLITE3` with `blood` on `PATH`; see the [ACID test guide](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/oracle/bench_acid_README.md). [compat/](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/compat/README.md) is a C11 `libsqlite3` shim; [pkg/sql/sqlite](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/sql/sqlite/README.md) is the typed SQL layer.

## bsqlite.cabi

Exported C and WebAssembly ABI entry points (`bsqlite_*` functions and `BSQLITE_*` constants)
over pure `pkg/bsqlite`.

Separating these `@export` cdylib roots from `pkg/bsqlite` lets pure-Blood packages import
`bsqlite` and `sql.sqlite` without FFI authority, callback allowlists, or non-entry
`provide { std.sys.SystemFs }` blocks.

```sh
blood check pkg/bsqlite/cabi/
blood test pkg/bsqlite/cabi/
blood build bsqlite.cabi --cdylib --release --emit-header blood_sqlite.h -o libbsqlite.so
```

## API

Generated with `blood map` and `blood show` from blood 0.0.24. Parameters borrow unless the signature says `mut` or `move`.

| File | Items |
|---|---|
| [pkg/bsqlite/cabi/abi.blood](#pkg-bsqlite-cabi-abi-blood) | 81 |
| [pkg/bsqlite/database.blood](#pkg-bsqlite-database-blood) | 37 |
| [pkg/bsqlite/error.blood](#pkg-bsqlite-error-blood) | 3 |
| [pkg/bsqlite/ffi.blood](#pkg-bsqlite-ffi-blood) | 10 |
| [pkg/bsqlite/ffi/bind.blood](#pkg-bsqlite-ffi-bind-blood) | 26 |
| [pkg/bsqlite/ffi/calls.blood](#pkg-bsqlite-ffi-calls-blood) | 4 |
| [pkg/bsqlite/ffi/ext.blood](#pkg-bsqlite-ffi-ext-blood) | 16 |
| [pkg/bsqlite/ffi/registry.blood](#pkg-bsqlite-ffi-registry-blood) | 30 |
| [pkg/bsqlite/ffi/volume.blood](#pkg-bsqlite-ffi-volume-blood) | 1 |
| [pkg/bsqlite/fts5/dml_match.blood](#pkg-bsqlite-fts5-dml-match-blood) | 0 |
| [pkg/bsqlite/fts5/fts5.blood](#pkg-bsqlite-fts5-fts5-blood) | 1 |
| [pkg/bsqlite/fts5/porter.blood](#pkg-bsqlite-fts5-porter-blood) | 0 |
| [pkg/bsqlite/functions/json1/path_ops.blood](#pkg-bsqlite-functions-json1-path-ops-blood) | 0 |
| [pkg/bsqlite/functions/scalar.blood](#pkg-bsqlite-functions-scalar-blood) | 0 |
| [pkg/bsqlite/functions/scalar/format.blood](#pkg-bsqlite-functions-scalar-format-blood) | 0 |
| [pkg/bsqlite/memory.blood](#pkg-bsqlite-memory-blood) | 7 |
| [pkg/bsqlite/oracle/acid/main.blood](#pkg-bsqlite-oracle-acid-main-blood) | 1 |
| [pkg/bsqlite/output.blood](#pkg-bsqlite-output-blood) | 12 |
| [pkg/bsqlite/query.blood](#pkg-bsqlite-query-blood) | 1 |
| [pkg/bsqlite/query/compound.blood](#pkg-bsqlite-query-compound-blood) | 1 |
| [pkg/bsqlite/query/exec.blood](#pkg-bsqlite-query-exec-blood) | 6 |
| [pkg/bsqlite/query/fast_scan.blood](#pkg-bsqlite-query-fast-scan-blood) | 0 |
| [pkg/bsqlite/query/fast_scan/agg.blood](#pkg-bsqlite-query-fast-scan-agg-blood) | 0 |
| [pkg/bsqlite/query/group_scan.blood](#pkg-bsqlite-query-group-scan-blood) | 0 |
| [pkg/bsqlite/query/index.blood](#pkg-bsqlite-query-index-blood) | 2 |
| [pkg/bsqlite/query/index/plan.blood](#pkg-bsqlite-query-index-plan-blood) | 7 |
| [pkg/bsqlite/query/index/seek.blood](#pkg-bsqlite-query-index-seek-blood) | 2 |
| [pkg/bsqlite/query/join.blood](#pkg-bsqlite-query-join-blood) | 0 |
| [pkg/bsqlite/query/join/plan.blood](#pkg-bsqlite-query-join-plan-blood) | 0 |
| [pkg/bsqlite/query/local_scan.blood](#pkg-bsqlite-query-local-scan-blood) | 21 |
| [pkg/bsqlite/query/pushdown.blood](#pkg-bsqlite-query-pushdown-blood) | 0 |
| [pkg/bsqlite/query/relation.blood](#pkg-bsqlite-query-relation-blood) | 0 |
| [pkg/bsqlite/query/results.blood](#pkg-bsqlite-query-results-blood) | 1 |
| [pkg/bsqlite/query/results/project.blood](#pkg-bsqlite-query-results-project-blood) | 0 |
| [pkg/bsqlite/query/subquery.blood](#pkg-bsqlite-query-subquery-blood) | 1 |
| [pkg/bsqlite/query/subquery/row_set.blood](#pkg-bsqlite-query-subquery-row-set-blood) | 0 |
| [pkg/bsqlite/query/topk.blood](#pkg-bsqlite-query-topk-blood) | 0 |
| [pkg/bsqlite/query/window/eval.blood](#pkg-bsqlite-query-window-eval-blood) | 0 |
| [pkg/bsqlite/query/window/parse.blood](#pkg-bsqlite-query-window-parse-blood) | 2 |
| [pkg/bsqlite/schema.blood](#pkg-bsqlite-schema-blood) | 10 |
| [pkg/bsqlite/schema/catalog.blood](#pkg-bsqlite-schema-catalog-blood) | 0 |
| [pkg/bsqlite/schema/ddl.blood](#pkg-bsqlite-schema-ddl-blood) | 8 |
| [pkg/bsqlite/schema/fk/check.blood](#pkg-bsqlite-schema-fk-check-blood) | 0 |
| [pkg/bsqlite/schema/fk/debt.blood](#pkg-bsqlite-schema-fk-debt-blood) | 0 |
| [pkg/bsqlite/schema/fk/schema.blood](#pkg-bsqlite-schema-fk-schema-blood) | 0 |
| [pkg/bsqlite/schema/generated.blood](#pkg-bsqlite-schema-generated-blood) | 0 |
| [pkg/bsqlite/schema/name_sites.blood](#pkg-bsqlite-schema-name-sites-blood) | 1 |
| [pkg/bsqlite/session.blood](#pkg-bsqlite-session-blood) | 1 |
| [pkg/bsqlite/session/control.blood](#pkg-bsqlite-session-control-blood) | 0 |
| [pkg/bsqlite/session/pragma.blood](#pkg-bsqlite-session-pragma-blood) | 3 |
| [pkg/bsqlite/session/pull.blood](#pkg-bsqlite-session-pull-blood) | 0 |
| [pkg/bsqlite/session/schema_exec.blood](#pkg-bsqlite-session-schema-exec-blood) | 3 |
| [pkg/bsqlite/session/statement.blood](#pkg-bsqlite-session-statement-blood) | 5 |
| [pkg/bsqlite/session/statement/exec.blood](#pkg-bsqlite-session-statement-exec-blood) | 12 |
| [pkg/bsqlite/session/writer.blood](#pkg-bsqlite-session-writer-blood) | 0 |
| [pkg/bsqlite/sql.blood](#pkg-bsqlite-sql-blood) | 18 |
| [pkg/bsqlite/sql/clauses.blood](#pkg-bsqlite-sql-clauses-blood) | 2 |
| [pkg/bsqlite/sql/eval.blood](#pkg-bsqlite-sql-eval-blood) | 2 |
| [pkg/bsqlite/sql/lexer.blood](#pkg-bsqlite-sql-lexer-blood) | 9 |
| [pkg/bsqlite/sql/slots.blood](#pkg-bsqlite-sql-slots-blood) | 5 |
| [pkg/bsqlite/storage/admit.blood](#pkg-bsqlite-storage-admit-blood) | 0 |
| [pkg/bsqlite/storage/admit/index.blood](#pkg-bsqlite-storage-admit-index-blood) | 0 |
| [pkg/bsqlite/storage/format.blood](#pkg-bsqlite-storage-format-blood) | 20 |
| [pkg/bsqlite/storage/pager.blood](#pkg-bsqlite-storage-pager-blood) | 8 |
| [pkg/bsqlite/storage/pager/sidecars.blood](#pkg-bsqlite-storage-pager-sidecars-blood) | 2 |
| [pkg/bsqlite/storage/pool.blood](#pkg-bsqlite-storage-pool-blood) | 0 |
| [pkg/bsqlite/storage/snapshot_guard.blood](#pkg-bsqlite-storage-snapshot-guard-blood) | 1 |
| [pkg/bsqlite/storage/snapshot_guard/pin.blood](#pkg-bsqlite-storage-snapshot-guard-pin-blood) | 4 |
| [pkg/bsqlite/storage/trace.blood](#pkg-bsqlite-storage-trace-blood) | 1 |
| [pkg/bsqlite/storage/undo_journal.blood](#pkg-bsqlite-storage-undo-journal-blood) | 0 |
| [pkg/bsqlite/storage/versions.blood](#pkg-bsqlite-storage-versions-blood) | 0 |
| [pkg/bsqlite/storage/wal_write.blood](#pkg-bsqlite-storage-wal-write-blood) | 0 |
| [pkg/bsqlite/storage/wal.blood](#pkg-bsqlite-storage-wal-blood) | 16 |
| [pkg/bsqlite/storage/work.blood](#pkg-bsqlite-storage-work-blood) | 0 |
| [pkg/bsqlite/tree.blood](#pkg-bsqlite-tree-blood) | 0 |
| [pkg/bsqlite/tree/btree.blood](#pkg-bsqlite-tree-btree-blood) | 25 |
| [pkg/bsqlite/tree/bulk.blood](#pkg-bsqlite-tree-bulk-blood) | 1 |
| [pkg/bsqlite/tree/bulk/build.blood](#pkg-bsqlite-tree-bulk-build-blood) | 0 |
| [pkg/bsqlite/tree/node.blood](#pkg-bsqlite-tree-node-blood) | 1 |
| [pkg/bsqlite/tree/node/edit.blood](#pkg-bsqlite-tree-node-edit-blood) | 0 |
| [pkg/bsqlite/value.blood](#pkg-bsqlite-value-blood) | 16 |
| [pkg/bsqlite/write/fast_dml.blood](#pkg-bsqlite-write-fast-dml-blood) | 0 |
| [pkg/bsqlite/write/fast_dml/insert_stage.blood](#pkg-bsqlite-write-fast-dml-insert-stage-blood) | 0 |
| [pkg/bsqlite/write/mutation/apply.blood](#pkg-bsqlite-write-mutation-apply-blood) | 0 |
| [pkg/bsqlite/write/mutation/exec.blood](#pkg-bsqlite-write-mutation-exec-blood) | 0 |
| [pkg/bsqlite/write/trigger/events.blood](#pkg-bsqlite-write-trigger-events-blood) | 0 |
| [pkg/bsqlite/write/trigger/parse.blood](#pkg-bsqlite-write-trigger-parse-blood) | 0 |
| [pkg/bsqlite/write/upsert.blood](#pkg-bsqlite-write-upsert-blood) | 0 |
| [pkg/bsqlite/write/upsert/apply.blood](#pkg-bsqlite-write-upsert-apply-blood) | 0 |
| [pkg/bsqlite/write/view.blood](#pkg-bsqlite-write-view-blood) | 0 |

## pkg/bsqlite/cabi/abi.blood

[View this file on GitHub](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/cabi/abi.blood)

<p class="ref-kind">Constants</p>

<div class="ref-item" id="bsqlite-cabi-ABI_AMBIGUOUS"><a class="ref-name" href="#bsqlite-cabi-ABI_AMBIGUOUS">bsqlite.cabi.ABI_AMBIGUOUS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/cabi/abi.blood#L59" target="_blank" rel="noopener" aria-label="bsqlite.cabi.ABI_AMBIGUOUS on GitHub">source ↗</a></div>

```blood sig
pub const ABI_AMBIGUOUS: i32
```

<div class="ref-item" id="bsqlite-cabi-ABI_BLOB"><a class="ref-name" href="#bsqlite-cabi-ABI_BLOB">bsqlite.cabi.ABI_BLOB</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/cabi/abi.blood#L17" target="_blank" rel="noopener" aria-label="bsqlite.cabi.ABI_BLOB on GitHub">source ↗</a></div>

```blood sig
pub const ABI_BLOB: u32
```

<div class="ref-item" id="bsqlite-cabi-ABI_BUSY"><a class="ref-name" href="#bsqlite-cabi-ABI_BUSY">bsqlite.cabi.ABI_BUSY</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/cabi/abi.blood#L31" target="_blank" rel="noopener" aria-label="bsqlite.cabi.ABI_BUSY on GitHub">source ↗</a></div>

```blood sig
pub const ABI_BUSY: i32
```

<div class="ref-item" id="bsqlite-cabi-ABI_CONSTRAINT"><a class="ref-name" href="#bsqlite-cabi-ABI_CONSTRAINT">bsqlite.cabi.ABI_CONSTRAINT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/cabi/abi.blood#L45" target="_blank" rel="noopener" aria-label="bsqlite.cabi.ABI_CONSTRAINT on GitHub">source ↗</a></div>

```blood sig
pub const ABI_CONSTRAINT: i32
```

<div class="ref-item" id="bsqlite-cabi-ABI_CORRUPT"><a class="ref-name" href="#bsqlite-cabi-ABI_CORRUPT">bsqlite.cabi.ABI_CORRUPT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/cabi/abi.blood#L37" target="_blank" rel="noopener" aria-label="bsqlite.cabi.ABI_CORRUPT on GitHub">source ↗</a></div>

```blood sig
pub const ABI_CORRUPT: i32
```

<div class="ref-item" id="bsqlite-cabi-ABI_DONE"><a class="ref-name" href="#bsqlite-cabi-ABI_DONE">bsqlite.cabi.ABI_DONE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/cabi/abi.blood#L27" target="_blank" rel="noopener" aria-label="bsqlite.cabi.ABI_DONE on GitHub">source ↗</a></div>

```blood sig
pub const ABI_DONE: i32
```

<div class="ref-item" id="bsqlite-cabi-ABI_FILE_BUSY"><a class="ref-name" href="#bsqlite-cabi-ABI_FILE_BUSY">bsqlite.cabi.ABI_FILE_BUSY</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/cabi/abi.blood#L33" target="_blank" rel="noopener" aria-label="bsqlite.cabi.ABI_FILE_BUSY on GitHub">source ↗</a></div>

```blood sig
pub const ABI_FILE_BUSY: i32
```

<div class="ref-item" id="bsqlite-cabi-ABI_FLOAT"><a class="ref-name" href="#bsqlite-cabi-ABI_FLOAT">bsqlite.cabi.ABI_FLOAT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/cabi/abi.blood#L13" target="_blank" rel="noopener" aria-label="bsqlite.cabi.ABI_FLOAT on GitHub">source ↗</a></div>

```blood sig
pub const ABI_FLOAT: u32
```

<div class="ref-item" id="bsqlite-cabi-ABI_FULL"><a class="ref-name" href="#bsqlite-cabi-ABI_FULL">bsqlite.cabi.ABI_FULL</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/cabi/abi.blood#L41" target="_blank" rel="noopener" aria-label="bsqlite.cabi.ABI_FULL on GitHub">source ↗</a></div>

```blood sig
pub const ABI_FULL: i32
```

<div class="ref-item" id="bsqlite-cabi-ABI_INTEGER"><a class="ref-name" href="#bsqlite-cabi-ABI_INTEGER">bsqlite.cabi.ABI_INTEGER</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/cabi/abi.blood#L11" target="_blank" rel="noopener" aria-label="bsqlite.cabi.ABI_INTEGER on GitHub">source ↗</a></div>

```blood sig
pub const ABI_INTEGER: u32
```

<div class="ref-item" id="bsqlite-cabi-ABI_IO"><a class="ref-name" href="#bsqlite-cabi-ABI_IO">bsqlite.cabi.ABI_IO</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/cabi/abi.blood#L35" target="_blank" rel="noopener" aria-label="bsqlite.cabi.ABI_IO on GitHub">source ↗</a></div>

```blood sig
pub const ABI_IO: i32
```

<div class="ref-item" id="bsqlite-cabi-ABI_LIMIT"><a class="ref-name" href="#bsqlite-cabi-ABI_LIMIT">bsqlite.cabi.ABI_LIMIT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/cabi/abi.blood#L43" target="_blank" rel="noopener" aria-label="bsqlite.cabi.ABI_LIMIT on GitHub">source ↗</a></div>

```blood sig
pub const ABI_LIMIT: i32
```

<div class="ref-item" id="bsqlite-cabi-ABI_MISMATCH"><a class="ref-name" href="#bsqlite-cabi-ABI_MISMATCH">bsqlite.cabi.ABI_MISMATCH</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/cabi/abi.blood#L47" target="_blank" rel="noopener" aria-label="bsqlite.cabi.ABI_MISMATCH on GitHub">source ↗</a></div>

```blood sig
pub const ABI_MISMATCH: i32
```

<div class="ref-item" id="bsqlite-cabi-ABI_MISUSE"><a class="ref-name" href="#bsqlite-cabi-ABI_MISUSE">bsqlite.cabi.ABI_MISUSE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/cabi/abi.blood#L49" target="_blank" rel="noopener" aria-label="bsqlite.cabi.ABI_MISUSE on GitHub">source ↗</a></div>

```blood sig
pub const ABI_MISUSE: i32
```

<div class="ref-item" id="bsqlite-cabi-ABI_NOTADB"><a class="ref-name" href="#bsqlite-cabi-ABI_NOTADB">bsqlite.cabi.ABI_NOTADB</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/cabi/abi.blood#L53" target="_blank" rel="noopener" aria-label="bsqlite.cabi.ABI_NOTADB on GitHub">source ↗</a></div>

```blood sig
pub const ABI_NOTADB: i32
```

<div class="ref-item" id="bsqlite-cabi-ABI_NOTFOUND"><a class="ref-name" href="#bsqlite-cabi-ABI_NOTFOUND">bsqlite.cabi.ABI_NOTFOUND</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/cabi/abi.blood#L39" target="_blank" rel="noopener" aria-label="bsqlite.cabi.ABI_NOTFOUND on GitHub">source ↗</a></div>

```blood sig
pub const ABI_NOTFOUND: i32
```

<div class="ref-item" id="bsqlite-cabi-ABI_NULL"><a class="ref-name" href="#bsqlite-cabi-ABI_NULL">bsqlite.cabi.ABI_NULL</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/cabi/abi.blood#L19" target="_blank" rel="noopener" aria-label="bsqlite.cabi.ABI_NULL on GitHub">source ↗</a></div>

```blood sig
pub const ABI_NULL: u32
```

<div class="ref-item" id="bsqlite-cabi-ABI_OK"><a class="ref-name" href="#bsqlite-cabi-ABI_OK">bsqlite.cabi.ABI_OK</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/cabi/abi.blood#L23" target="_blank" rel="noopener" aria-label="bsqlite.cabi.ABI_OK on GitHub">source ↗</a></div>

```blood sig
pub const ABI_OK: i32
```

<div class="ref-item" id="bsqlite-cabi-ABI_OVERFLOW"><a class="ref-name" href="#bsqlite-cabi-ABI_OVERFLOW">bsqlite.cabi.ABI_OVERFLOW</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/cabi/abi.blood#L61" target="_blank" rel="noopener" aria-label="bsqlite.cabi.ABI_OVERFLOW on GitHub">source ↗</a></div>

```blood sig
pub const ABI_OVERFLOW: i32
```

<div class="ref-item" id="bsqlite-cabi-ABI_PIPE"><a class="ref-name" href="#bsqlite-cabi-ABI_PIPE">bsqlite.cabi.ABI_PIPE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/cabi/abi.blood#L65" target="_blank" rel="noopener" aria-label="bsqlite.cabi.ABI_PIPE on GitHub">source ↗</a></div>

```blood sig
pub const ABI_PIPE: i32
```

<div class="ref-item" id="bsqlite-cabi-ABI_RANGE"><a class="ref-name" href="#bsqlite-cabi-ABI_RANGE">bsqlite.cabi.ABI_RANGE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/cabi/abi.blood#L51" target="_blank" rel="noopener" aria-label="bsqlite.cabi.ABI_RANGE on GitHub">source ↗</a></div>

```blood sig
pub const ABI_RANGE: i32
```

<div class="ref-item" id="bsqlite-cabi-ABI_READER"><a class="ref-name" href="#bsqlite-cabi-ABI_READER">bsqlite.cabi.ABI_READER</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/cabi/abi.blood#L7" target="_blank" rel="noopener" aria-label="bsqlite.cabi.ABI_READER on GitHub">source ↗</a></div>

```blood sig
pub const ABI_READER: u32
```

<div class="ref-item" id="bsqlite-cabi-ABI_ROW"><a class="ref-name" href="#bsqlite-cabi-ABI_ROW">bsqlite.cabi.ABI_ROW</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/cabi/abi.blood#L25" target="_blank" rel="noopener" aria-label="bsqlite.cabi.ABI_ROW on GitHub">source ↗</a></div>

```blood sig
pub const ABI_ROW: i32
```

<div class="ref-item" id="bsqlite-cabi-ABI_SQL"><a class="ref-name" href="#bsqlite-cabi-ABI_SQL">bsqlite.cabi.ABI_SQL</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/cabi/abi.blood#L29" target="_blank" rel="noopener" aria-label="bsqlite.cabi.ABI_SQL on GitHub">source ↗</a></div>

```blood sig
pub const ABI_SQL: i32
```

<div class="ref-item" id="bsqlite-cabi-ABI_TEXT"><a class="ref-name" href="#bsqlite-cabi-ABI_TEXT">bsqlite.cabi.ABI_TEXT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/cabi/abi.blood#L15" target="_blank" rel="noopener" aria-label="bsqlite.cabi.ABI_TEXT on GitHub">source ↗</a></div>

```blood sig
pub const ABI_TEXT: u32
```

<div class="ref-item" id="bsqlite-cabi-ABI_TRAP"><a class="ref-name" href="#bsqlite-cabi-ABI_TRAP">bsqlite.cabi.ABI_TRAP</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/cabi/abi.blood#L21" target="_blank" rel="noopener" aria-label="bsqlite.cabi.ABI_TRAP on GitHub">source ↗</a></div>

```blood sig
pub const ABI_TRAP: i32
```

<div class="ref-item" id="bsqlite-cabi-ABI_TRUNCATED"><a class="ref-name" href="#bsqlite-cabi-ABI_TRUNCATED">bsqlite.cabi.ABI_TRUNCATED</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/cabi/abi.blood#L63" target="_blank" rel="noopener" aria-label="bsqlite.cabi.ABI_TRUNCATED on GitHub">source ↗</a></div>

```blood sig
pub const ABI_TRUNCATED: i32
```

<div class="ref-item" id="bsqlite-cabi-ABI_TX"><a class="ref-name" href="#bsqlite-cabi-ABI_TX">bsqlite.cabi.ABI_TX</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/cabi/abi.blood#L57" target="_blank" rel="noopener" aria-label="bsqlite.cabi.ABI_TX on GitHub">source ↗</a></div>

```blood sig
pub const ABI_TX: i32
```

<div class="ref-item" id="bsqlite-cabi-ABI_UNSUPPORTED"><a class="ref-name" href="#bsqlite-cabi-ABI_UNSUPPORTED">bsqlite.cabi.ABI_UNSUPPORTED</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/cabi/abi.blood#L55" target="_blank" rel="noopener" aria-label="bsqlite.cabi.ABI_UNSUPPORTED on GitHub">source ↗</a></div>

```blood sig
pub const ABI_UNSUPPORTED: i32
```

<div class="ref-item" id="bsqlite-cabi-ABI_WRITER"><a class="ref-name" href="#bsqlite-cabi-ABI_WRITER">bsqlite.cabi.ABI_WRITER</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/cabi/abi.blood#L9" target="_blank" rel="noopener" aria-label="bsqlite.cabi.ABI_WRITER on GitHub">source ↗</a></div>

```blood sig
pub const ABI_WRITER: u32
```

<p class="ref-kind">Functions</p>

<div class="ref-item" id="bsqlite-cabi-c_bs_abi_version"><a class="ref-name" href="#bsqlite-cabi-c_bs_abi_version">bsqlite.cabi.c_bs_abi_version</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/cabi/abi.blood#L68" target="_blank" rel="noopener" aria-label="bsqlite.cabi.c_bs_abi_version on GitHub">source ↗</a></div>

```blood sig
pub fn c_bs_abi_version() -> u32
```

<div class="ref-item" id="bsqlite-cabi-c_bs_bind_and_step"><a class="ref-name" href="#bsqlite-cabi-c_bs_bind_and_step">bsqlite.cabi.c_bs_bind_and_step</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/cabi/abi.blood#L125" target="_blank" rel="noopener" aria-label="bsqlite.cabi.c_bs_bind_and_step on GitHub">source ↗</a></div>

```blood sig
pub fn c_bs_bind_and_step(stmt: u64, flags: u32, binds: [u8], mut out_applied: u32) -> i32
```

<div class="ref-item" id="bsqlite-cabi-c_bs_bind_and_step_batch"><a class="ref-name" href="#bsqlite-cabi-c_bs_bind_and_step_batch">bsqlite.cabi.c_bs_bind_and_step_batch</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/cabi/abi.blood#L119" target="_blank" rel="noopener" aria-label="bsqlite.cabi.c_bs_bind_and_step_batch on GitHub">source ↗</a></div>

```blood sig
pub fn c_bs_bind_and_step_batch(stmt: u64, flags: u32, binds: [u8], shape: u32, mut tags: [u8], mut vals: [u64], mut bytes: [u8], mut out_applied: u32, mut out_batch: u64) -> i32
```

<div class="ref-item" id="bsqlite-cabi-c_bs_bind_blob"><a class="ref-name" href="#bsqlite-cabi-c_bs_bind_blob">bsqlite.cabi.c_bs_bind_blob</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/cabi/abi.blood#L167" target="_blank" rel="noopener" aria-label="bsqlite.cabi.c_bs_bind_blob on GitHub">source ↗</a></div>

```blood sig
pub fn c_bs_bind_blob(stmt: u64, index: u32, value: [u8]) -> i32
```

<div class="ref-item" id="bsqlite-cabi-c_bs_bind_double"><a class="ref-name" href="#bsqlite-cabi-c_bs_bind_double">bsqlite.cabi.c_bs_bind_double</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/cabi/abi.blood#L161" target="_blank" rel="noopener" aria-label="bsqlite.cabi.c_bs_bind_double on GitHub">source ↗</a></div>

```blood sig
pub fn c_bs_bind_double(stmt: u64, index: u32, value: f64) -> i32
```

<div class="ref-item" id="bsqlite-cabi-c_bs_bind_int64"><a class="ref-name" href="#bsqlite-cabi-c_bs_bind_int64">bsqlite.cabi.c_bs_bind_int64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/cabi/abi.blood#L158" target="_blank" rel="noopener" aria-label="bsqlite.cabi.c_bs_bind_int64 on GitHub">source ↗</a></div>

```blood sig
pub fn c_bs_bind_int64(stmt: u64, index: u32, value: i64) -> i32
```

<div class="ref-item" id="bsqlite-cabi-c_bs_bind_null"><a class="ref-name" href="#bsqlite-cabi-c_bs_bind_null">bsqlite.cabi.c_bs_bind_null</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/cabi/abi.blood#L155" target="_blank" rel="noopener" aria-label="bsqlite.cabi.c_bs_bind_null on GitHub">source ↗</a></div>

```blood sig
pub fn c_bs_bind_null(stmt: u64, index: u32) -> i32
```

<div class="ref-item" id="bsqlite-cabi-c_bs_bind_parameter_count"><a class="ref-name" href="#bsqlite-cabi-c_bs_bind_parameter_count">bsqlite.cabi.c_bs_bind_parameter_count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/cabi/abi.blood#L152" target="_blank" rel="noopener" aria-label="bsqlite.cabi.c_bs_bind_parameter_count on GitHub">source ↗</a></div>

```blood sig
pub fn c_bs_bind_parameter_count(stmt: u64, mut count: u32) -> i32
```

<div class="ref-item" id="bsqlite-cabi-c_bs_bind_parameter_index"><a class="ref-name" href="#bsqlite-cabi-c_bs_bind_parameter_index">bsqlite.cabi.c_bs_bind_parameter_index</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/cabi/abi.blood#L257" target="_blank" rel="noopener" aria-label="bsqlite.cabi.c_bs_bind_parameter_index on GitHub">source ↗</a></div>

```blood sig
pub fn c_bs_bind_parameter_index(stmt: u64, name: [u8], mut index: u32) -> i32
```

<div class="ref-item" id="bsqlite-cabi-c_bs_bind_parameter_name"><a class="ref-name" href="#bsqlite-cabi-c_bs_bind_parameter_name">bsqlite.cabi.c_bs_bind_parameter_name</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/cabi/abi.blood#L254" target="_blank" rel="noopener" aria-label="bsqlite.cabi.c_bs_bind_parameter_name on GitHub">source ↗</a></div>

```blood sig
pub fn c_bs_bind_parameter_name(stmt: u64, index: u32, mut out: [u8], mut needed: u64) -> i32
```

<div class="ref-item" id="bsqlite-cabi-c_bs_bind_text"><a class="ref-name" href="#bsqlite-cabi-c_bs_bind_text">bsqlite.cabi.c_bs_bind_text</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/cabi/abi.blood#L164" target="_blank" rel="noopener" aria-label="bsqlite.cabi.c_bs_bind_text on GitHub">source ↗</a></div>

```blood sig
pub fn c_bs_bind_text(stmt: u64, index: u32, value: [u8]) -> i32
```

<div class="ref-item" id="bsqlite-cabi-c_bs_busy_timeout"><a class="ref-name" href="#bsqlite-cabi-c_bs_busy_timeout">bsqlite.cabi.c_bs_busy_timeout</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/cabi/abi.blood#L200" target="_blank" rel="noopener" aria-label="bsqlite.cabi.c_bs_busy_timeout on GitHub">source ↗</a></div>

```blood sig
pub fn c_bs_busy_timeout(db: u64, timeout_ms: i64) -> i32
```

<div class="ref-item" id="bsqlite-cabi-c_bs_changes"><a class="ref-name" href="#bsqlite-cabi-c_bs_changes">bsqlite.cabi.c_bs_changes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/cabi/abi.blood#L194" target="_blank" rel="noopener" aria-label="bsqlite.cabi.c_bs_changes on GitHub">source ↗</a></div>

```blood sig
pub fn c_bs_changes(db: u64, mut changes: i64) -> i32
```

<div class="ref-item" id="bsqlite-cabi-c_bs_clear_bindings"><a class="ref-name" href="#bsqlite-cabi-c_bs_clear_bindings">bsqlite.cabi.c_bs_clear_bindings</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/cabi/abi.blood#L170" target="_blank" rel="noopener" aria-label="bsqlite.cabi.c_bs_clear_bindings on GitHub">source ↗</a></div>

```blood sig
pub fn c_bs_clear_bindings(stmt: u64) -> i32
```

<div class="ref-item" id="bsqlite-cabi-c_bs_close"><a class="ref-name" href="#bsqlite-cabi-c_bs_close">bsqlite.cabi.c_bs_close</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/cabi/abi.blood#L83" target="_blank" rel="noopener" aria-label="bsqlite.cabi.c_bs_close on GitHub">source ↗</a></div>

```blood sig
pub fn c_bs_close(db: u64) -> i32
```

<div class="ref-item" id="bsqlite-cabi-c_bs_column_blob"><a class="ref-name" href="#bsqlite-cabi-c_bs_column_blob">bsqlite.cabi.c_bs_column_blob</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/cabi/abi.blood#L188" target="_blank" rel="noopener" aria-label="bsqlite.cabi.c_bs_column_blob on GitHub">source ↗</a></div>

```blood sig
pub fn c_bs_column_blob(stmt: u64, column: u32, mut out: [u8], mut needed: u64) -> i32
```

<div class="ref-item" id="bsqlite-cabi-c_bs_column_count"><a class="ref-name" href="#bsqlite-cabi-c_bs_column_count">bsqlite.cabi.c_bs_column_count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/cabi/abi.blood#L173" target="_blank" rel="noopener" aria-label="bsqlite.cabi.c_bs_column_count on GitHub">source ↗</a></div>

```blood sig
pub fn c_bs_column_count(stmt: u64, mut count: u32) -> i32
```

<div class="ref-item" id="bsqlite-cabi-c_bs_column_decltype"><a class="ref-name" href="#bsqlite-cabi-c_bs_column_decltype">bsqlite.cabi.c_bs_column_decltype</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/cabi/abi.blood#L233" target="_blank" rel="noopener" aria-label="bsqlite.cabi.c_bs_column_decltype on GitHub">source ↗</a></div>

```blood sig
pub fn c_bs_column_decltype(stmt: u64, column: u32, mut out: [u8], mut needed: u64) -> i32
```

<div class="ref-item" id="bsqlite-cabi-c_bs_column_double"><a class="ref-name" href="#bsqlite-cabi-c_bs_column_double">bsqlite.cabi.c_bs_column_double</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/cabi/abi.blood#L182" target="_blank" rel="noopener" aria-label="bsqlite.cabi.c_bs_column_double on GitHub">source ↗</a></div>

```blood sig
pub fn c_bs_column_double(stmt: u64, column: u32, mut value: f64) -> i32
```

<div class="ref-item" id="bsqlite-cabi-c_bs_column_fetch"><a class="ref-name" href="#bsqlite-cabi-c_bs_column_fetch">bsqlite.cabi.c_bs_column_fetch</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/cabi/abi.blood#L230" target="_blank" rel="noopener" aria-label="bsqlite.cabi.c_bs_column_fetch on GitHub">source ↗</a></div>

```blood sig
pub fn c_bs_column_fetch(stmt: u64, column: u32, as_text: u32, mut kind: u32, mut out: [u8], mut needed: u64) -> i32
```

<div class="ref-item" id="bsqlite-cabi-c_bs_column_int64"><a class="ref-name" href="#bsqlite-cabi-c_bs_column_int64">bsqlite.cabi.c_bs_column_int64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/cabi/abi.blood#L179" target="_blank" rel="noopener" aria-label="bsqlite.cabi.c_bs_column_int64 on GitHub">source ↗</a></div>

```blood sig
pub fn c_bs_column_int64(stmt: u64, column: u32, mut value: i64) -> i32
```

<div class="ref-item" id="bsqlite-cabi-c_bs_column_name"><a class="ref-name" href="#bsqlite-cabi-c_bs_column_name">bsqlite.cabi.c_bs_column_name</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/cabi/abi.blood#L191" target="_blank" rel="noopener" aria-label="bsqlite.cabi.c_bs_column_name on GitHub">source ↗</a></div>

```blood sig
pub fn c_bs_column_name(stmt: u64, column: u32, mut out: [u8], mut needed: u64) -> i32
```

<div class="ref-item" id="bsqlite-cabi-c_bs_column_text"><a class="ref-name" href="#bsqlite-cabi-c_bs_column_text">bsqlite.cabi.c_bs_column_text</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/cabi/abi.blood#L185" target="_blank" rel="noopener" aria-label="bsqlite.cabi.c_bs_column_text on GitHub">source ↗</a></div>

```blood sig
pub fn c_bs_column_text(stmt: u64, column: u32, mut out: [u8], mut needed: u64) -> i32
```

<div class="ref-item" id="bsqlite-cabi-c_bs_column_type"><a class="ref-name" href="#bsqlite-cabi-c_bs_column_type">bsqlite.cabi.c_bs_column_type</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/cabi/abi.blood#L176" target="_blank" rel="noopener" aria-label="bsqlite.cabi.c_bs_column_type on GitHub">source ↗</a></div>

```blood sig
pub fn c_bs_column_type(stmt: u64, column: u32, mut kind: u32) -> i32
```

<div class="ref-item" id="bsqlite-cabi-c_bs_db_state"><a class="ref-name" href="#bsqlite-cabi-c_bs_db_state">bsqlite.cabi.c_bs_db_state</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/cabi/abi.blood#L242" target="_blank" rel="noopener" aria-label="bsqlite.cabi.c_bs_db_state on GitHub">source ↗</a></div>

```blood sig
pub fn c_bs_db_state(db: u64, mut changes: i64, mut total: i64, mut rowid: i64, mut txn_state: u32) -> i32
```

<div class="ref-item" id="bsqlite-cabi-c_bs_drain_rows"><a class="ref-name" href="#bsqlite-cabi-c_bs_drain_rows">bsqlite.cabi.c_bs_drain_rows</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/cabi/abi.blood#L113" target="_blank" rel="noopener" aria-label="bsqlite.cabi.c_bs_drain_rows on GitHub">source ↗</a></div>

```blood sig
pub fn c_bs_drain_rows(stmt: u64, ncol: u32, max_rows: u32, advance: u32, mut tags: [u8], mut vals: [u64], mut bytes: [u8], mut out_rows: u32, mut out_bytes: u32, mut out_status: i32) -> i32
```

<div class="ref-item" id="bsqlite-cabi-c_bs_errinfo"><a class="ref-name" href="#bsqlite-cabi-c_bs_errinfo">bsqlite.cabi.c_bs_errinfo</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/cabi/abi.blood#L251" target="_blank" rel="noopener" aria-label="bsqlite.cabi.c_bs_errinfo on GitHub">source ↗</a></div>

```blood sig
pub fn c_bs_errinfo(handle: u64, mut primary: i32, mut extended: i32, mut err_offset: i32, mut out: [u8], mut needed: u64) -> i32
```

<div class="ref-item" id="bsqlite-cabi-c_bs_errmsg"><a class="ref-name" href="#bsqlite-cabi-c_bs_errmsg">bsqlite.cabi.c_bs_errmsg</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/cabi/abi.blood#L149" target="_blank" rel="noopener" aria-label="bsqlite.cabi.c_bs_errmsg on GitHub">source ↗</a></div>

```blood sig
pub fn c_bs_errmsg(handle: u64, mut out: [u8], mut needed: u64) -> i32
```

<div class="ref-item" id="bsqlite-cabi-c_bs_exec"><a class="ref-name" href="#bsqlite-cabi-c_bs_exec">bsqlite.cabi.c_bs_exec</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/cabi/abi.blood#L101" target="_blank" rel="noopener" aria-label="bsqlite.cabi.c_bs_exec on GitHub">source ↗</a></div>

```blood sig
pub fn c_bs_exec(db: u64, sql: [u8]) -> i32
```

<div class="ref-item" id="bsqlite-cabi-c_bs_export_db"><a class="ref-name" href="#bsqlite-cabi-c_bs_export_db">bsqlite.cabi.c_bs_export_db</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/cabi/abi.blood#L260" target="_blank" rel="noopener" aria-label="bsqlite.cabi.c_bs_export_db on GitHub">source ↗</a></div>

```blood sig
pub fn c_bs_export_db(db: u64, mut out: [u8], mut needed: u64) -> i32
```

<div class="ref-item" id="bsqlite-cabi-c_bs_export_image"><a class="ref-name" href="#bsqlite-cabi-c_bs_export_image">bsqlite.cabi.c_bs_export_image</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/cabi/abi.blood#L89" target="_blank" rel="noopener" aria-label="bsqlite.cabi.c_bs_export_image on GitHub">source ↗</a></div>

```blood sig
pub fn c_bs_export_image(db: u64, mut out: [u8], mut needed: u64) -> i32
```

<div class="ref-item" id="bsqlite-cabi-c_bs_finalize"><a class="ref-name" href="#bsqlite-cabi-c_bs_finalize">bsqlite.cabi.c_bs_finalize</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/cabi/abi.blood#L143" target="_blank" rel="noopener" aria-label="bsqlite.cabi.c_bs_finalize on GitHub">source ↗</a></div>

```blood sig
pub fn c_bs_finalize(stmt: u64) -> i32
```

<div class="ref-item" id="bsqlite-cabi-c_bs_format_real"><a class="ref-name" href="#bsqlite-cabi-c_bs_format_real">bsqlite.cabi.c_bs_format_real</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/cabi/abi.blood#L131" target="_blank" rel="noopener" aria-label="bsqlite.cabi.c_bs_format_real on GitHub">source ↗</a></div>

```blood sig
pub fn c_bs_format_real(bits: u64, mut out: [u8], mut needed: u64) -> i32
```

<div class="ref-item" id="bsqlite-cabi-c_bs_get_autocommit"><a class="ref-name" href="#bsqlite-cabi-c_bs_get_autocommit">bsqlite.cabi.c_bs_get_autocommit</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/cabi/abi.blood#L245" target="_blank" rel="noopener" aria-label="bsqlite.cabi.c_bs_get_autocommit on GitHub">source ↗</a></div>

```blood sig
pub fn c_bs_get_autocommit(db: u64, mut autocommit: u32) -> i32
```

<div class="ref-item" id="bsqlite-cabi-c_bs_last_insert_rowid"><a class="ref-name" href="#bsqlite-cabi-c_bs_last_insert_rowid">bsqlite.cabi.c_bs_last_insert_rowid</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/cabi/abi.blood#L203" target="_blank" rel="noopener" aria-label="bsqlite.cabi.c_bs_last_insert_rowid on GitHub">source ↗</a></div>

```blood sig
pub fn c_bs_last_insert_rowid(db: u64, mut rowid: i64) -> i32
```

<div class="ref-item" id="bsqlite-cabi-c_bs_open"><a class="ref-name" href="#bsqlite-cabi-c_bs_open">bsqlite.cabi.c_bs_open</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/cabi/abi.blood#L71" target="_blank" rel="noopener" aria-label="bsqlite.cabi.c_bs_open on GitHub">source ↗</a></div>

```blood sig
pub fn c_bs_open(path: [u8], flags: u32, mut db: u64) -> i32
```

<div class="ref-item" id="bsqlite-cabi-c_bs_open_image"><a class="ref-name" href="#bsqlite-cabi-c_bs_open_image">bsqlite.cabi.c_bs_open_image</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/cabi/abi.blood#L77" target="_blank" rel="noopener" aria-label="bsqlite.cabi.c_bs_open_image on GitHub">source ↗</a></div>

```blood sig
pub fn c_bs_open_image(image: [u8], flags: u32, mut db: u64) -> i32
```

<div class="ref-item" id="bsqlite-cabi-c_bs_open_v2"><a class="ref-name" href="#bsqlite-cabi-c_bs_open_v2">bsqlite.cabi.c_bs_open_v2</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/cabi/abi.blood#L206" target="_blank" rel="noopener" aria-label="bsqlite.cabi.c_bs_open_v2 on GitHub">source ↗</a></div>

```blood sig
pub fn c_bs_open_v2(path: [u8], flags: u32, mut db: u64, mut err_out: [u8], mut err_len: u64) -> i32
```

<div class="ref-item" id="bsqlite-cabi-c_bs_parse_real"><a class="ref-name" href="#bsqlite-cabi-c_bs_parse_real">bsqlite.cabi.c_bs_parse_real</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/cabi/abi.blood#L134" target="_blank" rel="noopener" aria-label="bsqlite.cabi.c_bs_parse_real on GitHub">source ↗</a></div>

```blood sig
pub fn c_bs_parse_real(bytes: [u8], mut out: f64) -> i32
```

<div class="ref-item" id="bsqlite-cabi-c_bs_prepare"><a class="ref-name" href="#bsqlite-cabi-c_bs_prepare">bsqlite.cabi.c_bs_prepare</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/cabi/abi.blood#L95" target="_blank" rel="noopener" aria-label="bsqlite.cabi.c_bs_prepare on GitHub">source ↗</a></div>

```blood sig
pub fn c_bs_prepare(db: u64, sql: [u8], mut stmt: u64) -> i32
```

<div class="ref-item" id="bsqlite-cabi-c_bs_prepare_next"><a class="ref-name" href="#bsqlite-cabi-c_bs_prepare_next">bsqlite.cabi.c_bs_prepare_next</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/cabi/abi.blood#L218" target="_blank" rel="noopener" aria-label="bsqlite.cabi.c_bs_prepare_next on GitHub">source ↗</a></div>

```blood sig
pub fn c_bs_prepare_next(db: u64, sql: [u8], mut stmt: u64, mut tail: u64, mut is_empty: u32) -> i32
```

<div class="ref-item" id="bsqlite-cabi-c_bs_prepare_next_quiet"><a class="ref-name" href="#bsqlite-cabi-c_bs_prepare_next_quiet">bsqlite.cabi.c_bs_prepare_next_quiet</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/cabi/abi.blood#L224" target="_blank" rel="noopener" aria-label="bsqlite.cabi.c_bs_prepare_next_quiet on GitHub">source ↗</a></div>

```blood sig
pub fn c_bs_prepare_next_quiet(db: u64, sql: [u8], expire: u32, mut stmt: u64, mut tail: u64, mut is_empty: u32) -> i32
```

<div class="ref-item" id="bsqlite-cabi-c_bs_reenter_reader"><a class="ref-name" href="#bsqlite-cabi-c_bs_reenter_reader">bsqlite.cabi.c_bs_reenter_reader</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/cabi/abi.blood#L116" target="_blank" rel="noopener" aria-label="bsqlite.cabi.c_bs_reenter_reader on GitHub">source ↗</a></div>

```blood sig
pub fn c_bs_reenter_reader(stmt: u64) -> i32
```

<div class="ref-item" id="bsqlite-cabi-c_bs_reset"><a class="ref-name" href="#bsqlite-cabi-c_bs_reset">bsqlite.cabi.c_bs_reset</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/cabi/abi.blood#L137" target="_blank" rel="noopener" aria-label="bsqlite.cabi.c_bs_reset on GitHub">source ↗</a></div>

```blood sig
pub fn c_bs_reset(stmt: u64) -> i32
```

<div class="ref-item" id="bsqlite-cabi-c_bs_set_clock_ns"><a class="ref-name" href="#bsqlite-cabi-c_bs_set_clock_ns">bsqlite.cabi.c_bs_set_clock_ns</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/cabi/abi.blood#L212" target="_blank" rel="noopener" aria-label="bsqlite.cabi.c_bs_set_clock_ns on GitHub">source ↗</a></div>

```blood sig
pub fn c_bs_set_clock_ns(db: u64, wall_ns: i64, zone_offset_s: i32) -> i32
```

<div class="ref-item" id="bsqlite-cabi-c_bs_set_real_clock"><a class="ref-name" href="#bsqlite-cabi-c_bs_set_real_clock">bsqlite.cabi.c_bs_set_real_clock</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/cabi/abi.blood#L215" target="_blank" rel="noopener" aria-label="bsqlite.cabi.c_bs_set_real_clock on GitHub">source ↗</a></div>

```blood sig
pub fn c_bs_set_real_clock(db: u64, enabled: u32) -> i32
```

<div class="ref-item" id="bsqlite-cabi-c_bs_step"><a class="ref-name" href="#bsqlite-cabi-c_bs_step">bsqlite.cabi.c_bs_step</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/cabi/abi.blood#L107" target="_blank" rel="noopener" aria-label="bsqlite.cabi.c_bs_step on GitHub">source ↗</a></div>

```blood sig
pub fn c_bs_step(stmt: u64) -> i32
```

<div class="ref-item" id="bsqlite-cabi-c_bs_stmt_info"><a class="ref-name" href="#bsqlite-cabi-c_bs_stmt_info">bsqlite.cabi.c_bs_stmt_info</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/cabi/abi.blood#L236" target="_blank" rel="noopener" aria-label="bsqlite.cabi.c_bs_stmt_info on GitHub">source ↗</a></div>

```blood sig
pub fn c_bs_stmt_info(stmt: u64, mut readonly: u32, mut busy: u32, mut col_count: u32, mut param_count: u32) -> i32
```

<div class="ref-item" id="bsqlite-cabi-c_bs_stmt_sql"><a class="ref-name" href="#bsqlite-cabi-c_bs_stmt_sql">bsqlite.cabi.c_bs_stmt_sql</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/cabi/abi.blood#L239" target="_blank" rel="noopener" aria-label="bsqlite.cabi.c_bs_stmt_sql on GitHub">source ↗</a></div>

```blood sig
pub fn c_bs_stmt_sql(stmt: u64, mut out: [u8], mut needed: u64) -> i32
```

<div class="ref-item" id="bsqlite-cabi-c_bs_total_changes"><a class="ref-name" href="#bsqlite-cabi-c_bs_total_changes">bsqlite.cabi.c_bs_total_changes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/cabi/abi.blood#L197" target="_blank" rel="noopener" aria-label="bsqlite.cabi.c_bs_total_changes on GitHub">source ↗</a></div>

```blood sig
pub fn c_bs_total_changes(db: u64, mut total: i64) -> i32
```

<div class="ref-item" id="bsqlite-cabi-c_bs_trusted_schema"><a class="ref-name" href="#bsqlite-cabi-c_bs_trusted_schema">bsqlite.cabi.c_bs_trusted_schema</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/cabi/abi.blood#L248" target="_blank" rel="noopener" aria-label="bsqlite.cabi.c_bs_trusted_schema on GitHub">source ↗</a></div>

```blood sig
pub fn c_bs_trusted_schema(db: u64, val: i32, force_expire: u32, mut out: u32) -> i32
```


## pkg/bsqlite/database.blood

[View this file on GitHub](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/database.blood)

<p class="ref-kind">Structs</p>

<div class="ref-item" id="bsqlite-Database"><a class="ref-name" href="#bsqlite-Database">bsqlite.Database</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/database.blood#L5" target="_blank" rel="noopener" aria-label="bsqlite.Database on GitHub">source ↗</a></div>

```blood sig
pub linear struct Database
```

A pinned reader or an exclusive writer. Each connection has one pager,
one live catalog and one transaction stack for all of its calls.

<div class="ref-item" id="bsqlite-RowSet"><a class="ref-name" href="#bsqlite-RowSet">bsqlite.RowSet</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/database.blood#L538" target="_blank" rel="noopener" aria-label="bsqlite.RowSet on GitHub">source ↗</a></div>

```blood sig
pub struct RowSet { columns: std.Vec<ColSpec>, rows: std.Vec<OutRow>, outcome: Outcome }
```

Owned typed results are independent of the database lifetime. Missing cells
return None; a present SQL NULL is Some(OwnedVal.Null). Text preserves bytes.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="bsqlite-Database-changes"><a class="ref-name" href="#bsqlite-Database-changes">bsqlite.Database.changes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/database.blood#L208" target="_blank" rel="noopener" aria-label="bsqlite.Database.changes on GitHub">source ↗</a></div>

```blood sig
pub fn Database.changes(db: Database) -> i64
```

Rows changed by the most recently completed INSERT, UPDATE or DELETE.

<div class="ref-item" id="bsqlite-Database-close"><a class="ref-name" href="#bsqlite-Database-close">bsqlite.Database.close</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/database.blood#L170" target="_blank" rel="noopener" aria-label="bsqlite.Database.close on GitHub">source ↗</a></div>

```blood sig
pub fn Database.close(move db: Database) needs { std.sys.Fs }
```

<div class="ref-item" id="bsqlite-Database-exec"><a class="ref-name" href="#bsqlite-Database-exec">bsqlite.Database.exec</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/database.blood#L316" target="_blank" rel="noopener" aria-label="bsqlite.Database.exec on GitHub">source ↗</a></div>

```blood sig
pub fn Database.exec(mut db: Database, sql: str) -> Outcome needs { std.sys.Fs } fails { Error }
```

Discard results, not errors. Stop at the first failure. Unlike a CLI
script, the last transaction may span calls, even across a local ABORT.

<div class="ref-item" id="bsqlite-Database-exec_params"><a class="ref-name" href="#bsqlite-Database-exec_params">bsqlite.Database.exec_params</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/database.blood#L341" target="_blank" rel="noopener" aria-label="bsqlite.Database.exec_params on GitHub">source ↗</a></div>

```blood sig
pub fn Database.exec_params(mut db: Database, sql: str, params: [OwnedVal]) -> i64 needs { std.sys.Fs } fails { Error }
```

Execute a single statement with positional `?` and `?NNN` bindings (exact
arity required), discarding any returned rows, and return `Database.changes()`.
Values are bound as typed `OwnedVal`s through the prepared-statement path
and never interpolated into SQL. Rejects embedded NUL bytes, empty or
multi-statement SQL, and arity mismatches with `Error.Usage`, and rejects
more than 32,766 parameters with `Error.ResourceLimit`.

<div class="ref-item" id="bsqlite-Database-is_in_transaction"><a class="ref-name" href="#bsqlite-Database-is_in_transaction">bsqlite.Database.is_in_transaction</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/database.blood#L218" target="_blank" rel="noopener" aria-label="bsqlite.Database.is_in_transaction on GitHub">source ↗</a></div>

```blood sig
pub fn Database.is_in_transaction(db: Database) -> bool
```

Whether an explicit `BEGIN` transaction or outer `SAVEPOINT` is currently open.

<div class="ref-item" id="bsqlite-Database-is_poisoned"><a class="ref-name" href="#bsqlite-Database-is_poisoned">bsqlite.Database.is_poisoned</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/database.blood#L222" target="_blank" rel="noopener" aria-label="bsqlite.Database.is_poisoned on GitHub">source ↗</a></div>

```blood sig
pub fn Database.is_poisoned(db: Database) -> bool
```

Whether the pager is poisoned after an unrecoverable fault (close-only; do not reuse).

<div class="ref-item" id="bsqlite-Database-last_constraint_kind"><a class="ref-name" href="#bsqlite-Database-last_constraint_kind">bsqlite.Database.last_constraint_kind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/database.blood#L226" target="_blank" rel="noopener" aria-label="bsqlite.Database.last_constraint_kind on GitHub">source ↗</a></div>

```blood sig
pub fn Database.last_constraint_kind(db: Database) -> Option<ConstraintKind>
```

Returns the `ConstraintKind` of the most recent failed operation on `db`, or `None` if
the last operation succeeded or failed with a non-constraint error.

<div class="ref-item" id="bsqlite-Database-last_insert_rowid"><a class="ref-name" href="#bsqlite-Database-last_insert_rowid">bsqlite.Database.last_insert_rowid</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/database.blood#L214" target="_blank" rel="noopener" aria-label="bsqlite.Database.last_insert_rowid on GitHub">source ↗</a></div>

```blood sig
pub fn Database.last_insert_rowid(db: Database) -> i64
```

Rowid most recently inserted by a top-level INSERT on this connection.

<div class="ref-item" id="bsqlite-Database-open"><a class="ref-name" href="#bsqlite-Database-open">bsqlite.Database.open</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/database.blood#L36" target="_blank" rel="noopener" aria-label="bsqlite.Database.open on GitHub">source ↗</a></div>

```blood sig
pub fn Database.open(path: str) -> Database needs { std.sys.Fs } fails { Error }
```

Open a read-only database. Uses an all-zero hash key; for untrusted data, call
`Database.open_with_key` with `std.crypto.SipKey.random()`.

<div class="ref-item" id="bsqlite-Database-open_rw"><a class="ref-name" href="#bsqlite-Database-open_rw">bsqlite.Database.open_rw</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/database.blood#L140" target="_blank" rel="noopener" aria-label="bsqlite.Database.open_rw on GitHub">source ↗</a></div>

```blood sig
pub fn Database.open_rw(path: str) -> Database needs { std.sys.Fs } fails { Error }
```

Open (or create lazily on first commit) a writable database using its parent
directory for any temporary spill files, creating missing parent directories
automatically. Uses an all-zero hash key; for untrusted data, call
`Database.open_rw_with_key` with `std.crypto.SipKey.random()`.

<div class="ref-item" id="bsqlite-Database-open_rw_trusted"><a class="ref-name" href="#bsqlite-Database-open_rw_trusted">bsqlite.Database.open_rw_trusted</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/database.blood#L159" target="_blank" rel="noopener" aria-label="bsqlite.Database.open_rw_trusted on GitHub">source ↗</a></div>

```blood sig
pub fn Database.open_rw_trusted(path: str) -> Database needs { std.sys.Fs } fails { Error }
```

Open (or create lazily on first commit) a writable database for a
caller-vouched local file. Matches `Database.open_rw` (validates `path`,
creates missing parent directories, and spills to the parent directory)
while opening via `Database.open_writer_trusted`, skipping the full-database
B-tree and freelist admission walk and treating secondary indexes as
consistent with their tables. Strictly for caller-vouched local databases;
never use on untrusted or attacker-controlled files. Uses an all-zero hash key;
`Database.open_rw_trusted_with_key` takes your own.

<div class="ref-item" id="bsqlite-Database-open_rw_trusted_with_key"><a class="ref-name" href="#bsqlite-Database-open_rw_trusted_with_key">bsqlite.Database.open_rw_trusted_with_key</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/database.blood#L147" target="_blank" rel="noopener" aria-label="bsqlite.Database.open_rw_trusted_with_key on GitHub">source ↗</a></div>

```blood sig
pub fn Database.open_rw_trusted_with_key(path: str, key: std.crypto.SipKey) -> Database needs { std.sys.Fs } fails { Error }
```

Same as `Database.open_rw_trusted`, supplying a per-connection `SipKey`
`key` for keyed query hash tables. Strictly for caller-vouched local
databases; never use on untrusted or attacker-controlled files.

<div class="ref-item" id="bsqlite-Database-open_rw_with_key"><a class="ref-name" href="#bsqlite-Database-open_rw_with_key">bsqlite.Database.open_rw_with_key</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/database.blood#L132" target="_blank" rel="noopener" aria-label="bsqlite.Database.open_rw_with_key on GitHub">source ↗</a></div>

```blood sig
pub fn Database.open_rw_with_key(path: str, key: std.crypto.SipKey) -> Database needs { std.sys.Fs } fails { Error }
```

Same as `Database.open_rw`, supplying a per-connection `SipKey` `key` for
keyed query hash tables.

<div class="ref-item" id="bsqlite-Database-open_with_key"><a class="ref-name" href="#bsqlite-Database-open_with_key">bsqlite.Database.open_with_key</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/database.blood#L27" target="_blank" rel="noopener" aria-label="bsqlite.Database.open_with_key on GitHub">source ↗</a></div>

```blood sig
pub fn Database.open_with_key(path: str, key: std.crypto.SipKey) -> Database needs { std.sys.Fs } fails { Error }
```

Open a read-only database supplying a per-connection `SipKey` `key` for
keyed query hash tables.

<div class="ref-item" id="bsqlite-Database-open_writer"><a class="ref-name" href="#bsqlite-Database-open_writer">bsqlite.Database.open_writer</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/database.blood#L87" target="_blank" rel="noopener" aria-label="bsqlite.Database.open_writer on GitHub">source ↗</a></div>

```blood sig
pub fn Database.open_writer(path: str, scratch: str) -> Database needs { std.sys.Fs } fails { Error }
```

Acquire and prove once, before accepting SQL. Empty scratch selects
the database parent. A missing database stays virtual until publication.
Uses an all-zero hash key; for untrusted data, call `Database.open_writer_with_key`
with `std.crypto.SipKey.random()`.

<div class="ref-item" id="bsqlite-Database-open_writer_trusted"><a class="ref-name" href="#bsqlite-Database-open_writer_trusted">bsqlite.Database.open_writer_trusted</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/database.blood#L115" target="_blank" rel="noopener" aria-label="bsqlite.Database.open_writer_trusted on GitHub">source ↗</a></div>

```blood sig
pub fn Database.open_writer_trusted(path: str, scratch: str) -> Database needs { std.sys.Fs } fails { Error }
```

Acquire a writer for a caller-vouched local database without running the
full-database B-tree and freelist admission walk. Empty scratch selects
the database parent. A missing database stays virtual until publication.

Still validates paths and scratch (rejecting embedded NUL bytes), header,
page size, read-only permissions, format versions (rejecting
`largest_root != 0`, `incremental != 0`, and `write_version != read_version`),
file lease, non-snapshot/wrong-lease/live-edit guards, and catalog/schema.
Skips the full-database B-tree and freelist walk and treats secondary
indexes as consistent with their tables (enabling index-only `COUNT(*)` and
DML/FK secondary-index seeks). Strictly for caller-vouched local databases;
never use on untrusted or attacker-controlled files.
`PRAGMA integrity_check` checks live B-trees and secondary index contents,
not full freelist or page ownership (`prove_free`); use standard
`Database.open_writer` (full writer admission) when full freelist and
page-ownership verification is required. Uses an all-zero hash key;
`Database.open_writer_trusted_with_key` takes your own.

<div class="ref-item" id="bsqlite-Database-open_writer_trusted_with_key"><a class="ref-name" href="#bsqlite-Database-open_writer_trusted_with_key">bsqlite.Database.open_writer_trusted_with_key</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/database.blood#L94" target="_blank" rel="noopener" aria-label="bsqlite.Database.open_writer_trusted_with_key on GitHub">source ↗</a></div>

```blood sig
pub fn Database.open_writer_trusted_with_key(path: str, scratch: str, key: std.crypto.SipKey) -> Database needs { std.sys.Fs } fails { Error }
```

Same as `Database.open_writer_trusted`, supplying a per-connection `SipKey`
`key` for keyed query hash tables. Strictly for caller-vouched local
databases; never use on untrusted or attacker-controlled files.

<div class="ref-item" id="bsqlite-Database-open_writer_with_key"><a class="ref-name" href="#bsqlite-Database-open_writer_with_key">bsqlite.Database.open_writer_with_key</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/database.blood#L79" target="_blank" rel="noopener" aria-label="bsqlite.Database.open_writer_with_key on GitHub">source ↗</a></div>

```blood sig
pub fn Database.open_writer_with_key(path: str, scratch: str, key: std.crypto.SipKey) -> Database needs { std.sys.Fs } fails { Error }
```

Same as `Database.open_writer`, supplying a per-connection `SipKey` `key`
for keyed query hash tables.

<div class="ref-item" id="bsqlite-Database-query"><a class="ref-name" href="#bsqlite-Database-query">bsqlite.Database.query</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/database.blood#L755" target="_blank" rel="noopener" aria-label="bsqlite.Database.query on GitHub">source ↗</a></div>

```blood sig
pub fn Database.query(mut db: Database, sql: str) -> RowSet needs { std.sys.Fs } fails { Error }
```

Execute a single parameterless `SELECT`, `VALUES`, `WITH ... SELECT`, or `PRAGMA` statement.

<div class="ref-item" id="bsqlite-Database-query_params"><a class="ref-name" href="#bsqlite-Database-query_params">bsqlite.Database.query_params</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/database.blood#L730" target="_blank" rel="noopener" aria-label="bsqlite.Database.query_params on GitHub">source ↗</a></div>

```blood sig
pub fn Database.query_params(mut db: Database, sql: str, params: [OwnedVal]) -> RowSet needs { std.sys.Fs } fails { Error }
```

Execute a single `SELECT`, `VALUES`, `WITH ... SELECT`, or `PRAGMA` statement
with `?`, `?NNN`, and named parameter bindings (`PRAGMA` takes zero bindings).
Arity mismatches are errors, including an extra argument. One argument reused
in an inner `SELECT` has the same index.

<div class="ref-item" id="bsqlite-Database-returning"><a class="ref-name" href="#bsqlite-Database-returning">bsqlite.Database.returning</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/database.blood#L470" target="_blank" rel="noopener" aria-label="bsqlite.Database.returning on GitHub">source ↗</a></div>

```blood sig
pub fn Database.returning(mut db: Database, sql: str) -> RowSet needs { std.sys.Fs } fails { Error }
```

Execute a single parameterless statement (including `INSERT`/`UPDATE`/`DELETE ... RETURNING`)
and collect all emitted rows through `.Done`. Equivalent to `db.returning_params(sql, [])`.

<div class="ref-item" id="bsqlite-Database-returning_params"><a class="ref-name" href="#bsqlite-Database-returning_params">bsqlite.Database.returning_params</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/database.blood#L464" target="_blank" rel="noopener" aria-label="bsqlite.Database.returning_params on GitHub">source ↗</a></div>

```blood sig
pub fn Database.returning_params(mut db: Database, sql: str, params: [OwnedVal]) -> RowSet needs { std.sys.Fs } fails { Error }
```

Execute a single statement (including `INSERT`/`UPDATE`/`DELETE ... RETURNING`)
with positional `?` and `?NNN` bindings (exact arity required), collecting
all emitted rows and stepping all the way to `.Done` before returning.
Receiving a `.Row` is not a commit acknowledgment, so this drains through
`.Done`, calls `finish_on_owner`, and releases the statement on every exit.
Fails with the primary error if binding, stepping, retention accounting, or
completion fails, discarding any partial rows.

<div class="ref-item" id="bsqlite-Database-set_busy_timeout"><a class="ref-name" href="#bsqlite-Database-set_busy_timeout">bsqlite.Database.set_busy_timeout</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/database.blood#L243" target="_blank" rel="noopener" aria-label="bsqlite.Database.set_busy_timeout on GitHub">source ↗</a></div>

```blood sig
pub fn Database.set_busy_timeout(mut db: Database, timeout: std.time.Duration)
```

Configure the busy timeout (truncated toward zero to milliseconds, clamped to 0..2^31-1).

<div class="ref-item" id="bsqlite-Database-set_clock_wall_ns"><a class="ref-name" href="#bsqlite-Database-set_clock_wall_ns">bsqlite.Database.set_clock_wall_ns</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/database.blood#L232" target="_blank" rel="noopener" aria-label="bsqlite.Database.set_clock_wall_ns on GitHub">source ↗</a></div>

```blood sig
pub fn Database.set_clock_wall_ns(mut db: Database, wall_ns: i64)
```

Override the connection's wall clock (UTC nanoseconds). Unset uses the
deterministic fallback exposed by `clock_wall_ns`.

<div class="ref-item" id="bsqlite-Database-set_zone_offset_s"><a class="ref-name" href="#bsqlite-Database-set_zone_offset_s">bsqlite.Database.set_zone_offset_s</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/database.blood#L238" target="_blank" rel="noopener" aria-label="bsqlite.Database.set_zone_offset_s on GitHub">source ↗</a></div>

```blood sig
pub fn Database.set_zone_offset_s(mut db: Database, offset_s: i64)
```

Override the fixed offset in seconds used by `'localtime'` and `'utc'`.
Unset behaves as UTC (zero offset).

<div class="ref-item" id="bsqlite-Database-total_changes"><a class="ref-name" href="#bsqlite-Database-total_changes">bsqlite.Database.total_changes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/database.blood#L211" target="_blank" rel="noopener" aria-label="bsqlite.Database.total_changes on GitHub">source ↗</a></div>

```blood sig
pub fn Database.total_changes(db: Database) -> i64
```

Rows changed by all completed DML since this connection opened.

<div class="ref-item" id="bsqlite-Database-transaction"><a class="ref-name" href="#bsqlite-Database-transaction">bsqlite.Database.transaction</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/database.blood#L497" target="_blank" rel="noopener" aria-label="bsqlite.Database.transaction on GitHub">source ↗</a></div>

```blood sig
pub fn Database.transaction<T>(mut db: Database, body: |mut Database| -> T from { body } fails E) -> T needs { std.sys.Fs } fails { Error, E }
```

Run `body` inside an explicit `BEGIN` transaction on `db`.

Commits on normal return from `body` (including closure-local `return`) and
yields its value. Rolls back via `defer` on any failure or early exit that
bypasses `COMMIT`, ignoring any error from `ROLLBACK` so the primary error
is preserved. If `COMMIT` fails while the transaction stays open, rolls back
and propagates the `COMMIT` error.

Transactions do not nest: calling `transaction` while one is already open
fails with `Error.Transaction` from `BEGIN` before arming rollback,
leaving the outer transaction untouched. Use SQL `SAVEPOINT` for nested
scopes. If `body` manually ends the transaction via `COMMIT` or `ROLLBACK`,
a normal return fails `Error.Transaction` on the trailing `COMMIT`, while
a failing `body` skips the redundant `ROLLBACK`.

<div class="ref-item" id="bsqlite-Database-transaction_immediate"><a class="ref-name" href="#bsqlite-Database-transaction_immediate">bsqlite.Database.transaction_immediate</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/database.blood#L519" target="_blank" rel="noopener" aria-label="bsqlite.Database.transaction_immediate on GitHub">source ↗</a></div>

```blood sig
pub fn Database.transaction_immediate<T>(mut db: Database, body: |mut Database| -> T from { body } fails E) -> T needs { std.sys.Fs } fails { Error, E }
```

Run `body` inside an explicit `BEGIN IMMEDIATE` transaction on `db`,
acquiring the write lock upfront before `body` executes. Follows the same
commit, rollback-on-exit, error-preservation, and non-nesting rules as
`Database.transaction`.

<div class="ref-item" id="bsqlite-Database-write_tsv"><a class="ref-name" href="#bsqlite-Database-write_tsv">bsqlite.Database.write_tsv</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/database.blood#L795" target="_blank" rel="noopener" aria-label="bsqlite.Database.write_tsv on GitHub">source ↗</a></div>

```blood sig
pub fn Database.write_tsv(mut db: Database, sql: str, header: bool, fd: i32) -> Outcome needs { std.sys.Fs } fails { Error }
```

<div class="ref-item" id="bsqlite-Database-write_tsv_params"><a class="ref-name" href="#bsqlite-Database-write_tsv_params">bsqlite.Database.write_tsv_params</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/database.blood#L761" target="_blank" rel="noopener" aria-label="bsqlite.Database.write_tsv_params on GitHub">source ↗</a></div>

```blood sig
pub fn Database.write_tsv_params(mut db: Database, sql: str, params: [OwnedVal], header: bool, fd: i32) -> Outcome needs { std.sys.Fs } fails { Error }
```

Publishes raw TSV only after the bound query (`SELECT`/`VALUES`/`WITH`/`PRAGMA`) and final
snapshot check succeed. The descriptor belongs to the caller and remains open, even on failure.

<div class="ref-item" id="bsqlite-Parser-parameter"><a class="ref-name" href="#bsqlite-Parser-parameter">bsqlite.Parser.parameter</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/database.blood#L577" target="_blank" rel="noopener" aria-label="bsqlite.Parser.parameter on GitHub">source ↗</a></div>

```blood sig
fn bsqlite.Parser.parameter(mut p: Parser, t: Token) -> u64 fails { Error }
```

<div class="ref-item" id="bsqlite-RowSet-cell"><a class="ref-name" href="#bsqlite-RowSet-cell">bsqlite.RowSet.cell</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/database.blood#L554" target="_blank" rel="noopener" aria-label="bsqlite.RowSet.cell on GitHub">source ↗</a></div>

```blood sig
pub fn RowSet.cell(r: RowSet, row: u64, column: u64) -> Option<view OwnedVal>
```

<div class="ref-item" id="bsqlite-RowSet-get"><a class="ref-name" href="#bsqlite-RowSet-get">bsqlite.RowSet.get</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/database.blood#L552" target="_blank" rel="noopener" aria-label="bsqlite.RowSet.get on GitHub">source ↗</a></div>

```blood sig
pub fn RowSet.get(r: RowSet, row: u64) -> Option<view OutRow>
```

Return a read view of row `row`, or `.None` when out of bounds.

<div class="ref-item" id="bsqlite-RowSet-is_empty"><a class="ref-name" href="#bsqlite-RowSet-is_empty">bsqlite.RowSet.is_empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/database.blood#L548" target="_blank" rel="noopener" aria-label="bsqlite.RowSet.is_empty on GitHub">source ↗</a></div>

```blood sig
pub fn RowSet.is_empty(r: RowSet) -> bool
```

<div class="ref-item" id="bsqlite-RowSet-len"><a class="ref-name" href="#bsqlite-RowSet-len">bsqlite.RowSet.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/database.blood#L545" target="_blank" rel="noopener" aria-label="bsqlite.RowSet.len on GitHub">source ↗</a></div>

```blood sig
pub fn RowSet.len(r: RowSet) -> u64
```


## pkg/bsqlite/error.blood

[View this file on GitHub](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/error.blood)

<p class="ref-kind">Enums</p>

<div class="ref-item" id="bsqlite-ConstraintKind"><a class="ref-name" href="#bsqlite-ConstraintKind">bsqlite.ConstraintKind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/error.blood#L28" target="_blank" rel="noopener" aria-label="bsqlite.ConstraintKind on GitHub">source ↗</a></div>

```blood sig
pub enum ConstraintKind { Check, ForeignKey, NotNull, PrimaryKey, Trigger, Unique, RowId, DataType }
```

Sub-classification of `Error.Constraint` derived from the engine's last extended
SQLite constraint code (`pager.err_ext`).

<div class="ref-item" id="bsqlite-Error"><a class="ref-name" href="#bsqlite-Error">bsqlite.Error</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/error.blood#L5" target="_blank" rel="noopener" aria-label="bsqlite.Error on GitHub">source ↗</a></div>

```blood sig
pub enum Error { Io, Truncated, Corrupt, InvalidHeader, Unsupported, Sql { at: u64 }, NotFound, Usage, Ambiguous, IntegerOverflow, ResourceLimit, Full, BrokenPipe, Busy, Constraint, Mismatch, Transaction }
```

Every failure the engine raises: one closed set so `?` composes everywhere.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="bsqlite-error_text"><a class="ref-name" href="#bsqlite-error_text">bsqlite.error_text</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/error.blood#L82" target="_blank" rel="noopener" aria-label="bsqlite.error_text on GitHub">source ↗</a></div>

```blood sig
pub fn error_text(e: Error) -> str
```

The one home for engine failure prose (CLI and tests read this; `Error` derives `std.Show`).

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="bsqlite-Eq_for_ConstraintKind">std.Eq for bsqlite.ConstraintKind</code> <code id="bsqlite-Eq_for_Error">std.Eq for bsqlite.Error</code> <code id="bsqlite-Show_for_ConstraintKind">std.Show for bsqlite.ConstraintKind</code> <code id="bsqlite-Show_for_Error">std.Show for bsqlite.Error</code></p>


## pkg/bsqlite/ffi.blood

[View this file on GitHub](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/ffi.blood)

<p class="ref-kind">Functions</p>

<div class="ref-item" id="bsqlite-c_bs_abi_version"><a class="ref-name" href="#bsqlite-c_bs_abi_version">bsqlite.c_bs_abi_version</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/ffi.blood#L3" target="_blank" rel="noopener" aria-label="bsqlite.c_bs_abi_version on GitHub">source ↗</a></div>

```blood sig
pub fn c_bs_abi_version() -> u32
```

<div class="ref-item" id="bsqlite-c_bs_close"><a class="ref-name" href="#bsqlite-c_bs_close">bsqlite.c_bs_close</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/ffi.blood#L25" target="_blank" rel="noopener" aria-label="bsqlite.c_bs_close on GitHub">source ↗</a></div>

```blood sig
pub fn c_bs_close(db: u64) -> i32 needs { std.sys.Fs }
```

<div class="ref-item" id="bsqlite-c_bs_drain_rows"><a class="ref-name" href="#bsqlite-c_bs_drain_rows">bsqlite.c_bs_drain_rows</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/ffi.blood#L590" target="_blank" rel="noopener" aria-label="bsqlite.c_bs_drain_rows on GitHub">source ↗</a></div>

```blood sig
pub fn c_bs_drain_rows(stmt: u64, ncol: u32, max_rows: u32, advance: u32, mut tags: [u8], mut vals: [u64], mut bytes: [u8], mut out_rows: u32, mut out_bytes: u32, mut out_status: i32) -> i32
```

<div class="ref-item" id="bsqlite-c_bs_exec"><a class="ref-name" href="#bsqlite-c_bs_exec">bsqlite.c_bs_exec</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/ffi.blood#L63" target="_blank" rel="noopener" aria-label="bsqlite.c_bs_exec on GitHub">source ↗</a></div>

```blood sig
pub fn c_bs_exec(db: u64, sql: [u8]) -> i32 needs { std.sys.Fs, std.sys.Clock }
```

<div class="ref-item" id="bsqlite-c_bs_export_image"><a class="ref-name" href="#bsqlite-c_bs_export_image">bsqlite.c_bs_export_image</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/ffi.blood#L52" target="_blank" rel="noopener" aria-label="bsqlite.c_bs_export_image on GitHub">source ↗</a></div>

```blood sig
pub fn c_bs_export_image(db: u64, mut out: [u8], mut needed: u64) -> i32 needs { std.sys.Fs }
```

<div class="ref-item" id="bsqlite-c_bs_open"><a class="ref-name" href="#bsqlite-c_bs_open">bsqlite.c_bs_open</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/ffi.blood#L5" target="_blank" rel="noopener" aria-label="bsqlite.c_bs_open on GitHub">source ↗</a></div>

```blood sig
pub fn c_bs_open(path: [u8], flags: u32, mut db: u64) -> i32 needs { std.sys.Fs }
```

<div class="ref-item" id="bsqlite-c_bs_open_image"><a class="ref-name" href="#bsqlite-c_bs_open_image">bsqlite.c_bs_open_image</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/ffi.blood#L19" target="_blank" rel="noopener" aria-label="bsqlite.c_bs_open_image on GitHub">source ↗</a></div>

```blood sig
pub fn c_bs_open_image(image: [u8], flags: u32, mut db: u64) -> i32 needs { std.sys.Fs }
```

<div class="ref-item" id="bsqlite-c_bs_prepare"><a class="ref-name" href="#bsqlite-c_bs_prepare">bsqlite.c_bs_prepare</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/ffi.blood#L57" target="_blank" rel="noopener" aria-label="bsqlite.c_bs_prepare on GitHub">source ↗</a></div>

```blood sig
pub fn c_bs_prepare(db: u64, sql: [u8], mut stmt: u64) -> i32 needs { std.sys.Fs }
```

<div class="ref-item" id="bsqlite-c_bs_step"><a class="ref-name" href="#bsqlite-c_bs_step">bsqlite.c_bs_step</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/ffi.blood#L70" target="_blank" rel="noopener" aria-label="bsqlite.c_bs_step on GitHub">source ↗</a></div>

```blood sig
pub fn c_bs_step(stmt: u64) -> i32 needs { std.sys.Fs, std.sys.Clock }
```

<div class="ref-item" id="bsqlite-internal-close_handle"><a class="ref-name" href="#bsqlite-internal-close_handle">bsqlite.internal.close_handle</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/ffi.blood" target="_blank" rel="noopener" aria-label="bsqlite.internal.close_handle on GitHub">source ↗</a></div>

```blood sig
pub fn bsqlite.internal.close_handle(db: u64) -> i32 needs { std.sys.Fs }
```


## pkg/bsqlite/ffi/bind.blood

[View this file on GitHub](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/ffi/bind.blood)

<p class="ref-kind">Functions</p>

<div class="ref-item" id="bsqlite-c_bs_bind_and_step"><a class="ref-name" href="#bsqlite-c_bs_bind_and_step">bsqlite.c_bs_bind_and_step</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/ffi/bind.blood#L637" target="_blank" rel="noopener" aria-label="bsqlite.c_bs_bind_and_step on GitHub">source ↗</a></div>

```blood sig
pub fn c_bs_bind_and_step(stmt: u64, flags: u32, binds: [u8], mut out_applied: u32) -> i32 needs { std.sys.Fs, std.sys.Clock }
```

<div class="ref-item" id="bsqlite-c_bs_bind_and_step_batch"><a class="ref-name" href="#bsqlite-c_bs_bind_and_step_batch">bsqlite.c_bs_bind_and_step_batch</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/ffi/bind.blood#L629" target="_blank" rel="noopener" aria-label="bsqlite.c_bs_bind_and_step_batch on GitHub">source ↗</a></div>

```blood sig
pub fn c_bs_bind_and_step_batch(stmt: u64, flags: u32, binds: [u8], shape: u32, mut tags: [u8], mut vals: [u64], mut bytes: [u8], mut out_applied: u32, mut out_batch: u64) -> i32 needs { std.sys.Fs, std.sys.Clock }
```

<div class="ref-item" id="bsqlite-c_bs_bind_blob"><a class="ref-name" href="#bsqlite-c_bs_bind_blob">bsqlite.c_bs_bind_blob</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/ffi/bind.blood#L688" target="_blank" rel="noopener" aria-label="bsqlite.c_bs_bind_blob on GitHub">source ↗</a></div>

```blood sig
pub fn c_bs_bind_blob(stmt: u64, index: u32, value: [u8]) -> i32
```

<div class="ref-item" id="bsqlite-c_bs_bind_double"><a class="ref-name" href="#bsqlite-c_bs_bind_double">bsqlite.c_bs_bind_double</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/ffi/bind.blood#L680" target="_blank" rel="noopener" aria-label="bsqlite.c_bs_bind_double on GitHub">source ↗</a></div>

```blood sig
pub fn c_bs_bind_double(stmt: u64, index: u32, value: f64) -> i32
```

<div class="ref-item" id="bsqlite-c_bs_bind_int64"><a class="ref-name" href="#bsqlite-c_bs_bind_int64">bsqlite.c_bs_bind_int64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/ffi/bind.blood#L676" target="_blank" rel="noopener" aria-label="bsqlite.c_bs_bind_int64 on GitHub">source ↗</a></div>

```blood sig
pub fn c_bs_bind_int64(stmt: u64, index: u32, value: i64) -> i32
```

<div class="ref-item" id="bsqlite-c_bs_bind_null"><a class="ref-name" href="#bsqlite-c_bs_bind_null">bsqlite.c_bs_bind_null</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/ffi/bind.blood#L672" target="_blank" rel="noopener" aria-label="bsqlite.c_bs_bind_null on GitHub">source ↗</a></div>

```blood sig
pub fn c_bs_bind_null(stmt: u64, index: u32) -> i32
```

<div class="ref-item" id="bsqlite-c_bs_bind_parameter_count"><a class="ref-name" href="#bsqlite-c_bs_bind_parameter_count">bsqlite.c_bs_bind_parameter_count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/ffi/bind.blood#L668" target="_blank" rel="noopener" aria-label="bsqlite.c_bs_bind_parameter_count on GitHub">source ↗</a></div>

```blood sig
pub fn c_bs_bind_parameter_count(stmt: u64, mut count: u32) -> i32
```

<div class="ref-item" id="bsqlite-c_bs_bind_text"><a class="ref-name" href="#bsqlite-c_bs_bind_text">bsqlite.c_bs_bind_text</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/ffi/bind.blood#L684" target="_blank" rel="noopener" aria-label="bsqlite.c_bs_bind_text on GitHub">source ↗</a></div>

```blood sig
pub fn c_bs_bind_text(stmt: u64, index: u32, value: [u8]) -> i32
```

<div class="ref-item" id="bsqlite-c_bs_busy_timeout"><a class="ref-name" href="#bsqlite-c_bs_busy_timeout">bsqlite.c_bs_busy_timeout</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/ffi/bind.blood#L857" target="_blank" rel="noopener" aria-label="bsqlite.c_bs_busy_timeout on GitHub">source ↗</a></div>

```blood sig
pub fn c_bs_busy_timeout(db: u64, timeout_ms: i64) -> i32
```

<div class="ref-item" id="bsqlite-c_bs_changes"><a class="ref-name" href="#bsqlite-c_bs_changes">bsqlite.c_bs_changes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/ffi/bind.blood#L849" target="_blank" rel="noopener" aria-label="bsqlite.c_bs_changes on GitHub">source ↗</a></div>

```blood sig
pub fn c_bs_changes(db: u64, mut changes: i64) -> i32
```

<div class="ref-item" id="bsqlite-c_bs_clear_bindings"><a class="ref-name" href="#bsqlite-c_bs_clear_bindings">bsqlite.c_bs_clear_bindings</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/ffi/bind.blood#L692" target="_blank" rel="noopener" aria-label="bsqlite.c_bs_clear_bindings on GitHub">source ↗</a></div>

```blood sig
pub fn c_bs_clear_bindings(stmt: u64) -> i32
```

<div class="ref-item" id="bsqlite-c_bs_column_blob"><a class="ref-name" href="#bsqlite-c_bs_column_blob">bsqlite.c_bs_column_blob</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/ffi/bind.blood#L819" target="_blank" rel="noopener" aria-label="bsqlite.c_bs_column_blob on GitHub">source ↗</a></div>

```blood sig
pub fn c_bs_column_blob(stmt: u64, column: u32, mut out: [u8], mut needed: u64) -> i32
```

<div class="ref-item" id="bsqlite-c_bs_column_count"><a class="ref-name" href="#bsqlite-c_bs_column_count">bsqlite.c_bs_column_count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/ffi/bind.blood#L707" target="_blank" rel="noopener" aria-label="bsqlite.c_bs_column_count on GitHub">source ↗</a></div>

```blood sig
pub fn c_bs_column_count(stmt: u64, mut count: u32) -> i32
```

<div class="ref-item" id="bsqlite-c_bs_column_double"><a class="ref-name" href="#bsqlite-c_bs_column_double">bsqlite.c_bs_column_double</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/ffi/bind.blood#L785" target="_blank" rel="noopener" aria-label="bsqlite.c_bs_column_double on GitHub">source ↗</a></div>

```blood sig
pub fn c_bs_column_double(stmt: u64, column: u32, mut value: f64) -> i32
```

<div class="ref-item" id="bsqlite-c_bs_column_int64"><a class="ref-name" href="#bsqlite-c_bs_column_int64">bsqlite.c_bs_column_int64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/ffi/bind.blood#L756" target="_blank" rel="noopener" aria-label="bsqlite.c_bs_column_int64 on GitHub">source ↗</a></div>

```blood sig
pub fn c_bs_column_int64(stmt: u64, column: u32, mut value: i64) -> i32
```

<div class="ref-item" id="bsqlite-c_bs_column_name"><a class="ref-name" href="#bsqlite-c_bs_column_name">bsqlite.c_bs_column_name</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/ffi/bind.blood#L823" target="_blank" rel="noopener" aria-label="bsqlite.c_bs_column_name on GitHub">source ↗</a></div>

```blood sig
pub fn c_bs_column_name(stmt: u64, column: u32, mut out: [u8], mut needed: u64) -> i32
```

<div class="ref-item" id="bsqlite-c_bs_column_text"><a class="ref-name" href="#bsqlite-c_bs_column_text">bsqlite.c_bs_column_text</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/ffi/bind.blood#L815" target="_blank" rel="noopener" aria-label="bsqlite.c_bs_column_text on GitHub">source ↗</a></div>

```blood sig
pub fn c_bs_column_text(stmt: u64, column: u32, mut out: [u8], mut needed: u64) -> i32
```

<div class="ref-item" id="bsqlite-c_bs_column_type"><a class="ref-name" href="#bsqlite-c_bs_column_type">bsqlite.c_bs_column_type</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/ffi/bind.blood#L731" target="_blank" rel="noopener" aria-label="bsqlite.c_bs_column_type on GitHub">source ↗</a></div>

```blood sig
pub fn c_bs_column_type(stmt: u64, column: u32, mut kind: u32) -> i32
```

<div class="ref-item" id="bsqlite-c_bs_errmsg"><a class="ref-name" href="#bsqlite-c_bs_errmsg">bsqlite.c_bs_errmsg</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/ffi/bind.blood#L664" target="_blank" rel="noopener" aria-label="bsqlite.c_bs_errmsg on GitHub">source ↗</a></div>

```blood sig
pub fn c_bs_errmsg(handle: u64, mut out: [u8], mut needed: u64) -> i32
```

<div class="ref-item" id="bsqlite-c_bs_finalize"><a class="ref-name" href="#bsqlite-c_bs_finalize">bsqlite.c_bs_finalize</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/ffi/bind.blood#L659" target="_blank" rel="noopener" aria-label="bsqlite.c_bs_finalize on GitHub">source ↗</a></div>

```blood sig
pub fn c_bs_finalize(stmt: u64) -> i32 needs { std.sys.Fs }
```

<div class="ref-item" id="bsqlite-c_bs_format_real"><a class="ref-name" href="#bsqlite-c_bs_format_real">bsqlite.c_bs_format_real</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/ffi/bind.blood#L641" target="_blank" rel="noopener" aria-label="bsqlite.c_bs_format_real on GitHub">source ↗</a></div>

```blood sig
pub fn c_bs_format_real(bits: u64, mut out: [u8], mut needed: u64) -> i32
```

<div class="ref-item" id="bsqlite-c_bs_last_insert_rowid"><a class="ref-name" href="#bsqlite-c_bs_last_insert_rowid">bsqlite.c_bs_last_insert_rowid</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/ffi/bind.blood#L862" target="_blank" rel="noopener" aria-label="bsqlite.c_bs_last_insert_rowid on GitHub">source ↗</a></div>

```blood sig
pub fn c_bs_last_insert_rowid(db: u64, mut rowid: i64) -> i32
```

<div class="ref-item" id="bsqlite-c_bs_parse_real"><a class="ref-name" href="#bsqlite-c_bs_parse_real">bsqlite.c_bs_parse_real</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/ffi/bind.blood#L648" target="_blank" rel="noopener" aria-label="bsqlite.c_bs_parse_real on GitHub">source ↗</a></div>

```blood sig
pub fn c_bs_parse_real(bytes: [u8], mut out: f64) -> i32
```

<div class="ref-item" id="bsqlite-c_bs_reenter_reader"><a class="ref-name" href="#bsqlite-c_bs_reenter_reader">bsqlite.c_bs_reenter_reader</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/ffi/bind.blood#L409" target="_blank" rel="noopener" aria-label="bsqlite.c_bs_reenter_reader on GitHub">source ↗</a></div>

```blood sig
pub fn c_bs_reenter_reader(stmt: u64) -> i32
```

<div class="ref-item" id="bsqlite-c_bs_reset"><a class="ref-name" href="#bsqlite-c_bs_reset">bsqlite.c_bs_reset</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/ffi/bind.blood#L654" target="_blank" rel="noopener" aria-label="bsqlite.c_bs_reset on GitHub">source ↗</a></div>

```blood sig
pub fn c_bs_reset(stmt: u64) -> i32 needs { std.sys.Fs }
```

<div class="ref-item" id="bsqlite-c_bs_total_changes"><a class="ref-name" href="#bsqlite-c_bs_total_changes">bsqlite.c_bs_total_changes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/ffi/bind.blood#L853" target="_blank" rel="noopener" aria-label="bsqlite.c_bs_total_changes on GitHub">source ↗</a></div>

```blood sig
pub fn c_bs_total_changes(db: u64, mut total: i64) -> i32
```


## pkg/bsqlite/ffi/calls.blood

[View this file on GitHub](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/ffi/calls.blood)

<p class="ref-kind">Functions</p>

<div class="ref-item" id="bsqlite-internal-abi_finish"><a class="ref-name" href="#bsqlite-internal-abi_finish">bsqlite.internal.abi_finish</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/ffi/calls.blood" target="_blank" rel="noopener" aria-label="bsqlite.internal.abi_finish on GitHub">source ↗</a></div>

```blood sig
pub fn bsqlite.internal.abi_finish(handle: u64) -> i32 needs { std.sys.Fs }
```

Internal fuzz shim finishing a prepared-statement handle.

<div class="ref-item" id="bsqlite-internal-abi_prepare"><a class="ref-name" href="#bsqlite-internal-abi_prepare">bsqlite.internal.abi_prepare</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/ffi/calls.blood" target="_blank" rel="noopener" aria-label="bsqlite.internal.abi_prepare on GitHub">source ↗</a></div>

```blood sig
pub fn bsqlite.internal.abi_prepare(handle: u64, sql: [u8], mut out_stmt: u64) -> i32 needs { std.sys.Fs }
```

Internal fuzz shim preparing a statement against an open ABI database handle.

<div class="ref-item" id="bsqlite-internal-abi_step"><a class="ref-name" href="#bsqlite-internal-abi_step">bsqlite.internal.abi_step</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/ffi/calls.blood" target="_blank" rel="noopener" aria-label="bsqlite.internal.abi_step on GitHub">source ↗</a></div>

```blood sig
pub fn bsqlite.internal.abi_step(handle: u64) -> i32 needs { std.sys.Fs }
```

Internal fuzz shim stepping a prepared-statement handle.

<div class="ref-item" id="bsqlite-internal-read_diagnostic"><a class="ref-name" href="#bsqlite-internal-read_diagnostic">bsqlite.internal.read_diagnostic</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/ffi/calls.blood" target="_blank" rel="noopener" aria-label="bsqlite.internal.read_diagnostic on GitHub">source ↗</a></div>

```blood sig
pub fn bsqlite.internal.read_diagnostic(handle: u64, mut out: [u8], mut needed: u64) -> i32
```


## pkg/bsqlite/ffi/ext.blood

[View this file on GitHub](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/ffi/ext.blood)

<p class="ref-kind">Functions</p>

<div class="ref-item" id="bsqlite-c_bs_bind_parameter_index"><a class="ref-name" href="#bsqlite-c_bs_bind_parameter_index">bsqlite.c_bs_bind_parameter_index</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/ffi/ext.blood#L556" target="_blank" rel="noopener" aria-label="bsqlite.c_bs_bind_parameter_index on GitHub">source ↗</a></div>

```blood sig
pub fn c_bs_bind_parameter_index(stmt: u64, name: [u8], mut index: u32) -> i32
```

<div class="ref-item" id="bsqlite-c_bs_bind_parameter_name"><a class="ref-name" href="#bsqlite-c_bs_bind_parameter_name">bsqlite.c_bs_bind_parameter_name</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/ffi/ext.blood#L516" target="_blank" rel="noopener" aria-label="bsqlite.c_bs_bind_parameter_name on GitHub">source ↗</a></div>

```blood sig
pub fn c_bs_bind_parameter_name(stmt: u64, index: u32, mut out: [u8], mut needed: u64) -> i32
```

<div class="ref-item" id="bsqlite-c_bs_column_decltype"><a class="ref-name" href="#bsqlite-c_bs_column_decltype">bsqlite.c_bs_column_decltype</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/ffi/ext.blood#L314" target="_blank" rel="noopener" aria-label="bsqlite.c_bs_column_decltype on GitHub">source ↗</a></div>

```blood sig
pub fn c_bs_column_decltype(stmt: u64, column: u32, mut out: [u8], mut needed: u64) -> i32
```

<div class="ref-item" id="bsqlite-c_bs_column_fetch"><a class="ref-name" href="#bsqlite-c_bs_column_fetch">bsqlite.c_bs_column_fetch</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/ffi/ext.blood#L286" target="_blank" rel="noopener" aria-label="bsqlite.c_bs_column_fetch on GitHub">source ↗</a></div>

```blood sig
pub fn c_bs_column_fetch(stmt: u64, column: u32, as_text: u32, mut kind: u32, mut out: [u8], mut needed: u64) -> i32
```

<div class="ref-item" id="bsqlite-c_bs_db_state"><a class="ref-name" href="#bsqlite-c_bs_db_state">bsqlite.c_bs_db_state</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/ffi/ext.blood#L397" target="_blank" rel="noopener" aria-label="bsqlite.c_bs_db_state on GitHub">source ↗</a></div>

```blood sig
pub fn c_bs_db_state(db: u64, mut changes: i64, mut total: i64, mut rowid: i64, mut txn_state: u32) -> i32
```

<div class="ref-item" id="bsqlite-c_bs_errinfo"><a class="ref-name" href="#bsqlite-c_bs_errinfo">bsqlite.c_bs_errinfo</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/ffi/ext.blood#L487" target="_blank" rel="noopener" aria-label="bsqlite.c_bs_errinfo on GitHub">source ↗</a></div>

```blood sig
pub fn c_bs_errinfo(handle: u64, mut primary: i32, mut extended: i32, mut err_offset: i32, mut out: [u8], mut needed: u64) -> i32
```

<div class="ref-item" id="bsqlite-c_bs_export_db"><a class="ref-name" href="#bsqlite-c_bs_export_db">bsqlite.c_bs_export_db</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/ffi/ext.blood#L649" target="_blank" rel="noopener" aria-label="bsqlite.c_bs_export_db on GitHub">source ↗</a></div>

```blood sig
pub fn c_bs_export_db(db: u64, mut out: [u8], mut needed: u64) -> i32 needs { std.sys.Fs }
```

<div class="ref-item" id="bsqlite-c_bs_get_autocommit"><a class="ref-name" href="#bsqlite-c_bs_get_autocommit">bsqlite.c_bs_get_autocommit</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/ffi/ext.blood#L417" target="_blank" rel="noopener" aria-label="bsqlite.c_bs_get_autocommit on GitHub">source ↗</a></div>

```blood sig
pub fn c_bs_get_autocommit(db: u64, mut autocommit: u32) -> i32
```

<div class="ref-item" id="bsqlite-c_bs_open_v2"><a class="ref-name" href="#bsqlite-c_bs_open_v2">bsqlite.c_bs_open_v2</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/ffi/ext.blood#L115" target="_blank" rel="noopener" aria-label="bsqlite.c_bs_open_v2 on GitHub">source ↗</a></div>

```blood sig
pub fn c_bs_open_v2(path: [u8], flags: u32, mut db: u64, mut err_out: [u8], mut err_len: u64) -> i32 needs { std.sys.Fs }
```

<div class="ref-item" id="bsqlite-c_bs_prepare_next"><a class="ref-name" href="#bsqlite-c_bs_prepare_next">bsqlite.c_bs_prepare_next</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/ffi/ext.blood#L224" target="_blank" rel="noopener" aria-label="bsqlite.c_bs_prepare_next on GitHub">source ↗</a></div>

```blood sig
pub fn c_bs_prepare_next(db: u64, sql: [u8], mut stmt: u64, mut tail: u64, mut is_empty: u32) -> i32 needs { std.sys.Fs }
```

<div class="ref-item" id="bsqlite-c_bs_prepare_next_quiet"><a class="ref-name" href="#bsqlite-c_bs_prepare_next_quiet">bsqlite.c_bs_prepare_next_quiet</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/ffi/ext.blood#L229" target="_blank" rel="noopener" aria-label="bsqlite.c_bs_prepare_next_quiet on GitHub">source ↗</a></div>

```blood sig
pub fn c_bs_prepare_next_quiet(db: u64, sql: [u8], expire: u32, mut stmt: u64, mut tail: u64, mut is_empty: u32) -> i32 needs { std.sys.Fs }
```

<div class="ref-item" id="bsqlite-c_bs_set_clock_ns"><a class="ref-name" href="#bsqlite-c_bs_set_clock_ns">bsqlite.c_bs_set_clock_ns</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/ffi/ext.blood#L138" target="_blank" rel="noopener" aria-label="bsqlite.c_bs_set_clock_ns on GitHub">source ↗</a></div>

```blood sig
pub fn c_bs_set_clock_ns(db: u64, wall_ns: i64, zone_offset_s: i32) -> i32
```

<div class="ref-item" id="bsqlite-c_bs_set_real_clock"><a class="ref-name" href="#bsqlite-c_bs_set_real_clock">bsqlite.c_bs_set_real_clock</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/ffi/ext.blood#L158" target="_blank" rel="noopener" aria-label="bsqlite.c_bs_set_real_clock on GitHub">source ↗</a></div>

```blood sig
pub fn c_bs_set_real_clock(db: u64, enabled: u32) -> i32
```

<div class="ref-item" id="bsqlite-c_bs_stmt_info"><a class="ref-name" href="#bsqlite-c_bs_stmt_info">bsqlite.c_bs_stmt_info</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/ffi/ext.blood#L346" target="_blank" rel="noopener" aria-label="bsqlite.c_bs_stmt_info on GitHub">source ↗</a></div>

```blood sig
pub fn c_bs_stmt_info(stmt: u64, mut readonly: u32, mut busy: u32, mut col_count: u32, mut param_count: u32) -> i32
```

<div class="ref-item" id="bsqlite-c_bs_stmt_sql"><a class="ref-name" href="#bsqlite-c_bs_stmt_sql">bsqlite.c_bs_stmt_sql</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/ffi/ext.blood#L363" target="_blank" rel="noopener" aria-label="bsqlite.c_bs_stmt_sql on GitHub">source ↗</a></div>

```blood sig
pub fn c_bs_stmt_sql(stmt: u64, mut out: [u8], mut needed: u64) -> i32
```

<div class="ref-item" id="bsqlite-c_bs_trusted_schema"><a class="ref-name" href="#bsqlite-c_bs_trusted_schema">bsqlite.c_bs_trusted_schema</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/ffi/ext.blood#L438" target="_blank" rel="noopener" aria-label="bsqlite.c_bs_trusted_schema on GitHub">source ↗</a></div>

```blood sig
pub fn c_bs_trusted_schema(db: u64, val: i32, force_expire: u32, mut out: u32) -> i32
```


## pkg/bsqlite/ffi/registry.blood

[View this file on GitHub](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/ffi/registry.blood)

<p class="ref-kind">Constants</p>

<div class="ref-item" id="bsqlite-ABI_AMBIGUOUS"><a class="ref-name" href="#bsqlite-ABI_AMBIGUOUS">bsqlite.ABI_AMBIGUOUS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/ffi/registry.blood#L52" target="_blank" rel="noopener" aria-label="bsqlite.ABI_AMBIGUOUS on GitHub">source ↗</a></div>

```blood sig
pub const ABI_AMBIGUOUS: i32
```

<div class="ref-item" id="bsqlite-ABI_BLOB"><a class="ref-name" href="#bsqlite-ABI_BLOB">bsqlite.ABI_BLOB</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/ffi/registry.blood#L27" target="_blank" rel="noopener" aria-label="bsqlite.ABI_BLOB on GitHub">source ↗</a></div>

```blood sig
pub const ABI_BLOB: u32
```

<div class="ref-item" id="bsqlite-ABI_BUSY"><a class="ref-name" href="#bsqlite-ABI_BUSY">bsqlite.ABI_BUSY</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/ffi/registry.blood#L38" target="_blank" rel="noopener" aria-label="bsqlite.ABI_BUSY on GitHub">source ↗</a></div>

```blood sig
pub const ABI_BUSY: i32
```

Handle contention returns ABI_BUSY; file lock contention returns ABI_FILE_BUSY.

<div class="ref-item" id="bsqlite-ABI_CONSTRAINT"><a class="ref-name" href="#bsqlite-ABI_CONSTRAINT">bsqlite.ABI_CONSTRAINT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/ffi/registry.blood#L45" target="_blank" rel="noopener" aria-label="bsqlite.ABI_CONSTRAINT on GitHub">source ↗</a></div>

```blood sig
pub const ABI_CONSTRAINT: i32
```

<div class="ref-item" id="bsqlite-ABI_CORRUPT"><a class="ref-name" href="#bsqlite-ABI_CORRUPT">bsqlite.ABI_CORRUPT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/ffi/registry.blood#L41" target="_blank" rel="noopener" aria-label="bsqlite.ABI_CORRUPT on GitHub">source ↗</a></div>

```blood sig
pub const ABI_CORRUPT: i32
```

<div class="ref-item" id="bsqlite-ABI_DONE"><a class="ref-name" href="#bsqlite-ABI_DONE">bsqlite.ABI_DONE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/ffi/registry.blood#L34" target="_blank" rel="noopener" aria-label="bsqlite.ABI_DONE on GitHub">source ↗</a></div>

```blood sig
pub const ABI_DONE: i32
```

<div class="ref-item" id="bsqlite-ABI_FILE_BUSY"><a class="ref-name" href="#bsqlite-ABI_FILE_BUSY">bsqlite.ABI_FILE_BUSY</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/ffi/registry.blood#L39" target="_blank" rel="noopener" aria-label="bsqlite.ABI_FILE_BUSY on GitHub">source ↗</a></div>

```blood sig
pub const ABI_FILE_BUSY: i32
```

<div class="ref-item" id="bsqlite-ABI_FLOAT"><a class="ref-name" href="#bsqlite-ABI_FLOAT">bsqlite.ABI_FLOAT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/ffi/registry.blood#L25" target="_blank" rel="noopener" aria-label="bsqlite.ABI_FLOAT on GitHub">source ↗</a></div>

```blood sig
pub const ABI_FLOAT: u32
```

<div class="ref-item" id="bsqlite-ABI_FULL"><a class="ref-name" href="#bsqlite-ABI_FULL">bsqlite.ABI_FULL</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/ffi/registry.blood#L43" target="_blank" rel="noopener" aria-label="bsqlite.ABI_FULL on GitHub">source ↗</a></div>

```blood sig
pub const ABI_FULL: i32
```

<div class="ref-item" id="bsqlite-ABI_INTEGER"><a class="ref-name" href="#bsqlite-ABI_INTEGER">bsqlite.ABI_INTEGER</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/ffi/registry.blood#L24" target="_blank" rel="noopener" aria-label="bsqlite.ABI_INTEGER on GitHub">source ↗</a></div>

```blood sig
pub const ABI_INTEGER: u32
```

<div class="ref-item" id="bsqlite-ABI_IO"><a class="ref-name" href="#bsqlite-ABI_IO">bsqlite.ABI_IO</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/ffi/registry.blood#L40" target="_blank" rel="noopener" aria-label="bsqlite.ABI_IO on GitHub">source ↗</a></div>

```blood sig
pub const ABI_IO: i32
```

<div class="ref-item" id="bsqlite-ABI_LIMIT"><a class="ref-name" href="#bsqlite-ABI_LIMIT">bsqlite.ABI_LIMIT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/ffi/registry.blood#L44" target="_blank" rel="noopener" aria-label="bsqlite.ABI_LIMIT on GitHub">source ↗</a></div>

```blood sig
pub const ABI_LIMIT: i32
```

<div class="ref-item" id="bsqlite-ABI_MISMATCH"><a class="ref-name" href="#bsqlite-ABI_MISMATCH">bsqlite.ABI_MISMATCH</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/ffi/registry.blood#L46" target="_blank" rel="noopener" aria-label="bsqlite.ABI_MISMATCH on GitHub">source ↗</a></div>

```blood sig
pub const ABI_MISMATCH: i32
```

<div class="ref-item" id="bsqlite-ABI_MISUSE"><a class="ref-name" href="#bsqlite-ABI_MISUSE">bsqlite.ABI_MISUSE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/ffi/registry.blood#L47" target="_blank" rel="noopener" aria-label="bsqlite.ABI_MISUSE on GitHub">source ↗</a></div>

```blood sig
pub const ABI_MISUSE: i32
```

<div class="ref-item" id="bsqlite-ABI_NOTADB"><a class="ref-name" href="#bsqlite-ABI_NOTADB">bsqlite.ABI_NOTADB</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/ffi/registry.blood#L49" target="_blank" rel="noopener" aria-label="bsqlite.ABI_NOTADB on GitHub">source ↗</a></div>

```blood sig
pub const ABI_NOTADB: i32
```

<div class="ref-item" id="bsqlite-ABI_NOTFOUND"><a class="ref-name" href="#bsqlite-ABI_NOTFOUND">bsqlite.ABI_NOTFOUND</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/ffi/registry.blood#L42" target="_blank" rel="noopener" aria-label="bsqlite.ABI_NOTFOUND on GitHub">source ↗</a></div>

```blood sig
pub const ABI_NOTFOUND: i32
```

<div class="ref-item" id="bsqlite-ABI_NULL"><a class="ref-name" href="#bsqlite-ABI_NULL">bsqlite.ABI_NULL</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/ffi/registry.blood#L28" target="_blank" rel="noopener" aria-label="bsqlite.ABI_NULL on GitHub">source ↗</a></div>

```blood sig
pub const ABI_NULL: u32
```

<div class="ref-item" id="bsqlite-ABI_OK"><a class="ref-name" href="#bsqlite-ABI_OK">bsqlite.ABI_OK</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/ffi/registry.blood#L32" target="_blank" rel="noopener" aria-label="bsqlite.ABI_OK on GitHub">source ↗</a></div>

```blood sig
pub const ABI_OK: i32
```

<div class="ref-item" id="bsqlite-ABI_OVERFLOW"><a class="ref-name" href="#bsqlite-ABI_OVERFLOW">bsqlite.ABI_OVERFLOW</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/ffi/registry.blood#L53" target="_blank" rel="noopener" aria-label="bsqlite.ABI_OVERFLOW on GitHub">source ↗</a></div>

```blood sig
pub const ABI_OVERFLOW: i32
```

<div class="ref-item" id="bsqlite-ABI_PIPE"><a class="ref-name" href="#bsqlite-ABI_PIPE">bsqlite.ABI_PIPE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/ffi/registry.blood#L55" target="_blank" rel="noopener" aria-label="bsqlite.ABI_PIPE on GitHub">source ↗</a></div>

```blood sig
pub const ABI_PIPE: i32
```

<div class="ref-item" id="bsqlite-ABI_RANGE"><a class="ref-name" href="#bsqlite-ABI_RANGE">bsqlite.ABI_RANGE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/ffi/registry.blood#L48" target="_blank" rel="noopener" aria-label="bsqlite.ABI_RANGE on GitHub">source ↗</a></div>

```blood sig
pub const ABI_RANGE: i32
```

<div class="ref-item" id="bsqlite-ABI_READER"><a class="ref-name" href="#bsqlite-ABI_READER">bsqlite.ABI_READER</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/ffi/registry.blood#L21" target="_blank" rel="noopener" aria-label="bsqlite.ABI_READER on GitHub">source ↗</a></div>

```blood sig
pub const ABI_READER: u32
```

<div class="ref-item" id="bsqlite-ABI_ROW"><a class="ref-name" href="#bsqlite-ABI_ROW">bsqlite.ABI_ROW</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/ffi/registry.blood#L33" target="_blank" rel="noopener" aria-label="bsqlite.ABI_ROW on GitHub">source ↗</a></div>

```blood sig
pub const ABI_ROW: i32
```

<div class="ref-item" id="bsqlite-ABI_SQL"><a class="ref-name" href="#bsqlite-ABI_SQL">bsqlite.ABI_SQL</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/ffi/registry.blood#L36" target="_blank" rel="noopener" aria-label="bsqlite.ABI_SQL on GitHub">source ↗</a></div>

```blood sig
pub const ABI_SQL: i32
```

<div class="ref-item" id="bsqlite-ABI_TEXT"><a class="ref-name" href="#bsqlite-ABI_TEXT">bsqlite.ABI_TEXT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/ffi/registry.blood#L26" target="_blank" rel="noopener" aria-label="bsqlite.ABI_TEXT on GitHub">source ↗</a></div>

```blood sig
pub const ABI_TEXT: u32
```

<div class="ref-item" id="bsqlite-ABI_TRAP"><a class="ref-name" href="#bsqlite-ABI_TRAP">bsqlite.ABI_TRAP</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/ffi/registry.blood#L31" target="_blank" rel="noopener" aria-label="bsqlite.ABI_TRAP on GitHub">source ↗</a></div>

```blood sig
pub const ABI_TRAP: i32
```

The runtime returns zero when a trap crosses the export boundary.

<div class="ref-item" id="bsqlite-ABI_TRUNCATED"><a class="ref-name" href="#bsqlite-ABI_TRUNCATED">bsqlite.ABI_TRUNCATED</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/ffi/registry.blood#L54" target="_blank" rel="noopener" aria-label="bsqlite.ABI_TRUNCATED on GitHub">source ↗</a></div>

```blood sig
pub const ABI_TRUNCATED: i32
```

<div class="ref-item" id="bsqlite-ABI_TX"><a class="ref-name" href="#bsqlite-ABI_TX">bsqlite.ABI_TX</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/ffi/registry.blood#L51" target="_blank" rel="noopener" aria-label="bsqlite.ABI_TX on GitHub">source ↗</a></div>

```blood sig
pub const ABI_TX: i32
```

<div class="ref-item" id="bsqlite-ABI_UNSUPPORTED"><a class="ref-name" href="#bsqlite-ABI_UNSUPPORTED">bsqlite.ABI_UNSUPPORTED</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/ffi/registry.blood#L50" target="_blank" rel="noopener" aria-label="bsqlite.ABI_UNSUPPORTED on GitHub">source ↗</a></div>

```blood sig
pub const ABI_UNSUPPORTED: i32
```

<div class="ref-item" id="bsqlite-ABI_WRITER"><a class="ref-name" href="#bsqlite-ABI_WRITER">bsqlite.ABI_WRITER</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/ffi/registry.blood#L22" target="_blank" rel="noopener" aria-label="bsqlite.ABI_WRITER on GitHub">source ↗</a></div>

```blood sig
pub const ABI_WRITER: u32
```


## pkg/bsqlite/ffi/volume.blood

[View this file on GitHub](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/ffi/volume.blood)

<p class="ref-kind">Functions</p>

<div class="ref-item" id="bsqlite-internal-abi_open_volume"><a class="ref-name" href="#bsqlite-internal-abi_open_volume">bsqlite.internal.abi_open_volume</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/ffi/volume.blood" target="_blank" rel="noopener" aria-label="bsqlite.internal.abi_open_volume on GitHub">source ↗</a></div>

```blood sig
pub fn bsqlite.internal.abi_open_volume(image: [u8], flags: u32, mut db: u64) -> i32 needs { std.sys.Fs }
```

A private database over `image` (empty: a new writer's). Its handle's
calls step it directly: there is no volume to mount.


## pkg/bsqlite/fts5/dml_match.blood

[View this file on GitHub](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/fts5/dml_match.blood)

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="bsqlite-Eq_for_FtsPhraseMode">Eq for bsqlite.FtsPhraseMode</code> <code id="bsqlite-Eq_for_FtsTargetScope">Eq for bsqlite.FtsTargetScope</code></p>


## pkg/bsqlite/fts5/fts5.blood

[View this file on GitHub](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/fts5/fts5.blood)

<p class="ref-kind">Structs</p>

<div class="ref-item" id="bsqlite-FtsTable"><a class="ref-name" href="#bsqlite-FtsTable">bsqlite.FtsTable</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/fts5/fts5.blood#L42" target="_blank" rel="noopener" aria-label="bsqlite.FtsTable on GitHub">source ↗</a></div>

```blood sig
struct bsqlite.FtsTable { name: str, cols: std.Vec<str>, content: FtsContent, content_rowid: str, tokenizer: FtsTokenizer, sql: str, shape: Table }
```

- `shape: Table`: Binding shape for DML: declared columns `0..k`, hidden command column `k` (named `name`), and hidden `rank` column `k + 1`.


## pkg/bsqlite/fts5/porter.blood

[View this file on GitHub](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/fts5/porter.blood)

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="bsqlite-Eq_for_FtsTokenizer">Eq for bsqlite.FtsTokenizer</code></p>


## pkg/bsqlite/functions/json1/path_ops.blood

[View this file on GitHub](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/functions/json1/path_ops.blood)

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="bsqlite-Eq_for_JEmitKind">Eq for bsqlite.JEmitKind</code> <code id="bsqlite-Eq_for_JInfSpell">Eq for bsqlite.JInfSpell</code> <code id="bsqlite-Eq_for_JScanMode">Eq for bsqlite.JScanMode</code></p>


## pkg/bsqlite/functions/scalar.blood

[View this file on GitHub](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/functions/scalar.blood)

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="bsqlite-Eq_for_TrimSides">Eq for bsqlite.TrimSides</code></p>


## pkg/bsqlite/functions/scalar/format.blood

[View this file on GitHub](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/functions/scalar/format.blood)

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="bsqlite-Eq_for_FieldPad">Eq for bsqlite.FieldPad</code> <code id="bsqlite-Eq_for_FloatSign">Eq for bsqlite.FloatSign</code></p>


## pkg/bsqlite/memory.blood

[View this file on GitHub](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/memory.blood)

<p class="ref-kind">Structs</p>

<div class="ref-item" id="bsqlite-MemoryBase"><a class="ref-name" href="#bsqlite-MemoryBase">bsqlite.MemoryBase</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/memory.blood#L7" target="_blank" rel="noopener" aria-label="bsqlite.MemoryBase on GitHub">source ↗</a></div>

```blood sig
pub struct MemoryBase
```

The committed bytes of a private database: a `:memory:` connection or an
opened image, laid out as its main file would be. Nothing else can name,
lock, read or recover it, so a commit copies pages straight in: no
journal, checksum, sync or read-back.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="bsqlite-Database-open_memory"><a class="ref-name" href="#bsqlite-Database-open_memory">bsqlite.Database.open_memory</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/memory.blood#L54" target="_blank" rel="noopener" aria-label="bsqlite.Database.open_memory on GitHub">source ↗</a></div>

```blood sig
pub fn Database.open_memory(image: [u8], access: Access) -> Database needs { std.sys.Fs } fails { Error }
```

A private database: `image`, or a new empty one for a writer. It has no
name, journal, log or scratch file, so no call on it reaches std.sys.Fs.
Its hash tables use an all-zero key. When querying untrusted data, call
`Database.open_memory_with_key` with a key from `std.sys.Random`.

<div class="ref-item" id="bsqlite-Database-open_memory_rw"><a class="ref-name" href="#bsqlite-Database-open_memory_rw">bsqlite.Database.open_memory_rw</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/memory.blood#L69" target="_blank" rel="noopener" aria-label="bsqlite.Database.open_memory_rw on GitHub">source ↗</a></div>

```blood sig
pub fn Database.open_memory_rw() -> Database needs { std.sys.Fs } fails { Error }
```

Open a fresh, private, writable in-memory database. Its hash tables use an
all-zero key. When querying untrusted data, call
`Database.open_memory_rw_with_key` with a key from `std.sys.Random`.

<div class="ref-item" id="bsqlite-Database-open_memory_rw_with_key"><a class="ref-name" href="#bsqlite-Database-open_memory_rw_with_key">bsqlite.Database.open_memory_rw_with_key</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/memory.blood#L61" target="_blank" rel="noopener" aria-label="bsqlite.Database.open_memory_rw_with_key on GitHub">source ↗</a></div>

```blood sig
pub fn Database.open_memory_rw_with_key(key: std.crypto.SipKey) -> Database needs { std.sys.Fs } fails { Error }
```

Open a fresh, private, writable in-memory database seeded with
per-connection `SipKey` `key` for keyed query hash tables.

<div class="ref-item" id="bsqlite-Database-open_memory_with_key"><a class="ref-name" href="#bsqlite-Database-open_memory_with_key">bsqlite.Database.open_memory_with_key</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/memory.blood#L41" target="_blank" rel="noopener" aria-label="bsqlite.Database.open_memory_with_key on GitHub">source ↗</a></div>

```blood sig
pub fn Database.open_memory_with_key(image: [u8], access: Access, key: std.crypto.SipKey) -> Database needs { std.sys.Fs } fails { Error }
```

A private database seeded with per-connection `SipKey` `key` for keyed query
hash tables: `image`, or a new empty one for a writer. It has no name,
journal, log or scratch file, so no call on it reaches std.sys.Fs.

<div class="ref-item" id="bsqlite-MemoryBase-len"><a class="ref-name" href="#bsqlite-MemoryBase-len">bsqlite.MemoryBase.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/memory.blood#L9" target="_blank" rel="noopener" aria-label="bsqlite.MemoryBase.len on GitHub">source ↗</a></div>

```blood sig
pub fn MemoryBase.len(m: MemoryBase) -> u64
```

<div class="ref-item" id="bsqlite-MemoryBase-read"><a class="ref-name" href="#bsqlite-MemoryBase-read">bsqlite.MemoryBase.read</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/memory.blood#L12" target="_blank" rel="noopener" aria-label="bsqlite.MemoryBase.read on GitHub">source ↗</a></div>

```blood sig
fn bsqlite.MemoryBase.read(m: MemoryBase, at: u64, len: u64, mut dst: std.bytes.Bytes) fails { Error }
```

Replace `dst` with the `len` bytes at `at`, as a file read would.


## pkg/bsqlite/oracle/acid/main.blood

[View this file on GitHub](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/oracle/acid/main.blood)

<p class="ref-kind">Functions</p>

<div class="ref-item" id="bsqlite-acid-main"><a class="ref-name" href="#bsqlite-acid-main">bsqlite.acid.main</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/oracle/acid/main.blood#L1015" target="_blank" rel="noopener" aria-label="bsqlite.acid.main on GitHub">source ↗</a></div>

```blood sig
pub fn main() -> u8
```


## pkg/bsqlite/output.blood

[View this file on GitHub](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/output.blood)

<p class="ref-kind">Structs</p>

<div class="ref-item" id="bsqlite-Output"><a class="ref-name" href="#bsqlite-Output">bsqlite.Output</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/output.blood#L5" target="_blank" rel="noopener" aria-label="bsqlite.Output on GitHub">source ↗</a></div>

```blood sig
struct bsqlite.Output { destination: Destination, cells: std.Vec<OwnedVal>, returning: Spool, buf: std.bytes.Bytes, scratch: str, spill: std.Option<Spill>, spilled: u64, sent: u64, sealed: u64, last_size: u64, repeats: std.Vec<RepeatSpan> }
```

No descriptor that can reach the caller enters the query engine. A batch
owns its TSV until the last statement and snapshot check both succeed.

<div class="ref-item" id="bsqlite-Spill"><a class="ref-name" href="#bsqlite-Spill">bsqlite.Spill</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/output.blood#L23" target="_blank" rel="noopener" aria-label="bsqlite.Spill on GitHub">source ↗</a></div>

```blood sig
struct bsqlite.Spill { reader: i32, writer: i32 }
```

<p class="ref-kind">Functions</p>

<div class="ref-item" id="bsqlite-Output-block_size"><a class="ref-name" href="#bsqlite-Output-block_size">bsqlite.Output.block_size</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/output.blood#L129" target="_blank" rel="noopener" aria-label="bsqlite.Output.block_size on GitHub">source ↗</a></div>

```blood sig
fn bsqlite.Output.block_size(out: Output) -> u64
```

<div class="ref-item" id="bsqlite-Output-ensure_room"><a class="ref-name" href="#bsqlite-Output-ensure_room">bsqlite.Output.ensure_room</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/output.blood#L192" target="_blank" rel="noopener" aria-label="bsqlite.Output.ensure_room on GitHub">source ↗</a></div>

```blood sig
fn bsqlite.Output.ensure_room(mut out: Output, len: u64) needs { std.sys.Fs } fails { Error }
```

<div class="ref-item" id="bsqlite-Output-flush_ready"><a class="ref-name" href="#bsqlite-Output-flush_ready">bsqlite.Output.flush_ready</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/output.blood#L145" target="_blank" rel="noopener" aria-label="bsqlite.Output.flush_ready on GitHub">source ↗</a></div>

```blood sig
fn bsqlite.Output.flush_ready(mut out: Output) needs { std.sys.Fs } fails { Error }
```

Surface scratch failures before a later statement can commit. Keep
the bytes in place so adjacent blocks still compare across statements.

<div class="ref-item" id="bsqlite-Output-memory"><a class="ref-name" href="#bsqlite-Output-memory">bsqlite.Output.memory</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/output.blood#L34" target="_blank" rel="noopener" aria-label="bsqlite.Output.memory on GitHub">source ↗</a></div>

```blood sig
fn bsqlite.Output.memory() -> Output
```

<div class="ref-item" id="bsqlite-Output-publish"><a class="ref-name" href="#bsqlite-Output-publish">bsqlite.Output.publish</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/output.blood#L371" target="_blank" rel="noopener" aria-label="bsqlite.Output.publish on GitHub">source ↗</a></div>

```blood sig
fn bsqlite.Output.publish(mut out: Output, fd: i32) needs { std.sys.Fs } fails { Error }
```

The sole hand-off to a borrowed descriptor. Keep the pager pinned
through playback. Nothing after this point can fail SQL execution.

<div class="ref-item" id="bsqlite-Output-publish_stdio"><a class="ref-name" href="#bsqlite-Output-publish_stdio">bsqlite.Output.publish_stdio</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/output.blood#L390" target="_blank" rel="noopener" aria-label="bsqlite.Output.publish_stdio on GitHub">source ↗</a></div>

```blood sig
fn bsqlite.Output.publish_stdio(mut out: Output) needs { std.sys.Fs, std.sys.Stdio } fails { Error }
```

`publish` to standard output instead of a borrowed descriptor, with the same playback.
An answer that never spilled goes from memory to `std.sys.Stdio` with no disk write.

<div class="ref-item" id="bsqlite-Output-release"><a class="ref-name" href="#bsqlite-Output-release">bsqlite.Output.release</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/output.blood#L95" target="_blank" rel="noopener" aria-label="bsqlite.Output.release on GitHub">source ↗</a></div>

```blood sig
fn bsqlite.Output.release(mut out: Output) needs { std.sys.Fs }
```

Close a private spill once; clearing the slot makes a sibling release a no-op.

<div class="ref-item" id="bsqlite-Output-settle_number"><a class="ref-name" href="#bsqlite-Output-settle_number">bsqlite.Output.settle_number</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/output.blood#L208" target="_blank" rel="noopener" aria-label="bsqlite.Output.settle_number on GitHub">source ↗</a></div>

```blood sig
fn bsqlite.Output.settle_number(mut out: Output, start: u64) needs { std.sys.Fs } fails { Error }
```

<div class="ref-item" id="bsqlite-Output-staged"><a class="ref-name" href="#bsqlite-Output-staged">bsqlite.Output.staged</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/output.blood#L41" target="_blank" rel="noopener" aria-label="bsqlite.Output.staged on GitHub">source ↗</a></div>

```blood sig
fn bsqlite.Output.staged(scratch: str) -> Output
```

A script's answer: memory until it passes FLUSH_AT, then an unlinked file under
`scratch` (`""`: memory only, bounded by MAX_RETAINED). Nothing touches `scratch`
before the first spill.

<div class="ref-item" id="bsqlite-Spill-open"><a class="ref-name" href="#bsqlite-Spill-open">bsqlite.Spill.open</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/output.blood#L47" target="_blank" rel="noopener" aria-label="bsqlite.Spill.open on GitHub">source ↗</a></div>

```blood sig
fn bsqlite.Spill.open(dir: str) -> Spill needs { std.sys.Fs } fails { Error }
```


## pkg/bsqlite/query.blood

[View this file on GitHub](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/query.blood)

<p class="ref-kind">Enums</p>

<div class="ref-item" id="bsqlite-Destination"><a class="ref-name" href="#bsqlite-Destination">bsqlite.Destination</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/query.blood#L37" target="_blank" rel="noopener" aria-label="bsqlite.Destination on GitHub">source ↗</a></div>

```blood sig
enum bsqlite.Destination { Tsv, Typed, Discard }
```


## pkg/bsqlite/query/compound.blood

[View this file on GitHub](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/query/compound.blood)

<p class="ref-kind">Structs</p>

<div class="ref-item" id="bsqlite-Arm"><a class="ref-name" href="#bsqlite-Arm">bsqlite.Arm</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/query/compound.blood#L6" target="_blank" rel="noopener" aria-label="bsqlite.Arm on GitHub">source ↗</a></div>

```blood sig
struct bsqlite.Arm { op: SetOp, sql: str, base: std.Option<u64>, after_with: bool }
```


## pkg/bsqlite/query/exec.blood

[View this file on GitHub](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/query/exec.blood)

<p class="ref-kind">Structs</p>

<div class="ref-item" id="bsqlite-Outcome"><a class="ref-name" href="#bsqlite-Outcome">bsqlite.Outcome</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/query/exec.blood#L701" target="_blank" rel="noopener" aria-label="bsqlite.Outcome on GitHub">source ↗</a></div>

```blood sig
pub struct Outcome { rows: u64, plan: Plan, peak_rows: u64, changes: i64, total_changes: i64, last_insert_rowid: i64, used_outer: bool, used_non_trig_outer: bool, ran: bool }
```

The rows produced and the path that produced them.

- `peak_rows: u64`: Peak admitted output rows plus retained groups in this SELECT. Excludes hash keys, join inputs and child statements.
- `ran: bool`: Whether a script call executed at least one statement (false for empty, whitespace-, comment-, or `;`-only scripts).

<div class="ref-item" id="bsqlite-ScanBuffers"><a class="ref-name" href="#bsqlite-ScanBuffers">bsqlite.ScanBuffers</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/query/exec.blood#L313" target="_blank" rel="noopener" aria-label="bsqlite.ScanBuffers on GitHub">source ↗</a></div>

```blood sig
struct bsqlite.ScanBuffers { page: std.bytes.Bytes, bytes: std.bytes.Bytes, rec: Rec }
```

<div class="ref-item" id="bsqlite-TableRef"><a class="ref-name" href="#bsqlite-TableRef">bsqlite.TableRef</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/query/exec.blood#L8" target="_blank" rel="noopener" aria-label="bsqlite.TableRef on GitHub">source ↗</a></div>

```blood sig
pub struct TableRef { cols: [ColSpec], rowid_alias: std.Option<u32>, root: u32, without_rowid: bool, generated: std.Option<[GenExpr]> }
```

A table bound for execution: its columns (as views) and rowid-alias column.

<p class="ref-kind">Enums</p>

<div class="ref-item" id="bsqlite-Plan"><a class="ref-name" href="#bsqlite-Plan">bsqlite.Plan</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/query/exec.blood#L682" target="_blank" rel="noopener" aria-label="bsqlite.Plan on GitHub">source ↗</a></div>

```blood sig
pub enum Plan { NoTable, Join, HashJoin, Derived, Compound, CountStar, RowidSeek (i64), RowidRange (RowRange), IndexEq, IndexRange, IndexScan, PrimaryIndex, TableScan, LimitZero }
```

The access path an execution chose.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="bsqlite-plan_text"><a class="ref-name" href="#bsqlite-plan_text">bsqlite.plan_text</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/query/exec.blood#L718" target="_blank" rel="noopener" aria-label="bsqlite.plan_text on GitHub">source ↗</a></div>

```blood sig
pub fn plan_text(p: Plan) -> str
```

A one-line description of an access path, for `--plan`.

<div class="ref-item" id="bsqlite-ScanBuffers-empty"><a class="ref-name" href="#bsqlite-ScanBuffers-empty">bsqlite.ScanBuffers.empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/query/exec.blood#L319" target="_blank" rel="noopener" aria-label="bsqlite.ScanBuffers.empty on GitHub">source ↗</a></div>

```blood sig
fn bsqlite.ScanBuffers.empty() -> ScanBuffers
```


## pkg/bsqlite/query/fast_scan.blood

[View this file on GitHub](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/query/fast_scan.blood)

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="bsqlite-Eq_for_PointKey">Eq for bsqlite.PointKey</code></p>


## pkg/bsqlite/query/fast_scan/agg.blood

[View this file on GitHub](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/query/fast_scan/agg.blood)

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="bsqlite-Eq_for_FastAggOp">Eq for bsqlite.FastAggOp</code> <code id="bsqlite-Eq_for_FastUnaryOp">Eq for bsqlite.FastUnaryOp</code></p>


## pkg/bsqlite/query/group_scan.blood

[View this file on GitHub](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/query/group_scan.blood)

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="bsqlite-Eq_for_Gk">Eq for bsqlite.Gk</code></p>


## pkg/bsqlite/query/index.blood

[View this file on GitHub](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/query/index.blood)

<p class="ref-kind">Structs</p>

<div class="ref-item" id="bsqlite-IndexPlan"><a class="ref-name" href="#bsqlite-IndexPlan">bsqlite.IndexPlan</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/query/index.blood#L68" target="_blank" rel="noopener" aria-label="bsqlite.IndexPlan on GitHub">source ↗</a></div>

```blood sig
struct bsqlite.IndexPlan { tail: IndexTail, root: u32, unique_eq: bool, arity: u64, access: IndexAccess, all_stripped: bool }
```

<p class="ref-kind">Enums</p>

<div class="ref-item" id="bsqlite-IndexTail"><a class="ref-name" href="#bsqlite-IndexTail">bsqlite.IndexTail</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/query/index.blood#L65" target="_blank" rel="noopener" aria-label="bsqlite.IndexTail on GitHub">source ↗</a></div>

```blood sig
enum bsqlite.IndexTail { Rowid, Primary (u64), Clustered (u64) }
```


## pkg/bsqlite/query/index/plan.blood

[View this file on GitHub](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/query/index/plan.blood)

<p class="ref-kind">Structs</p>

<div class="ref-item" id="bsqlite-IndexCursor"><a class="ref-name" href="#bsqlite-IndexCursor">bsqlite.IndexCursor</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/query/index/plan.blood#L553" target="_blank" rel="noopener" aria-label="bsqlite.IndexCursor on GitHub">source ↗</a></div>

```blood sig
struct bsqlite.IndexCursor { frames: std.Vec<IndexFrame>, spare: std.bytes.Bytes, next_page: std.Option<u32>, remaining: u64, has_seek: bool, seek_mode: u8, seek_flags: u8, seek_unique: bool, seek_aff: Affinity, seek_rng_aff: Affinity, seek_tail: IndexTail, seek_root: u32, seek_arity: u64, seek_eq: i64, seek_lo: i64, seek_hi: i64, seek_t_off: u32, seek_t_len: u32, seek_col0: u32, seek_rng_col: u32, seek_plan: std.Vec<IndexPlan>, scratch: std.bytes.Bytes, rec: Rec, borrowed: bool, phase: u8, no_shortcut: bool, exhausted: bool, exhaust_depth: u64, exhaust_pgno: u32, exhaust_at: u64 }
```

<p class="ref-kind">Functions</p>

<div class="ref-item" id="bsqlite-IndexCursor-advance_phase"><a class="ref-name" href="#bsqlite-IndexCursor-advance_phase">bsqlite.IndexCursor.advance_phase</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/query/index/plan.blood#L835" target="_blank" rel="noopener" aria-label="bsqlite.IndexCursor.advance_phase on GitHub">source ↗</a></div>

```blood sig
fn bsqlite.IndexCursor.advance_phase(mut c: IndexCursor, p: Pager, plan: IndexPlan) -> bool
```

<div class="ref-item" id="bsqlite-IndexCursor-open"><a class="ref-name" href="#bsqlite-IndexCursor-open">bsqlite.IndexCursor.open</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/query/index/plan.blood#L748" target="_blank" rel="noopener" aria-label="bsqlite.IndexCursor.open on GitHub">source ↗</a></div>

```blood sig
fn bsqlite.IndexCursor.open(p: Pager, root: u32, seek: Option<IndexPlan>) -> IndexCursor
```

<div class="ref-item" id="bsqlite-IndexCursor-open_borrowed"><a class="ref-name" href="#bsqlite-IndexCursor-open_borrowed">bsqlite.IndexCursor.open_borrowed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/query/index/plan.blood#L758" target="_blank" rel="noopener" aria-label="bsqlite.IndexCursor.open_borrowed on GitHub">source ↗</a></div>

```blood sig
fn bsqlite.IndexCursor.open_borrowed(p: Pager, root: u32, seek: Option<IndexPlan>) -> IndexCursor
```

<div class="ref-item" id="bsqlite-IndexCursor-park"><a class="ref-name" href="#bsqlite-IndexCursor-park">bsqlite.IndexCursor.park</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/query/index/plan.blood#L792" target="_blank" rel="noopener" aria-label="bsqlite.IndexCursor.park on GitHub">source ↗</a></div>

```blood sig
fn bsqlite.IndexCursor.park(mut c: IndexCursor)
```

Releases all pinned frames while retaining buffer capacity for reuse.

<div class="ref-item" id="bsqlite-IndexCursor-refresh_budget"><a class="ref-name" href="#bsqlite-IndexCursor-refresh_budget">bsqlite.IndexCursor.refresh_budget</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/query/index/plan.blood#L831" target="_blank" rel="noopener" aria-label="bsqlite.IndexCursor.refresh_budget on GitHub">source ↗</a></div>

```blood sig
fn bsqlite.IndexCursor.refresh_budget(mut c: IndexCursor, p: Pager)
```

Resets the traversal budget for a new mutation epoch when the parked path
stayed unchanged, since pages freed behind the cursor may be reused ahead.

<div class="ref-item" id="bsqlite-IndexCursor-reopen"><a class="ref-name" href="#bsqlite-IndexCursor-reopen">bsqlite.IndexCursor.reopen</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/query/index/plan.blood#L808" target="_blank" rel="noopener" aria-label="bsqlite.IndexCursor.reopen on GitHub">source ↗</a></div>

```blood sig
fn bsqlite.IndexCursor.reopen(mut c: IndexCursor, p: Pager, root: u32, seek: Option<IndexPlan>, borrowed: bool, phase: u8)
```


## pkg/bsqlite/query/index/seek.blood

[View this file on GitHub](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/query/index/seek.blood)

<p class="ref-kind">Functions</p>

<div class="ref-item" id="bsqlite-IndexCursor-entry"><a class="ref-name" href="#bsqlite-IndexCursor-entry">bsqlite.IndexCursor.entry</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/query/index/seek.blood#L694" target="_blank" rel="noopener" aria-label="bsqlite.IndexCursor.entry on GitHub">source ↗</a></div>

```blood sig
fn bsqlite.IndexCursor.entry(mut c: IndexCursor, mut p: Pager, i: u64, plan: IndexPlan, lits: [u8], slots: [u64], mut target: Vec<OwnedVal>) -> (Ordering, Option<i64>) needs { std.sys.Fs } fails { Error }
```

Decodes the top frame's entry `i`: on the borrowed frame when its record is
local, otherwise on a copy with the overflow assembled. An in-range entry's
primary locator is read into `target` when `slots` names one.

<div class="ref-item" id="bsqlite-IndexCursor-next"><a class="ref-name" href="#bsqlite-IndexCursor-next">bsqlite.IndexCursor.next</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/query/index/seek.blood#L606" target="_blank" rel="noopener" aria-label="bsqlite.IndexCursor.next on GitHub">source ↗</a></div>

```blood sig
fn bsqlite.IndexCursor.next(mut c: IndexCursor, mut p: Pager, lits: [u8]) -> Option<u64> needs { std.sys.Fs } fails { Error }
```

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="bsqlite-Eq_for_TrimPhase">Eq for bsqlite.TrimPhase</code></p>


## pkg/bsqlite/query/join.blood

[View this file on GitHub](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/query/join.blood)

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="bsqlite-Eq_for_IdxScanMode">Eq for bsqlite.IdxScanMode</code> <code id="bsqlite-Eq_for_TailWhere">Eq for bsqlite.TailWhere</code></p>


## pkg/bsqlite/query/join/plan.blood

[View this file on GitHub](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/query/join/plan.blood)

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="bsqlite-Eq_for_StepCacheMode">Eq for bsqlite.StepCacheMode</code></p>


## pkg/bsqlite/query/local_scan.blood

[View this file on GitHub](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/query/local_scan.blood)

<p class="ref-kind">Structs</p>

<div class="ref-item" id="bsqlite-AggFilter"><a class="ref-name" href="#bsqlite-AggFilter">bsqlite.AggFilter</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/query/local_scan.blood#L841" target="_blank" rel="noopener" aria-label="bsqlite.AggFilter on GitHub">source ↗</a></div>

```blood sig
struct bsqlite.AggFilter { base: LocalFilter, likes: std.Vec<LikePred>, arith: std.Vec<ArithPred>, arith_exprs: std.Vec<LocalArith>, need: u64, active: bool }
```

Filter used exclusively by `fast_agg`, extending `LocalFilter` with pre-parsed
ASCII `LIKE` predicates, non-negated integer-literal `BETWEEN` predicates, and
simple arithmetic comparisons without changing the `LocalFilter` contract relied
on by `fast_dml` and `fast_topk`.

<div class="ref-item" id="bsqlite-LocalArith"><a class="ref-name" href="#bsqlite-LocalArith">bsqlite.LocalArith</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/query/local_scan.blood#L733" target="_blank" rel="noopener" aria-label="bsqlite.LocalArith on GitHub">source ↗</a></div>

```blood sig
struct bsqlite.LocalArith { a: ArithLeaf, b: ArithLeaf, c: ArithLeaf, op1: ArithOp, op2: std.Option<ArithOp>, c_left: bool }
```

One or two chained `+`/`-`/`*` operations over local columns and integer literals (56 bytes).

<div class="ref-item" id="bsqlite-LocalFields"><a class="ref-name" href="#bsqlite-LocalFields">bsqlite.LocalFields</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/query/local_scan.blood#L99" target="_blank" rel="noopener" aria-label="bsqlite.LocalFields on GitHub">source ↗</a></div>

```blood sig
struct bsqlite.LocalFields { count: u64, types: [u64; 32], offs: [u64; 32], .. }
```

The serial types and body offsets of a local record's leading fields,
plus an 8-slot direct-mapped cache of proven short (`hdr_len <= 8`,
`8 <= total < 128`) single-byte-serial headers. `hdr_keys[i]` stores the
masked little-endian header bytes (`0` = empty, reusing `hdr_cache_key`
and `hdr_cache_slot`); `hdr_offs[i]` packs field offsets `0..6` in bits
`0..55` and exact payload length `total` in bits `56..63`.

<div class="ref-item" id="bsqlite-LocalFilter"><a class="ref-name" href="#bsqlite-LocalFilter">bsqlite.LocalFilter</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/query/local_scan.blood#L332" target="_blank" rel="noopener" aria-label="bsqlite.LocalFilter on GitHub">source ↗</a></div>

```blood sig
struct bsqlite.LocalFilter { preds: std.Vec<IntPred>, sets: std.Vec<SetPred>, range: RowRange, need: u64 }
```

A WHERE the fast paths decide on a local record: exact rowid bounds, which
the walk's range enforces, integer predicates and integer-set memberships.

<div class="ref-item" id="bsqlite-ScanLeaf"><a class="ref-name" href="#bsqlite-ScanLeaf">bsqlite.ScanLeaf</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/query/local_scan.blood#L18" target="_blank" rel="noopener" aria-label="bsqlite.ScanLeaf on GitHub">source ↗</a></div>

```blood sig
struct bsqlite.ScanLeaf { page: ScanPage, layout: PageLayout }
```

One table leaf lent by `next_leaf`, valid until its next call.

<p class="ref-kind">Enums</p>

<div class="ref-item" id="bsqlite-IntPred"><a class="ref-name" href="#bsqlite-IntPred">bsqlite.IntPred</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/query/local_scan.blood#L285" target="_blank" rel="noopener" aria-label="bsqlite.IntPred on GitHub">source ↗</a></div>

```blood sig
enum bsqlite.IntPred { Cmp { col: LocalCol, op: IntCmp, rhs: i64 }, IsNull (LocalCol), IsNotNull (LocalCol) }
```

A conjunct an integer register decides exactly.

<div class="ref-item" id="bsqlite-LocalCol"><a class="ref-name" href="#bsqlite-LocalCol">bsqlite.LocalCol</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/query/local_scan.blood#L61" target="_blank" rel="noopener" aria-label="bsqlite.LocalCol on GitHub">source ↗</a></div>

```blood sig
enum bsqlite.LocalCol { Rowid, Field (u64) }
```

A column the fast paths read from a local record: the rowid or a leading field.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="bsqlite-AggFilter-test"><a class="ref-name" href="#bsqlite-AggFilter-test">bsqlite.AggFilter.test</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/query/local_scan.blood#L921" target="_blank" rel="noopener" aria-label="bsqlite.AggFilter.test on GitHub">source ↗</a></div>

```blood sig
fn bsqlite.AggFilter.test(af: AggFilter, q: Query, f: LocalFields, payload: [u8], rowid: i64, mut scratch: std.bytes.Bytes) -> Option<bool> fails { Error }
```

<div class="ref-item" id="bsqlite-IntPred-col"><a class="ref-name" href="#bsqlite-IntPred-col">bsqlite.IntPred.col</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/query/local_scan.blood#L307" target="_blank" rel="noopener" aria-label="bsqlite.IntPred.col on GitHub">source ↗</a></div>

```blood sig
fn bsqlite.IntPred.col(pr: IntPred) -> LocalCol
```

<div class="ref-item" id="bsqlite-LocalArith-eval_int"><a class="ref-name" href="#bsqlite-LocalArith-eval_int">bsqlite.LocalArith.eval_int</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/query/local_scan.blood#L772" target="_blank" rel="noopener" aria-label="bsqlite.LocalArith.eval_int on GitHub">source ↗</a></div>

```blood sig
fn bsqlite.LocalArith.eval_int(la: LocalArith, f: LocalFields, payload: [u8], rowid: i64) -> LocalNum
```

<div class="ref-item" id="bsqlite-LocalArith-eval_val"><a class="ref-name" href="#bsqlite-LocalArith-eval_val">bsqlite.LocalArith.eval_val</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/query/local_scan.blood#L795" target="_blank" rel="noopener" aria-label="bsqlite.LocalArith.eval_val on GitHub">source ↗</a></div>

```blood sig
fn bsqlite.LocalArith.eval_val(la: LocalArith, f: LocalFields, payload: [u8], rowid: i64, buf: Buf) -> Val fails { Error }
```

<div class="ref-item" id="bsqlite-LocalCol-need"><a class="ref-name" href="#bsqlite-LocalCol-need">bsqlite.LocalCol.need</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/query/local_scan.blood#L64" target="_blank" rel="noopener" aria-label="bsqlite.LocalCol.need on GitHub">source ↗</a></div>

```blood sig
fn bsqlite.LocalCol.need(col: LocalCol) -> u64
```

The leading fields a read of `col` needs decoded.

<div class="ref-item" id="bsqlite-LocalFields-empty"><a class="ref-name" href="#bsqlite-LocalFields-empty">bsqlite.LocalFields.empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/query/local_scan.blood#L107" target="_blank" rel="noopener" aria-label="bsqlite.LocalFields.empty on GitHub">source ↗</a></div>

```blood sig
fn bsqlite.LocalFields.empty() -> LocalFields
```

<div class="ref-item" id="bsqlite-LocalFields-num"><a class="ref-name" href="#bsqlite-LocalFields-num">bsqlite.LocalFields.num</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/query/local_scan.blood#L208" target="_blank" rel="noopener" aria-label="bsqlite.LocalFields.num on GitHub">source ↗</a></div>

```blood sig
fn bsqlite.LocalFields.num(f: LocalFields, payload: [u8], rowid: i64, col: LocalCol) -> LocalNum
```

`col` of the current row. A field past a short record reads NULL.

<div class="ref-item" id="bsqlite-LocalFields-own"><a class="ref-name" href="#bsqlite-LocalFields-own">bsqlite.LocalFields.own</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/query/local_scan.blood#L234" target="_blank" rel="noopener" aria-label="bsqlite.LocalFields.own on GitHub">source ↗</a></div>

```blood sig
fn bsqlite.LocalFields.own(f: LocalFields, payload: [u8], rowid: i64, col: LocalCol, affinity: Affinity, limit: u64, mut data: u64, mut bytes: u64, mut vals: Vec<OwnedVal>) fails { Error }
```

Own `col` of the current row into `vals`, charged as `project` charges a
projected value. `data` sums the row's value bytes against `limit`.

<div class="ref-item" id="bsqlite-LocalFields-read"><a class="ref-name" href="#bsqlite-LocalFields-read">bsqlite.LocalFields.read</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/query/local_scan.blood#L176" target="_blank" rel="noopener" aria-label="bsqlite.LocalFields.read on GitHub">source ↗</a></div>

```blood sig
fn bsqlite.LocalFields.read(mut f: LocalFields, payload: [u8], need: u64) fails { Error }
```

Decode the first `need` (at most `LOCAL_FIELDS`) fields with the checks of
`record_prefix`. A short record leaves `count` below `need`. Callers may vary
`need` across calls on the same cache: only complete valid headers are
cached, with all `h - 1` offsets stored.

<div class="ref-item" id="bsqlite-LocalFields-val"><a class="ref-name" href="#bsqlite-LocalFields-val">bsqlite.LocalFields.val</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/query/local_scan.blood#L225" target="_blank" rel="noopener" aria-label="bsqlite.LocalFields.val on GitHub">source ↗</a></div>

```blood sig
fn bsqlite.LocalFields.val(f: LocalFields, payload: [u8], rowid: i64, col: LocalCol, affinity: Affinity) -> Val fails { Error }
```

`col` exactly as `read_col` decodes it, NaN as NULL.

<div class="ref-item" id="bsqlite-LocalFilter-access"><a class="ref-name" href="#bsqlite-LocalFilter-access">bsqlite.LocalFilter.access</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/query/local_scan.blood#L405" target="_blank" rel="noopener" aria-label="bsqlite.LocalFilter.access on GitHub">source ↗</a></div>

```blood sig
fn bsqlite.LocalFilter.access(f: LocalFilter) -> Plan
```

The access path a walk of the filter's rowid range reports.

<div class="ref-item" id="bsqlite-LocalFilter-test"><a class="ref-name" href="#bsqlite-LocalFilter-test">bsqlite.LocalFilter.test</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/query/local_scan.blood#L381" target="_blank" rel="noopener" aria-label="bsqlite.LocalFilter.test on GitHub">source ↗</a></div>

```blood sig
fn bsqlite.LocalFilter.test(lf: LocalFilter, q: Query, f: LocalFields, payload: [u8], rowid: i64) -> Option<bool> fails { Error }
```

Whether the current row passes every conjunct, or `.None` when a
comparison meets a value only the general executor decides.

<div class="ref-item" id="bsqlite-ScanLeaf-view"><a class="ref-name" href="#bsqlite-ScanLeaf-view">bsqlite.ScanLeaf.view</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/query/local_scan.blood#L21" target="_blank" rel="noopener" aria-label="bsqlite.ScanLeaf.view on GitHub">source ↗</a></div>

```blood sig
fn bsqlite.ScanLeaf.view(l: ScanLeaf, p: Pager) -> [u8] from { p } fails { Error }
```

The usable bytes of a lent leaf.

<div class="ref-item" id="bsqlite-TableCursor-local_cell"><a class="ref-name" href="#bsqlite-TableCursor-local_cell">bsqlite.TableCursor.local_cell</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/query/local_scan.blood#L49" target="_blank" rel="noopener" aria-label="bsqlite.TableCursor.local_cell on GitHub">source ↗</a></div>

```blood sig
fn bsqlite.TableCursor.local_cell(mut c: TableCursor, page: [u8], h: PageLayout, i: u64) -> ScanCell from { page } fails { Error }
```

Cell `i` of a lent leaf. Rowids must still ascend strictly across the walk.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="bsqlite-Eq_for_ArithOp">Eq for bsqlite.ArithOp</code> <code id="bsqlite-Eq_for_IntCmp">Eq for bsqlite.IntCmp</code> <code id="bsqlite-Eq_for_LocalCol">Eq for bsqlite.LocalCol</code> <code id="bsqlite-Eq_for_ScanOutcome">Eq for bsqlite.ScanOutcome</code></p>


## pkg/bsqlite/query/pushdown.blood

[View this file on GitHub](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/query/pushdown.blood)

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="bsqlite-Eq_for_ArmSource">Eq for bsqlite.ArmSource</code> <code id="bsqlite-Eq_for_ColRefCheck">Eq for bsqlite.ColRefCheck</code> <code id="bsqlite-Eq_for_CteMatch">Eq for bsqlite.CteMatch</code> <code id="bsqlite-Eq_for_GuardScope">Eq for bsqlite.GuardScope</code> <code id="bsqlite-Eq_for_ProjSafety">Eq for bsqlite.ProjSafety</code> <code id="bsqlite-Eq_for_PushMode">Eq for bsqlite.PushMode</code> <code id="bsqlite-Eq_for_PushSourceKind">Eq for bsqlite.PushSourceKind</code></p>


## pkg/bsqlite/query/relation.blood

[View this file on GitHub](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/query/relation.blood)

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="bsqlite-Eq_for_EqSide">Eq for bsqlite.EqSide</code> <code id="bsqlite-Eq_for_KeyMatch">Eq for bsqlite.KeyMatch</code> <code id="bsqlite-Eq_for_SavedCteKind">Eq for bsqlite.SavedCteKind</code></p>


## pkg/bsqlite/query/results.blood

[View this file on GitHub](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/query/results.blood)

<p class="ref-kind">Structs</p>

<div class="ref-item" id="bsqlite-OutRow"><a class="ref-name" href="#bsqlite-OutRow">bsqlite.OutRow</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/query/results.blood#L5" target="_blank" rel="noopener" aria-label="bsqlite.OutRow on GitHub">source ↗</a></div>

```blood sig
pub struct OutRow { vals: std.Vec<OwnedVal>, keys: std.Vec<OwnedVal>, ord: u64, bytes: u64, col0_json: bool }
```

Results which must outlive a cursor step have independent typed columns.
Direction, collation and NULL placement live once in the bound ORDER BY.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="bsqlite-Eq_for_NullPair">Eq for bsqlite.NullPair</code></p>


## pkg/bsqlite/query/results/project.blood

[View this file on GitHub](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/query/results/project.blood)

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="bsqlite-RadixSortOrder_for_RowSortOrder">RadixSortOrder for bsqlite.RowSortOrder</code></p>


## pkg/bsqlite/query/subquery.blood

[View this file on GitHub](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/query/subquery.blood)

<p class="ref-kind">Structs</p>

<div class="ref-item" id="bsqlite-Membership"><a class="ref-name" href="#bsqlite-Membership">bsqlite.Membership</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/query/subquery.blood#L94" target="_blank" rel="noopener" aria-label="bsqlite.Membership on GitHub">source ↗</a></div>

```blood sig
struct bsqlite.Membership { keys: std.Vec<Val>, payload: std.Vec<Val>, payload_json: std.Vec<bool>, errs: std.Vec<Error>, poison_keys: std.Vec<Val>, poison_errs: std.Vec<Error>, index: std.SecureMap<std.Vec<u8>, u64>, has_null: bool, aff: Affinity, coll: Collation, coll_explicit: bool, inner_first: bool, width: u32, probe_first: u32, cols_aff: std.Vec<Affinity>, cols_coll: std.Vec<Collation>, cols_explicit: std.Vec<bool>, compound_rhs: bool, null_rows: std.Vec<u32>, hash_key: std.crypto.SipKey, .. }
```

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="bsqlite-Eq_for_BetweenMode">Eq for bsqlite.BetweenMode</code> <code id="bsqlite-Eq_for_ColAffKind">Eq for bsqlite.ColAffKind</code> <code id="bsqlite-Eq_for_ExprCollate">Eq for bsqlite.ExprCollate</code> <code id="bsqlite-Eq_for_ExprEvalClass">Eq for bsqlite.ExprEvalClass</code> <code id="bsqlite-Eq_for_KeyCoercion">Eq for bsqlite.KeyCoercion</code> <code id="bsqlite-Eq_for_SubNeed">Eq for bsqlite.SubNeed</code> <code id="bsqlite-Eq_for_ValuesShape">Eq for bsqlite.ValuesShape</code></p>


## pkg/bsqlite/query/subquery/row_set.blood

[View this file on GitHub](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/query/subquery/row_set.blood)

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="bsqlite-Eq_for_AliasMemo">Eq for bsqlite.AliasMemo</code> <code id="bsqlite-Eq_for_EpCache">Eq for bsqlite.EpCache</code> <code id="bsqlite-Eq_for_EpMemo">Eq for bsqlite.EpMemo</code> <code id="bsqlite-Eq_for_EvalCapKey">Eq for bsqlite.EvalCapKey</code> <code id="bsqlite-Eq_for_EvalKey">Eq for bsqlite.EvalKey</code> <code id="bsqlite-Eq_for_ExprWalk">Eq for bsqlite.ExprWalk</code> <code id="bsqlite-Ord_for_EvalCapKey">Ord for bsqlite.EvalCapKey</code> <code id="bsqlite-Ord_for_EvalKey">Ord for bsqlite.EvalKey</code></p>


## pkg/bsqlite/query/topk.blood

[View this file on GitHub](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/query/topk.blood)

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="bsqlite-Eq_for_FastWalkMode">Eq for bsqlite.FastWalkMode</code> <code id="bsqlite-RadixSortOrder_for_FlatRowSortOrder">RadixSortOrder for bsqlite.FlatRowSortOrder</code></p>


## pkg/bsqlite/query/window/eval.blood

[View this file on GitHub](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/query/window/eval.blood)

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="bsqlite-WinSortCache-Eq_for_IntKey">Eq for bsqlite.WinSortCache.IntKey</code> <code id="bsqlite-WinSortCache-Ord_for_IntKey">Ord for bsqlite.WinSortCache.IntKey</code></p>


## pkg/bsqlite/query/window/parse.blood

[View this file on GitHub](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/query/window/parse.blood)

<p class="ref-kind">Structs</p>

<div class="ref-item" id="bsqlite-WinDef"><a class="ref-name" href="#bsqlite-WinDef">bsqlite.WinDef</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/query/window/parse.blood#L61" target="_blank" rel="noopener" aria-label="bsqlite.WinDef on GitHub">source ↗</a></div>

```blood sig
struct bsqlite.WinDef { name: StrSpan, spec: WinSpec, at: u32, expr_start: u32, expr_end: u32 }
```

One named entry in a `SELECT ... WINDOW name AS (...)` clause.

<div class="ref-item" id="bsqlite-WinExpr"><a class="ref-name" href="#bsqlite-WinExpr">bsqlite.WinExpr</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/query/window/parse.blood#L70" target="_blank" rel="noopener" aria-label="bsqlite.WinExpr on GitHub">source ↗</a></div>

```blood sig
struct bsqlite.WinExpr { func: WinFunc, agg: AggArg, arg0: std.Option<ExprId>, arg1: std.Option<ExprId>, arg2: std.Option<ExprId>, ref_name: std.Option<StrSpan>, spec: WinSpec, at: u32, node: ExprId }
```

One window function invocation `fn(...) [FILTER (...)] OVER (spec | ref_name)`.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="bsqlite-Eq_for_WinBound">Eq for bsqlite.WinBound</code> <code id="bsqlite-Eq_for_WinBoundKind">Eq for bsqlite.WinBoundKind</code> <code id="bsqlite-Eq_for_WinExclude">Eq for bsqlite.WinExclude</code> <code id="bsqlite-Eq_for_WinFrame">Eq for bsqlite.WinFrame</code> <code id="bsqlite-Eq_for_WinFrameUnit">Eq for bsqlite.WinFrameUnit</code> <code id="bsqlite-Eq_for_WinFunc">Eq for bsqlite.WinFunc</code> <code id="bsqlite-Show_for_WinBound">Show for bsqlite.WinBound</code> <code id="bsqlite-Show_for_WinBoundKind">Show for bsqlite.WinBoundKind</code> <code id="bsqlite-Show_for_WinExclude">Show for bsqlite.WinExclude</code> <code id="bsqlite-Show_for_WinFrame">Show for bsqlite.WinFrame</code> <code id="bsqlite-Show_for_WinFrameUnit">Show for bsqlite.WinFrameUnit</code> <code id="bsqlite-Show_for_WinFunc">Show for bsqlite.WinFunc</code></p>


## pkg/bsqlite/schema.blood

[View this file on GitHub](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/schema.blood)

<p class="ref-kind">Structs</p>

<div class="ref-item" id="bsqlite-ColSpec"><a class="ref-name" href="#bsqlite-ColSpec">bsqlite.ColSpec</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/schema.blood#L44" target="_blank" rel="noopener" aria-label="bsqlite.ColSpec on GitHub">source ↗</a></div>

```blood sig
pub struct ColSpec { name: str, decl: str, affinity: Affinity, coll: Collation, has_coll: bool, source: u32, pk: bool, integer_pk: bool, not_null: bool, slot: i64, dflt_text: std.Option<str>, generated: bool, generated_expr: str, generated_virtual: bool, autoincrement: bool, .. }
```

One column definition parsed out of `CREATE TABLE`.

- `slot: i64`: This column's physical record slot, or -1 for a VIRTUAL generated column, which is computed on read and never stored.
- `dflt_text: std.Option<str>`: The original default literal text as written, for PRAGMA table_info.
- `generated: bool`: True for any generated column; generated_virtual is one of its kinds.
- `generated_expr: str`: The expression text inside the generated column's parentheses.
- `autoincrement: bool`: True for an INTEGER PRIMARY KEY AUTOINCREMENT column.

<div class="ref-item" id="bsqlite-GenExpr"><a class="ref-name" href="#bsqlite-GenExpr">bsqlite.GenExpr</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/schema.blood#L783" target="_blank" rel="noopener" aria-label="bsqlite.GenExpr on GitHub">source ↗</a></div>

```blood sig
pub struct GenExpr { col: u32, query: Query }
```

A compiled generated-column expression, evaluated against its table row.

<div class="ref-item" id="bsqlite-IndexKey"><a class="ref-name" href="#bsqlite-IndexKey">bsqlite.IndexKey</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/schema.blood#L572" target="_blank" rel="noopener" aria-label="bsqlite.IndexKey on GitHub">source ↗</a></div>

```blood sig
pub struct IndexKey { column: u32, coll: Collation, desc: bool }
```

An ordered search is legal only after every position, direction and
comparison rule is known. A complete expression index can still be visited
in full using its arity. A partial index cannot enumerate the table.

<div class="ref-item" id="bsqlite-Schema"><a class="ref-name" href="#bsqlite-Schema">bsqlite.Schema</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/schema.blood#L818" target="_blank" rel="noopener" aria-label="bsqlite.Schema on GitHub">source ↗</a></div>

```blood sig
pub struct Schema { tables: std.Vec<Table>, views: std.Vec<CommonTable>, .. }
```

Every table, index and view named by `sqlite_schema`.

<div class="ref-item" id="bsqlite-Table"><a class="ref-name" href="#bsqlite-Table">bsqlite.Table</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/schema.blood#L789" target="_blank" rel="noopener" aria-label="bsqlite.Table on GitHub">source ↗</a></div>

```blood sig
pub struct Table { name: str, root: u32, sql: str, cols: std.Vec<ColSpec>, rowid_alias: std.Option<u32>, without_rowid: bool, generated: std.Vec<GenExpr>, generated_order: std.Vec<u32>, autoincrement: std.Option<u32>, .. }
```

A read-only table: its root page, its DDL, and its parsed columns.

- `generated: std.Vec<GenExpr>`: Every generated column's bound expression, in declaration order.
- `generated_order: std.Vec<u32>`: Generated columns in dependency order (dependencies first).
- `autoincrement: std.Option<u32>`: The INTEGER PRIMARY KEY AUTOINCREMENT column, if any.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="bsqlite-internal-parse_create_table"><a class="ref-name" href="#bsqlite-internal-parse_create_table">bsqlite.internal.parse_create_table</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/schema.blood" target="_blank" rel="noopener" aria-label="bsqlite.internal.parse_create_table on GitHub">source ↗</a></div>

```blood sig
pub fn bsqlite.internal.parse_create_table(sql: str) -> Vec<ColSpec>
```

Parses the column list of a CREATE TABLE statement, mapping every declared column
to its physical record slot: a VIRTUAL generated column is computed, never stored,
so the columns after it live one slot earlier than their declared position.

<div class="ref-item" id="bsqlite-Schema-fts_index"><a class="ref-name" href="#bsqlite-Schema-fts_index">bsqlite.Schema.fts_index</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/schema.blood#L849" target="_blank" rel="noopener" aria-label="bsqlite.Schema.fts_index on GitHub">source ↗</a></div>

```blood sig
fn bsqlite.Schema.fts_index(s: Schema, name: str) -> Option<u64>
```

<div class="ref-item" id="bsqlite-Schema-table_index"><a class="ref-name" href="#bsqlite-Schema-table_index">bsqlite.Schema.table_index</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/schema.blood#L840" target="_blank" rel="noopener" aria-label="bsqlite.Schema.table_index on GitHub">source ↗</a></div>

```blood sig
pub fn Schema.table_index(s: Schema, name: str) -> Option<u64>
```

Index of `name` among the schema's tables.

<div class="ref-item" id="bsqlite-Schema-view_index"><a class="ref-name" href="#bsqlite-Schema-view_index">bsqlite.Schema.view_index</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/schema.blood#L845" target="_blank" rel="noopener" aria-label="bsqlite.Schema.view_index on GitHub">source ↗</a></div>

```blood sig
pub fn Schema.view_index(s: Schema, name: str) -> Option<u64>
```

Index of `name` among the schema's views.

<div class="ref-item" id="bsqlite-Table-col_index"><a class="ref-name" href="#bsqlite-Table-col_index">bsqlite.Table.col_index</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/schema.blood#L894" target="_blank" rel="noopener" aria-label="bsqlite.Table.col_index on GitHub">source ↗</a></div>

```blood sig
pub fn Table.col_index(t: Table, name: str) -> Option<u64>
```

Index of `name` among a table's columns.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="bsqlite-Eq_for_Visibility">Eq for bsqlite.Visibility</code></p>


## pkg/bsqlite/schema/catalog.blood

[View this file on GitHub](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/schema/catalog.blood)

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="bsqlite-Eq_for_ObjectRef">Eq for bsqlite.ObjectRef</code> <code id="bsqlite-Eq_for_RefPart">Eq for bsqlite.RefPart</code></p>


## pkg/bsqlite/schema/ddl.blood

[View this file on GitHub](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/schema/ddl.blood)

<p class="ref-kind">Structs</p>

<div class="ref-item" id="bsqlite-Ddl"><a class="ref-name" href="#bsqlite-Ddl">bsqlite.Ddl</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/schema/ddl.blood#L98" target="_blank" rel="noopener" aria-label="bsqlite.Ddl on GitHub">source ↗</a></div>

```blood sig
struct bsqlite.Ddl { b: [u8], at: u64 }
```

A token cursor over one statement; at always advances through the raw bytes.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="bsqlite-Ddl-accept"><a class="ref-name" href="#bsqlite-Ddl-accept">bsqlite.Ddl.accept</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/schema/ddl.blood#L115" target="_blank" rel="noopener" aria-label="bsqlite.Ddl.accept on GitHub">source ↗</a></div>

```blood sig
fn bsqlite.Ddl.accept(mut d: Ddl, word: str) -> bool
```

<div class="ref-item" id="bsqlite-Ddl-expect"><a class="ref-name" href="#bsqlite-Ddl-expect">bsqlite.Ddl.expect</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/schema/ddl.blood#L121" target="_blank" rel="noopener" aria-label="bsqlite.Ddl.expect on GitHub">source ↗</a></div>

```blood sig
fn bsqlite.Ddl.expect(mut d: Ddl, word: str) fails { Error }
```

<div class="ref-item" id="bsqlite-Ddl-is_word"><a class="ref-name" href="#bsqlite-Ddl-is_word">bsqlite.Ddl.is_word</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/schema/ddl.blood#L111" target="_blank" rel="noopener" aria-label="bsqlite.Ddl.is_word on GitHub">source ↗</a></div>

```blood sig
fn bsqlite.Ddl.is_word(d: Ddl, word: str) -> bool
```

<div class="ref-item" id="bsqlite-Ddl-peek"><a class="ref-name" href="#bsqlite-Ddl-peek">bsqlite.Ddl.peek</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/schema/ddl.blood#L103" target="_blank" rel="noopener" aria-label="bsqlite.Ddl.peek on GitHub">source ↗</a></div>

```blood sig
fn bsqlite.Ddl.peek(d: Ddl) -> Token
```

<div class="ref-item" id="bsqlite-Ddl-punct"><a class="ref-name" href="#bsqlite-Ddl-punct">bsqlite.Ddl.punct</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/schema/ddl.blood#L113" target="_blank" rel="noopener" aria-label="bsqlite.Ddl.punct on GitHub">source ↗</a></div>

```blood sig
fn bsqlite.Ddl.punct(d: Ddl, c: u8) -> bool
```

<div class="ref-item" id="bsqlite-Ddl-take"><a class="ref-name" href="#bsqlite-Ddl-take">bsqlite.Ddl.take</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/schema/ddl.blood#L105" target="_blank" rel="noopener" aria-label="bsqlite.Ddl.take on GitHub">source ↗</a></div>

```blood sig
fn bsqlite.Ddl.take(mut d: Ddl) -> Token
```

<div class="ref-item" id="bsqlite-Ddl-take_name"><a class="ref-name" href="#bsqlite-Ddl-take_name">bsqlite.Ddl.take_name</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/schema/ddl.blood#L127" target="_blank" rel="noopener" aria-label="bsqlite.Ddl.take_name on GitHub">source ↗</a></div>

```blood sig
fn bsqlite.Ddl.take_name(mut d: Ddl) -> Token fails { Error }
```

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="bsqlite-Eq_for_ConflictMode">Eq for bsqlite.ConflictMode</code> <code id="bsqlite-Eq_for_KeySig">Eq for bsqlite.KeySig</code></p>


## pkg/bsqlite/schema/fk/check.blood

[View this file on GitHub](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/schema/fk/check.blood)

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="bsqlite-Eq_for_MissCert">Eq for bsqlite.MissCert</code></p>


## pkg/bsqlite/schema/fk/debt.blood

[View this file on GitHub](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/schema/fk/debt.blood)

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="bsqlite-Eq_for_CheckTime">Eq for bsqlite.CheckTime</code> <code id="bsqlite-Eq_for_DebtKeyKind">Eq for bsqlite.DebtKeyKind</code> <code id="bsqlite-Eq_for_RuleKey">Eq for bsqlite.RuleKey</code></p>


## pkg/bsqlite/schema/fk/schema.blood

[View this file on GitHub](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/schema/fk/schema.blood)

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="bsqlite-Eq_for_RefAction">Eq for bsqlite.RefAction</code> <code id="bsqlite-Eq_for_RefTime">Eq for bsqlite.RefTime</code></p>


## pkg/bsqlite/schema/generated.blood

[View this file on GitHub](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/schema/generated.blood)

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="bsqlite-Eq_for_SchemaTrust">Eq for bsqlite.SchemaTrust</code> <code id="bsqlite-Eq_for_TrustCheck">Eq for bsqlite.TrustCheck</code></p>


## pkg/bsqlite/schema/name_sites.blood

[View this file on GitHub](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/schema/name_sites.blood)

<p class="ref-kind">Structs</p>

<div class="ref-item" id="bsqlite-TokenSite"><a class="ref-name" href="#bsqlite-TokenSite">bsqlite.TokenSite</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/schema/name_sites.blood#L9" target="_blank" rel="noopener" aria-label="bsqlite.TokenSite on GitHub">source ↗</a></div>

```blood sig
struct bsqlite.TokenSite { role: TokenRole, span: StrSpan }
```


## pkg/bsqlite/session.blood

[View this file on GitHub](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/session.blood)

<p class="ref-kind">Functions</p>

<div class="ref-item" id="bsqlite-internal-next_sql"><a class="ref-name" href="#bsqlite-internal-next_sql">bsqlite.internal.next_sql</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/session.blood" target="_blank" rel="noopener" aria-label="bsqlite.internal.next_sql on GitHub">source ↗</a></div>

```blood sig
pub fn bsqlite.internal.next_sql(b: [u8], start: u64) -> (u64, u64) fails { Error }
```

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="bsqlite-Eq_for_BeginMode">Eq for bsqlite.BeginMode</code> <code id="bsqlite-Eq_for_Conflict">Eq for bsqlite.Conflict</code> <code id="bsqlite-Eq_for_ConflictPolicy">Eq for bsqlite.ConflictPolicy</code> <code id="bsqlite-Eq_for_Decision">Eq for bsqlite.Decision</code> <code id="bsqlite-Eq_for_HoleKind">Eq for bsqlite.HoleKind</code> <code id="bsqlite-Eq_for_SearchProof">Eq for bsqlite.SearchProof</code> <code id="bsqlite-Eq_for_Target">Eq for bsqlite.Target</code> <code id="bsqlite-Eq_for_WriteScope">Eq for bsqlite.WriteScope</code> <code id="bsqlite-Eq_for_WriteSubqueries">Eq for bsqlite.WriteSubqueries</code></p>


## pkg/bsqlite/session/control.blood

[View this file on GitHub](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/session/control.blood)

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="bsqlite-Eq_for_WalClose">Eq for bsqlite.WalClose</code></p>


## pkg/bsqlite/session/pragma.blood

[View this file on GitHub](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/session/pragma.blood)

<p class="ref-kind">Enums</p>

<div class="ref-item" id="bsqlite-PragmaOp"><a class="ref-name" href="#bsqlite-PragmaOp">bsqlite.PragmaOp</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/session/pragma.blood#L3" target="_blank" rel="noopener" aria-label="bsqlite.PragmaOp on GitHub">source ↗</a></div>

```blood sig
enum bsqlite.PragmaOp { JournalMode, SetJournalMode (MainMode), Synchronous, SetSynchronous (SyncPolicy), WalAutocheckpoint, SetWalAutocheckpoint (u64), WalCheckpoint (Checkpoint), PageSize, SetPageSize (u64), PageCount, FreelistCount, SchemaVersion, UserVersion, SetUserVersion (u32), ApplicationId, SetApplicationId (u32), Encoding, ForeignKeys, SetForeignKeys (bool), DeferForeignKeys, SetDeferForeignKeys (bool), RecursiveTriggers, SetRecursiveTriggers (bool), ForeignKeyCheck, ForeignKeyCheckTable (str), ForeignKeyList (std.Option<str>), CacheSize, SetCacheSize (i64), TableInfo (std.Option<str>), TableXInfo (std.Option<str>), IndexList (std.Option<str>), IndexInfo (std.Option<str>), IndexXInfo (std.Option<str>), DatabaseList, BusyTimeout, SetBusyTimeout (i64), IntegrityCheck, LockingMode, SetLockingMode (bool), Fullfsync, SetFullfsync (bool), TempStore, SetTempStore (u8), MmapSize, Threads, TrustedSchema, SetTrustedSchema (bool), BsqliteFastPaths, SetBsqliteFastPaths (bool) }
```

<p class="ref-kind">Functions</p>

<div class="ref-item" id="bsqlite-internal-parse_pragma"><a class="ref-name" href="#bsqlite-internal-parse_pragma">bsqlite.internal.parse_pragma</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/session/pragma.blood" target="_blank" rel="noopener" aria-label="bsqlite.internal.parse_pragma on GitHub">source ↗</a></div>

```blood sig
pub fn bsqlite.internal.parse_pragma(sql: [u8]) fails { Error }
```

<div class="ref-item" id="bsqlite-PragmaOp-writes"><a class="ref-name" href="#bsqlite-PragmaOp-writes">bsqlite.PragmaOp.writes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/session/pragma.blood#L45" target="_blank" rel="noopener" aria-label="bsqlite.PragmaOp.writes on GitHub">source ↗</a></div>

```blood sig
fn bsqlite.PragmaOp.writes(op: PragmaOp) -> bool
```


## pkg/bsqlite/session/pull.blood

[View this file on GitHub](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/session/pull.blood)

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="bsqlite-Eq_for_PlanAccess">Eq for bsqlite.PlanAccess</code></p>


## pkg/bsqlite/session/schema_exec.blood

[View this file on GitHub](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/session/schema_exec.blood)

<p class="ref-kind">Functions</p>

<div class="ref-item" id="bsqlite-execute_script"><a class="ref-name" href="#bsqlite-execute_script">bsqlite.execute_script</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/session/schema_exec.blood#L1038" target="_blank" rel="noopener" aria-label="bsqlite.execute_script on GitHub">source ↗</a></div>

```blood sig
pub fn execute_script(path: str, sql: str, header: bool, fd: i32) -> Outcome needs { std.sys.Fs } fails { Error }
```

Run a script with a bounded in-memory result. Each autocommit publishes
separately. An error discards the entire result and any uncommitted work.
SQL dates use the same fixed clock as `execute_script_in`.

<div class="ref-item" id="bsqlite-execute_script_in"><a class="ref-name" href="#bsqlite-execute_script_in">bsqlite.execute_script_in</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/session/schema_exec.blood#L1069" target="_blank" rel="noopener" aria-label="bsqlite.execute_script_in on GitHub">source ↗</a></div>

```blood sig
pub fn execute_script_in(path: str, sql: str, header: bool, fd: i32, scratch: str) -> Outcome needs { std.sys.Fs } fails { Error }
```

With a scratch directory, spill large results into an unlinked file.
The descriptor belongs to the caller, even when publication fails.
SQL dates use the same fixed clock as a `Database` that has not set its own.

<div class="ref-item" id="bsqlite-execute_script_stdio"><a class="ref-name" href="#bsqlite-execute_script_stdio">bsqlite.execute_script_stdio</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/session/schema_exec.blood#L1077" target="_blank" rel="noopener" aria-label="bsqlite.execute_script_stdio on GitHub">source ↗</a></div>

```blood sig
pub fn execute_script_stdio(path: str, sql: str, header: bool, scratch: str) -> Outcome needs { std.sys.Fs, std.sys.Stdio, std.sys.Clock } fails { Error }
```

`execute_script_in` publishing to `std.sys.Stdio` instead of a descriptor. A result
under FLUSH_AT never touches `scratch`: it goes from memory straight to stdout. A
reader that hung up fails `BrokenPipe`. SQL dates use the UTC time the script starts,
read once from `std.sys.Clock`.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="bsqlite-Eq_for_ScriptAccess">Eq for bsqlite.ScriptAccess</code> <code id="bsqlite-Eq_for_StatColumn">Eq for bsqlite.StatColumn</code></p>


## pkg/bsqlite/session/statement.blood

[View this file on GitHub](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/session/statement.blood)

<p class="ref-kind">Structs</p>

<div class="ref-item" id="bsqlite-Statement"><a class="ref-name" href="#bsqlite-Statement">bsqlite.Statement</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/session/statement.blood#L22" target="_blank" rel="noopener" aria-label="bsqlite.Statement on GitHub">source ↗</a></div>

```blood sig
pub linear struct Statement
```

A statement owns its SQL, program, bindings and current row. The shared
word identifies its owner, never a pointer to the file or the database.

<p class="ref-kind">Enums</p>

<div class="ref-item" id="bsqlite-StatementEnd"><a class="ref-name" href="#bsqlite-StatementEnd">bsqlite.StatementEnd</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/session/statement.blood#L74" target="_blank" rel="noopener" aria-label="bsqlite.StatementEnd on GitHub">source ↗</a></div>

```blood sig
pub enum StatementEnd { Closed, Failed (Error), WrongOwner (Statement) }
```

<div class="ref-item" id="bsqlite-StepResult"><a class="ref-name" href="#bsqlite-StepResult">bsqlite.StepResult</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/session/statement.blood#L4" target="_blank" rel="noopener" aria-label="bsqlite.StepResult on GitHub">source ↗</a></div>

```blood sig
pub enum StepResult { Row, Done }
```

<p class="ref-kind">Functions</p>

<div class="ref-item" id="bsqlite-internal-release_statement"><a class="ref-name" href="#bsqlite-internal-release_statement">bsqlite.internal.release_statement</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/session/statement.blood" target="_blank" rel="noopener" aria-label="bsqlite.internal.release_statement on GitHub">source ↗</a></div>

```blood sig
pub fn bsqlite.internal.release_statement(move st: Statement)
```

<div class="ref-item" id="bsqlite-Statement-release_closed"><a class="ref-name" href="#bsqlite-Statement-release_closed">bsqlite.Statement.release_closed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/session/statement.blood#L201" target="_blank" rel="noopener" aria-label="bsqlite.Statement.release_closed on GitHub">source ↗</a></div>

```blood sig
pub fn Statement.release_closed(move st: Statement) -> Option<Statement>
```

An orphan has no pager or file resource. A live child must go back to
the owner, since completing its execution can still fail.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="bsqlite-Eq_for_ActiveKind">Eq for bsqlite.ActiveKind</code> <code id="bsqlite-Eq_for_DrainBufKind">Eq for bsqlite.DrainBufKind</code> <code id="bsqlite-Eq_for_PrepareMode">Eq for bsqlite.PrepareMode</code> <code id="bsqlite-Eq_for_SchemaStamp">Eq for bsqlite.SchemaStamp</code> <code id="bsqlite-Eq_for_StepResult">Eq for bsqlite.StepResult</code></p>


## pkg/bsqlite/session/statement/exec.blood

[View this file on GitHub](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/session/statement/exec.blood)

<p class="ref-kind">Functions</p>

<div class="ref-item" id="bsqlite-Database-prepare"><a class="ref-name" href="#bsqlite-Database-prepare">bsqlite.Database.prepare</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/session/statement/exec.blood#L35" target="_blank" rel="noopener" aria-label="bsqlite.Database.prepare on GitHub">source ↗</a></div>

```blood sig
pub fn Database.prepare(mut db: Database, sql: str) -> Statement needs { std.sys.Fs } fails { Error }
```

<div class="ref-item" id="bsqlite-Statement-bind"><a class="ref-name" href="#bsqlite-Statement-bind">bsqlite.Statement.bind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/session/statement/exec.blood#L119" target="_blank" rel="noopener" aria-label="bsqlite.Statement.bind on GitHub">source ↗</a></div>

```blood sig
pub fn Statement.bind(mut st: Statement, index: u32, value: OwnedVal) fails { Error }
```

<div class="ref-item" id="bsqlite-Statement-cancel"><a class="ref-name" href="#bsqlite-Statement-cancel">bsqlite.Statement.cancel</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/session/statement/exec.blood#L969" target="_blank" rel="noopener" aria-label="bsqlite.Statement.cancel on GitHub">source ↗</a></div>

```blood sig
pub fn Statement.cancel(move st: Statement, mut db: Database) -> StatementEnd needs { std.sys.Fs }
```

Finalize `st`, cancelling any pending draining `RETURNING` write boundary before closing
instead of committing it (unlike `Statement.finish`). Safe on idle, done, or read-only
statements; consumes `st` on `Closed` and `Failed`, returning `WrongOwner(st)` if `db` does
not own `st`.

<div class="ref-item" id="bsqlite-Statement-clear_bindings"><a class="ref-name" href="#bsqlite-Statement-clear_bindings">bsqlite.Statement.clear_bindings</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/session/statement/exec.blood#L197" target="_blank" rel="noopener" aria-label="bsqlite.Statement.clear_bindings on GitHub">source ↗</a></div>

```blood sig
pub fn Statement.clear_bindings(mut st: Statement) fails { Error }
```

<div class="ref-item" id="bsqlite-Statement-column"><a class="ref-name" href="#bsqlite-Statement-column">bsqlite.Statement.column</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/session/statement/exec.blood#L100" target="_blank" rel="noopener" aria-label="bsqlite.Statement.column on GitHub">source ↗</a></div>

```blood sig
pub fn Statement.column(st: Statement, column: u32) -> view OwnedVal from { st } fails { Error }
```

<div class="ref-item" id="bsqlite-Statement-column_count"><a class="ref-name" href="#bsqlite-Statement-column_count">bsqlite.Statement.column_count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/session/statement/exec.blood#L81" target="_blank" rel="noopener" aria-label="bsqlite.Statement.column_count on GitHub">source ↗</a></div>

```blood sig
pub fn Statement.column_count(st: Statement) -> u32
```

<div class="ref-item" id="bsqlite-Statement-column_decltype"><a class="ref-name" href="#bsqlite-Statement-column_decltype">bsqlite.Statement.column_decltype</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/session/statement/exec.blood#L92" target="_blank" rel="noopener" aria-label="bsqlite.Statement.column_decltype on GitHub">source ↗</a></div>

```blood sig
pub fn Statement.column_decltype(st: Statement, column: u32) -> [u8] from { st } fails { Error }
```

<div class="ref-item" id="bsqlite-Statement-column_name"><a class="ref-name" href="#bsqlite-Statement-column_name">bsqlite.Statement.column_name</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/session/statement/exec.blood#L85" target="_blank" rel="noopener" aria-label="bsqlite.Statement.column_name on GitHub">source ↗</a></div>

```blood sig
pub fn Statement.column_name(st: Statement, column: u32) -> [u8] from { st } fails { Error }
```

<div class="ref-item" id="bsqlite-Statement-finish"><a class="ref-name" href="#bsqlite-Statement-finish">bsqlite.Statement.finish</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/session/statement/exec.blood#L950" target="_blank" rel="noopener" aria-label="bsqlite.Statement.finish on GitHub">source ↗</a></div>

```blood sig
pub fn Statement.finish(move st: Statement, mut db: Database) -> StatementEnd needs { std.sys.Fs }
```

<div class="ref-item" id="bsqlite-Statement-parameter_count"><a class="ref-name" href="#bsqlite-Statement-parameter_count">bsqlite.Statement.parameter_count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/session/statement/exec.blood#L79" target="_blank" rel="noopener" aria-label="bsqlite.Statement.parameter_count on GitHub">source ↗</a></div>

```blood sig
pub fn Statement.parameter_count(st: Statement) -> u32
```

<div class="ref-item" id="bsqlite-Statement-reset"><a class="ref-name" href="#bsqlite-Statement-reset">bsqlite.Statement.reset</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/session/statement/exec.blood#L890" target="_blank" rel="noopener" aria-label="bsqlite.Statement.reset on GitHub">source ↗</a></div>

```blood sig
pub fn Statement.reset(mut st: Statement, mut db: Database) needs { std.sys.Fs } fails { Error }
```

<div class="ref-item" id="bsqlite-Statement-step"><a class="ref-name" href="#bsqlite-Statement-step">bsqlite.Statement.step</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/session/statement/exec.blood#L777" target="_blank" rel="noopener" aria-label="bsqlite.Statement.step on GitHub">source ↗</a></div>

```blood sig
pub fn Statement.step(mut st: Statement, mut db: Database) -> StepResult needs { std.sys.Fs } fails { Error }
```


## pkg/bsqlite/session/writer.blood

[View this file on GitHub](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/session/writer.blood)

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="bsqlite-Eq_for_DefaultExprMode">Eq for bsqlite.DefaultExprMode</code></p>


## pkg/bsqlite/sql.blood

[View this file on GitHub](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/sql.blood)

<p class="ref-kind">Structs</p>

<div class="ref-item" id="bsqlite-AggArg"><a class="ref-name" href="#bsqlite-AggArg">bsqlite.AggArg</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/sql.blood#L147" target="_blank" rel="noopener" aria-label="bsqlite.AggArg on GitHub">source ↗</a></div>

```blood sig
pub struct AggArg { arg: std.Option<ExprId>, separator: std.Option<ExprId>, filter: std.Option<ExprId>, distinct: bool, .. }
```

<div class="ref-item" id="bsqlite-CommonTable"><a class="ref-name" href="#bsqlite-CommonTable">bsqlite.CommonTable</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/sql.blood#L227" target="_blank" rel="noopener" aria-label="bsqlite.CommonTable on GitHub">source ↗</a></div>

```blood sig
pub struct CommonTable { name: str, columns: std.Vec<str>, sql: str, base: std.Option<u64>, definition: str, body_at: u32 }
```

<div class="ref-item" id="bsqlite-ExprId"><a class="ref-name" href="#bsqlite-ExprId">bsqlite.ExprId</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/sql.blood#L41" target="_blank" rel="noopener" aria-label="bsqlite.ExprId on GitHub">source ↗</a></div>

```blood sig
pub struct ExprId
```

A typed handle into a query's expression arena.

<div class="ref-item" id="bsqlite-Parser"><a class="ref-name" href="#bsqlite-Parser">bsqlite.Parser</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/sql.blood#L413" target="_blank" rel="noopener" aria-label="bsqlite.Parser on GitHub">source ↗</a></div>

```blood sig
struct bsqlite.Parser { b: [u8], toks: std.Vec<Token>, params: [OwnedVal], pos: u64, depth: u32, parameter_uses: u64, syntax: SyntaxUse, slots: std.Option<SlotSource>, seen_with: bool }
```

The parse cursor: tokens over the source bytes plus the current position.

<div class="ref-item" id="bsqlite-Query"><a class="ref-name" href="#bsqlite-Query">bsqlite.Query</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/sql.blood#L330" target="_blank" rel="noopener" aria-label="bsqlite.Query on GitHub">source ↗</a></div>

```blood sig
pub struct Query { uses_outer: bool, stepped: bool, args: std.Vec<ExprId>, lits: std.Vec<u8>, ctes: std.Vec<CommonTable>, value_rows: std.Vec<std.Vec<ExprId>>, values_no_merge_from: u64, projected: u64, parameter: std.Option<ExprId>, filter: std.Option<ExprId>, defer_filter: std.Option<ExprId>, defer_key_err: bool, group_by: std.Vec<ExprId>, having: std.Option<ExprId>, limit: std.Option<u64>, offset: u64, bad_limit: std.Option<u64>, bad_limit_zero: bool, has_limit: bool, has_offset: bool, skip_proj: u64, distinct: bool, row_order: std.Option<bool>, needs_sample: bool, agg_args: std.Vec<AggArg>, win_parts: std.Vec<ExprId>, need_cmp: u64, resident: std.Vec<bool>, need: u64, has_agg: bool, has_ordered_agg: bool, stream: bool, sql: SqlState, .. }
```

- `parameter: std.Option<ExprId>`: Only populated for exactly one occurrence across the statement, including LIMIT and OFFSET which use their own expression arenas.
- `need_cmp: u64`: The physical slots (`slot + 1` of the highest) a row must hold as contiguous bytes: every column a filter, sort key, group key, HAVING term or aggregate argument reads whole. A bare projected column is not here: it is written straight from its overflow chain when it does not fit the leaf page.

<div class="ref-item" id="bsqlite-StrSpan"><a class="ref-name" href="#bsqlite-StrSpan">bsqlite.StrSpan</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/sql.blood#L273" target="_blank" rel="noopener" aria-label="bsqlite.StrSpan on GitHub">source ↗</a></div>

```blood sig
pub struct StrSpan { off: u32, len: u32 }
```

A byte span into the query text (for unresolved identifiers).

<p class="ref-kind">Functions</p>

<div class="ref-item" id="bsqlite-Parser-consume"><a class="ref-name" href="#bsqlite-Parser-consume">bsqlite.Parser.consume</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/sql.blood#L613" target="_blank" rel="noopener" aria-label="bsqlite.Parser.consume on GitHub">source ↗</a></div>

```blood sig
fn bsqlite.Parser.consume(mut p: Parser, name: str) -> bool
```

<div class="ref-item" id="bsqlite-Parser-expect"><a class="ref-name" href="#bsqlite-Parser-expect">bsqlite.Parser.expect</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/sql.blood#L619" target="_blank" rel="noopener" aria-label="bsqlite.Parser.expect on GitHub">source ↗</a></div>

```blood sig
fn bsqlite.Parser.expect(mut p: Parser, name: str) fails { Error }
```

<div class="ref-item" id="bsqlite-Parser-expect_punct"><a class="ref-name" href="#bsqlite-Parser-expect_punct">bsqlite.Parser.expect_punct</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/sql.blood#L454" target="_blank" rel="noopener" aria-label="bsqlite.Parser.expect_punct on GitHub">source ↗</a></div>

```blood sig
fn bsqlite.Parser.expect_punct(mut p: Parser, c: u8) fails { Error }
```

<div class="ref-item" id="bsqlite-Parser-fragment"><a class="ref-name" href="#bsqlite-Parser-fragment">bsqlite.Parser.fragment</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/sql.blood#L629" target="_blank" rel="noopener" aria-label="bsqlite.Parser.fragment on GitHub">source ↗</a></div>

```blood sig
fn bsqlite.Parser.fragment(p: Parser, start: u64) -> str
```

<div class="ref-item" id="bsqlite-Parser-ident"><a class="ref-name" href="#bsqlite-Parser-ident">bsqlite.Parser.ident</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/sql.blood#L623" target="_blank" rel="noopener" aria-label="bsqlite.Parser.ident on GitHub">source ↗</a></div>

```blood sig
fn bsqlite.Parser.ident(mut p: Parser) -> str fails { Error }
```

<div class="ref-item" id="bsqlite-Parser-nested"><a class="ref-name" href="#bsqlite-Parser-nested">bsqlite.Parser.nested</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/sql.blood#L676" target="_blank" rel="noopener" aria-label="bsqlite.Parser.nested on GitHub">source ↗</a></div>

```blood sig
fn bsqlite.Parser.nested(mut p: Parser) -> str fails { Error }
```

Capture the exact source of a nested SELECT. Its own statement arena is
prepared under the parent scope before the parent starts scanning.

<div class="ref-item" id="bsqlite-Parser-peek"><a class="ref-name" href="#bsqlite-Parser-peek">bsqlite.Parser.peek</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/sql.blood#L426" target="_blank" rel="noopener" aria-label="bsqlite.Parser.peek on GitHub">source ↗</a></div>

```blood sig
fn bsqlite.Parser.peek(p: Parser) -> Token
```

<div class="ref-item" id="bsqlite-Parser-peek_at"><a class="ref-name" href="#bsqlite-Parser-peek_at">bsqlite.Parser.peek_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/sql.blood#L432" target="_blank" rel="noopener" aria-label="bsqlite.Parser.peek_at on GitHub">source ↗</a></div>

```blood sig
fn bsqlite.Parser.peek_at(p: Parser, k: u64) -> Token
```

<div class="ref-item" id="bsqlite-Parser-punct"><a class="ref-name" href="#bsqlite-Parser-punct">bsqlite.Parser.punct</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/sql.blood#L445" target="_blank" rel="noopener" aria-label="bsqlite.Parser.punct on GitHub">source ↗</a></div>

```blood sig
fn bsqlite.Parser.punct(p: Parser, c: u8) -> bool
```

<div class="ref-item" id="bsqlite-Parser-take"><a class="ref-name" href="#bsqlite-Parser-take">bsqlite.Parser.take</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/sql.blood#L448" target="_blank" rel="noopener" aria-label="bsqlite.Parser.take on GitHub">source ↗</a></div>

```blood sig
fn bsqlite.Parser.take(mut p: Parser) -> Token
```

<div class="ref-item" id="bsqlite-Parser-word"><a class="ref-name" href="#bsqlite-Parser-word">bsqlite.Parser.word</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/sql.blood#L439" target="_blank" rel="noopener" aria-label="bsqlite.Parser.word on GitHub">source ↗</a></div>

```blood sig
fn bsqlite.Parser.word(p: Parser, w: str) -> bool
```

<div class="ref-item" id="bsqlite-Parser-word_at"><a class="ref-name" href="#bsqlite-Parser-word_at">bsqlite.Parser.word_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/sql.blood#L442" target="_blank" rel="noopener" aria-label="bsqlite.Parser.word_at on GitHub">source ↗</a></div>

```blood sig
fn bsqlite.Parser.word_at(p: Parser, k: u64, w: str) -> bool
```

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="bsqlite-Eq_for_AggArg">Eq for bsqlite.AggArg</code> <code id="bsqlite-Eq_for_Aggregate">Eq for bsqlite.Aggregate</code> <code id="bsqlite-Eq_for_BetweenArg">std.Eq for bsqlite.BetweenArg</code> <code id="bsqlite-Eq_for_BoolArg">std.Eq for bsqlite.BoolArg</code> <code id="bsqlite-Eq_for_CoreFn">Eq for bsqlite.CoreFn</code> <code id="bsqlite-Eq_for_DateFn">Eq for bsqlite.DateFn</code> <code id="bsqlite-Eq_for_ExprBin">std.Eq for bsqlite.ExprBin</code> <code id="bsqlite-Eq_for_ExprId">std.Eq for bsqlite.ExprId</code> <code id="bsqlite-Eq_for_InList">std.Eq for bsqlite.InList</code> <code id="bsqlite-Eq_for_JoinKind">Eq for bsqlite.JoinKind</code> <code id="bsqlite-Eq_for_JsonFn">Eq for bsqlite.JsonFn</code> <code id="bsqlite-Eq_for_JsonLit">Eq for bsqlite.JsonLit</code> <code id="bsqlite-Eq_for_LikeArg">std.Eq for bsqlite.LikeArg</code> <code id="bsqlite-Eq_for_MathFn">Eq for bsqlite.MathFn</code> <code id="bsqlite-Eq_for_NegLit">Eq for bsqlite.NegLit</code> <code id="bsqlite-Eq_for_NullPlacement">Eq for bsqlite.NullPlacement</code> <code id="bsqlite-Eq_for_OrderKey">std.Eq for bsqlite.OrderKey</code> <code id="bsqlite-Eq_for_Ordinal">std.Eq for bsqlite.Ordinal</code> <code id="bsqlite-Eq_for_Scalar">Eq for bsqlite.Scalar</code> <code id="bsqlite-Eq_for_ScopeRef">Eq for bsqlite.ScopeRef</code> <code id="bsqlite-Eq_for_StrSpan">std.Eq for bsqlite.StrSpan</code> <code id="bsqlite-Eq_for_SyntaxUse">Eq for bsqlite.SyntaxUse</code> <code id="bsqlite-Eq_for_TvfKind">Eq for bsqlite.TvfKind</code> <code id="bsqlite-Show_for_AggArg">Show for bsqlite.AggArg</code> <code id="bsqlite-Show_for_Aggregate">Show for bsqlite.Aggregate</code> <code id="bsqlite-Show_for_BetweenArg">std.Show for bsqlite.BetweenArg</code> <code id="bsqlite-Show_for_BoolArg">std.Show for bsqlite.BoolArg</code> <code id="bsqlite-Show_for_CoreFn">Show for bsqlite.CoreFn</code> <code id="bsqlite-Show_for_DateFn">Show for bsqlite.DateFn</code> <code id="bsqlite-Show_for_ExprBin">std.Show for bsqlite.ExprBin</code> <code id="bsqlite-Show_for_ExprId">std.Show for bsqlite.ExprId</code> <code id="bsqlite-Show_for_InList">std.Show for bsqlite.InList</code> <code id="bsqlite-Show_for_JoinKind">Show for bsqlite.JoinKind</code> <code id="bsqlite-Show_for_JsonFn">Show for bsqlite.JsonFn</code> <code id="bsqlite-Show_for_LikeArg">std.Show for bsqlite.LikeArg</code> <code id="bsqlite-Show_for_MathFn">Show for bsqlite.MathFn</code> <code id="bsqlite-Show_for_NullPlacement">Show for bsqlite.NullPlacement</code> <code id="bsqlite-Show_for_OrderKey">std.Show for bsqlite.OrderKey</code> <code id="bsqlite-Show_for_Ordinal">std.Show for bsqlite.Ordinal</code> <code id="bsqlite-Show_for_Scalar">Show for bsqlite.Scalar</code> <code id="bsqlite-Show_for_StrSpan">std.Show for bsqlite.StrSpan</code></p>


## pkg/bsqlite/sql/clauses.blood

[View this file on GitHub](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/sql/clauses.blood)

<p class="ref-kind">Enums</p>

<div class="ref-item" id="bsqlite-UnionOne"><a class="ref-name" href="#bsqlite-UnionOne">bsqlite.UnionOne</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/sql/clauses.blood#L344" target="_blank" rel="noopener" aria-label="bsqlite.UnionOne on GitHub">source ↗</a></div>

```blood sig
enum bsqlite.UnionOne { Bare, Signed, None, Unsupported }
```

Eligibility of an unordered compound `LIMIT 1` (without `OFFSET`) for
SQLite's `UNION -> UNION ALL` rewrite. Single-row subquery clamping keeps
only `Bare` (omitted `LIMIT`, optionally parenthesized integer literal `1`,
or a folded non-null `IS NOT NULL` / function-free `NOT IN ()`);
signed forms like `+1` or `-(-1)` are wrapped by SQLite and become `None`.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="bsqlite-internal-parse_select"><a class="ref-name" href="#bsqlite-internal-parse_select">bsqlite.internal.parse_select</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/sql/clauses.blood" target="_blank" rel="noopener" aria-label="bsqlite.internal.parse_select on GitHub">source ↗</a></div>

```blood sig
pub fn bsqlite.internal.parse_select(src: str) -> Query fails { Error }
```

Parses exactly one read statement. No trailing tokens are ignored.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="bsqlite-Eq_for_LimitFold">Eq for bsqlite.LimitFold</code> <code id="bsqlite-Eq_for_UnionOne">Eq for bsqlite.UnionOne</code></p>


## pkg/bsqlite/sql/eval.blood

[View this file on GitHub](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/sql/eval.blood)

<p class="ref-kind">Structs</p>

<div class="ref-item" id="bsqlite-RowView"><a class="ref-name" href="#bsqlite-RowView">bsqlite.RowView</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/sql/eval.blood#L7" target="_blank" rel="noopener" aria-label="bsqlite.RowView on GitHub">source ↗</a></div>

```blood sig
struct bsqlite.RowView { table: TableRef, payload: [u8], types: [u64], offsets: [u64], rowid: i64, values: [Val], aggs: [Val], wins: std.Option<[Val]>, missing: bool, sql: SqlState }
```

Borrow one cell or one joined tuple. The only values surviving this step are
aggregate winners, group samples and admitted result rows. Offsets in computed
values refer to the caller's reusable expression scratch, never to a moved view.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="bsqlite-RowView-buf"><a class="ref-name" href="#bsqlite-RowView-buf">bsqlite.RowView.buf</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/sql/eval.blood#L21" target="_blank" rel="noopener" aria-label="bsqlite.RowView.buf on GitHub">source ↗</a></div>

```blood sig
fn bsqlite.RowView.buf(row: RowView, q: Query, scratch: std.bytes.Bytes) -> Buf
```


## pkg/bsqlite/sql/lexer.blood

[View this file on GitHub](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/sql/lexer.blood)

<p class="ref-kind">Structs</p>

<div class="ref-item" id="bsqlite-Token"><a class="ref-name" href="#bsqlite-Token">bsqlite.Token</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/sql/lexer.blood#L6" target="_blank" rel="noopener" aria-label="bsqlite.Token on GitHub">source ↗</a></div>

```blood sig
pub struct Token { kind: u8, off: u64, len: u64 }
```

The catalog and the SELECT parser use the same source coordinates. Spans always
include quotes; only evaluation spans (StrSpan/Val) address decoded literal bytes.

<div class="ref-item" id="bsqlite-TokenSink"><a class="ref-name" href="#bsqlite-TokenSink">bsqlite.TokenSink</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/sql/lexer.blood#L267" target="_blank" rel="noopener" aria-label="bsqlite.TokenSink on GitHub">source ↗</a></div>

```blood sig
struct bsqlite.TokenSink { keep: bool, toks: std.Vec<Token> }
```

Tokens a statement scan keeps for its parser. Past `tokenize`'s caps it
keeps none, and the caller lexes or streams the statement itself.

<p class="ref-kind">Constants</p>

<div class="ref-item" id="bsqlite-internal-TK_END"><a class="ref-name" href="#bsqlite-internal-TK_END">bsqlite.internal.TK_END</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/sql/lexer.blood" target="_blank" rel="noopener" aria-label="bsqlite.internal.TK_END on GitHub">source ↗</a></div>

```blood sig
pub const bsqlite.internal.TK_END: u8
```

<p class="ref-kind">Functions</p>

<div class="ref-item" id="bsqlite-internal-lex_at"><a class="ref-name" href="#bsqlite-internal-lex_at">bsqlite.internal.lex_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/sql/lexer.blood" target="_blank" rel="noopener" aria-label="bsqlite.internal.lex_at on GitHub">source ↗</a></div>

```blood sig
pub fn bsqlite.internal.lex_at(b: [u8], from: u64) -> Token
```

<div class="ref-item" id="bsqlite-internal-tok_after"><a class="ref-name" href="#bsqlite-internal-tok_after">bsqlite.internal.tok_after</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/sql/lexer.blood" target="_blank" rel="noopener" aria-label="bsqlite.internal.tok_after on GitHub">source ↗</a></div>

```blood sig
pub fn bsqlite.internal.tok_after(t: Token) -> u64
```

<div class="ref-item" id="bsqlite-internal-tok_punct"><a class="ref-name" href="#bsqlite-internal-tok_punct">bsqlite.internal.tok_punct</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/sql/lexer.blood" target="_blank" rel="noopener" aria-label="bsqlite.internal.tok_punct on GitHub">source ↗</a></div>

```blood sig
pub fn bsqlite.internal.tok_punct(b: [u8], t: Token, c: u8) -> bool
```

<div class="ref-item" id="bsqlite-internal-tokenize"><a class="ref-name" href="#bsqlite-internal-tokenize">bsqlite.internal.tokenize</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/sql/lexer.blood" target="_blank" rel="noopener" aria-label="bsqlite.internal.tokenize on GitHub">source ↗</a></div>

```blood sig
pub fn bsqlite.internal.tokenize(src: [u8]) -> Vec<Token> fails { Error }
```

<div class="ref-item" id="bsqlite-TokenSink-new"><a class="ref-name" href="#bsqlite-TokenSink-new">bsqlite.TokenSink.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/sql/lexer.blood#L269" target="_blank" rel="noopener" aria-label="bsqlite.TokenSink.new on GitHub">source ↗</a></div>

```blood sig
fn bsqlite.TokenSink.new(b: [u8], keep: bool) -> TokenSink
```

<div class="ref-item" id="bsqlite-TokenSink-push"><a class="ref-name" href="#bsqlite-TokenSink-push">bsqlite.TokenSink.push</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/sql/lexer.blood#L274" target="_blank" rel="noopener" aria-label="bsqlite.TokenSink.push on GitHub">source ↗</a></div>

```blood sig
fn bsqlite.TokenSink.push(mut s: TokenSink, t: Token)
```

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="bsqlite-Eq_for_Token">Eq for bsqlite.Token</code> <code id="bsqlite-Show_for_Token">Show for bsqlite.Token</code></p>


## pkg/bsqlite/sql/slots.blood

[View this file on GitHub](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/sql/slots.blood)

<p class="ref-kind">Structs</p>

<div class="ref-item" id="bsqlite-InlineSlots"><a class="ref-name" href="#bsqlite-InlineSlots">bsqlite.InlineSlots</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/sql/slots.blood#L201" target="_blank" rel="noopener" aria-label="bsqlite.InlineSlots on GitHub">source ↗</a></div>

```blood sig
struct bsqlite.InlineSlots { count: u32, len: u64, head: [SlotUse; 4], spill: std.Vec<SlotUse> }
```

Stack-backed slot table for up to 4 parameter sites; spills to a Vec beyond that.

<div class="ref-item" id="bsqlite-LimitPlan"><a class="ref-name" href="#bsqlite-LimitPlan">bsqlite.LimitPlan</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/sql/slots.blood#L384" target="_blank" rel="noopener" aria-label="bsqlite.LimitPlan on GitHub">source ↗</a></div>

```blood sig
struct bsqlite.LimitPlan { first: LimitTerm, second: std.Option<LimitTerm>, swap: bool }
```

<div class="ref-item" id="bsqlite-Operand"><a class="ref-name" href="#bsqlite-Operand">bsqlite.Operand</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/sql/slots.blood#L324" target="_blank" rel="noopener" aria-label="bsqlite.Operand on GitHub">source ↗</a></div>

```blood sig
struct bsqlite.Operand { node: ExprId, slot: ParamId }
```

<div class="ref-item" id="bsqlite-SlotSource"><a class="ref-name" href="#bsqlite-SlotSource">bsqlite.SlotSource</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/sql/slots.blood#L305" target="_blank" rel="noopener" aria-label="bsqlite.SlotSource on GitHub">source ↗</a></div>

```blood sig
struct bsqlite.SlotSource { uses: [SlotUse], base: std.Option<u64> }
```

A parser either reads legacy numbered arguments or emits typed operands
into an immutable plan. An absent base is persisted SQL (no bind slots).

<p class="ref-kind">Functions</p>

<div class="ref-item" id="bsqlite-InlineSlots-view"><a class="ref-name" href="#bsqlite-InlineSlots-view">bsqlite.InlineSlots.view</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/sql/slots.blood#L214" target="_blank" rel="noopener" aria-label="bsqlite.InlineSlots.view on GitHub">source ↗</a></div>

```blood sig
fn bsqlite.InlineSlots.view(s: InlineSlots) -> [SlotUse] from { s }
```


## pkg/bsqlite/storage/admit.blood

[View this file on GitHub](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/storage/admit.blood)

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="bsqlite-Eq_for_ClassDeltaDir">Eq for bsqlite.ClassDeltaDir</code> <code id="bsqlite-Eq_for_ClassSlotKind">Eq for bsqlite.ClassSlotKind</code> <code id="bsqlite-Eq_for_Coverage">Eq for bsqlite.Coverage</code> <code id="bsqlite-Eq_for_Direction">Eq for bsqlite.Direction</code> <code id="bsqlite-Eq_for_Field">Eq for bsqlite.Field</code> <code id="bsqlite-Eq_for_TreeKind">Eq for bsqlite.TreeKind</code> <code id="bsqlite-Eq_for_UniquePrefix">Eq for bsqlite.UniquePrefix</code></p>


## pkg/bsqlite/storage/admit/index.blood

[View this file on GitHub](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/storage/admit/index.blood)

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="bsqlite-Eq_for_AutoLoc">Eq for bsqlite.AutoLoc</code></p>


## pkg/bsqlite/storage/format.blood

[View this file on GitHub](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/storage/format.blood)

<p class="ref-kind">Structs</p>

<div class="ref-item" id="bsqlite-DbHeader"><a class="ref-name" href="#bsqlite-DbHeader">bsqlite.DbHeader</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/storage/format.blood#L71" target="_blank" rel="noopener" aria-label="bsqlite.DbHeader on GitHub">source ↗</a></div>

```blood sig
pub struct DbHeader { page_size: u64, write_version: u8, read_version: u8, reserved: u8, change_counter: u32, page_count: u64, freelist_trunk: u32, freelist_pages: u32, schema_cookie: u32, schema_format: u32, text_encoding: u32, user_version: u32, application_id: u32 }
```

The fields of the 100-byte header this engine relies on.

<div class="ref-item" id="bsqlite-SerialCursor"><a class="ref-name" href="#bsqlite-SerialCursor">bsqlite.SerialCursor</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/storage/format.blood#L226" target="_blank" rel="noopener" aria-label="bsqlite.SerialCursor on GitHub">source ↗</a></div>

```blood sig
struct bsqlite.SerialCursor { at: u64, len: u64, body: u64, total: u64 }
```

<p class="ref-kind">Constants</p>

<div class="ref-item" id="bsqlite-internal-DB_MAGIC"><a class="ref-name" href="#bsqlite-internal-DB_MAGIC">bsqlite.internal.DB_MAGIC</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/storage/format.blood" target="_blank" rel="noopener" aria-label="bsqlite.internal.DB_MAGIC on GitHub">source ↗</a></div>

```blood sig
pub const bsqlite.internal.DB_MAGIC: [u8; 16]
```

`"SQLite format 3"` plus the terminating NUL, the first 16 bytes of page 1.

<div class="ref-item" id="bsqlite-internal-DB_MAGIC_LEN"><a class="ref-name" href="#bsqlite-internal-DB_MAGIC_LEN">bsqlite.internal.DB_MAGIC_LEN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/storage/format.blood" target="_blank" rel="noopener" aria-label="bsqlite.internal.DB_MAGIC_LEN on GitHub">source ↗</a></div>

```blood sig
pub const bsqlite.internal.DB_MAGIC_LEN: u64
```

<div class="ref-item" id="bsqlite-internal-MAX_PAGE_SIZE"><a class="ref-name" href="#bsqlite-internal-MAX_PAGE_SIZE">bsqlite.internal.MAX_PAGE_SIZE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/storage/format.blood" target="_blank" rel="noopener" aria-label="bsqlite.internal.MAX_PAGE_SIZE on GitHub">source ↗</a></div>

```blood sig
pub const bsqlite.internal.MAX_PAGE_SIZE: u64
```

<div class="ref-item" id="bsqlite-internal-MIN_PAGE_SIZE"><a class="ref-name" href="#bsqlite-internal-MIN_PAGE_SIZE">bsqlite.internal.MIN_PAGE_SIZE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/storage/format.blood" target="_blank" rel="noopener" aria-label="bsqlite.internal.MIN_PAGE_SIZE on GitHub">source ↗</a></div>

```blood sig
pub const bsqlite.internal.MIN_PAGE_SIZE: u64
```

<div class="ref-item" id="bsqlite-internal-MIN_USABLE_SIZE"><a class="ref-name" href="#bsqlite-internal-MIN_USABLE_SIZE">bsqlite.internal.MIN_USABLE_SIZE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/storage/format.blood" target="_blank" rel="noopener" aria-label="bsqlite.internal.MIN_USABLE_SIZE on GitHub">source ↗</a></div>

```blood sig
pub const bsqlite.internal.MIN_USABLE_SIZE: u64
```

The file format's floor on usable page bytes: 480 (page size minus reserved tail).

<div class="ref-item" id="bsqlite-internal-SQLITE_TEXT_UTF8"><a class="ref-name" href="#bsqlite-internal-SQLITE_TEXT_UTF8">bsqlite.internal.SQLITE_TEXT_UTF8</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/storage/format.blood" target="_blank" rel="noopener" aria-label="bsqlite.internal.SQLITE_TEXT_UTF8 on GitHub">source ↗</a></div>

```blood sig
pub const bsqlite.internal.SQLITE_TEXT_UTF8: u32
```

<p class="ref-kind">Functions</p>

<div class="ref-item" id="bsqlite-internal-be32"><a class="ref-name" href="#bsqlite-internal-be32">bsqlite.internal.be32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/storage/format.blood" target="_blank" rel="noopener" aria-label="bsqlite.internal.be32 on GitHub">source ↗</a></div>

```blood sig
pub fn bsqlite.internal.be32(b: [u8], at: u64) -> u32 fails { Error }
```

Big-endian `u32` at `at`.

<div class="ref-item" id="bsqlite-internal-decode_local_col"><a class="ref-name" href="#bsqlite-internal-decode_local_col">bsqlite.internal.decode_local_col</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/storage/format.blood" target="_blank" rel="noopener" aria-label="bsqlite.internal.decode_local_col on GitHub">source ↗</a></div>

```blood sig
pub fn bsqlite.internal.decode_local_col(payload: [u8], column: u64, affinity: Affinity, fallback: Val) -> Val fails { Error }
```

Decode one physical field with no offset vectors. Missing trailing fields
use the schema default; an explicit NULL stays NULL. Text/blob spans refer
to payload (literal defaults refer to the query's literal buffer).

<div class="ref-item" id="bsqlite-internal-parse_header"><a class="ref-name" href="#bsqlite-internal-parse_header">bsqlite.internal.parse_header</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/storage/format.blood" target="_blank" rel="noopener" aria-label="bsqlite.internal.parse_header on GitHub">source ↗</a></div>

```blood sig
pub fn bsqlite.internal.parse_header(page1: [u8]) -> DbHeader fails { Error }
```

Validates and parses the 100-byte header that opens page 1.

<div class="ref-item" id="bsqlite-internal-record_header_len"><a class="ref-name" href="#bsqlite-internal-record_header_len">bsqlite.internal.record_header_len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/storage/format.blood" target="_blank" rel="noopener" aria-label="bsqlite.internal.record_header_len on GitHub">source ↗</a></div>

```blood sig
pub fn bsqlite.internal.record_header_len(payload: [u8]) -> u64 fails { Error }
```

Size of the record header, which always includes its own varint.

<div class="ref-item" id="bsqlite-internal-record_prefix"><a class="ref-name" href="#bsqlite-internal-record_prefix">bsqlite.internal.record_prefix</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/storage/format.blood" target="_blank" rel="noopener" aria-label="bsqlite.internal.record_prefix on GitHub">source ↗</a></div>

```blood sig
pub fn bsqlite.internal.record_prefix(payload: [u8], total: u64, need: u64, mut types: Vec<u64>, mut offs: Vec<u64>) -> u64 fails { Error }
```

<div class="ref-item" id="bsqlite-internal-record_scan"><a class="ref-name" href="#bsqlite-internal-record_scan">bsqlite.internal.record_scan</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/storage/format.blood" target="_blank" rel="noopener" aria-label="bsqlite.internal.record_scan on GitHub">source ↗</a></div>

```blood sig
pub fn bsqlite.internal.record_scan(payload: [u8], need: u64, mut types: Vec<u64>, mut offs: Vec<u64>) -> u64 fails { Error }
```

<div class="ref-item" id="bsqlite-internal-serial_len"><a class="ref-name" href="#bsqlite-internal-serial_len">bsqlite.internal.serial_len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/storage/format.blood" target="_blank" rel="noopener" aria-label="bsqlite.internal.serial_len on GitHub">source ↗</a></div>

```blood sig
pub fn bsqlite.internal.serial_len(t: u64) -> u64 fails { Error }
```

The on-disk byte length of one serial type; `10` and `11` are refused (reserved).

<div class="ref-item" id="bsqlite-internal-usable_size"><a class="ref-name" href="#bsqlite-internal-usable_size">bsqlite.internal.usable_size</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/storage/format.blood" target="_blank" rel="noopener" aria-label="bsqlite.internal.usable_size on GitHub">source ↗</a></div>

```blood sig
pub fn bsqlite.internal.usable_size(h: DbHeader) -> u64
```

Bytes of each page the b-tree may use (page size minus the reserved tail).

<div class="ref-item" id="bsqlite-internal-varint"><a class="ref-name" href="#bsqlite-internal-varint">bsqlite.internal.varint</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/storage/format.blood" target="_blank" rel="noopener" aria-label="bsqlite.internal.varint on GitHub">source ↗</a></div>

```blood sig
pub fn bsqlite.internal.varint(b: [u8], at: u64) -> (u64, u64) fails { Error }
```

Decodes the 1..9-byte SQLite varint at `at`; returns `(value, next offset)`.
Eight groups of seven bits, then a ninth byte contributing all eight bits.

<div class="ref-item" id="bsqlite-SerialCursor-field"><a class="ref-name" href="#bsqlite-SerialCursor-field">bsqlite.SerialCursor.field</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/storage/format.blood#L241" target="_blank" rel="noopener" aria-label="bsqlite.SerialCursor.field on GitHub">source ↗</a></div>

```blood sig
fn bsqlite.SerialCursor.field(mut c: SerialCursor, hdr: [u8]) -> (u64, u64) fails { Error }
```

<div class="ref-item" id="bsqlite-SerialCursor-finish"><a class="ref-name" href="#bsqlite-SerialCursor-finish">bsqlite.SerialCursor.finish</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/storage/format.blood#L251" target="_blank" rel="noopener" aria-label="bsqlite.SerialCursor.finish on GitHub">source ↗</a></div>

```blood sig
fn bsqlite.SerialCursor.finish(c: SerialCursor) fails { Error }
```

<div class="ref-item" id="bsqlite-SerialCursor-open"><a class="ref-name" href="#bsqlite-SerialCursor-open">bsqlite.SerialCursor.open</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/storage/format.blood#L234" target="_blank" rel="noopener" aria-label="bsqlite.SerialCursor.open on GitHub">source ↗</a></div>

```blood sig
fn bsqlite.SerialCursor.open(payload: [u8], total: u64) -> SerialCursor fails { Error }
```

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="bsqlite-Eq_for_DbHeader">std.Eq for bsqlite.DbHeader</code> <code id="bsqlite-Show_for_DbHeader">std.Show for bsqlite.DbHeader</code></p>


## pkg/bsqlite/storage/pager.blood

[View this file on GitHub](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/storage/pager.blood)

<p class="ref-kind">Structs</p>

<div class="ref-item" id="bsqlite-PageId"><a class="ref-name" href="#bsqlite-PageId">bsqlite.PageId</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/storage/pager.blood#L4" target="_blank" rel="noopener" aria-label="bsqlite.PageId on GitHub">source ↗</a></div>

```blood sig
pub struct PageId
```

<div class="ref-item" id="bsqlite-Pager"><a class="ref-name" href="#bsqlite-Pager">bsqlite.Pager</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/storage/pager.blood#L256" target="_blank" rel="noopener" aria-label="bsqlite.Pager on GitHub">source ↗</a></div>

```blood sig
pub struct Pager { sql: SqlState, live_sql: std.Option<SqlState>, attempt: DmlAttempt, clock_wall_ns: std.Option<i64>, zone_offset_s: std.Option<i64>, real_clock: bool, fast_paths: bool, err_primary: i32, err_ext: i32, busy_timeout_ms: i64, tx_write_lock: bool, read_lock_held: bool, requests: u64, bytes_read: u64, .. }
```

- `real_clock: bool`: When true and `clock_wall_ns` is unset, statements flagged `uses_clock` read the host wall clock.
- `fast_paths: bool`: When false, bypasses Fast* execution and prepare shortcuts in favor of canonical paths.
- `err_primary: i32`: Optional primary ABI status override recorded right before failing (e.g. READONLY = -8).
- `err_ext: i32`: Optional SQLite extended error code recorded right before failing (e.g. UNIQUE = 2067).
- `busy_timeout_ms: i64`: PRAGMA busy_timeout in milliseconds (0..2^31-1).
- `tx_write_lock: bool`: Whether this connection holds GUARD_WAL_WRITE_LOCK for its transaction.
- `read_lock_held: bool`: Whether this connection holds its read-mark slot lock (WAL) or shared main lock (rollback).

<div class="ref-item" id="bsqlite-ParamId"><a class="ref-name" href="#bsqlite-ParamId">bsqlite.ParamId</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/storage/pager.blood#L34" target="_blank" rel="noopener" aria-label="bsqlite.ParamId on GitHub">source ↗</a></div>

```blood sig
pub struct ParamId
```

<div class="ref-item" id="bsqlite-Published"><a class="ref-name" href="#bsqlite-Published">bsqlite.Published</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/storage/pager.blood#L193" target="_blank" rel="noopener" aria-label="bsqlite.Published on GitHub">source ↗</a></div>

```blood sig
pub struct Published { change: u32, end: u32, pages: u32, size: u64, big: bool, salt1: u32, salt2: u32, sum1: u32, sum2: u32 }
```

<p class="ref-kind">Enums</p>

<div class="ref-item" id="bsqlite-Access"><a class="ref-name" href="#bsqlite-Access">bsqlite.Access</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/storage/pager.blood#L142" target="_blank" rel="noopener" aria-label="bsqlite.Access on GitHub">source ↗</a></div>

```blood sig
pub enum Access { Reader, Exclusive, SharedWriter }
```

<div class="ref-item" id="bsqlite-Checkpoint"><a class="ref-name" href="#bsqlite-Checkpoint">bsqlite.Checkpoint</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/storage/pager.blood#L164" target="_blank" rel="noopener" aria-label="bsqlite.Checkpoint on GitHub">source ↗</a></div>

```blood sig
pub enum Checkpoint { Passive, Full, Restart, Truncate }
```

<div class="ref-item" id="bsqlite-MainMode"><a class="ref-name" href="#bsqlite-MainMode">bsqlite.MainMode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/storage/pager.blood#L157" target="_blank" rel="noopener" aria-label="bsqlite.MainMode on GitHub">source ↗</a></div>

```blood sig
pub enum MainMode { Rollback, Wal }
```

<div class="ref-item" id="bsqlite-SyncPolicy"><a class="ref-name" href="#bsqlite-SyncPolicy">bsqlite.SyncPolicy</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/storage/pager.blood#L162" target="_blank" rel="noopener" aria-label="bsqlite.SyncPolicy on GitHub">source ↗</a></div>

```blood sig
pub enum SyncPolicy { Default, WalPending, AppleWal, Off, Normal, Full, Extra }
```

WalPending: a populated database just switched to WAL on macOS. It
reports and flushes like Default until its first page access, when
Apple's SQLite adopts its WAL default (btree.c lockBtree).

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="bsqlite-arena_Ordinal_for_CellId">std.arena.Ordinal for bsqlite.CellId</code> <code id="bsqlite-arena_Ordinal_for_ClaimSlotId">std.arena.Ordinal for bsqlite.ClaimSlotId</code> <code id="bsqlite-arena_Ordinal_for_ColumnId">std.arena.Ordinal for bsqlite.ColumnId</code> <code id="bsqlite-arena_Ordinal_for_FrameId">std.arena.Ordinal for bsqlite.FrameId</code> <code id="bsqlite-arena_Ordinal_for_IndexId">std.arena.Ordinal for bsqlite.IndexId</code> <code id="bsqlite-arena_Ordinal_for_LevelId">std.arena.Ordinal for bsqlite.LevelId</code> <code id="bsqlite-arena_Ordinal_for_MetaSlotId">std.arena.Ordinal for bsqlite.MetaSlotId</code> <code id="bsqlite-arena_Ordinal_for_ParamId">std.arena.Ordinal for bsqlite.ParamId</code> <code id="bsqlite-arena_Ordinal_for_ProgramId">std.arena.Ordinal for bsqlite.ProgramId</code> <code id="bsqlite-arena_Ordinal_for_SlabId">std.arena.Ordinal for bsqlite.SlabId</code> <code id="bsqlite-arena_Ordinal_for_TableId">std.arena.Ordinal for bsqlite.TableId</code> <code id="bsqlite-arena_Ordinal_for_TreeId">std.arena.Ordinal for bsqlite.TreeId</code> <code id="bsqlite-Eq_for_Access">Eq for bsqlite.Access</code> <code id="bsqlite-Eq_for_BlockId">Eq for bsqlite.BlockId</code> <code id="bsqlite-Eq_for_BodyId">Eq for bsqlite.BodyId</code> <code id="bsqlite-Eq_for_CellId">Eq for bsqlite.CellId</code> <code id="bsqlite-Eq_for_Checkpoint">Eq for bsqlite.Checkpoint</code> <code id="bsqlite-Eq_for_ClaimSlotId">Eq for bsqlite.ClaimSlotId</code> <code id="bsqlite-Eq_for_ColumnId">Eq for bsqlite.ColumnId</code> <code id="bsqlite-Eq_for_CountWord">Eq for bsqlite.CountWord</code> <code id="bsqlite-Eq_for_Epoch">Eq for bsqlite.Epoch</code> <code id="bsqlite-Eq_for_Extent">Eq for bsqlite.Extent</code> <code id="bsqlite-Eq_for_FrameId">Eq for bsqlite.FrameId</code> <code id="bsqlite-Eq_for_Geometry">Eq for bsqlite.Geometry</code> <code id="bsqlite-Eq_for_Head">Eq for bsqlite.Head</code> <code id="bsqlite-Eq_for_HeaderRest">Eq for bsqlite.HeaderRest</code> <code id="bsqlite-Eq_for_IndexId">Eq for bsqlite.IndexId</code> <code id="bsqlite-Eq_for_LeaseScope">Eq for bsqlite.LeaseScope</code> <code id="bsqlite-Eq_for_LevelId">Eq for bsqlite.LevelId</code> <code id="bsqlite-Eq_for_LinkPolicy">Eq for bsqlite.LinkPolicy</code> <code id="bsqlite-Eq_for_MainLock">Eq for bsqlite.MainLock</code> <code id="bsqlite-Eq_for_MainMode">Eq for bsqlite.MainMode</code> <code id="bsqlite-Eq_for_MetaSlotId">Eq for bsqlite.MetaSlotId</code> <code id="bsqlite-Eq_for_PageId">Eq for bsqlite.PageId</code> <code id="bsqlite-Eq_for_ParamId">Eq for bsqlite.ParamId</code> <code id="bsqlite-Eq_for_ProgramId">Eq for bsqlite.ProgramId</code> <code id="bsqlite-Eq_for_ProofWork">Eq for bsqlite.ProofWork</code> <code id="bsqlite-Eq_for_Published">Eq for bsqlite.Published</code> <code id="bsqlite-Eq_for_ReadSlot">Eq for bsqlite.ReadSlot</code> <code id="bsqlite-Eq_for_RunId">Eq for bsqlite.RunId</code> <code id="bsqlite-Eq_for_SlabId">Eq for bsqlite.SlabId</code> <code id="bsqlite-Eq_for_SyncPolicy">Eq for bsqlite.SyncPolicy</code> <code id="bsqlite-Eq_for_TableId">Eq for bsqlite.TableId</code> <code id="bsqlite-Eq_for_TreeId">Eq for bsqlite.TreeId</code> <code id="bsqlite-Eq_for_UnlinkPolicy">Eq for bsqlite.UnlinkPolicy</code> <code id="bsqlite-Eq_for_VersionId">Eq for bsqlite.VersionId</code> <code id="bsqlite-Eq_for_WalFrame">Eq for bsqlite.WalFrame</code> <code id="bsqlite-Ord_for_PageId">Ord for bsqlite.PageId</code> <code id="bsqlite-Ord_for_WalFrame">Ord for bsqlite.WalFrame</code></p>


## pkg/bsqlite/storage/pager/sidecars.blood

[View this file on GitHub](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/storage/pager/sidecars.blood)

<p class="ref-kind">Functions</p>

<div class="ref-item" id="bsqlite-Pager-close"><a class="ref-name" href="#bsqlite-Pager-close">bsqlite.Pager.close</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/storage/pager/sidecars.blood#L560" target="_blank" rel="noopener" aria-label="bsqlite.Pager.close on GitHub">source ↗</a></div>

```blood sig
pub fn Pager.close(move p: Pager) needs { std.sys.Fs }
```

<div class="ref-item" id="bsqlite-Pager-open"><a class="ref-name" href="#bsqlite-Pager-open">bsqlite.Pager.open</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/storage/pager/sidecars.blood#L542" target="_blank" rel="noopener" aria-label="bsqlite.Pager.open on GitHub">source ↗</a></div>

```blood sig
pub fn Pager.open(path: str) -> Pager needs { std.sys.Fs } fails { Error }
```


## pkg/bsqlite/storage/pool.blood

[View this file on GitHub](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/storage/pool.blood)

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="bsqlite-Eq_for_Heat">Eq for bsqlite.Heat</code> <code id="bsqlite-Eq_for_LayoutProof">Eq for bsqlite.LayoutProof</code> <code id="bsqlite-Eq_for_Tag">std.Eq for bsqlite.Tag</code> <code id="bsqlite-Eq_for_VersionKey">std.Eq for bsqlite.VersionKey</code></p>


## pkg/bsqlite/storage/snapshot_guard.blood

[View this file on GitHub](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/storage/snapshot_guard.blood)

<p class="ref-kind">Functions</p>

<div class="ref-item" id="bsqlite-internal-inspect_index"><a class="ref-name" href="#bsqlite-internal-inspect_index">bsqlite.internal.inspect_index</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/storage/snapshot_guard.blood" target="_blank" rel="noopener" aria-label="bsqlite.internal.inspect_index on GitHub">source ↗</a></div>

```blood sig
pub fn bsqlite.internal.inspect_index(bytes: [u8]) -> Published fails { Error }
```

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="bsqlite-Eq_for_IndexRights">Eq for bsqlite.IndexRights</code> <code id="bsqlite-Eq_for_MainLockTry">Eq for bsqlite.MainLockTry</code> <code id="bsqlite-Eq_for_MainUpgrade">Eq for bsqlite.MainUpgrade</code></p>


## pkg/bsqlite/storage/snapshot_guard/pin.blood

[View this file on GitHub](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/storage/snapshot_guard/pin.blood)

<p class="ref-kind">Enums</p>

<div class="ref-item" id="bsqlite-ShmMap"><a class="ref-name" href="#bsqlite-ShmMap">bsqlite.ShmMap</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/storage/snapshot_guard/pin.blood#L417" target="_blank" rel="noopener" aria-label="bsqlite.ShmMap on GitHub">source ↗</a></div>

```blood sig
pub linear enum ShmMap { ReadOnly { id: std.sys.FileId, map: std.SharedReadMap }, ReadWrite { id: std.sys.FileId, map: std.SharedReadWriteMap } }
```

A live `MAP_SHARED` view of one WAL index file, tagged with the file it maps.
Only a host mapping qualifies: a virtual `Fs` snapshot would go stale under
another connection's commit, so those keep reading the descriptor. As with
SQLite and [`std.SharedReadMap`](std-sys.html#std-SharedReadMap), a hostile external truncation raises `SIGBUS`.
A writable index descriptor maps once, read-write over whole regions: reads
go through that map too, and the pager reaches it through the weak `ShmRw`
handle it is given. Otherwise the view is read-only. The private variants
keep a borrowed map from exposing the writable mapping's handle.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="bsqlite-ShmMap-close"><a class="ref-name" href="#bsqlite-ShmMap-close">bsqlite.ShmMap.close</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/storage/snapshot_guard/pin.blood#L499" target="_blank" rel="noopener" aria-label="bsqlite.ShmMap.close on GitHub">source ↗</a></div>

```blood sig
pub fn ShmMap.close(move m: ShmMap)
```

<div class="ref-item" id="bsqlite-ShmMap-len"><a class="ref-name" href="#bsqlite-ShmMap-len">bsqlite.ShmMap.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/storage/snapshot_guard/pin.blood#L458" target="_blank" rel="noopener" aria-label="bsqlite.ShmMap.len on GitHub">source ↗</a></div>

```blood sig
pub fn ShmMap.len(m: ShmMap) -> u64
```

The mapped length: the writable map when there is one, else the read-only one.

<div class="ref-item" id="bsqlite-ShmMap-load_u32_le"><a class="ref-name" href="#bsqlite-ShmMap-load_u32_le">bsqlite.ShmMap.load_u32_le</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/storage/snapshot_guard/pin.blood#L468" target="_blank" rel="noopener" aria-label="bsqlite.ShmMap.load_u32_le on GitHub">source ↗</a></div>

```blood sig
pub fn ShmMap.load_u32_le(m: ShmMap, at: u64) -> u32
```

Reads the little-endian index word at byte `at`, or `0` outside the map. At an aligned address
this uses one acquire atomic word load; otherwise four acquire atomic byte loads may tear
under concurrent modification.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="bsqlite-Eq_for_ShmCreate">Eq for bsqlite.ShmCreate</code></p>


## pkg/bsqlite/storage/trace.blood

[View this file on GitHub](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/storage/trace.blood)

<p class="ref-kind">Layers</p>

<div class="ref-item" id="bsqlite-TraceDisk"><a class="ref-name" href="#bsqlite-TraceDisk">bsqlite.TraceDisk</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/storage/trace.blood#L108" target="_blank" rel="noopener" aria-label="bsqlite.TraceDisk on GitHub">source ↗</a></div>

```blood sig
pub layer TraceDisk(): std.sim.Disk
```


## pkg/bsqlite/storage/undo_journal.blood

[View this file on GitHub](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/storage/undo_journal.blood)

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="bsqlite-Eq_for_JournalForm">Eq for bsqlite.JournalForm</code> <code id="bsqlite-Eq_for_UjPass">Eq for bsqlite.UjPass</code></p>


## pkg/bsqlite/storage/versions.blood

[View this file on GitHub](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/storage/versions.blood)

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="bsqlite-Eq_for_ReleaseAction">Eq for bsqlite.ReleaseAction</code> <code id="bsqlite-Eq_for_Transaction">Eq for bsqlite.Transaction</code> <code id="bsqlite-Eq_for_WriteCause">Eq for bsqlite.WriteCause</code></p>


## pkg/bsqlite/storage/wal_write.blood

[View this file on GitHub](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/storage/wal_write.blood)

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="bsqlite-Eq_for_LogUse">Eq for bsqlite.LogUse</code></p>


## pkg/bsqlite/storage/wal.blood

[View this file on GitHub](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/storage/wal.blood)

<p class="ref-kind">Structs</p>

<div class="ref-item" id="bsqlite-FrameHeader"><a class="ref-name" href="#bsqlite-FrameHeader">bsqlite.FrameHeader</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/storage/wal.blood#L63" target="_blank" rel="noopener" aria-label="bsqlite.FrameHeader on GitHub">source ↗</a></div>

```blood sig
pub struct FrameHeader { page: PageId, pages: u32, sum: Pair }
```

<div class="ref-item" id="bsqlite-Frontier"><a class="ref-name" href="#bsqlite-Frontier">bsqlite.Frontier</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/storage/wal.blood#L39" target="_blank" rel="noopener" aria-label="bsqlite.Frontier on GitHub">source ↗</a></div>

```blood sig
pub struct Frontier { frames: u32, pages: u32, sum: Pair }
```

<div class="ref-item" id="bsqlite-Pair"><a class="ref-name" href="#bsqlite-Pair">bsqlite.Pair</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/storage/wal.blood#L37" target="_blank" rel="noopener" aria-label="bsqlite.Pair on GitHub">source ↗</a></div>

```blood sig
pub struct Pair { a: u32, b: u32 }
```

<div class="ref-item" id="bsqlite-Rolling"><a class="ref-name" href="#bsqlite-Rolling">bsqlite.Rolling</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/storage/wal.blood#L59" target="_blank" rel="noopener" aria-label="bsqlite.Rolling on GitHub">source ↗</a></div>

```blood sig
pub struct Rolling { header: WalHeader, checked: u32, sum: Pair, committed: Frontier }
```

<div class="ref-item" id="bsqlite-WalHeader"><a class="ref-name" href="#bsqlite-WalHeader">bsqlite.WalHeader</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/storage/wal.blood#L14" target="_blank" rel="noopener" aria-label="bsqlite.WalHeader on GitHub">source ↗</a></div>

```blood sig
pub struct WalHeader { page_size: u64, checkpoint_seq: u32, salt1: u32, salt2: u32, cksum1: u32, cksum2: u32, big_endian: bool }
```

The decoded 32-byte WAL header.

<div class="ref-item" id="bsqlite-WalInfo"><a class="ref-name" href="#bsqlite-WalInfo">bsqlite.WalInfo</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/storage/wal.blood#L27" target="_blank" rel="noopener" aria-label="bsqlite.WalInfo on GitHub">source ↗</a></div>

```blood sig
pub struct WalInfo { page_size: u64, frames: u64, last_db_size: u64, valid: bool }
```

What a scan of a WAL proved: the committed page map and the database size at the
last commit frame.

<p class="ref-kind">Constants</p>

<div class="ref-item" id="bsqlite-internal-WAL_FRAME_HEADER_LEN"><a class="ref-name" href="#bsqlite-internal-WAL_FRAME_HEADER_LEN">bsqlite.internal.WAL_FRAME_HEADER_LEN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/storage/wal.blood" target="_blank" rel="noopener" aria-label="bsqlite.internal.WAL_FRAME_HEADER_LEN on GitHub">source ↗</a></div>

```blood sig
pub const bsqlite.internal.WAL_FRAME_HEADER_LEN: u64
```

<div class="ref-item" id="bsqlite-internal-WAL_HEADER_LEN"><a class="ref-name" href="#bsqlite-internal-WAL_HEADER_LEN">bsqlite.internal.WAL_HEADER_LEN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/storage/wal.blood" target="_blank" rel="noopener" aria-label="bsqlite.internal.WAL_HEADER_LEN on GitHub">source ↗</a></div>

```blood sig
pub const bsqlite.internal.WAL_HEADER_LEN: u64
```

<div class="ref-item" id="bsqlite-internal-WAL_VERSION"><a class="ref-name" href="#bsqlite-internal-WAL_VERSION">bsqlite.internal.WAL_VERSION</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/storage/wal.blood" target="_blank" rel="noopener" aria-label="bsqlite.internal.WAL_VERSION on GitHub">source ↗</a></div>

```blood sig
pub const bsqlite.internal.WAL_VERSION: u32
```

<p class="ref-kind">Functions</p>

<div class="ref-item" id="bsqlite-internal-build_index"><a class="ref-name" href="#bsqlite-internal-build_index">bsqlite.internal.build_index</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/storage/wal.blood" target="_blank" rel="noopener" aria-label="bsqlite.internal.build_index on GitHub">source ↗</a></div>

```blood sig
pub fn bsqlite.internal.build_index(wal: [u8], db_page_size: u64, mut frames: std.SecureMap<u32, u64>, mut info: WalInfo) -> bool fails { Error }
```

This caller owns a bounded `std.SecureMap`. The checked pass fixes the committed
frontier without allocating; the indexing pass then keeps the newest frame
of every page within the final extent, exactly as wal_directory does.

<div class="ref-item" id="bsqlite-internal-check_frame"><a class="ref-name" href="#bsqlite-internal-check_frame">bsqlite.internal.check_frame</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/storage/wal.blood" target="_blank" rel="noopener" aria-label="bsqlite.internal.check_frame on GitHub">source ↗</a></div>

```blood sig
pub fn bsqlite.internal.check_frame(mut r: Rolling, frame: [u8]) -> Option<FrameHeader> fails { Error }
```

The one checked frame decoder both the pure index and the file-backed scan use.
It continues the chain from r.sum and only a verified frame advances r.checked:
a short frame, a zero page, a foreign salt, or a payload or checksum mismatch
ends the valid prefix with .None and leaves the chain where it was.

<div class="ref-item" id="bsqlite-internal-parse_wal_header"><a class="ref-name" href="#bsqlite-internal-parse_wal_header">bsqlite.internal.parse_wal_header</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/storage/wal.blood" target="_blank" rel="noopener" aria-label="bsqlite.internal.parse_wal_header on GitHub">source ↗</a></div>

```blood sig
pub fn bsqlite.internal.parse_wal_header(wal: [u8]) -> WalHeader fails { Error }
```

Parses and checksum-validates the 32-byte WAL header.

<div class="ref-item" id="bsqlite-internal-shm_append"><a class="ref-name" href="#bsqlite-internal-shm_append">bsqlite.internal.shm_append</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/storage/wal.blood" target="_blank" rel="noopener" aria-label="bsqlite.internal.shm_append on GitHub">source ↗</a></div>

```blood sig
pub fn bsqlite.internal.shm_append(mut buf: std.bytes.Bytes, part: u64, frame: u64, page: u32) fails { Error }
```

walIndexAppend into one region-sized buffer. The first frame clears aHash;
stale entries at or past this frame trigger a full walCleanupHash rebuild
from aPgno so linear-probing chains stay intact.

<div class="ref-item" id="bsqlite-internal-shm_append_prepared"><a class="ref-name" href="#bsqlite-internal-shm_append_prepared">bsqlite.internal.shm_append_prepared</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/storage/wal.blood" target="_blank" rel="noopener" aria-label="bsqlite.internal.shm_append_prepared on GitHub">source ↗</a></div>

```blood sig
pub fn bsqlite.internal.shm_append_prepared(mut buf: std.bytes.Bytes, part: u64, frame: u64, page: u32) fails { Error }
```

Fast append after the caller prepared/owns the region and its hash table.

<div class="ref-item" id="bsqlite-internal-shm_region_prepare"><a class="ref-name" href="#bsqlite-internal-shm_region_prepare">bsqlite.internal.shm_region_prepare</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/storage/wal.blood" target="_blank" rel="noopener" aria-label="bsqlite.internal.shm_region_prepare on GitHub">source ↗</a></div>

```blood sig
pub fn bsqlite.internal.shm_region_prepare(mut buf: std.bytes.Bytes, part: u64, frame: u64) fails { Error }
```

Prepare a loaded region before a batch of appends: if any hash entry still
names a slot at or after the next frame, rebuild the whole table from aPgno.

<div class="ref-item" id="bsqlite-internal-wal_cksum"><a class="ref-name" href="#bsqlite-internal-wal_cksum">bsqlite.internal.wal_cksum</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/storage/wal.blood" target="_blank" rel="noopener" aria-label="bsqlite.internal.wal_cksum on GitHub">source ↗</a></div>

```blood sig
pub fn bsqlite.internal.wal_cksum(data: [u8], s1_in: u32, s2_in: u32, big_endian: bool) -> (u32, u32)
```

The SQLite checksum chain: for each consecutive pair of 32-bit words,
s1 += x0 + s2; s2 += x1 + s1, all modulo 2^32. Words are native order for a
native-endian log and byte-swapped for a big-endian one. A trailing partial pair
is not part of the chain.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="bsqlite-Eq_for_Durability">Eq for bsqlite.Durability</code> <code id="bsqlite-Eq_for_Handoff">Eq for bsqlite.Handoff</code> <code id="bsqlite-Eq_for_Install">Eq for bsqlite.Install</code> <code id="bsqlite-Eq_for_Pair">Eq for bsqlite.Pair</code> <code id="bsqlite-Eq_for_Projecting">Eq for bsqlite.Projecting</code> <code id="bsqlite-Eq_for_Restart">Eq for bsqlite.Restart</code> <code id="bsqlite-Eq_for_WalHeader">std.Eq for bsqlite.WalHeader</code> <code id="bsqlite-Eq_for_WalInfo">std.Eq for bsqlite.WalInfo</code> <code id="bsqlite-Show_for_WalHeader">std.Show for bsqlite.WalHeader</code> <code id="bsqlite-Show_for_WalInfo">std.Show for bsqlite.WalInfo</code></p>


## pkg/bsqlite/storage/work.blood

[View this file on GitHub](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/storage/work.blood)

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="bsqlite-Eq_for_DirectoryKind">Eq for bsqlite.DirectoryKind</code> <code id="bsqlite-Eq_for_FlatChange">Eq for bsqlite.FlatChange</code> <code id="bsqlite-Eq_for_MetaKind">Eq for bsqlite.MetaKind</code> <code id="bsqlite-Eq_for_PrivateIo">Eq for bsqlite.PrivateIo</code> <code id="bsqlite-Eq_for_Residency">Eq for bsqlite.Residency</code> <code id="bsqlite-Eq_for_ScratchRole">Eq for bsqlite.ScratchRole</code></p>


## pkg/bsqlite/tree.blood

[View this file on GitHub](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/tree.blood)

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="bsqlite-Eq_for_BoundKind">Eq for bsqlite.BoundKind</code> <code id="bsqlite-Eq_for_ChangeKind">Eq for bsqlite.ChangeKind</code> <code id="bsqlite-Eq_for_Side">Eq for bsqlite.Side</code></p>


## pkg/bsqlite/tree/btree.blood

[View this file on GitHub](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/tree/btree.blood)

<p class="ref-kind">Structs</p>

<div class="ref-item" id="bsqlite-IndexCell"><a class="ref-name" href="#bsqlite-IndexCell">bsqlite.IndexCell</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/tree/btree.blood#L278" target="_blank" rel="noopener" aria-label="bsqlite.IndexCell on GitHub">source ↗</a></div>

```blood sig
pub struct IndexCell { payload_off: u64, total: u64, local: u64 }
```

An index-leaf or index-interior cell: its payload placement.

<div class="ref-item" id="bsqlite-PageLayout"><a class="ref-name" href="#bsqlite-PageLayout">bsqlite.PageLayout</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/tree/btree.blood#L44" target="_blank" rel="noopener" aria-label="bsqlite.PageLayout on GitHub">source ↗</a></div>

```blood sig
pub struct PageLayout { kind: u8, first: u64, count: u64, content: u64 }
```

The pointer array and the cell content area are disjoint, even on page 1.
Callers pass just the usable prefix (never the reserved trailer).

<div class="ref-item" id="bsqlite-Rec"><a class="ref-name" href="#bsqlite-Rec">bsqlite.Rec</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/tree/btree.blood#L485" target="_blank" rel="noopener" aria-label="bsqlite.Rec on GitHub">source ↗</a></div>

```blood sig
pub struct Rec { types: std.Vec<u64>, offs: std.Vec<u64>, body: u64 }
```

A decoded record header: serial types and body offsets for the columns we asked for.

<div class="ref-item" id="bsqlite-RowRange"><a class="ref-name" href="#bsqlite-RowRange">bsqlite.RowRange</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/tree/btree.blood#L363" target="_blank" rel="noopener" aria-label="bsqlite.RowRange on GitHub">source ↗</a></div>

```blood sig
pub struct RowRange { lo: i64, hi: i64 }
```

Inclusive rowid interval. Its upper bound is never computed as MAX + 1.

<div class="ref-item" id="bsqlite-TableCell"><a class="ref-name" href="#bsqlite-TableCell">bsqlite.TableCell</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/tree/btree.blood#L177" target="_blank" rel="noopener" aria-label="bsqlite.TableCell on GitHub">source ↗</a></div>

```blood sig
pub struct TableCell { rowid: i64, payload_off: u64, total: u64, local: u64 }
```

A table-leaf cell: its rowid and payload placement.

<div class="ref-item" id="bsqlite-TableCursor"><a class="ref-name" href="#bsqlite-TableCursor">bsqlite.TableCursor</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/tree/btree.blood#L421" target="_blank" rel="noopener" aria-label="bsqlite.TableCursor on GitHub">source ↗</a></div>

```blood sig
pub struct TableCursor { remaining: u64, reverse: bool, range: RowRange, last: std.Option<i64>, .. }
```

One bounded table walk for schema collection, COUNT and SELECT. A cursor owns page
numbers only. The caller lends a page buffer, valid until its next call.

<p class="ref-kind">Enums</p>

<div class="ref-item" id="bsqlite-PayloadKind"><a class="ref-name" href="#bsqlite-PayloadKind">bsqlite.PayloadKind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/tree/btree.blood#L286" target="_blank" rel="noopener" aria-label="bsqlite.PayloadKind on GitHub">source ↗</a></div>

```blood sig
pub enum PayloadKind { Table, Index }
```

Both index page kinds keep much less on-page than a rowid table does (§1.6).

<p class="ref-kind">Functions</p>

<div class="ref-item" id="bsqlite-internal-index_interior_cell"><a class="ref-name" href="#bsqlite-internal-index_interior_cell">bsqlite.internal.index_interior_cell</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/tree/btree.blood" target="_blank" rel="noopener" aria-label="bsqlite.internal.index_interior_cell on GitHub">source ↗</a></div>

```blood sig
pub fn bsqlite.internal.index_interior_cell(page: [u8], off: u64, usable: u64) -> IndexCell fails { Error }
```

<div class="ref-item" id="bsqlite-internal-index_leaf_cell"><a class="ref-name" href="#bsqlite-internal-index_leaf_cell">bsqlite.internal.index_leaf_cell</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/tree/btree.blood" target="_blank" rel="noopener" aria-label="bsqlite.internal.index_leaf_cell on GitHub">source ↗</a></div>

```blood sig
pub fn bsqlite.internal.index_leaf_cell(page: [u8], off: u64, usable: u64) -> IndexCell fails { Error }
```

<div class="ref-item" id="bsqlite-internal-interior_table_child"><a class="ref-name" href="#bsqlite-internal-interior_table_child">bsqlite.internal.interior_table_child</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/tree/btree.blood" target="_blank" rel="noopener" aria-label="bsqlite.internal.interior_table_child on GitHub">source ↗</a></div>

```blood sig
pub fn bsqlite.internal.interior_table_child(page: [u8], off: u64) -> u32 fails { Error }
```

Interior table cell: 4-byte left child then the varint key.

<div class="ref-item" id="bsqlite-internal-interior_table_key"><a class="ref-name" href="#bsqlite-internal-interior_table_key">bsqlite.internal.interior_table_key</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/tree/btree.blood" target="_blank" rel="noopener" aria-label="bsqlite.internal.interior_table_key on GitHub">source ↗</a></div>

```blood sig
pub fn bsqlite.internal.interior_table_key(page: [u8], off: u64) -> i64 fails { Error }
```

Interior table cell key: the largest rowid in that child subtree.

<div class="ref-item" id="bsqlite-internal-local_payload_size"><a class="ref-name" href="#bsqlite-internal-local_payload_size">bsqlite.internal.local_payload_size</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/tree/btree.blood" target="_blank" rel="noopener" aria-label="bsqlite.internal.local_payload_size on GitHub">source ↗</a></div>

```blood sig
pub fn bsqlite.internal.local_payload_size(kind: PayloadKind, total: u64, usable: u64) -> u64
```

<div class="ref-item" id="bsqlite-internal-page_cell_off"><a class="ref-name" href="#bsqlite-internal-page_cell_off">bsqlite.internal.page_cell_off</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/tree/btree.blood" target="_blank" rel="noopener" aria-label="bsqlite.internal.page_cell_off on GitHub">source ↗</a></div>

```blood sig
pub fn bsqlite.internal.page_cell_off(page: [u8], hdr: u64, i: u64) -> u64 fails { Error }
```

<div class="ref-item" id="bsqlite-internal-page_ncells"><a class="ref-name" href="#bsqlite-internal-page_ncells">bsqlite.internal.page_ncells</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/tree/btree.blood" target="_blank" rel="noopener" aria-label="bsqlite.internal.page_ncells on GitHub">source ↗</a></div>

```blood sig
pub fn bsqlite.internal.page_ncells(page: [u8], hdr: u64) -> u64 fails { Error }
```

<div class="ref-item" id="bsqlite-internal-page_right_child"><a class="ref-name" href="#bsqlite-internal-page_right_child">bsqlite.internal.page_right_child</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/tree/btree.blood" target="_blank" rel="noopener" aria-label="bsqlite.internal.page_right_child on GitHub">source ↗</a></div>

```blood sig
pub fn bsqlite.internal.page_right_child(page: [u8], hdr: u64) -> u32 fails { Error }
```

The right-most child pointer of an interior page.

<div class="ref-item" id="bsqlite-internal-page_type"><a class="ref-name" href="#bsqlite-internal-page_type">bsqlite.internal.page_type</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/tree/btree.blood" target="_blank" rel="noopener" aria-label="bsqlite.internal.page_type on GitHub">source ↗</a></div>

```blood sig
pub fn bsqlite.internal.page_type(page: [u8], hdr: u64) -> u8 fails { Error }
```

The page kind byte at `hdr` (100 on page 1).

<div class="ref-item" id="bsqlite-internal-rec_fill"><a class="ref-name" href="#bsqlite-internal-rec_fill">bsqlite.internal.rec_fill</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/tree/btree.blood" target="_blank" rel="noopener" aria-label="bsqlite.internal.rec_fill on GitHub">source ↗</a></div>

```blood sig
pub fn bsqlite.internal.rec_fill(payload: [u8], need: u64, mut rec: Rec) fails { Error }
```

Fills a record header for the first `need` columns.

<div class="ref-item" id="bsqlite-internal-rec_val"><a class="ref-name" href="#bsqlite-internal-rec_val">bsqlite.internal.rec_val</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/tree/btree.blood" target="_blank" rel="noopener" aria-label="bsqlite.internal.rec_val on GitHub">source ↗</a></div>

```blood sig
pub fn bsqlite.internal.rec_val(payload: [u8], rec: Rec, i: u64) -> Val fails { Error }
```

One column of a parsed record as a `Val`.

<div class="ref-item" id="bsqlite-internal-table_leaf_cell"><a class="ref-name" href="#bsqlite-internal-table_leaf_cell">bsqlite.internal.table_leaf_cell</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/tree/btree.blood" target="_blank" rel="noopener" aria-label="bsqlite.internal.table_leaf_cell on GitHub">source ↗</a></div>

```blood sig
pub fn bsqlite.internal.table_leaf_cell(page: [u8], off: u64, usable: u64) -> TableCell fails { Error }
```

Decodes a table leaf cell at `off`: varint payload length, varint rowid, payload.

<div class="ref-item" id="bsqlite-PageLayout-cell"><a class="ref-name" href="#bsqlite-PageLayout-cell">bsqlite.PageLayout.cell</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/tree/btree.blood#L120" target="_blank" rel="noopener" aria-label="bsqlite.PageLayout.cell on GitHub">source ↗</a></div>

```blood sig
pub fn PageLayout.cell(h: PageLayout, page: [u8], i: u64) -> u64 fails { Error }
```

<div class="ref-item" id="bsqlite-TableCursor-cell"><a class="ref-name" href="#bsqlite-TableCursor-cell">bsqlite.TableCursor.cell</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/tree/btree.blood#L475" target="_blank" rel="noopener" aria-label="bsqlite.TableCursor.cell on GitHub">source ↗</a></div>

```blood sig
fn bsqlite.TableCursor.cell(mut c: TableCursor, page: [u8], h: PageLayout, i: u64) -> TableCell fails { Error }
```

Cell pointers need not be in address order. Rowids must be strictly
monotone, even across a leaf boundary. Reject repeated cells and subtrees.

<div class="ref-item" id="bsqlite-TableCursor-expand"><a class="ref-name" href="#bsqlite-TableCursor-expand">bsqlite.TableCursor.expand</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/tree/btree.blood#L454" target="_blank" rel="noopener" aria-label="bsqlite.TableCursor.expand on GitHub">source ↗</a></div>

```blood sig
fn bsqlite.TableCursor.expand(mut c: TableCursor, page: [u8], node: PgNode, h: PageLayout) fails { Error }
```

Queue the children of interior page `h` whose subtrees can hold rowids in
the walk's range, the next one to visit last.

<div class="ref-item" id="bsqlite-TableCursor-next"><a class="ref-name" href="#bsqlite-TableCursor-next">bsqlite.TableCursor.next</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/tree/btree.blood#L433" target="_blank" rel="noopener" aria-label="bsqlite.TableCursor.next on GitHub">source ↗</a></div>

```blood sig
pub fn TableCursor.next(mut c: TableCursor, mut p: Pager, mut buf: std.bytes.Bytes) -> Option<PageLayout> needs { std.sys.Fs } fails { Error }
```

<div class="ref-item" id="bsqlite-TableCursor-open"><a class="ref-name" href="#bsqlite-TableCursor-open">bsqlite.TableCursor.open</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/tree/btree.blood#L429" target="_blank" rel="noopener" aria-label="bsqlite.TableCursor.open on GitHub">source ↗</a></div>

```blood sig
pub fn TableCursor.open(p: Pager, root: u32, reverse: bool) -> TableCursor
```

<div class="ref-item" id="bsqlite-TableCursor-visit"><a class="ref-name" href="#bsqlite-TableCursor-visit">bsqlite.TableCursor.visit</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/tree/btree.blood#L447" target="_blank" rel="noopener" aria-label="bsqlite.TableCursor.visit on GitHub">source ↗</a></div>

```blood sig
fn bsqlite.TableCursor.visit(mut c: TableCursor, node: PgNode) fails { Error }
```

Spend one page of the walk's budget on `node`.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="bsqlite-Eq_for_IndexCell">std.Eq for bsqlite.IndexCell</code> <code id="bsqlite-Eq_for_PageLayout">Eq for bsqlite.PageLayout</code> <code id="bsqlite-Eq_for_PayloadKind">Eq for bsqlite.PayloadKind</code> <code id="bsqlite-Eq_for_PgNode">std.Eq for bsqlite.PgNode</code> <code id="bsqlite-Eq_for_RowRange">Eq for bsqlite.RowRange</code> <code id="bsqlite-Eq_for_RowTail">std.Eq for bsqlite.RowTail</code> <code id="bsqlite-Eq_for_SeekHit">std.Eq for bsqlite.SeekHit</code> <code id="bsqlite-Eq_for_SeekLayout">Eq for bsqlite.SeekLayout</code> <code id="bsqlite-Eq_for_TableCell">std.Eq for bsqlite.TableCell</code> <code id="bsqlite-Show_for_IndexCell">std.Show for bsqlite.IndexCell</code> <code id="bsqlite-Show_for_PgNode">std.Show for bsqlite.PgNode</code> <code id="bsqlite-Show_for_RowTail">std.Show for bsqlite.RowTail</code> <code id="bsqlite-Show_for_SeekHit">std.Show for bsqlite.SeekHit</code> <code id="bsqlite-Show_for_TableCell">std.Show for bsqlite.TableCell</code></p>


## pkg/bsqlite/tree/bulk.blood

[View this file on GitHub](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/tree/bulk.blood)

<p class="ref-kind">Structs</p>

<div class="ref-item" id="bsqlite-Spool"><a class="ref-name" href="#bsqlite-Spool">bsqlite.Spool</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/tree/bulk.blood#L26" target="_blank" rel="noopener" aria-label="bsqlite.Spool on GitHub">source ↗</a></div>

```blood sig
pub struct Spool { memory: std.bytes.Bytes, pos: u64, .. }
```

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="bsqlite-Eq_for_BkPhase">Eq for bsqlite.BkPhase</code> <code id="bsqlite-Eq_for_BkSpoolMode">Eq for bsqlite.BkSpoolMode</code> <code id="bsqlite-Eq_for_BkWait">Eq for bsqlite.BkWait</code> <code id="bsqlite-Eq_for_StreamKind">Eq for bsqlite.StreamKind</code></p>


## pkg/bsqlite/tree/bulk/build.blood

[View this file on GitHub](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/tree/bulk/build.blood)

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="bsqlite-RadixSortOrder_for_IndexKeyOrder">RadixSortOrder for bsqlite.IndexKeyOrder</code></p>


## pkg/bsqlite/tree/node.blood

[View this file on GitHub](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/tree/node.blood)

<p class="ref-kind">Functions</p>

<div class="ref-item" id="bsqlite-internal-checked_record"><a class="ref-name" href="#bsqlite-internal-checked_record">bsqlite.internal.checked_record</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/tree/node.blood" target="_blank" rel="noopener" aria-label="bsqlite.internal.checked_record on GitHub">source ↗</a></div>

```blood sig
pub fn bsqlite.internal.checked_record(prefix: [u8], total: u64, mut rec: Rec) fails { Error }
```

Require an exact serial walk over the full header, including unprojected fields.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="bsqlite-Eq_for_LocalEdit">Eq for bsqlite.LocalEdit</code> <code id="bsqlite-Eq_for_NodeKind">Eq for bsqlite.NodeKind</code> <code id="bsqlite-Eq_for_PlanAlloc">Eq for bsqlite.PlanAlloc</code> <code id="bsqlite-NodeBytes_for_bytes_Bytes">NodeBytes for std.bytes.Bytes</code> <code id="bsqlite-NodeBytes_for_Encoded">NodeBytes for bsqlite.Encoded</code> <code id="bsqlite-NodeBytes_for_SlabBytes">NodeBytes for bsqlite.SlabBytes</code></p>


## pkg/bsqlite/tree/node/edit.blood

[View this file on GitHub](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/tree/node/edit.blood)

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="bsqlite-Eq_for_FirstFit">Eq for bsqlite.FirstFit</code> <code id="bsqlite-Eq_for_SlabAlloc">Eq for bsqlite.SlabAlloc</code></p>


## pkg/bsqlite/value.blood

[View this file on GitHub](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/value.blood)

<p class="ref-kind">Structs</p>

<div class="ref-item" id="bsqlite-DmlAttempt"><a class="ref-name" href="#bsqlite-DmlAttempt">bsqlite.DmlAttempt</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/value.blood#L78" target="_blank" rel="noopener" aria-label="bsqlite.DmlAttempt on GitHub">source ↗</a></div>

```blood sig
pub struct DmlAttempt { changes: i64, total_changes: i64, aborted_total: i64, last_insert_rowid: i64 }
```

<div class="ref-item" id="bsqlite-SqlState"><a class="ref-name" href="#bsqlite-SqlState">bsqlite.SqlState</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/value.blood#L87" target="_blank" rel="noopener" aria-label="bsqlite.SqlState on GitHub">source ↗</a></div>

```blood sig
pub struct SqlState { changes: i64, total_changes: i64, last_insert_rowid: i64, now_ns: i64, now_set: bool, zone_offset_s: i64, schema: bool }
```

Connection-level SQL state visible to scalar expressions.

<p class="ref-kind">Enums</p>

<div class="ref-item" id="bsqlite-Affinity"><a class="ref-name" href="#bsqlite-Affinity">bsqlite.Affinity</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/value.blood#L18" target="_blank" rel="noopener" aria-label="bsqlite.Affinity on GitHub">source ↗</a></div>

```blood sig
pub enum Affinity { None, Blob, Text, Integer, Real, Numeric }
```

The five type affinities a declared column type can resolve to.

<div class="ref-item" id="bsqlite-Collation"><a class="ref-name" href="#bsqlite-Collation">bsqlite.Collation</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/value.blood#L7" target="_blank" rel="noopener" aria-label="bsqlite.Collation on GitHub">source ↗</a></div>

```blood sig
pub enum Collation { Binary, NoCase, RTrim, Unknown }
```

<div class="ref-item" id="bsqlite-OwnedVal"><a class="ref-name" href="#bsqlite-OwnedVal">bsqlite.OwnedVal</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/value.blood#L667" target="_blank" rel="noopener" aria-label="bsqlite.OwnedVal on GitHub">source ↗</a></div>

```blood sig
pub enum OwnedVal { Null, Int (i64), Real (f64), Text (std.Vec<u8>), Blob (std.Vec<u8>) }
```

Keep original bytes even for TEXT (which may be ill-formed UTF-8). Only
catalog identifiers and SQL source must decode to a Blood string.

<div class="ref-item" id="bsqlite-Val"><a class="ref-name" href="#bsqlite-Val">bsqlite.Val</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/value.blood#L59" target="_blank" rel="noopener" aria-label="bsqlite.Val on GitHub">source ↗</a></div>

```blood sig
pub enum Val { Null, Int (i64), Real (f64), Text { off: u32, len: u32 }, LitText { off: u32, len: u32 }, Blob { off: u32, len: u32 }, LitBlob { off: u32, len: u32 }, AggText { off: u32, len: u32 }, JsonText { off: u32, len: u32 }, AggBlob { off: u32, len: u32 } }
```

A value that points into the current row payload, the query's literal pool, or the
aggregate text buffer. `off`/`len` are byte ranges into `Buf.row` (`Text`/`Blob`),
`Buf.lits` (`LitText`/`LitBlob`) or `Buf.agg` (`AggText`/`AggBlob`).

<p class="ref-kind">Functions</p>

<div class="ref-item" id="bsqlite-internal-val_from_serial"><a class="ref-name" href="#bsqlite-internal-val_from_serial">bsqlite.internal.val_from_serial</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/value.blood" target="_blank" rel="noopener" aria-label="bsqlite.internal.val_from_serial on GitHub">source ↗</a></div>

```blood sig
pub fn bsqlite.internal.val_from_serial(payload: [u8], t: u64, off: u64) -> Val fails { Error }
```

Decodes one serial type at `off` in a record payload into a `Val`.

<div class="ref-item" id="bsqlite-OwnedVal-as_blob"><a class="ref-name" href="#bsqlite-OwnedVal-as_blob">bsqlite.OwnedVal.as_blob</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/value.blood#L706" target="_blank" rel="noopener" aria-label="bsqlite.OwnedVal.as_blob on GitHub">source ↗</a></div>

```blood sig
pub fn OwnedVal.as_blob(v: OwnedVal) -> Option<[u8]>
```

Returns a borrowed slice of a `BLOB` value's bytes, or `.None` for other variants.

<div class="ref-item" id="bsqlite-OwnedVal-as_bool"><a class="ref-name" href="#bsqlite-OwnedVal-as_bool">bsqlite.OwnedVal.as_bool</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/value.blood#L713" target="_blank" rel="noopener" aria-label="bsqlite.OwnedVal.as_bool on GitHub">source ↗</a></div>

```blood sig
pub fn OwnedVal.as_bool(v: OwnedVal) -> Option<bool>
```

Interprets an `INTEGER` value as a SQLite boolean (`0` is `false`, nonzero is
`true`). Returns `.None` for non-integer variants.

<div class="ref-item" id="bsqlite-OwnedVal-as_f64"><a class="ref-name" href="#bsqlite-OwnedVal-as_f64">bsqlite.OwnedVal.as_f64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/value.blood#L691" target="_blank" rel="noopener" aria-label="bsqlite.OwnedVal.as_f64 on GitHub">source ↗</a></div>

```blood sig
pub fn OwnedVal.as_f64(v: OwnedVal) -> Option<f64>
```

Returns the stored `REAL` value without coercing `INTEGER` or `TEXT`.

<div class="ref-item" id="bsqlite-OwnedVal-as_i64"><a class="ref-name" href="#bsqlite-OwnedVal-as_i64">bsqlite.OwnedVal.as_i64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/value.blood#L685" target="_blank" rel="noopener" aria-label="bsqlite.OwnedVal.as_i64 on GitHub">source ↗</a></div>

```blood sig
pub fn OwnedVal.as_i64(v: OwnedVal) -> Option<i64>
```

<div class="ref-item" id="bsqlite-OwnedVal-as_str"><a class="ref-name" href="#bsqlite-OwnedVal-as_str">bsqlite.OwnedVal.as_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/value.blood#L697" target="_blank" rel="noopener" aria-label="bsqlite.OwnedVal.as_str on GitHub">source ↗</a></div>

```blood sig
pub fn OwnedVal.as_str(v: OwnedVal) -> Option<str>
```

Decodes a `TEXT` value as UTF-8, returning `.None` for other variants or
`TEXT` containing ill-formed UTF-8 bytes.

<div class="ref-item" id="bsqlite-OwnedVal-blob"><a class="ref-name" href="#bsqlite-OwnedVal-blob">bsqlite.OwnedVal.blob</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/value.blood#L675" target="_blank" rel="noopener" aria-label="bsqlite.OwnedVal.blob on GitHub">source ↗</a></div>

```blood sig
pub fn OwnedVal.blob(data: [u8]) -> OwnedVal
```

Construct a `BLOB` value copying `data`.

<div class="ref-item" id="bsqlite-OwnedVal-bool"><a class="ref-name" href="#bsqlite-OwnedVal-bool">bsqlite.OwnedVal.bool</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/value.blood#L679" target="_blank" rel="noopener" aria-label="bsqlite.OwnedVal.bool on GitHub">source ↗</a></div>

```blood sig
pub fn OwnedVal.bool(v: bool) -> OwnedVal
```

Construct an `INTEGER` value representing a SQLite boolean (`1` or `0`).

<div class="ref-item" id="bsqlite-OwnedVal-is_null"><a class="ref-name" href="#bsqlite-OwnedVal-is_null">bsqlite.OwnedVal.is_null</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/value.blood#L682" target="_blank" rel="noopener" aria-label="bsqlite.OwnedVal.is_null on GitHub">source ↗</a></div>

```blood sig
pub fn OwnedVal.is_null(v: OwnedVal) -> bool
```

<div class="ref-item" id="bsqlite-OwnedVal-text"><a class="ref-name" href="#bsqlite-OwnedVal-text">bsqlite.OwnedVal.text</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/value.blood#L671" target="_blank" rel="noopener" aria-label="bsqlite.OwnedVal.text on GitHub">source ↗</a></div>

```blood sig
pub fn OwnedVal.text(s: str) -> OwnedVal
```

Construct a `TEXT` value copying the UTF-8 bytes of `s`.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="bsqlite-Eq_for_Affinity">std.Eq for bsqlite.Affinity</code> <code id="bsqlite-Eq_for_Collation">Eq for bsqlite.Collation</code> <code id="bsqlite-Eq_for_SqlClock">Eq for bsqlite.SqlClock</code> <code id="bsqlite-Eq_for_SqlState">Eq for bsqlite.SqlState</code> <code id="bsqlite-Eq_for_Tri">std.Eq for bsqlite.Tri</code> <code id="bsqlite-Show_for_Affinity">std.Show for bsqlite.Affinity</code> <code id="bsqlite-Show_for_Collation">Show for bsqlite.Collation</code> <code id="bsqlite-Show_for_Tri">std.Show for bsqlite.Tri</code></p>


## pkg/bsqlite/write/fast_dml.blood

[View this file on GitHub](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/write/fast_dml.blood)

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="bsqlite-Eq_for_AtomMode">Eq for bsqlite.AtomMode</code> <code id="bsqlite-Eq_for_InplaceKind">Eq for bsqlite.InplaceKind</code> <code id="bsqlite-Eq_for_PatchOutcome">Eq for bsqlite.PatchOutcome</code> <code id="bsqlite-Eq_for_TableShape">Eq for bsqlite.TableShape</code> <code id="bsqlite-Eq_for_UpsertKind">Eq for bsqlite.UpsertKind</code></p>


## pkg/bsqlite/write/fast_dml/insert_stage.blood

[View this file on GitHub](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/write/fast_dml/insert_stage.blood)

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="bsqlite-Eq_for_FdPass">Eq for bsqlite.FdPass</code></p>


## pkg/bsqlite/write/mutation/apply.blood

[View this file on GitHub](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/write/mutation/apply.blood)

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="bsqlite-Eq_for_RowidMode">Eq for bsqlite.RowidMode</code></p>


## pkg/bsqlite/write/mutation/exec.blood

[View this file on GitHub](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/write/mutation/exec.blood)

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="bsqlite-Eq_for_FastIntResult">Eq for bsqlite.FastIntResult</code> <code id="bsqlite-Eq_for_FastPlaceResult">Eq for bsqlite.FastPlaceResult</code> <code id="bsqlite-Eq_for_ReadyFkMode">Eq for bsqlite.ReadyFkMode</code></p>


## pkg/bsqlite/write/trigger/events.blood

[View this file on GitHub](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/write/trigger/events.blood)

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="bsqlite-Eq_for_EventStage">Eq for bsqlite.EventStage</code> <code id="bsqlite-Eq_for_FireAt">Eq for bsqlite.FireAt</code> <code id="bsqlite-Eq_for_RowVerb">Eq for bsqlite.RowVerb</code></p>


## pkg/bsqlite/write/trigger/parse.blood

[View this file on GitHub](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/write/trigger/parse.blood)

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="bsqlite-Eq_for_TriggerVerb">Eq for bsqlite.TriggerVerb</code></p>


## pkg/bsqlite/write/upsert.blood

[View this file on GitHub](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/write/upsert.blood)

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="bsqlite-Eq_for_RegisterSide">Eq for bsqlite.RegisterSide</code></p>


## pkg/bsqlite/write/upsert/apply.blood

[View this file on GitHub](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/write/upsert/apply.blood)

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="bsqlite-Eq_for_RowidAssign">Eq for bsqlite.RowidAssign</code></p>


## pkg/bsqlite/write/view.blood

[View this file on GitHub](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bsqlite/write/view.blood)

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="bsqlite-Eq_for_ChangeTarget">Eq for bsqlite.ChangeTarget</code></p>

