---
title: SQL
description: The sql package runs queries on SQLite or PostgreSQL and maps each row to a struct by column name.
---

The `sql` package runs the same queries on SQLite and PostgreSQL. A function that queries a database lists `needs { sql.Db }`. The layer you provide decides which database that is.

## SQL into structs

`@derive(sql.Row)` maps query results to a struct by column name:

```blood
@derive(sql.Row)
pub struct Order { customer: str, total: i64 }

test "find orders over 100" {
    provide { std.sys.Clock.Live, std.sys.Random.Fixed, sql.sqlite.Memory } {
        sql.exec_script("CREATE TABLE orders(customer TEXT, total INTEGER)")?
        let _ = sql.exec(
            "INSERT INTO orders(customer, total) VALUES(?, ?), (?, ?)",
            [sql.text("Acme"), sql.int(45), sql.text("Beacon"), sql.int(180)],
        )?
        let rows = sql.query_as<Order>("SELECT customer, total FROM orders WHERE total > ?", [sql.int(100)])?
        assert rows.len() == 1 && rows[0].customer == "Beacon"
    }
}
```

`sql.sqlite.Memory` is `bsqlite`, a SQLite written in Blood, so tests don't need a database server or a C library.

When a column's name differs from the field's, write `@sql.Row(column: "full_name")` on the field. On a type that derives `sql.Table`, use `@sql.Table(column: ...)` instead, because the table derive writes the `Row` impl and reads only its own attribute.

Since 0.0.20, the SQLite layers (`Memory`, `MemoryWith` and `Open`) need `std.sys.Clock` for the database's wall clock. If you leave the clock out, the compiler refuses the `provide` with `missing_provider`.

- In `main`, Blood fills it in with `std.sys.Clock.Live`.
- Anywhere else, provide a clock next to the database layer, as these tests do. `std.sys.Clock.Fixed` and `std.sys.Clock.Test` give timestamps that don't change between runs.

## Parameters in sql strings

Inside a `sql"..."` string, `$name` and `${expr}` become bound parameters. They're never pasted into the SQL text, so a value can't inject SQL:

```blood
@derive(sql.Row)
pub struct Item { id: i64, name: str }

test "sql strings bind their values" {
    provide { std.sys.Clock.Live, std.sys.Random.Fixed, sql.sqlite.Memory } {
        sql.exec_script("CREATE TABLE items(id INTEGER PRIMARY KEY, name TEXT NOT NULL)")?
        let name = "alpha"
        let made = sql"INSERT INTO items(name) VALUES($name) RETURNING id, name".returning_one<Item>()?
        let found = sql"SELECT id, name FROM items WHERE id = ${made.id}".query_one<Item>()?
        assert found.name == "alpha"
    }
}
```

| Method | Returns |
|---|---|
| `exec()` | Rows changed |
| `query_as<T>()` | Every row, as `Vec<T>` |
| `query_one<T>()` | Exactly one row; fails with `NotFound` on none and `Decode` on more than one |
| `query_opt<T>()` | `Option<T>`; `None` on zero rows, `Decode` on more than one |
| `scalar<T>()` | The single value of a one-column row |
| `scalar_opt<T>()` | Like `scalar`, but `None` on zero rows or `NULL` |
| `returning_one<T>()`, `returning_opt<T>()`, `returning_all<T>()` | Rows from `... RETURNING` |

`sql.list(xs)` expands to `(?, ?, ...)` for `IN`. To put a table or column name in a query, use `sql.ident(name)`. It checks the name and quotes it.

> [!WARNING]
> Never pass user input to `sql.frag(text)` or `sql.unsafe_raw(text)`. Both paste their text straight into the SQL.

If you put one `sql"..."` query inside another, its SQL and its values both come along. Building a query never fails. A mistake such as an empty list shows up as an error when you run it.

The same methods exist as functions that take SQL text and a list of values, such as `sql.query_one<Item>("SELECT id, name FROM items WHERE id = ?", [sql.int(1)])`. In plain SQL text, write `?` for each value, or `?1`, `?2` to use one value twice.

A `sql.Row` field can be `bool`, `i8` to `i64`, `u8` to `u64`, `f32`, `f64`, `str`, `Vec<u8>`, your own type that implements `sql.FromVal`, or an `Option` of one of these for a nullable column. Rename a column with `@sql.Row(column: "ord")`.

