---
title: sql
description: One interface for SQL databases, on `bsqlite` or `pg`. 374 public items.
---

```sh
blood pkg add sql
```

This page has the README from [pkg/sql](https://github.com/anomalyco/blood/tree/v0.0.26/pkg/sql) at v0.0.26, then [every public item](#api). The README's code samples are upstream's and weren't compiled for this site.

| Package | What it does |
|---|---|
| `sql` | One interface for SQL databases, on `bsqlite` or `pg`. |
| `sql.pg` | One interface for SQL databases, on `bsqlite` or `pg`. |
| `sql.sqlite` | One interface for SQL databases, on `bsqlite` or `pg`. |

`sql` is Blood's interface for SQL databases. You write a query once, decode the rows into your own structs, and run it on SQLite or PostgreSQL by choosing which database layer to provide.

```blood show
@derive(sql.Row)
pub struct Item {
    pub id: i64,
    pub name: str,
}

provide { std.sys.Clock.Live, sql.sqlite.Memory } {
    sql.exec_script("CREATE TABLE items(id INTEGER PRIMARY KEY, name TEXT NOT NULL)")?
    let name = "alpha"
    let created = sql"INSERT INTO items(name) VALUES($name) RETURNING id, name".returning_one<Item>()?
    let found = sql"SELECT id, name FROM items WHERE id = ${created.id}".query_one<Item>()?
    assert found.name == "alpha"
}
```

Strings, numbers and other values written as `$name` or `${expr}` inside `sql"..."` are sent to the database as bound parameters. They are never pasted into the SQL text.

## Add it

`sql` holds the interface. The adapters are separate packages: `sql.sqlite` for SQLite and `sql.pg` for PostgreSQL.

```sh
blood pkg add sql
blood pkg add sql.sqlite
```

Use `sql.pg` instead of `sql.sqlite` for PostgreSQL. These packages ask for capabilities such as the clock and file access, so each command changes nothing at first and prints the `Dep` and `Grant` lines they need. Paste the first command's lines into `package.blood` (in a workspace, `grants` go in `workspace.blood`), run the second and paste its lines too, then run `blood pkg lock`. [Packages](https://github.com/anomalyco/blood/blob/v0.0.26/docs/guide/packages.md) explains capabilities and grants.

## Pick a database

Any function that declares `needs { sql.Db }` runs against whichever layer is in scope.

```blood show
pub fn count_items() -> i64 needs { sql.Db } fails { sql.Error } {
    sql"SELECT count(*) FROM items".scalar<i64>()?
}
```

| Layer | Database |
|---|---|
| `sql.sqlite.Memory` | A fresh in-memory SQLite database |
| `sql.sqlite.MemoryWith(...)` | In-memory, with options such as `migrations` |
| `sql.sqlite.Open(path, options)` | A SQLite file |
| `sql.pg.Open(config)`, `sql.pg.Pooled(pool)` | A PostgreSQL connection pool |
| `sql.Recorder(dialect)` | A test double that records every call |

A single `sql.sqlite.Open`, `sql.sqlite.Memory`, or `sql.sqlite.MemoryWith` layer can be shared across scoped `fork` tasks instead of opening one per task; see [sql.sqlite](https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/sqlite/README.md#transactions-and-pooling) for writer serialization and WAL reader pooling.

## Run queries

A `sql"..."` string builds a query, and these methods run it. The same names exist as functions that take SQL text and a list of values, such as `sql.query_one<Item>("SELECT id, name FROM items WHERE id = ?", [sql.int(1)])`. In plain SQL text, write `?` for each value, or `?1`, `?2` to use one value twice.

| Method | Result |
|---|---|
| `exec()` | Number of rows changed |
| `query_as<T>()` | Every row, as `Vec<T>` |
| `query_one<T>()` | Exactly one row. Fails with `NotFound` on zero rows and `Decode` on more than one |
| `query_opt<T>()` | `Option<T>`. `None` on zero rows, `Decode` on more than one |
| `scalar<T>()` | The value of a row with one column. `NotFound` on zero rows, `Decode` on more rows or columns |
| `scalar_opt<T>()` | Like `scalar`, but `None` on zero rows or `NULL` |
| `returning_one<T>()`, `returning_opt<T>()`, `returning_all<T>()` | Rows from `INSERT`, `UPDATE` or `DELETE ... RETURNING`. `_one` and `_opt` count rows like `query_one` and `query_opt` |

`sql.exec_script(text)` runs several statements with no parameters.

Pieces you can put inside `sql"..."`:

| Piece | Becomes |
|---|---|
| `$x`, `${expr}` | One bound value |
| `sql.list(xs)` | `(?, ?, ...)` for `IN`. An empty list is an error |
| `sql.ident(name)` | A checked, quoted table or column name |
| `sql.frag(text)` | Fixed SQL text you wrote |
| `sql.unsafe_raw(text)` | SQL text you chose from a fixed set, such as `"ASC"` or `"DESC"` |
| Another query | Its SQL and its values |

Building a query never fails. A mistake such as an empty list is returned when you run it.

## Decode rows

`@derive(sql.Row)` matches columns to fields by name. Fields can be `bool`, `i8` to `i64`, `u8` to `u64`, `f32`, `f64`, `str`, `Vec<u8>`, your own struct or enum that implements `sql.FromVal`, or an `Option` of one of these for a nullable column. Rename a column with `@sql.Row(column: "ord")`. Extra columns are ignored. A missing column fails with `Decode`.

## Transactions

```blood show
let total = sql.tx_write(|mut tx: sql.Tx| -> i64 {
    let _ = tx.exec(sql"INSERT INTO items(name) VALUES(${"beta"})")?
    tx.scalar<i64>(sql"SELECT count(*) FROM items")?
})?
```

The transaction commits when the block returns and rolls back when it fails. `sql.tx` starts a deferred transaction, `sql.tx_write` takes the write lock up front on SQLite, and `sql.tx_with(mode, ...)` takes any `sql.TxMode`. To call your existing `needs { sql.Db }` functions inside the transaction, wrap them in `provide { sql.InTx(tx.id()) } { ... }`. Nested transactions there become savepoints, and `sql.exec_script` fails with `Usage`.

`sql.tx_retry` and `sql.tx_retry_write` take the total number of attempts. They run the block again, with no delay, when the database reports `Busy` or `Timeout`.

```blood show
let renamed = sql.tx_retry(3, |mut tx: sql.Tx| -> Result<i64, sql.Error> {
    try tx.exec(sql"UPDATE items SET name = ${"delta"} WHERE name = ${"alpha"}")
})?
```

The block must return a `Result`, so wrap its body in `try`. A bare `?` in the block fails at once without retrying. A `Timeout` during commit also retries, even if the commit went through, so keep the block safe to repeat.

## Tables

`@derive(sql.Table)` adds table helpers to a struct. It also derives `sql.Row`.

```blood show
@derive(sql.Table, Eq, Show)
@sql.Table(name: "users")
pub struct User {
    pub id: i64,
    @sql.Table(unique: true) pub email: str,
    pub bio: Option<str>,
}

sql.exec_script(User.create_table_sql(.Sqlite))?
let _ = User.insert(User { id: 1, email: "ada@example.com", bio: .None })?
let found: Option<User> = User.find(1)?
let email = "ada@example.com"
let u = sql"SELECT ${User.cols()} FROM ${User.table()} WHERE ${User.c().email} = $email".query_one<User>()?
```

You also get `User.update(u)` and `User.delete(id)`. The `@sql.Table(name: ...)` line is required. The primary key is `id` unless a field has `@sql.Table(pk: true)`, and the struct must have one or the other. Fields also take `column`, `unique`, `sql_type` and `default_expr`.

## Filters and updates

Optional filters drop out when they are `None`:

```blood show
pub fn find_items(name: Option<str>, min_id: Option<i64>) -> Vec<Item> needs { sql.Db } fails { sql.Error } {
    let filter = sql.where_all([
        sql.opt(name, |n| sql.eq(sql.ident("name"), n)),
        sql.opt(min_id, |n| sql.ge(sql.ident("id"), n)),
    ])
    sql"SELECT id, name FROM items $filter ORDER BY id".query_as<Item>()?
}
```

Other helpers: `ne`, `lt`, `le`, `gt`, `like`, `is_null`, `is_not_null`, `in_list`, `not_in_list`, `and_all`, `or_all`, `where_any`, `order_by`, `asc` and `desc`.

`sql.Update` builds an `UPDATE`. It refuses to run without a `WHERE` unless you call `allow_unbounded()`.

```blood show
let u = sql.Update.new("items")?
u.set("name", sql.text("gamma"))?
u.where_eq("id", sql.int(1))?
let changed = u.exec()?
```

For partial updates from a request body, derive `sql.Patch` on a struct of `std.FieldPatch` fields and call `sql.patch_one`.

## Migrations

```blood show
let migrations: Vec<sql.Migration> = [
    sql.Migration { version: 1, name: "create_notes", up: "CREATE TABLE notes(id INTEGER PRIMARY KEY, body TEXT NOT NULL)" },
    sql.Migration { version: 2, name: "seed_note", up: "INSERT INTO notes(body) VALUES('boot')" },
]
let applied = sql.migrate(migrations)?
```

`sql.migrate` runs each new version in its own transaction and returns how many it applied. It records each version with a checksum in `schema_migrations`. Changing an applied migration fails with `MigrationMismatch`. On SQLite, a pending migration may start with a leading `PRAGMA foreign_keys = OFF` or `ON` (plus an optional stripped trailing `ON` after a leading `OFF`); `sql.migrate` runs it via `Db.begin_with_foreign_keys` (restoring the writer's prior setting before releasing the writer lease) and runs `PRAGMA foreign_key_check` before commit when turning `ON` to `OFF`. Other `PRAGMA foreign_keys` setters on pending migrations fail with `Usage`; see `sql.migrate` and `Db.begin_with_foreign_keys` docs for the full contract.

## Batches and middleware

`sql.batch()` queues several queries and runs them in order with one call to the database layer. You must run or discard a batch; the compiler rejects code that drops one. On SQLite a batch isn't atomic, so if one query fails, earlier writes stay. Use `b.run_in(tx)` inside a transaction when it must be all or nothing.

```blood show
let id: i64 = 1
let b = sql.batch()
let ins = b.exec(sql"INSERT INTO items(id, name) VALUES($id, ${"alpha"})")
let one = b.query_one<Item>(sql"SELECT id, name FROM items WHERE id = $id")
let out = b.run()?
let inserted = out.exec(ins)?
let item = out.one(one)?
```

Layers you can stack on any database:

| Layer | Effect |
|---|---|
| `sql.ReadOnly` | Allows query calls and `TxMode.ReadOnly` transactions. Fails `exec`, `returning_*`, `exec_script` and other transactions with `Usage`. It doesn't read the SQL, so a write sent through `query_as` still runs |
| `sql.QueryBudget(max)` | Caps the number of queries in its scope |
| `sql.SlowLog(threshold_ms)` | Logs queries that take at least `threshold_ms` to `std.Log` under `sql.slow` |

## Limits

- `sql.pg` uses Blood's cryptography and TLS, which are early pre-alpha and unaudited. Don't use them in production. See [sql.pg](https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/pg/README.md).
- `sql.sqlite.Open` can lose the last few commits if the machine loses power. To flush every commit, run `sql.sqlite.Sqlite.pragma_exec("synchronous = FULL")` after opening. It is slower.
- `sql.sqlite` groups and joins with a fixed hash key, so crafted data can make queries slow. Take care with values from untrusted users.
- Adapters exist for SQLite and PostgreSQL only. `Mysql` and `Duckdb` are dialects that queries can render for, with no adapter. `sql.migrate` can't apply migrations on MySQL.
- `sql.frag` and `sql.unsafe_raw` paste text into SQL. Never pass user input to them.
- Migrations only go forward, and only one migrator may run at a time. Versions must be positive and ascending. A new version lower than one already applied fails with `Usage`, and so does a script with its own `BEGIN`, `COMMIT` or other transaction statement.
- Run a nested `sql.tx`, `sql.tx_write` or `sql.tx_retry` inside `provide { sql.InTx(tx.id()) }`, from a separate `needs { sql.Db }` function, not directly in that block. Without `InTx` it starts a second transaction. SQLite then fails with `Busy`, and PostgreSQL runs it on another connection.
- If a savepoint inside `sql.InTx` fails to roll back, the transaction is marked broken and later calls fail with `Transaction`. Don't catch that error and carry on, because the outer commit can still succeed.
- `u64` values above `std.i64.MAX` fail with `Usage`.
- `sql.load_many` and `sql.load_many_chunked` load child rows for a list of parent ids and group them in a map that crafted keys can slow down. When the ids come from users, use `sql.load_many_with_key` or `sql.load_many_chunked_with_key` with a secret key from `std.crypto.SipKey.random()`.
- PostgreSQL behind PgBouncer transaction or statement pooling needs `stmt_cache: sql.StmtCache.Off` in its pool config.

## Errors

| `sql.Error` | Meaning |
|---|---|
| `Connection` | The connection or its I/O failed |
| `Busy` | The database is locked; worth retrying |
| `Timeout` | The operation timed out; worth retrying |
| `UniqueViolation` | A unique constraint failed |
| `ForeignKeyViolation` | A foreign key constraint failed |
| `Constraint` | Another constraint failed |
| `Syntax { at }` | Malformed SQL. `at` is the position the database or builder reported, or `0` when it gave none |
| `NotFound` | No row where one was required |
| `Decode` | A value or row didn't match the target type |
| `Transaction` | The transaction is closed, unknown or broken |
| `MigrationMismatch { version }` | An applied migration changed |
| `Usage` | The call was used wrongly |
| `Internal` | An unexpected failure, such as a corrupt SQLite file or a full disk |

## More

- [sql.sqlite](https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/sqlite/README.md): SQLite layers, pooling and options
- [sql.pg](https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/pg/README.md): PostgreSQL pool and configuration
- [bsqlite](pkg-bsqlite): the SQLite engine under `sql.sqlite`
- [Packages](https://github.com/anomalyco/blood/blob/v0.0.26/docs/guide/packages.md): adding dependencies and capabilities

## sql.pg

> [!WARNING]
> **Blood's cryptography and TLS are early pre-alpha and unaudited. Do not use them in
> production.** APIs will change.
>
> SCRAM-SHA-256 authentication uses `std.crypto` even without TLS. `sql.pg` inherits that
> behavior via `pkg/pg`, and optional TLS 1.3 via `pkg/tls/io` and [Blood's TLS 1.3
> implementation](pkg-tls). See the
> [security policy](https://github.com/anomalyco/blood/blob/v0.0.26/.github/SECURITY.md).

PostgreSQL adapter implementing `sql.Db` and a bounded connection pool over `pkg/pg` and `pkg/pool` (`namespace sql.pg`); keeps `pkg/sql` free of network and driver dependencies.

### Layers

Every layer provides both `sql.Db` (reporting `sql.Dialect.Postgres`) and the PostgreSQL peer service `Pg` (`begin_with`, `notify`, `stats`, `last_server_error`, `clear_stmt_caches`):

- `Open(config: PoolConfig)` — bounded pooled layer owning its `Pool` (using system trust roots via `std.sys.TlsRoots` when TLS is negotiated) and closing it on `provide` exit. For a URL, wrap `Pool.open_url(url)?` with `Pooled` or construct `PoolConfig.from_pg(...)` from `pg.Config.from_url(url)` (which fails `pg.Error`).
- `OpenWithRoots(config: PoolConfig, move roots: tls.TrustStore)` — bounded pooled layer with an explicit `tls.TrustStore` (does not require `std.sys.TlsRoots`).
- `Pooled(pool: Pool)` — borrows an externally owned `Pool` without closing it on `provide` exit.
- `PooledWithRoots(pool: Pool)` — borrows an externally owned `Pool` opened via `Pool.open_with_roots` without requiring `std.sys.TlsRoots` and without closing it on `provide` exit; fails with `sql.Error.Usage` if `pool` was not opened with explicit roots.

### Usage

```blood show
@derive(sql.Row)
pub struct Item {
    pub id: i64,
    pub name: str,
}

let pool = sql.pg.Pool.open_url("postgres://alice:secret@127.0.0.1:5432/app")?
defer pool.close()
provide { sql.pg.Pooled(pool) } {
    let created = sql.returning_one<Item>(
        "INSERT INTO items(name) VALUES($1) RETURNING id, name",
        [sql.text("alpha")],
    )?
    let found = sql.query_one<Item>(
        "SELECT id, name FROM items WHERE id = ?",
        [sql.int(created.id)],
    )?
    assert found.name == "alpha"
}
```

### Connection Pooling (`Pool`)

- Built directly on `pkg/pool.Pool` (LIFO idle reuse, `max_size`, `min_idle`, `idle_ttl_ns`, `max_lifetime_ns`, and linear `LeaseTicket` accounting) paired with `std.sync.Semaphore` for bounded acquire waits (`acquire_timeout_ms`).
- Connections are opened lazily on first `acquire` (call `Pool.warmup` or `Pool.warmup_with_roots` to pre-open up to `min_idle`). All network dials, probes, and closes execute outside the pool mutex.
- `acquire_timeout_ms = 0` performs an immediate non-blocking acquire and fails with `sql.Error.Busy` when full; non-zero timeouts fail with `sql.Error.Timeout`.
- **Health and discard on release:** a connection is returned to the idle stack only when `!conn.is_closed() && conn.tx_status() is .Idle` and it has not exceeded `max_lifetime_ns`. Closed, `.InTx`, and `.Failed` connections are closed and discarded immediately.
- Reused idle connections undergo a bounded, best-effort non-blocking check before checkout via `pg.Conn.check_idle` (no query round trip; replacing a discarded connection may still dial and authenticate). It records up to 64 async frames across up to 8 reads, capping fresh bytes read and unread buffered bytes separately at `min(65_536, Config.max_pipeline_rx_bytes)` (up to one TLS record over on TLS; at `0`, it performs a single 1-byte non-blocking probe on plain TCP or up to one non-empty application-data record on TLS, retains 0 buffered plaintext bytes in `Conn`'s receive buffer while `tls.io.Stream.read` may still absorb zero-plaintext records and retain a partial ciphertext record internally, returns `true` only on `WouldBlock`, and discards any unread or waiting plaintext byte, including async frames, while marking the connection closed), and leaves in-budget partial async frames buffered. Currently observable closure, unexpected or fatal frames (including partial non-async tags), and excess async traffic evict the connection abortively without sending `Terminate`. Optional `test_on_checkout: true` additionally runs `SELECT 1` to catch half-open connections where no EOF or reset has arrived yet.
- Non-transaction `run` (`TxScope.Auto`), `exec_script`, and `run_batch` calls that leave a connection outside `Idle` (for example running a bare `BEGIN`) discard the connection and fail with `sql.Error.Transaction`.
- Direct `Pool.acquire` / `Pool.acquire_with_roots` exposes a linear `Lease { conn, .. }` for dedicated session-scoped features such as `LISTEN` or `COPY`. Call `conn.unlisten_all()` or `Pool.discard` before releasing a connection that ran `LISTEN`.
- `Pool.close` rolls back (best-effort) and closes all uncommitted active transactions, drains and closes all idle and retired connections, and traps if an external `Lease` is still checked out (matching `pkg/pool.Pool.into_idle`).

### Prepared Statements and PgBouncer

- `sql.pg` reuses `pg.Conn`'s bounded per-connection LRU prepared-statement cache (default `DEFAULT_STMT_CACHE_CAP = 64`, matching `pkg/sql/sqlite`; passing `Lru { cap: 0 }` fails with `sql.Error.Usage`).
- `Db.run` and `Db.run_batch` (for both `TxScope.Auto` and `TxScope.In(tx_id)`, including `Query.*`, `Query.returning_*`, `sql.column`, `sql.each`, `Tx.*`, `sql.InTx`, `Batch.run`, and `Batch.run_in`) key entries by `stmt_id: u64` paired with exact **translated** SQL text and parameter OIDs. Hits require an exact match; collisions execute unnamed without altering or evicting the cached entry. Evictions emit `Close('S', name)` on the wire before reusing the slot. `stmt_id == 0` (including raw-string `sql.query_*` / `sql.exec` / `sql.returning_*`, dynamic-shape queries, and `Query.with_prepare(.Never)`) always runs unnamed.
- **PgBouncer / transaction-pooling proxies:** PostgreSQL named prepared statements are **session-scoped**, not transaction-scoped, and survive `COMMIT` / `ROLLBACK`. Behind PgBouncer in `transaction` or `statement` pool mode (without proxy-level protocol prepared-statement support), a client may move to a different backend between transactions, causing `26000` (`invalid_sql_statement_name`) or `42P05` (`duplicate_prepared_statement`). Because static-shape `sql.Query` statements (including inside transactions and `InTx`), `Batch.run`, `Batch.run_in`, `Query.prepare()`, `Update.{exec, returning_*}`, `patch_one`/`patch_opt`/`Tx.patch_*`, and derived `T.{find, insert, update, delete}` auto-hash by default (and `Update`, `patch_*`, and `T.*` have no per-call `with_prepare(.Never)` override), set `PoolConfig { pg: cfg, stmt_cache: .Off }` (or pass a `pg.Config` with `prepare: .None` or `max_cached_stmts: 0`, which `PoolConfig` preserves fail-closed even without calling `from_pg`) to force unnamed extended queries pool-wide across both `Auto` and `In(tx_id)`. To opt out per query on a static-shape `sql.Query`, use `Query.with_prepare(.Never)` (which emits `stmt_id = 0`). Call `Pg.clear_stmt_caches()` to schedule deferred `Close` invalidation across pooled connections after DDL.

### Transactions and Batching

- Multiple concurrent transactions run in parallel on separate pooled connections (up to `max_size`). Transaction IDs are runtime-unique non-zero `u64` values (`std.sync.next_unique_id`), so an ID from one `Pool` cannot alias a transaction on another.
- `TxMode.Deferred` runs `BEGIN`; `TxMode.Immediate` runs `BEGIN ISOLATION LEVEL READ COMMITTED` (PostgreSQL has no eager write-lock `BEGIN IMMEDIATE`); `TxMode.Exclusive` runs `BEGIN ISOLATION LEVEL SERIALIZABLE`; `TxMode.ReadOnly` runs `BEGIN ISOLATION LEVEL READ COMMITTED READ ONLY`. Use `Pg.begin_with` for explicit `pg.TxOptions`.
- Nested transactions use `provide { sql.InTx(tx.id()) }` (savepoints). When a statement inside a transaction fails and PostgreSQL reports `TxStatus.Failed`, the transaction remains registered so `ROLLBACK TO SAVEPOINT` or `Db.rollback` can recover the connection back to `Idle`. `Db.commit` rejects `TxStatus.Failed` and non-`"COMMIT"` command tags with `sql.Error.Transaction`.
- A `tx_id` with an operation in flight (including `COMMIT` or `ROLLBACK`) rejects concurrent calls with `sql.Error.Busy`; once retired, calls fail with `sql.Error.Transaction`.
- If a `TxScope.In` call ends the transaction directly (returning `TxStatus.Idle`) or closes the connection, the `tx_id` is retired immediately so later calls fail with `sql.Error.Transaction` instead of autocommitting.
- `Db.run_batch` (both `Auto` and `In(tx_id)`, including `Batch.run_in` and inside `sql.InTx`) submits all operations in a single `pg.Conn.run_pipeline` round-trip behind one `Sync` and returns the first failure. Outside an explicit `BEGIN`, PostgreSQL runs a pipeline inside an implicit transaction block, so a mid-batch failure rolls back earlier operations in the same batch.

### Placeholders, Values, and Errors

- **Placeholders:** The adapter rewrites unquoted `?` (and numbered `?1`, `?2`, ...) into `$1`, `$2`, ... outside `'...'`, `E'...'`, `"..."`, `$tag$...$tag$`, `--`, and nested `/* ... */` spans. SQL with zero parameters, no `?`, or any existing unquoted positional `$N` placeholder is passed verbatim so builders (`Query`, `Update`) and PostgreSQL JSONB `?` / `?|` / `?&` operators stay untouched.
- **Parameter count:** `pkg/pg` caps bound parameters at `32_767` (signed 16-bit wire count, matching `sql.Dialect.Postgres.caps().max_bind_params`). Passing more than `32_767` parameters fails with `sql.Error.Usage`; use `sql.insert_many_chunked` or `sql.load_many_chunked` with at most `32_767` binds per chunk until `pkg/pg` widens to `u16`.
- **Values:** `Val.Text` binds with `pg.UNSPECIFIED` OID (so PostgreSQL infers `text`, `uuid`, `jsonb`, `numeric`, `timestamptz`, `date`, and enums). `Val.Bytes` binds as hex `bytea` (`pg.BYTEA`). `Val.Ext` is forwarded when `dialect == .Postgres` and rejected with `sql.Error.Usage` otherwise. On decode, text-format `BOOL` -> `Bool`, `INT2`/`INT4`/`INT8`/`OID` -> `Int`, `FLOAT4`/`FLOAT8` -> `Real`, `BYTEA` -> `Bytes`, and all other OIDs -> UTF-8-validated `Text` (binary non-`BYTEA` -> `Val.Ext`).
- **Errors & SQLSTATE:** PostgreSQL errors and SQLSTATEs map `23505` -> `UniqueViolation`, `23503` -> `ForeignKeyViolation`, `23502`/`23514`/`23*` -> `Constraint`, `40001`/`40P01`/`55P03`/`53300` -> `Busy`, `57014` -> `Timeout`, `42601` -> `Syntax { at }` (0-based), `08*`/`28*`/`57P01`–`57P03` -> `Connection`, `25*`/`40*` -> `Transaction`, `22*` -> `Decode`, and `42*`/`0A*` -> `Usage`. Because `sql.Error` is a `Copy` enum without a string payload, the pool also retains the most recent `pg.ServerError` (with exact SQLSTATE and diagnostic fields) via `Pg.last_server_error` / `Pool.last_server_error`, shared across callers of the pool (concurrent errors overwrite the stored snapshot). A failed rollback (`Db.rollback`) while the transaction is already in `TxStatus.Failed` (whether automatic `defer` cleanup or an explicit call) and a failed `sql.Db.run_savepoint` rollback (`SavepointOp.Rollback`, also used by `sql.InTx`'s package-private `in_tx_savepoint` hook) while in `TxStatus.Failed` do not overwrite the stored snapshot (preserving the primary server error). Raw `Db.run` SQL (including `ROLLBACK TO SAVEPOINT sp_1`), `RELEASE SAVEPOINT`, `SAVEPOINT`, and failed `Db.rollback` or savepoint rollbacks from an active (non-failed) transaction still update the stored snapshot.

## sql.sqlite

SQLite adapter implementing `sql.Db` over `pkg/bsqlite` (`namespace sql.sqlite`). The package holds no FFI bindings of its own and keeps `pkg/sql` free of storage dependencies.

### Layers

- `Open(path: str, options: OpenOptions)` — file-backed database with `PRAGMA journal_mode = WAL`, `PRAGMA synchronous = NORMAL`, and `PRAGMA foreign_keys = ON`. Pass trailing labeled arguments (`readers: 4`, `busy_ms: 2_000`, `stmt_cache: .Off`, `trusted: true`, `scratch: .Some(dir)`) or `.{}` for defaults (`readers = 0`, `busy_ms = 5000`, `stmt_cache = .Lru { cap: 64 }`, `trusted = false`, `scratch = .None`). `trusted: true` is strictly opt-in for caller-vouched local databases (skips the full-DB B-tree/freelist admission walk and enables trusted-gated secondary-index fast paths; never use on untrusted files). `scratch: .Some(dir)` passes a temporary spill directory directly to `open_writer` / `open_writer_trusted` without creating missing parent directories (`""` selects the DB parent; embedded NUL fails `sql.Error.Usage`). When `readers > 0`, opens read-only WAL reader connections, falling back to the writer outside Linux/macOS, when WAL mode is unavailable, or when the file cannot yet be opened as a reader.
- `Memory` — fresh isolated in-memory writer with `PRAGMA foreign_keys = ON`, `busy_ms = 5000`, and default statement caching (requires `std.sys.Clock`; no `std.sys.Fs` required).
- `MemoryWith(options: MemoryOptions)` — like `Memory` with optional `busy_ms`, `stmt_cache`, and initial `migrations` applied via `sql.migrate` before entering the scope (requires `std.sys.Clock`; no `std.sys.Fs` required).

Every layer provides both `sql.Db` and the SQLite-specific peer service `Sqlite` (`pragma_i64`, `pragma_str`, `pragma_exec`, `last_insert_rowid`, `changes`, `wal_checkpoint`, `wal_checkpoint_mode`), maintains a bounded per-connection LRU prepared-statement cache (configurable via `sql.StmtCache`, default `DEFAULT_STMT_CACHE_CAP = 64`, keyed by `(stmt_id, sql)`, bypassed on `stmt_id == 0` or `StmtCache.Off`; `Lru { cap: 0 }` fails with `sql.Error.Usage`), and drains/closes all cached statements and open connections on `provide` exit (rolling back any uncommitted active transaction best-effort).

### Usage

```blood show
@derive(sql.Row)
pub struct Item {
    pub id: i64,
    pub name: str,
}

provide { std.sys.Clock.Live, sql.sqlite.Memory } {
    sql.exec_script("CREATE TABLE items(id INTEGER PRIMARY KEY, name TEXT NOT NULL)")?
    let created = sql.returning_one<Item>(
        "INSERT INTO items(name) VALUES(?) RETURNING id, name",
        [sql.text("alpha")],
    )?
    let found = sql.query_one<Item>(
        "SELECT id, name FROM items WHERE id = ?",
        [sql.int(created.id)],
    )?
    assert found.name == "alpha"
}
```

### Transactions and Pooling

- One `Open`, `Memory`, or `MemoryWith` layer can be shared across scoped `fork` tasks within its `provide` scope (when its backing `std.sys.Clock` layer, plus `std.sys.Fs` for `Open`, carries only `Shareable + Portable` state and reaches no unshared externs). Even though `sql.Db` and `Sqlite` are not marked `shareable`, scoped `fork` checks the concrete layer's state instead (detached threads and shareable-service callbacks still require a `shareable service`), and the internal pool stores its shared mutable state in `std.sync.Mutex`, `std.sync.Channel`, and `std.sync.Atomic`. Prefer sharing one `Open` over opening one per task. Operations that acquire the sole writer (`Db.begin`, auto-commit `Exec`/`Returning` and write batches, `exec_script`, `pragma_*`, `wal_checkpoint*`, `last_insert_rowid`/`changes` outside the active transaction's job, and auto-commit reads when no WAL reader is live) serialize on it and wait up to `busy_ms` before failing with `sql.Error.Busy`. When WAL readers are open, `TxScope.Auto` `BatchKind.Query` calls and read-only batches share the reader channel with the same `busy_ms` wait, failing with `sql.Error.Busy` on timeout rather than falling back to the writer (fallback happens only when no reader is open or the reader channel is closed).
- `Db.begin` checks out the sole writer from a mutex-guarded FIFO writer slot with direct reservation handoff (pairing a `bsqlite.Database` with its `StmtCache`) with a bounded wait (`busy_ms`), preventing barging starvation and failing with `sql.Error.Busy` instead of deadlocking when the writer is held. Cancelling a waiting task's scope ends the parked checkout with `sql.Error.Connection` (or `sql.Error.Transaction` if poisoned) rather than waiting `busy_ms`.
- Transaction IDs are monotonic and non-zero (`1..=u64.MAX`) and never reused; once exhausted, `Db.begin` fails with `sql.Error.Transaction`.
- Nested transactions inside an active `sql.tx` or `sql.tx_write` **must** use `provide { sql.InTx(tx.id()) }` (savepoints), not a second `Db.begin` or top-level `sql.exec`.
- `Sqlite.last_insert_rowid()` and `Sqlite.changes()` read from the active transaction's writer connection when called from the job that opened it, and acquire the writer connection otherwise (respecting `busy_ms`). On legacy 256-byte TLS hosts where `std.tasks.job_id()` returns `0`, in-transaction calls fall back to writer checkout and fail with `sql.Error.Busy`.
- `TxMode.Deferred` and `TxMode.ReadOnly` run `BEGIN DEFERRED`; `TxMode.Immediate` runs `BEGIN IMMEDIATE`; `TxMode.Exclusive` runs `BEGIN EXCLUSIVE`.
- `Db.begin_with_foreign_keys` probes `PRAGMA foreign_keys`, toggles it when it differs, and runs `BEGIN IMMEDIATE` under one writer lease, restoring the prior mode before releasing the writer on every exit path (replacing a file-backed writer configured to the prior mode, or poisoning the pool, on poison or restore failure; see `sql.Db.begin_with_foreign_keys`).
- On `Open` with `readers > 0`, `TxScope.Auto` `BatchKind.Query` calls (and read-only batches) read from the reader pool when available; use `Exec`, `Returning`, or `sql.tx` (`TxScope.In`) for writes and read-your-writes inside a transaction.
- If `Db.commit` fails while the SQLite transaction remains open, the transaction stays registered so the caller's `Db.rollback` can clean it up. If a `TxScope.In` call ends the SQLite transaction (e.g. `INSERT OR ROLLBACK` or explicit `COMMIT`/`ROLLBACK`), the `tx_id` is retired immediately and the writer is returned so later calls fail with `sql.Error.Transaction` instead of autocommitting. When that happens mid-batch inside a single `run_batch`, trailing operations are skipped and the whole call fails with `sql.Error.Transaction` (discarding per-op outputs) even when earlier operations already committed.
- Poisoning is detected directly from `bsqlite.Database.is_poisoned()` (so non-poisoning faults such as `ResourceLimit` keep the connection and in-memory data intact). A poisoned file-backed connection (writer or reader) is closed and replaced with a fresh handle, retrying transient `Busy` up to a fresh `busy_ms` budget (`0` and Wasm make a single attempt without timed retries); if replacement fails (or on an in-memory database), the pool fails closed with `sql.Error.Transaction` (or drops the reader slot).
- Only writers configure `journal_mode`, `synchronous`, and `foreign_keys`; read-only WAL readers only apply `busy_ms` (clamped to `0..2^31-1` ms for SQLite, saturated in nanoseconds for pool checkout). `Open` shares one `busy_ms` wait budget across opening and configuring the writer and any initial WAL readers when contending with `Busy` (`0` and Wasm make a single attempt without timed retries), and leaves `busy_ms` applied on the returned connections. Cancellation is cooperative via `busy_ms` rather than preempting an in-flight statement.
- Non-transaction `run` (`TxScope.Auto`), `run_batch`, and `exec_script` calls that leave an uncommitted transaction open are rolled back before returning the connection and fail with `sql.Error.Transaction`.

### Conversions and Errors

- `BatchKind.Query` and `BatchKind.Returning` (both `Auto` and `In`) step `bsqlite.Statement` directly into `sql.Rows` without an intermediate `bsqlite.RowSet`, cancelling any pending draining `RETURNING` write boundary via `Statement.cancel` on failure (such as a mid-drain UTF-8 `Decode` error).
- `sql.Val.Bool` binds as `1` / `0` (`INTEGER`); SQLite `TEXT` is validated as UTF-8 on read (failing `sql.Error.Decode` on invalid UTF-8).
- Passing more than `32_766` bound parameters (matching `sql.Dialect.Sqlite.caps().max_bind_params`) fails with `sql.Error.Usage` in both uncached and cached statement execution.
- `bsqlite.Error.NotFound` (missing tables, columns, and other schema objects) maps to `sql.Error.Usage`, matching `sql.pg`; `sql.Error.NotFound` is reserved for zero-row results.
- `Db.dialect()` returns `sql.Dialect.Sqlite`.
- **Clock:** `Open`, `Memory`, and `MemoryWith` require `std.sys.Clock` (auto-wired to `std.sys.Clock.Live` in eligible `main` entry points; provide `std.sys.Clock` explicitly in `test` blocks and non-`main` code, or declare `needs { std.sys.Clock }`) and stamp each connection's UTC wall clock from `std.sys.Clock.wall()` before each `run` statement, each operation in `run_batch`, `exec_script` (once on entry), `commit`, and writer pragma query. Provide `std.sys.Clock.Fixed` or `std.sys.Clock.Test` in tests for deterministic timestamps. `'localtime'` and `'utc'` modifiers remain at UTC offset 0 (matching `bsqlite`'s real-clock mode).

## API

Generated with `blood map` and `blood show` from blood 0.0.26. Parameters borrow unless the signature says `mut` or `move`.

<div class="ref-start"></div>

## Traits

<div class="ref-item" id="sql-Column"><a class="ref-name" href="#sql-Column">sql.Column</a><a class="ref-of" href="#of-sql-Column">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/query.blood#L121" target="_blank" rel="noopener" title="sql.Column on GitHub">pkg/sql/query.blood ↗</a></div>

```blood sig
pub trait sql.Column
```

Pure SQL column reference accepted in the column position of clause helpers (`eq`, `ne`, `lt`,
`le`, `gt`, `ge`, `like`, `is_null`, `is_not_null`, `assign`, `in_list`, `not_in_list`,
`order`, `asc`, and `desc`).

Implemented only for `Query` (such as `sql.ident`, `sql.frag`, or `Col.of`) and `Col<T>` — not
for scalar `ToVal` types such as `str` or `i64` — so passing a bare string like
`sql.eq("status", x)` is rejected at compile time instead of compiling to `? = ?`.
Validation failures are recorded on `b` via `QueryBuilder.push_ident`, `QueryBuilder.push_query`,
or `QueryBuilder.record_error`.

<div class="ref-members" id="of-sql-Column">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="sql-Column-write_col" data-of="sql.Column"><a class="ref-name" href="#sql-Column-write_col">sql.Column.write_col</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/query.blood#L122" target="_blank" rel="noopener" title="sql.Column.write_col on GitHub">pkg/sql/query.blood ↗</a></div>

```blood sig
fn sql.Column.write_col(x: Self, mut b: QueryBuilder) from {}
```

</div>

<div class="ref-item" id="sql-FromVal"><a class="ref-name" href="#sql-FromVal">sql.FromVal</a><a class="ref-of" href="#of-sql-FromVal">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/value.blood#L117" target="_blank" rel="noopener" title="sql.FromVal on GitHub">pkg/sql/value.blood ↗</a></div>

```blood sig
pub trait sql.FromVal
```

Pure single-cell decoder from a `Val`.

<div class="ref-members" id="of-sql-FromVal">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="sql-FromVal-from_val" data-of="sql.FromVal"><a class="ref-name" href="#sql-FromVal-from_val">sql.FromVal.from_val</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/value.blood#L118" target="_blank" rel="noopener" title="sql.FromVal.from_val on GitHub">pkg/sql/value.blood ↗</a></div>

```blood sig
fn sql.FromVal.from_val(v: Val) -> Self from {} fails { Error }
```

</div>

<div class="ref-item" id="sql-Param"><a class="ref-name" href="#sql-Param">sql.Param</a><a class="ref-of" href="#of-sql-Param">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/query.blood#L108" target="_blank" rel="noopener" title="sql.Param on GitHub">pkg/sql/query.blood ↗</a></div>

```blood sig
pub trait sql.Param
```

Pure value or fragment accepted by `QueryBuilder.val` (the interpolation holes of `sql"..."`).

Encoding or validation failures are recorded on `b` via `QueryBuilder.push_to_val` or
`QueryBuilder.record_error` and surfaced when the finished `Query` is built or executed.

Implemented for all built-in `ToVal` types (`bool`, `i8`–`i64`, `u8`–`u64`, `f32`, `f64`,
`str`, `Vec<u8>` as a single BLOB, `Val`), `Option<T: ToVal>`, and `Query` (for splicing
nested fragments, `frag`, `unsafe_raw`, `ident`, `list`, and `bind`). Because Blood forbids blanket
`impl<T: ToVal> Param for T`, custom `ToVal` types can either implement `Param` in one
line delegating to `b.push_to_val(x)` or pass `sql.bind(x)`. For borrowed `view str` slices,
pass `slice.to_owned()` (matching `ToVal` and `sql.text`).

<div class="ref-members" id="of-sql-Param">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="sql-Param-write_sql" data-of="sql.Param"><a class="ref-name" href="#sql-Param-write_sql">sql.Param.write_sql</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/query.blood#L109" target="_blank" rel="noopener" title="sql.Param.write_sql on GitHub">pkg/sql/query.blood ↗</a></div>

```blood sig
fn sql.Param.write_sql(x: Self, mut b: QueryBuilder) from {}
```

</div>

<div class="ref-item" id="sql-Params"><a class="ref-name" href="#sql-Params">sql.Params</a><a class="ref-of" href="#of-sql-Params">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/params.blood#L62" target="_blank" rel="noopener" title="sql.Params on GitHub">pkg/sql/params.blood ↗</a></div>

```blood sig
pub trait sql.Params
```

Named parameter struct encoder derived via `@derive(sql.Params)`.
Deriving `sql.Params` also emits `{T}.Slots` and `fn {T}.slots() -> {T}.Slots`.

<div class="ref-members" id="of-sql-Params">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="sql-Params-encode_params" data-of="sql.Params"><a class="ref-name" href="#sql-Params-encode_params">sql.Params.encode_params</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/params.blood#L64" target="_blank" rel="noopener" title="sql.Params.encode_params on GitHub">pkg/sql/params.blood ↗</a></div>

```blood sig
fn sql.Params.encode_params(p: Self) -> std.Vec<Val> from {} fails { Error }
```

<div class="ref-item" id="sql-Params-param_count" data-of="sql.Params"><a class="ref-name" href="#sql-Params-param_count">sql.Params.param_count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/params.blood#L63" target="_blank" rel="noopener" title="sql.Params.param_count on GitHub">pkg/sql/params.blood ↗</a></div>

```blood sig
fn sql.Params.param_count() -> u64 from {}
```

</div>

<div class="ref-item" id="sql-Patch"><a class="ref-name" href="#sql-Patch">sql.Patch</a><a class="ref-of" href="#of-sql-Patch">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/patch.blood#L177" target="_blank" rel="noopener" title="sql.Patch on GitHub">pkg/sql/patch.blood ↗</a></div>

```blood sig
pub trait sql.Patch
```

Pure partial-update emitter derived via `@derive(sql.Patch)` over `std.FieldPatch<T>` and
`sql.FieldPatch<T>` fields. `.Unchanged` skips a column, `.Default` (on `sql.FieldPatch<T>`)
emits `DEFAULT` with no bind slot (rejected with `Error.Usage` on dialects where
`!caps.has_set_default`, such as SQLite), and `.Set(v)` binds `ToVal.to_val(v)`. Non-`Option<T>`
fields default to `not_null: true` and reject `.Clear` (and any `.Set` encoding to `Val.Null`)
with `Error.Constraint` unless opted out with `@sql.Patch(not_null: false)`. `Option<T>`
fields (and fields with `@sql.Patch(not_null: false)`) emit `NULL` with no bind slot for
`.Clear` (and `.Set(.None)` on `Option<T>`).

<div class="ref-members" id="of-sql-Patch">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="sql-Patch-apply" data-of="sql.Patch"><a class="ref-name" href="#sql-Patch-apply">sql.Patch.apply</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/patch.blood#L178" target="_blank" rel="noopener" title="sql.Patch.apply on GitHub">pkg/sql/patch.blood ↗</a></div>

```blood sig
fn sql.Patch.apply(patch: Self, mut up: Update) fails { Error }
```

</div>

<div class="ref-item" id="sql-PatchField"><a class="ref-name" href="#sql-PatchField">sql.PatchField</a><a class="ref-of" href="#of-sql-PatchField">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/patch.blood#L150" target="_blank" rel="noopener" title="sql.PatchField on GitHub">pkg/sql/patch.blood ↗</a></div>

```blood sig
pub trait sql.PatchField
```

Single-column patch value accepted by `Update.set_patch` and `sql.internal.apply_patch_field`.
Implemented for `std.FieldPatch<T>` (3-state) and `sql.FieldPatch<T>` (4-state with `.Default`).

<div class="ref-members" id="of-sql-PatchField">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="sql-PatchField-apply_field" data-of="sql.PatchField"><a class="ref-name" href="#sql-PatchField-apply_field">sql.PatchField.apply_field</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/patch.blood#L151" target="_blank" rel="noopener" title="sql.PatchField.apply_field on GitHub">pkg/sql/patch.blood ↗</a></div>

```blood sig
fn sql.PatchField.apply_field(p: Self, mut up: Update, col: str, not_null: bool) fails { Error }
```

</div>

<div class="ref-item" id="sql-Row"><a class="ref-name" href="#sql-Row">sql.Row</a><a class="ref-of" href="#of-sql-Row">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/row.blood#L14" target="_blank" rel="noopener" title="sql.Row on GitHub">pkg/sql/row.blood ↗</a></div>

```blood sig
pub trait sql.Row
```

Pure row decoder derived via `@derive(sql.Row)`.
`columns` returns the requested SQL column names in `from_indexed` map order;
`from_indexed` decodes one `Record` using the pre-resolved column-index table.

<div class="ref-members" id="of-sql-Row">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="sql-Row-columns" data-of="sql.Row"><a class="ref-name" href="#sql-Row-columns">sql.Row.columns</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/row.blood#L15" target="_blank" rel="noopener" title="sql.Row.columns on GitHub">pkg/sql/row.blood ↗</a></div>

```blood sig
fn sql.Row.columns() -> std.Vec<str>
```

<div class="ref-item" id="sql-Row-from_indexed" data-of="sql.Row"><a class="ref-name" href="#sql-Row-from_indexed">sql.Row.from_indexed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/row.blood#L16" target="_blank" rel="noopener" title="sql.Row.from_indexed on GitHub">pkg/sql/row.blood ↗</a></div>

```blood sig
fn sql.Row.from_indexed(r: Record, map: [u32]) -> Self from {} fails { Error }
```

</div>

<div class="ref-item" id="sql-Table"><a class="ref-name" href="#sql-Table">sql.Table</a><a class="ref-of" href="#of-sql-Table">7 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/table.blood#L439" target="_blank" rel="noopener" title="sql.Table on GitHub">pkg/sql/table.blood ↗</a></div>

```blood sig
pub trait sql.Table
```

Table schema trait derived via `@derive(sql.Table)`.
Deriving `sql.Table` also emits `{T}.Cols`, schema/DDL helpers, single-table CRUD helpers
(`find`, `insert`, `update`, `delete`), and `impl sql.Row for {T}`.

<div class="ref-members" id="of-sql-Table">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="sql-Table-cols" data-of="sql.Table"><a class="ref-name" href="#sql-Table-cols">sql.Table.cols</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/table.blood#L443" target="_blank" rel="noopener" title="sql.Table.cols on GitHub">pkg/sql/table.blood ↗</a></div>

```blood sig
fn sql.Table.cols() -> Query from {}
```

<div class="ref-item" id="sql-Table-cols_as" data-of="sql.Table"><a class="ref-name" href="#sql-Table-cols_as">sql.Table.cols_as</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/table.blood#L444" target="_blank" rel="noopener" title="sql.Table.cols_as on GitHub">pkg/sql/table.blood ↗</a></div>

```blood sig
fn sql.Table.cols_as(alias: str) -> Query from {}
```

<div class="ref-item" id="sql-Table-column_defs" data-of="sql.Table"><a class="ref-name" href="#sql-Table-column_defs">sql.Table.column_defs</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/table.blood#L445" target="_blank" rel="noopener" title="sql.Table.column_defs on GitHub">pkg/sql/table.blood ↗</a></div>

```blood sig
fn sql.Table.column_defs() -> std.Vec<ColumnDef> from {}
```

<div class="ref-item" id="sql-Table-create_table_sql" data-of="sql.Table"><a class="ref-name" href="#sql-Table-create_table_sql">sql.Table.create_table_sql</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/table.blood#L446" target="_blank" rel="noopener" title="sql.Table.create_table_sql on GitHub">pkg/sql/table.blood ↗</a></div>

```blood sig
fn sql.Table.create_table_sql(dialect: Dialect) -> str from {}
```

<div class="ref-item" id="sql-Table-pk_column" data-of="sql.Table"><a class="ref-name" href="#sql-Table-pk_column">sql.Table.pk_column</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/table.blood#L441" target="_blank" rel="noopener" title="sql.Table.pk_column on GitHub">pkg/sql/table.blood ↗</a></div>

```blood sig
fn sql.Table.pk_column() -> str from {}
```

<div class="ref-item" id="sql-Table-table" data-of="sql.Table"><a class="ref-name" href="#sql-Table-table">sql.Table.table</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/table.blood#L442" target="_blank" rel="noopener" title="sql.Table.table on GitHub">pkg/sql/table.blood ↗</a></div>

```blood sig
fn sql.Table.table() -> Query from {}
```

<div class="ref-item" id="sql-Table-table_name" data-of="sql.Table"><a class="ref-name" href="#sql-Table-table_name">sql.Table.table_name</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/table.blood#L440" target="_blank" rel="noopener" title="sql.Table.table_name on GitHub">pkg/sql/table.blood ↗</a></div>

```blood sig
fn sql.Table.table_name() -> str from {}
```

</div>

<div class="ref-item" id="sql-ToVal"><a class="ref-name" href="#sql-ToVal">sql.ToVal</a><a class="ref-of" href="#of-sql-ToVal">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/patch.blood#L9" target="_blank" rel="noopener" title="sql.ToVal on GitHub">pkg/sql/patch.blood ↗</a></div>

```blood sig
pub trait sql.ToVal
```

Pure single-cell encoder into a `Val`.
Rejects values outside `Val`'s signed 64-bit integer range (such as `u64 > std.i64.MAX`) with
`Error.Usage`.

<div class="ref-members" id="of-sql-ToVal">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="sql-ToVal-to_val" data-of="sql.ToVal"><a class="ref-name" href="#sql-ToVal-to_val">sql.ToVal.to_val</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/patch.blood#L10" target="_blank" rel="noopener" title="sql.ToVal.to_val on GitHub">pkg/sql/patch.blood ↗</a></div>

```blood sig
fn sql.ToVal.to_val(v: Self) -> Val from {} fails { Error }
```

</div>


## Structs

<div class="ref-item" id="sql-Batch"><a class="ref-name" href="#sql-Batch">sql.Batch</a><a class="ref-of" href="#of-sql-Batch">13 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/batch.blood#L76" target="_blank" rel="noopener" title="sql.Batch on GitHub">pkg/sql/batch.blood ↗</a></div>

```blood sig
pub linear struct sql.Batch
```

Must-consume accumulator for heterogeneous `Query` operations executed via `Db.run_batch`.

Being `linear`, a `Batch` cannot be silently dropped without either submitting it via
`Batch.run` or abandoning it via `Batch.discard`. Each queued operation returns a typed slot
stamped with a process-unique batch ID so slots cannot be read against another batch's
`BatchResults`. Deferred errors on queued `Query` values are recorded first-error-wins and
returned by `Batch.run` before calling `Db`.

<div class="ref-members" id="of-sql-Batch">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="sql-Batch-discard" data-of="sql.Batch"><a class="ref-name" href="#sql-Batch-discard">sql.Batch.discard</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/batch.blood#L270" target="_blank" rel="noopener" title="sql.Batch.discard on GitHub">pkg/sql/batch.blood ↗</a></div>

```blood sig
pub fn sql.Batch.discard(move b: Batch)
```

Consume and abandon `b` without executing any queued operations or calling `Db`.

<div class="ref-item" id="sql-Batch-exec" data-of="sql.Batch"><a class="ref-name" href="#sql-Batch-exec">sql.Batch.exec</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/batch.blood#L166" target="_blank" rel="noopener" title="sql.Batch.exec on GitHub">pkg/sql/batch.blood ↗</a></div>

```blood sig
pub fn sql.Batch.exec(mut b: Batch, q: Query) -> ExecSlot
```

Queue a non-query statement (`BatchKind.Exec`) and return its typed `ExecSlot`.

<div class="ref-item" id="sql-Batch-is_empty" data-of="sql.Batch"><a class="ref-name" href="#sql-Batch-is_empty">sql.Batch.is_empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/batch.blood#L147" target="_blank" rel="noopener" title="sql.Batch.is_empty on GitHub">pkg/sql/batch.blood ↗</a></div>

```blood sig
pub fn sql.Batch.is_empty(b: Batch) -> bool
```

Whether zero operations have been queued on `b`.

<div class="ref-item" id="sql-Batch-len" data-of="sql.Batch"><a class="ref-name" href="#sql-Batch-len">sql.Batch.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/batch.blood#L143" target="_blank" rel="noopener" title="sql.Batch.len on GitHub">pkg/sql/batch.blood ↗</a></div>

```blood sig
pub fn sql.Batch.len(b: Batch) -> u64
```

Number of operations queued on `b`.

<div class="ref-item" id="sql-Batch-query_all" data-of="sql.Batch"><a class="ref-name" href="#sql-Batch-query_all">sql.Batch.query_all</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/batch.blood#L173" target="_blank" rel="noopener" title="sql.Batch.query_all on GitHub">pkg/sql/batch.blood ↗</a></div>

```blood sig
pub fn sql.Batch.query_all<T: Row>(mut b: Batch, q: Query) -> RowsSlot<T>
```

Queue a query (`BatchKind.Query`) whose rows will be decoded into `Vec<T>`.

<div class="ref-item" id="sql-Batch-query_one" data-of="sql.Batch"><a class="ref-name" href="#sql-Batch-query_one">sql.Batch.query_one</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/batch.blood#L187" target="_blank" rel="noopener" title="sql.Batch.query_one on GitHub">pkg/sql/batch.blood ↗</a></div>

```blood sig
pub fn sql.Batch.query_one<T: Row>(mut b: Batch, q: Query) -> OneSlot<T>
```

Queue a query (`BatchKind.Query`) expecting exactly one row decoded into `T`.

<div class="ref-item" id="sql-Batch-query_opt" data-of="sql.Batch"><a class="ref-name" href="#sql-Batch-query_opt">sql.Batch.query_opt</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/batch.blood#L180" target="_blank" rel="noopener" title="sql.Batch.query_opt on GitHub">pkg/sql/batch.blood ↗</a></div>

```blood sig
pub fn sql.Batch.query_opt<T: Row>(mut b: Batch, q: Query) -> OptSlot<T>
```

Queue a query (`BatchKind.Query`) expecting zero or one row decoded into `Option<T>`.

<div class="ref-item" id="sql-Batch-returning_all" data-of="sql.Batch"><a class="ref-name" href="#sql-Batch-returning_all">sql.Batch.returning_all</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/batch.blood#L213" target="_blank" rel="noopener" title="sql.Batch.returning_all on GitHub">pkg/sql/batch.blood ↗</a></div>

```blood sig
pub fn sql.Batch.returning_all<T: Row>(mut b: Batch, q: Query) -> RowsSlot<T>
```

Queue a DML statement with `RETURNING` (`BatchKind.Returning`) whose rows will be decoded into
`Vec<T>`. Rejected with `Error.Usage` by `Batch.run` when `!Db.dialect().caps().has_returning`.

<div class="ref-item" id="sql-Batch-returning_one" data-of="sql.Batch"><a class="ref-name" href="#sql-Batch-returning_one">sql.Batch.returning_one</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/batch.blood#L196" target="_blank" rel="noopener" title="sql.Batch.returning_one on GitHub">pkg/sql/batch.blood ↗</a></div>

```blood sig
pub fn sql.Batch.returning_one<T: Row>(mut b: Batch, q: Query) -> OneSlot<T>
```

Queue a DML statement with `RETURNING` (`BatchKind.Returning`) expecting exactly one row
decoded into `T`. `Batch.run` fails with `Error.Usage` before calling `Db.run_batch` when
`!Db.dialect().caps().has_returning` (such as `Dialect.Mysql`).

<div class="ref-item" id="sql-Batch-returning_opt" data-of="sql.Batch"><a class="ref-name" href="#sql-Batch-returning_opt">sql.Batch.returning_opt</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/batch.blood#L205" target="_blank" rel="noopener" title="sql.Batch.returning_opt on GitHub">pkg/sql/batch.blood ↗</a></div>

```blood sig
pub fn sql.Batch.returning_opt<T: Row>(mut b: Batch, q: Query) -> OptSlot<T>
```

Queue a DML statement with `RETURNING` (`BatchKind.Returning`) expecting zero or one row
decoded into `Option<T>`. Rejected with `Error.Usage` by `Batch.run` when
`!Db.dialect().caps().has_returning`.

<div class="ref-item" id="sql-Batch-run" data-of="sql.Batch"><a class="ref-name" href="#sql-Batch-run">sql.Batch.run</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/batch.blood#L258" target="_blank" rel="noopener" title="sql.Batch.run on GitHub">pkg/sql/batch.blood ↗</a></div>

```blood sig
pub fn sql.Batch.run(move b: Batch) -> BatchResults needs { Db } fails { Error }
```

Consume `b`, build every queued `Query` for `Db.dialect()`, and submit them in a single
`Db.run_batch(TxScope.Auto, ...)` call, forwarding each query's effective `stmt_id` (`0` for
`PrepareMode.Never` or `PrepareMode.Auto` on dynamic-shape queries; deterministic non-zero
wyhash digest otherwise).

- If any queued `Query` held a deferred error, fails with the first exact `Error` without
  calling `Db`.
- If `b` is empty, still calls `Db.run_batch(TxScope.Auto, [])` so a poisoned `InTx` or pool
  still fails with `Error.Transaction`.
- If `b` contains any `returning_*` operation and `!Db.dialect().caps().has_returning`, fails
  with `Error.Usage` before calling `Db.run_batch`.
- Fails with `Error.Internal` if `Db.run_batch` returns a different number of `BatchOut`
  entries than queued operations.

<div class="ref-item" id="sql-Batch-run_in" data-of="sql.Batch"><a class="ref-name" href="#sql-Batch-run_in">sql.Batch.run_in</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/batch.blood#L264" target="_blank" rel="noopener" title="sql.Batch.run_in on GitHub">pkg/sql/batch.blood ↗</a></div>

```blood sig
pub fn sql.Batch.run_in(move b: Batch, tx: Tx) -> BatchResults needs { Db } fails { Error }
```

Like `Batch.run`, executing `b` inside the active transaction `tx` via
`Db.run_batch(TxScope.In(tx.id()), ...)`.

<div class="ref-item" id="sql-Batch-with_capacity" data-of="sql.Batch"><a class="ref-name" href="#sql-Batch-with_capacity">sql.Batch.with_capacity</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/batch.blood#L130" target="_blank" rel="noopener" title="sql.Batch.with_capacity on GitHub">pkg/sql/batch.blood ↗</a></div>

```blood sig
pub fn sql.Batch.with_capacity(cap: u64) -> Batch
```

Start a new empty linear `Batch` with upfront capacity reserved for up to `cap` operations
(clamped to 4,096; the batch still grows as needed).

</div>

<div class="ref-item" id="sql-BatchOp"><a class="ref-name" href="#sql-BatchOp">sql.BatchOp</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/db.blood#L66" target="_blank" rel="noopener" title="sql.BatchOp on GitHub">pkg/sql/db.blood ↗</a></div>

```blood sig
pub struct sql.BatchOp { kind: BatchKind, sql: str, params: std.Vec<Val>, stmt_id: u64 }
```

One parameterized statement executed as part of `Db.run_batch`.
`stmt_id == 0` requests uncached/unnamed execution; a non-zero `stmt_id` opts into the backend
connection's prepared-statement cache when permitted by its `StmtCache` policy.

<div class="ref-item" id="sql-BatchResults"><a class="ref-name" href="#sql-BatchResults">sql.BatchResults</a><a class="ref-of" href="#of-sql-BatchResults">6 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/batch.blood#L85" target="_blank" rel="noopener" title="sql.BatchResults on GitHub">pkg/sql/batch.blood ↗</a></div>

```blood sig
pub struct sql.BatchResults
```

Owned outputs returned by `Batch.run`, keyed by the typed slots produced by the same `Batch`.

<div class="ref-members" id="of-sql-BatchResults">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="sql-BatchResults-exec" data-of="sql.BatchResults"><a class="ref-name" href="#sql-BatchResults-exec">sql.BatchResults.exec</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/batch.blood#L290" target="_blank" rel="noopener" title="sql.BatchResults.exec on GitHub">pkg/sql/batch.blood ↗</a></div>

```blood sig
pub fn sql.BatchResults.exec(r: BatchResults, slot: ExecSlot) -> i64 fails { Error }
```

Read the affected row count recorded for `slot`.
Fails with `Error.Usage` if `slot` came from another batch, is out of bounds, or points to
a non-`Exec` `BatchOut`.

<div class="ref-item" id="sql-BatchResults-is_empty" data-of="sql.BatchResults"><a class="ref-name" href="#sql-BatchResults-is_empty">sql.BatchResults.is_empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/batch.blood#L280" target="_blank" rel="noopener" title="sql.BatchResults.is_empty on GitHub">pkg/sql/batch.blood ↗</a></div>

```blood sig
pub fn sql.BatchResults.is_empty(r: BatchResults) -> bool
```

Whether `r` contains zero operation outputs.

<div class="ref-item" id="sql-BatchResults-len" data-of="sql.BatchResults"><a class="ref-name" href="#sql-BatchResults-len">sql.BatchResults.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/batch.blood#L276" target="_blank" rel="noopener" title="sql.BatchResults.len on GitHub">pkg/sql/batch.blood ↗</a></div>

```blood sig
pub fn sql.BatchResults.len(r: BatchResults) -> u64
```

Number of operation outputs stored in `r`.

<div class="ref-item" id="sql-BatchResults-one" data-of="sql.BatchResults"><a class="ref-name" href="#sql-BatchResults-one">sql.BatchResults.one</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/batch.blood#L325" target="_blank" rel="noopener" title="sql.BatchResults.one on GitHub">pkg/sql/batch.blood ↗</a></div>

```blood sig
pub fn sql.BatchResults.one<T: Row>(r: BatchResults, slot: OneSlot<T>) -> T fails { Error }
```

Decode the single row recorded for `slot` into `T`.
Fails with `Error.NotFound` on 0 rows, `Error.Decode` on >1 row or decode failure, and
`Error.Usage` if `slot` came from another batch, is out of bounds, or points to a
non-`Rows` `BatchOut`.

<div class="ref-item" id="sql-BatchResults-opt" data-of="sql.BatchResults"><a class="ref-name" href="#sql-BatchResults-opt">sql.BatchResults.opt</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/batch.blood#L313" target="_blank" rel="noopener" title="sql.BatchResults.opt on GitHub">pkg/sql/batch.blood ↗</a></div>

```blood sig
pub fn sql.BatchResults.opt<T: Row>(r: BatchResults, slot: OptSlot<T>) -> Option<T> fails { Error }
```

Decode at most one row recorded for `slot` into `Option<T>`.
Returns `None` on 0 rows, fails with `Error.Decode` on >1 row or decode failure, and fails
with `Error.Usage` if `slot` came from another batch, is out of bounds, or points to a
non-`Rows` `BatchOut`.

<div class="ref-item" id="sql-BatchResults-rows" data-of="sql.BatchResults"><a class="ref-name" href="#sql-BatchResults-rows">sql.BatchResults.rows</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/batch.blood#L301" target="_blank" rel="noopener" title="sql.BatchResults.rows on GitHub">pkg/sql/batch.blood ↗</a></div>

```blood sig
pub fn sql.BatchResults.rows<T: Row>(r: BatchResults, slot: RowsSlot<T>) -> Vec<T> fails { Error }
```

Decode every row recorded for `slot` into `Vec<T>`.
Fails with `Error.Usage` if `slot` came from another batch, is out of bounds, or points to
a non-`Rows` `BatchOut`, and with `Error.Decode` on column or value decode failure.

</div>

<div class="ref-item" id="sql-Col"><a class="ref-name" href="#sql-Col">sql.Col</a><a class="ref-of" href="#of-sql-Col">4 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/table.blood#L21" target="_blank" rel="noopener" title="sql.Col on GitHub">pkg/sql/table.blood ↗</a></div>

```blood sig
pub struct sql.Col<T>
```

Typed SQL column handle carrying its table name and column name.
The phantom type parameter `T` preserves the originating Blood field type without storing a `T`.

<div class="ref-members" id="of-sql-Col">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="sql-Col-name" data-of="sql.Col"><a class="ref-name" href="#sql-Col-name">sql.Col.name</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/table.blood#L49" target="_blank" rel="noopener" title="sql.Col.name on GitHub">pkg/sql/table.blood ↗</a></div>

```blood sig
pub fn sql.Col.name<T>(c: Col<T>) -> str from {}
```

Unquoted SQL column name for `c`.

<div class="ref-item" id="sql-Col-new" data-of="sql.Col"><a class="ref-name" href="#sql-Col-new">sql.Col.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/table.blood#L28" target="_blank" rel="noopener" title="sql.Col.new on GitHub">pkg/sql/table.blood ↗</a></div>

```blood sig
pub fn sql.Col.new<T>(table: str, name: str) -> Col<T> fails { Error }
```

Construct a typed `Col<T>` after validating both `table` and `name` via `validate_ident`.
Fails with `Error.Usage` if either identifier is invalid.

<div class="ref-item" id="sql-Col-of" data-of="sql.Col"><a class="ref-name" href="#sql-Col-of">sql.Col.of</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/table.blood#L64" target="_blank" rel="noopener" title="sql.Col.of on GitHub">pkg/sql/table.blood ↗</a></div>

```blood sig
pub fn sql.Col.of<T>(c: Col<T>, alias: str) -> Query from {}
```

Emit a validated, alias-qualified column fragment whose identifier quotes are deferred to
`Query.build` (`` `alias`.`name` `` on `Dialect.Mysql`, `"alias"."name"` elsewhere).
Keeps static shape for automatic prepared-statement caching; pass a fixed literal alias rather
than unbounded runtime strings.
Records `Error.Usage` on the returned `Query` if `alias` or `c.name` fails `validate_ident`.

<div class="ref-item" id="sql-Col-table" data-of="sql.Col"><a class="ref-name" href="#sql-Col-table">sql.Col.table</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/table.blood#L55" target="_blank" rel="noopener" title="sql.Col.table on GitHub">pkg/sql/table.blood ↗</a></div>

```blood sig
pub fn sql.Col.table<T>(c: Col<T>) -> str from {}
```

Unquoted SQL table name for `c`.

</div>

<div class="ref-item" id="sql-ColumnDef"><a class="ref-name" href="#sql-ColumnDef">sql.ColumnDef</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/table.blood#L177" target="_blank" rel="noopener" title="sql.ColumnDef on GitHub">pkg/sql/table.blood ↗</a></div>

```blood sig
pub struct sql.ColumnDef { name: str, sql_type: str, nullable: bool, primary_key: bool, unique: bool, default_expr: std.Option<str> }
```

Typed SQL column descriptor emitted by `T.column_defs()`.

`sql_type` holds the explicit `@sql.Table(sql_type: "...")` override when provided, or the
canonical dialect-neutral SQL type inferred from the Blood field type (`INTEGER`, `BIGINT`,
`REAL`, `DOUBLE PRECISION`, `BOOLEAN`, `TEXT`, `BLOB`; custom `FromVal`/`ToVal` types default
to `TEXT`). Use `T.create_table_sql(dialect)` for dialect-specific DDL emission.

<div class="ref-item" id="sql-DialectCaps"><a class="ref-name" href="#sql-DialectCaps">sql.DialectCaps</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/error.blood#L15" target="_blank" rel="noopener" title="sql.DialectCaps on GitHub">pkg/sql/error.blood ↗</a></div>

```blood sig
pub struct sql.DialectCaps { dialect: Dialect, dollar_params: bool, quote_byte: u8, max_bind_params: u64, has_returning: bool, has_any_array: bool, has_on_conflict: bool, nulls_first_on_asc: bool, has_set_default: bool }
```

Static capability flags and syntax defaults for a SQL dialect.

<div class="ref-item" id="sql-ExecSlot"><a class="ref-name" href="#sql-ExecSlot">sql.ExecSlot</a><a class="ref-of" href="#of-sql-ExecSlot">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/batch.blood#L21" target="_blank" rel="noopener" title="sql.ExecSlot on GitHub">pkg/sql/batch.blood ↗</a></div>

```blood sig
pub struct sql.ExecSlot
```

Typed handle for an `exec` operation queued on a specific `Batch`.
Decode via `BatchResults.exec`.

<div class="ref-members" id="of-sql-ExecSlot">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="sql-ExecSlot-index" data-of="sql.ExecSlot"><a class="ref-name" href="#sql-ExecSlot-index">sql.ExecSlot.index</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/batch.blood#L28" target="_blank" rel="noopener" title="sql.ExecSlot.index on GitHub">pkg/sql/batch.blood ↗</a></div>

```blood sig
pub fn sql.ExecSlot.index(s: ExecSlot) -> u64
```

Zero-based position of `s` within its originating `Batch`.

</div>

<div class="ref-item" id="sql-Migration"><a class="ref-name" href="#sql-Migration">sql.Migration</a><a class="ref-of" href="#of-sql-Migration">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/migrate.blood#L6" target="_blank" rel="noopener" title="sql.Migration on GitHub">pkg/sql/migrate.blood ↗</a></div>

```blood sig
pub struct sql.Migration { version: i64, name: str, up: str }
```

One forward-only embedded schema migration.

<div class="ref-members" id="of-sql-Migration">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="sql-Migration-checksum" data-of="sql.Migration"><a class="ref-name" href="#sql-Migration-checksum">sql.Migration.checksum</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/migrate.blood#L14" target="_blank" rel="noopener" title="sql.Migration.checksum on GitHub">pkg/sql/migrate.blood ↗</a></div>

```blood sig
pub fn sql.Migration.checksum(up: str) -> str
```

Compute the lowercase 64-character SHA-256 hex checksum of a migration script.

</div>

<div class="ref-item" id="sql-OneSlot"><a class="ref-name" href="#sql-OneSlot">sql.OneSlot</a><a class="ref-of" href="#of-sql-OneSlot">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/batch.blood#L60" target="_blank" rel="noopener" title="sql.OneSlot on GitHub">pkg/sql/batch.blood ↗</a></div>

```blood sig
pub struct sql.OneSlot<T>
```

Typed handle for a `query_one` or `returning_one` operation queued on a specific `Batch`.
The phantom type parameter `T` carries the `Row` target type without storing a `T`.
Decode via `BatchResults.one`.

<div class="ref-members" id="of-sql-OneSlot">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="sql-OneSlot-index" data-of="sql.OneSlot"><a class="ref-name" href="#sql-OneSlot-index">sql.OneSlot.index</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/batch.blood#L67" target="_blank" rel="noopener" title="sql.OneSlot.index on GitHub">pkg/sql/batch.blood ↗</a></div>

```blood sig
pub fn sql.OneSlot.index<T>(s: OneSlot<T>) -> u64
```

Zero-based position of `s` within its originating `Batch`.

</div>

<div class="ref-item" id="sql-OptSlot"><a class="ref-name" href="#sql-OptSlot">sql.OptSlot</a><a class="ref-of" href="#of-sql-OptSlot">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/batch.blood#L47" target="_blank" rel="noopener" title="sql.OptSlot on GitHub">pkg/sql/batch.blood ↗</a></div>

```blood sig
pub struct sql.OptSlot<T>
```

Typed handle for a `query_opt` or `returning_opt` operation queued on a specific `Batch`.
The phantom type parameter `T` carries the `Row` target type without storing a `T`.
Decode via `BatchResults.opt`.

<div class="ref-members" id="of-sql-OptSlot">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="sql-OptSlot-index" data-of="sql.OptSlot"><a class="ref-name" href="#sql-OptSlot-index">sql.OptSlot.index</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/batch.blood#L54" target="_blank" rel="noopener" title="sql.OptSlot.index on GitHub">pkg/sql/batch.blood ↗</a></div>

```blood sig
pub fn sql.OptSlot.index<T>(s: OptSlot<T>) -> u64
```

Zero-based position of `s` within its originating `Batch`.

</div>

<div class="ref-item" id="sql-PatchAttrs"><a class="ref-name" href="#sql-PatchAttrs">sql.PatchAttrs</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/patch.blood#L143" target="_blank" rel="noopener" title="sql.PatchAttrs on GitHub">pkg/sql/patch.blood ↗</a></div>

```blood sig
pub struct sql.PatchAttrs { column: str, not_null: bool }
```

Field attribute keys accepted by `@sql.Patch(...)`.
`column` maps a struct field to a differently named SQL column. `not_null` controls whether
`.Clear` (and any `.Set` encoding to `Val.Null`) is rejected with `Error.Constraint`
instead of emitting `SET "col" = NULL`. When omitted, non-`Option<T>` fields default to
`not_null: true` and `Option<T>` fields default to `not_null: false`. Pass
`@sql.Patch(not_null: false)` to opt a non-`Option<T>` field into nullable updates (for
example, `FieldPatch<sql.Val>` or nullable-column interop). `@sql.Patch(not_null: true)` is
refused on `Option<T>` patch fields. `.Default` remains allowed under `not_null: true` so a
column can reset to its schema default. The field defaults below only mark both keys optional in
the attribute schema; `derive_patch` checks explicit key presence.

<div class="ref-item" id="sql-pg-Lease"><a class="ref-name" href="#sql-pg-Lease">sql.pg.Lease</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/pg/pool.blood#L72" target="_blank" rel="noopener" title="sql.pg.Lease on GitHub">pkg/sql/pg/pool.blood ↗</a></div>

```blood sig
pub linear struct sql.pg.Lease { conn: pg.Conn, .. }
```

One checked-out PostgreSQL connection paired with its linear `pool.LeaseTicket`.
Must be consumed via `Pool.release` or `Pool.discard`.

<div class="ref-item" id="sql-pg-Pool"><a class="ref-name" href="#sql-pg-Pool">sql.pg.Pool</a><a class="ref-of" href="#of-sql-pg-Pool">14 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/pg/pool.blood#L134" target="_blank" rel="noopener" title="sql.pg.Pool on GitHub">pkg/sql/pg/pool.blood ↗</a></div>

```blood sig
pub struct sql.pg.Pool
```

Bounded, thread-safe PostgreSQL connection pool backed by `pkg/pool.Pool`.
Backed by `std.sync.Shared` so a local `Pool` can be borrowed directly into `provide { Pooled(p) }`
and shared across forked tasks (linear by its `Shared` fields; left without `linear` so
structural `Shareable` holds, matching `pkg/sql.sqlite.Pool`).
Must be closed with `Pool.close` once all external `Lease` handles have been returned.

<div class="ref-members" id="of-sql-pg-Pool">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="sql-pg-Pool-acquire" data-of="sql.pg.Pool"><a class="ref-name" href="#sql-pg-Pool-acquire">sql.pg.Pool.acquire</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/pg/pool.blood#L502" target="_blank" rel="noopener" title="sql.pg.Pool.acquire on GitHub">pkg/sql/pg/pool.blood ↗</a></div>

```blood sig
pub fn sql.pg.Pool.acquire(p: Pool) -> Lease needs { std.sys.Net, std.sys.Dns, std.sys.Poll, std.sys.Clock, std.sys.Random, std.sys.TlsRoots } fails { sql.Error }
```

Check out a healthy, idle `Lease` from `p`, waiting up to a single `acquire_timeout_ms`
deadline across any probe-failure retries. Expired idle entries are closed outside the pool
lock. Any reused connection that is closed, fails the bounded non-blocking liveness check, is
non-`Idle`, or fails `test_on_checkout` is discarded and replaced automatically.

<div class="ref-item" id="sql-pg-Pool-acquire_with_roots" data-of="sql.pg.Pool"><a class="ref-name" href="#sql-pg-Pool-acquire_with_roots">sql.pg.Pool.acquire_with_roots</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/pg/pool.blood#L520" target="_blank" rel="noopener" title="sql.pg.Pool.acquire_with_roots on GitHub">pkg/sql/pg/pool.blood ↗</a></div>

```blood sig
pub fn sql.pg.Pool.acquire_with_roots(p: Pool) -> Lease needs { std.sys.Net, std.sys.Dns, std.sys.Poll, std.sys.Clock, std.sys.Random } fails { sql.Error }
```

Like `Pool.acquire`, requiring that `p` was opened with an explicit `tls.TrustStore` via
`Pool.open_with_roots` so callers do not need `std.sys.TlsRoots`.
Fails with `sql.Error.Usage` if `p` has no explicit `TrustStore`.

<div class="ref-item" id="sql-pg-Pool-clear_stmt_caches" data-of="sql.pg.Pool"><a class="ref-name" href="#sql-pg-Pool-clear_stmt_caches">sql.pg.Pool.clear_stmt_caches</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/pg/pool.blood#L316" target="_blank" rel="noopener" title="sql.pg.Pool.clear_stmt_caches on GitHub">pkg/sql/pg/pool.blood ↗</a></div>

```blood sig
pub fn sql.pg.Pool.clear_stmt_caches(p: Pool)
```

Schedule prepared-statement cache clearing across all pooled connections on their next checkout.

<div class="ref-item" id="sql-pg-Pool-close" data-of="sql.pg.Pool"><a class="ref-name" href="#sql-pg-Pool-close">sql.pg.Pool.close</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/pg/pool.blood#L337" target="_blank" rel="noopener" title="sql.pg.Pool.close on GitHub">pkg/sql/pg/pool.blood ↗</a></div>

```blood sig
pub fn sql.pg.Pool.close(move p: Pool) needs { std.sys.Net, std.sys.Poll }
```

Close `p`, best-effort rolling back and closing any uncommitted active transactions, draining
and closing all idle and retired connections, and consuming the pool.
Traps if any external `Lease` (outside active transactions) is still checked out.

<div class="ref-item" id="sql-pg-Pool-discard" data-of="sql.pg.Pool"><a class="ref-name" href="#sql-pg-Pool-discard">sql.pg.Pool.discard</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/pg/pool.blood#L571" target="_blank" rel="noopener" title="sql.pg.Pool.discard on GitHub">pkg/sql/pg/pool.blood ↗</a></div>

```blood sig
pub fn sql.pg.Pool.discard(p: Pool, move lease: Lease) needs { std.sys.Net, std.sys.Poll, std.sys.Clock }
```

Close `lease`'s connection and release its pool slot unconditionally (never returning it to
the idle stack). Use after modifying session-scoped state such as `LISTEN`.

<div class="ref-item" id="sql-pg-Pool-evict_expired" data-of="sql.pg.Pool"><a class="ref-name" href="#sql-pg-Pool-evict_expired">sql.pg.Pool.evict_expired</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/pg/pool.blood#L324" target="_blank" rel="noopener" title="sql.pg.Pool.evict_expired on GitHub">pkg/sql/pg/pool.blood ↗</a></div>

```blood sig
pub fn sql.pg.Pool.evict_expired(p: Pool) -> u64 needs { std.sys.Net, std.sys.Poll, std.sys.Clock }
```

Evict and close all idle connections expired as of `std.sys.Clock.now()` (respecting
`min_idle` for `idle_ttl_ns`, never for `max_lifetime_ns`), returning the number closed.

<div class="ref-item" id="sql-pg-Pool-last_server_error" data-of="sql.pg.Pool"><a class="ref-name" href="#sql-pg-Pool-last_server_error">sql.pg.Pool.last_server_error</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/pg/pool.blood#L309" target="_blank" rel="noopener" title="sql.pg.Pool.last_server_error on GitHub">pkg/sql/pg/pool.blood ↗</a></div>

```blood sig
pub fn sql.pg.Pool.last_server_error(p: Pool) -> Option<pg.ServerError>
```

Returns the most recent `pg.ServerError` (including exact SQLSTATE, message, detail, hint,
constraint, table, column, schema, and position) observed on `p`, if any.
Shared across callers of the pool; concurrent errors overwrite the stored snapshot.
A failed rollback (`Db.rollback`) while the transaction is already in `TxStatus.Failed`
(whether automatic `defer` cleanup or an explicit call) and a failed `sql.Db.run_savepoint`
rollback (`SavepointOp.Rollback`, also used by `sql.InTx`'s package-private `in_tx_savepoint`
hook) while in `TxStatus.Failed` do not overwrite the stored snapshot (preserving
the primary server error). Raw `Db.run` SQL (including `ROLLBACK TO SAVEPOINT sp_<digits>`),
`SavepointOp.Save` / `SavepointOp.Release`, and failed `Db.rollback` or savepoint rollbacks from an active (non-failed)
transaction still update the stored snapshot.

<div class="ref-item" id="sql-pg-Pool-open" data-of="sql.pg.Pool"><a class="ref-name" href="#sql-pg-Pool-open">sql.pg.Pool.open</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/pg/pool.blood#L277" target="_blank" rel="noopener" title="sql.pg.Pool.open on GitHub">pkg/sql/pg/pool.blood ↗</a></div>

```blood sig
pub fn sql.pg.Pool.open(config: PoolConfig) -> Pool fails { sql.Error }
```

Validate `config` and create a new lazy `Pool` using system TLS trust roots when TLS is
negotiated. Connections are opened on demand during `acquire` (or via `warmup`).

<div class="ref-item" id="sql-pg-Pool-open_url" data-of="sql.pg.Pool"><a class="ref-name" href="#sql-pg-Pool-open_url">sql.pg.Pool.open_url</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/pg/pool.blood#L282" target="_blank" rel="noopener" title="sql.pg.Pool.open_url on GitHub">pkg/sql/pg/pool.blood ↗</a></div>

```blood sig
pub fn sql.pg.Pool.open_url(url: str) -> Pool fails { sql.Error }
```

Parse `url` via `pg.Config.from_url` and open a default-sized lazy `Pool`.

<div class="ref-item" id="sql-pg-Pool-open_with_roots" data-of="sql.pg.Pool"><a class="ref-name" href="#sql-pg-Pool-open_with_roots">sql.pg.Pool.open_with_roots</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/pg/pool.blood#L288" target="_blank" rel="noopener" title="sql.pg.Pool.open_with_roots on GitHub">pkg/sql/pg/pool.blood ↗</a></div>

```blood sig
pub fn sql.pg.Pool.open_with_roots(config: PoolConfig, move roots: tls.TrustStore) -> Pool fails { sql.Error }
```

Validate `config` and create a new lazy `Pool` backed by an explicit `tls.TrustStore`.

<div class="ref-item" id="sql-pg-Pool-release" data-of="sql.pg.Pool"><a class="ref-name" href="#sql-pg-Pool-release">sql.pg.Pool.release</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/pg/pool.blood#L565" target="_blank" rel="noopener" title="sql.pg.Pool.release on GitHub">pkg/sql/pg/pool.blood ↗</a></div>

```blood sig
pub fn sql.pg.Pool.release(p: Pool, move lease: Lease) needs { std.sys.Net, std.sys.Poll, std.sys.Clock }
```

Return `lease` to `p`. If the connection is closed, non-`Idle` (`InTx` or `Failed`), or has
exceeded `max_lifetime_ns`, it is closed and its slot is discarded rather than returned to the
idle stack.

<div class="ref-item" id="sql-pg-Pool-stats" data-of="sql.pg.Pool"><a class="ref-name" href="#sql-pg-Pool-stats">sql.pg.Pool.stats</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/pg/pool.blood#L293" target="_blank" rel="noopener" title="sql.pg.Pool.stats on GitHub">pkg/sql/pg/pool.blood ↗</a></div>

```blood sig
pub fn sql.pg.Pool.stats(p: Pool) -> pool.Stats
```

Returns a point-in-time snapshot of the underlying `pkg/pool` occupancy and counters.

<div class="ref-item" id="sql-pg-Pool-warmup" data-of="sql.pg.Pool"><a class="ref-name" href="#sql-pg-Pool-warmup">sql.pg.Pool.warmup</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/pg/pool.blood#L580" target="_blank" rel="noopener" title="sql.pg.Pool.warmup on GitHub">pkg/sql/pg/pool.blood ↗</a></div>

```blood sig
pub fn sql.pg.Pool.warmup(p: Pool) -> u64 needs { std.sys.Net, std.sys.Dns, std.sys.Poll, std.sys.Clock, std.sys.Random, std.sys.TlsRoots } fails { sql.Error }
```

Pre-open connections up to `min_idle` (capped by `max_size`), returning the number of newly
opened connections. Holds existing idle leases while dialing new ones so already-idle
connections are not re-counted as newly opened, stops without blocking on local `max_size`
exhaustion, and releases all held leases before propagating driver/server dial errors
(including `sql.Error.Busy` such as PostgreSQL `53300`).

<div class="ref-item" id="sql-pg-Pool-warmup_with_roots" data-of="sql.pg.Pool"><a class="ref-name" href="#sql-pg-Pool-warmup_with_roots">sql.pg.Pool.warmup_with_roots</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/pg/pool.blood#L611" target="_blank" rel="noopener" title="sql.pg.Pool.warmup_with_roots on GitHub">pkg/sql/pg/pool.blood ↗</a></div>

```blood sig
pub fn sql.pg.Pool.warmup_with_roots(p: Pool) -> u64 needs { std.sys.Net, std.sys.Dns, std.sys.Poll, std.sys.Clock, std.sys.Random } fails { sql.Error }
```

Like `Pool.warmup`, requiring that `p` was opened with an explicit `tls.TrustStore` via
`Pool.open_with_roots` so callers do not need `std.sys.TlsRoots`.
Fails with `sql.Error.Usage` if `p` has no explicit `TrustStore`.

</div>

<div class="ref-item" id="sql-pg-PoolConfig"><a class="ref-name" href="#sql-pg-PoolConfig">sql.pg.PoolConfig</a><a class="ref-of" href="#of-sql-pg-PoolConfig">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/pg/pool.blood#L16" target="_blank" rel="noopener" title="sql.pg.PoolConfig on GitHub">pkg/sql/pg/pool.blood ↗</a></div>

```blood sig
pub struct sql.pg.PoolConfig { pg: pg.Config, max_size: u64, min_idle: u64, idle_ttl_ns: u64, max_lifetime_ns: u64, acquire_timeout_ms: u64, stmt_cache: sql.StmtCache, test_on_checkout: bool }
```

Configuration governing a bounded `Pool`.
`std.Show` delegates `pg` to `pg.Config`'s `Show` impl, keeping `password` redacted.

- `pg: pg.Config`: Underlying `pkg/pg` connection configuration. `max_cached_stmts` and `prepare` are derived from `stmt_cache` below (failing closed if `pg` itself disables prepared statements via `prepare: .None` or `max_cached_stmts: 0`).
- `max_size: u64`: Maximum number of live connections (`idle + in_use`). Must be at least `1`.
- `min_idle: u64`: Minimum number of idle connections preserved against `idle_ttl_ns` eviction (never against `max_lifetime_ns`). Must be `<= max_size`.
- `idle_ttl_ns: u64`: Maximum idle duration in nanoseconds before an idle connection expires (`0` disables).
- `max_lifetime_ns: u64`: Maximum total age in nanoseconds since creation before a connection expires (`0` disables).
- `acquire_timeout_ms: u64`: Maximum wait time in milliseconds when acquiring from a full pool. `0` performs an immediate non-blocking acquire (failing `sql.Error.Busy` when full). Non-zero values wait up to this duration and fail `sql.Error.Timeout` on expiry.
- `stmt_cache: sql.StmtCache`: Per-connection prepared-statement cache policy (defaults to LRU capacity `DEFAULT_STMT_CACHE_CAP`). Set to `sql.StmtCache.Off` when connecting through PgBouncer transaction pooling. Passing `Lru { cap: 0 }` fails with `sql.Error.Usage`.
- `test_on_checkout: bool`: When `true`, additionally probes each reused idle connection with `SELECT 1` before returning it to catch half-open connections where no EOF or reset has arrived yet. Reused connections always undergo a bounded, best-effort non-blocking check (`pg.Conn.check_idle`) to discard connections with currently observable closure, unexpected frames, or excessive async traffic without a round trip. Defaults to `false`.

<div class="ref-members" id="of-sql-pg-PoolConfig">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="sql-pg-PoolConfig-from_pg" data-of="sql.pg.PoolConfig"><a class="ref-name" href="#sql-pg-PoolConfig-from_pg">sql.pg.PoolConfig.from_pg</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/pg/pool.blood#L48" target="_blank" rel="noopener" title="sql.pg.PoolConfig.from_pg on GitHub">pkg/sql/pg/pool.blood ↗</a></div>

```blood sig
pub fn sql.pg.PoolConfig.from_pg(config: pg.Config) -> PoolConfig
```

Construct a default `PoolConfig` around `config`, preserving explicit `prepare: .None`
and `max_cached_stmts` (capped at `DEFAULT_STMT_CACHE_CAP`) opt-outs for PgBouncer safety.

<div class="ref-item" id="sql-pg-PoolConfig-to_pool_config" data-of="sql.pg.PoolConfig"><a class="ref-name" href="#sql-pg-PoolConfig-to_pool_config">sql.pg.PoolConfig.to_pool_config</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/pg/pool.blood#L61" target="_blank" rel="noopener" title="sql.pg.PoolConfig.to_pool_config on GitHub">pkg/sql/pg/pool.blood ↗</a></div>

```blood sig
pub fn sql.pg.PoolConfig.to_pool_config(config: PoolConfig) -> pool.Config
```

Project `config`'s sizing and expiration fields into a `pool.Config`.

</div>

<div class="ref-item" id="sql-Query"><a class="ref-name" href="#sql-Query">sql.Query</a><a class="ref-of" href="#of-sql-Query">16 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/query.blood#L53" target="_blank" rel="noopener" title="sql.Query on GitHub">pkg/sql/query.blood ↗</a></div>

```blood sig
pub struct sql.Query
```

Dialect-neutral parameterized SQL query or composable fragment.

Stores literal SQL bytes in a single buffer alongside `holes` sorted by non-decreasing byte
offset `cut`, marking where each bound parameter or deferred identifier sits. `holes` also
carries private `GuardStart`/`GuardEnd` delimiter markers emitted by clause combinators.
Keeping all hole kinds in one sequence preserves their exact relative order even when adjacent
at the same byte offset. Because neither placeholder syntax nor identifier quotes are committed
during construction, the same `Query` can be rendered for any `Dialect` (`?` on SQLite/MySQL,
`$1`, `$2`, ... on PostgreSQL/DuckDB; backticks on MySQL, double quotes elsewhere) and spliced
inside an outer `QueryBuilder` without altering literal text (including `?` inside SQL string
literals).

Building via `begin`/`lit`/`val`/`finish` is infallible so helpers can return `Query` without
`?`. The first encoding or validation failure (such as `u64 > std.i64.MAX`, an empty `list`, or
an invalid `ident`) is recorded in `err`, turns subsequent appends into no-ops, propagates
when embedded in another query, and is returned by `build` and every execution helper.
Derived `Eq` and `Show` include the private `prepare` and `static_shape` fields
(with `static_shape` normalized to `true` on errored queries), and also distinguish queries
with private guard markers (e.g. `and_all([frag("a = 1"), frag("b = 2")]) !=
frag("(a = 1) AND (b = 2)")`).

<div class="ref-members" id="of-sql-Query">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="sql-Query-build" data-of="sql.Query"><a class="ref-name" href="#sql-Query-build">sql.Query.build</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/query.blood#L573" target="_blank" rel="noopener" title="sql.Query.build on GitHub">pkg/sql/query.blood ↗</a></div>

```blood sig
pub fn sql.Query.build(q: Query, dialect: Dialect) -> (str, Vec<Val>) fails { Error }
```

Render `q` into a dialect-native `(sql, params)` pair without consuming `q`.
Emits `?` for `Dialect.Sqlite`/`Dialect.Mysql` and 1-based monotonic `$1`, `$2`, ... for
`Dialect.Postgres`/`Dialect.Duckdb`, and quotes deferred identifiers with backticks on
`Dialect.Mysql` and double quotes elsewhere, with checked 1-based `u64` placeholder numbering.
Identifier slots do not increment placeholder indices or append to `params`.
Literal text (including `?` inside SQL string literals) is copied verbatim. Clause-joiner
delimiter guards (from `and_all`, `or_all`, `where_all`, `where_any`, `set_all`,
`order_by`, `join_queries`) are checked incrementally under `dialect` during rendering,
inserting `"\n"` after an unterminated trailing line comment before `)` or `sep` and failing
with `Error.Syntax { at }` (0-based byte offset in the rendered SQL string) on an unclosed
literal, identifier, dollar-quote, or block comment. Because lexical state is scanned
incrementally from the start of the rendered SQL, preceding outer quotes/comments and tokens
split across adjacent parts (`--`, `/*`, `$tag$`, `E'...'`, doubled quotes) are tracked
accurately, and an inner guard does not inject `"\n"` inside a line comment opened in an
enclosing guard or unguarded prefix. Fails with any deferred error recorded on `q`.

<div class="ref-item" id="sql-Query-exec" data-of="sql.Query"><a class="ref-name" href="#sql-Query-exec">sql.Query.exec</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/query.blood#L687" target="_blank" rel="noopener" title="sql.Query.exec on GitHub">pkg/sql/query.blood ↗</a></div>

```blood sig
pub fn sql.Query.exec(q: Query) -> i64 needs { Db } fails { Error }
```

Build `q` for `Db.dialect()` and execute it via `Db.run(TxScope.Auto, BatchKind.Exec, ...)`,
returning the affected row count. Forwards `query_effective_stmt_id` (`0` for `PrepareMode.Never`
or `PrepareMode.Auto` on dynamic-shape queries). Fails immediately without calling `Db` on deferred error.

<div class="ref-item" id="sql-Query-is_empty" data-of="sql.Query"><a class="ref-name" href="#sql-Query-is_empty">sql.Query.is_empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/query.blood#L459" target="_blank" rel="noopener" title="sql.Query.is_empty on GitHub">pkg/sql/query.blood ↗</a></div>

```blood sig
pub fn sql.Query.is_empty(q: Query) -> bool
```

True when `q` has no literal SQL text, no holes (no bound parameters or deferred identifiers;
clause-joiner guard markers are emitted only when at least two non-empty parts remain), and no
deferred error.

<div class="ref-item" id="sql-Query-is_ok" data-of="sql.Query"><a class="ref-name" href="#sql-Query-is_ok">sql.Query.is_ok</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/query.blood#L446" target="_blank" rel="noopener" title="sql.Query.is_ok on GitHub">pkg/sql/query.blood ↗</a></div>

```blood sig
pub fn sql.Query.is_ok(q: Query) -> bool
```

True when `q` holds no deferred encoding or validation error.

<div class="ref-item" id="sql-Query-param_count" data-of="sql.Query"><a class="ref-name" href="#sql-Query-param_count">sql.Query.param_count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/query.blood#L451" target="_blank" rel="noopener" title="sql.Query.param_count on GitHub">pkg/sql/query.blood ↗</a></div>

```blood sig
pub fn sql.Query.param_count(q: Query) -> u64
```

Number of bound value parameters in `q`, excluding deferred identifier slots (`0` when `q`
holds a deferred error).

<div class="ref-item" id="sql-Query-prepare" data-of="sql.Query"><a class="ref-name" href="#sql-Query-prepare">sql.Query.prepare</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/query.blood#L794" target="_blank" rel="noopener" title="sql.Query.prepare on GitHub">pkg/sql/query.blood ↗</a></div>

```blood sig
pub fn sql.Query.prepare(q: Query) -> Stmt needs { Db } fails { Error }
```

Render `q` for `Db.dialect()` into a reusable `Stmt` with a deterministic non-zero `stmt_id`
(or `0` when `q` has `PrepareMode.Never`). Because calling `prepare` explicitly opts into
statement reuse, `PrepareMode.Auto` and `PrepareMode.Always` both hash the rendered SQL even
when `q` contains dynamic-shape fragments such as `sql.ident`.

Fails with `q`'s deferred error, or `Error.Usage` if `q` carries already-bound parameters
(`q.param_count() > 0`, since `Stmt` runners supply fresh `params` on each call), before
calling `Db.dialect()`. Then delegates to `q.build(Db.dialect())`, which enforces clause-joiner
delimiter guards (inserting `"\n"` after an unterminated trailing line comment before `)` or
`sep`, and failing eagerly with `Error.Syntax { at }` on an unclosed literal, identifier,
dollar-quote, or block comment). All other SQL syntax and emptiness are validated by the active
`Db` at execution time.

<div class="ref-item" id="sql-Query-prepare_mode" data-of="sql.Query"><a class="ref-name" href="#sql-Query-prepare_mode">sql.Query.prepare_mode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/query.blood#L442" target="_blank" rel="noopener" title="sql.Query.prepare_mode on GitHub">pkg/sql/query.blood ↗</a></div>

```blood sig
pub fn sql.Query.prepare_mode(q: Query) -> PrepareMode
```

Return the prepared-statement strategy attached to `q` (`PrepareMode.Auto` by default).

<div class="ref-item" id="sql-Query-query_as" data-of="sql.Query"><a class="ref-name" href="#sql-Query-query_as">sql.Query.query_as</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/query.blood#L693" target="_blank" rel="noopener" title="sql.Query.query_as on GitHub">pkg/sql/query.blood ↗</a></div>

```blood sig
pub fn sql.Query.query_as<T: Row>(q: Query) -> Vec<T> needs { Db } fails { Error }
```

Build `q` for `Db.dialect()`, execute it, and decode every row into `T`.
Fails immediately without calling `Db` if `q` holds a deferred error.

<div class="ref-item" id="sql-Query-query_one" data-of="sql.Query"><a class="ref-name" href="#sql-Query-query_one">sql.Query.query_one</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/query.blood#L700" target="_blank" rel="noopener" title="sql.Query.query_one on GitHub">pkg/sql/query.blood ↗</a></div>

```blood sig
pub fn sql.Query.query_one<T: Row>(q: Query) -> T needs { Db } fails { Error }
```

Build `q` for `Db.dialect()`, execute it, and decode the single returned row into `T`.
Fails immediately without calling `Db` if `q` holds a deferred error.

<div class="ref-item" id="sql-Query-query_opt" data-of="sql.Query"><a class="ref-name" href="#sql-Query-query_opt">sql.Query.query_opt</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/query.blood#L707" target="_blank" rel="noopener" title="sql.Query.query_opt on GitHub">pkg/sql/query.blood ↗</a></div>

```blood sig
pub fn sql.Query.query_opt<T: Row>(q: Query) -> Option<T> needs { Db } fails { Error }
```

Build `q` for `Db.dialect()`, execute it, and decode at most one returned row into `T`.
Fails immediately without calling `Db` if `q` holds a deferred error.

<div class="ref-item" id="sql-Query-returning_all" data-of="sql.Query"><a class="ref-name" href="#sql-Query-returning_all">sql.Query.returning_all</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/query.blood#L748" target="_blank" rel="noopener" title="sql.Query.returning_all on GitHub">pkg/sql/query.blood ↗</a></div>

```blood sig
pub fn sql.Query.returning_all<T: Row>(q: Query) -> Vec<T> needs { Db } fails { Error }
```

Build `q` for `Db.dialect()` and execute it via `Db.run(TxScope.Auto, BatchKind.Returning, ...)`,
decoding every returned row and forwarding its effective `stmt_id`.
Fails immediately without calling `Db` if `q` holds a deferred error.

<div class="ref-item" id="sql-Query-returning_one" data-of="sql.Query"><a class="ref-name" href="#sql-Query-returning_one">sql.Query.returning_one</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/query.blood#L732" target="_blank" rel="noopener" title="sql.Query.returning_one on GitHub">pkg/sql/query.blood ↗</a></div>

```blood sig
pub fn sql.Query.returning_one<T: Row>(q: Query) -> T needs { Db } fails { Error }
```

Build `q` for `Db.dialect()` and execute it via `Db.run(TxScope.Auto, BatchKind.Returning, ...)`,
decoding the single returned row and forwarding its effective `stmt_id`.
Fails immediately without calling `Db` if `q` holds a deferred error.

<div class="ref-item" id="sql-Query-returning_opt" data-of="sql.Query"><a class="ref-name" href="#sql-Query-returning_opt">sql.Query.returning_opt</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/query.blood#L740" target="_blank" rel="noopener" title="sql.Query.returning_opt on GitHub">pkg/sql/query.blood ↗</a></div>

```blood sig
pub fn sql.Query.returning_opt<T: Row>(q: Query) -> Option<T> needs { Db } fails { Error }
```

Build `q` for `Db.dialect()` and execute it via `Db.run(TxScope.Auto, BatchKind.Returning, ...)`,
decoding at most one returned row and forwarding its effective `stmt_id`.
Fails immediately without calling `Db` if `q` holds a deferred error.

<div class="ref-item" id="sql-Query-scalar" data-of="sql.Query"><a class="ref-name" href="#sql-Query-scalar">sql.Query.scalar</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/query.blood#L716" target="_blank" rel="noopener" title="sql.Query.scalar on GitHub">pkg/sql/query.blood ↗</a></div>

```blood sig
pub fn sql.Query.scalar<T: FromVal>(q: Query) -> T needs { Db } fails { Error }
```

Build `q` for `Db.dialect()`, execute it, and decode the single cell into `T`.
Expects exactly one row and one column (accepting empty `Rows.columns` metadata and rejecting
`columns.len() > 1`, matching `sql.scalar`). Fails with `Error.NotFound` on 0 rows and
`Error.Decode` on more than 1 row, !=1 column, or a `FromVal` decode error.

<div class="ref-item" id="sql-Query-scalar_opt" data-of="sql.Query"><a class="ref-name" href="#sql-Query-scalar_opt">sql.Query.scalar_opt</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/query.blood#L724" target="_blank" rel="noopener" title="sql.Query.scalar_opt on GitHub">pkg/sql/query.blood ↗</a></div>

```blood sig
pub fn sql.Query.scalar_opt<T: FromVal>(q: Query) -> Option<T> needs { Db } fails { Error }
```

Build `q` for `Db.dialect()`, execute it, and decode zero or one single-column row into `T`.
Returns `None` on 0 rows or a single `NULL` cell (matching `sql.scalar_opt`), and fails with
`Error.Decode` on more than 1 row, !=1 column, or a `FromVal` decode error.

<div class="ref-item" id="sql-Query-with_prepare" data-of="sql.Query"><a class="ref-name" href="#sql-Query-with_prepare">sql.Query.with_prepare</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/query.blood#L435" target="_blank" rel="noopener" title="sql.Query.with_prepare on GitHub">pkg/sql/query.blood ↗</a></div>

```blood sig
pub fn sql.Query.with_prepare(move q: Query, mode: PrepareMode) -> Query
```

Return `q` tagged with the prepared-statement strategy `mode` for `Db.run`, `Batch`, and
`Query.prepare`. Passing `PrepareMode.Never` forces uncached execution (`stmt_id = 0`),
`PrepareMode.Always` caches even dynamic-shape queries, and `PrepareMode.Auto` (default) caches
only static-shape queries. Preserves all SQL text, holes, shape flag, and any deferred error
without cloning.

</div>

<div class="ref-item" id="sql-QueryBuilder"><a class="ref-name" href="#sql-QueryBuilder">sql.QueryBuilder</a><a class="ref-of" href="#of-sql-QueryBuilder">9 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/query.blood#L64" target="_blank" rel="noopener" title="sql.QueryBuilder on GitHub">pkg/sql/query.blood ↗</a></div>

```blood sig
pub struct sql.QueryBuilder
```

Incremental builder backing the Tier 1 tagged-string protocol (`begin`/`lit`/`val`/`finish`).
Consume with `finish` to produce a dialect-neutral `Query` without cloning.

<div class="ref-members" id="of-sql-QueryBuilder">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="sql-QueryBuilder-col" data-of="sql.QueryBuilder"><a class="ref-name" href="#sql-QueryBuilder-col">sql.QueryBuilder.col</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/query.blood#L174" target="_blank" rel="noopener" title="sql.QueryBuilder.col on GitHub">pkg/sql/query.blood ↗</a></div>

```blood sig
pub fn sql.QueryBuilder.col<C: Column>(mut b: QueryBuilder, x: C)
```

Append one column expression `x` to `b` via its `Column` implementation.
Ignored once `b` holds a deferred error.

<div class="ref-item" id="sql-QueryBuilder-finish" data-of="sql.QueryBuilder"><a class="ref-name" href="#sql-QueryBuilder-finish">sql.QueryBuilder.finish</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/query.blood#L292" target="_blank" rel="noopener" title="sql.QueryBuilder.finish on GitHub">pkg/sql/query.blood ↗</a></div>

```blood sig
pub fn sql.QueryBuilder.finish(move b: QueryBuilder) -> Query
```

Consume `b` and return the completed dialect-neutral `Query` without cloning.
Any deferred error recorded on `b` is preserved and surfaced by `Query.build` and runners.

<div class="ref-item" id="sql-QueryBuilder-lit" data-of="sql.QueryBuilder"><a class="ref-name" href="#sql-QueryBuilder-lit">sql.QueryBuilder.lit</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/query.blood#L155" target="_blank" rel="noopener" title="sql.QueryBuilder.lit on GitHub">pkg/sql/query.blood ↗</a></div>

```blood sig
pub fn sql.QueryBuilder.lit(mut b: QueryBuilder, s: str)
```

Append a trusted literal SQL chunk `s` to `b`.
Empty chunks are accepted as a no-op (the Tier 1 lowering emits all `n + 1` alternating
literal chunks, including empty ones). Ignored once `b` holds a deferred error.

<div class="ref-item" id="sql-QueryBuilder-push_ident" data-of="sql.QueryBuilder"><a class="ref-name" href="#sql-QueryBuilder-push_ident">sql.QueryBuilder.push_ident</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/query.blood#L205" target="_blank" rel="noopener" title="sql.QueryBuilder.push_ident on GitHub">pkg/sql/query.blood ↗</a></div>

```blood sig
pub fn sql.QueryBuilder.push_ident(mut b: QueryBuilder, name: str)
```

Validate `name` with `validate_ident` and append a dialect-deferred SQL identifier slot
(emitted with backticks on MySQL and double quotes on SQLite, PostgreSQL, and DuckDB by
`Query.build`). Does not increment `param_count`. Marks the builder as dynamic-shape so
execution skips automatic prepared-statement caching unless `with_prepare(PrepareMode.Always)`
is set. Records `Error.Usage` (and ignores subsequent appends) if invalid.

<div class="ref-item" id="sql-QueryBuilder-push_query" data-of="sql.QueryBuilder"><a class="ref-name" href="#sql-QueryBuilder-push_query">sql.QueryBuilder.push_query</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/query.blood#L253" target="_blank" rel="noopener" title="sql.QueryBuilder.push_query on GitHub">pkg/sql/query.blood ↗</a></div>

```blood sig
pub fn sql.QueryBuilder.push_query(mut b: QueryBuilder, q: Query)
```

Splice a dialect-neutral `Query` fragment directly into `b` without altering literal text or
rewriting placeholders, rebasing both bound-parameter and deferred-identifier cuts by `b`'s
current byte length. Propagates any deferred error from `q` (preserving the first error on
`b`) and verifies combined byte-length and cut invariants before mutating `b`. Statement
metadata (`prepare`) on `q` is not copied into `b`, so composing fragments resets
the resulting query to `PrepareMode.Auto` unless set on the final `Query`.
Dynamic shape propagates (`b.static_shape = b.static_shape && q.static_shape`).

<div class="ref-item" id="sql-QueryBuilder-push_to_val" data-of="sql.QueryBuilder"><a class="ref-name" href="#sql-QueryBuilder-push_to_val">sql.QueryBuilder.push_to_val</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/query.blood#L233" target="_blank" rel="noopener" title="sql.QueryBuilder.push_to_val on GitHub">pkg/sql/query.blood ↗</a></div>

```blood sig
pub fn sql.QueryBuilder.push_to_val<T: ToVal>(mut b: QueryBuilder, x: T)
```

Encode `x` via `ToVal` and append it as a single bound parameter slot.
Records the `Error` (and ignores subsequent appends) if encoding fails.

<div class="ref-item" id="sql-QueryBuilder-push_val" data-of="sql.QueryBuilder"><a class="ref-name" href="#sql-QueryBuilder-push_val">sql.QueryBuilder.push_val</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/query.blood#L182" target="_blank" rel="noopener" title="sql.QueryBuilder.push_val on GitHub">pkg/sql/query.blood ↗</a></div>

```blood sig
pub fn sql.QueryBuilder.push_val(mut b: QueryBuilder, move v: Val)
```

Append a pre-built `Val` as a single bound parameter slot without cloning.
Ignored once `b` holds a deferred error.

<div class="ref-item" id="sql-QueryBuilder-record_error" data-of="sql.QueryBuilder"><a class="ref-name" href="#sql-QueryBuilder-record_error">sql.QueryBuilder.record_error</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/query.blood#L283" target="_blank" rel="noopener" title="sql.QueryBuilder.record_error on GitHub">pkg/sql/query.blood ↗</a></div>

```blood sig
pub fn sql.QueryBuilder.record_error(mut b: QueryBuilder, err: Error)
```

Record the first deferred `Error` on `b`; subsequent appends and errors are ignored.

<div class="ref-item" id="sql-QueryBuilder-val" data-of="sql.QueryBuilder"><a class="ref-name" href="#sql-QueryBuilder-val">sql.QueryBuilder.val</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/query.blood#L166" target="_blank" rel="noopener" title="sql.QueryBuilder.val on GitHub">pkg/sql/query.blood ↗</a></div>

```blood sig
pub fn sql.QueryBuilder.val<T: Param>(mut b: QueryBuilder, x: T)
```

Append one interpolated argument `x` to `b` via its `Param` implementation.
Takes `x` by read (`Convention.Read`) to match the Tier 1 lowering contract.
Ignored once `b` holds a deferred error.

</div>

<div class="ref-item" id="sql-Record"><a class="ref-name" href="#sql-Record">sql.Record</a><a class="ref-of" href="#of-sql-Record">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/value.blood#L232" target="_blank" rel="noopener" title="sql.Record on GitHub">pkg/sql/value.blood ↗</a></div>

```blood sig
pub struct sql.Record { vals: std.Vec<Val> }
```

One owned result row stored in column order.

<div class="ref-members" id="of-sql-Record">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="sql-Record-is_empty" data-of="sql.Record"><a class="ref-name" href="#sql-Record-is_empty">sql.Record.is_empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/value.blood#L242" target="_blank" rel="noopener" title="sql.Record.is_empty on GitHub">pkg/sql/value.blood ↗</a></div>

```blood sig
pub fn sql.Record.is_empty(r: Record) -> bool
```

Whether `r` contains zero column values.

<div class="ref-item" id="sql-Record-len" data-of="sql.Record"><a class="ref-name" href="#sql-Record-len">sql.Record.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/value.blood#L238" target="_blank" rel="noopener" title="sql.Record.len on GitHub">pkg/sql/value.blood ↗</a></div>

```blood sig
pub fn sql.Record.len(r: Record) -> u64
```

Number of column values in `r`.

</div>

<div class="ref-item" id="sql-RowAttrs"><a class="ref-name" href="#sql-RowAttrs">sql.RowAttrs</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/row.blood#L6" target="_blank" rel="noopener" title="sql.RowAttrs on GitHub">pkg/sql/row.blood ↗</a></div>

```blood sig
pub struct sql.RowAttrs { column: str }
```

Field attribute keys accepted by `@sql.Row(...)`.
Set `column` to map a struct field to a differently named SQL column.

<div class="ref-item" id="sql-Rows"><a class="ref-name" href="#sql-Rows">sql.Rows</a><a class="ref-of" href="#of-sql-Rows">3 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/value.blood#L246" target="_blank" rel="noopener" title="sql.Rows on GitHub">pkg/sql/value.blood ↗</a></div>

```blood sig
pub struct sql.Rows { columns: std.Vec<str>, items: std.Vec<Record> }
```

Owned result set returned by `Db.run` for `BatchKind.Query` and `BatchKind.Returning`.

<div class="ref-members" id="of-sql-Rows">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="sql-Rows-column_index" data-of="sql.Rows"><a class="ref-name" href="#sql-Rows-column_index">sql.Rows.column_index</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/value.blood#L260" target="_blank" rel="noopener" title="sql.Rows.column_index on GitHub">pkg/sql/value.blood ↗</a></div>

```blood sig
pub fn sql.Rows.column_index(rows: Rows, name: str) -> Option<u64>
```

Index of the first column named `name` in `rows.columns`, or `None` if absent.

<div class="ref-item" id="sql-Rows-is_empty" data-of="sql.Rows"><a class="ref-name" href="#sql-Rows-is_empty">sql.Rows.is_empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/value.blood#L257" target="_blank" rel="noopener" title="sql.Rows.is_empty on GitHub">pkg/sql/value.blood ↗</a></div>

```blood sig
pub fn sql.Rows.is_empty(rows: Rows) -> bool
```

Whether `rows` contains zero rows.

<div class="ref-item" id="sql-Rows-len" data-of="sql.Rows"><a class="ref-name" href="#sql-Rows-len">sql.Rows.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/value.blood#L253" target="_blank" rel="noopener" title="sql.Rows.len on GitHub">pkg/sql/value.blood ↗</a></div>

```blood sig
pub fn sql.Rows.len(rows: Rows) -> u64
```

Number of rows in `rows`.

</div>

<div class="ref-item" id="sql-RowsSlot"><a class="ref-name" href="#sql-RowsSlot">sql.RowsSlot</a><a class="ref-of" href="#of-sql-RowsSlot">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/batch.blood#L34" target="_blank" rel="noopener" title="sql.RowsSlot on GitHub">pkg/sql/batch.blood ↗</a></div>

```blood sig
pub struct sql.RowsSlot<T>
```

Typed handle for a `query_all` or `returning_all` operation queued on a specific `Batch`.
The phantom type parameter `T` carries the `Row` target type without storing a `T`.
Decode via `BatchResults.rows`.

<div class="ref-members" id="of-sql-RowsSlot">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="sql-RowsSlot-index" data-of="sql.RowsSlot"><a class="ref-name" href="#sql-RowsSlot-index">sql.RowsSlot.index</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/batch.blood#L41" target="_blank" rel="noopener" title="sql.RowsSlot.index on GitHub">pkg/sql/batch.blood ↗</a></div>

```blood sig
pub fn sql.RowsSlot.index<T>(s: RowsSlot<T>) -> u64
```

Zero-based position of `s` within its originating `Batch`.

</div>

<div class="ref-item" id="sql-Slot"><a class="ref-name" href="#sql-Slot">sql.Slot</a><a class="ref-of" href="#of-sql-Slot">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/params.blood#L17" target="_blank" rel="noopener" title="sql.Slot on GitHub">pkg/sql/params.blood ↗</a></div>

```blood sig
pub struct sql.Slot<P, T>
```

Typed placeholder slot pinned to parameter struct `P` and field type `T`.

<div class="ref-members" id="of-sql-Slot">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="sql-Slot-index" data-of="sql.Slot"><a class="ref-name" href="#sql-Slot-index">sql.Slot.index</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/params.blood#L23" target="_blank" rel="noopener" title="sql.Slot.index on GitHub">pkg/sql/params.blood ↗</a></div>

```blood sig
pub fn sql.Slot.index<P, T>(s: Slot<P, T>) -> u64 from {}
```

Zero-based field index represented by `s`.

</div>

<div class="ref-item" id="sql-sqlite-CheckpointStatus"><a class="ref-name" href="#sql-sqlite-CheckpointStatus">sql.sqlite.CheckpointStatus</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/sqlite/sqlite.blood#L17" target="_blank" rel="noopener" title="sql.sqlite.CheckpointStatus on GitHub">pkg/sql/sqlite/sqlite.blood ↗</a></div>

```blood sig
pub struct sql.sqlite.CheckpointStatus { busy: i64, log: i64, checkpointed: i64 }
```

Outcome returned by `PRAGMA wal_checkpoint`.
When the database is not in WAL mode (such as an in-memory database), `log` and `checkpointed`
are `-1`.

<div class="ref-item" id="sql-sqlite-MemoryOptions"><a class="ref-name" href="#sql-sqlite-MemoryOptions">sql.sqlite.MemoryOptions</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/sqlite/layer.blood#L71" target="_blank" rel="noopener" title="sql.sqlite.MemoryOptions on GitHub">pkg/sql/sqlite/layer.blood ↗</a></div>

```blood sig
pub struct sql.sqlite.MemoryOptions { busy_ms: u64, stmt_cache: sql.StmtCache, migrations: std.Vec<sql.Migration> }
```

Configuration options for `MemoryWith`.
Pass fields as trailing labeled arguments (`sql.sqlite.MemoryWith(busy_ms: 100, stmt_cache: .Off)`
or `sql.sqlite.MemoryWith(migrations: migs)`), omit any field for its default, or pass `.{}`.

- `busy_ms: u64`: SQLite `busy_timeout` and pool checkout wait in milliseconds (defaults to `DEFAULT_BUSY_TIMEOUT_MS`).
- `stmt_cache: sql.StmtCache`: Per-connection prepared-statement cache policy (defaults to LRU capacity `DEFAULT_STMT_CACHE_CAP`). Passing `Lru { cap: 0 }` fails with `sql.Error.Usage` — use `StmtCache.Off` instead.
- `migrations: std.Vec<sql.Migration>`: Optional forward-only migrations applied via `sql.migrate` before entering the scope.

<div class="ref-item" id="sql-sqlite-OpenOptions"><a class="ref-name" href="#sql-sqlite-OpenOptions">sql.sqlite.OpenOptions</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/sqlite/layer.blood#L39" target="_blank" rel="noopener" title="sql.sqlite.OpenOptions on GitHub">pkg/sql/sqlite/layer.blood ↗</a></div>

```blood sig
pub struct sql.sqlite.OpenOptions { readers: u64, busy_ms: u64, stmt_cache: sql.StmtCache, trusted: bool, scratch: std.Option<str> }
```

Configuration options for `Open`.
Pass fields as trailing labeled arguments (`sql.sqlite.Open(path, readers: 4, busy_ms: 2_000)`,
`trusted: true`, `scratch: .Some(dir)`), omit any field for its default, or pass `.{}` for all
defaults.

- `readers: u64`: Read-only WAL reader connections (`0` uses the single writer).
- `busy_ms: u64`: SQLite `busy_timeout`, open-contention wait, poisoned-connection replacement retry wait, and pool checkout wait in milliseconds (defaults to `DEFAULT_BUSY_TIMEOUT_MS`). `Open` shares one budget across opening and configuring the writer and any initial WAL readers; poisoned writer and reader replacement each use a fresh budget. `0` and Wasm make a single attempt without timed retries.
- `stmt_cache: sql.StmtCache`: Per-connection prepared-statement cache policy (defaults to LRU capacity `DEFAULT_STMT_CACHE_CAP`). Passing `Lru { cap: 0 }` fails with `sql.Error.Usage` — use `StmtCache.Off` instead.
- `trusted: bool`: Strictly opt-in trusted writer mode (defaults to `false`). Opens the writer via `bsqlite.Database.open_rw_trusted` (when `scratch` is `.None`) or `bsqlite.Database.open_writer_trusted` (when `scratch` is `.Some`), skipping the full-DB B-tree/freelist admission walk and enabling trusted-gated secondary-index fast paths. Strictly for caller-vouched local databases; never use on untrusted or attacker-controlled files. Preserved across poisoned-writer replacement.
- `scratch: std.Option<str>`: Optional scratch directory for temporary spill files (defaults to `.None`). When `.None`, uses `open_rw` / `open_rw_trusted` (validates `path` and creates missing parent directories, spilling beside the DB). When `.Some(dir)`, uses `open_writer` / `open_writer_trusted` with `dir` directly (does not create missing parent directories; empty `""` selects the DB parent; embedded NUL fails `sql.Error.Usage`). Preserved across poisoned-writer replacement.

<div class="ref-item" id="sql-Stmt"><a class="ref-name" href="#sql-Stmt">sql.Stmt</a><a class="ref-of" href="#of-sql-Stmt">11 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/query.blood#L777" target="_blank" rel="noopener" title="sql.Stmt on GitHub">pkg/sql/query.blood ↗</a></div>

```blood sig
pub struct sql.Stmt
```

Lightweight reusable prepared-statement handle pairing rendered dialect-native SQL text with a
resolved `stmt_id` (`0` when created from a `PrepareMode.Never` query, deterministic non-zero
wyhash digest otherwise) for execution via `Db.run`.

Because `Db` has no `close_stmt` or `deallocate` operation — backend adapters (`sql.sqlite`,
`sql.pg`) manage prepared-statement lifetimes in their per-connection LRU caches keyed by
`(stmt_id, sql)` (plus parameter OIDs on PostgreSQL) — `Stmt` is a plain affine value with no
`close()` method and can be reused across repeated calls and loops without cloning.

Inside `provide { sql.InTx(tx.id()) }`, `stmt_id` is preserved through `Db.run` (unless `0`
from `PrepareMode.Never` or disabled pool-wide via `StmtCache.Off`).

<div class="ref-members" id="of-sql-Stmt">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="sql-Stmt-exec" data-of="sql.Stmt"><a class="ref-name" href="#sql-Stmt-exec">sql.Stmt.exec</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/query.blood#L813" target="_blank" rel="noopener" title="sql.Stmt.exec on GitHub">pkg/sql/query.blood ↗</a></div>

```blood sig
pub fn sql.Stmt.exec(st: Stmt, params: [Val]) -> i64 needs { Db } fails { Error }
```

Execute `st` with `params` via `Db.run(TxScope.Auto, BatchKind.Exec, ...)`, returning the
affected row count.

<div class="ref-item" id="sql-Stmt-id" data-of="sql.Stmt"><a class="ref-name" href="#sql-Stmt-id">sql.Stmt.id</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/query.blood#L809" target="_blank" rel="noopener" title="sql.Stmt.id on GitHub">pkg/sql/query.blood ↗</a></div>

```blood sig
pub fn sql.Stmt.id(st: Stmt) -> u64
```

Return the resolved statement identifier attached to `st` (`0` when created from a
`PrepareMode.Never` query; deterministic non-zero wyhash digest otherwise).

<div class="ref-item" id="sql-Stmt-query_as" data-of="sql.Stmt"><a class="ref-name" href="#sql-Stmt-query_as">sql.Stmt.query_as</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/query.blood#L818" target="_blank" rel="noopener" title="sql.Stmt.query_as on GitHub">pkg/sql/query.blood ↗</a></div>

```blood sig
pub fn sql.Stmt.query_as<T: Row>(st: Stmt, params: [Val]) -> Vec<T> needs { Db } fails { Error }
```

Execute `st` with `params` via `Db.run` and decode every returned row into `T`.

<div class="ref-item" id="sql-Stmt-query_one" data-of="sql.Stmt"><a class="ref-name" href="#sql-Stmt-query_one">sql.Stmt.query_one</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/query.blood#L825" target="_blank" rel="noopener" title="sql.Stmt.query_one on GitHub">pkg/sql/query.blood ↗</a></div>

```blood sig
pub fn sql.Stmt.query_one<T: Row>(st: Stmt, params: [Val]) -> T needs { Db } fails { Error }
```

Execute `st` with `params` via `Db.run` and decode the single returned row into `T`.
Fails with `Error.NotFound` on 0 rows and `Error.Decode` on more than 1 row.

<div class="ref-item" id="sql-Stmt-query_opt" data-of="sql.Stmt"><a class="ref-name" href="#sql-Stmt-query_opt">sql.Stmt.query_opt</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/query.blood#L832" target="_blank" rel="noopener" title="sql.Stmt.query_opt on GitHub">pkg/sql/query.blood ↗</a></div>

```blood sig
pub fn sql.Stmt.query_opt<T: Row>(st: Stmt, params: [Val]) -> Option<T> needs { Db } fails { Error }
```

Execute `st` with `params` via `Db.run` and decode at most one returned row into `T`.
Returns `None` on 0 rows and fails with `Error.Decode` on more than 1 row.

<div class="ref-item" id="sql-Stmt-returning_all" data-of="sql.Stmt"><a class="ref-name" href="#sql-Stmt-returning_all">sql.Stmt.returning_all</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/query.blood#L870" target="_blank" rel="noopener" title="sql.Stmt.returning_all on GitHub">pkg/sql/query.blood ↗</a></div>

```blood sig
pub fn sql.Stmt.returning_all<T: Row>(st: Stmt, params: [Val]) -> Vec<T> needs { Db } fails { Error }
```

Execute `st` with `params` via `Db.run(TxScope.Auto, BatchKind.Returning, ...)`, decoding every
returned row.

<div class="ref-item" id="sql-Stmt-returning_one" data-of="sql.Stmt"><a class="ref-name" href="#sql-Stmt-returning_one">sql.Stmt.returning_one</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/query.blood#L856" target="_blank" rel="noopener" title="sql.Stmt.returning_one on GitHub">pkg/sql/query.blood ↗</a></div>

```blood sig
pub fn sql.Stmt.returning_one<T: Row>(st: Stmt, params: [Val]) -> T needs { Db } fails { Error }
```

Execute `st` with `params` via `Db.run(TxScope.Auto, BatchKind.Returning, ...)` (so
`sql.ReadOnly` rejects it and `sql.sqlite` routes it to the writer, while preserving `stmt_id`),
decoding the single returned row.

<div class="ref-item" id="sql-Stmt-returning_opt" data-of="sql.Stmt"><a class="ref-name" href="#sql-Stmt-returning_opt">sql.Stmt.returning_opt</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/query.blood#L863" target="_blank" rel="noopener" title="sql.Stmt.returning_opt on GitHub">pkg/sql/query.blood ↗</a></div>

```blood sig
pub fn sql.Stmt.returning_opt<T: Row>(st: Stmt, params: [Val]) -> Option<T> needs { Db } fails { Error }
```

Execute `st` with `params` via `Db.run(TxScope.Auto, BatchKind.Returning, ...)`, decoding at
most one returned row.

<div class="ref-item" id="sql-Stmt-scalar" data-of="sql.Stmt"><a class="ref-name" href="#sql-Stmt-scalar">sql.Stmt.scalar</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/query.blood#L840" target="_blank" rel="noopener" title="sql.Stmt.scalar on GitHub">pkg/sql/query.blood ↗</a></div>

```blood sig
pub fn sql.Stmt.scalar<T: FromVal>(st: Stmt, params: [Val]) -> T needs { Db } fails { Error }
```

Execute `st` with `params` via `Db.run` and decode the single cell into `T`.
Expects exactly one row and one column (matching `sql.scalar`). Fails with `Error.NotFound`
on 0 rows and `Error.Decode` on more than 1 row, !=1 column, or a `FromVal` decode error.

<div class="ref-item" id="sql-Stmt-scalar_opt" data-of="sql.Stmt"><a class="ref-name" href="#sql-Stmt-scalar_opt">sql.Stmt.scalar_opt</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/query.blood#L848" target="_blank" rel="noopener" title="sql.Stmt.scalar_opt on GitHub">pkg/sql/query.blood ↗</a></div>

```blood sig
pub fn sql.Stmt.scalar_opt<T: FromVal>(st: Stmt, params: [Val]) -> Option<T> needs { Db } fails { Error }
```

Execute `st` with `params` via `Db.run` and decode zero or one single-column row into `T`.
Returns `None` on 0 rows or a single `NULL` cell (matching `sql.scalar_opt`), and fails with
`Error.Decode` on more than 1 row, !=1 column, or a `FromVal` decode error.

<div class="ref-item" id="sql-Stmt-sql" data-of="sql.Stmt"><a class="ref-name" href="#sql-Stmt-sql">sql.Stmt.sql</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/query.blood#L804" target="_blank" rel="noopener" title="sql.Stmt.sql on GitHub">pkg/sql/query.blood ↗</a></div>

```blood sig
pub fn sql.Stmt.sql(st: Stmt) -> str
```

Return a cloned copy of the rendered SQL text stored in `st`.

</div>

<div class="ref-item" id="sql-TableAttrs"><a class="ref-name" href="#sql-TableAttrs">sql.TableAttrs</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/table.blood#L385" target="_blank" rel="noopener" title="sql.TableAttrs on GitHub">pkg/sql/table.blood ↗</a></div>

```blood sig
pub struct sql.TableAttrs { name: str, pk: bool, column: str, unique: bool, sql_type: str, default_expr: str }
```

Attribute keys accepted by `@sql.Table(...)` on struct headers (`name` only) and fields.

- `name`: SQL table identifier (required once on the struct header; rejected on fields).
- `pk`: marks this field as the primary key (at most one; defaults to a field named `id`).
- `column`: explicit SQL column name for this field (defaults to the Blood field name).
  Note: because Blood exposes only `sql.Table`'s own attributes to `derive_table`, use
  `@sql.Table(column: "...")` rather than `@sql.Row(column: "...")` on `@derive(sql.Table)`.
- `unique`: emits `UNIQUE` on this column in `create_table_sql` and sets `ColumnDef.unique`.
- `sql_type`: explicit SQL column type override (validated against strict SQL type tokens);
  when omitted, custom `FromVal`/`ToVal` structs and enums default to `TEXT`.
- `default_expr`: explicit SQL `DEFAULT <expr>` literal or expression (validated strictly).

<div class="ref-item" id="sql-Template"><a class="ref-name" href="#sql-Template">sql.Template</a><a class="ref-of" href="#of-sql-Template">9 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/params.blood#L74" target="_blank" rel="noopener" title="sql.Template on GitHub">pkg/sql/params.blood ↗</a></div>

```blood sig
pub struct sql.Template<P>
```

Reusable, dialect-neutral parameterized SQL template bound to `P`.

Stores `n + 1` parameter-free `Query` segments (`parts`, preserving dialect-deferred identifier
holes) interleaved with `n` zero-based field indices (`slots`) into `P.encode_params(p)`. Any
deferred build error (invalid identifier, parameterized fragment, or out-of-range slot index)
is kept in `err` and surfaced by `bind`, `build`, and every execution helper without calling `Db`.

<div class="ref-members" id="of-sql-Template">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="sql-Template-bind" data-of="sql.Template"><a class="ref-name" href="#sql-Template-bind">sql.Template.bind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/params.blood#L224" target="_blank" rel="noopener" title="sql.Template.bind on GitHub">pkg/sql/params.blood ↗</a></div>

```blood sig
pub fn sql.Template.bind<P: Params>(t: Template<P>, p: P) -> Query from {}
```

Bind `p` to `t`, producing a dialect-neutral `Query`.
Template errors are checked before encoding `p`. All fields of `P` are encoded once via
`P.encode_params(p)` even when a slot is omitted from `t`, so an overflowing field (such as
`u64.MAX`) fails deterministically regardless of which slots are referenced. Encoding failures
and template errors are deferred on the returned `Query` and surfaced by `build` and every
execution helper without calling `Db`.

<div class="ref-item" id="sql-Template-build" data-of="sql.Template"><a class="ref-name" href="#sql-Template-build">sql.Template.build</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/params.blood#L270" target="_blank" rel="noopener" title="sql.Template.build on GitHub">pkg/sql/params.blood ↗</a></div>

```blood sig
pub fn sql.Template.build<P: Params>(t: Template<P>, p: P, dialect: Dialect) -> (str, Vec<Val>) fails { Error }
```

Bind `p` to `t` and render the dialect-native `(sql, params)` pair.

<div class="ref-item" id="sql-Template-exec" data-of="sql.Template"><a class="ref-name" href="#sql-Template-exec">sql.Template.exec</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/params.blood#L275" target="_blank" rel="noopener" title="sql.Template.exec on GitHub">pkg/sql/params.blood ↗</a></div>

```blood sig
pub fn sql.Template.exec<P: Params>(t: Template<P>, p: P) -> i64 needs { Db } fails { Error }
```

Bind `p` to `t` and execute via `Query.exec`, returning the affected row count.

<div class="ref-item" id="sql-Template-is_ok" data-of="sql.Template"><a class="ref-name" href="#sql-Template-is_ok">sql.Template.is_ok</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/params.blood#L208" target="_blank" rel="noopener" title="sql.Template.is_ok on GitHub">pkg/sql/params.blood ↗</a></div>

```blood sig
pub fn sql.Template.is_ok<P>(t: Template<P>) -> bool from {}
```

True when `t` holds no deferred build error.

<div class="ref-item" id="sql-Template-query_as" data-of="sql.Template"><a class="ref-name" href="#sql-Template-query_as">sql.Template.query_as</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/params.blood#L280" target="_blank" rel="noopener" title="sql.Template.query_as on GitHub">pkg/sql/params.blood ↗</a></div>

```blood sig
pub fn sql.Template.query_as<P: Params, R: Row>(t: Template<P>, p: P) -> Vec<R> needs { Db } fails { Error }
```

Bind `p` to `t` and execute via `Query.query_as<R>`.

<div class="ref-item" id="sql-Template-query_one" data-of="sql.Template"><a class="ref-name" href="#sql-Template-query_one">sql.Template.query_one</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/params.blood#L285" target="_blank" rel="noopener" title="sql.Template.query_one on GitHub">pkg/sql/params.blood ↗</a></div>

```blood sig
pub fn sql.Template.query_one<P: Params, R: Row>(t: Template<P>, p: P) -> R needs { Db } fails { Error }
```

Bind `p` to `t` and execute via `Query.query_one<R>`.

<div class="ref-item" id="sql-Template-query_opt" data-of="sql.Template"><a class="ref-name" href="#sql-Template-query_opt">sql.Template.query_opt</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/params.blood#L290" target="_blank" rel="noopener" title="sql.Template.query_opt on GitHub">pkg/sql/params.blood ↗</a></div>

```blood sig
pub fn sql.Template.query_opt<P: Params, R: Row>(t: Template<P>, p: P) -> Option<R> needs { Db } fails { Error }
```

Bind `p` to `t` and execute via `Query.query_opt<R>`.

<div class="ref-item" id="sql-Template-scalar" data-of="sql.Template"><a class="ref-name" href="#sql-Template-scalar">sql.Template.scalar</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/params.blood#L295" target="_blank" rel="noopener" title="sql.Template.scalar on GitHub">pkg/sql/params.blood ↗</a></div>

```blood sig
pub fn sql.Template.scalar<P: Params, R: FromVal>(t: Template<P>, p: P) -> R needs { Db } fails { Error }
```

Bind `p` to `t` and execute via `Query.scalar<R>`.

<div class="ref-item" id="sql-Template-slot_count" data-of="sql.Template"><a class="ref-name" href="#sql-Template-slot_count">sql.Template.slot_count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/params.blood#L214" target="_blank" rel="noopener" title="sql.Template.slot_count on GitHub">pkg/sql/params.blood ↗</a></div>

```blood sig
pub fn sql.Template.slot_count<P>(t: Template<P>) -> u64 from {}
```

Number of placeholder occurrences in `t` (`0` when `t` holds a deferred error).

</div>

<div class="ref-item" id="sql-TemplateBuilder"><a class="ref-name" href="#sql-TemplateBuilder">sql.TemplateBuilder</a><a class="ref-of" href="#of-sql-TemplateBuilder">8 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/params.blood#L81" target="_blank" rel="noopener" title="sql.TemplateBuilder on GitHub">pkg/sql/params.blood ↗</a></div>

```blood sig
pub struct sql.TemplateBuilder<P>
```

Incremental builder passed to the closure of `sql.tmpl<P>`.

<div class="ref-members" id="of-sql-TemplateBuilder">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="sql-TemplateBuilder-col" data-of="sql.TemplateBuilder"><a class="ref-name" href="#sql-TemplateBuilder-col">sql.TemplateBuilder.col</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/params.blood#L122" target="_blank" rel="noopener" title="sql.TemplateBuilder.col on GitHub">pkg/sql/params.blood ↗</a></div>

```blood sig
pub fn sql.TemplateBuilder.col<P, T>(mut b: TemplateBuilder<P>, c: Col<T>)
```

Append a validated, static-shape, dialect-deferred column identifier from `c`.

<div class="ref-item" id="sql-TemplateBuilder-finish" data-of="sql.TemplateBuilder"><a class="ref-name" href="#sql-TemplateBuilder-finish">sql.TemplateBuilder.finish</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/params.blood#L185" target="_blank" rel="noopener" title="sql.TemplateBuilder.finish on GitHub">pkg/sql/params.blood ↗</a></div>

```blood sig
pub fn sql.TemplateBuilder.finish<P>(move b: TemplateBuilder<P>) -> Template<P>
```

Consume `b` and produce the compiled `Template<P>` without cloning.

<div class="ref-item" id="sql-TemplateBuilder-fragment" data-of="sql.TemplateBuilder"><a class="ref-name" href="#sql-TemplateBuilder-fragment">sql.TemplateBuilder.fragment</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/params.blood#L135" target="_blank" rel="noopener" title="sql.TemplateBuilder.fragment on GitHub">pkg/sql/params.blood ↗</a></div>

```blood sig
pub fn sql.TemplateBuilder.fragment<P>(mut b: TemplateBuilder<P>, q: Query)
```

Append a parameter-free `Query` fragment (such as `Todo.table()`, `Todo.cols()`,
`Todo.cols_as("t")`, `Col.of(c, "t")`, `sql.ident(...)`, or `sql.frag(...)`), preserving
any dialect-deferred identifier holes.
Propagates any deferred error on `q` (first error wins) and records `Error.Usage` if `q`
carries bound params.

<div class="ref-item" id="sql-TemplateBuilder-ident" data-of="sql.TemplateBuilder"><a class="ref-name" href="#sql-TemplateBuilder-ident">sql.TemplateBuilder.ident</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/params.blood#L112" target="_blank" rel="noopener" title="sql.TemplateBuilder.ident on GitHub">pkg/sql/params.blood ↗</a></div>

```blood sig
pub fn sql.TemplateBuilder.ident<P>(mut b: TemplateBuilder<P>, name: str)
```

Append a validated SQL identifier whose quote delimiter is deferred to `Query.build`
(`` `name` `` on `Dialect.Mysql`, `"name"` elsewhere).
Marks the segment dynamic-shape (matching `QueryBuilder.push_ident`) so bound queries skip
automatic prepared-statement caching unless `with_prepare(PrepareMode.Always)` is set.
Records `Error.Usage` if `name` fails `validate_ident`.

<div class="ref-item" id="sql-TemplateBuilder-lit" data-of="sql.TemplateBuilder"><a class="ref-name" href="#sql-TemplateBuilder-lit">sql.TemplateBuilder.lit</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/params.blood#L101" target="_blank" rel="noopener" title="sql.TemplateBuilder.lit on GitHub">pkg/sql/params.blood ↗</a></div>

```blood sig
pub fn sql.TemplateBuilder.lit<P>(mut b: TemplateBuilder<P>, s: str)
```

Append a trusted literal SQL chunk `s`. Ignored once `b` holds a deferred error.

<div class="ref-item" id="sql-TemplateBuilder-new" data-of="sql.TemplateBuilder"><a class="ref-name" href="#sql-TemplateBuilder-new">sql.TemplateBuilder.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/params.blood#L90" target="_blank" rel="noopener" title="sql.TemplateBuilder.new on GitHub">pkg/sql/params.blood ↗</a></div>

```blood sig
pub fn sql.TemplateBuilder.new<P>() -> TemplateBuilder<P> from {}
```

Create an empty `TemplateBuilder<P>`.

<div class="ref-item" id="sql-TemplateBuilder-record_error" data-of="sql.TemplateBuilder"><a class="ref-name" href="#sql-TemplateBuilder-record_error">sql.TemplateBuilder.record_error</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/params.blood#L172" target="_blank" rel="noopener" title="sql.TemplateBuilder.record_error on GitHub">pkg/sql/params.blood ↗</a></div>

```blood sig
pub fn sql.TemplateBuilder.record_error<P>(mut b: TemplateBuilder<P>, err: Error)
```

Record the first deferred `Error` on `b`; subsequent appends and errors are ignored.

<div class="ref-item" id="sql-TemplateBuilder-slot" data-of="sql.TemplateBuilder"><a class="ref-name" href="#sql-TemplateBuilder-slot">sql.TemplateBuilder.slot</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/params.blood#L155" target="_blank" rel="noopener" title="sql.TemplateBuilder.slot on GitHub">pkg/sql/params.blood ↗</a></div>

```blood sig
pub fn sql.TemplateBuilder.slot<P: Params, T>(mut b: TemplateBuilder<P>, s: Slot<P, T>)
```

Append a placeholder referencing field slot `s` of `P`.
May be called multiple times with the same slot and in any order.
Records `Error.Usage` if `s.index >= P.param_count()`.

</div>

<div class="ref-item" id="sql-Tx"><a class="ref-name" href="#sql-Tx">sql.Tx</a><a class="ref-of" href="#of-sql-Tx">12 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/tx.blood#L6" target="_blank" rel="noopener" title="sql.Tx on GitHub">pkg/sql/tx.blood ↗</a></div>

```blood sig
pub linear struct sql.Tx
```

Linear handle identifying an active transaction opened via `tx_with`.
Guaranteed to be consumed by `tx_with`'s `defer` rollback guard.

<div class="ref-members" id="of-sql-Tx">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="sql-Tx-exec" data-of="sql.Tx"><a class="ref-name" href="#sql-Tx-exec">sql.Tx.exec</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/tx.blood#L132" target="_blank" rel="noopener" title="sql.Tx.exec on GitHub">pkg/sql/tx.blood ↗</a></div>

```blood sig
pub fn sql.Tx.exec(tx: Tx, q: Query) -> i64 needs { Db } fails { Error }
```

Build `q` for `Db.dialect()`, execute it inside `tx` (forwarding its effective `stmt_id`),
and return the affected row count.

<div class="ref-item" id="sql-Tx-id" data-of="sql.Tx"><a class="ref-name" href="#sql-Tx-id">sql.Tx.id</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/tx.blood#L13" target="_blank" rel="noopener" title="sql.Tx.id on GitHub">pkg/sql/tx.blood ↗</a></div>

```blood sig
pub fn sql.Tx.id(tx: Tx) -> u64
```

Return the underlying backend transaction identifier (for passing to `sql.InTx`).

<div class="ref-item" id="sql-Tx-patch_one" data-of="sql.Tx"><a class="ref-name" href="#sql-Tx-patch_one">sql.Tx.patch_one</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/patch.blood#L274" target="_blank" rel="noopener" title="sql.Tx.patch_one on GitHub">pkg/sql/patch.blood ↗</a></div>

```blood sig
pub fn sql.Tx.patch_one<T: Table + Row, P: Patch, I: ToVal>(tx: Tx, id: I, patch: P) -> T needs { Db } fails { Error }
```

Like `patch_one`, executing inside `tx`.

<div class="ref-item" id="sql-Tx-patch_opt" data-of="sql.Tx"><a class="ref-name" href="#sql-Tx-patch_opt">sql.Tx.patch_opt</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/patch.blood#L283" target="_blank" rel="noopener" title="sql.Tx.patch_opt on GitHub">pkg/sql/patch.blood ↗</a></div>

```blood sig
pub fn sql.Tx.patch_opt<T: Table + Row, P: Patch, I: ToVal>(tx: Tx, id: I, patch: P) -> Option<T> needs { Db } fails { Error }
```

Like `patch_opt`, executing inside `tx`.

<div class="ref-item" id="sql-Tx-query_as" data-of="sql.Tx"><a class="ref-name" href="#sql-Tx-query_as">sql.Tx.query_as</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/tx.blood#L97" target="_blank" rel="noopener" title="sql.Tx.query_as on GitHub">pkg/sql/tx.blood ↗</a></div>

```blood sig
pub fn sql.Tx.query_as<T: Row>(tx: Tx, q: Query) -> Vec<T> needs { Db } fails { Error }
```

Build `q` for `Db.dialect()`, execute it inside `tx` (forwarding its effective `stmt_id`),
and decode every returned row into `T`. Fails without calling `Db` on a deferred error.

<div class="ref-item" id="sql-Tx-query_one" data-of="sql.Tx"><a class="ref-name" href="#sql-Tx-query_one">sql.Tx.query_one</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/tx.blood#L103" target="_blank" rel="noopener" title="sql.Tx.query_one on GitHub">pkg/sql/tx.blood ↗</a></div>

```blood sig
pub fn sql.Tx.query_one<T: Row>(tx: Tx, q: Query) -> T needs { Db } fails { Error }
```

Build `q` for `Db.dialect()`, execute it inside `tx`, and decode the single returned row into `T`.

<div class="ref-item" id="sql-Tx-query_opt" data-of="sql.Tx"><a class="ref-name" href="#sql-Tx-query_opt">sql.Tx.query_opt</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/tx.blood#L109" target="_blank" rel="noopener" title="sql.Tx.query_opt on GitHub">pkg/sql/tx.blood ↗</a></div>

```blood sig
pub fn sql.Tx.query_opt<T: Row>(tx: Tx, q: Query) -> Option<T> needs { Db } fails { Error }
```

Build `q` for `Db.dialect()`, execute it inside `tx`, and decode at most one returned row into `T`.

<div class="ref-item" id="sql-Tx-returning_all" data-of="sql.Tx"><a class="ref-name" href="#sql-Tx-returning_all">sql.Tx.returning_all</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/tx.blood#L152" target="_blank" rel="noopener" title="sql.Tx.returning_all on GitHub">pkg/sql/tx.blood ↗</a></div>

```blood sig
pub fn sql.Tx.returning_all<T: Row>(tx: Tx, q: Query) -> Vec<T> needs { Db } fails { Error }
```

Build `q` for `Db.dialect()`, execute a `RETURNING` statement inside `tx`, and decode every
returned row.

<div class="ref-item" id="sql-Tx-returning_one" data-of="sql.Tx"><a class="ref-name" href="#sql-Tx-returning_one">sql.Tx.returning_one</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/tx.blood#L138" target="_blank" rel="noopener" title="sql.Tx.returning_one on GitHub">pkg/sql/tx.blood ↗</a></div>

```blood sig
pub fn sql.Tx.returning_one<T: Row>(tx: Tx, q: Query) -> T needs { Db } fails { Error }
```

Build `q` for `Db.dialect()`, execute a `RETURNING` statement inside `tx`, and decode the
single returned row.

<div class="ref-item" id="sql-Tx-returning_opt" data-of="sql.Tx"><a class="ref-name" href="#sql-Tx-returning_opt">sql.Tx.returning_opt</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/tx.blood#L145" target="_blank" rel="noopener" title="sql.Tx.returning_opt on GitHub">pkg/sql/tx.blood ↗</a></div>

```blood sig
pub fn sql.Tx.returning_opt<T: Row>(tx: Tx, q: Query) -> Option<T> needs { Db } fails { Error }
```

Build `q` for `Db.dialect()`, execute a `RETURNING` statement inside `tx`, and decode at most
one returned row.

<div class="ref-item" id="sql-Tx-scalar" data-of="sql.Tx"><a class="ref-name" href="#sql-Tx-scalar">sql.Tx.scalar</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/tx.blood#L117" target="_blank" rel="noopener" title="sql.Tx.scalar on GitHub">pkg/sql/tx.blood ↗</a></div>

```blood sig
pub fn sql.Tx.scalar<T: FromVal>(tx: Tx, q: Query) -> T needs { Db } fails { Error }
```

Build `q` for `Db.dialect()`, execute it inside `tx` expecting one row with one column, decoded
via `FromVal`. Accepts empty `Rows.columns` metadata and rejects `columns.len() > 1`. Fails
with `Error.NotFound` on 0 rows and `Error.Decode` on >1 row, !=1 column, or decode error.

<div class="ref-item" id="sql-Tx-scalar_opt" data-of="sql.Tx"><a class="ref-name" href="#sql-Tx-scalar_opt">sql.Tx.scalar_opt</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/tx.blood#L125" target="_blank" rel="noopener" title="sql.Tx.scalar_opt on GitHub">pkg/sql/tx.blood ↗</a></div>

```blood sig
pub fn sql.Tx.scalar_opt<T: FromVal>(tx: Tx, q: Query) -> Option<T> needs { Db } fails { Error }
```

Build `q` for `Db.dialect()`, execute it inside `tx` expecting zero or one row with one column,
decoded via `FromVal`. Returns `None` on 0 rows or a `NULL` cell; fails with `Error.Decode`
on >1 row, !=1 column, or a `FromVal` decode error.

</div>

<div class="ref-item" id="sql-Update"><a class="ref-name" href="#sql-Update">sql.Update</a><a class="ref-of" href="#of-sql-Update">18 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/update.blood#L31" target="_blank" rel="noopener" title="sql.Update on GitHub">pkg/sql/update.blood ↗</a></div>

```blood sig
pub struct sql.Update
```

Safe, dialect-aware `UPDATE` statement builder.
Validates table, column, and `RETURNING` identifiers via `validate_ident` (emitting them
dialect-quoted: backticks on MySQL, double quotes elsewhere), rejects duplicate `SET` columns,
rejects empty `SET` lists, and rejects
unbounded `UPDATE` statements lacking a `WHERE` clause unless `allow_unbounded` is called.

<div class="ref-members" id="of-sql-Update">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="sql-Update-allow_unbounded" data-of="sql.Update"><a class="ref-name" href="#sql-Update-allow_unbounded">sql.Update.allow_unbounded</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/update.blood#L335" target="_blank" rel="noopener" title="sql.Update.allow_unbounded on GitHub">pkg/sql/update.blood ↗</a></div>

```blood sig
pub fn sql.Update.allow_unbounded(mut u: Update)
```

Explicitly permit building an `UPDATE` with zero `WHERE` clauses.

<div class="ref-item" id="sql-Update-build" data-of="sql.Update"><a class="ref-name" href="#sql-Update-build">sql.Update.build</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/update.blood#L483" target="_blank" rel="noopener" title="sql.Update.build on GitHub">pkg/sql/update.blood ↗</a></div>

```blood sig
pub fn sql.Update.build(u: Update, dialect: Dialect) -> (str, Vec<Val>) fails { Error }
```

Build the parameterized `UPDATE` statement for `dialect` without consuming `u`.
Fails with `Error.Usage` if zero columns are set, if no `WHERE` clause was added without
calling `allow_unbounded`, if `dialect` is `Sqlite`, `Mysql`, or `Duckdb` and two `SET`
columns differ only by ASCII case, if `RETURNING` is requested when
`!dialect.caps().has_returning` (such as `Dialect.Mysql`), or if `set_default` is used when
`!dialect.caps().has_set_default` (such as `Dialect.Sqlite`). Also fails with
`Error.Syntax { at }` (offset relative to the rendered fragment) if a `where_query` fragment
contains an unterminated literal, identifier, dollar-quote, or block comment.

<div class="ref-item" id="sql-Update-exec" data-of="sql.Update"><a class="ref-name" href="#sql-Update-exec">sql.Update.exec</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/update.blood#L489" target="_blank" rel="noopener" title="sql.Update.exec on GitHub">pkg/sql/update.blood ↗</a></div>

```blood sig
pub fn sql.Update.exec(u: Update) -> i64 needs { Db } fails { Error }
```

Build `u` for `Db.dialect()` and execute it via `Db.run`, auto-caching the statement when
`u` is static-shape (no dynamic-shape `where_query` predicates).

<div class="ref-item" id="sql-Update-is_empty" data-of="sql.Update"><a class="ref-name" href="#sql-Update-is_empty">sql.Update.is_empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/update.blood#L359" target="_blank" rel="noopener" title="sql.Update.is_empty on GitHub">pkg/sql/update.blood ↗</a></div>

```blood sig
pub fn sql.Update.is_empty(u: Update) -> bool
```

True when zero `SET` assignments have been recorded.

<div class="ref-item" id="sql-Update-new" data-of="sql.Update"><a class="ref-name" href="#sql-Update-new">sql.Update.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/update.blood#L44" target="_blank" rel="noopener" title="sql.Update.new on GitHub">pkg/sql/update.blood ↗</a></div>

```blood sig
pub fn sql.Update.new(table: str) -> Update fails { Error }
```

Start a new `UPDATE` targeting `table`. Fails with `Error.Usage` if `table` is invalid.

<div class="ref-item" id="sql-Update-returning" data-of="sql.Update"><a class="ref-name" href="#sql-Update-returning">sql.Update.returning</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/update.blood#L341" target="_blank" rel="noopener" title="sql.Update.returning on GitHub">pkg/sql/update.blood ↗</a></div>

```blood sig
pub fn sql.Update.returning(mut u: Update, cols: [str]) fails { Error }
```

Append `RETURNING "c1", "c2", ...`. Fails with `Error.Usage` if `cols` is empty or
contains an invalid identifier.

<div class="ref-item" id="sql-Update-returning_all" data-of="sql.Update"><a class="ref-name" href="#sql-Update-returning_all">sql.Update.returning_all</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/update.blood#L515" target="_blank" rel="noopener" title="sql.Update.returning_all on GitHub">pkg/sql/update.blood ↗</a></div>

```blood sig
pub fn sql.Update.returning_all<T: Row>(u: Update) -> Vec<T> needs { Db } fails { Error }
```

Build `u` for `Db.dialect()` and execute it with `RETURNING` via `Db.run`, auto-caching when
`u` is static-shape. Defaults to `RETURNING <T.columns()>` when neither `returning` nor
`returning_star` was set.

<div class="ref-item" id="sql-Update-returning_one" data-of="sql.Update"><a class="ref-name" href="#sql-Update-returning_one">sql.Update.returning_one</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/update.blood#L497" target="_blank" rel="noopener" title="sql.Update.returning_one on GitHub">pkg/sql/update.blood ↗</a></div>

```blood sig
pub fn sql.Update.returning_one<T: Row>(u: Update) -> T needs { Db } fails { Error }
```

Build `u` for `Db.dialect()` and execute it with `RETURNING` via `Db.run`, auto-caching when
`u` is static-shape. Defaults to `RETURNING <T.columns()>` when neither `returning` nor
`returning_star` was set.

<div class="ref-item" id="sql-Update-returning_opt" data-of="sql.Update"><a class="ref-name" href="#sql-Update-returning_opt">sql.Update.returning_opt</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/update.blood#L506" target="_blank" rel="noopener" title="sql.Update.returning_opt on GitHub">pkg/sql/update.blood ↗</a></div>

```blood sig
pub fn sql.Update.returning_opt<T: Row>(u: Update) -> Option<T> needs { Db } fails { Error }
```

Build `u` for `Db.dialect()` and execute it with `RETURNING` via `Db.run`, auto-caching when
`u` is static-shape. Defaults to `RETURNING <T.columns()>` when neither `returning` nor
`returning_star` was set.

<div class="ref-item" id="sql-Update-returning_star" data-of="sql.Update"><a class="ref-name" href="#sql-Update-returning_star">sql.Update.returning_star</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/update.blood#L353" target="_blank" rel="noopener" title="sql.Update.returning_star on GitHub">pkg/sql/update.blood ↗</a></div>

```blood sig
pub fn sql.Update.returning_star(mut u: Update)
```

Append `RETURNING *`.

<div class="ref-item" id="sql-Update-set" data-of="sql.Update"><a class="ref-name" href="#sql-Update-set">sql.Update.set</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/update.blood#L124" target="_blank" rel="noopener" title="sql.Update.set on GitHub">pkg/sql/update.blood ↗</a></div>

```blood sig
pub fn sql.Update.set(mut u: Update, col: str, move val: Val) fails { Error }
```

Assign `"col" = <placeholder>` bound to `val`.
Fails with `Error.Usage` if `col` is invalid or was already assigned in `u`.

<div class="ref-item" id="sql-Update-set_count" data-of="sql.Update"><a class="ref-name" href="#sql-Update-set_count">sql.Update.set_count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/update.blood#L363" target="_blank" rel="noopener" title="sql.Update.set_count on GitHub">pkg/sql/update.blood ↗</a></div>

```blood sig
pub fn sql.Update.set_count(u: Update) -> u64
```

Number of recorded `SET` assignments.

<div class="ref-item" id="sql-Update-set_default" data-of="sql.Update"><a class="ref-name" href="#sql-Update-set_default">sql.Update.set_default</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/update.blood#L137" target="_blank" rel="noopener" title="sql.Update.set_default on GitHub">pkg/sql/update.blood ↗</a></div>

```blood sig
pub fn sql.Update.set_default(mut u: Update, col: str) fails { Error }
```

Assign `"col" = DEFAULT` (or backtick-quoted on MySQL) without consuming a bind parameter slot.
Fails with `Error.Usage` if `col` is invalid or was already assigned in `u`. Building for a
dialect where `!dialect.caps().has_set_default` (such as SQLite) fails with `Error.Usage`.

<div class="ref-item" id="sql-Update-set_if_some" data-of="sql.Update"><a class="ref-name" href="#sql-Update-set_if_some">sql.Update.set_if_some</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/update.blood#L212" target="_blank" rel="noopener" title="sql.Update.set_if_some on GitHub">pkg/sql/update.blood ↗</a></div>

```blood sig
pub fn sql.Update.set_if_some<T: ToVal>(mut u: Update, col: str, opt: Option<T>) fails { Error }
```

Assign `col` when `opt` is `.Some(v)`; skips `.None` (still validating `col`).

<div class="ref-item" id="sql-Update-set_null" data-of="sql.Update"><a class="ref-name" href="#sql-Update-set_null">sql.Update.set_null</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/update.blood#L130" target="_blank" rel="noopener" title="sql.Update.set_null on GitHub">pkg/sql/update.blood ↗</a></div>

```blood sig
pub fn sql.Update.set_null(mut u: Update, col: str) fails { Error }
```

Assign `"col" = NULL` without consuming a bind parameter slot.
Fails with `Error.Usage` if `col` is invalid or was already assigned in `u`.

<div class="ref-item" id="sql-Update-set_patch" data-of="sql.Update"><a class="ref-name" href="#sql-Update-set_patch">sql.Update.set_patch</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/update.blood#L149" target="_blank" rel="noopener" title="sql.Update.set_patch on GitHub">pkg/sql/update.blood ↗</a></div>

```blood sig
pub fn sql.Update.set_patch<F: PatchField>(mut u: Update, col: str, p: F, not_null: bool = false) fails { Error }
```

Apply a `PatchField` (`std.FieldPatch<T>` or `sql.FieldPatch<T>`) for `col`.
`.Unchanged` skips the column (still validating `col`). `.Default` (on `sql.FieldPatch<T>`)
emits `"col" = DEFAULT` with no bind slot (rejected at build time on dialects where
`!dialect.caps().has_set_default`, such as SQLite). When `not_null` is `false` (default),
`.Clear` and any `.Set` encoding to `Val.Null` (such as `.Set(.None)` on `Option<T>`) emit
`"col" = NULL` with no bind slot; when `not_null` is `true`, they fail with
`Error.Constraint` (while `.Default` stays allowed). `.Set(v)` binds the converted `Val`.

<div class="ref-item" id="sql-Update-where_eq" data-of="sql.Update"><a class="ref-name" href="#sql-Update-where_eq">sql.Update.where_eq</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/update.blood#L229" target="_blank" rel="noopener" title="sql.Update.where_eq on GitHub">pkg/sql/update.blood ↗</a></div>

```blood sig
pub fn sql.Update.where_eq(mut u: Update, col: str, move val: Val) fails { Error }
```

Append a `"col" = <placeholder>` predicate joined with `AND`.

<div class="ref-item" id="sql-Update-where_query" data-of="sql.Update"><a class="ref-name" href="#sql-Update-where_query">sql.Update.where_query</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/update.blood#L322" target="_blank" rel="noopener" title="sql.Update.where_query on GitHub">pkg/sql/update.blood ↗</a></div>

```blood sig
pub fn sql.Update.where_query(mut u: Update, q: Query) fails { Error }
```

Append a dialect-neutral `Query` `WHERE` predicate joined with `AND` (wrapped in
parentheses when more than one `WHERE` predicate is present).
Fails with `q`'s deferred error (if any), or `Error.Usage` if `q` is empty or contains
only ASCII whitespace with no bound parameters or deferred identifiers (clause-joiner guard
markers do not count; comment-only predicates are not rejected eagerly).
During `build`, each rendered fragment is scanned with `dialect`'s quoting and comment rules:
unterminated literals, identifiers, dollar-quotes, or block comments (non-nested on
SQLite/MySQL, nested on PostgreSQL/DuckDB) fail with `Error.Syntax { at }` (offset relative
to the rendered fragment), and an unterminated trailing line comment (`--`, requiring trailing
whitespace/control/EOF on MySQL; plus `#` on MySQL; `--` also ends at `\r` on
PostgreSQL/DuckDB) is terminated with `\n` so it cannot swallow `)`, `AND`, or `RETURNING`.
Assumes default server settings (MySQL `ANSI_QUOTES` and `NO_BACKSLASH_ESCAPES` off, with
`/*!...*/` scanned as opaque non-nested block comments; PostgreSQL/DuckDB
`standard_conforming_strings = on`). Dynamic shape propagates so `Update` runners skip automatic
prepared-statement caching when `q` is dynamic-shape; `q`'s per-query `PrepareMode` is ignored
(matching `QueryBuilder.push_query`).

</div>


## Enums

<div class="ref-item" id="sql-BatchKind"><a class="ref-name" href="#sql-BatchKind">sql.BatchKind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/db.blood#L56" target="_blank" rel="noopener" title="sql.BatchKind on GitHub">pkg/sql/db.blood ↗</a></div>

```blood sig
pub enum sql.BatchKind { Exec, Query, Returning }
```

Execution kind for one statement in `Db.run` or `Db.run_batch`.

<div class="ref-item" id="sql-BatchOut"><a class="ref-name" href="#sql-BatchOut">sql.BatchOut</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/db.blood#L75" target="_blank" rel="noopener" title="sql.BatchOut on GitHub">pkg/sql/db.blood ↗</a></div>

```blood sig
pub enum sql.BatchOut { Exec { changes: i64 }, Rows { rows: Rows } }
```

Result of one `Db.run` call or one `BatchOp` entry returned by `Db.run_batch` in input order.

<div class="ref-item" id="sql-Dialect"><a class="ref-name" href="#sql-Dialect">sql.Dialect</a><a class="ref-of" href="#of-sql-Dialect">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/error.blood#L6" target="_blank" rel="noopener" title="sql.Dialect on GitHub">pkg/sql/error.blood ↗</a></div>

```blood sig
pub enum sql.Dialect { Sqlite, Postgres, Mysql, Duckdb }
```

SQL backend dialect exposed by a `Db` layer.

<div class="ref-members" id="of-sql-Dialect">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="sql-Dialect-caps" data-of="sql.Dialect"><a class="ref-name" href="#sql-Dialect-caps">sql.Dialect.caps</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/error.blood#L29" target="_blank" rel="noopener" title="sql.Dialect.caps on GitHub">pkg/sql/error.blood ↗</a></div>

```blood sig
pub fn sql.Dialect.caps(d: Dialect) -> DialectCaps
```

Return the static capability descriptor for `d`.

</div>

<div class="ref-item" id="sql-Dir"><a class="ref-name" href="#sql-Dir">sql.Dir</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/clause.blood#L302" target="_blank" rel="noopener" title="sql.Dir on GitHub">pkg/sql/clause.blood ↗</a></div>

```blood sig
pub enum sql.Dir { Asc, Desc }
```

Sort direction for `order` clauses.

<div class="ref-item" id="sql-Error"><a class="ref-name" href="#sql-Error">sql.Error</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/error.blood#L89" target="_blank" rel="noopener" title="sql.Error on GitHub">pkg/sql/error.blood ↗</a></div>

```blood sig
pub enum sql.Error { Connection, Busy, Timeout, UniqueViolation, ForeignKeyViolation, Constraint, Syntax { at: u64 }, NotFound, Decode, Transaction, MigrationMismatch { version: i64 }, Usage, Internal }
```

Uniform error set returned by `Db` operations, row decoders, and transaction helpers.

<div class="ref-item" id="sql-FieldPatch"><a class="ref-name" href="#sql-FieldPatch">sql.FieldPatch</a><a class="ref-of" href="#of-sql-FieldPatch">5 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/patch.blood#L86" target="_blank" rel="noopener" title="sql.FieldPatch on GitHub">pkg/sql/patch.blood ↗</a></div>

```blood sig
pub enum sql.FieldPatch<T> { Unchanged, Clear, Default, Set { value: T } }
```

Four-state SQL column patch extending `std.FieldPatch<T>` with `.Default`
(emitting `SET "col" = DEFAULT` or backtick-quoted on MySQL).
Use `std.FieldPatch<T>` when sharing a struct directly with `std.Json`; use
`sql.FieldPatch<T>` when a column may also be reset to its SQL `DEFAULT`.

<div class="ref-members" id="of-sql-FieldPatch">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="sql-FieldPatch-from_std" data-of="sql.FieldPatch"><a class="ref-name" href="#sql-FieldPatch-from_std">sql.FieldPatch.from_std</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/patch.blood#L119" target="_blank" rel="noopener" title="sql.FieldPatch.from_std on GitHub">pkg/sql/patch.blood ↗</a></div>

```blood sig
pub fn sql.FieldPatch.from_std<T: ?Discard>(move p: std.FieldPatch<T>) -> FieldPatch<T>
```

Widen a three-state `std.FieldPatch<T>` into a `sql.FieldPatch<T>`.

<div class="ref-item" id="sql-FieldPatch-is_clear" data-of="sql.FieldPatch"><a class="ref-name" href="#sql-FieldPatch-is_clear">sql.FieldPatch.is_clear</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/patch.blood#L101" target="_blank" rel="noopener" title="sql.FieldPatch.is_clear on GitHub">pkg/sql/patch.blood ↗</a></div>

```blood sig
pub fn sql.FieldPatch.is_clear<T: ?Discard>(p: FieldPatch<T>) -> bool
```

True iff `p` is `FieldPatch.Clear`.

<div class="ref-item" id="sql-FieldPatch-is_default" data-of="sql.FieldPatch"><a class="ref-name" href="#sql-FieldPatch-is_default">sql.FieldPatch.is_default</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/patch.blood#L107" target="_blank" rel="noopener" title="sql.FieldPatch.is_default on GitHub">pkg/sql/patch.blood ↗</a></div>

```blood sig
pub fn sql.FieldPatch.is_default<T: ?Discard>(p: FieldPatch<T>) -> bool
```

True iff `p` is `FieldPatch.Default`.

<div class="ref-item" id="sql-FieldPatch-is_set" data-of="sql.FieldPatch"><a class="ref-name" href="#sql-FieldPatch-is_set">sql.FieldPatch.is_set</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/patch.blood#L113" target="_blank" rel="noopener" title="sql.FieldPatch.is_set on GitHub">pkg/sql/patch.blood ↗</a></div>

```blood sig
pub fn sql.FieldPatch.is_set<T: ?Discard>(p: FieldPatch<T>) -> bool
```

True iff `p` is `FieldPatch.Set`.

<div class="ref-item" id="sql-FieldPatch-is_unchanged" data-of="sql.FieldPatch"><a class="ref-name" href="#sql-FieldPatch-is_unchanged">sql.FieldPatch.is_unchanged</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/patch.blood#L95" target="_blank" rel="noopener" title="sql.FieldPatch.is_unchanged on GitHub">pkg/sql/patch.blood ↗</a></div>

```blood sig
pub fn sql.FieldPatch.is_unchanged<T: ?Discard>(p: FieldPatch<T>) -> bool
```

True iff `p` is `FieldPatch.Unchanged`.

</div>

<div class="ref-item" id="sql-ForeignKeysMode"><a class="ref-name" href="#sql-ForeignKeysMode">sql.ForeignKeysMode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/db.blood#L92" target="_blank" rel="noopener" title="sql.ForeignKeysMode on GitHub">pkg/sql/db.blood ↗</a></div>

```blood sig
pub enum sql.ForeignKeysMode { Off, On }
```

SQLite `PRAGMA foreign_keys` mode requested for `Db.begin_with_foreign_keys`.

<div class="ref-item" id="sql-Nulls"><a class="ref-name" href="#sql-Nulls">sql.Nulls</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/clause.blood#L310" target="_blank" rel="noopener" title="sql.Nulls on GitHub">pkg/sql/clause.blood ↗</a></div>

```blood sig
pub enum sql.Nulls { First, Last }
```

Placement of SQL `NULL` values for `order` clauses.
Emitted explicitly so SQLite and PostgreSQL produce identical sort orders for `NULL` cells.

<div class="ref-item" id="sql-PrepareMode"><a class="ref-name" href="#sql-PrepareMode">sql.PrepareMode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/db.blood#L38" target="_blank" rel="noopener" title="sql.PrepareMode on GitHub">pkg/sql/db.blood ↗</a></div>

```blood sig
pub enum sql.PrepareMode { Auto, Always, Never }
```

Prepared-statement strategy for `Query`.

- `Auto` (default): static-shape queries auto-hash to a deterministic non-zero `stmt_id` for
  per-connection caching; dynamic-shape queries (such as `sql.ident`, `sql.list`, or
  `sql.unsafe_raw`) run uncached (`stmt_id = 0`).
- `Always`: auto-hash even dynamic-shape queries (use only for bounded query shapes so caches do
  not churn).
- `Never`: always run uncached (`stmt_id = 0`), including when calling `Query.prepare`.

To disable prepared-statement caching pool-wide (for example behind transaction-pooled proxies
such as PgBouncer), configure `StmtCache.Off` on the backend adapter pool.

<div class="ref-item" id="sql-RecordedCall"><a class="ref-name" href="#sql-RecordedCall">sql.RecordedCall</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/recorder.blood#L6" target="_blank" rel="noopener" title="sql.RecordedCall on GitHub">pkg/sql/recorder.blood ↗</a></div>

```blood sig
pub enum sql.RecordedCall { Dialect, Query { sql: str, params: std.Vec<Val> }, Exec { sql: str, params: std.Vec<Val> }, ExecScript { sql: str }, Returning { sql: str, params: std.Vec<Val> }, Begin { mode: TxMode }, BeginWithForeignKeys { mode: ForeignKeysMode }, Commit { tx_id: u64 }, Rollback { tx_id: u64 }, TxQuery { tx_id: u64, sql: str, params: std.Vec<Val> }, TxExec { tx_id: u64, sql: str, params: std.Vec<Val> }, TxReturning { tx_id: u64, sql: str, params: std.Vec<Val> } }
```

One `Db` call captured by `Recorder`, including exact SQL strings and cloned bound values.

<div class="ref-item" id="sql-SavepointOp"><a class="ref-name" href="#sql-SavepointOp">sql.SavepointOp</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/db.blood#L99" target="_blank" rel="noopener" title="sql.SavepointOp on GitHub">pkg/sql/db.blood ↗</a></div>

```blood sig
pub enum sql.SavepointOp { Save, Release, Rollback }
```

Managed savepoint lifecycle operation executed by `Db.run_savepoint` and `InTx`'s private `in_tx_savepoint` hook.

- `Save`: `SAVEPOINT sp_<seq>`.
- `Release`: `RELEASE SAVEPOINT sp_<seq>`.
- `Rollback`: `ROLLBACK TO SAVEPOINT sp_<seq>`.

<div class="ref-item" id="sql-sqlite-CheckpointMode"><a class="ref-name" href="#sql-sqlite-CheckpointMode">sql.sqlite.CheckpointMode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/sqlite/sqlite.blood#L6" target="_blank" rel="noopener" title="sql.sqlite.CheckpointMode on GitHub">pkg/sql/sqlite/sqlite.blood ↗</a></div>

```blood sig
pub enum sql.sqlite.CheckpointMode { Passive, Full, Restart, Truncate }
```

WAL checkpoint mode accepted by `Sqlite.wal_checkpoint_mode`.

<div class="ref-item" id="sql-Step"><a class="ref-name" href="#sql-Step">sql.Step</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/bulk.blood#L15" target="_blank" rel="noopener" title="sql.Step on GitHub">pkg/sql/bulk.blood ↗</a></div>

```blood sig
pub enum sql.Step { Continue, Stop }
```

Control signal returned by `sql.each` to continue iterating or stop immediately.

<div class="ref-item" id="sql-StmtCache"><a class="ref-name" href="#sql-StmtCache">sql.StmtCache</a><a class="ref-of" href="#of-sql-StmtCache">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/db.blood#L8" target="_blank" rel="noopener" title="sql.StmtCache on GitHub">pkg/sql/db.blood ↗</a></div>

```blood sig
pub enum sql.StmtCache { Off, Lru { cap: u64 } }
```

Per-connection prepared-statement cache policy shared across backend adapters.
Use `Off` when connecting through transaction-pooled proxies such as PgBouncer without
protocol-level prepared-statement multiplexing.

<div class="ref-members" id="of-sql-StmtCache">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="sql-StmtCache-cap" data-of="sql.StmtCache"><a class="ref-name" href="#sql-StmtCache-cap">sql.StmtCache.cap</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/db.blood#L16" target="_blank" rel="noopener" title="sql.StmtCache.cap on GitHub">pkg/sql/db.blood ↗</a></div>

```blood sig
pub fn sql.StmtCache.cap(cache: StmtCache) -> u64 fails { Error }
```

Return the maximum number of cached statements permitted by `cache` (`0` when `Off`).
Fails with `Error.Usage` for `Lru { cap: 0 }` — pass `StmtCache.Off` instead.

</div>

<div class="ref-item" id="sql-TxMode"><a class="ref-name" href="#sql-TxMode">sql.TxMode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/error.blood#L80" target="_blank" rel="noopener" title="sql.TxMode on GitHub">pkg/sql/error.blood ↗</a></div>

```blood sig
pub enum sql.TxMode { Deferred, Immediate, Exclusive, ReadOnly }
```

Lock acquisition mode requested when starting a transaction via `tx_with` or `Db.begin`.

<div class="ref-item" id="sql-TxScope"><a class="ref-name" href="#sql-TxScope">sql.TxScope</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/db.blood#L46" target="_blank" rel="noopener" title="sql.TxScope on GitHub">pkg/sql/db.blood ↗</a></div>

```blood sig
pub enum sql.TxScope { Auto, In (u64) }
```

Transaction execution scope for `Db.run` and `Db.run_batch`.

- `Auto`: Execute outside an explicit transaction handle (autocommit on top-level `Db`, or on the enclosing transaction when rebound by `InTx`).
- `In (u64)`: Execute inside the active transaction or savepoint handle returned by `Db.begin`.

<div class="ref-item" id="sql-Val"><a class="ref-name" href="#sql-Val">sql.Val</a><a class="ref-of" href="#of-sql-Val">7 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/value.blood#L7" target="_blank" rel="noopener" title="sql.Val on GitHub">pkg/sql/value.blood ↗</a></div>

```blood sig
pub enum sql.Val { Null, Bool (bool), Int (i64), Real (f64), Text (str), Bytes (std.Vec<u8>), Ext { dialect: Dialect, tag: u32, binary: bool, bytes: std.Vec<u8> } }
```

UTF-8 application-level SQL value.
Backends validate UTF-8 at the boundary; raw non-UTF-8 text stays on backend-specific APIs.

<div class="ref-members" id="of-sql-Val">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="sql-Val-as_bool" data-of="sql.Val"><a class="ref-name" href="#sql-Val-as_bool">sql.Val.as_bool</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/value.blood#L59" target="_blank" rel="noopener" title="sql.Val.as_bool on GitHub">pkg/sql/value.blood ↗</a></div>

```blood sig
pub fn sql.Val.as_bool(v: Val) -> Option<bool>
```

Extract a boolean from `Val.Bool`, or from `Val.Int(0)` / `Val.Int(1)` for backends without
a dedicated boolean storage class (such as SQLite). Other integers and variants return `None`.

<div class="ref-item" id="sql-Val-as_bytes" data-of="sql.Val"><a class="ref-name" href="#sql-Val-as_bytes">sql.Val.as_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/value.blood#L100" target="_blank" rel="noopener" title="sql.Val.as_bytes on GitHub">pkg/sql/value.blood ↗</a></div>

```blood sig
pub fn sql.Val.as_bytes(v: Val) -> Option<[u8]>
```

Borrow the byte slice of `Val.Bytes`, without coercing other variants.

<div class="ref-item" id="sql-Val-as_ext" data-of="sql.Val"><a class="ref-name" href="#sql-Val-as_ext">sql.Val.as_ext</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/value.blood#L109" target="_blank" rel="noopener" title="sql.Val.as_ext on GitHub">pkg/sql/value.blood ↗</a></div>

```blood sig
pub fn sql.Val.as_ext(v: Val) -> Option<(Dialect, u32, bool, [u8])>
```

Borrow the fields of `Val.Ext` as `(dialect, tag, binary, bytes)`, without coercing other variants.

<div class="ref-item" id="sql-Val-as_f64" data-of="sql.Val"><a class="ref-name" href="#sql-Val-as_f64">sql.Val.as_f64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/value.blood#L82" target="_blank" rel="noopener" title="sql.Val.as_f64 on GitHub">pkg/sql/value.blood ↗</a></div>

```blood sig
pub fn sql.Val.as_f64(v: Val) -> Option<f64>
```

Extract the `f64` payload from `Val.Real`, without coercing other variants.

<div class="ref-item" id="sql-Val-as_i64" data-of="sql.Val"><a class="ref-name" href="#sql-Val-as_i64">sql.Val.as_i64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/value.blood#L73" target="_blank" rel="noopener" title="sql.Val.as_i64 on GitHub">pkg/sql/value.blood ↗</a></div>

```blood sig
pub fn sql.Val.as_i64(v: Val) -> Option<i64>
```

Extract the `i64` payload from `Val.Int`, without coercing other variants.

<div class="ref-item" id="sql-Val-as_str" data-of="sql.Val"><a class="ref-name" href="#sql-Val-as_str">sql.Val.as_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/value.blood#L91" target="_blank" rel="noopener" title="sql.Val.as_str on GitHub">pkg/sql/value.blood ↗</a></div>

```blood sig
pub fn sql.Val.as_str(v: Val) -> Option<view str>
```

Borrow the UTF-8 string of `Val.Text`, without coercing other variants or cloning.

<div class="ref-item" id="sql-Val-is_null" data-of="sql.Val"><a class="ref-name" href="#sql-Val-is_null">sql.Val.is_null</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/value.blood#L54" target="_blank" rel="noopener" title="sql.Val.is_null on GitHub">pkg/sql/value.blood ↗</a></div>

```blood sig
pub fn sql.Val.is_null(v: Val) -> bool
```

Whether `v` is `Val.Null`.

</div>


## Services

<div class="ref-item" id="sql-Db"><a class="ref-name" href="#sql-Db">sql.Db</a><a class="ref-of" href="#of-sql-Db">9 operations</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/db.blood#L128" target="_blank" rel="noopener" title="sql.Db on GitHub">pkg/sql/db.blood ↗</a></div>

```blood sig
pub service sql.Db
```

Single shared database capability service (11 monomorphic operations).

Six operations (`dialect`, `run`, `exec_script`, `begin`, `commit`, `rollback`) are required.
Three public operations carry default bodies: `run_batch` delegates sequentially to `run` so
adapters and test doubles only override it to share a lock or pipeline, `run_savepoint` lowers
`Save`/`Release`/`Rollback` to `SAVEPOINT`/`RELEASE SAVEPOINT`/`ROLLBACK TO SAVEPOINT sp_<seq>`
(rejecting `seq == 0`) so backends such as `sql.pg` can customize savepoint rollback error
handling without exposing a privileged bypass past `ReadOnly`, `QueryBudget`, `SlowLog`, or
`InTx`, and `begin_with_foreign_keys` fails with `Error.Usage` by default so SQLite adapters
can scope `PRAGMA foreign_keys` to a single writer-connection lease. Two package-private
operations (`in_tx_signal` and `in_tx_savepoint`) carry default bodies and can only be called,
overridden, or forwarded inside `pkg/sql`; external layers inherit their defaults automatically
and cannot harvest a gate token or forward them via `..`.

In `run` and `BatchOp`, `stmt_id == 0` means uncached/unnamed execution; a non-zero `stmt_id`
lets the backend reuse a cached prepared statement (keyed with the exact SQL text, and
parameter OIDs on PostgreSQL) unless its pool is configured with `StmtCache.Off`. Both `Auto`
and `In(tx_id)` scopes honor `stmt_id`.

Typed helpers live on `Query`, `Tx`, `Batch`, and the free functions below.

<div class="ref-members" id="of-sql-Db">

<p class="ref-sub">Operations</p>

<div class="ref-item" id="sql-Db-begin" data-of="sql.Db"><a class="ref-name" href="#sql-Db-begin">sql.Db.begin</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/db.blood#L148" target="_blank" rel="noopener" title="sql.Db.begin on GitHub">pkg/sql/db.blood ↗</a></div>

```blood sig
fn sql.Db.begin(mode: TxMode) -> u64 fails { Error }
```

<div class="ref-item" id="sql-Db-begin_with_foreign_keys" data-of="sql.Db"><a class="ref-name" href="#sql-Db-begin_with_foreign_keys">sql.Db.begin_with_foreign_keys</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/db.blood#L181" target="_blank" rel="noopener" title="sql.Db.begin_with_foreign_keys on GitHub">pkg/sql/db.blood ↗</a></div>

```blood sig
fn sql.Db.begin_with_foreign_keys(_mode: ForeignKeysMode) -> (u64, ForeignKeysMode) fails { Error }
```

Begin a `TxMode.Immediate` transaction with SQLite `PRAGMA foreign_keys` set to `mode` for
that transaction's lifetime, returning `(tx_id, prior)` where `prior` is the writer
connection's previous setting.

Supporting backends (such as `sql.sqlite`) must probe `prior`, apply `mode` when it differs,
and begin the transaction under one writer-connection lease, and must restore `prior` before
releasing that writer on begin failure, commit, rollback, or early retirement. If the writer
is poisoned or restoration fails, the backend must close it and replace it with a fresh
writer configured to `prior`, or poison the pool so subsequent operations fail with
`Error.Transaction` (never handing out a writer stuck in the temporary mode). The default
fails with `Error.Usage` (including on non-SQLite backends). `ReadOnly` rejects it with
`Error.Usage`; `QueryBudget` and `SlowLog` forward it uncharged and untimed (like `begin`);
external `..` layers forward it automatically; `InTx` rejects non-SQLite dialects with
`Error.Usage`, probes `PRAGMA foreign_keys` on the enclosing transaction via `Db.run`,
rejects `prior != mode` with `Error.Transaction`, and otherwise opens a nested savepoint
returning `(sp_id, prior)`.

<div class="ref-item" id="sql-Db-commit" data-of="sql.Db"><a class="ref-name" href="#sql-Db-commit">sql.Db.commit</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/db.blood#L149" target="_blank" rel="noopener" title="sql.Db.commit on GitHub">pkg/sql/db.blood ↗</a></div>

```blood sig
fn sql.Db.commit(tx_id: u64) fails { Error }
```

<div class="ref-item" id="sql-Db-dialect" data-of="sql.Db"><a class="ref-name" href="#sql-Db-dialect">sql.Db.dialect</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/db.blood#L129" target="_blank" rel="noopener" title="sql.Db.dialect on GitHub">pkg/sql/db.blood ↗</a></div>

```blood sig
fn sql.Db.dialect() -> Dialect
```

<div class="ref-item" id="sql-Db-exec_script" data-of="sql.Db"><a class="ref-name" href="#sql-Db-exec_script">sql.Db.exec_script</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/db.blood#L147" target="_blank" rel="noopener" title="sql.Db.exec_script on GitHub">pkg/sql/db.blood ↗</a></div>

```blood sig
fn sql.Db.exec_script(s: str) fails { Error }
```

<div class="ref-item" id="sql-Db-rollback" data-of="sql.Db"><a class="ref-name" href="#sql-Db-rollback">sql.Db.rollback</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/db.blood#L150" target="_blank" rel="noopener" title="sql.Db.rollback on GitHub">pkg/sql/db.blood ↗</a></div>

```blood sig
fn sql.Db.rollback(tx_id: u64) fails { Error }
```

<div class="ref-item" id="sql-Db-run" data-of="sql.Db"><a class="ref-name" href="#sql-Db-run">sql.Db.run</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/db.blood#L134" target="_blank" rel="noopener" title="sql.Db.run on GitHub">pkg/sql/db.blood ↗</a></div>

```blood sig
fn sql.Db.run(tx: TxScope, kind: BatchKind, s: str, params: [Val], stmt_id: u64) -> BatchOut fails { Error }
```

Execute one parameterized statement under `tx` and `kind`.
`BatchKind.Exec` must return `BatchOut.Exec`; `Query` and `Returning` must return
`BatchOut.Rows`. `stmt_id == 0` bypasses prepared-statement caching.

<div class="ref-item" id="sql-Db-run_batch" data-of="sql.Db"><a class="ref-name" href="#sql-Db-run_batch">sql.Db.run_batch</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/db.blood#L139" target="_blank" rel="noopener" title="sql.Db.run_batch on GitHub">pkg/sql/db.blood ↗</a></div>

```blood sig
fn sql.Db.run_batch(tx: TxScope, ops: [BatchOp]) -> std.Vec<BatchOut> fails { Error }
```

Execute `ops` under `tx` and return one `BatchOut` per operation in matching order,
short-circuiting on the first failure. Backends may override this to share a connection
lock or pipeline.

<div class="ref-item" id="sql-Db-run_savepoint" data-of="sql.Db"><a class="ref-name" href="#sql-Db-run_savepoint">sql.Db.run_savepoint</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/db.blood#L160" target="_blank" rel="noopener" title="sql.Db.run_savepoint on GitHub">pkg/sql/db.blood ↗</a></div>

```blood sig
fn sql.Db.run_savepoint(tx_id: u64, op: SavepointOp, seq: u64) fails { Error }
```

Execute a savepoint lifecycle statement (`SAVEPOINT sp_<seq>`, `RELEASE SAVEPOINT sp_<seq>`,
`ROLLBACK TO SAVEPOINT sp_<seq>`), rejecting `seq == 0` with `Error.Usage`. Backends may
override this to customize savepoint handling (for example, `sql.pg` preserving
`last_server_error` on failed rollbacks while `TxStatus.Failed`). Direct calls are enforced
normally by `ReadOnly` (rejected with `Error.Usage`), `QueryBudget` (charged 1 query),
`SlowLog` (timed and logged when slow), and `InTx` (checks poisoned and scope status first,
rejects `seq == 0` or live managed savepoint sequence numbers with `Error.Usage`, and
forwards directly to the enclosing `Db.run_savepoint` so backend overrides stay active).

</div>

<div class="ref-item" id="sql-pg-Pg"><a class="ref-name" href="#sql-pg-Pg">sql.pg.Pg</a><a class="ref-of" href="#of-sql-pg-Pg">5 operations</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/pg/peer.blood#L10" target="_blank" rel="noopener" title="sql.pg.Pg on GitHub">pkg/sql/pg/peer.blood ↗</a></div>

```blood sig
pub service sql.pg.Pg
```

PostgreSQL-specific peer capability service backed by the underlying `Pool`.

Provided alongside `sql.Db` by every `sql.pg` layer (`Open`, `OpenWithRoots`,
`Pooled`, `PooledWithRoots`). For dedicated session-scoped operations such as `LISTEN` or
streaming `COPY`, check out a `Lease` directly via `Pool.acquire` (and call
`unlisten_all` or `Pool.discard` before releasing) or open a `pg.Conn` directly.

<div class="ref-members" id="of-sql-pg-Pg">

<p class="ref-sub">Operations</p>

<div class="ref-item" id="sql-pg-Pg-begin_with" data-of="sql.pg.Pg"><a class="ref-name" href="#sql-pg-Pg-begin_with">sql.pg.Pg.begin_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/pg/peer.blood#L14" target="_blank" rel="noopener" title="sql.pg.Pg.begin_with on GitHub">pkg/sql/pg/peer.blood ↗</a></div>

```blood sig
fn sql.pg.Pg.begin_with(options: pg.TxOptions) -> u64 fails { sql.Error }
```

Start a transaction with explicit PostgreSQL `pg.TxOptions` (isolation level, `READ ONLY`,
`DEFERRABLE`) and return its monotonic non-zero `tx_id` for use with `sql.Db.run` /
`sql.Db.run_batch` (with `.In(tx_id)`), `sql.Db.commit`, `sql.Db.rollback`, or `sql.InTx`.

<div class="ref-item" id="sql-pg-Pg-clear_stmt_caches" data-of="sql.pg.Pg"><a class="ref-name" href="#sql-pg-Pg-clear_stmt_caches">sql.pg.Pg.clear_stmt_caches</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/pg/peer.blood#L37" target="_blank" rel="noopener" title="sql.pg.Pg.clear_stmt_caches on GitHub">pkg/sql/pg/peer.blood ↗</a></div>

```blood sig
fn sql.pg.Pg.clear_stmt_caches()
```

Schedule per-connection prepared-statement cache invalidation across the pool.
Each pooled connection clears its cache (queuing deferred `Close('S', ...)` frames) on its
next checkout.

<div class="ref-item" id="sql-pg-Pg-last_server_error" data-of="sql.pg.Pg"><a class="ref-name" href="#sql-pg-Pg-last_server_error">sql.pg.Pg.last_server_error</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/pg/peer.blood#L32" target="_blank" rel="noopener" title="sql.pg.Pg.last_server_error on GitHub">pkg/sql/pg/peer.blood ↗</a></div>

```blood sig
fn sql.pg.Pg.last_server_error() -> std.Option<pg.ServerError>
```

Return the most recent `pg.ServerError` (including exact SQLSTATE, message, detail, hint,
constraint, table, column, schema, and position) observed on this pool, if any.
Shared across callers of the pool; concurrent errors overwrite the stored snapshot.
A failed rollback (`Db.rollback`) while the transaction is already in `TxStatus.Failed`
(whether automatic `defer` cleanup or an explicit call) and a failed `sql.Db.run_savepoint`
rollback (`SavepointOp.Rollback`, also used by `sql.InTx`'s package-private `in_tx_savepoint`
hook) while in `TxStatus.Failed` do not overwrite the stored snapshot (preserving
the primary server error). Raw `Db.run` SQL (including `ROLLBACK TO SAVEPOINT sp_<digits>`),
`SavepointOp.Save` / `SavepointOp.Release`, and failed `Db.rollback` or savepoint rollbacks
from an active (non-failed) transaction still update the stored snapshot.

<div class="ref-item" id="sql-pg-Pg-notify" data-of="sql.pg.Pg"><a class="ref-name" href="#sql-pg-Pg-notify">sql.pg.Pg.notify</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/pg/peer.blood#L17" target="_blank" rel="noopener" title="sql.pg.Pg.notify on GitHub">pkg/sql/pg/peer.blood ↗</a></div>

```blood sig
fn sql.pg.Pg.notify(channel: str, payload: str) fails { sql.Error }
```

Send a PostgreSQL `NOTIFY "channel", 'payload'` on a pooled connection.

<div class="ref-item" id="sql-pg-Pg-stats" data-of="sql.pg.Pg"><a class="ref-name" href="#sql-pg-Pg-stats">sql.pg.Pg.stats</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/pg/peer.blood#L20" target="_blank" rel="noopener" title="sql.pg.Pg.stats on GitHub">pkg/sql/pg/peer.blood ↗</a></div>

```blood sig
fn sql.pg.Pg.stats() -> pool.Stats
```

Return a point-in-time snapshot of the underlying `pkg/pool` occupancy and counters.

</div>

<div class="ref-item" id="sql-QueryBudgetCtrl"><a class="ref-name" href="#sql-QueryBudgetCtrl">sql.QueryBudgetCtrl</a><a class="ref-of" href="#of-sql-QueryBudgetCtrl">3 operations</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/middleware.blood#L75" target="_blank" rel="noopener" title="sql.QueryBudgetCtrl on GitHub">pkg/sql/middleware.blood ↗</a></div>

```blood sig
pub service sql.QueryBudgetCtrl
```

Inspection service paired with `QueryBudget` inside `provide { sql.QueryBudget(max) }`.

<div class="ref-members" id="of-sql-QueryBudgetCtrl">

<p class="ref-sub">Operations</p>

<div class="ref-item" id="sql-QueryBudgetCtrl-limit" data-of="sql.QueryBudgetCtrl"><a class="ref-name" href="#sql-QueryBudgetCtrl-limit">sql.QueryBudgetCtrl.limit</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/middleware.blood#L81" target="_blank" rel="noopener" title="sql.QueryBudgetCtrl.limit on GitHub">pkg/sql/middleware.blood ↗</a></div>

```blood sig
fn sql.QueryBudgetCtrl.limit() -> u64
```

Configured maximum number of statement calls for this budget scope.

<div class="ref-item" id="sql-QueryBudgetCtrl-remaining" data-of="sql.QueryBudgetCtrl"><a class="ref-name" href="#sql-QueryBudgetCtrl-remaining">sql.QueryBudgetCtrl.remaining</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/middleware.blood#L79" target="_blank" rel="noopener" title="sql.QueryBudgetCtrl.remaining on GitHub">pkg/sql/middleware.blood ↗</a></div>

```blood sig
fn sql.QueryBudgetCtrl.remaining() -> u64
```

Remaining statement calls allowed before `Error.Usage` is raised.

<div class="ref-item" id="sql-QueryBudgetCtrl-used" data-of="sql.QueryBudgetCtrl"><a class="ref-name" href="#sql-QueryBudgetCtrl-used">sql.QueryBudgetCtrl.used</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/middleware.blood#L77" target="_blank" rel="noopener" title="sql.QueryBudgetCtrl.used on GitHub">pkg/sql/middleware.blood ↗</a></div>

```blood sig
fn sql.QueryBudgetCtrl.used() -> u64
```

Number of statement calls charged against this budget so far.

</div>

<div class="ref-item" id="sql-RecorderCtrl"><a class="ref-name" href="#sql-RecorderCtrl">sql.RecorderCtrl</a><a class="ref-of" href="#of-sql-RecorderCtrl">17 operations</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/recorder.blood#L23" target="_blank" rel="noopener" title="sql.RecorderCtrl on GitHub">pkg/sql/recorder.blood ↗</a></div>

```blood sig
pub service sql.RecorderCtrl
```

Fixture-queuing and inspection service paired with `Recorder` inside
`provide { sql.Recorder(dialect) }`.

<div class="ref-members" id="of-sql-RecorderCtrl">

<p class="ref-sub">Operations</p>

<div class="ref-item" id="sql-RecorderCtrl-call_count" data-of="sql.RecorderCtrl"><a class="ref-name" href="#sql-RecorderCtrl-call_count">sql.RecorderCtrl.call_count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/recorder.blood#L54" target="_blank" rel="noopener" title="sql.RecorderCtrl.call_count on GitHub">pkg/sql/recorder.blood ↗</a></div>

```blood sig
fn sql.RecorderCtrl.call_count() -> u64
```

Number of recorded calls since creation or the last `clear_calls` / `reset`.

<div class="ref-item" id="sql-RecorderCtrl-calls" data-of="sql.RecorderCtrl"><a class="ref-name" href="#sql-RecorderCtrl-calls">sql.RecorderCtrl.calls</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/recorder.blood#L52" target="_blank" rel="noopener" title="sql.RecorderCtrl.calls on GitHub">pkg/sql/recorder.blood ↗</a></div>

```blood sig
fn sql.RecorderCtrl.calls() -> std.Vec<RecordedCall>
```

Return cloned copies of all recorded calls in invocation order.

<div class="ref-item" id="sql-RecorderCtrl-clear_calls" data-of="sql.RecorderCtrl"><a class="ref-name" href="#sql-RecorderCtrl-clear_calls">sql.RecorderCtrl.clear_calls</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/recorder.blood#L56" target="_blank" rel="noopener" title="sql.RecorderCtrl.clear_calls on GitHub">pkg/sql/recorder.blood ↗</a></div>

```blood sig
fn sql.RecorderCtrl.clear_calls()
```

Discard recorded calls while keeping queued responses and the next transaction ID.

<div class="ref-item" id="sql-RecorderCtrl-push_begin" data-of="sql.RecorderCtrl"><a class="ref-name" href="#sql-RecorderCtrl-push_begin">sql.RecorderCtrl.push_begin</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/recorder.blood#L37" target="_blank" rel="noopener" title="sql.RecorderCtrl.push_begin on GitHub">pkg/sql/recorder.blood ↗</a></div>

```blood sig
fn sql.RecorderCtrl.push_begin(tx_id: u64)
```

Enqueue a specific transaction ID for the next `begin` or `begin_with_foreign_keys`.

<div class="ref-item" id="sql-RecorderCtrl-push_begin_err" data-of="sql.RecorderCtrl"><a class="ref-name" href="#sql-RecorderCtrl-push_begin_err">sql.RecorderCtrl.push_begin_err</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/recorder.blood#L39" target="_blank" rel="noopener" title="sql.RecorderCtrl.push_begin_err on GitHub">pkg/sql/recorder.blood ↗</a></div>

```blood sig
fn sql.RecorderCtrl.push_begin_err(err: Error)
```

Enqueue a `Error` for the next `begin` or `begin_with_foreign_keys`.

<div class="ref-item" id="sql-RecorderCtrl-push_commit_err" data-of="sql.RecorderCtrl"><a class="ref-name" href="#sql-RecorderCtrl-push_commit_err">sql.RecorderCtrl.push_commit_err</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/recorder.blood#L46" target="_blank" rel="noopener" title="sql.RecorderCtrl.push_commit_err on GitHub">pkg/sql/recorder.blood ↗</a></div>

```blood sig
fn sql.RecorderCtrl.push_commit_err(err: Error)
```

Enqueue a `Error` for the next `commit`.

<div class="ref-item" id="sql-RecorderCtrl-push_commit_ok" data-of="sql.RecorderCtrl"><a class="ref-name" href="#sql-RecorderCtrl-push_commit_ok">sql.RecorderCtrl.push_commit_ok</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/recorder.blood#L44" target="_blank" rel="noopener" title="sql.RecorderCtrl.push_commit_ok on GitHub">pkg/sql/recorder.blood ↗</a></div>

```blood sig
fn sql.RecorderCtrl.push_commit_ok()
```

Enqueue a successful outcome for the next `commit`.

<div class="ref-item" id="sql-RecorderCtrl-push_exec" data-of="sql.RecorderCtrl"><a class="ref-name" href="#sql-RecorderCtrl-push_exec">sql.RecorderCtrl.push_exec</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/recorder.blood#L29" target="_blank" rel="noopener" title="sql.RecorderCtrl.push_exec on GitHub">pkg/sql/recorder.blood ↗</a></div>

```blood sig
fn sql.RecorderCtrl.push_exec(affected: i64)
```

Enqueue an affected-row count for the next `BatchKind.Exec` `run`.

<div class="ref-item" id="sql-RecorderCtrl-push_exec_err" data-of="sql.RecorderCtrl"><a class="ref-name" href="#sql-RecorderCtrl-push_exec_err">sql.RecorderCtrl.push_exec_err</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/recorder.blood#L31" target="_blank" rel="noopener" title="sql.RecorderCtrl.push_exec_err on GitHub">pkg/sql/recorder.blood ↗</a></div>

```blood sig
fn sql.RecorderCtrl.push_exec_err(err: Error)
```

Enqueue a `Error` for the next `BatchKind.Exec` `run`.

<div class="ref-item" id="sql-RecorderCtrl-push_foreign_keys_prior" data-of="sql.RecorderCtrl"><a class="ref-name" href="#sql-RecorderCtrl-push_foreign_keys_prior">sql.RecorderCtrl.push_foreign_keys_prior</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/recorder.blood#L42" target="_blank" rel="noopener" title="sql.RecorderCtrl.push_foreign_keys_prior on GitHub">pkg/sql/recorder.blood ↗</a></div>

```blood sig
fn sql.RecorderCtrl.push_foreign_keys_prior(prior: ForeignKeysMode)
```

Enqueue the prior `ForeignKeysMode` returned by the next succeeding SQLite
`begin_with_foreign_keys` (defaults to `ForeignKeysMode.On` when empty).

<div class="ref-item" id="sql-RecorderCtrl-push_rollback_err" data-of="sql.RecorderCtrl"><a class="ref-name" href="#sql-RecorderCtrl-push_rollback_err">sql.RecorderCtrl.push_rollback_err</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/recorder.blood#L50" target="_blank" rel="noopener" title="sql.RecorderCtrl.push_rollback_err on GitHub">pkg/sql/recorder.blood ↗</a></div>

```blood sig
fn sql.RecorderCtrl.push_rollback_err(err: Error)
```

Enqueue a `Error` for the next `rollback`.

<div class="ref-item" id="sql-RecorderCtrl-push_rollback_ok" data-of="sql.RecorderCtrl"><a class="ref-name" href="#sql-RecorderCtrl-push_rollback_ok">sql.RecorderCtrl.push_rollback_ok</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/recorder.blood#L48" target="_blank" rel="noopener" title="sql.RecorderCtrl.push_rollback_ok on GitHub">pkg/sql/recorder.blood ↗</a></div>

```blood sig
fn sql.RecorderCtrl.push_rollback_ok()
```

Enqueue a successful outcome for the next `rollback`.

<div class="ref-item" id="sql-RecorderCtrl-push_rows" data-of="sql.RecorderCtrl"><a class="ref-name" href="#sql-RecorderCtrl-push_rows">sql.RecorderCtrl.push_rows</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/recorder.blood#L25" target="_blank" rel="noopener" title="sql.RecorderCtrl.push_rows on GitHub">pkg/sql/recorder.blood ↗</a></div>

```blood sig
fn sql.RecorderCtrl.push_rows(rows: Rows)
```

Enqueue a `Rows` result for the next `BatchKind.Query` or `BatchKind.Returning` `run`.

<div class="ref-item" id="sql-RecorderCtrl-push_rows_err" data-of="sql.RecorderCtrl"><a class="ref-name" href="#sql-RecorderCtrl-push_rows_err">sql.RecorderCtrl.push_rows_err</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/recorder.blood#L27" target="_blank" rel="noopener" title="sql.RecorderCtrl.push_rows_err on GitHub">pkg/sql/recorder.blood ↗</a></div>

```blood sig
fn sql.RecorderCtrl.push_rows_err(err: Error)
```

Enqueue a `Error` for the next `BatchKind.Query` or `BatchKind.Returning` `run`.

<div class="ref-item" id="sql-RecorderCtrl-push_script_err" data-of="sql.RecorderCtrl"><a class="ref-name" href="#sql-RecorderCtrl-push_script_err">sql.RecorderCtrl.push_script_err</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/recorder.blood#L35" target="_blank" rel="noopener" title="sql.RecorderCtrl.push_script_err on GitHub">pkg/sql/recorder.blood ↗</a></div>

```blood sig
fn sql.RecorderCtrl.push_script_err(err: Error)
```

Enqueue a `Error` for the next `exec_script`.

<div class="ref-item" id="sql-RecorderCtrl-push_script_ok" data-of="sql.RecorderCtrl"><a class="ref-name" href="#sql-RecorderCtrl-push_script_ok">sql.RecorderCtrl.push_script_ok</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/recorder.blood#L33" target="_blank" rel="noopener" title="sql.RecorderCtrl.push_script_ok on GitHub">pkg/sql/recorder.blood ↗</a></div>

```blood sig
fn sql.RecorderCtrl.push_script_ok()
```

Enqueue a successful outcome for the next `exec_script`.

<div class="ref-item" id="sql-RecorderCtrl-reset" data-of="sql.RecorderCtrl"><a class="ref-name" href="#sql-RecorderCtrl-reset">sql.RecorderCtrl.reset</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/recorder.blood#L58" target="_blank" rel="noopener" title="sql.RecorderCtrl.reset on GitHub">pkg/sql/recorder.blood ↗</a></div>

```blood sig
fn sql.RecorderCtrl.reset()
```

Discard recorded calls and queued responses, and reset the next transaction ID to `1`.

</div>

<div class="ref-item" id="sql-sqlite-Sqlite"><a class="ref-name" href="#sql-sqlite-Sqlite">sql.sqlite.Sqlite</a><a class="ref-of" href="#of-sql-sqlite-Sqlite">7 operations</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/sqlite/sqlite.blood#L32" target="_blank" rel="noopener" title="sql.sqlite.Sqlite on GitHub">pkg/sql/sqlite/sqlite.blood ↗</a></div>

```blood sig
pub service sql.sqlite.Sqlite
```

SQLite-specific peer capability service backed directly by `pkg/bsqlite` on the pool's writer.

Provided alongside `sql.Db` by every `sql.sqlite` layer (`Open`, `Memory`, `MemoryWith`).
`last_insert_rowid` and `changes` read from the caller's active transaction when invoked inside
`sql.tx` or `Db.begin` on the same job (on legacy 256-byte TLS hosts where `std.tasks.job_id()`
is `0`, in-transaction calls fall back to writer checkout and fail `sql.Error.Busy`), and acquire
the sole writer connection otherwise.
`pragma_*` and `wal_checkpoint*` acquire the sole writer connection (respecting `busy_ms`), so
call them outside an open `sql.tx` or `Db.begin` transaction to avoid `sql.Error.Busy`.

<div class="ref-members" id="of-sql-sqlite-Sqlite">

<p class="ref-sub">Operations</p>

<div class="ref-item" id="sql-sqlite-Sqlite-changes" data-of="sql.sqlite.Sqlite"><a class="ref-name" href="#sql-sqlite-Sqlite-changes">sql.sqlite.Sqlite.changes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/sqlite/sqlite.blood#L54" target="_blank" rel="noopener" title="sql.sqlite.Sqlite.changes on GitHub">pkg/sql/sqlite/sqlite.blood ↗</a></div>

```blood sig
fn sql.sqlite.Sqlite.changes() -> i64 fails { sql.Error }
```

Return `bsqlite.Database.changes()` from the caller's active transaction or, when called
outside a transaction, from the writer connection.

<div class="ref-item" id="sql-sqlite-Sqlite-last_insert_rowid" data-of="sql.sqlite.Sqlite"><a class="ref-name" href="#sql-sqlite-Sqlite-last_insert_rowid">sql.sqlite.Sqlite.last_insert_rowid</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/sqlite/sqlite.blood#L50" target="_blank" rel="noopener" title="sql.sqlite.Sqlite.last_insert_rowid on GitHub">pkg/sql/sqlite/sqlite.blood ↗</a></div>

```blood sig
fn sql.sqlite.Sqlite.last_insert_rowid() -> i64 fails { sql.Error }
```

Return `bsqlite.Database.last_insert_rowid()` from the caller's active transaction or, when
called outside a transaction, from the writer connection.

<div class="ref-item" id="sql-sqlite-Sqlite-pragma_exec" data-of="sql.sqlite.Sqlite"><a class="ref-name" href="#sql-sqlite-Sqlite-pragma_exec">sql.sqlite.Sqlite.pragma_exec</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/sqlite/sqlite.blood#L46" target="_blank" rel="noopener" title="sql.sqlite.Sqlite.pragma_exec on GitHub">pkg/sql/sqlite/sqlite.blood ↗</a></div>

```blood sig
fn sql.sqlite.Sqlite.pragma_exec(pragma: str) fails { sql.Error }
```

Execute a single `PRAGMA <pragma>` statement on the writer connection, discarding rows.
`pragma` must omit the leading `PRAGMA` keyword (for example `"user_version = 7"` or
`"cache_size = -4000"`) and may not contain `;` or NUL bytes.

<div class="ref-item" id="sql-sqlite-Sqlite-pragma_i64" data-of="sql.sqlite.Sqlite"><a class="ref-name" href="#sql-sqlite-Sqlite-pragma_i64">sql.sqlite.Sqlite.pragma_i64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/sqlite/sqlite.blood#L36" target="_blank" rel="noopener" title="sql.sqlite.Sqlite.pragma_i64 on GitHub">pkg/sql/sqlite/sqlite.blood ↗</a></div>

```blood sig
fn sql.sqlite.Sqlite.pragma_i64(name: str) -> i64 fails { sql.Error }
```

Read a single-row, single-integer `PRAGMA <name>` on the writer connection.
`name` is validated via `sql.validate_ident` (fails `sql.Error.Usage` if invalid or
unsupported, `sql.Error.NotFound` on 0 rows, `sql.Error.Decode` on non-integer or !=1 cell).

<div class="ref-item" id="sql-sqlite-Sqlite-pragma_str" data-of="sql.sqlite.Sqlite"><a class="ref-name" href="#sql-sqlite-Sqlite-pragma_str">sql.sqlite.Sqlite.pragma_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/sqlite/sqlite.blood#L41" target="_blank" rel="noopener" title="sql.sqlite.Sqlite.pragma_str on GitHub">pkg/sql/sqlite/sqlite.blood ↗</a></div>

```blood sig
fn sql.sqlite.Sqlite.pragma_str(name: str) -> str fails { sql.Error }
```

Read a single-row, single-text `PRAGMA <name>` on the writer connection.
`name` is validated via `sql.validate_ident` (fails `sql.Error.Usage` if invalid or
unsupported, `sql.Error.NotFound` on 0 rows, `sql.Error.Decode` on non-text or !=1 cell).

<div class="ref-item" id="sql-sqlite-Sqlite-wal_checkpoint" data-of="sql.sqlite.Sqlite"><a class="ref-name" href="#sql-sqlite-Sqlite-wal_checkpoint">sql.sqlite.Sqlite.wal_checkpoint</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/sqlite/sqlite.blood#L60" target="_blank" rel="noopener" title="sql.sqlite.Sqlite.wal_checkpoint on GitHub">pkg/sql/sqlite/sqlite.blood ↗</a></div>

```blood sig
fn sql.sqlite.Sqlite.wal_checkpoint() -> CheckpointStatus fails { sql.Error }
```

Run `PRAGMA wal_checkpoint(PASSIVE)` on the writer connection.

<div class="ref-item" id="sql-sqlite-Sqlite-wal_checkpoint_mode" data-of="sql.sqlite.Sqlite"><a class="ref-name" href="#sql-sqlite-Sqlite-wal_checkpoint_mode">sql.sqlite.Sqlite.wal_checkpoint_mode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/sqlite/sqlite.blood#L57" target="_blank" rel="noopener" title="sql.sqlite.Sqlite.wal_checkpoint_mode on GitHub">pkg/sql/sqlite/sqlite.blood ↗</a></div>

```blood sig
fn sql.sqlite.Sqlite.wal_checkpoint_mode(mode: CheckpointMode) -> CheckpointStatus fails { sql.Error }
```

Run `PRAGMA wal_checkpoint` with an explicit `CheckpointMode` on the writer connection.

</div>


## Layers

<div class="ref-item" id="sql-InTx"><a class="ref-name" href="#sql-InTx">sql.InTx</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/tx.blood#L849" target="_blank" rel="noopener" title="sql.InTx on GitHub">pkg/sql/tx.blood ↗</a></div>

```blood sig
pub layer sql.InTx(tx_id: u64): Db needs { Db }
```

Shadow `Db` inside `provide { sql.InTx(tx.id()) } { ... }` so existing `needs { sql.Db }`
helpers run inside the enclosing transaction `tx_id`, preserving `stmt_id` across both `run`
and `run_batch` (and letting backends pipeline batches inside the transaction).

All fallible `Db` operations are serialized with the outer `Db` under a `Mutex` (infallible
`dialect` forwards directly); `run_batch` holds that `Mutex` across the entire call so
concurrent savepoint operations cannot interleave mid-batch. Nested `begin`/`commit`/`rollback`
ignore `TxMode`, enforce strict LIFO ordering, and allocate distinct monotonic handles (never
colliding with `tx_id`) and savepoint names (`sp_1`, `sp_2`, ...). `begin_with_foreign_keys`
rejects non-SQLite dialects with `Error.Usage`, probes `PRAGMA foreign_keys` via `Db.run` on
`tx_id` (visible to any outer `QueryBudget`/`SlowLog`), rejects `prior != mode` with
`Error.Transaction` without poisoning, and otherwise opens a nested savepoint.

Nested `InTx` layers allocate `sp_<seq>` sequence numbers from the outermost enclosing `InTx`
via `Db.in_tx_signal` (so single-level stays `sp_1`, `sp_2`, ..., nested scopes never collide
on `sp_1`, and raw user SQL such as `SAVEPOINT sp_99` is never rewritten). While a managed
savepoint is live, `run` and `run_batch` reject (with `Error.Usage`, without poisoning) raw SQL
`SAVEPOINT`, `RELEASE [SAVEPOINT]`, or `ROLLBACK [TRANSACTION [name] | WORK] TO [SAVEPOINT]` statements
targeting that live `sp_<seq>` name (including across quoted identifiers, PostgreSQL/DuckDB
`U&"..."` Unicode-quoted identifiers (decoding single-byte `'c'`, `E'c'`, and `E'\\'`
`UESCAPE` clauses and conservatively rejecting other explicit `UESCAPE` forms), comments, and
`;`-separated statements under lex.blood's dialect rules); `InTx` does not prevent other raw
transaction-control SQL such as `COMMIT`/`ROLLBACK` or MySQL `/*!...*/` conditional comments.

`run` and `run_batch` accept `TxScope.Auto`, `TxScope.In(tx_id)`, or
`TxScope.In(top_live_savepoint)` (and `run_savepoint` accepts `tx_id` or
`top_live_savepoint`), rejecting unknown, retired, or non-top live savepoint
handles with `Error.Transaction` without poisoning `InTx`. `run_savepoint` checks poisoned
and scope status before rejecting `seq == 0` or live managed savepoint sequence numbers with
`Error.Usage`, then forwards to the enclosing `Db.run_savepoint` (preserving backend
overrides such as `sql.pg` and outer middleware gating). If `ROLLBACK TO SAVEPOINT`,
cleanup `RELEASE SAVEPOINT`, or an out-of-order rollback of a live non-top savepoint fails,
`InTx` enters a poisoned state and rejects all subsequent fallible operations (including
`exec_script` and empty `run_batch`) with `Error.Transaction`; infallible `dialect` remains
available. `RELEASE SAVEPOINT` is never issued after a failed `ROLLBACK TO`. While healthy,
`exec_script` fails with `Error.Usage`.

When a poisoned `InTx` scope exits (by normal return or failure), its `defer` guard issues a
best-effort `Db.rollback(tx_id)` against the enclosing `Db` (ignoring rollback failures so the
primary error is preserved; a later `Db.commit` is only guaranteed to fail with
`Error.Transaction` once that teardown rollback succeeds and retires the transaction);
healthy exits leave `tx_id` and any unclosed raw savepoints untouched. If a nested `InTx(tx_id)`
shares the enclosing `InTx`'s exact `tx_id` and exits poisoned, its failed
`Db.rollback(tx_id)` propagates poison to the enclosing `InTx` via `Db.in_tx_signal` (while a
direct caller's `Db.rollback(tx_id)` still fails `Error.Transaction` without poisoning). A
nested poisoned `InTx` with its own savepoint handle rolls back that enclosing savepoint
cleanly, leaving the outer `InTx` healthy; if that savepoint rollback fails, the outer `InTx`
becomes poisoned and rolls back its own `tx_id` on exit.

<div class="ref-item" id="sql-pg-Open"><a class="ref-name" href="#sql-pg-Open">sql.pg.Open</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/pg/layer.blood#L25" target="_blank" rel="noopener" title="sql.pg.Open on GitHub">pkg/sql/pg/layer.blood ↗</a></div>

```blood sig
pub layer sql.pg.Open(config: PoolConfig): sql.Db, Pg needs { std.sys.Net, std.sys.Dns, std.sys.Poll, std.sys.Clock, std.sys.Random, std.sys.TlsRoots } fails { sql.Error }
```

Bounded pooled PostgreSQL layer owning its `Pool` and draining/closing it on `provide` exit.
Uses system TLS trust roots via `std.sys.TlsRoots` when TLS is negotiated.

<div class="ref-item" id="sql-pg-OpenWithRoots"><a class="ref-name" href="#sql-pg-OpenWithRoots">sql.pg.OpenWithRoots</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/pg/layer.blood#L46" target="_blank" rel="noopener" title="sql.pg.OpenWithRoots on GitHub">pkg/sql/pg/layer.blood ↗</a></div>

```blood sig
pub layer sql.pg.OpenWithRoots(config: PoolConfig, move roots: tls.TrustStore): sql.Db, Pg needs { std.sys.Net, std.sys.Dns, std.sys.Poll, std.sys.Clock, std.sys.Random } fails { sql.Error }
```

Bounded pooled PostgreSQL layer using an explicit `tls.TrustStore` (does not require
`std.sys.TlsRoots`). Closes its pool cleanly on `provide` exit.

<div class="ref-item" id="sql-pg-Pooled"><a class="ref-name" href="#sql-pg-Pooled">sql.pg.Pooled</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/pg/layer.blood#L67" target="_blank" rel="noopener" title="sql.pg.Pooled on GitHub">pkg/sql/pg/layer.blood ↗</a></div>

```blood sig
pub layer sql.pg.Pooled(pool: Pool): sql.Db, Pg needs { std.sys.Net, std.sys.Dns, std.sys.Poll, std.sys.Clock, std.sys.Random, std.sys.TlsRoots }
```

Borrow an externally managed `Pool` as `sql.Db` and `Pg` without closing it on `provide`
exit. Useful when sharing a pool across multiple scopes or inspecting `Pool.stats` after exit.

<div class="ref-item" id="sql-pg-PooledWithRoots"><a class="ref-name" href="#sql-pg-PooledWithRoots">sql.pg.PooledWithRoots</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/pg/layer.blood#L86" target="_blank" rel="noopener" title="sql.pg.PooledWithRoots on GitHub">pkg/sql/pg/layer.blood ↗</a></div>

```blood sig
pub layer sql.pg.PooledWithRoots(pool: Pool): sql.Db, Pg needs { std.sys.Net, std.sys.Dns, std.sys.Poll, std.sys.Clock, std.sys.Random } fails { sql.Error }
```

Borrow an externally managed `Pool` opened via `Pool.open_with_roots` as `sql.Db` and
`Pg` without requiring `std.sys.TlsRoots` and without closing `pool` on `provide` exit.
Fails with `sql.Error.Usage` if `pool` has no explicit `tls.TrustStore`.

<div class="ref-item" id="sql-QueryBudget"><a class="ref-name" href="#sql-QueryBudget">sql.QueryBudget</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/middleware.blood#L119" target="_blank" rel="noopener" title="sql.QueryBudget on GitHub">pkg/sql/middleware.blood ↗</a></div>

```blood sig
pub layer sql.QueryBudget(max_queries: u64): Db, QueryBudgetCtrl needs { Db }
```

Scoped middleware that caps the total number of SQL statements issued against an outer `Db`
(an N+1 guard).

Counts every `run`, `exec_script`, and each entry of `run_batch` (including calls
whose outer execution subsequently fails) using a lock-free per-scope atomic counter.
`run_batch` reserves `ops.len()` slots atomically before forwarding (so an over-budget batch
fails with `Error.Usage` without touching the outer `Db`, while an empty batch charges 0).
`dialect`, `begin`, `begin_with_foreign_keys`, `commit`, `rollback`, `in_tx_signal`, and
`in_tx_savepoint` are not charged so transaction lifecycle and rollback guards remain able to
clean up after a budget breach. `in_tx_signal` and `in_tx_savepoint` are forwarded uncharged, so
only `InTx`'s package-private managed savepoints are uncharged (uncallable and non-overridable
outside `pkg/sql`). Direct `Db.run_savepoint` calls charge 1 slot before forwarding, and raw
`SAVEPOINT sp_<digits>` SQL sent through `Db.run` or `sql.exec` is charged normally via `run`.
`QueryBudget` forwards every `TxMode`, so it works either outside or inside `InTx`.

<div class="ref-item" id="sql-ReadOnly"><a class="ref-name" href="#sql-ReadOnly">sql.ReadOnly</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/middleware.blood#L25" target="_blank" rel="noopener" title="sql.ReadOnly on GitHub">pkg/sql/middleware.blood ↗</a></div>

```blood sig
pub layer sql.ReadOnly: Db needs { Db }
```

Scoped middleware that restricts an outer `Db` to read-only operations.

Forwards `dialect`, `run` with `BatchKind.Query` (for both `Auto` and `In`), `commit`,
`rollback`, `in_tx_signal`, and `in_tx_savepoint`, forwards `begin` only for
`TxMode.ReadOnly`, and forwards `run_batch` only when every operation has
`BatchKind.Query` (rejecting mixed batches before touching the outer `Db`).
Rejects `BatchKind.Exec`, `BatchKind.Returning`, `exec_script`, direct `run_savepoint`,
`begin_with_foreign_keys`, and non-`ReadOnly` `begin` modes (`Deferred`, `Immediate`,
`Exclusive`) with `Error.Usage` before calling the outer `Db`. Only `InTx`'s managed savepoints
are admitted, via the package-private `in_tx_savepoint` hook (uncallable and non-overridable
outside `pkg/sql`); direct `Db.run_savepoint` and raw `SAVEPOINT sp_<digits>` SQL sent through
`Db.run` or `sql.exec` are rejected with `Error.Usage` like any other `Exec`.

Layer ordering: `ReadOnly` must wrap `InTx` for `sql.savepoint()`, because `sql.savepoint()`
calls `Db.begin(TxMode.Deferred)`, which an inner `ReadOnly` rejects with `Error.Usage`. When
`ReadOnly` sits inside `InTx`, callers must use `tx_with(TxMode.ReadOnly, ...)` or
`Db.begin(TxMode.ReadOnly)`.

Enforces read-only access at the `Db` operation boundary; it does not parse SQL strings.

<div class="ref-item" id="sql-Recorder"><a class="ref-name" href="#sql-Recorder">sql.Recorder</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/recorder.blood#L133" target="_blank" rel="noopener" title="sql.Recorder on GitHub">pkg/sql/recorder.blood ↗</a></div>

```blood sig
pub layer sql.Recorder(dialect: Dialect): Db, RecorderCtrl
```

Deterministic, zero-database `Db` test double paired with `RecorderCtrl`.

Records every `Db` call (including exact SQL text and cloned `Val` parameter lists) and returns
queued FIFO responses. When a queue is empty, `Query`/`Returning` `run` calls
return empty `Rows`, `Exec` `run` calls return `0`, `exec_script`/`commit`/`rollback` succeed,
and `begin` yields monotonic transaction IDs starting at `1` (failing `Error.Transaction` if
exhausted). `begin_with_foreign_keys` records `BeginWithForeignKeys`, fails `Error.Usage` on
non-SQLite dialects, and on `Dialect.Sqlite` draws its transaction ID from the `begin` queue
and its returned `prior` mode from `push_foreign_keys_prior` (defaulting to `.On`).
`run_batch` records via its default `run` delegation (batch grouping and `stmt_id` are not
separately recorded). Each `provide { sql.Recorder(dialect) }` owns isolated state released on scope exit.

<div class="ref-item" id="sql-SlowLog"><a class="ref-name" href="#sql-SlowLog">sql.SlowLog</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/middleware.blood#L255" target="_blank" rel="noopener" title="sql.SlowLog on GitHub">pkg/sql/middleware.blood ↗</a></div>

```blood sig
pub layer sql.SlowLog(threshold_ms: u64): Db needs { Db, std.sys.Clock, std.Log }
```

Scoped middleware that times every statement call using `std.sys.Clock.now()` and emits a
`Warn` event on target `"sql.slow"` with message `"slow query"` when elapsed time meets or
exceeds `threshold_ms`.

Events carry fields `op`, `sql`, `elapsed_ms`, and `elapsed_ns` (never `params`). They are
emitted via `defer`, so slow statements that fail with `Error` are still logged while
preserving the original error. `run_batch` forwards once to the outer `Db` (including empty
batches) and emits a single event with `op` `"batch"` and `sql` formatted as
`"batch(<n>)"` (where `<n>` is `ops.len()`). SQL text (and the batch summary string) is
allocated only when the threshold is reached and logging is enabled; below threshold or when
disabled there is zero allocation. Non-monotonic clock readings clamp to `0`. Direct
`run_savepoint` calls reject `seq == 0` with `Error.Usage` and otherwise time, log with `op`
`"tx_exec"` (allocating the SQL text only when slow and enabled), and forward;
`dialect`/`begin`/`begin_with_foreign_keys`/`commit`/`rollback`/`in_tx_signal`/`in_tx_savepoint`
forward directly without reading the clock or logging.

<div class="ref-item" id="sql-sqlite-Memory"><a class="ref-name" href="#sql-sqlite-Memory">sql.sqlite.Memory</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/sqlite/layer.blood#L136" target="_blank" rel="noopener" title="sql.sqlite.Memory on GitHub">pkg/sql/sqlite/layer.blood ↗</a></div>

```blood sig
pub layer sql.sqlite.Memory: sql.Db, Sqlite needs { std.sys.Clock } fails { sql.Error }
```

Fresh isolated in-memory SQLite database with `foreign_keys = ON`, `busy_ms = 5000`, and default
prepared-statement caching. Requires no `std.sys.Fs` capability; requires `std.sys.Clock` to
stamp the UTC wall clock from `std.sys.Clock.wall()` before each `run` statement, `run_batch`
operation, writer pragma query, and `commit`, and once on entry to `exec_script`. Closes on `provide` exit.

<div class="ref-item" id="sql-sqlite-MemoryWith"><a class="ref-name" href="#sql-sqlite-MemoryWith">sql.sqlite.MemoryWith</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/sqlite/layer.blood#L164" target="_blank" rel="noopener" title="sql.sqlite.MemoryWith on GitHub">pkg/sql/sqlite/layer.blood ↗</a></div>

```blood sig
pub layer sql.sqlite.MemoryWith(options: MemoryOptions): sql.Db, Sqlite needs { std.sys.Clock } fails { sql.Error }
```

Fresh isolated in-memory SQLite database configured via `MemoryOptions` (custom `busy_ms`,
`stmt_cache`, and optional initial `migrations` applied via `sql.migrate` before entering the
scope). If any migration fails, the database is closed before returning the error. Requires no
`std.sys.Fs` capability; requires `std.sys.Clock` to stamp the UTC wall clock from
`std.sys.Clock.wall()` before each `run` statement, `run_batch` operation, writer pragma query,
and `commit`, and once on entry to `exec_script`.

<div class="ref-item" id="sql-sqlite-Open"><a class="ref-name" href="#sql-sqlite-Open">sql.sqlite.Open</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/sqlite/layer.blood#L110" target="_blank" rel="noopener" title="sql.sqlite.Open on GitHub">pkg/sql/sqlite/layer.blood ↗</a></div>

```blood sig
pub layer sql.sqlite.Open(path: str, options: OpenOptions): sql.Db, Sqlite needs { std.sys.Fs, std.sys.Clock } fails { sql.Error }
```

File-backed SQLite layer configured via `OpenOptions` (WAL, `synchronous = NORMAL`,
`foreign_keys = ON`, supporting trailing labeled arguments such as
`sql.sqlite.Open(path, readers: 4, busy_ms: 2_000)` as well as partial overrides and `.{}`).
`readers == 0` uses a single writer; `readers > 0` adds read-only WAL connections (falling back
to the writer outside Linux/macOS, when WAL is unavailable, or when the file is not yet
materialized). Provides both `sql.Db` and `Sqlite`, and closes the pool cleanly on `provide`
exit (rolling back any uncommitted transaction best-effort). Requires `std.sys.Clock` and
stamps each connection's UTC wall clock from `std.sys.Clock.wall()` before each `run` statement,
`run_batch` operation, writer pragma query, and `commit`, and once on entry to `exec_script`.

Nested transactions inside an open `sql.tx` must use `provide { sql.InTx(tx.id()) }`
(savepoints), not a second `Db.begin` (which waits on the single writer and fails `Busy`).


## Functions

<div class="ref-item" id="sql-and_all"><a class="ref-name" href="#sql-and_all">sql.and_all</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/clause.blood#L156" target="_blank" rel="noopener" title="sql.and_all on GitHub">pkg/sql/clause.blood ↗</a></div>

```blood sig
pub fn sql.and_all(parts: [Query]) -> Query
```

Join non-empty predicate fragments with `" AND "`.
Returns an empty `Query` when none are non-empty, returns a single non-empty entry without
extra parentheses, and wraps each entry in `(...)` when two or more remain so inner `OR`
predicates cannot be altered by operator precedence. Propagates the first deferred error.
When two or more remain, each part's `)`/joiner boundary is dialect-checked at `build` time
(newline-terminating trailing line comments and rejecting unclosed literals or block comments).

<div class="ref-item" id="sql-asc"><a class="ref-name" href="#sql-asc">sql.asc</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/clause.blood#L336" target="_blank" rel="noopener" title="sql.asc on GitHub">pkg/sql/clause.blood ↗</a></div>

```blood sig
pub fn sql.asc<C: Column>(col: C) -> Query
```

Build an ascending ordering item defaulting to explicit `NULLS LAST` for cross-dialect
determinism (`order(col, Dir.Asc, Nulls.Last)`).

<div class="ref-item" id="sql-assign"><a class="ref-name" href="#sql-assign">sql.assign</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/clause.blood#L273" target="_blank" rel="noopener" title="sql.assign on GitHub">pkg/sql/clause.blood ↗</a></div>

```blood sig
pub fn sql.assign<C: Column, T: ToVal>(col: C, x: T) -> Query
```

Build a column assignment `col = ?` for use inside `set_all`, binding `x` via `ToVal`.

<div class="ref-item" id="sql-batch"><a class="ref-name" href="#sql-batch">sql.batch</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/batch.blood#L117" target="_blank" rel="noopener" title="sql.batch on GitHub">pkg/sql/batch.blood ↗</a></div>

```blood sig
pub fn sql.batch() -> Batch
```

Start a new empty linear `Batch`.

<div class="ref-item" id="sql-begin"><a class="ref-name" href="#sql-begin">sql.begin</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/query.blood#L139" target="_blank" rel="noopener" title="sql.begin on GitHub">pkg/sql/query.blood ↗</a></div>

```blood sig
pub fn sql.begin(holes: u64, static_bytes: u64) -> QueryBuilder
```

Start building a parameterized `Query` with upfront capacity for `holes` bound slots and
`static_bytes` UTF-8 bytes of literal SQL text; initial capacity hints are clamped (to
4,096 holes and 64 KiB) and the builder still grows as needed.

Marked `@interpolator` so `sql"..."` and `sql"""..."""` tagged strings lower directly into
`sql.begin`, `QueryBuilder.lit`, `QueryBuilder.val`, and `QueryBuilder.finish`.

<div class="ref-item" id="sql-bind"><a class="ref-name" href="#sql-bind">sql.bind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/query.blood#L423" target="_blank" rel="noopener" title="sql.bind on GitHub">pkg/sql/query.blood ↗</a></div>

```blood sig
pub fn sql.bind<T: ToVal>(x: T) -> Query
```

Encode any `ToVal` value (such as a user-defined enum or newtype without a `Param` impl)
as a single-parameter `Query` fragment. Encoding errors are deferred on the returned `Query`.

<div class="ref-item" id="sql-bool"><a class="ref-name" href="#sql-bool">sql.bool</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/value.blood#L23" target="_blank" rel="noopener" title="sql.bool on GitHub">pkg/sql/value.blood ↗</a></div>

```blood sig
pub fn sql.bool(v: bool) -> Val
```

Construct a SQL boolean parameter value.

<div class="ref-item" id="sql-bytes"><a class="ref-name" href="#sql-bytes">sql.bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/value.blood#L39" target="_blank" rel="noopener" title="sql.bytes on GitHub">pkg/sql/value.blood ↗</a></div>

```blood sig
pub fn sql.bytes(v: [u8]) -> Val
```

Construct a binary blob parameter value with a single exact-sized copy of `v`.

<div class="ref-item" id="sql-column"><a class="ref-name" href="#sql-column">sql.column</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/bulk.blood#L190" target="_blank" rel="noopener" title="sql.column on GitHub">pkg/sql/bulk.blood ↗</a></div>

```blood sig
pub fn sql.column<T: FromVal>(q: Query) -> Vec<T> needs { Db } fails { Error }
```

Build `q` for `Db.dialect()`, execute it, and decode every single-column row into `Vec<T>`.
Returns an empty `Vec` on 0 rows and fails immediately without calling `Db` if `q` holds a
deferred error. Accepts empty `Rows.columns` metadata (matching `Query.scalar`) and fails with
`Error.Decode` if `Rows.columns.len() > 1`, any row does not have exactly 1 cell, or any
cell fails `FromVal`.

<div class="ref-item" id="sql-derive_params"><a class="ref-name" href="#sql-derive_params">sql.derive_params</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/params.blood#L370" target="_blank" rel="noopener" title="sql.derive_params on GitHub">pkg/sql/params.blood ↗</a></div>

```blood sig
pub fn sql.derive_params(s: std.meta.Schema) -> std.meta.DerivePlan
```

Deriver entry point referenced by `@deriver(sql.derive_params, ...)` on `sql.Params`.

<div class="ref-item" id="sql-derive_patch"><a class="ref-name" href="#sql-derive_patch">sql.derive_patch</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/derive/patch.blood#L114" target="_blank" rel="noopener" title="sql.derive_patch on GitHub">pkg/sql/derive/patch.blood ↗</a></div>

```blood sig
pub fn sql.derive_patch(s: std.meta.Schema) -> std.meta.DerivePlan
```

Deriver entry point referenced by `@deriver(sql.derive_patch, ...)` on `sql.Patch`.

<div class="ref-item" id="sql-derive_row"><a class="ref-name" href="#sql-derive_row">sql.derive_row</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/derive/row.blood#L32" target="_blank" rel="noopener" title="sql.derive_row on GitHub">pkg/sql/derive/row.blood ↗</a></div>

```blood sig
pub fn sql.derive_row(s: std.meta.Schema) -> std.meta.DerivePlan
```

Deriver entry point referenced by `@deriver(sql.derive_row, ...)` on `sql.Row`.

<div class="ref-item" id="sql-derive_table"><a class="ref-name" href="#sql-derive_table">sql.derive_table</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/derive/table.blood#L800" target="_blank" rel="noopener" title="sql.derive_table on GitHub">pkg/sql/derive/table.blood ↗</a></div>

```blood sig
pub fn sql.derive_table(s: std.meta.Schema) -> std.meta.DerivePlan
```

Deriver entry point referenced by `@deriver(sql.derive_table, ...)` on `sql.Table`.

<div class="ref-item" id="sql-desc"><a class="ref-name" href="#sql-desc">sql.desc</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/clause.blood#L343" target="_blank" rel="noopener" title="sql.desc on GitHub">pkg/sql/clause.blood ↗</a></div>

```blood sig
pub fn sql.desc<C: Column>(col: C) -> Query
```

Build a descending ordering item defaulting to explicit `NULLS LAST` for cross-dialect
determinism (`order(col, Dir.Desc, Nulls.Last)`).

<div class="ref-item" id="sql-each"><a class="ref-name" href="#sql-each">sql.each</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/bulk.blood#L210" target="_blank" rel="noopener" title="sql.each on GitHub">pkg/sql/bulk.blood ↗</a></div>

```blood sig
pub fn sql.each<T: Row + std.Storable>(q: Query, f: |move T| -> Step from { f } fails E) needs { Db } fails { Error, E }
```

Build `q` for `Db.dialect()`, execute it, resolve `T.columns()` once, and pass each decoded
row by `move` to `f` in order until the rows end or `f` returns `Step.Stop`.
Fails immediately without calling `Db` if `q` holds a deferred error. Rows past a `Step.Stop`
or callback error are never decoded. Because `each` expands its closure inline, call it from a
`needs { sql.Db }` helper function when nested directly inside an enclosing `sql.tx` +
`sql.InTx` closure.

<div class="ref-item" id="sql-eq"><a class="ref-name" href="#sql-eq">sql.eq</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/clause.blood#L218" target="_blank" rel="noopener" title="sql.eq on GitHub">pkg/sql/clause.blood ↗</a></div>

```blood sig
pub fn sql.eq<C: Column, T: ToVal>(col: C, x: T) -> Query
```

Build an equality predicate `col = ?` (or `$k` on Postgres) binding `x` via `ToVal`.
Passing `Option.None` binds SQL `NULL`; use `is_null` for SQL `IS NULL` comparisons.

<div class="ref-item" id="sql-exec"><a class="ref-name" href="#sql-exec">sql.exec</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/db.blood#L254" target="_blank" rel="noopener" title="sql.exec on GitHub">pkg/sql/db.blood ↗</a></div>

```blood sig
pub fn sql.exec(s: str, params: [Val]) -> i64 needs { Db } fails { Error }
```

Execute a non-query statement (uncached, `stmt_id = 0`) and return the affected row count.

<div class="ref-item" id="sql-exec_script"><a class="ref-name" href="#sql-exec_script">sql.exec_script</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/db.blood#L259" target="_blank" rel="noopener" title="sql.exec_script on GitHub">pkg/sql/db.blood ↗</a></div>

```blood sig
pub fn sql.exec_script(s: str) needs { Db } fails { Error }
```

Execute a multi-statement SQL script (such as DDL setup).

<div class="ref-item" id="sql-ext"><a class="ref-name" href="#sql-ext">sql.ext</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/value.blood#L48" target="_blank" rel="noopener" title="sql.ext on GitHub">pkg/sql/value.blood ↗</a></div>

```blood sig
pub fn sql.ext(dialect: Dialect, tag: u32, binary: bool, move bytes: Vec<u8>) -> Val
```

Construct a dialect-tagged extension parameter value (such as a PostgreSQL OID payload).

<div class="ref-item" id="sql-frag"><a class="ref-name" href="#sql-frag">sql.frag</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/query.blood#L375" target="_blank" rel="noopener" title="sql.frag on GitHub">pkg/sql/query.blood ↗</a></div>

```blood sig
pub fn sql.frag(s: str) -> Query
```

Wrap a trusted static SQL fragment with zero bound parameters as a `Query`.
Keeps static shape so the enclosing query auto-caches under `PrepareMode.Auto`; pass fixed
literals rather than unbounded runtime strings (use `unsafe_raw` for dynamic allowlisted
tokens or `ident` for identifiers).

<div class="ref-item" id="sql-ge"><a class="ref-name" href="#sql-ge">sql.ge</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/clause.blood#L249" target="_blank" rel="noopener" title="sql.ge on GitHub">pkg/sql/clause.blood ↗</a></div>

```blood sig
pub fn sql.ge<C: Column, T: ToVal>(col: C, x: T) -> Query
```

Build a greater-than-or-equal predicate `col >= ?` binding `x` via `ToVal`.

<div class="ref-item" id="sql-gt"><a class="ref-name" href="#sql-gt">sql.gt</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/clause.blood#L243" target="_blank" rel="noopener" title="sql.gt on GitHub">pkg/sql/clause.blood ↗</a></div>

```blood sig
pub fn sql.gt<C: Column, T: ToVal>(col: C, x: T) -> Query
```

Build a greater-than predicate `col > ?` binding `x` via `ToVal`.

<div class="ref-item" id="sql-ident"><a class="ref-name" href="#sql-ident">sql.ident</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/query.blood#L392" target="_blank" rel="noopener" title="sql.ident on GitHub">pkg/sql/query.blood ↗</a></div>

```blood sig
pub fn sql.ident(name: str) -> Query
```

Build a validated SQL identifier fragment whose quote delimiter is chosen when `Query.build`
runs (backticks on `Dialect.Mysql`, double quotes on SQLite, PostgreSQL, and DuckDB).
Reuses `validate_ident` eagerly; invalid identifiers record `Error.Usage` on the returned
`Query`. Counts as non-empty (`is_empty() == false`) with `param_count() == 0`.
Treated as dynamic-shape so execution skips automatic prepared-statement caching unless
`with_prepare(PrepareMode.Always)` is set.

<div class="ref-item" id="sql-in_list"><a class="ref-name" href="#sql-in_list">sql.in_list</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/clause.blood#L285" target="_blank" rel="noopener" title="sql.in_list on GitHub">pkg/sql/clause.blood ↗</a></div>

```blood sig
pub fn sql.in_list<C: Column, T: ToVal>(col: C, xs: [T]) -> Query
```

Build a membership predicate `col IN (?, ...)` (or `$k` on Postgres) owning the `IN` operator.

Validates `col` first so a deferred error on `col` is always propagated even when `xs` is
empty. When `col` is valid and `xs` is empty, emits `1 = 0` (always false) instead of invalid
SQL `IN ()`. Follows standard SQL three-valued logic if any element encodes to `NULL`.
Takes `[T]` explicitly so `Vec<u8>` passed to `eq` remains a single BLOB parameter. Treated as
dynamic-shape so variable-length lists skip automatic prepared-statement caching unless
`with_prepare(PrepareMode.Always)` is set.

<div class="ref-item" id="sql-insert_many"><a class="ref-name" href="#sql-insert_many">sql.insert_many</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/bulk.blood#L467" target="_blank" rel="noopener" title="sql.insert_many on GitHub">pkg/sql/bulk.blood ↗</a></div>

```blood sig
pub fn sql.insert_many<R>(table: str, cols: [str], rows: [R], encode: |R, mut Vec<Val>| -> () from { encode } fails E) -> i64 needs { Db } fails { Error, E }
```

Insert `rows` into `table` across `cols` using batched multi-row `INSERT INTO ... VALUES`
statements (quoting identifiers for `Db.dialect()`) and return the total affected row count.

Validates `table` and every column in `cols` (rejecting empty `cols` or invalid identifiers
with `Error.Usage`) even when `rows` is empty. Returns `0` with 0 `Db` calls when `rows`
is empty. Reuses one row `Vec<Val>` across rows, plus the chunk `params` buffer and full-chunk
`INSERT` SQL across chunks; fails with `Error.Usage` if `encode` pushes
a number of values different from `cols.len()` or if `cols.len()` exceeds
`dialect.caps().max_bind_params` (32,766 on SQLite; 32,767 on PostgreSQL; 65,535 on MySQL and DuckDB).
A single-chunk insert executes one `Db.run`;
a multi-chunk insert runs inside a single `TxMode.Immediate` transaction (or nested savepoint
under `sql.InTx`) and rolls back on any chunk, encode, or commit error while preserving the
primary error. Inlines the loop directly rather than forwarding `encode` to
`insert_many_chunked`, matching `sql.tx`; call from a `needs { sql.Db }` helper when nested
inside `sql.tx` + `sql.InTx`.

<div class="ref-item" id="sql-insert_many_chunked"><a class="ref-name" href="#sql-insert_many_chunked">sql.insert_many_chunked</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/bulk.blood#L523" target="_blank" rel="noopener" title="sql.insert_many_chunked on GitHub">pkg/sql/bulk.blood ↗</a></div>

```blood sig
pub fn sql.insert_many_chunked<R>(table: str, cols: [str], rows: [R], max_binds: u64, encode: |R, mut Vec<Val>| -> () from { encode } fails E) -> i64 needs { Db } fails { Error, E }
```

Like `insert_many`, capping each `INSERT` statement to at most `max_binds` parameters (clamped
to `dialect.caps().max_bind_params`: 32,766 on SQLite; 32,767 on PostgreSQL; 65,535 on MySQL and DuckDB).
Fails with `Error.Usage` if `max_binds == 0` or `cols.len() > max_binds`, even when `rows`
is empty.

<div class="ref-item" id="sql-int"><a class="ref-name" href="#sql-int">sql.int</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/value.blood#L27" target="_blank" rel="noopener" title="sql.int on GitHub">pkg/sql/value.blood ↗</a></div>

```blood sig
pub fn sql.int(v: i64) -> Val
```

Construct a 64-bit signed integer parameter value.

<div class="ref-item" id="sql-internal-apply_patch_field"><a class="ref-name" href="#sql-internal-apply_patch_field">sql.internal.apply_patch_field</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/patch.blood" target="_blank" rel="noopener" title="sql.internal.apply_patch_field on GitHub">pkg/sql/patch.blood ↗</a></div>

```blood sig
pub fn sql.internal.apply_patch_field<F: PatchField>(mut up: Update, col: str, field: F, not_null: bool) fails { Error }
```

Apply one `PatchField` (`std.FieldPatch<T>` or `sql.FieldPatch<T>`) for `col` into `up`.
Referenced by `@derive(sql.Patch)` expansions.

<div class="ref-item" id="sql-internal-can_start_dollar_token"><a class="ref-name" href="#sql-internal-can_start_dollar_token">sql.internal.can_start_dollar_token</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/lex.blood" target="_blank" rel="noopener" title="sql.internal.can_start_dollar_token on GitHub">pkg/sql/lex.blood ↗</a></div>

```blood sig
pub fn sql.internal.can_start_dollar_token(src: str, pos: u64) -> bool
```

True when `pos <= src.len()` and `pos` is not immediately preceded by a PostgreSQL identifier
byte (ASCII letter/digit, `_`, `$`, or non-ASCII byte), so a `$` at `pos` can begin `$N` or
`$tag$`. Returns `false` when `pos > src.len()`.

<div class="ref-item" id="sql-internal-decode_at"><a class="ref-name" href="#sql-internal-decode_at">sql.internal.decode_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/row.blood" target="_blank" rel="noopener" title="sql.internal.decode_at on GitHub">pkg/sql/row.blood ↗</a></div>

```blood sig
pub fn sql.internal.decode_at<T: FromVal>(r: Record, map: [u32], slot: u64) -> T from {} fails { Error }
```

Decode the cell selected by `map[slot]` from `r` into `T`.
Fails with `Error.Decode` if `slot` or the mapped column index is out of range,
or if the cell value cannot decode into `T`.

<div class="ref-item" id="sql-internal-derive_col"><a class="ref-name" href="#sql-internal-derive_col">sql.internal.derive_col</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/table.blood" target="_blank" rel="noopener" title="sql.internal.derive_col on GitHub">pkg/sql/table.blood ↗</a></div>

```blood sig
pub fn sql.internal.derive_col<T>(table: str, name: str) -> Col<T> from {}
```

Construct a `Col<T>` for compile-time-validated identifiers.
Referenced by `@derive(sql.Table)` expansions. `Col.of` and `Param for Col<T>` still
validate identifiers before emitting SQL, so invalid names cannot produce unvalidated SQL.

<div class="ref-item" id="sql-internal-derive_slot"><a class="ref-name" href="#sql-internal-derive_slot">sql.internal.derive_slot</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/params.blood" target="_blank" rel="noopener" title="sql.internal.derive_slot on GitHub">pkg/sql/params.blood ↗</a></div>

```blood sig
pub fn sql.internal.derive_slot<P, T>(index: u64) -> Slot<P, T> from {}
```

Construct a `Slot<P, T>` for field `index`.
Referenced by `@derive(sql.Params)` expansions. `TemplateBuilder.slot` and `Template.bind`
both bounds-check `index` against `P.param_count()` and record `Error.Usage` if out of range.

<div class="ref-item" id="sql-internal-encode_param"><a class="ref-name" href="#sql-internal-encode_param">sql.internal.encode_param</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/params.blood" target="_blank" rel="noopener" title="sql.internal.encode_param on GitHub">pkg/sql/params.blood ↗</a></div>

```blood sig
pub fn sql.internal.encode_param<T: ToVal>(v: T) -> Val from {} fails { Error }
```

Encode one field value via `ToVal`.
Referenced by `@derive(sql.Params)` expansions.

<div class="ref-item" id="sql-internal-guard_scan_chunks"><a class="ref-name" href="#sql-internal-guard_scan_chunks">sql.internal.guard_scan_chunks</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/lex.blood" target="_blank" rel="noopener" title="sql.internal.guard_scan_chunks on GitHub">pkg/sql/lex.blood ↗</a></div>

```blood sig
pub fn sql.internal.guard_scan_chunks(src: str, cuts: [u64], dialect: Dialect) -> bool fails { Error }
```

Verification hook feeding monotonic UTF-8-boundary prefixes `src[0..c]` for each `c` in `cuts`
(then all of `src`) into `GuardScan` and returning `guard_scan_finish_where`.
Fails with `Error.Usage` if a cut decreases, exceeds `src.len()`, or splits a UTF-8 scalar.

<div class="ref-item" id="sql-internal-savepoint_op_sql"><a class="ref-name" href="#sql-internal-savepoint_op_sql">sql.internal.savepoint_op_sql</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/tx.blood" target="_blank" rel="noopener" title="sql.internal.savepoint_op_sql on GitHub">pkg/sql/tx.blood ↗</a></div>

```blood sig
pub fn sql.internal.savepoint_op_sql(op: SavepointOp, n: u64) -> str
```

Package-internal SSOT for managed savepoint SQL (`SAVEPOINT sp_<n>`,
`RELEASE SAVEPOINT sp_<n>`, `ROLLBACK TO SAVEPOINT sp_<n>`), shared by
`Db.run_savepoint`'s default body and backend overrides such as `sql.pg`.

<div class="ref-item" id="sql-internal-skip_sql_span"><a class="ref-name" href="#sql-internal-skip_sql_span">sql.internal.skip_sql_span</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/lex.blood" target="_blank" rel="noopener" title="sql.internal.skip_sql_span on GitHub">pkg/sql/lex.blood ↗</a></div>

```blood sig
pub fn sql.internal.skip_sql_span(src: str, i: u64, dialect: Dialect) -> u64 fails { Error }
```

If a quoted literal (including PostgreSQL/DuckDB `E'...'` newline continuations), quoted
identifier, line comment (`--`, plus `#` on MySQL), `/* ... */`
block comment (nested on PostgreSQL/DuckDB), or PostgreSQL/DuckDB `$tag$...$tag$` literal
begins at byte offset `i` in `src` under `dialect`, return the offset immediately past it (`> i`)
— for line comments, the offset *of* the terminating LF (or LF/CR on PostgreSQL/DuckDB), or
`src.len()` at EOF. Otherwise (including `i >= src.len()`) return `i`.
Assumes default server modes: MySQL `ANSI_QUOTES` and `NO_BACKSLASH_ESCAPES` off (with `--`
requiring trailing whitespace/control/EOF) and PostgreSQL/DuckDB `standard_conforming_strings = on`.
Fails with `Error.Syntax { at }` on unterminated literals, identifiers, or block comments
(`at` is `i`, or the opening `'` of an unterminated `E'...'` newline continuation segment).

<div class="ref-item" id="sql-internal-table_cols"><a class="ref-name" href="#sql-internal-table_cols">sql.internal.table_cols</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/table.blood" target="_blank" rel="noopener" title="sql.internal.table_cols on GitHub">pkg/sql/table.blood ↗</a></div>

```blood sig
pub fn sql.internal.table_cols(cols_csv: str) -> Query from {}
```

Format a comma-separated list of column identifiers (`"id,title,done"`) as a validated,
dialect-deferred column-list fragment (`` `id`, `title`, `done` `` on `Dialect.Mysql`,
`"id", "title", "done"` elsewhere) without allocating an intermediate `Vec<str>`.
Referenced by `@derive(sql.Table)` expansions. Records `Error.Usage` if `cols_csv` is
empty or any segment (including empty or whitespace-padded segments) fails `validate_ident`.

<div class="ref-item" id="sql-internal-table_cols_as"><a class="ref-name" href="#sql-internal-table_cols_as">sql.internal.table_cols_as</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/table.blood" target="_blank" rel="noopener" title="sql.internal.table_cols_as on GitHub">pkg/sql/table.blood ↗</a></div>

```blood sig
pub fn sql.internal.table_cols_as(alias: str, cols_csv: str) -> Query from {}
```

Format a comma-separated list of column identifiers (`"id,title,done"`) as validated,
alias-qualified, dialect-deferred SQL (`` `alias`.`id`, `alias`.`title` `` on
`Dialect.Mysql`, `"alias"."id", "alias"."title"` elsewhere) without allocating an intermediate
`Vec<str>`.
Keeps static shape for automatic prepared-statement caching; pass a fixed literal alias rather
than unbounded runtime strings (matching `Col.of`).
Referenced by `@derive(sql.Table)` expansions. Records `Error.Usage` if `alias` is invalid,
`cols_csv` is empty, or any segment (including empty or whitespace-padded segments) fails
`validate_ident`.

<div class="ref-item" id="sql-internal-table_delete"><a class="ref-name" href="#sql-internal-table_delete">sql.internal.table_delete</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/table.blood" target="_blank" rel="noopener" title="sql.internal.table_delete on GitHub">pkg/sql/table.blood ↗</a></div>

```blood sig
pub fn sql.internal.table_delete<P: ToVal>(table: str, pk_col: str, id: P) -> i64 needs { Db } fails { Error }
```

Delete rows matching primary key `id` via `Db.dialect()` and `Db.run` (auto-cached).
Validates identifiers and encodes `id` before calling `Db`.
Referenced by `@derive(sql.Table)` expansions.

<div class="ref-item" id="sql-internal-table_find"><a class="ref-name" href="#sql-internal-table_find">sql.internal.table_find</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/table.blood" target="_blank" rel="noopener" title="sql.internal.table_find on GitHub">pkg/sql/table.blood ↗</a></div>

```blood sig
pub fn sql.internal.table_find<T: Row, P: ToVal>(table: str, cols_csv: str, pk_col: str, id: P) -> Option<T> needs { Db } fails { Error }
```

Fetch at most one `T` row by primary key `id` via `Db.dialect()` and `Db.run` (auto-cached).
Validates identifiers and encodes `id` before calling `Db`.
Referenced by `@derive(sql.Table)` expansions.

<div class="ref-item" id="sql-internal-table_ident"><a class="ref-name" href="#sql-internal-table_ident">sql.internal.table_ident</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/table.blood" target="_blank" rel="noopener" title="sql.internal.table_ident on GitHub">pkg/sql/table.blood ↗</a></div>

```blood sig
pub fn sql.internal.table_ident(name: str) -> Query from {}
```

Build a validated, static-shape SQL identifier fragment for a compile-time-known table name.
Referenced by `@derive(sql.Table)` expansions so `{T}.table()` participates in automatic
prepared-statement caching; use `sql.ident` for runtime names so they cannot churn caches.
Records `Error.Usage` if `name` fails `validate_ident`.

<div class="ref-item" id="sql-internal-table_insert"><a class="ref-name" href="#sql-internal-table_insert">sql.internal.table_insert</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/table.blood" target="_blank" rel="noopener" title="sql.internal.table_insert on GitHub">pkg/sql/table.blood ↗</a></div>

```blood sig
pub fn sql.internal.table_insert(table: str, cols_csv: str, params: Vec<Val>) -> i64 needs { Db } fails { Error }
```

Insert one row with bound `params` matching `cols_csv` via `Db.dialect()` and `Db.run` (auto-cached).
Validates identifiers and parameter arity before calling `Db`.
Referenced by `@derive(sql.Table)` expansions.

<div class="ref-item" id="sql-internal-table_update"><a class="ref-name" href="#sql-internal-table_update">sql.internal.table_update</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/table.blood" target="_blank" rel="noopener" title="sql.internal.table_update on GitHub">pkg/sql/table.blood ↗</a></div>

```blood sig
pub fn sql.internal.table_update(table: str, set_cols_csv: str, pk_col: str, params: Vec<Val>) -> i64 needs { Db } fails { Error }
```

Update one row by primary key with bound `params` (non-PK columns in `set_cols_csv` order,
followed by the primary key) via `Db.run` (auto-cached). When `set_cols_csv` is empty (PK-only
table), returns `0` without calling `Db`. Validates identifiers and parameter arity before
calling `Db`.
Referenced by `@derive(sql.Table)` expansions.

<div class="ref-item" id="sql-is_not_null"><a class="ref-name" href="#sql-is_not_null">sql.is_not_null</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/clause.blood#L267" target="_blank" rel="noopener" title="sql.is_not_null on GitHub">pkg/sql/clause.blood ↗</a></div>

```blood sig
pub fn sql.is_not_null<C: Column>(col: C) -> Query
```

Build a `col IS NOT NULL` predicate.

<div class="ref-item" id="sql-is_null"><a class="ref-name" href="#sql-is_null">sql.is_null</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/clause.blood#L261" target="_blank" rel="noopener" title="sql.is_null on GitHub">pkg/sql/clause.blood ↗</a></div>

```blood sig
pub fn sql.is_null<C: Column>(col: C) -> Query
```

Build a `col IS NULL` predicate.

<div class="ref-item" id="sql-is_retryable"><a class="ref-name" href="#sql-is_retryable">sql.is_retryable</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/retry.blood#L9" target="_blank" rel="noopener" title="sql.is_retryable on GitHub">pkg/sql/retry.blood ↗</a></div>

```blood sig
pub fn sql.is_retryable(err: Error) -> bool
```

Whether `err` represents a transient contention failure worth retrying in a fresh transaction.

Matches `Error.Busy` and `Error.Timeout`. Structural, constraint, decode, usage, and
transaction-lifecycle errors return `false`.

<div class="ref-item" id="sql-join_queries"><a class="ref-name" href="#sql-join_queries">sql.join_queries</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/clause.blood#L146" target="_blank" rel="noopener" title="sql.join_queries on GitHub">pkg/sql/clause.blood ↗</a></div>

```blood sig
pub fn sql.join_queries(parts: [Query], sep: str) -> Query
```

Join non-empty `Query` fragments with `sep`, skipping entries where `Query.is_empty` is true.
Returns an empty `Query` when `parts` is empty or every entry is empty.
Propagates the first deferred error encountered (`Query.is_empty` is false on errored queries).
At `build` time, each boundary before `sep` is checked under the
rendering `Dialect`, appending `"\n"` after an unterminated line comment and failing with
`Error.Syntax` on an unclosed literal or block comment.

<div class="ref-item" id="sql-le"><a class="ref-name" href="#sql-le">sql.le</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/clause.blood#L237" target="_blank" rel="noopener" title="sql.le on GitHub">pkg/sql/clause.blood ↗</a></div>

```blood sig
pub fn sql.le<C: Column, T: ToVal>(col: C, x: T) -> Query
```

Build a less-than-or-equal predicate `col <= ?` binding `x` via `ToVal`.

<div class="ref-item" id="sql-like"><a class="ref-name" href="#sql-like">sql.like</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/clause.blood#L255" target="_blank" rel="noopener" title="sql.like on GitHub">pkg/sql/clause.blood ↗</a></div>

```blood sig
pub fn sql.like<C: Column>(col: C, pat: str) -> Query
```

Build a pattern predicate `col LIKE ?` binding `pat` as a text parameter.

<div class="ref-item" id="sql-list"><a class="ref-name" href="#sql-list">sql.list</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/query.blood#L403" target="_blank" rel="noopener" title="sql.list on GitHub">pkg/sql/query.blood ↗</a></div>

```blood sig
pub fn sql.list<T: ToVal>(xs: [T]) -> Query
```

Encode a non-empty slice as a parenthesized bound-parameter list (`(?, ...)` on SQLite,
`($k, ...)` on PostgreSQL) for `IN` clauses.

Records `Error.Usage` when `xs` is empty (avoids invalid `IN ()` and prevents silently
inverting `NOT IN` via `1 = 0`). Kept as an explicit helper so `Vec<u8>` stays unambiguously
a single `Val.Bytes` BLOB parameter. Treated as dynamic-shape so variable-length lists skip
automatic prepared-statement caching unless `with_prepare(PrepareMode.Always)` is set.

<div class="ref-item" id="sql-load_many"><a class="ref-name" href="#sql-load_many">sql.load_many</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/bulk.blood#L246" target="_blank" rel="noopener" title="sql.load_many on GitHub">pkg/sql/bulk.blood ↗</a></div>

```blood sig
pub fn sql.load_many<T: Row, K: ToVal + std.Eq + std.Hash + std.Clone>(table: str, fk_col: str, ids: [K], key_of: |T| -> K from { key_of } fails E) -> Map<K, Vec<T>> needs { Db } fails { Error, E }
```

Load rows of `T` from `table` whose `fk_col` matches any ID in `ids`, grouped by `key_of`
in query row order per key (missing keys are omitted).

Deduplicates `ids` and groups results into unkeyed `Set`/`Map` (for trusted keys only). Call
`load_many_with_key` with a secret `std.crypto.SipKey` from `std.crypto.SipKey.random()` when
`ids` or `key_of` outputs come from untrusted input.

Validates `table`, `fk_col`, and `T.columns()` via `validate_ident` even when `ids` is empty
(rejecting empty `T.columns()` or invalid identifiers with `Error.Usage`), and quotes
identifiers for `Db.dialect()`. When `ids` is empty, returns an empty `Map` with 0 `Db` calls.
Deduplicates `ids` in first-seen order before encoding using Blood `Eq`/`Hash` equality (not
collation-aware SQL equality). Splits the `IN (...)` list to `dialect.caps().max_bind_params`
(32,767 on PostgreSQL; 65,535 on MySQL and DuckDB), and on SQLite additionally caps each query to stay
within 32,000 lexer tokens (accounting for `T.columns().len()`, minimum 1) and at most 14,000
IDs (below `bsqlite`'s 32,768 `MAX_SQL_TOKENS`). Inlines the loop directly rather than
forwarding `key_of` to `load_many_chunked`, matching `sql.tx`; call from a `needs { sql.Db }`
helper when nested inside `sql.tx` + `sql.InTx`.

<div class="ref-item" id="sql-load_many_chunked"><a class="ref-name" href="#sql-load_many_chunked">sql.load_many_chunked</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/bulk.blood#L298" target="_blank" rel="noopener" title="sql.load_many_chunked on GitHub">pkg/sql/bulk.blood ↗</a></div>

```blood sig
pub fn sql.load_many_chunked<T: Row, K: ToVal + std.Eq + std.Hash + std.Clone>(table: str, fk_col: str, ids: [K], max_binds: u64, key_of: |T| -> K from { key_of } fails E) -> Map<K, Vec<T>> needs { Db } fails { Error, E }
```

Like `load_many`, capping each `IN (...)` query to at most `max_binds` parameters (clamped to
the safe per-statement `IN (...)` limit: on SQLite, within the 32,000-token budget accounting
for `T.columns().len()` and at most 14,000 IDs; on PostgreSQL, MySQL, and DuckDB,
`dialect.caps().max_bind_params` — 32,767 on PostgreSQL, 65,535 on MySQL and DuckDB).
Fails with `Error.Usage` if `max_binds == 0`, even when `ids` is empty.

Deduplicates `ids` and groups results into unkeyed `Set`/`Map` (for trusted keys only). Call
`load_many_chunked_with_key` with a secret `std.crypto.SipKey` from
`std.crypto.SipKey.random()` when `ids` or `key_of` outputs come from untrusted input.

<div class="ref-item" id="sql-load_many_chunked_with_key"><a class="ref-name" href="#sql-load_many_chunked_with_key">sql.load_many_chunked_with_key</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/bulk.blood#L406" target="_blank" rel="noopener" title="sql.load_many_chunked_with_key on GitHub">pkg/sql/bulk.blood ↗</a></div>

```blood sig
pub fn sql.load_many_chunked_with_key<T: Row, K: ToVal + std.Eq + std.SipHash + std.Clone>(table: str, fk_col: str, ids: [K], max_binds: u64, key: std.crypto.SipKey, key_of: |T| -> K from { key_of } fails E) -> std.SecureMap<K, Vec<T>> needs { Db } fails { Error, E }
```

Like `load_many_chunked`, deduplicating `ids` and grouping rows into a `std.SecureMap` keyed by
`key` using `std.SipHash` instead of unkeyed `Set`/`Map`.

Keeps `sql` free of `std.sys.Random`; pass a secret `std.crypto.SipKey` from
`std.crypto.SipKey.random()` when `ids` or `key_of` outputs come from untrusted input, or a
fixed key for deterministic tests. Fails with `Error.Usage` if `max_binds == 0`, even when
`ids` is empty, and returns an empty `std.SecureMap` seeded with `key` with 0 `Db` calls when
`ids` is empty.

<div class="ref-item" id="sql-load_many_with_key"><a class="ref-name" href="#sql-load_many_with_key">sql.load_many_with_key</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/bulk.blood#L354" target="_blank" rel="noopener" title="sql.load_many_with_key on GitHub">pkg/sql/bulk.blood ↗</a></div>

```blood sig
pub fn sql.load_many_with_key<T: Row, K: ToVal + std.Eq + std.SipHash + std.Clone>(table: str, fk_col: str, ids: [K], key: std.crypto.SipKey, key_of: |T| -> K from { key_of } fails E) -> std.SecureMap<K, Vec<T>> needs { Db } fails { Error, E }
```

Like `load_many`, deduplicating `ids` and grouping rows into a `std.SecureMap` keyed by `key`
using `std.SipHash` instead of unkeyed `Set`/`Map`.

Keeps `sql` free of `std.sys.Random`; pass a secret `std.crypto.SipKey` from
`std.crypto.SipKey.random()` when `ids` or `key_of` outputs come from untrusted input, or a
fixed key for deterministic tests. Validates `table`, `fk_col`, and `T.columns()` even when
`ids` is empty, returns an empty `std.SecureMap` seeded with `key` with 0 `Db` calls when
`ids` is empty, and preserves query row order per key (missing keys are omitted). Inlines the
loop directly rather than forwarding `key_of` to `load_many_chunked_with_key`, matching
`load_many` and `sql.tx`; call from a `needs { sql.Db }` helper when nested inside `sql.tx` +
`sql.InTx`.

<div class="ref-item" id="sql-lt"><a class="ref-name" href="#sql-lt">sql.lt</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/clause.blood#L231" target="_blank" rel="noopener" title="sql.lt on GitHub">pkg/sql/clause.blood ↗</a></div>

```blood sig
pub fn sql.lt<C: Column, T: ToVal>(col: C, x: T) -> Query
```

Build a less-than predicate `col < ?` binding `x` via `ToVal`.

<div class="ref-item" id="sql-migrate"><a class="ref-name" href="#sql-migrate">sql.migrate</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/migrate.blood#L825" target="_blank" rel="noopener" title="sql.migrate on GitHub">pkg/sql/migrate.blood ↗</a></div>

```blood sig
pub fn sql.migrate(migrations: [Migration]) -> u64 needs { Db } fails { Error }
```

Apply all pending forward-only migrations in strictly ascending `version` order and return the
number newly applied.

Preflight validates metadata across the entire input slice in memory before touching `Db`
(positive strictly ascending versions, non-blank ASCII-whitespace/UTF-8-BOM `name`, non-empty
`up`). It then queries `Db.dialect()` and rejects `Dialect.Mysql` with `Error.Usage` before
running any dialect-specific lexical preflight or touching schema state. That preflight splits
statements and checks non-empty statements, terminated lexical spans rather than full backend
SQL grammar, dialect-specific comments/quotes/identifiers (assuming default server string modes:
PostgreSQL/DuckDB `standard_conforming_strings = on`, matching `lex.blood`), no bare `\r` (not
`\r\n`) inside `--` line comments on every supported dialect, and, skipping leading UTF-8
BOMs, whitespace,
and comments, rejects top-level transaction-control statements `COMMIT`, `END`, `ROLLBACK`,
`ABORT`, `BEGIN`, `START`, `SAVEPOINT`, `RELEASE`, and two-keyword `PREPARE TRANSACTION`
with `Error.Usage`. All of this runs before creating `schema_migrations` or running any DDL,
query, or transaction.
Creates `schema_migrations` if absent (no `std.sys.Clock` required), verifies SHA-256 checksums
of all supplied already-applied versions (failing `Error.MigrationMismatch { version }` before
applying any migration), and rejects pending migrations older than the highest already-applied
version with `Error.Usage`. Already-applied versions omitted from `migrations` (such as an
older binary during a rolling deploy) are ignored. Assumes a single concurrent migrator
(`schema_migrations` creation and reading applied rows run outside `tx_write`). Each pending
migration executes its statements and records its row inside one `TxMode.Immediate` transaction
(`tx_write`, or `Db.begin_with_foreign_keys` for SQLite migrations with a leading
`PRAGMA foreign_keys` setter) so failures roll back atomically.

On `Dialect.Sqlite`, because SQLite ignores `PRAGMA foreign_keys` inside a transaction, a
pending migration may start with a single `PRAGMA [main.]foreign_keys = <bool>` or `(<bool>)`
setter (`off`/`false`/`no`/`0` or `on`/`true`/`yes`/`1`, optionally quoted), plus an optional
paired trailing `ON` setter after a leading `OFF` (for table rebuilds). After loading
`schema_migrations` and verifying checksums, all pending migrations are checked before any
pending migration runs (already-applied migrations are skipped so historical scripts keep
passing checksum checks). Any `PRAGMA [schema.]foreign_keys` statement with an embedded NUL
byte, or any other `PRAGMA [schema.]foreign_keys` setter (pragma-only, mid-migration,
duplicate, unpaired trailing, interior unquoted vertical tab, non-`main` schema, single-quoted
schema/pragma name, trailing tokens, or non-canonical value), fails with `Error.Usage`; a
NUL-free read-only `PRAGMA foreign_keys` getter is untouched. Leading and paired trailing
setters are stripped from the body, and the migration runs inside
`Db.begin_with_foreign_keys` (which holds one writer lease across probe, toggle, `BEGIN`, and
restoration of the prior setting, so an originally `OFF` writer stays `OFF` even with a paired
trailing `ON`). When turning `ON` to `OFF`, `migrate` runs `PRAGMA foreign_key_check` as the
final statement before commit (after inserting the `schema_migrations` row, covering the whole
`main` database), failing `Error.ForeignKeyViolation` and rolling back on any returned row.
Checksums always cover the unmodified `up` text.

Rejects `Dialect.Mysql` with `Error.Usage` right after `Db.dialect()` and before lexical
preflight, creating `schema_migrations`, or running any DDL, query, or transaction (when
`migrations` is non-empty), because MySQL DDL causes an implicit commit and cannot guarantee
atomic rollback with the `schema_migrations` record.

<div class="ref-item" id="sql-ne"><a class="ref-name" href="#sql-ne">sql.ne</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/clause.blood#L225" target="_blank" rel="noopener" title="sql.ne on GitHub">pkg/sql/clause.blood ↗</a></div>

```blood sig
pub fn sql.ne<C: Column, T: ToVal>(col: C, x: T) -> Query
```

Build an inequality predicate `col <> ?` binding `x` via `ToVal`.
Passing `Option.None` binds SQL `NULL`; use `is_not_null` for SQL `IS NOT NULL` comparisons.

<div class="ref-item" id="sql-not_in_list"><a class="ref-name" href="#sql-not_in_list">sql.not_in_list</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/clause.blood#L296" target="_blank" rel="noopener" title="sql.not_in_list on GitHub">pkg/sql/clause.blood ↗</a></div>

```blood sig
pub fn sql.not_in_list<C: Column, T: ToVal>(col: C, xs: [T]) -> Query
```

Build a negated membership predicate `col NOT IN (?, ...)` (or `$k` on Postgres).

Validates `col` first so a deferred error on `col` is always propagated even when `xs` is
empty. When `col` is valid and `xs` is empty, emits `1 = 1` (always true) instead of invalid
`NOT IN ()` or `NOT IN (NULL)`. Follows standard SQL three-valued logic if any element encodes
to `NULL`. Treated as dynamic-shape so variable-length lists skip automatic prepared-statement
caching unless `with_prepare(PrepareMode.Always)` is set.

<div class="ref-item" id="sql-null"><a class="ref-name" href="#sql-null">sql.null</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/value.blood#L19" target="_blank" rel="noopener" title="sql.null on GitHub">pkg/sql/value.blood ↗</a></div>

```blood sig
pub fn sql.null() -> Val
```

Construct a SQL `NULL` parameter value.

<div class="ref-item" id="sql-opt"><a class="ref-name" href="#sql-opt">sql.opt</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/clause.blood#L208" target="_blank" rel="noopener" title="sql.opt on GitHub">pkg/sql/clause.blood ↗</a></div>

```blood sig
pub fn sql.opt<T>(val: Option<T>, f: |T| -> Query from { f }) -> Query
```

Explicit opt-in for an optional clause: returns an empty `Query` when `val` is `Option.None`,
or `f(value)` when `val` is `Option.Some`. Keeping omission explicit prevents a missing
required filter (such as `tenant_id`) from being silently dropped.

<div class="ref-item" id="sql-or_all"><a class="ref-name" href="#sql-or_all">sql.or_all</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/clause.blood#L166" target="_blank" rel="noopener" title="sql.or_all on GitHub">pkg/sql/clause.blood ↗</a></div>

```blood sig
pub fn sql.or_all(parts: [Query]) -> Query
```

Join non-empty predicate fragments with `" OR "`.
Returns an empty `Query` when none are non-empty, returns a single non-empty entry without
extra parentheses, and wraps each entry in `(...)` when two or more remain.
Propagates the first deferred error.
When two or more remain, each part's `)`/joiner boundary is dialect-checked at `build` time
(newline-terminating trailing line comments and rejecting unclosed literals or block comments).

<div class="ref-item" id="sql-order"><a class="ref-name" href="#sql-order">sql.order</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/clause.blood#L319" target="_blank" rel="noopener" title="sql.order on GitHub">pkg/sql/clause.blood ↗</a></div>

```blood sig
pub fn sql.order<C: Column>(col: C, dir: Dir, nulls: Nulls) -> Query
```

Build an ordering item such as `col ASC NULLS FIRST` or `col DESC NULLS LAST`.
Note: explicit `NULLS FIRST`/`NULLS LAST` targets SQLite 3.30+, PostgreSQL, and DuckDB and is
not supported by MySQL.

<div class="ref-item" id="sql-order_by"><a class="ref-name" href="#sql-order_by">sql.order_by</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/clause.blood#L352" target="_blank" rel="noopener" title="sql.order_by on GitHub">pkg/sql/clause.blood ↗</a></div>

```blood sig
pub fn sql.order_by(parts: [Query]) -> Query
```

Join non-empty ordering items with `", "` and prefix with `"ORDER BY "`.
Returns an empty `Query` when no ordering items remain.
When two or more remain, each boundary before `", "` is dialect-checked at `build` time
(newline-terminating trailing line comments and rejecting unclosed literals or block comments).

<div class="ref-item" id="sql-patch_one"><a class="ref-name" href="#sql-patch_one">sql.patch_one</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/patch.blood#L258" target="_blank" rel="noopener" title="sql.patch_one on GitHub">pkg/sql/patch.blood ↗</a></div>

```blood sig
pub fn sql.patch_one<T: Table + Row, P: Patch, I: ToVal>(id: I, patch: P) -> T needs { Db } fails { Error }
```

Apply `patch` to the row matching primary key `id` in `T` and return the decoded `T`, reading
the table and primary-key column names from `T: Table` and auto-caching when static-shape.
When every field in `patch` is `.Unchanged`, skips `UPDATE` and executes
`SELECT <T.columns()> FROM <table> WHERE ...` (including any extra `WHERE` predicates added
by a custom `Patch`, still respecting `static_shape` for caching) so an empty patch returns
the existing matching row (or fails `Error.NotFound`). Validates `id`, table/PK identifiers,
`patch`, rendered `where_query` fragments (failing `Error.Syntax { at }` on unterminated
spans), and `T.columns()` before calling `Db`.

<div class="ref-item" id="sql-patch_opt"><a class="ref-name" href="#sql-patch_opt">sql.patch_opt</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/patch.blood#L266" target="_blank" rel="noopener" title="sql.patch_opt on GitHub">pkg/sql/patch.blood ↗</a></div>

```blood sig
pub fn sql.patch_opt<T: Table + Row, P: Patch, I: ToVal>(id: I, patch: P) -> Option<T> needs { Db } fails { Error }
```

Like `patch_one`, returning `None` instead of `Error.NotFound` when no row matches.

<div class="ref-item" id="sql-query_as"><a class="ref-name" href="#sql-query_as">sql.query_as</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/db.blood#L218" target="_blank" rel="noopener" title="sql.query_as on GitHub">pkg/sql/db.blood ↗</a></div>

```blood sig
pub fn sql.query_as<T: Row>(s: str, params: [Val]) -> Vec<T> needs { Db } fails { Error }
```

Execute `s` (uncached, `stmt_id = 0`) and decode every returned row into `T`.

<div class="ref-item" id="sql-query_one"><a class="ref-name" href="#sql-query_one">sql.query_one</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/db.blood#L225" target="_blank" rel="noopener" title="sql.query_one on GitHub">pkg/sql/db.blood ↗</a></div>

```blood sig
pub fn sql.query_one<T: Row>(s: str, params: [Val]) -> T needs { Db } fails { Error }
```

Execute `s` (uncached, `stmt_id = 0`) and decode the single returned row into `T`.
Fails with `Error.NotFound` on 0 rows and `Error.Decode` on more than 1 row.

<div class="ref-item" id="sql-query_opt"><a class="ref-name" href="#sql-query_opt">sql.query_opt</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/db.blood#L232" target="_blank" rel="noopener" title="sql.query_opt on GitHub">pkg/sql/db.blood ↗</a></div>

```blood sig
pub fn sql.query_opt<T: Row>(s: str, params: [Val]) -> Option<T> needs { Db } fails { Error }
```

Execute `s` (uncached, `stmt_id = 0`) and decode at most one returned row into `T`.
Returns `None` on 0 rows and fails with `Error.Decode` on more than 1 row.

<div class="ref-item" id="sql-real"><a class="ref-name" href="#sql-real">sql.real</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/value.blood#L31" target="_blank" rel="noopener" title="sql.real on GitHub">pkg/sql/value.blood ↗</a></div>

```blood sig
pub fn sql.real(v: f64) -> Val
```

Construct a 64-bit floating-point parameter value.

<div class="ref-item" id="sql-resolve_columns"><a class="ref-name" href="#sql-resolve_columns">sql.resolve_columns</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/row.blood#L85" target="_blank" rel="noopener" title="sql.resolve_columns on GitHub">pkg/sql/row.blood ↗</a></div>

```blood sig
pub fn sql.resolve_columns(requested: [str], available: [str]) -> Vec<u32> fails { Error }
```

Resolve each requested column name against `available` once per query.
Fails with `Error.Decode` if `requested` contains duplicates, a requested column is missing,
a requested column appears more than once in `available` (duplicate unrequested columns are
ignored), or the matched index sits past `u32` range.

<div class="ref-item" id="sql-returning_all"><a class="ref-name" href="#sql-returning_all">sql.returning_all</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/db.blood#L276" target="_blank" rel="noopener" title="sql.returning_all on GitHub">pkg/sql/db.blood ↗</a></div>

```blood sig
pub fn sql.returning_all<T: Row>(s: str, params: [Val]) -> Vec<T> needs { Db } fails { Error }
```

Execute a DML statement with `RETURNING` (uncached, `stmt_id = 0`) and decode every returned row.

<div class="ref-item" id="sql-returning_one"><a class="ref-name" href="#sql-returning_one">sql.returning_one</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/db.blood#L264" target="_blank" rel="noopener" title="sql.returning_one on GitHub">pkg/sql/db.blood ↗</a></div>

```blood sig
pub fn sql.returning_one<T: Row>(s: str, params: [Val]) -> T needs { Db } fails { Error }
```

Execute a DML statement with `RETURNING` (uncached, `stmt_id = 0`) and decode the single returned row.

<div class="ref-item" id="sql-returning_opt"><a class="ref-name" href="#sql-returning_opt">sql.returning_opt</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/db.blood#L270" target="_blank" rel="noopener" title="sql.returning_opt on GitHub">pkg/sql/db.blood ↗</a></div>

```blood sig
pub fn sql.returning_opt<T: Row>(s: str, params: [Val]) -> Option<T> needs { Db } fails { Error }
```

Execute a DML statement with `RETURNING` (uncached, `stmt_id = 0`) and decode at most one returned row.

<div class="ref-item" id="sql-savepoint"><a class="ref-name" href="#sql-savepoint">sql.savepoint</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/tx.blood#L81" target="_blank" rel="noopener" title="sql.savepoint on GitHub">pkg/sql/tx.blood ↗</a></div>

```blood sig
pub fn sql.savepoint<T>(body: || -> T from { body } fails E) -> T needs { Db } fails { Error, E }
```

Run `body` inside a nested savepoint when `Db` is rebound by `InTx`.

Calls `Db.begin(TxMode.Deferred)` on entry (`SAVEPOINT sp_N` under `InTx`), `Db.commit`
(`RELEASE SAVEPOINT sp_N`) on normal return, and `Db.rollback` (`ROLLBACK TO SAVEPOINT sp_N`
followed by `RELEASE SAVEPOINT sp_N`) on failure or failed release while preserving the
primary error and any `InTx` poison state.

Call inside `provide { sql.InTx(tx.id()) }` via a `needs { Db }` helper (matching `sql.tx`,
because `@inline` block expansion rejects calling it directly inside a stacked stateful `InTx`
`provide` block); calling directly on a top-level single-writer `Db` (such as `sql.sqlite`)
begins a transaction without rebinding `Db`.
Inlines the guard directly rather than delegating to `tx_with`, matching `tx`.

<div class="ref-item" id="sql-scalar"><a class="ref-name" href="#sql-scalar">sql.scalar</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/db.blood#L240" target="_blank" rel="noopener" title="sql.scalar on GitHub">pkg/sql/db.blood ↗</a></div>

```blood sig
pub fn sql.scalar<T: FromVal>(s: str, params: [Val]) -> T needs { Db } fails { Error }
```

Execute `s` expecting exactly one row containing one column, decoded via `FromVal`.
Accepts empty `Rows.columns` metadata and rejects `columns.len() > 1`.
Fails with `Error.NotFound` on 0 rows and `Error.Decode` on >1 row, !=1 column, or a `FromVal` decode error.

<div class="ref-item" id="sql-scalar_opt"><a class="ref-name" href="#sql-scalar_opt">sql.scalar_opt</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/db.blood#L248" target="_blank" rel="noopener" title="sql.scalar_opt on GitHub">pkg/sql/db.blood ↗</a></div>

```blood sig
pub fn sql.scalar_opt<T: FromVal>(s: str, params: [Val]) -> Option<T> needs { Db } fails { Error }
```

Execute `s` expecting zero or one row containing one column, decoded via `FromVal`.
Accepts empty `Rows.columns` metadata and rejects `columns.len() > 1`.
Returns `None` on 0 rows or a `NULL` cell; fails with `Error.Decode` on >1 row, !=1 column, or a `FromVal` decode error.

<div class="ref-item" id="sql-set_all"><a class="ref-name" href="#sql-set_all">sql.set_all</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/clause.blood#L200" target="_blank" rel="noopener" title="sql.set_all on GitHub">pkg/sql/clause.blood ↗</a></div>

```blood sig
pub fn sql.set_all(parts: [Query]) -> Query
```

Join non-empty assignment fragments with `", "` and prefix with `"SET "` for dynamic `UPDATE`
statements. Returns an empty `Query` when no assignments remain.
When two or more remain, each boundary before `", "` is dialect-checked at `build` time
(newline-terminating trailing line comments and rejecting unclosed literals or block comments).

<div class="ref-item" id="sql-text"><a class="ref-name" href="#sql-text">sql.text</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/value.blood#L35" target="_blank" rel="noopener" title="sql.text on GitHub">pkg/sql/value.blood ↗</a></div>

```blood sig
pub fn sql.text(v: str) -> Val
```

Construct a UTF-8 text parameter value by cloning `v`.

<div class="ref-item" id="sql-tmpl"><a class="ref-name" href="#sql-tmpl">sql.tmpl</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/params.blood#L200" target="_blank" rel="noopener" title="sql.tmpl on GitHub">pkg/sql/params.blood ↗</a></div>

```blood sig
pub fn sql.tmpl<P: Params>(build: |mut TemplateBuilder<P>| -> () from { build }) -> Template<P>
```

Build a reusable, dialect-neutral `Template<P>` via `build`.

<div class="ref-item" id="sql-tx"><a class="ref-name" href="#sql-tx">sql.tx</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/tx.blood#L37" target="_blank" rel="noopener" title="sql.tx on GitHub">pkg/sql/tx.blood ↗</a></div>

```blood sig
pub fn sql.tx<T>(body: |mut Tx| -> T from { body } fails E) -> T needs { Db } fails { Error, E }
```

Run `body` inside a `TxMode.Deferred` transaction.
Inlines the guard directly rather than forwarding `body` to `tx_with`, so it stays
block-spliced (forwarding a closure parameter directly to a call opts an `@inline` fn out).

<div class="ref-item" id="sql-tx_retry"><a class="ref-name" href="#sql-tx_retry">sql.tx_retry</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/retry.blood#L90" target="_blank" rel="noopener" title="sql.tx_retry on GitHub">pkg/sql/retry.blood ↗</a></div>

```blood sig
pub fn sql.tx_retry<T>(attempts: u64, body: |mut Tx| -> Result<T, Error> from { body } fails E) -> T needs { Db } fails { Error, E }
```

Run `body` inside a `TxMode.Deferred` transaction with up to `attempts` total attempts on
retryable `Error` failures. Retries are immediate (no backoff) and a `commit` `Timeout`
retries `body` (keep bodies idempotent); see `tx_retry_with` for full semantics.

Inlines the loop directly rather than forwarding `body` to `tx_retry_with`, so it stays
block-spliced (forwarding a closure parameter directly to a call opts an `@inline` fn out).

<div class="ref-item" id="sql-tx_retry_with"><a class="ref-name" href="#sql-tx_retry_with">sql.tx_retry_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/retry.blood#L50" target="_blank" rel="noopener" title="sql.tx_retry_with on GitHub">pkg/sql/retry.blood ↗</a></div>

```blood sig
pub fn sql.tx_retry_with<T>(mode: TxMode, attempts: u64, body: |mut Tx| -> Result<T, Error> from { body } fails E) -> T needs { Db } fails { Error, E }
```

Run `body` inside a transaction started with `mode`, retrying up to `attempts` total attempts
when `begin`, `body`, or `commit` yields a retryable `Error` (`Error.Busy` or
`Error.Timeout`). Retries are immediate (no backoff), and a `commit` `Error.Timeout`
retries `body`, so retry bodies should be idempotent.

Fails immediately with `Error.Usage` when `attempts == 0` without calling `Db`. Each attempt
opens a fresh transaction and attaches a `defer` rollback guard for uncommitted exits (including
failed commits and non-retryable errors). Pass `provide { sql.InTx(tx.id()) } { ... }` inside
`body` when calling existing `needs { sql.Db }` helpers (matching `tx`, `tx_write`, and
`tx_with`, because `provide` is lexically scoped).

`body` returns `Result<T, Error>` (for example via `try { ... }`) so retryable SQL failures
stay explicit values, because Blood cannot `catch` a forwarded `fails E` inside a
`try` block. Non-retryable `Result.Err` values and any direct failure forwarded through `E`
(including domain errors or un-`try`'d `?` calls) roll back and propagate immediately on the
first failure without retrying.

When called inside an existing `InTx`, each attempt opens a savepoint and rolls back to it on a
retryable failure; if `ROLLBACK TO SAVEPOINT` fails and poisons `InTx`, the next `begin` fails
immediately with non-retryable `Error.Transaction`, and exiting the poisoned `InTx` scope
automatically triggers a best-effort `Db.rollback` on its enclosing transaction. Matching
`tx`/`tx_write`/`tx_with`, when directly inside a stacked stateful `Db` layer (such as `InTx`,
`QueryBudget`, or `SlowLog`), invoke `tx_retry*` from a `needs { sql.Db }` helper function.

This helper is `@inline` (matching `tx`, `tx_write`, and `tx_with`) because closure types
cannot declare `needs { ... }` or concrete `fails { ... }` clauses, and inlining lets `body`
inherit the caller's full ambient services (including `std.mem.Arena`). The compiler enforces loop capture rules (rejecting
moves of non-`Copy` outer locals across retries), while `body` inherits ambient services in
scope at the call site. To restrict a retry body strictly to
`needs { sql.Db } fails { sql.Error }` at compile time, extract it into a named helper
function with that signature and invoke it via `try` inside `body`.

<div class="ref-item" id="sql-tx_retry_write"><a class="ref-name" href="#sql-tx_retry_write">sql.tx_retry_write</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/retry.blood#L128" target="_blank" rel="noopener" title="sql.tx_retry_write on GitHub">pkg/sql/retry.blood ↗</a></div>

```blood sig
pub fn sql.tx_retry_write<T>(attempts: u64, body: |mut Tx| -> Result<T, Error> from { body } fails E) -> T needs { Db } fails { Error, E }
```

Run `body` inside a `TxMode.Immediate` transaction with up to `attempts` total attempts on
retryable `Error` failures. Retries are immediate (no backoff) and a `commit` `Timeout`
retries `body` (keep bodies idempotent); see `tx_retry_with` for full semantics.

Inlines the loop directly rather than forwarding `body` to `tx_retry_with`.

<div class="ref-item" id="sql-tx_with"><a class="ref-name" href="#sql-tx_with">sql.tx_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/tx.blood#L18" target="_blank" rel="noopener" title="sql.tx_with on GitHub">pkg/sql/tx.blood ↗</a></div>

```blood sig
pub fn sql.tx_with<T>(mode: TxMode, body: |mut Tx| -> T from { body } fails E) -> T needs { Db } fails { Error, E }
```

Run `body` inside a transaction started with `mode`.
Commits on normal return; rolls back on error or failed commit while preserving the primary error.

<div class="ref-item" id="sql-tx_write"><a class="ref-name" href="#sql-tx_write">sql.tx_write</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/tx.blood#L54" target="_blank" rel="noopener" title="sql.tx_write on GitHub">pkg/sql/tx.blood ↗</a></div>

```blood sig
pub fn sql.tx_write<T>(body: |mut Tx| -> T from { body } fails E) -> T needs { Db } fails { Error, E }
```

Run `body` inside a `TxMode.Immediate` transaction (acquires the write lock upfront on SQLite WAL).
Inlines the guard directly rather than forwarding `body` to `tx_with`.

<div class="ref-item" id="sql-unsafe_raw"><a class="ref-name" href="#sql-unsafe_raw">sql.unsafe_raw</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/clause.blood#L362" target="_blank" rel="noopener" title="sql.unsafe_raw on GitHub">pkg/sql/clause.blood ↗</a></div>

```blood sig
pub fn sql.unsafe_raw(s: str) -> Query
```

Splice a verbatim SQL fragment `s` without parameter binding, escaping, or validation.

Only pass static literals or strings from a closed allowlist; never pass untrusted user input.
Prefer `ident`, typed predicates, and `order` wherever possible. Treated as dynamic-shape so
execution skips automatic prepared-statement caching unless `with_prepare(PrepareMode.Always)` is set.

<div class="ref-item" id="sql-validate_ident"><a class="ref-name" href="#sql-validate_ident">sql.validate_ident</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/lex.blood#L77" target="_blank" rel="noopener" title="sql.validate_ident on GitHub">pkg/sql/lex.blood ↗</a></div>

```blood sig
pub fn sql.validate_ident(name: str) fails { Error }
```

Validate that `name` is a non-empty ASCII SQL identifier matching `^[A-Za-z_][A-Za-z0-9_]*$`
with length at most `MAX_IDENT_LEN` (128 bytes).
Rejects whitespace, quotes, semicolons, dots, NUL bytes, comment markers, and non-ASCII bytes
with `Error.Usage`.

<div class="ref-item" id="sql-where_all"><a class="ref-name" href="#sql-where_all">sql.where_all</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/clause.blood#L182" target="_blank" rel="noopener" title="sql.where_all on GitHub">pkg/sql/clause.blood ↗</a></div>

```blood sig
pub fn sql.where_all(parts: [Query]) -> Query
```

Combine non-empty predicates with `and_all` and prefix with `"WHERE "`.
Returns an empty `Query` when no predicates remain (never emits a bare `WHERE` or `1 = 1`).
When two or more remain, each part's `)`/joiner boundary is dialect-checked at `build` time
(newline-terminating trailing line comments and rejecting unclosed literals or block comments).

<div class="ref-item" id="sql-where_any"><a class="ref-name" href="#sql-where_any">sql.where_any</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/clause.blood#L191" target="_blank" rel="noopener" title="sql.where_any on GitHub">pkg/sql/clause.blood ↗</a></div>

```blood sig
pub fn sql.where_any(parts: [Query]) -> Query
```

Combine non-empty predicates with `or_all` and prefix with `"WHERE "`.
Returns an empty `Query` when no predicates remain.
When two or more remain, each part's `)`/joiner boundary is dialect-checked at `build` time
(newline-terminating trailing line comments and rejecting unclosed literals or block comments).

<div class="ref-item" id="sql-where_clause"><a class="ref-name" href="#sql-where_clause">sql.where_clause</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/clause.blood#L173" target="_blank" rel="noopener" title="sql.where_clause on GitHub">pkg/sql/clause.blood ↗</a></div>

```blood sig
pub fn sql.where_clause(pred: Query) -> Query
```

Prefix `pred` with `"WHERE "`, or return an empty `Query` when `pred.is_empty()` is true.
Propagates any deferred error on `pred`.


## Constants

<div class="ref-item" id="sql-MAX_IDENT_LEN"><a class="ref-name" href="#sql-MAX_IDENT_LEN">sql.MAX_IDENT_LEN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/lex.blood#L5" target="_blank" rel="noopener" title="sql.MAX_IDENT_LEN on GitHub">pkg/sql/lex.blood ↗</a></div>

```blood sig
pub const sql.MAX_IDENT_LEN: u64
```

Maximum accepted byte length for a SQL identifier validated by `validate_ident`.

<div class="ref-item" id="sql-pg-DEFAULT_ACQUIRE_TIMEOUT_MS"><a class="ref-name" href="#sql-pg-DEFAULT_ACQUIRE_TIMEOUT_MS">sql.pg.DEFAULT_ACQUIRE_TIMEOUT_MS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/pg/pool.blood#L11" target="_blank" rel="noopener" title="sql.pg.DEFAULT_ACQUIRE_TIMEOUT_MS on GitHub">pkg/sql/pg/pool.blood ↗</a></div>

```blood sig
pub const sql.pg.DEFAULT_ACQUIRE_TIMEOUT_MS: u64
```

Default acquire wait timeout (in milliseconds) when a `Pool` is at capacity
(matching `pkg/sql.sqlite.DEFAULT_BUSY_TIMEOUT_MS`).

<div class="ref-item" id="sql-pg-DEFAULT_MAX_SIZE"><a class="ref-name" href="#sql-pg-DEFAULT_MAX_SIZE">sql.pg.DEFAULT_MAX_SIZE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/pg/pool.blood#L7" target="_blank" rel="noopener" title="sql.pg.DEFAULT_MAX_SIZE on GitHub">pkg/sql/pg/pool.blood ↗</a></div>

```blood sig
pub const sql.pg.DEFAULT_MAX_SIZE: u64
```

Default maximum number of live connections in a `Pool`.

<div class="ref-item" id="sql-pg-DEFAULT_STMT_CACHE_CAP"><a class="ref-name" href="#sql-pg-DEFAULT_STMT_CACHE_CAP">sql.pg.DEFAULT_STMT_CACHE_CAP</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/pg/stmt_cache.blood#L25" target="_blank" rel="noopener" title="sql.pg.DEFAULT_STMT_CACHE_CAP on GitHub">pkg/sql/pg/stmt_cache.blood ↗</a></div>

```blood sig
pub const sql.pg.DEFAULT_STMT_CACHE_CAP: u64
```

Default maximum number of cached prepared statements retained per PostgreSQL connection
(matching `sql.sqlite.DEFAULT_STMT_CACHE_CAP`). Pass `sql.StmtCache.Off` for PgBouncer
transaction pooling.

<div class="ref-item" id="sql-sqlite-DEFAULT_BUSY_TIMEOUT_MS"><a class="ref-name" href="#sql-sqlite-DEFAULT_BUSY_TIMEOUT_MS">sql.sqlite.DEFAULT_BUSY_TIMEOUT_MS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/sqlite/pool.blood#L6" target="_blank" rel="noopener" title="sql.sqlite.DEFAULT_BUSY_TIMEOUT_MS on GitHub">pkg/sql/sqlite/pool.blood ↗</a></div>

```blood sig
pub const sql.sqlite.DEFAULT_BUSY_TIMEOUT_MS: u64
```

Default busy timeout (in milliseconds) shared by SQLite lock waits and pool checkout waits.

<div class="ref-item" id="sql-sqlite-DEFAULT_STMT_CACHE_CAP"><a class="ref-name" href="#sql-sqlite-DEFAULT_STMT_CACHE_CAP">sql.sqlite.DEFAULT_STMT_CACHE_CAP</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/sqlite/stmt_cache.blood#L5" target="_blank" rel="noopener" title="sql.sqlite.DEFAULT_STMT_CACHE_CAP on GitHub">pkg/sql/sqlite/stmt_cache.blood ↗</a></div>

```blood sig
pub const sql.sqlite.DEFAULT_STMT_CACHE_CAP: u64
```

Default maximum number of cached prepared statements retained per SQLite connection.


## Trait implementations

<p class="ref-impls"><code id="sql-Column_for_Col">impl&lt;T> Column for sql.Col&lt;T></code> <code id="sql-Column_for_Query">Column for sql.Query</code> <code id="sql-Default_for_FieldPatch">impl&lt;T: ?Discard> Default for sql.FieldPatch&lt;T></code> <code id="sql-Eq_for_BatchKind">Eq for sql.BatchKind</code> <code id="sql-Eq_for_BatchOp">Eq for sql.BatchOp</code> <code id="sql-Eq_for_BatchOut">Eq for sql.BatchOut</code> <code id="sql-Eq_for_Col">impl&lt;T> Eq for sql.Col&lt;T></code> <code id="sql-Eq_for_ColSqlKind">Eq for sql.ColSqlKind</code> <code id="sql-Eq_for_ColumnDef">Eq for sql.ColumnDef</code> <code id="sql-Eq_for_Dialect">Eq for sql.Dialect</code> <code id="sql-Eq_for_DialectCaps">Eq for sql.DialectCaps</code> <code id="sql-Eq_for_Dir">Eq for sql.Dir</code> <code id="sql-Eq_for_Error">Eq for sql.Error</code> <code id="sql-Eq_for_ExecSlot">Eq for sql.ExecSlot</code> <code id="sql-Eq_for_FieldPatch">impl&lt;T> Eq for sql.FieldPatch&lt;T></code> <code id="sql-Eq_for_ForeignKeyCheck">Eq for sql.ForeignKeyCheck</code> <code id="sql-Eq_for_ForeignKeysMode">Eq for sql.ForeignKeysMode</code> <code id="sql-Eq_for_Migration">Eq for sql.Migration</code> <code id="sql-Eq_for_Nulls">Eq for sql.Nulls</code> <code id="sql-Eq_for_OneSlot">impl&lt;T> Eq for sql.OneSlot&lt;T></code> <code id="sql-Eq_for_OptSlot">impl&lt;T> Eq for sql.OptSlot&lt;T></code> <code id="sql-Eq_for_PrepareMode">Eq for sql.PrepareMode</code> <code id="sql-Eq_for_Query">Eq for sql.Query</code> <code id="sql-Eq_for_QueryHole">Eq for sql.QueryHole</code> <code id="sql-Eq_for_Record">Eq for sql.Record</code> <code id="sql-Eq_for_RecordedCall">Eq for sql.RecordedCall</code> <code id="sql-Eq_for_Rows">Eq for sql.Rows</code> <code id="sql-Eq_for_RowsSlot">impl&lt;T> Eq for sql.RowsSlot&lt;T></code> <code id="sql-Eq_for_SavepointRoute">Eq for sql.SavepointRoute</code> <code id="sql-Eq_for_SavepointSlot">Eq for sql.SavepointSlot</code> <code id="sql-Eq_for_Slot">impl&lt;P, T> Eq for sql.Slot&lt;P, T></code> <code id="sql-Eq_for_Step">Eq for sql.Step</code> <code id="sql-Eq_for_Stmt">Eq for sql.Stmt</code> <code id="sql-Eq_for_StmtCache">Eq for sql.StmtCache</code> <code id="sql-Eq_for_Template">impl&lt;P> Eq for sql.Template&lt;P></code> <code id="sql-Eq_for_TxMode">Eq for sql.TxMode</code> <code id="sql-Eq_for_TxScope">Eq for sql.TxScope</code> <code id="sql-Eq_for_Val">Eq for sql.Val</code> <code id="sql-FromVal_for_bool">FromVal for bool</code> <code id="sql-FromVal_for_f32">FromVal for f32</code> <code id="sql-FromVal_for_f64">FromVal for f64</code> <code id="sql-FromVal_for_i16">FromVal for i16</code> <code id="sql-FromVal_for_i32">FromVal for i32</code> <code id="sql-FromVal_for_i64">FromVal for i64</code> <code id="sql-FromVal_for_i8">FromVal for i8</code> <code id="sql-FromVal_for_Option">impl&lt;T: FromVal> FromVal for std.Option&lt;T></code> <code id="sql-FromVal_for_str">FromVal for str</code> <code id="sql-FromVal_for_u16">FromVal for u16</code> <code id="sql-FromVal_for_u32">FromVal for u32</code> <code id="sql-FromVal_for_u64">FromVal for u64</code> <code id="sql-FromVal_for_u8">FromVal for u8</code> <code id="sql-FromVal_for_Vec_u8">FromVal for std.Vec&lt;u8></code> <code id="sql-Param_for_bool">Param for bool</code> <code id="sql-Param_for_Col">impl&lt;T> Param for sql.Col&lt;T></code> <code id="sql-Param_for_f32">Param for f32</code> <code id="sql-Param_for_f64">Param for f64</code> <code id="sql-Param_for_i16">Param for i16</code> <code id="sql-Param_for_i32">Param for i32</code> <code id="sql-Param_for_i64">Param for i64</code> <code id="sql-Param_for_i8">Param for i8</code> <code id="sql-Param_for_Option">impl&lt;T: ToVal> Param for std.Option&lt;T></code> <code id="sql-Param_for_Query">Param for sql.Query</code> <code id="sql-Param_for_str">Param for str</code> <code id="sql-Param_for_u16">Param for u16</code> <code id="sql-Param_for_u32">Param for u32</code> <code id="sql-Param_for_u64">Param for u64</code> <code id="sql-Param_for_u8">Param for u8</code> <code id="sql-Param_for_Val">Param for sql.Val</code> <code id="sql-Param_for_Vec_u8">Param for std.Vec&lt;u8></code> <code id="sql-PatchField_for_FieldPatch">impl&lt;T: ToVal> PatchField for std.FieldPatch&lt;T></code> <code id="sql-PatchField_for_sql_FieldPatch">impl&lt;T: ToVal> PatchField for sql.FieldPatch&lt;T></code> <code id="sql-pg-Eq_for_AcquireWait">Eq for sql.pg.AcquireWait</code> <code id="sql-pg-Show_for_PoolConfig">Show for sql.pg.PoolConfig</code> <code id="sql-Show_for_BatchKind">Show for sql.BatchKind</code> <code id="sql-Show_for_BatchOp">Show for sql.BatchOp</code> <code id="sql-Show_for_BatchOut">Show for sql.BatchOut</code> <code id="sql-Show_for_Col">impl&lt;T> Show for sql.Col&lt;T></code> <code id="sql-Show_for_ColumnDef">Show for sql.ColumnDef</code> <code id="sql-Show_for_Dialect">Show for sql.Dialect</code> <code id="sql-Show_for_DialectCaps">Show for sql.DialectCaps</code> <code id="sql-Show_for_Dir">Show for sql.Dir</code> <code id="sql-Show_for_Error">Show for sql.Error</code> <code id="sql-Show_for_ExecSlot">Show for sql.ExecSlot</code> <code id="sql-Show_for_FieldPatch">impl&lt;T> Show for sql.FieldPatch&lt;T></code> <code id="sql-Show_for_ForeignKeysMode">Show for sql.ForeignKeysMode</code> <code id="sql-Show_for_Migration">Show for sql.Migration</code> <code id="sql-Show_for_Nulls">Show for sql.Nulls</code> <code id="sql-Show_for_OneSlot">impl&lt;T> Show for sql.OneSlot&lt;T></code> <code id="sql-Show_for_OptSlot">impl&lt;T> Show for sql.OptSlot&lt;T></code> <code id="sql-Show_for_PrepareMode">Show for sql.PrepareMode</code> <code id="sql-Show_for_Query">Show for sql.Query</code> <code id="sql-Show_for_QueryHole">Show for sql.QueryHole</code> <code id="sql-Show_for_Record">Show for sql.Record</code> <code id="sql-Show_for_RecordedCall">Show for sql.RecordedCall</code> <code id="sql-Show_for_Rows">Show for sql.Rows</code> <code id="sql-Show_for_RowsSlot">impl&lt;T> Show for sql.RowsSlot&lt;T></code> <code id="sql-Show_for_Slot">impl&lt;P, T> Show for sql.Slot&lt;P, T></code> <code id="sql-Show_for_Step">Show for sql.Step</code> <code id="sql-Show_for_Stmt">Show for sql.Stmt</code> <code id="sql-Show_for_StmtCache">Show for sql.StmtCache</code> <code id="sql-Show_for_Template">impl&lt;P> Show for sql.Template&lt;P></code> <code id="sql-Show_for_TxMode">Show for sql.TxMode</code> <code id="sql-Show_for_TxScope">Show for sql.TxScope</code> <code id="sql-Show_for_Val">Show for sql.Val</code> <code id="sql-sqlite-Eq_for_BatchTxMode">Eq for sql.sqlite.BatchTxMode</code> <code id="sql-sqlite-Eq_for_CheckpointMode">Eq for sql.sqlite.CheckpointMode</code> <code id="sql-sqlite-Eq_for_CheckpointStatus">Eq for sql.sqlite.CheckpointStatus</code> <code id="sql-sqlite-Eq_for_ForeignKeysLease">Eq for sql.sqlite.ForeignKeysLease</code> <code id="sql-sqlite-Eq_for_MemoryOptions">Eq for sql.sqlite.MemoryOptions</code> <code id="sql-sqlite-Eq_for_OpenOptions">Eq for sql.sqlite.OpenOptions</code> <code id="sql-sqlite-Eq_for_WaitWake">Eq for sql.sqlite.WaitWake</code> <code id="sql-sqlite-Eq_for_WriterMetaOp">Eq for sql.sqlite.WriterMetaOp</code> <code id="sql-sqlite-Show_for_CheckpointMode">Show for sql.sqlite.CheckpointMode</code> <code id="sql-sqlite-Show_for_CheckpointStatus">Show for sql.sqlite.CheckpointStatus</code> <code id="sql-sqlite-Show_for_MemoryOptions">Show for sql.sqlite.MemoryOptions</code> <code id="sql-sqlite-Show_for_OpenOptions">Show for sql.sqlite.OpenOptions</code> <code id="sql-ToVal_for_bool">ToVal for bool</code> <code id="sql-ToVal_for_f32">ToVal for f32</code> <code id="sql-ToVal_for_f64">ToVal for f64</code> <code id="sql-ToVal_for_i16">ToVal for i16</code> <code id="sql-ToVal_for_i32">ToVal for i32</code> <code id="sql-ToVal_for_i64">ToVal for i64</code> <code id="sql-ToVal_for_i8">ToVal for i8</code> <code id="sql-ToVal_for_Option">impl&lt;T: ToVal> ToVal for std.Option&lt;T></code> <code id="sql-ToVal_for_str">ToVal for str</code> <code id="sql-ToVal_for_u16">ToVal for u16</code> <code id="sql-ToVal_for_u32">ToVal for u32</code> <code id="sql-ToVal_for_u64">ToVal for u64</code> <code id="sql-ToVal_for_u8">ToVal for u8</code> <code id="sql-ToVal_for_Val">ToVal for sql.Val</code> <code id="sql-ToVal_for_Vec_u8">ToVal for std.Vec&lt;u8></code></p>


## Files

| File | Items |
|---|---|
| [pkg/sql/batch.blood](https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/batch.blood) | 30 |
| [pkg/sql/bulk.blood](https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/bulk.blood) | 9 |
| [pkg/sql/clause.blood](https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/clause.blood) | 27 |
| [pkg/sql/db.blood](https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/db.blood) | 29 |
| [pkg/sql/derive/patch.blood](https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/derive/patch.blood) | 1 |
| [pkg/sql/derive/row.blood](https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/derive/row.blood) | 1 |
| [pkg/sql/derive/table.blood](https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/derive/table.blood) | 1 |
| [pkg/sql/error.blood](https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/error.blood) | 5 |
| [pkg/sql/lex.blood](https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/lex.blood) | 5 |
| [pkg/sql/middleware.blood](https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/middleware.blood) | 7 |
| [pkg/sql/migrate.blood](https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/migrate.blood) | 3 |
| [pkg/sql/params.blood](https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/params.blood) | 28 |
| [pkg/sql/patch.blood](https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/patch.blood) | 18 |
| [pkg/sql/pg/layer.blood](https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/pg/layer.blood) | 4 |
| [pkg/sql/pg/peer.blood](https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/pg/peer.blood) | 6 |
| [pkg/sql/pg/pool.blood](https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/pg/pool.blood) | 21 |
| [pkg/sql/pg/stmt_cache.blood](https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/pg/stmt_cache.blood) | 1 |
| [pkg/sql/query.blood](https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/query.blood) | 48 |
| [pkg/sql/recorder.blood](https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/recorder.blood) | 20 |
| [pkg/sql/retry.blood](https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/retry.blood) | 4 |
| [pkg/sql/row.blood](https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/row.blood) | 6 |
| [pkg/sql/sqlite/layer.blood](https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/sqlite/layer.blood) | 5 |
| [pkg/sql/sqlite/pool.blood](https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/sqlite/pool.blood) | 1 |
| [pkg/sql/sqlite/sqlite.blood](https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/sqlite/sqlite.blood) | 10 |
| [pkg/sql/sqlite/stmt_cache.blood](https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/sqlite/stmt_cache.blood) | 1 |
| [pkg/sql/table.blood](https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/table.blood) | 23 |
| [pkg/sql/tx.blood](https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/tx.blood) | 17 |
| [pkg/sql/update.blood](https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/update.blood) | 19 |
| [pkg/sql/value.blood](https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sql/value.blood) | 24 |
