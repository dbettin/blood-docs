---
title: HTTP and SQL
description: Write an HTTP API as a service and get a router and typed client from it; query SQLite and PostgreSQL into your own structs.
---

## An API is a service

Write the API as a [service](effects). `@derive(http.Api)` generates a router and a typed client from that one definition, and a layer answers the calls:

```blood
@derive(std.Json, Eq, Show)
pub struct Note { id: u64, text: str }

@derive(std.Json)
pub struct NewNote { text: str }

@derive(http.Api)
service Notes {
    @http.get(path: "/notes")
    fn list() -> Vec<Note>

    @http.get(path: "/notes/{id}")
    fn get(id: u64) -> Note fails { std.NotFound }

    @http.post(path: "/notes", status: 201)
    @http.body(note)
    fn add(note: NewNote) -> Note
}

layer NotesInMemory: Notes {
    let notes: std.sync.Shared<std.sync.Mutex<Vec<Note>>> = std.sync.Shared.new_mutex<Vec<Note>>([])

    fn list() -> Vec<Note> { std.sync.Shared.with_mutex(notes, { ns => ns.clone() }) }

    fn get(id: u64) -> Note fails { std.NotFound } {
        let found = std.sync.Shared.with_mutex(notes, { ns => ns.find({ n => n.id == id }) })
        found ?? fail std.NotFound {}
    }

    fn add(note: NewNote) -> Note {
        std.sync.Shared.with_mutex(notes, { mut ns =>
            let made = Note { id: ns.len() + 1, text: note.text.clone() }
            ns.push(made.clone())
            made
        })
    }
}

test "a new note can be read back" {
    provide { NotesInMemory, Notes.App, http.Call.Loopback } {
        let api = Notes.Client { base: "http://local" }
        let made = api.add(NewNote { text: "milk" })?
        assert api.get(made.id)? == made
        assert api.list()?.len() == 1
    }
}
```

The test goes through the real router and JSON encoding, but `http.Call.Loopback` hands each request straight to the app, so no socket opens. Serving it for real is one more function:

```blood show
pub fn main() fails { std.sys.IoError, http.RouteConflict } {
    provide { std.sys.Host, NotesInMemory, Notes.App } {
        http.serve(8080)?
    }
}
```

`http.serve` listens on `127.0.0.1`. For a container, use `http.serve_with` with `http.ServeOptions { addr: http.ANY_ADDR }`.

### Errors become status codes

A handler's `fails` list maps to responses, scoped to the one request:

| Failure | Status |
|---|---|
| `std.NotFound` | 404 |
| `std.Malformed`, `std.Overflow` | 400 |
| A body that isn't the expected JSON | 422 |
| `std.sys.IoError` | 500 |
| Your own error type | Whatever its `impl http.Status` says |

### Calling other APIs

The HTTP client is a service too, so the code that fetches never knows whether it's talking to the network or to a stub:

```blood
@derive(std.Json)
struct Repo { full_name: str, stargazers_count: u64 }

fn fetch_repo(name: str) -> Repo needs { http.Client } fails { http.ClientError } {
    let req = http.ClientRequest.get("https://api.github.com/repos/$name")
    http.Client.execute(req)?.filter_status_ok()?.json<Repo>()?
}

test "a repository is read from the response" {
    provide { http.Client.Stub(.empty()) } {
        http.ClientStubCtrl.on_get("/repos/ada/engine", 200, r#"{"full_name": "ada/engine", "stargazers_count": 5}"#)
        assert fetch_repo("ada/engine")?.stargazers_count == 5
    }
}
```

`main` provides `http.Client.Host`, which brings DNS, sockets and certificates. The client handles HTTP/1.1 and HTTP/2, redirects and retries (`execute_with_redirects`, `execute_with_retry`), streaming and server-sent events. By default it refuses plain `http://` and private addresses; both have switches in the config.

The `http` package also has cookies, forms, HTML, WebSockets and a lower-level `http.App` layer when you want to route requests yourself.

> [!WARNING]
> HTTPS runs on Blood's own TLS 1.3, which is unaudited. Don't use it in production yet.

## SQL into structs

`@derive(sql.Row)` maps query results to a struct by column name:

```blood
@derive(sql.Row)
pub struct Order { customer: str, total: i64 }

test "find orders over 100" {
    provide { std.sys.Clock.Live, sql.sqlite.Memory } {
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

`sql.sqlite.Memory` is `bsqlite`, a SQLite written in Blood, so tests need no database server and no C library.

### Values go in as parameters

Inside a `sql"..."` string, `$name` and `${expr}` become bound parameters. They're never pasted into the SQL text, so there's no injection to guard against:

```blood
@derive(sql.Row)
pub struct Item { id: i64, name: str }

test "sql strings bind their values" {
    provide { std.sys.Clock.Live, sql.sqlite.Memory } {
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
| `query_one<T>()` | Exactly one row; fails with `NotFound` on none |
| `query_opt<T>()` | `Option<T>` |
| `scalar<T>()` | The single value of a one-column row |
| `returning_one<T>()`, `returning_all<T>()` | Rows from `... RETURNING` |

`sql.list(xs)` expands to `(?, ?, ...)` for `IN`, and `sql.ident(name)` quotes a table or column name after checking it.

### Pick the database with a layer

Functions say `needs { sql.Db }`. Which database they reach depends on what's provided:

| Layer | Database |
|---|---|
| `sql.sqlite.Memory` | A fresh in-memory SQLite database |
| `sql.sqlite.Open(path, options)` | A SQLite file |
| `sql.pg.Open(config)` | PostgreSQL |
| `sql.Recorder(dialect)` | A test double that records every call |

### Transactions

```blood show
let total = sql.tx_write(|mut tx: sql.Tx| -> i64 {
    let _ = tx.exec(sql"INSERT INTO items(name) VALUES(${"beta"})")?
    tx.scalar<i64>(sql"SELECT count(*) FROM items")?
})?
```

The transaction commits when the block returns and rolls back when it fails. `sql.tx_retry(3, ...)` retries when the database reports it's busy.

## Adding the packages

```sh
blood pkg add http
blood pkg add sql
blood pkg add sql.sqlite
```

Each command prints the `Dep` and `Grant` lines to paste into `package.blood`. These packages touch the network, files and clock, so they need [capabilities](capabilities) granted by hand.