- Extra columns are ignored.
- A missing column fails with `Decode`.
- `u64` values above `std.i64.MAX` fail with `Usage`.

## Choosing the database

A function that talks to a database lists `needs { sql.Db }`. Which database it reaches depends on the layer you provide:

| Layer | Database |
|---|---|
| `sql.sqlite.Memory` | A fresh in-memory SQLite database. Needs `std.sys.Clock` and `std.sys.Random`. |
| `sql.sqlite.MemoryWith(options)` | In memory, with options such as `migrations`. Needs `std.sys.Clock` and `std.sys.Random`. |
| `sql.sqlite.Open(path, options)` | A SQLite file. Needs `std.sys.Fs`, `std.sys.Clock` and `std.sys.Random`. |
| `sql.sqlite.OpenBytes(image, options)` | A database loaded from bytes, in memory. Needs `std.sys.Clock` and `std.sys.Random`. `sql.sqlite.Sqlite.export_bytes()` gives the bytes of any SQLite database back. |
| `sql.pg.Open(config)`, `sql.pg.Pooled(pool)` | A PostgreSQL connection pool |
| `sql.Recorder(dialect)` | A test double that records every call |

## Transactions

```blood
#> @derive(sql.Row)
#> pub struct Item { id: i64, name: str }
#>
test "a transaction commits when its block returns" {
    provide { std.sys.Clock.Live, std.sys.Random.Fixed, sql.sqlite.Memory } {
        sql.exec_script("CREATE TABLE items(id INTEGER PRIMARY KEY, name TEXT NOT NULL)")?
        let total = sql.tx_write(|mut tx: sql.Tx| -> i64 {
            let _ = tx.exec(sql"INSERT INTO items(name) VALUES(${"beta"})")?
            tx.scalar<i64>(sql"SELECT count(*) FROM items")?
        })?
        assert total == 1
        let renamed = sql.tx_retry(3, |mut tx: sql.Tx| -> Result<i64, sql.Error> {
            try tx.exec(sql"UPDATE items SET name = ${"delta"} WHERE name = ${"beta"}")
        })?
        assert renamed == 1
    }
}
```

The transaction commits when the block returns and rolls back when it fails.

- `sql.tx` starts a deferred transaction.
- On SQLite, `sql.tx_write` takes the write lock up front instead.
- To pick any other `sql.TxMode`, use `sql.tx_with(mode, ...)`.

`sql.tx_retry` and `sql.tx_retry_write` take the total number of attempts. When the database reports `Busy` or `Timeout`, they run the block again with no delay. Their block returns a `Result`.

> [!WARNING]
> Wrap the block's body in `try`, because a bare `?` fails at once without retrying. A `Timeout` during commit also retries, even if the commit went through, so keep the block safe to repeat.

To call your existing `needs { sql.Db }` functions inside a transaction, wrap them in `provide { sql.InTx(tx.id()) } { ... }`. Any transaction they start then becomes a savepoint. `sql.exec_script` fails there with `Usage`.

Without `InTx`, a nested transaction is a second transaction: SQLite fails with `Busy`, and PostgreSQL runs it on another connection.

## Tables, filters and migrations

`@derive(sql.Table)` adds table helpers to a struct and derives `sql.Row` for it as well. `sql.where_all` and `sql.opt` build a `WHERE` from optional filters that drop out when they're `None`. `sql.migrate` applies numbered migrations once each:

