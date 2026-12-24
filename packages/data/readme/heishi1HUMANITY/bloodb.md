# BlooDB

A standalone, crash-safe **MongoDB-like Document DBMS** written natively in **Blood `v0.0.22`** (`anomalyco/blood`), with **zero raw C FFI** and **zero `unsafe`**.

One compiled binary (`bloodb` / `bloodb.cgi`) serves **five modes**:

1. **HTTP / Native TLS 1.3 Server (`bloodb serve`)** — powered by Blood's `pkg/http` and `pkg/tls`, serving the embedded dark-mode **BlooDB Studio** UI at `GET /`, health at `GET /health`, unified MQL RPC at `POST /api` (supports `Accept: application/x-ndjson`), NDJSON streaming at `POST /api/stream`, REST routes at `POST /db/{collection}/{op}`, Change Stream SSE at `GET /changes`, Prometheus metrics at `GET /metrics`, and WAL replication pull at `GET /repl/wal`.
2. **MongoDB Wire Protocol TCP Gateway (`--mongo-port`)** — speaks `OP_MSG` (`2013`) and legacy `OP_QUERY` (`2004`) → `OP_REPLY` (`1`) over raw TCP for `hello`/`ismaster`, `ping`, `buildInfo`, `insert`, `find`, `getMore`, `killCursors`, `update`, `delete`, and `aggregate`.
3. **CLI Tooling (`query`, `import`, `export`, `checkpoint`, `backup`, `pitr`, `stats`)** — one-shot local queries, NDJSON/JSON bulk import/export, online hot backups, and Point-in-Time Recovery (PITR).
4. **Interactive REPL Shell (`bloodb shell`)** — line-oriented MQL & transaction console (`stats`, `metrics`, `collections`, `checkpoint`, `begin`, `commit`, `abort`).
5. **Auto-Detected RFC 3875 CGI Mode (`bloodb.cgi` / `GATEWAY_INTERFACE` / `bloodb cgi`)** — multi-process safe via POSIX `flock`, auto-creating `bloodb_data/.htaccess` (`Require all denied`).

## v0.2.0 Features (All 13 Roadmap Items)

### Storage, Types & Concurrency
- **Paged Zstd BSON Storage Engine (`pager.blood`, `bson.blood`)**: `BPAG` slotted pages (`pages/*.pages` + `pages/*.pdir`) with SHA-256 checksums, Zstd block compression (`std.compress.zstd`), bounded LRU `PageCache`, and lazy cold start.
- **Extended Data Types (`doc.blood`, `bson.blood`)**: native `DateTime(i64)`, `Bytes(Vec<u8>)`, and lossless `Decimal128`, with MongoDB Extended JSON (`$date`, `$numberDecimal`, `$binary`) and binary BSON codecs.
- **MVCC Snapshots & WAL Group Commit (`mvcc.blood`, `wal.blood`)**: undo-chain historical reads via `readLsn`, `BLOODB02` atomic snapshot manifests, `BW2L` checksummed WAL frames with `timestamp_ms`, `groupCommit` batched fsyncs, and automatic EOF torn-tail recovery (failing closed on interior corruption).

### Indexing, Query Optimizer & Search
- **Cost-Aware Query Planner (`index.blood`, `agg.blood`)**: `ID_LOOKUP`, `IXSCAN`, `IXSCAN_SORT_LIMIT`, `IXSCAN_COVERED`, and `OR_INDEX_MERGE`; leading `$match`/`$sort`/`$limit` and `$vectorSearch` aggregation pushdowns; hash-joined `$lookup` across numeric types (`Int`/`Decimal`).
- **TTL & Partial Indexes (`index.blood`, `engine.blood`)**: `expireAfterSeconds` automatic expiration sweeps (ticker + `sweepTtl`) and `partialFilterExpression` filtered indexes (`filter_implies_partial`).
- **Hybrid BM25 Full-Text & Vector Search (`search.blood`)**:
  - BM25 text indexes supporting ASCII word tokenization and UTF-8 CJK bigrams with per-field `weights` and `$meta: "textScore"` projection.
  - Vector indexes (`createVectorIndex` / `vectorSearch`) with NSW proximity graph and `cosine`, `l2`, or `dot` similarity.

### Governance, Security & Streaming
- **JSON Schema Validation (`schema.blood`)**: `createCollection`, `setSchema`, `getSchema` with `strict`, `moderate`, and `warn` levels.
- **Argon2id Multi-User RBAC & Native TLS 1.3 (`auth.blood`, `server.blood`)**: `setupAuth`, `login`, `whoami`, `createUser`/`updateUser`/`dropUser`/`listUsers`, HMAC-SHA256 session tokens, per-user API keys, collection-scoped roles persisted in `auth.bdb`, constant-time verification (`--api-key` supported alongside RBAC), and native TLS 1.3 (`--tls-cert` / `--tls-key`).
- **Server-Side Cursors & NDJSON Streaming (`cursor.blood`, `command.blood`)**: pinned cursors (`batchSize`, `getMore`, `killCursors`) plus `POST /api/stream` and `Accept: application/x-ndjson`.

