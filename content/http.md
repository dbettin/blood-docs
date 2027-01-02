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

`http.serve` listens on `127.0.0.1`. For a container, use `http.serve_with(8080, http.ServeOptions { addr: http.ANY_ADDR }, { _ => .Continue })`.

The server keeps calling that last closure while it runs. Once the closure returns `.Stop`, the server stops.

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

Other attributes go on the service, an enum or a query struct:

| Attribute | What it does |
|---|---|
| `@http.Api(prefix: "/api")` | Puts every path of the service under `/api`. |
| `@http.Api(description: "...")` | Describes the service in its OpenAPI document. |
| `@http.ParamValue(name: "...")` | Gives an enum variant another name. Without it, values are written in lower case. |
| `@http.Query(name: "...")` | Renames a key in a struct that derives `http.Query`. |
| `@http.Query(last_wins: true)` | Keeps the last value when a key repeats. |

An enum parameter derives `http.ParamValue`:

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

To build one service out of several APIs, put `@http.mount(path: "/v1/orgs/{org}/items")` on an operation. Every request under that path then goes to the other API's router.

The operation takes the path's parameters and a `mut r: http.At<Items.Http.Routes>`. On the client, its method returns the mounted API's base URL.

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

## Beyond Api

`Notes.Http.contract().openapi()` returns the API's OpenAPI 3.1 document as JSON text, ready to serve from a route of your own. Everything else in this section works below `http.Api`.

`http.App` returns one buffered response for each request. For streams, upgrades and middleware, write an `http.Exchange` layer instead. `http.Exchange.FromApp` turns an `http.App` into an `Exchange`.

An `Exchange`'s `handle` returns an `http.Outcome`:

- `.Reply(response)`
- `.Sse { .. }` for an event stream
- `.Upgrade { .. }` for a protocol switch
- `.Pull { .. }` for a body you write in pieces
- `.Abort`

Its other hooks have defaults:

- `check_head` sees each request before its body is read.
- `on_send` sees every response head before it goes out.
- `on_close` runs when an exchange ends.

A middleware layer wraps the `Exchange` under it. It overrides the hooks it needs, and a trailing `..` passes every other hook to the layer underneath. `http.TestServer` runs an `Exchange` in memory, the way `http.call` runs an `App`:

```blood
#> layer Hello: http.App {
#>     fn routes(mut b: http.RouterBuilder) fails { http.RouteConflict } { b.add(.Get, "/", 0)? }
#>     fn handle(mut req: http.Request) -> http.Response {
#>         if http.unmatched_response(req) is .Some(answer) { return answer }
#>         http.Response.text(200, "hello\n")
#>     }
#> }
layer Stamp: http.Exchange needs { http.Exchange } {
    fn on_send(meta: http.RequestMeta, mut head: http.ResponseHead) {
        let _ = try head.headers.set("X-Served-By", "blood")
        http.Exchange.on_send(meta, mut head)
    }
    ..
}

test "every response gets the header" {
    provide { Hello, http.Exchange.FromApp, Stamp } {
        let srv = http.TestServer.new()?
        let res = srv.get("/")
        assert res.body_text()? == "hello\n"
        assert res.header("x-served-by") == .Some("blood")
        assert srv.get("/missing").header("x-served-by") == .Some("blood")
    }
}
```

`on_send` doesn't run for the refusals the parser sends itself, such as `400`, `413` and `431`.

### Server-sent events

Register a stream route with `b.add_stream(...)` and answer it with `.Sse { head: http.ResponseHead.sse() }`. The connection then stays open as a `text/event-stream`. To send events, subscribe the connection to a topic in `http.SseHub` and publish to that topic from anywhere, for example from another task:

```blood
layer Feed: http.Exchange needs { http.SseHub } {
    fn routes(mut b: http.RouterBuilder) fails { http.RouteConflict } {
        b.add_stream(.Get, "/events", 0)?
    }

    fn handle(meta: http.RequestMeta, mut req: http.Request, _body: http.CompletedBody) -> http.Outcome {
        if http.unmatched_response(req) is .Some(answer) { return .Reply(answer) }
        let _ = http.SseHub.subscribe(meta.conn_id, "news")
        .Sse { head: http.ResponseHead.sse() }
    }
}

fn announce(text: str) -> u64 needs { http.SseHub } {
    http.SseHub.publish("news", http.SseFrame { event: "note", data: text.clone() })
}

test "the events route opens a stream" {
    provide { http.SseHub.MemoryWithKey(std.crypto.SipKey.from_bytes([7; 16]), http.SseHubConfig {}), Feed } {
        let res = http.TestServer.new()?.get("/events")
        assert res.status == 200
        assert res.header("content-type") == .Some("text/event-stream")
    }
}
```