```blood
@derive(sql.Table, Eq, Show)
@sql.Table(name: "users")
pub struct User {
    pub id: i64,
    @sql.Table(unique: true) pub email: str,
    pub bio: Option<str>,
}

@derive(sql.Row)
pub struct Item { id: i64, name: str }

pub fn find_items(name: Option<str>, min_id: Option<i64>) -> Vec<Item> needs { sql.Db } fails { sql.Error } {
    let filter = sql.where_all([
        sql.opt(name, |n| sql.eq(sql.ident("name"), n)),
        sql.opt(min_id, |n| sql.ge(sql.ident("id"), n)),
    ])
    sql"SELECT id, name FROM items $filter ORDER BY id".query_as<Item>()?
}

test "tables, filters, migrations" {
    provide { std.sys.Clock.Live, std.sys.Random.Fixed, sql.sqlite.Memory } {
        sql.exec_script(User.create_table_sql(.Sqlite))?
        let _ = User.insert(User { id: 1, email: "ada@example.com", bio: .None })?
        assert User.find(1)? is .Some(_)
        let email = "ada@example.com"
        let u = sql"SELECT ${User.cols()} FROM ${User.table()} WHERE ${User.c().email} = $email".query_one<User>()?
        assert u.id == 1
        let dup = try User.insert(User { id: 2, email: "ada@example.com", bio: .None })
        assert dup is .Err(sql.Error.UniqueViolation { .. })

        let migrations: Vec<sql.Migration> = [
            sql.Migration { version: 1, name: "create_items", up: "CREATE TABLE items(id INTEGER PRIMARY KEY, name TEXT NOT NULL)" },
            sql.Migration { version: 2, name: "seed", up: "INSERT INTO items(name) VALUES('alpha'), ('beta')" },
        ]
        assert sql.migrate(migrations)? == 2
        assert sql.migrate(migrations)? == 0
        assert find_items(.Some("beta"), .None)?.len() == 1
        assert find_items(.None, .Some(2))?.len() == 1
    }
}
```

`@sql.Table(name: ...)` is required. The primary key is `id` unless a field has `@sql.Table(pk: true)`. A table also gets `update(u)` and `delete(id)`.

On a field, `@sql.Table` also takes `column`, `unique`, `sql_type` and `default_expr`. The other filter helpers are `ne`, `lt`, `le`, `gt`, `like`, `is_null`, `is_not_null`, `in_list`, `not_in_list`, `and_all`, `or_all`, `where_any`, `order_by`, `asc` and `desc`.

`sql.Update.new(table)` builds an `UPDATE` and refuses to run without a `WHERE` unless you call `allow_unbounded()`. For partial updates from a request body, derive `sql.Patch` on a struct of `std.FieldPatch` fields and call `sql.patch_one`. A field left out of the JSON is skipped, and `null` sets the column to `NULL`:

```blood
@derive(std.Json, sql.Patch)
pub struct CustomerPatch {
    @sql.Patch(column: "full_name") name: std.FieldPatch<str> = .Unchanged,
    @sql.Patch(not_null: false) note: std.FieldPatch<str> = .Unchanged,
    email: std.FieldPatch<str> = .Unchanged,
}

test "a patch updates only the fields it was given" {
    let p = std.json.decode<CustomerPatch>(r#"{"name":"Grace","note":null}"#)?
    let up = sql.Update.new("customers")?
    sql.Patch.apply(p, mut up)?
    up.where_eq("id", sql.int(1))?
    let (text, params) = up.build(sql.Dialect.Sqlite)?
    assert text == r#"UPDATE "customers" SET "full_name" = ?, "note" = NULL WHERE "id" = ?"#
    assert params == [sql.text("Grace"), sql.int(1)]

    let clear_email = std.json.decode<CustomerPatch>(r#"{"email":null}"#)?
    let up2 = sql.Update.new("customers")?
    assert (try sql.Patch.apply(clear_email, mut up2)) is .Err(sql.Error.Constraint { .. })
}
```

`@sql.Patch(column: ...)` names the column. A field that isn't an `Option` refuses `null` with `Constraint`, as `email` does here, unless it sets `not_null: false`.

`sql.migrate` runs each new version in its own transaction and records it, with a checksum, in `schema_migrations`. It returns how many versions it applied. Migrations only go forward.

- Versions must be positive and ascending.
- Only one migrator may run at a time.
- If you change a migration that has already run, `sql.migrate` fails with `MigrationMismatch`.
- A script with its own `BEGIN` or `COMMIT` fails with `Usage`.

## Rebuilding a SQLite table in a migration

SQLite can't change most column definitions in place, so you rebuild the table:

1. Create a new table.
2. Copy the rows.
3. Drop the old table.
4. Rename the new one.

While the old table is gone, rows that point at it break their foreign keys. SQLite ignores `PRAGMA foreign_keys` inside a transaction, so since 0.0.26 `sql.migrate` handles it for you. Start the migration with `PRAGMA foreign_keys = OFF` and, if you like, end it with `PRAGMA foreign_keys = ON`:

