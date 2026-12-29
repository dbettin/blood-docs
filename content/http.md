---
title: HTTP APIs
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

## Routes and request parameters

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

## Handlers from functions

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

## Error status codes

Each error in a handler's `fails` list turns into a response status. The failure only affects the request that caused it:

| Failure | Status |
|---|---|
| `std.NotFound` | 404 |
| `std.Malformed`, `std.Overflow` | 400 |
| A body that isn't the expected JSON | 422 |
| `std.sys.IoError` | 500 |
| Your own error type | Whatever its `impl http.Status` says |

## Calling other APIs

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

## Routing by hand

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

## Adding the packages

```sh
blood pkg add http
blood pkg add http.tls     # HTTPS for clients
```

Each command prints the `Dep` and `Grant` lines to paste into `package.blood`. You need the `Grant` lines because `http` uses the network, and a package can't touch those until your manifest grants it the [capabilities](capabilities). To store what the API serves, see [SQL](sql).
