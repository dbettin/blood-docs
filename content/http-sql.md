---
title: HTTP and SQL
description: Write an HTTP API as a Blood service and the compiler generates its router and client.
---

In Blood you write an HTTP API as a service: a list of typed operations, each with a method and a path. The compiler generates the server's router and a typed client from it.

## Declaring an API

Put `@derive(http.Api)` on a [service](effects) and give each operation an attribute with its method and path. You implement the operations in an ordinary layer:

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
    provide { NotesInMemory, Notes.Http.App, http.Call.Loopback } {
        let api = Notes.Http.Client { base: "http://local" }
        let made = api.add(NewNote { text: "milk" })?
        assert api.get(made.id)? == made
        assert api.list()?.len() == 1
    }
}
```

The test runs through the same router and JSON encoding as a real server. The difference is `http.Call.Loopback`, which hands each request straight to the app without opening a socket. To serve the API over the network, add a `main`:

```blood show
pub fn main() fails { std.sys.IoError, http.RouteConflict } {
    provide { std.sys.Host, NotesInMemory, Notes.Http.App } {
        http.serve(8080)?
    }
}
```

`http.serve` listens on `127.0.0.1`. For a container, use `http.serve_with(8080, http.ServeOptions { addr: http.ANY_ADDR }, { _ => .Continue })`. The server keeps calling that last closure while it runs. Once the closure returns `.Stop`, the server stops.

To stop cleanly on Ctrl-C or when a container stops, let `main` watch for the signals. Open requests then get up to 5 seconds to finish (`drain_ms` in `ServeOptions`). If the task scope around the server is cancelled, for example by a timeout, the server ends at once.

```blood
#> layer Notes2: http.App {
#>     fn routes(mut b: http.RouterBuilder) fails { http.RouteConflict } { b.add(.Get, "/", 0)? }
#>     fn handle(mut req: http.Request) -> http.Response { http.Response.text(200, "notes\n") }
#> }
pub fn main() fails { std.sys.IoError, http.RouteConflict } {
    provide { std.sys.Host, Notes2 } {
        let listener = http.listen_on(http.ANY_ADDR, 8080)?
        defer { std.sys.Net.close(move listener) ?? () }
        let signals = std.sys.Signals.open([.Int, .Term])?
        defer signals.close() ?? ()
        http.serve_on_signals(listener, signals, http.ServeOptions {}, { _ => .Continue })?
    }
}
```

Use `listen_on(http.ANY_ADDR, ...)` as above when connections come from other machines, because `http.listen(8080)` takes them from this machine only.

A [trap](errors) in a handler stops the whole server process with status 101. It skips `defer` and the drain, so any requests in flight are lost. For request data that might be bad, use calls that fail instead of trapping: `checked_add` instead of `+`, and `v.get(i)?` instead of `v[i]`.

### Routes and request parameters

Each operation takes one method attribute: `@http.get`, `@http.post`, `@http.put`, `@http.patch`, `@http.delete`, `@http.head`, `@http.options`, `@http.query`, `@http.connect` or `@http.trace`. They all take the same keys:

| Key | Effect |
|---|---|
| `path: "/notes/{id}"` | The path. `{id}` fills the parameter named `id`, and `/*rest` takes the rest of the path |
| `status: 201` | The status of a successful reply. 200 if not set |
| `description: "..."` | The summary in the OpenAPI document. The first line of the `///` comment if not set |
| `max_body: 4096` | The largest request body in bytes. `0` refuses any body |
| `kind: .Sse`, `kind: .Upgrade` | Marks a Server-Sent Events or WebSocket route. A `GET` route then stops answering `HEAD` as well |
| `encoding: .Encoded` | Lets a `{param}` contain an encoded slash, `%2F`, which is refused by default |

A parameter with no attribute comes from the path when the path names it. Otherwise it comes from the query string for `GET`, `HEAD` and other methods without a body, or from the JSON body. These attributes read it from somewhere else:

| Attribute | Reads the parameter from |
|---|---|
| `@http.query_params(tags: "tag", q)` | The query string. `tags: "tag"` reads key `tag` into `tags`, and a bare name uses the parameter's own name. A `Vec` takes every repeat |
| `@http.last_wins(q)` | The same, keeping the last value when a key repeats. Without it a repeat fails with 400 |
| `@http.query_struct(page)` | Several query keys at once, into a struct that derives `http.Query` |
| `@http.headers(tenant: "X-Tenant")` | A request header |
| `@http.cookies(sid: "session")` | A cookie |
| `@http.body(note)` | The JSON body. Fails with 422 when the JSON is wrong |
| `@http.form(login)` | An `application/x-www-form-urlencoded` body, into a struct that derives `http.Query` |
| `@http.raw_body(raw)` | The body bytes as sent. Can go with `body` or `form`, for example to check a webhook signature before decoding |
| `@http.request(req)` | The whole `http.Request`, for anything the others don't cover |

`@http.Api(prefix: "/api")` on the service puts every path under `/api`. To describe the service in its OpenAPI document, use `@http.Api(description: "...")`. An enum parameter derives `http.ParamValue`. Its values are written in lower case, unless `@http.ParamValue(name: "...")` gives a variant another name. In a struct that derives `http.Query`, use `@http.Query(name: "...")` to rename a key, or `@http.Query(last_wins: true)` to keep the last value when a key repeats:

```blood
@derive(Copy, Eq, Show, std.Json, http.ParamValue)
pub enum Sort { @http.ParamValue(name: "newest") Newest, Oldest }

@derive(http.Query)
pub struct Page {
    @http.Query(name: "per_page") limit: u64 = 20,
    cursor: Option<str> = .None,
}

@derive(std.Json, Eq, Show)
pub struct Hit { tags: str, q: str, sort: Sort, limit: u64, tenant: str, sid: str }

@derive(http.Api)
@http.Api(prefix: "/api")
service Search {
    @http.get(path: "/search", max_body: 0)
    @http.query_params(tags: "tag", q)
    @http.last_wins(q)
    @http.query_struct(page)
    @http.headers(tenant: "X-Tenant")
    @http.cookies(sid: "session")
    fn search(tags: Vec<str>, q: Option<str>, sort: Sort, page: Page, tenant: str, sid: Option<str>) -> Hit
}

layer SearchLive: Search {
    fn search(tags: Vec<str>, q: Option<str>, sort: Sort, page: Page, tenant: str, sid: Option<str>) -> Hit {
        Hit { tags: std.text.join(tags, ","), q: q.clone() ?? "", sort, limit: page.limit, tenant: tenant.clone(), sid: sid.clone() ?? "" }
    }
}

test "parameters come from the query, headers and cookies" {
    provide { SearchLive, Search.Http.App, http.Call.Loopback } {
        let api = Search.Http.Client { base: "http://local" }
        let hit = api.search(["a", "b"], .Some("milk"), .Newest, Page { limit: 5, cursor: .None }, "acme", .Some("s1"))?
        assert hit == Hit { tags: "a,b", q: "milk", sort: .Newest, limit: 5, tenant: "acme", sid: "s1" }
        let url = Search.Http.Url {}.of(.Search { tags: ["x", "y"], q: .None, sort: .Newest, page: Page { limit: 5, cursor: .None } })
        assert url == "/api/search?tag=x&tag=y&sort=newest&per_page=5"
    }
}
```

The derive also writes `Search.Http.Url`, which builds the link for a call without sending it. The client leaves headers and cookies out of the URL and sends them separately.

To build one service out of several APIs, put `@http.mount(path: "/v1/orgs/{org}/items")` on an operation. Every request under that path then goes to the other API's router. The operation takes the path's parameters and a `mut r: http.At<Items.Http.Routes>`. On the client, its method returns the mounted API's base URL.

### Handlers from functions

`@derive(http.Route)` turns one function into a request handler, `Route_for_<name>`, for an `http.App` you route by hand. The function's name gives the method and path, so `get_api_todos_by_id` handles `GET /api/todos/{id}`. `@http.Route(...)` on a parameter changes that:

```blood show
@derive(http.Route)
fn add_note(
    mut store: NoteStore,
    @http.Route(method: "POST", path: "/notes", status: 201, body: true) note: NewNote,
    @http.Route(header: "X-Tenant") tenant: str,
) -> Note fails { std.Malformed }
```

| Key | Effect |
|---|---|
| `method`, `path` | The route, instead of the one from the function's name. Set both when the name isn't written as a route |
| `status` | The status of a successful reply. Give `http.post_route("/notes").with_status(201)` the same number so the OpenAPI document agrees |
| `query: "name"`, `header: "name"`, `cookie: "name"` | Read this parameter from a query key, header or cookie |
| `body: true` | Read this parameter from the JSON body |

A parameter without any of these is read from the path segment of the same name. Parameters can be `str`, `u64`, `bool`, a fieldless enum, or an `Option` of one of those for query, header and cookie values.

### Error status codes

Each error in a handler's `fails` list turns into a response status. The failure only affects the request that caused it:

| Failure | Status |
|---|---|
| `std.NotFound` | 404 |
| `std.Malformed`, `std.Overflow` | 400 |
| A body that isn't the expected JSON | 422 |
| `std.sys.IoError` | 500 |
| Your own error type | Whatever its `impl http.Status` says |

### Calling other APIs

The HTTP client is a service too, so a test can provide a stub that returns canned responses. The code that fetches doesn't change:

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

`main` provides `http.Client.Host`, which brings DNS, sockets, certificates and a task pool. The client handles HTTP/1.1 and HTTP/2, redirects and retries (`execute_with_redirects`, `execute_with_retry`), streaming and server-sent events. By default it refuses plain `http://` and private addresses; a config setting allows each one. It tries a host's IPv4 addresses first, then its IPv6 ones. The HTTP/2 client and `http.ClientFetch` connect over IPv4 only.

Timeouts and size limits go on the request: `.with_timeout(http.ClientTimeout { total_ms: 5_000 })` and `.with_max_response_bytes(n)`. A response body is capped at 8 MiB unless you change it. `http.Client.execute_all(reqs, max_in_flight)` sends many requests and returns one result per request, in order. To send one request at a time without a task pool, provide `std.sys.Host`, `http.DnsLookup` and `http.ClientFetch(http.ClientFetchConfig.default())` instead of `http.Client.Host`.

You can provide more layers on top of `http.Client`. Each one changes every request made inside its `provide` block:

```blood
fn whoami() -> str needs { http.Client } fails { http.ClientError } {
    let resp = http.Client.get("/v1/me")?
    std.text.from_utf8_slice(resp.body.view_of()) ?? ""
}

test "layers wrap the client" {
    provide { http.Client.Stub(.empty()) } {
        http.ClientStubCtrl.on_get("/v1/me", 200, "ada")
        provide { http.Client.BaseUrl("https://api.example.test"), http.Client.Bearer("t0ken"), http.Client.Decompress(1_048_576) } {
            assert whoami()? == "ada"
        }
    }
}
```

| Layer | Does |
|---|---|
| `http.Client.BaseUrl(url)` | Resolves relative URLs against `url` |
| `http.Client.Bearer(token)`, `http.Client.DefaultHeader(name, value)` | Adds a header to every request |
| `http.Client.Cookies(...)` | Keeps cookies between requests |
| `http.Client.Redirects(config)`, `http.Client.Retry(config)` | Follows redirects; retries failed requests |
| `http.Client.Decompress(max_bytes)` | Asks for and decodes gzip, Zstandard and Deflate responses, up to `max_bytes` decoded. New in 0.0.21. Brotli isn't decoded yet |

In the `provide` list, put `Decompress` after the base client and before `Redirects`, so each redirect hop asks for compression on its own and you get decoded bytes.

The `http` package also has cookies, forms, HTML and WebSockets.

> [!WARNING]
> HTTPS runs on Blood's own TLS 1.3, which nobody has audited. Don't use it in production yet.

### Routing by hand

To read requests and build responses yourself, write an `http.App` layer. Its `routes` function gives each path a number. Given a request, `handle` returns the response for that number. `main` provides it like any other layer: `provide { std.sys.Host, Site } { http.serve(8080)? }`.

`http.serve_file`, new in 0.0.21, serves files from a directory. It sets `Content-Type`, `ETag` and `Last-Modified`, and it responds to `If-None-Match` with 304 and to `Range` with 206. It never lists a directory. Paths that leave the root are refused, including encoded ones such as `..%2F`:

```blood
layer Site: http.App needs { std.sys.Fs } {
    fn routes(mut b: http.RouterBuilder) fails { http.RouteConflict } {
        b.add(.Get, "/hello/{name}", 0)?
        b.add(.Get, "/assets/*path", 1)?
    }

    fn handle(mut req: http.Request) -> http.Response {
        if http.unmatched_response(req) is .Some(answer) { return answer }
        match req.route_id {
            0 => http.Response.text(200, "hello ${req.param(0) ?? "you"}\n")
            _ => {
                let path = req.param(0) ?? ""
                http.serve_file(std.path.OsPath.from_str("/www"), "/$path", req)
            }
        }
    }
}

test "routes and files" {
    provide { std.sys.MemFs(), Site } {
        std.sys.Fs.make_dir_all("/www")?
        std.sys.Fs.write("/www/app.css", std.bytes.of_str("body {}"))?
        std.sys.Fs.write("/secret", std.bytes.of_str("key"))?
        assert http.call(.Get, "/hello/ada").status == 200
        let css = http.call(.Get, "/assets/app.css")
        assert css.status == 200 && css.content_type == "text/css; charset=utf-8"
        assert http.call(.Get, "/assets/..%2Fsecret").status == 404
        assert http.call(.Get, "/nowhere").status == 404
    }
}
```

`/assets/*path` matches everything after `/assets/`. In the test, `http.call` sends each request to the app without a socket. By default `serve_file` buffers files up to 16 MiB; you change that with `max_buffered_bytes` in `http.FileOptions`, which also sets the index file, `Cache-Control` and whether to follow symlinks that stay inside the root. Serve only a directory that untrusted users can't write to: a directory swapped for a symlink while a request runs can still lead outside the root.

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

`sql.sqlite.Memory` is `bsqlite`, a SQLite written in Blood, so tests don't need a database server or a C library.

When a column's name differs from the field's, write `@sql.Row(column: "full_name")` on the field. On a type that derives `sql.Table`, use `@sql.Table(column: ...)` instead, because the table derive writes the `Row` impl and reads only its own attribute.

Since 0.0.20, the SQLite layers (`Memory`, `MemoryWith` and `Open`) need `std.sys.Clock` for the database's wall clock. In `main`, Blood fills it in with `std.sys.Clock.Live`. Anywhere else, provide a clock next to the database layer, as these tests do. `std.sys.Clock.Fixed` and `std.sys.Clock.Test` give timestamps that don't change between runs. If you leave the clock out, the compiler refuses the `provide` with `missing_provider`.

### Parameters in sql strings

Inside a `sql"..."` string, `$name` and `${expr}` become bound parameters. They're never pasted into the SQL text, so a value can't inject SQL:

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
| `query_one<T>()` | Exactly one row; fails with `NotFound` on none and `Decode` on more than one |
| `query_opt<T>()` | `Option<T>`; `None` on zero rows, `Decode` on more than one |
| `scalar<T>()` | The single value of a one-column row |
| `scalar_opt<T>()` | Like `scalar`, but `None` on zero rows or `NULL` |
| `returning_one<T>()`, `returning_opt<T>()`, `returning_all<T>()` | Rows from `... RETURNING` |

`sql.list(xs)` expands to `(?, ?, ...)` for `IN`. To put a table or column name in a query, use `sql.ident(name)`, which checks the name and quotes it. Never pass user input to `sql.frag(text)` or `sql.unsafe_raw(text)`: both paste their text straight into the SQL. If you put one `sql"..."` query inside another, its SQL and its values both come along. Building a query never fails. A mistake such as an empty list shows up as an error when you run it.

The same methods exist as functions that take SQL text and a list of values, such as `sql.query_one<Item>("SELECT id, name FROM items WHERE id = ?", [sql.int(1)])`. In plain SQL text, write `?` for each value, or `?1`, `?2` to use one value twice.

A `sql.Row` field can be `bool`, `i8` to `i64`, `u8` to `u64`, `f32`, `f64`, `str`, `Vec<u8>`, your own type that implements `sql.FromVal`, or an `Option` of one of these for a nullable column. Rename a column with `@sql.Row(column: "ord")`. Extra columns are ignored. A missing one fails with `Decode`. `u64` values above `std.i64.MAX` fail with `Usage`.

### Choosing the database

A function that talks to a database lists `needs { sql.Db }`. Which database it reaches depends on the layer you provide:

| Layer | Database |
|---|---|
| `sql.sqlite.Memory` | A fresh in-memory SQLite database. Needs `std.sys.Clock`. |
| `sql.sqlite.MemoryWith(options)` | In memory, with options such as `migrations`. Needs `std.sys.Clock`. |
| `sql.sqlite.Open(path, options)` | A SQLite file. Needs `std.sys.Fs` and `std.sys.Clock`. |
| `sql.pg.Open(config)`, `sql.pg.Pooled(pool)` | A PostgreSQL connection pool |
| `sql.Recorder(dialect)` | A test double that records every call |

### Transactions

```blood
#> @derive(sql.Row)
#> pub struct Item { id: i64, name: str }
#>
test "a transaction commits when its block returns" {
    provide { std.sys.Clock.Live, sql.sqlite.Memory } {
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

The transaction commits when the block returns and rolls back when it fails. `sql.tx` starts a deferred transaction. On SQLite, `sql.tx_write` takes the write lock up front instead. To pick any other `sql.TxMode`, use `sql.tx_with(mode, ...)`.

`sql.tx_retry` and `sql.tx_retry_write` take the total number of attempts and run the block again, with no delay, when the database reports `Busy` or `Timeout`. Their block returns a `Result`. Wrap its body in `try`, because a bare `?` fails at once without retrying. A `Timeout` during commit also retries, even if the commit went through, so keep the block safe to repeat.

To call your existing `needs { sql.Db }` functions inside a transaction, wrap them in `provide { sql.InTx(tx.id()) } { ... }`. Any transaction they start then becomes a savepoint. `sql.exec_script` fails there with `Usage`. Without `InTx`, a nested transaction is a second transaction: SQLite fails with `Busy`, and PostgreSQL runs it on another connection.

### Tables, filters and migrations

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
    provide { std.sys.Clock.Live, sql.sqlite.Memory } {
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

`@sql.Table(name: ...)` is required. The primary key is `id` unless a field has `@sql.Table(pk: true)`. A table also gets `update(u)` and `delete(id)`. On a field, `@sql.Table` also takes `column`, `unique`, `sql_type` and `default_expr`. The other filter helpers are `ne`, `lt`, `le`, `gt`, `like`, `is_null`, `is_not_null`, `in_list`, `not_in_list`, `and_all`, `or_all`, `where_any`, `order_by`, `asc` and `desc`.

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

`sql.migrate` runs each new version in its own transaction and records it, with a checksum, in `schema_migrations`. It returns how many versions it applied. If you change a migration that has already run, `sql.migrate` fails with `MigrationMismatch`. Migrations only go forward. Versions must be positive and ascending, and only one migrator may run at a time. A script with its own `BEGIN` or `COMMIT` fails with `Usage`.

### Batches and middleware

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

### Errors and limits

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
| `Usage` | The call was used wrongly |
| `Internal` | An unexpected failure, such as a corrupt SQLite file or a full disk |

- `sql.sqlite.Open` can lose the last few commits on power loss. Run `sql.sqlite.Sqlite.pragma_exec("synchronous = FULL")` after opening to flush every commit, at some cost in speed.
- `sql.sqlite` groups and joins with a fixed hash key, so crafted data can make queries slow.
- `sql.load_many` loads child rows for a list of parent ids into a map that crafted keys can slow down. With ids from users, use `sql.load_many_with_key` and a key from `std.crypto.SipKey.random()`.
- Adapters exist for SQLite and PostgreSQL only. `Mysql` and `Duckdb` are dialects a query can render for, with no adapter.
- `sql.pg` uses Blood's unaudited TLS. Behind PgBouncer in transaction or statement mode it needs `stmt_cache: sql.StmtCache.Off` in its pool config.

## Adding the packages

```sh
blood pkg add http
blood pkg add sql
blood pkg add sql.sqlite
```

Each command prints the `Dep` and `Grant` lines to paste into `package.blood`. You need the `Grant` lines because these packages use the network, files and the clock, and a package can't touch those until your manifest grants it the [capabilities](capabilities).