```blood
test "a migration rebuilds a table with foreign keys off" {
    provide { std.sys.Clock.Live, std.sys.Random.Fixed, sql.sqlite.Memory } {
        let migrations: Vec<sql.Migration> = [
            sql.Migration { version: 1, name: "create", up: "
                CREATE TABLE users(id INTEGER PRIMARY KEY, name TEXT);
                CREATE TABLE orders(id INTEGER PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id));
                INSERT INTO users(id, name) VALUES (1, 'Ada');
                INSERT INTO orders(id, user_id) VALUES (10, 1);
            " },
            sql.Migration { version: 2, name: "users_name_not_null", up: "
                PRAGMA foreign_keys = OFF;
                CREATE TABLE users_new(id INTEGER PRIMARY KEY, name TEXT NOT NULL DEFAULT '');
                INSERT INTO users_new(id, name) SELECT id, coalesce(name, '') FROM users;
                DROP TABLE users;
                ALTER TABLE users_new RENAME TO users;
                PRAGMA foreign_keys = ON;
            " },
        ]
        assert sql.migrate(migrations)? == 2
        assert sql.scalar<i64>("SELECT count(*) FROM orders JOIN users ON users.id = orders.user_id", [])? == 1

        let orphan: Vec<sql.Migration> = [
            sql.Migration { version: 3, name: "drop_users", up: "PRAGMA foreign_keys = OFF; DELETE FROM users" },
        ]
        assert (try sql.migrate(orphan)) is .Err(sql.Error.ForeignKeyViolation)

        let mid_way: Vec<sql.Migration> = [
            sql.Migration { version: 3, name: "bad", up: "DELETE FROM orders; PRAGMA foreign_keys = OFF" },
        ]
        assert (try sql.migrate(mid_way)) is .Err(sql.Error.Usage)
        assert (try sql.exec("DELETE FROM missing", [])) is .Err(sql.Error.Usage)
    }
}
```

`sql.migrate` strips the pragmas from the script and runs the rest in a write transaction opened by `sql.Db.begin_with_foreign_keys`. That call sets foreign keys for that transaction only and restores the previous setting afterwards. The checksum still covers the script as you wrote it.

When the migration turns foreign keys from on to off, `sql.migrate` runs `PRAGMA foreign_key_check` just before commit. If any row in the database points at a missing parent, the migration rolls back and fails with `ForeignKeyViolation`.

The setter must be the first statement, written `PRAGMA foreign_keys = OFF` or `PRAGMA main.foreign_keys = OFF` (`ON`, `true`, `1` and the like also work).

- The only other setter allowed is a final `ON` after a leading `OFF`.
- Any other `PRAGMA foreign_keys` setter in a pending migration, such as one in the middle of the script or a second one, fails with `Usage`. It fails before any pending migration runs.
- Reading the setting with `PRAGMA foreign_keys` is fine.
- Migrations that have already run aren't checked again.

If you wrote your own `sql.Db` layer without `..`, it has to implement `begin_with_foreign_keys` for these migrations to work. The default fails with `Usage`, and so does `sql.ReadOnly`. Layers that forward with `..` pass it through.

## Batches and middleware

`sql.batch()` queues several queries and runs them in order with one call to the database layer. You must run or discard a batch; the compiler rejects code that drops one without doing either. On SQLite a batch isn't atomic, so use `b.run_in(tx)` inside a transaction when it must be all or nothing.

```blood show
let b = sql.batch()
let ins = b.exec(sql"INSERT INTO items(name) VALUES(${"delta"})")
let one = b.query_one<Item>(sql"SELECT id, name FROM items WHERE id = ${1i64}")
let out = b.run()?
let inserted = out.exec(ins)?
let item = out.one(one)?
```

These layers wrap the database layer you provide:

| Layer | Effect |
|---|---|
| `sql.ReadOnly` | Fails `exec`, `returning_*`, `exec_script` and any transaction that isn't `TxMode.ReadOnly` with `Usage`. It doesn't read the SQL, so a write sent through `query_as` still runs |
| `sql.QueryBudget(max)` | Caps the number of queries in its scope |
| `sql.SlowLog(threshold_ms)` | Logs queries that take at least `threshold_ms` to `std.Log` under `sql.slow` |

## Using PostgreSQL directly