`main` provides `http.SseHub.Memory(http.SseHubConfig {})` around the server, so the server and `announce` share one hub. The default, `http.SseHub.None`, drops every event, and its `subscribe` returns `false`.

A hub serves one server at a time. `SseHubConfig` caps the frames queued per connection and the number of topics.

To write events into bytes yourself, use `http.SseWriter`. A line break in a value never starts a field of its own. `patch_elements` writes a [Datastar](https://data-star.dev) `datastar-patch-elements` frame from an `html.Html` fragment (see [Returning HTML](#returning-html)):

```blood
test "SseWriter writes one frame per event" {
    let tx = std.bytes.Bytes.new()
    let w = http.SseWriter.begin(mut tx, 200, b"")
    w.event(mut tx, "note", "7", "first\nsecond")
    w.keepalive(mut tx)
    w.finish()
    let text = tx.to_str()?
    assert std.text.contains(text, "Content-Type: text/event-stream")
    assert text.ends_with("event: note\nid: 7\ndata: first\ndata: second\n\n: keepalive\n\n")
}
```

The client side reads streams with `http.HttpStream.next_sse` and `http.stream_request_sse`.

### WebSockets

The client is `http.WsConn`. `connect` dials a `ws://` or `wss://` URL. Like the HTTP client, it refuses cleartext and private addresses unless `WsDialConfig` allows them.

Deadlines are `std.sys.Clock.now()` readings in nanoseconds. `WsConn` is [linear](linear-types), so it must be closed. Since 0.0.27 it needs a `tls.Tls` layer, even for `ws://`:

```blood show
pub fn main() fails { http.WsConnError, std.sys.IoError } {
    provide { std.sys.Host, http.DnsLookup, tls.Unaudited } {
        let ws = http.WsConn.connect("wss://echo.example.com/socket", [], .None, http.WsDialConfig {})?
        defer ws.close(http.WsClose.normal(), 1_000)
        let deadline = std.sys.Clock.now() + 5_000_000_000
        ws.send_text("hello", deadline)?
        while ws.next_event(deadline)? is .Some(event) {
            if event is .Message(.Text(text)) {
                std.sys.Stdio.write_out("$text\n")?
                break
            }
        }
    }
}
```

`next_event` answers pings and close frames for you. `http.WsClient` is the same protocol without a socket: you feed it bytes and send what it queues.

The server side is lower level, and there's no server WebSocket type yet. An `Exchange` answers the handshake with `.Upgrade { head }`, a `101` head whose `Sec-WebSocket-Accept` header is `http.websocket_accept_key(key)` for the request's `Sec-WebSocket-Key`. `Exchange.on_upgrade` then receives the connection as an `http.DetachedConn`, and you read and write frames on it with `ws_decode_frame` and `ws_encode_frame`:

```blood
test "the handshake key and a frame round trip" {
    assert http.websocket_accept_key("dGhlIHNhbXBsZSBub25jZQ==") == "s3pPLMBiTxaQ9kYGzzhZRbK+xOo="
    let bytes = http.ws_encode_frame(true, http.WS_OPCODE_TEXT, b"hi", .None)
    match http.ws_decode_frame(bytes.view_of(), 1024) {
        .Frame { frame, consumed } => assert frame.opcode == http.WS_OPCODE_TEXT && frame.payload.len() == 2 && consumed == 4,
        _ => assert false,
    }
}
```

The handshake uses `std.crypto`, unaudited like the TLS, even over plain `ws://`.

### Cookies and forms

| Function | What it does |
|---|---|
| `http.Cookie.sign` | Signs a value with a keyed BLAKE3 tag. |
| `verify` | Returns the value only when the tag matches your secret. |
| `Cookie.format` | Writes a `Set-Cookie` value. By default it adds `HttpOnly`, `Secure`, `SameSite=Lax` and `Path=/`. |
| `Cookie.get` | Reads one cookie from a `Cookie` header. |
| `http.Form.parse` | Decodes an `application/x-www-form-urlencoded` body. |

`Cookie.format` returns `.None` for a name or value containing `;`, CR or LF, instead of writing a header someone could inject into. This test signs a session cookie and parses a form:

```blood
test "a signed session cookie and a form" {
    let secret = b"a long random server secret"
    let signed = http.Cookie.sign(secret, "user=7")
    assert http.Cookie.verify(secret, signed) == .Some("user=7")
    assert http.Cookie.verify(b"another secret", signed) is .None
    assert http.Cookie.format("sid", signed, http.CookieOptions {}) == .Some("sid=$signed; Path=/; SameSite=Lax; Secure; HttpOnly")
    assert http.Cookie.format("sid", "a;b", http.CookieOptions {}) is .None
    assert http.Cookie.get("theme=dark; sid=abc", "sid") == .Some("abc")

    let fields = http.Form.parse("name=Ada+Lovelace&lang=en")
    assert http.Form.get_cloned(fields, "name") == .Some("Ada Lovelace")
}
```

Keep the secret out of the source, for example in an environment variable. With `http.Api` you rarely call these yourself: `@http.cookies` and `@http.form` read the request for you (see [Routes and request parameters](#routes-and-request-parameters)).

On the client, `http.CookieJar` stores cookies by domain and path and checks `Secure`, `__Secure-` and `__Host-`. You pass the time in seconds, so a test can control it. `http.Client.Cookies` puts a jar in front of the client:

```blood
test "the jar sends a Secure cookie over HTTPS only" {
    let jar = http.CookieJar.with_key(std.crypto.SipKey.from_bytes([1; 16]))
    assert jar.store_set_cookie("example.com", "/", true, "sid=abc; Path=/; Secure", 100)
    assert jar.cookie_header("example.com", "/account", true, 100) == .Some("sid=abc")
    assert jar.cookie_header("example.com", "/account", false, 100) is .None
}
```

Outside tests, make the jar with `http.CookieJar.new()`, which draws its key from `std.sys.Random`.

### Returning HTML

The `html` package, which `http` depends on, writes HTML with `html"..."`. That's a [tagged string](basics#tagged-strings): each `$value` is escaped for where it lands, so text from a user can't add tags.

`http.Response.html` sends the result as `text/html; charset=utf-8`. To use `html"..."` in your own code, add the package with `blood pkg add html`:

```blood show
test "interpolated text is escaped" {
    let name = "<b>Ada</b>"
    let page = html"<p>Hello $name</p>"
    assert page.as_str() == "<p>Hello &lt;b&gt;Ada&lt;/b&gt;</p>"
    let res = http.Response.html(200, page)
    assert res.content_type == "text/html; charset=utf-8"
}
```

`html"..."` never fails. A value it can't place safely, such as a `javascript:` URL in an `href`, comes out as `about:invalid` or as nothing. `html.strict"..."?` fails with an `html.Error` instead.

[Strings](strings) covers plain strings.

### Serving HTTPS and HTTP/2

`http.BoundServer.bind` binds a port and returns a `BoundServer` with a `ServerHandle`. `run_tls` and `run_tls_on_signals` serve an `Exchange` over TLS 1.3. Wrap an `App` with `http.Exchange.FromApp`, and in `main` provide a `tls.Tls` layer and the server's other services, which do nothing by default:

```blood show
pub fn main() fails { std.sys.IoError, http.RouteConflict, tls.Error, tls.ServerConfigError } {
    provide { std.sys.Host, tls.Unaudited, Site, http.Exchange.FromApp, http.Ticker.None, http.SseHub.None, http.WorkerLane.None, http.PipeLane.None } {
        let signals = std.sys.Signals.open([.Int, .Term])?
        defer signals.close() ?? ()
        let chain = std.sys.Fs.read("/etc/app/fullchain.pem")?
        let key = std.sys.Fs.read("/etc/app/key.pem")?
        let identity = tls.ServerIdentity.from_pem(chain.view_of(), key.view_of(), ["app.example.com"])?
        let tls_server = tls.Tls.open_server(tls.ServerConfig { identities: [identity], alpn: ["http/1.1"] })?
        let (server, handle) = try {
            http.BoundServer.bind(http.ServerConfig { addr: http.ANY_ADDR, port: 8443 })?
        } catch {
            e => { tls.Tls.close_server(move tls_server); fail e },
        }
        defer handle.release()
        server.run_tls_on_signals(move tls_server, signals)?
    }
}
```

This needs `blood pkg add tls` as well. Since 0.0.28 two `tls.Tls` layers can serve:

- `tls.Unaudited`
- `tls.awslc.Sys, tls.awslc.Live`, which does the TLS in [AWS-LC](security#using-aws-lc-instead)

`tls.Server` is linear, so the `catch` closes it when binding fails. `server.run()` serves plain HTTP the same way.

The handle is shareable. Pass `handle.share()` to another task to read `port()`, call `shutdown()`, or `wait()` for the end. If you bind port `0`, `handle.port()` returns the port the system picked.

`run_tls` speaks HTTP/1.1 only. For HTTP/2, set `alpn: ["h2", "http/1.1"]` and accept each connection with `http.accept_tls(fd, server, config, deadline)`. It returns `.Http2 { peer }`, an `H2Socket` you answer streams on, or `.Http1 { peer }` for a client without `h2`.

`H2Socket.accept` serves HTTP/2 without TLS to clients that know to expect it. Both are a lower level than `BoundServer`: you run the accept loop yourself.

With `tls.Unaudited` the TLS is Blood's own, in `pkg/tls`, and nobody has audited it. Neither layer has TLS 1.2: a client that offers only TLS 1.2 gets a `protocol version` alert. Blood's own TLS doesn't check whether a certificate was revoked.

### Unix sockets

`BoundServer.bind_unix(path, config)` listens on a Unix-domain socket instead of a port, for a server behind a local proxy. Serve it with `run_unix` or `run_unix_on_signals`. Blood doesn't remove the socket file, so delete a stale one before binding:

```blood show
pub fn main() fails { std.sys.IoError, http.RouteConflict } {
    provide { std.sys.Host, Site, http.Exchange.FromApp, http.Ticker.None, http.SseHub.None, http.WorkerLane.None, http.PipeLane.None } {
        let path = "/run/app/http.sock"
        std.sys.Fs.remove(path) ?? ()
        let (server, handle) = http.BoundServer.bind_unix(path, http.ServerConfig {})?
        defer handle.release()
        server.run_unix()?
    }
}
```

`run_tls` on a Unix socket fails with `IoKind.Invalid`.

### Limits and load shedding

`http.Config` sets the request limits, in `ServeOptions.config` or `ServerConfig.config`. A request over a limit gets its status without reaching your code:

| Field | Default | Over the limit |
|---|---|---|
| `max_body` | 1 MiB | `413` |
| `max_head` | 8 KiB | `414` for a long target, otherwise `431` |
| `max_headers` | 32 | `431` |
| `idle_ms` | 60 s for a whole request to arrive | Connection closed |
| `max_requests` | Unlimited per connection | Connection closed after the last |

`max_conns` in `ServeOptions` and `ServerConfig` caps open connections. Past it, the server closes new ones, or with `queue_at_cap: true` in `Config` stops accepting until one frees up.

`check_head` refuses a request before its body is read. When a client sends `Expect: 100-continue`, the server answers `100 Continue` only after `check_head` lets the request through, so a refused client never sends the body:

```blood
layer Upload: http.Exchange {
    fn routes(mut b: http.RouterBuilder) fails { http.RouteConflict } {
        b.add(.Post, "/upload", 0)?
    }

    fn check_head(_meta: http.RequestMeta, req: http.Request) -> http.ExchangeHeadVerdict {
        if req.header("Authorization") is .None {
            return .Reply(http.Response.text(401, "sign in first\n"))
        }
        .Proceed
    }

    fn handle(_meta: http.RequestMeta, mut req: http.Request, _body: http.CompletedBody) -> http.Outcome {
        if http.unmatched_response(req) is .Some(answer) { return .Reply(answer) }
        .Reply(http.Response.text(201, "got ${req.body_bytes().len()} bytes\n"))
    }
}

test "limits and 100-continue" {
    provide { Upload } {
        let srv = http.TestServer.new(http.Config { max_body: 8 })?
        let ok = srv.call(http.TestReq.post("/upload").bearer("t0ken").expect_continue().body_text("hello"))
        assert ok.status == 201 && ok.saw_continue
        let anon = srv.call(http.TestReq.post("/upload").expect_continue().body_text("hello"))
        assert anon.status == 401 && !anon.saw_continue
        assert srv.call(http.TestReq.post("/upload").bearer("t0ken").body_text("far too long")).status == 413
    }
}
```

The server runs every connection on one thread, so slow work such as a database call or password hashing would stall the others. Move that work to a worker pool:

1. Register the route with `b.add_with_plan(method, path, id, .Worker { max_bytes: .None })`.
2. Implement `http.WorkerHandler`.
3. Create an `http.WorkerPool` with `WorkerPool.new(http.WorkerConfig { .. })`.
4. Fork `pool.run()` in a [scope](structured-concurrency).
5. Provide `http.WorkerLane.FromPool(pool)` around the server.

When the pool already has `offload.max_in_flight` requests (64 by default), the next one gets `503 Service Unavailable` with `Retry-After: 1` at once instead of waiting. `WorkerPool.new` fails with `WorkerLimitExceeded` when you ask for more workers than `WorkerPool.max_workers()`.

To shed your own work the same way, use an `http.OffloadGate`. `http.Overloaded` answers `503` as a failure in a handler, like the errors in [Error status codes](#error-status-codes):

```blood
test "a full gate sheds with 503" {
    let gate = http.OffloadGate.new(http.OffloadOptions { max_in_flight: 0 })
    defer gate.release()
    let status = try { gate.try_run<u16>({ => 200 })? } catch { e => e.to_response().status }
    assert status == 503
}
```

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

`main` provides `http.Client.Host`, which brings DNS, sockets, certificates and a task pool. For HTTPS it also provides a `tls.Tls` layer: `provide { tls.Unaudited, http.Client.Host } { ... }`. [Security](security#using-aws-lc-instead) lists the TLS layers.

> [!WARNING]
> Provide the TLS layer once, at `main` or in a test, not around one helper. `tls.Unaudited` keeps its connections per `provide` block, so a wrapped helper compiles and then fails to connect. Since 0.0.27 a program with no TLS layer fails `blood check` with `missing_provider`.

The client speaks HTTP/1.1 and HTTP/2. It follows redirects and retries (`execute_with_redirects`, `execute_with_retry`), and it streams bodies and server-sent events.

- It refuses plain `http://` and private addresses by default. A config setting allows each one.
- It tries a host's IPv4 addresses first, then its IPv6 ones.
- The HTTP/2 client and `http.ClientFetch` connect over IPv4 only.

Timeouts and size limits go on the request:

- `.with_timeout(http.ClientTimeout { total_ms: 5_000 })` sets a timeout.
- `.with_max_response_bytes(n)` sets the size limit. A response body is capped at 8 MiB unless you change it.

`http.Client.execute_all(reqs, max_in_flight)` sends many requests and returns one result per request, in order. To send one request at a time without a task pool, provide `std.sys.Host`, `http.DnsLookup` and `http.ClientFetch(http.ClientFetchConfig.default())` instead of `http.Client.Host`.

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

For server-sent events, WebSockets, cookies, forms, HTML pages and serving HTTPS, see [Beyond Api](#beyond-api).

> [!WARNING]
> HTTPS runs on Blood's own TLS 1.3, which nobody has audited. Don't use it in production yet.

## Routing by hand

To read requests and build responses yourself, write an `http.App` layer. Its `routes` function gives each path a number. Given a request, `handle` returns the response for that number.

`main` provides it like any other layer: `provide { std.sys.Host, Site } { http.serve(8080)? }`.

`http.serve_file`, new in 0.0.21, serves files from a directory:

- It sets `Content-Type`, `ETag` and `Last-Modified`.
- It responds to `If-None-Match` with 304 and to `Range` with 206.
- It never lists a directory.
- It refuses paths that leave the root, including encoded ones such as `..%2F`.

Since 0.0.27 it also returns 404 for any path with a segment that starts with a dot, such as `/.env`. Set `dotfiles: .WellKnown` in `http.FileOptions` to serve `/.well-known/`, or `.Allow` for all of them:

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

`/assets/*path` matches everything after `/assets/`. In the test, `http.call` sends each request to the app without a socket.

By default `serve_file` buffers files up to 16 MiB. Change that with `max_buffered_bytes` in `http.FileOptions`. The same options also set:

- the index file
- `Cache-Control`
- whether to follow symlinks that stay inside the root

Serve only a directory that untrusted users can't write to. A directory swapped for a symlink while a request runs can still lead outside the root.

## Adding the packages

```sh
blood pkg add http
blood pkg add tls          # the tls.Tls layer that main provides
```

Each command prints the `Dep` and `Grant` lines to paste into `package.blood`. You need the `Grant` lines because `http` uses the network, and a package can't touch those until your manifest grants it the [capabilities](capabilities). To store what the API serves, see [SQL](sql).