### Operations, Wire Protocol & Replication
- **WAL Archiving, Hot Backup, PITR & Metrics (`backup.blood`, `wal.blood`, `metrics.blood`)**: `wal_archive/` segment retention, online `backup` with SHA-256 `backup_manifest.json`, `restorePitr` / `bloodb pitr` by `--lsn` or `--timestamp-ms`, and Prometheus exposition at `GET /metrics` (`metrics` action).
- **Change Streams (`changes.blood`)**: `watch` RPC action and `GET /changes` SSE endpoint (`Last-Event-ID`, `?since=`, `?collection=`, `?limit=`).
- **MongoDB Wire Protocol (`wire_mongo.blood`)**: raw TCP listener enabled with `--mongo-port`.
- **WAL Streaming Replication & DST (`repl.blood`, `dst_tests.blood`)**: `GET /repl/wal`, `--replica-of`, `replPull`/`replPromote`, `403 REPLICA_READ_ONLY` write guard on replicas, and 5-seed Deterministic Simulation Testing over `std.sys.MemFs` + `std.sys.Clock.Fixed`.

### Embedded BlooDB Studio
Dark-mode SPA served directly from the binary (`studio.blood`) with tabs for Explorer, Aggregation (`$group`, `$lookup`, `$facet`), Search (BM25 + Vector), Schema & Auth, Indexes, Transactions, and Ops (Metrics, Changes, Hot Backup, PITR).

## Build & Verify (6 Gates)

Requires Blood `0.0.22` (`toolchain: "0.0.22"` in `package.blood`) and Clang 16+:

```bash
./scripts/build.sh
./scripts/verify.sh
```

`scripts/build.sh` outputs:
- `dist/bloodb` — native optimized binary.
- `dist/bloodb.cgi` — portable `BLOOD_CPU=generic` binary for shared Linux hosting.

`scripts/verify.sh` executes 6 end-to-end verification gates:
1. `blood check --all-errors && blood test` (unit tests + 5-seed DST over `MemFs`).
2. Release builds of `dist/bloodb` and `dist/bloodb.cgi` (`bloodb 0.2.0`).
3. CLI import/export, `IXSCAN`, 17-byte `BW2L` torn-tail recovery, `pages/*.pages` & `.pdir` checkpointing, SHA-256-verified hot backup, post-checkpoint insert, accidental `dropCollection`, and PITR recovery.
4. 8-process concurrent CGI ACID bank transfer torture test (40 transfers, balance conservation == 4000, ledger count == 40, Studio HTML check).
5. Live HTTP server (Argon2id RBAC, EN/JP BM25 `$text`, `$vectorSearch`, cursors, NDJSON `/api/stream`, SSE `/changes`, Prometheus `/metrics`, `$lookup`/`$facet`, SIGTERM restart durability) + live **native TLS 1.3** HTTPS roundtrip.
6. Live raw TCP MongoDB Wire Protocol (`OP_QUERY` + `OP_MSG`) + Primary → Replica streaming WAL sync, `403 REPLICA_READ_ONLY` write guard, and `replPromote`.

## Quickstart

### HTTP / TLS 1.3 Server + MongoDB Wire Gateway
```bash
./dist/bloodb serve --host 127.0.0.1 --port 7654 --mongo-port 27017 --data ./bloodb_data
# With native TLS 1.3:
./dist/bloodb serve --host 127.0.0.1 --port 7443 --data ./bloodb_data --tls-cert server.crt --tls-key server.key
# Streaming replica:
./dist/bloodb serve --host 127.0.0.1 --port 7655 --data ./replica_data --replica-of http://127.0.0.1:7654
```

### CLI, Hot Backup, PITR & Shell
```bash
./dist/bloodb import --data ./bloodb_data --collection users users.ndjson
./dist/bloodb query --data ./bloodb_data --pretty '{"action":"find","collection":"users","filter":{}}'
./dist/bloodb checkpoint --data ./bloodb_data
./dist/bloodb backup --data ./bloodb_data --dest ./backup_dir
./dist/bloodb pitr --data ./bloodb_data --dest ./restored_dir --lsn 42
./dist/bloodb shell --data ./bloodb_data
```

### Multi-Document ACID Transaction Batch
```json
{
  "action": "transaction",
  "ops": [
    {"action": "updateOne", "collection": "accounts", "filter": {"_id": "a1"}, "update": {"$inc": {"balance": -50}}},
    {"action": "updateOne", "collection": "accounts", "filter": {"_id": "a2"}, "update": {"$inc": {"balance": 50}}},
    {"action": "insertOne", "collection": "ledger", "document": {"from": "a1", "to": "a2", "amount": 50}}
  ]
}
```