`sql.pg` is built on the `pg` package, a PostgreSQL wire-protocol client you can also use on its own. Reach for it when you need what `sql.Db` doesn't offer: pipelines, `COPY`, `LISTEN` and `NOTIFY`, or PostgreSQL types such as `uuid`. Like `sql.pg`, it uses Blood's early, unaudited TLS and cryptography, so don't use it in production.

Add it with `blood pkg add pg`, which prints the `Dep` and `Grant` lines it needs. `pg.connect(config)` opens one `pg.Conn`.

A connection is linear, so you must end it with `c.close()`. Its methods fail with `pg.Error`, and a server error arrives as `pg.Error.Server(srv)`.

Since 0.0.27, `pg.connect` needs a `tls.Tls` layer and a `crypto.Crypto` layer. The connection's methods need `tls.Tls`.

`sql.pg.Open` and `sql.pg.Pooled` need the same two layers. To set them up:

1. Add `Dep` lines for `tls` and `crypto` with `blood pkg add tls --caps Fs` and `blood pkg add crypto`.
2. Provide both layers once, in `main`.

```blood show
pub fn main() -> u8 needs { std.sys.Net, std.sys.Dns, std.sys.Poll, std.sys.Clock, std.sys.Random, std.sys.TlsRoots } {
    provide { tls.Unaudited, crypto.Unaudited } {
        let config = pg.Config { host: "localhost", user: "app", password: "secret", database: "app" }
        let .Ok(c) = (try pg.connect(config)) else { return 1 }
        let ok = (try pipeline(mut c)).is_ok()
        c.close()
        if ok { 0 } else { 1 }
    }
}
```

`pg.Config.from_url("postgres://...")` reads the same settings from a URL.

### Pipelines

A `pg.Pipeline` sends several statements in one round trip, behind a single `Sync`. `c.run_pipeline(move p)` returns one `pg.PipelineResult` per statement, in order:

```blood show
fn pipeline(mut c: pg.Conn) -> i64 needs { std.sys.Net, std.sys.Poll, tls.Tls } fails { pg.Error } {
    let p = pg.Pipeline.new()
    p.add_exec("INSERT INTO events(kind) VALUES ($1)", [pg.Param.text("signup")])
    p.add_exec("INSERT INTO events(kind) VALUES ($1)", [pg.Param.text("login")])
    p.add_query("SELECT count(*) FROM events", [])
    let results = c.run_pipeline(move p)?
    let total: i64 = 0
    for r in results {
        match r {
            .Exec { rows_affected } => total += rows_affected,
            .Query(_) => (),
            .Error(srv) => fail pg.Error.Server(srv.clone()),
            .Aborted => (),
        }
    }
    total
}
```

Without an explicit `BEGIN`, PostgreSQL runs the whole pipeline as one implicit transaction. If a statement fails, its slot is `.Error(srv)`, the statements after it are `.Aborted`, and the earlier ones roll back even though their slots say `.Exec` or `.Query`. A pipeline is linear too: run it or call `p.discard()`.

### Bulk loading with `COPY`

`c.copy_in_chunks(sql, chunks)` runs a `COPY ... FROM STDIN` and returns the number of rows loaded:

```blood show
fn copy_rows(mut c: pg.Conn) -> u64 needs { std.sys.Net, std.sys.Poll, tls.Tls } fails { pg.Error } {
    c.copy_in_chunks("COPY events(kind) FROM STDIN", [std.bytes.of_str("signup\nlogin\n")])?
}
```

To stream data without holding it all in memory, use `c.copy_in(sql, |mut buf| ...)`, which calls your function for each chunk until it returns `false`. If the function fails, the `COPY` is cancelled and its error comes back to you.

`pg.CopyIn.open` gives you a writer to push chunks into yourself. `c.copy_out(sql, |chunk| ...)` and `c.copy_out_chunks(sql)` read a `COPY ... TO STDOUT`.

### Listening for notifications

`c.listen(channel)` subscribes the connection, and `c.notify(channel, payload)` sends a notification. `c.poll_notification()` returns the next `pg.Notification` that has arrived, or `None` at once if there isn't one. It never waits for the network:

```blood show
fn listen(mut c: pg.Conn) -> Vec<str> needs { std.sys.Net, std.sys.Poll, tls.Tls } fails { pg.Error } {
    c.listen("jobs")?
    c.notify("jobs", "42")?
    let got: Vec<str> = []
    while c.poll_notification()? is .Some(n) {
        got.push(n.payload)
    }
    got
}
```

The connection keeps at most `max_queued_notifications` waiting (1024 by default) and drops the oldest past that. `c.dropped_notifications()` counts how many it dropped.

### Prepared statements and UUIDs

`c.query(sql, params, stmt_id, prepare)` and `c.exec(...)` take a statement id. With a non-zero id and `.Auto`, the connection prepares the statement once and reuses it, keeping up to `max_cached_stmts` (128 by default).

Use `0` and `.None` for a one-off statement. The id is only a lookup key: a reused id with different SQL runs unprepared instead of running the wrong statement.

Since 0.0.26, UUIDs are `std.Uuid`. Pass one with `pg.Param.uuid(u)` and read one back with `pg.decode_uuid(text)`. Result cells are raw text bytes, or `None` for `NULL`:

```blood show
const EVENT_BY_ID: u64 = 1u64

fn cached(mut c: pg.Conn, id: std.Uuid) -> pg.QueryResult needs { std.sys.Net, std.sys.Poll, tls.Tls } fails { pg.Error } {
    c.query("SELECT kind FROM events WHERE id = $1", [pg.Param.uuid(id)], EVENT_BY_ID, .Auto)?
}

fn read_id(r: pg.QueryResult) -> std.Uuid fails { pg.Error } {
    let .Some(cell) = r.rows[0][0].clone() else { fail pg.Error.Codec("null id") }
    let s = try { std.text.from_utf8(cell)? } catch { std.Malformed { .. } => fail pg.Error.Codec("bad utf-8") }
    pg.decode_uuid(s)?
}
```

After you change the schema at runtime, call `c.clear_stmt_cache()`. `DISCARD ALL` and `DEALLOCATE` clear it for you. Other typed parameters include `pg.Jsonb`, `pg.Timestamptz`, `pg.Date`, `pg.Numeric`, `pg.Bytea`, `pg.IntArray` and `pg.TextArray`, each with a `to_param()`.

`Config.max_pipeline_rx_bytes` caps how much the connection buffers from the server while it is still sending a query, pipeline or `COPY`. The default is 64 MiB.

Since 0.0.26, `0` means a cap of zero bytes, not the default. Set `65536` to get the old 64 KiB cap.

## Errors and limits

| `sql.Error` | Meaning |
|---|---|
| `Connection` | The connection or its I/O failed |
| `Busy`, `Timeout` | The database is locked or timed out; worth retrying |
| `UniqueViolation`, `ForeignKeyViolation`, `Constraint` | A constraint failed |
| `Syntax { at }` | Malformed SQL. `at` is the reported position, or `0` |
| `NotFound` | No row where one was required |
| `Decode` | A value or row didn't match the target type |
| `Transaction` | The transaction is closed, unknown or broken |
| `MigrationMismatch { version }` | An applied migration changed |
| `Usage` | The call was used wrongly. On SQLite this includes a query on a table, column, index, view or trigger that doesn't exist |
| `Internal` | An unexpected failure, such as a corrupt SQLite file or a full disk |

- `sql.sqlite.Open` can lose the last few commits on power loss. Run `sql.sqlite.Sqlite.pragma_exec("synchronous = FULL")` after opening to flush every commit, at some cost in speed.
- `sql.sqlite` groups and joins with a fixed hash key, so crafted data can make queries slow.
- `sql.load_many` loads child rows for a list of parent ids into a map that crafted keys can slow down. With ids from users, use `sql.load_many_with_key` and a key from `std.crypto.SipKey.random()`.
- Adapters exist for SQLite and PostgreSQL only. `Mysql` and `Duckdb` are dialects a query can render for, with no adapter.
- `sql.pg` uses Blood's unaudited TLS. Behind PgBouncer in transaction or statement mode it needs `stmt_cache: sql.StmtCache.Off` in its pool config.

## Adding the packages

```sh
blood pkg add sql
blood pkg add sql.sqlite
```

Each command prints the `Dep` and `Grant` lines to paste into `package.blood`. You need the `Grant` lines because `sql.sqlite` reads files and the clock, and a package can't touch those until your manifest grants it the [capabilities](capabilities). To serve the data over HTTP, see [HTTP APIs](http).
